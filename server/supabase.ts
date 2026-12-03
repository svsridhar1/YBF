import 'dotenv/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import dns from 'dns';
import { YbfEvent, Registration, Booking, IntegrationEvent } from '../src/types/index.js';

try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignore on runtimes where setDefaultResultOrder is unavailable
}

const cleanEnv = (val?: string) => val?.trim().replace(/^["']|["']$/g, '');
const supabaseUrl = cleanEnv(process.env.SUPABASE_URL)?.replace(/\/+$/, '');
const supabaseKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);

export let supabase: SupabaseClient | null = null;
export let isSupabaseConfigured = false;
const BUCKET_NAME = 'persistence_store';
let storageReady = false;

// Track Supabase network reachability so background reads/seeds fail fast instead of hanging or spamming errors
const NETWORK_BACKOFF_MS = 30_000;
let supabaseBackoffUntil = 0;
let lastSupabaseErrorCode: string | null = null;
let lastSupabaseErrorMessage: string | null = null;
let lastSupabaseReachable: boolean | null = null;

export function getSupabaseStatus() {
  return {
    configured: isSupabaseConfigured,
    reachable: lastSupabaseReachable,
    inBackoff: Date.now() < supabaseBackoffUntil,
    lastErrorCode: lastSupabaseErrorCode,
    lastErrorMessage: lastSupabaseErrorMessage,
  };
}

function isNetworkFailure(err: any): boolean {
  if (!err) return false;
  const msg = String(err.message || err).toLowerCase();
  return (
    msg.includes('fetch failed') ||
    msg.includes('network') ||
    msg.includes('enotfound') ||
    msg.includes('econnrefused') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('aborted') ||
    msg.includes('timeout')
  );
}

function markSupabaseUnreachable(err: any) {
  const cause = err?.cause;
  const code = cause?.code || err?.code || (cause?.name && cause.name !== 'Error' ? cause.name : null) || (err?.name && err.name !== 'TypeError' ? err.name : null) || 'FETCH_FAILED';
  const message = cause?.message || err?.details || err?.message || 'fetch failed';
  const wasReachable = lastSupabaseReachable !== false;
  lastSupabaseReachable = false;
  // Don't overwrite a specific low-level error code (e.g. ENOTFOUND, TimeoutError) with generic FETCH_FAILED
  if (!lastSupabaseErrorCode || lastSupabaseErrorCode === 'FETCH_FAILED' || code !== 'FETCH_FAILED') {
    lastSupabaseErrorCode = String(code);
    lastSupabaseErrorMessage = String(message);
  }
  supabaseBackoffUntil = Date.now() + NETWORK_BACKOFF_MS;
  if (wasReachable) {
    console.warn(`[Supabase] Endpoint unreachable (${lastSupabaseErrorCode}): ${lastSupabaseErrorMessage}. Using resilient local fallback for ${NETWORK_BACKOFF_MS / 1000}s.`);
  }
}

function markSupabaseReachable() {
  lastSupabaseReachable = true;
  lastSupabaseErrorCode = null;
  lastSupabaseErrorMessage = null;
  supabaseBackoffUntil = 0;
}

function isInBackoff(): boolean {
  return Date.now() < supabaseBackoffUntil;
}

const supabaseFetch: typeof fetch = async (input, init) => {
  const timeoutSignal = AbortSignal.timeout(5000);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;
  try {
    const res = await fetch(input, { ...init, signal });
    markSupabaseReachable();
    return res;
  } catch (err: any) {
    markSupabaseUnreachable(err);
    throw err;
  }
};

if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project') && !supabaseKey.includes('your-supabase')) {
  try {
    new URL(supabaseUrl);
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: supabaseFetch,
      },
    });
    isSupabaseConfigured = true;
    console.log('[Supabase] Initialized server-side client with service role credentials');
  } catch (err) {
    console.warn('[Supabase] Failed to initialize Supabase client:', err);
    supabase = null;
    isSupabaseConfigured = false;
  }
}

// Ensure the dedicated Supabase persistence storage bucket exists
export async function ensureSupabaseStorage(): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return false;
  if (storageReady) return true;

  try {
    const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
    if (listErr) {
      if (isNetworkFailure(listErr)) {
        markSupabaseUnreachable(listErr);
        return false;
      }
      console.warn('[Supabase Storage] Could not list buckets:', listErr.message);
      return false;
    }
    const exists = buckets?.some(b => b.name === BUCKET_NAME);
    if (!exists) {
      const { error: createErr } = await supabase.storage.createBucket(BUCKET_NAME, { public: false });
      if (createErr && !createErr.message.includes('already exists')) {
        if (isNetworkFailure(createErr)) {
          markSupabaseUnreachable(createErr);
          return false;
        }
        console.warn('[Supabase Storage] Could not create bucket:', createErr.message);
        return false;
      }
    }
    storageReady = true;
    return true;
  } catch (err: any) {
    if (isNetworkFailure(err)) {
      markSupabaseUnreachable(err);
    } else {
      console.warn('[Supabase Storage] ensure error:', err.message);
    }
    return false;
  }
}

// Helper to write JSON document to Supabase Storage
export async function writeSupabaseStorageDoc(path: string, data: any): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return false;
  try {
    const ready = await ensureSupabaseStorage();
    if (!ready) return false;
    const payload = JSON.stringify(data, null, 2);
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, payload, { upsert: true, contentType: 'application/json' });
    if (error) {
      if (!isNetworkFailure(error)) {
        console.warn(`[Supabase Storage] Write failed for ${path}:`, error.message);
      }
      return false;
    }
    return true;
  } catch (err: any) {
    if (!isNetworkFailure(err)) {
      console.warn(`[Supabase Storage] Exception writing ${path}:`, err.message);
    }
    return false;
  }
}

// Helper to read JSON document from Supabase Storage
export async function readSupabaseStorageDoc<T>(path: string): Promise<T | null> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return null;
  try {
    const ready = await ensureSupabaseStorage();
    if (!ready) return null;
    const { data, error } = await supabase.storage.from(BUCKET_NAME).download(path);
    if (error || !data) return null;
    const text = await data.text();
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

// Helper to list documents from Supabase Storage folder
export async function listSupabaseStorageDocs<T>(folder: string): Promise<T[]> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return [];
  try {
    const ready = await ensureSupabaseStorage();
    if (!ready) return [];
    const { data: files, error } = await supabase.storage.from(BUCKET_NAME).list(folder);
    if (error || !files) return [];

    const items: T[] = [];
    for (const f of files) {
      if (f.name.endsWith('.json')) {
        const doc = await readSupabaseStorageDoc<T>(`${folder}/${f.name}`);
        if (doc) items.push(doc);
      }
    }
    return items;
  } catch {
    return [];
  }
}

// ==========================================
// 1. EVENTS PERSISTENCE
// ==========================================

export async function supabaseEnsureEventExists(event: YbfEvent, options?: { bypassBackoff?: boolean }): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured) return false;
  if (!options?.bypassBackoff && isInBackoff()) return false;

  try {
    // 1. Check if event already exists in Supabase `events` table
    const { data: existing, error: checkErr } = await supabase
      .from('events')
      .select('id')
      .eq('id', event.id)
      .maybeSingle();

    if (checkErr && isNetworkFailure(checkErr)) {
      markSupabaseUnreachable(checkErr);
      return false;
    }

    if (!checkErr && existing) {
      return true;
    }

    // 2. Insert or upsert event using the REAL column names of Supabase `events` table
    const eventRow = {
      id: event.id,
      title: event.title,
      slug: event.id,
      subtitle: event.tagline || event.title,
      description: event.description || '',
      venue: event.location || 'YBF Partner Venue',
      city: event.city || 'Mumbai',
      event_date: event.date ? new Date(event.date).toISOString() : new Date().toISOString(),
      target_audience: event.category || 'Founders',
      status: 'active',
      updated_at: new Date().toISOString(),
    };

    const { error: upsertErr } = await supabase
      .from('events')
      .upsert(eventRow, { onConflict: 'id' });

    if (upsertErr) {
      if (isNetworkFailure(upsertErr)) {
        markSupabaseUnreachable(upsertErr);
        return false;
      }
      console.error(`[SUPABASE] Failed to persist event ${event.id}:`, upsertErr.message);
      return false;
    }

    console.log(`[SUPABASE] Event '${event.id}' verified/persisted in Supabase 'events' table`);
    return true;
  } catch (err: any) {
    if (isNetworkFailure(err)) {
      markSupabaseUnreachable(err);
      return false;
    }
    console.error(`[SUPABASE] Exception in supabaseEnsureEventExists for '${event.id}':`, err.message);
    return false;
  }
}

export async function supabaseSeedEvents(initialEvents: YbfEvent[]): Promise<YbfEvent[]> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return initialEvents;

  try {
    console.log(`[SUPABASE Events] Ensuring ${initialEvents.length} catalogue events in Supabase 'events' table...`);
    for (const evt of initialEvents) {
      const ok = await supabaseEnsureEventExists(evt);
      if (!ok && isInBackoff()) {
        // Stop looping immediately if Supabase is unreachable
        return initialEvents;
      }
    }

    // Query confirmed events from Supabase `events` database table
    const { data: tableEvents, error: tableErr } = await supabase.from('events').select('*');
    if (!tableErr && tableEvents && tableEvents.length > 0) {
      console.log(`[SUPABASE Events] Confirmed ${tableEvents.length} events in Supabase 'events' table`);
      return mapTableRowsToEvents(tableEvents, initialEvents);
    }

    return initialEvents;
  } catch (err: any) {
    if (!isNetworkFailure(err)) {
      console.warn('[SUPABASE Events] Seed error:', err.message);
    }
    return initialEvents;
  }
}

function mapTableRowsToEvents(rows: any[], fallbackEvents?: YbfEvent[]): YbfEvent[] {
  return rows.map((row: any) => {
    const seed = fallbackEvents?.find(e => e.id === row.id);
    return {
      id: row.id,
      title: row.title || seed?.title || 'YBF Gathering',
      tagline: row.subtitle || seed?.tagline || row.title || 'Exclusive Founder Session',
      description: row.description || seed?.description || '',
      date: row.event_date ? row.event_date.split('T')[0] : (seed?.date || '2026-10-15'),
      displayDate: seed?.displayDate || (row.event_date ? new Date(row.event_date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }) : 'Scheduled Session'),
      time: seed?.time || '06:00 PM - 08:30 PM IST',
      duration: seed?.duration || '2.5 Hours',
      format: (row.venue?.toLowerCase().includes('zoom') ? 'online' : (seed?.format || 'in_person')) as any,
      location: row.venue || seed?.location || 'YBF Partner Venue',
      city: row.city || seed?.city || 'Pan-India',
      category: row.target_audience || seed?.category || 'Founder Gathering',
      period: seed?.period || 'This Month',
      host: seed?.host || 'Avikaa Singh & Chapter Leads',
      hostRole: seed?.hostRole || 'Founder & CEO, YBF',
      seatsTotal: seed?.seatsTotal || 40,
      seatsRemaining: seed?.seatsRemaining || 12,
      price: seed?.price !== undefined ? seed.price : (row.price ?? (seed?.amount ?? null)),
      amount: seed?.amount !== undefined ? seed.amount : (row.amount ?? (seed?.price ?? null)),
      currency: seed?.currency || row.currency || 'INR',
      gst: seed?.gst !== undefined ? seed.gst : (row.gst ?? 18),
      price_label: seed?.price_label || row.price_label || (seed?.price ? `₹${seed.price.toLocaleString('en-IN')} + 18% GST` : 'COMPLIMENTARY'),
      complimentary: seed?.complimentary !== undefined ? seed.complimentary : (seed?.price === 0),
      passTier: seed?.passTier || 'Executive Delegate Seat',
      agenda: seed?.agenda || [
        { time: '06:00 PM', topic: 'Welcome & Founder Check-in' },
        { time: '06:30 PM', topic: 'Roundtable Peer Discussion' },
        { time: '07:45 PM', topic: 'Collaborative Problem-Solving' },
      ],
      faqs: seed?.faqs || [
        { question: 'Who can attend?', answer: 'Verified active founders and leaders in the ecosystem.' },
        { question: 'Is the session confidential?', answer: 'Yes, Chatham House Rule strictly applies to all sessions.' },
      ],
      isDemo: true,
    };
  });
}

export async function supabaseGetEvents(fallbackEvents: YbfEvent[]): Promise<YbfEvent[]> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return fallbackEvents;

  try {
    // 1. Try PostgREST database table
    const { data: tableData, error: tableErr } = await supabase.from('events').select('*');
    if (tableErr && isNetworkFailure(tableErr)) {
      markSupabaseUnreachable(tableErr);
      return fallbackEvents;
    }
    if (!tableErr && tableData && tableData.length > 0) {
      return mapTableRowsToEvents(tableData, fallbackEvents);
    }

    // 2. Try Supabase Storage
    const storageEvents = await readSupabaseStorageDoc<YbfEvent[]>('events/index.json');
    if (storageEvents && storageEvents.length > 0) {
      return storageEvents;
    }

    if (isInBackoff()) {
      return fallbackEvents;
    }

    // 3. If missing from both, seed now to guarantee persistence
    return await supabaseSeedEvents(fallbackEvents);
  } catch (err: any) {
    if (!isNetworkFailure(err)) {
      console.warn('[Supabase GetEvents Warning]:', err.message);
    }
    return fallbackEvents;
  }
}

export async function supabaseGetEventById(eventId: string, fallbackEvents: YbfEvent[]): Promise<YbfEvent | undefined> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) {
    return fallbackEvents.find(e => e.id === eventId);
  }

  try {
    // 1. Try PostgREST table
    const { data: row, error: tableErr } = await supabase.from('events').select('*').eq('id', eventId).single();
    if (tableErr && isNetworkFailure(tableErr)) {
      markSupabaseUnreachable(tableErr);
      return fallbackEvents.find(e => e.id === eventId);
    }
    if (!tableErr && row) {
      return mapTableRowsToEvents([row], fallbackEvents)[0];
    }

    // 2. Try Supabase Storage single doc
    const single = await readSupabaseStorageDoc<YbfEvent>(`events/${eventId}.json`);
    if (single) return single;

    if (isInBackoff()) {
      return fallbackEvents.find(e => e.id === eventId);
    }

    // 3. Try full index in Supabase
    const all = await supabaseGetEvents(fallbackEvents);
    return all.find(e => e.id === eventId);
  } catch {
    return fallbackEvents.find(e => e.id === eventId);
  }
}

// ==========================================
// 2. REGISTRATIONS PERSISTENCE
// ==========================================

export interface PersistedRegistrationPayload {
  id: string;
  registration_id: string;
  registrationId: string;
  registration_reference: string;
  registrationReference: string;
  booking_id: string;
  bookingId: string;
  booking_reference: string;
  bookingReference: string;
  event_id: string;
  eventId: string;
  event_title: string;
  eventTitle: string;
  attendee_name: string;
  attendeeName: string;
  full_name: string;
  fullName: string;
  attendee_email: string;
  attendeeEmail: string;
  email: string;
  attendee_phone: string;
  attendeePhone: string;
  phone: string;
  attendee_company: string;
  attendeeCompany: string;
  company: string;
  designation: string;
  role: string;
  city: string;
  pass_tier: string;
  passTier: string;
  amount: number;
  currency: string;
  status: string;
  registered_at: string;
  registeredAt: string;
  created_at: string;
  createdAt: string;
  updated_at: string;
  updatedAt: string;
  idempotency_key?: string;
  idempotencyKey?: string;
  source: string;
}

export interface PersistRegistrationResult {
  success: boolean;
  isIdempotentReplay: boolean;
  row?: any;
}

export async function supabasePersistRegistration(params: {
  registration: Registration;
  booking: Booking;
  passTier?: string;
  amount?: number;
  currency?: string;
  event?: YbfEvent;
}): Promise<PersistRegistrationResult> {
  if (!supabase || !isSupabaseConfigured) {
    const errMsg = 'Supabase persistence is not configured on the server (SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing)';
    console.error(`[SUPABASE] registration persistence failed: ${errMsg}`);
    throw new Error(`[SUPABASE] ${errMsg}`);
  }

  const { registration, booking, event } = params;
  const now = new Date().toISOString();

  // Make sure registration.id is a valid UUID for Postgres uuid column
  const regUuid = isValidUuid(registration.id) ? registration.id : crypto.randomUUID();
  const bookUuid = isValidUuid(booking.bookingId) ? booking.bookingId : crypto.randomUUID();

  // 1. Idempotency Check on Supabase `registrations` table
  try {
    const filterClauses: string[] = [];
    if (registration.bookingReference) {
      filterClauses.push(`registration_reference.eq.${registration.bookingReference}`);
    }
    if (registration.idempotencyKey) {
      filterClauses.push(`idempotency_key.eq.${registration.idempotencyKey}`);
    }
    if (isValidUuid(registration.id)) {
      filterClauses.push(`id.eq.${registration.id}`);
    }

    if (filterClauses.length > 0) {
      const { data: existingRows, error: searchErr } = await supabase
        .from('registrations')
        .select('*')
        .or(filterClauses.join(','))
        .limit(1);

      if (!searchErr && existingRows && existingRows.length > 0) {
        const existing = existingRows[0];
        console.log(`[SUPABASE] registration already exists (idempotency match): ${existing.id}`);
        return {
          success: true,
          isIdempotentReplay: true,
          row: existing,
        };
      }
    }
  } catch (idempErr: any) {
    console.warn(`[SUPABASE] Idempotency query check exception:`, idempErr.message);
  }

  // 2. Ensure referenced event exists in Supabase `events` table (satisfies foreign key registrations_event_id_fkey)
  if (event) {
    const eventEnsured = await supabaseEnsureEventExists(event, { bypassBackoff: true });
    if (!eventEnsured) {
      const status = getSupabaseStatus();
      const reason = status.lastErrorCode ? ` (${status.lastErrorCode}: ${status.lastErrorMessage})` : '';
      const errMsg = `Failed to ensure referenced event '${event.id}' exists in Supabase 'events' table before registration${reason}`;
      console.error(`[SUPABASE] registration persistence failed: ${errMsg}`);
      throw new Error(`[SUPABASE] ${errMsg}`);
    }
  } else {
    const { data: existingEvt } = await supabase
      .from('events')
      .select('id')
      .eq('id', registration.eventId)
      .maybeSingle();

    if (!existingEvt) {
      const errMsg = `Referenced event_id '${registration.eventId}' does not exist in Supabase 'events' table and no event object was provided`;
      console.error(`[SUPABASE] registration persistence failed: ${errMsg}`);
      throw new Error(`[SUPABASE] ${errMsg}`);
    }
  }

  // 3. Prepare database row mapping to REAL Supabase `registrations` columns
  const dbRow = {
    id: regUuid,
    registration_reference: registration.bookingReference,
    event_id: registration.eventId,
    attendee_name: registration.fullName,
    attendee_email: registration.email,
    attendee_phone: registration.phone,
    company: registration.company,
    designation: registration.role || 'Founder',
    pass_tier: params.passTier || 'Executive Delegate Seat',
    amount: params.amount ?? 0,
    currency: params.currency || 'INR',
    status: 'confirmed',
    source: 'APP_A',
    idempotency_key: registration.idempotencyKey || null,
    created_at: registration.createdAt || now,
    updated_at: now,
  };

  // 4. Write directly into Supabase `registrations` database table
  const { data: insertedData, error: regTableError } = await supabase
    .from('registrations')
    .insert(dbRow)
    .select()
    .maybeSingle();

  if (regTableError) {
    const safeError = `${regTableError.message}${regTableError.code ? ` (code: ${regTableError.code})` : ''}${regTableError.hint ? ` - Hint: ${regTableError.hint}` : ''}`;
    console.error(`[SUPABASE] registration persistence failed: ${safeError}`);
    throw new Error(`[SUPABASE] Failed to persist registration in Supabase 'registrations' table: ${safeError}`);
  }

  console.log(`[SUPABASE] registration persisted successfully: ${insertedData?.id || regUuid}`);

  // 4. Also record in `bookings` table if possible
  try {
    await supabase.from('bookings').insert({
      id: bookUuid,
      booking_reference: booking.reference,
      registration_id: regUuid,
      event_id: booking.eventId,
      customer_name: booking.attendee.fullName,
      customer_email: booking.attendee.email,
      customer_phone: booking.attendee.phone,
      company: booking.attendee.company,
      pass_tier: params.passTier || 'Executive Delegate Seat',
      amount: params.amount ?? 0,
      currency: params.currency || 'INR',
      payment_status: 'completed',
      booking_status: 'confirmed',
      source: 'APP_A',
      created_at: booking.createdAt || now,
      updated_at: now,
    });
  } catch {
    // Non-blocking secondary table
  }

  return {
    success: true,
    isIdempotentReplay: false,
    row: insertedData || dbRow,
  };
}

// Fetch registration strictly from Supabase `registrations` table
export async function supabaseGetRegistration(registrationIdOrRef: string): Promise<any | null> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return null;

  try {
    const { data: tableData, error: tableErr } = await supabase
      .from('registrations')
      .select('*')
      .or(`registration_reference.eq.${registrationIdOrRef},id.eq.${registrationIdOrRef}`)
      .limit(1);

    if (tableErr) {
      if (!isNetworkFailure(tableErr)) {
        console.warn(`[SUPABASE] Query error for registration ${registrationIdOrRef}: ${tableErr.message}`);
      }
      return null;
    }

    if (tableData && tableData.length > 0) {
      return tableData[0];
    }
  } catch (err: any) {
    if (!isNetworkFailure(err)) {
      console.warn(`[SUPABASE] Query exception for registration ${registrationIdOrRef}:`, err.message);
    }
  }

  return null;
}


// Fetch booking from Supabase
export async function supabaseGetBooking(bookingIdOrRef: string): Promise<Booking | null> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return null;

  try {
    // 1. Try DB table
    const { data: tableData, error: tableErr } = await supabase
      .from('bookings')
      .select('*')
      .or(`booking_reference.eq.${bookingIdOrRef},id.eq.${bookingIdOrRef}`)
      .limit(1);

    if (tableErr && isNetworkFailure(tableErr)) {
      return null;
    }

    if (!tableErr && tableData && tableData.length > 0) {
      const row = tableData[0];
      return {
        bookingId: row.id,
        eventId: row.event_id,
        registrationId: row.registration_id,
        reference: row.booking_reference,
        attendee: {
          fullName: row.customer_name,
          email: row.customer_email,
          phone: row.customer_phone || '',
          company: row.company || '',
          role: row.pass_tier || 'Founder',
          city: 'India',
        },
        event: {
          title: 'YBF Founder Session',
          date: row.created_at?.split('T')[0] || '',
          displayDate: 'Upcoming Session',
          time: 'Scheduled IST',
          location: 'YBF Chamber',
          format: 'in_person',
        },
        status: 'confirmed',
        createdAt: row.created_at,
        idempotencyKey: `sb-${row.id}`,
      };
    }
  } catch {
    // Continue to storage
  }

  if (isInBackoff()) return null;

  try {
    // 2. Try Storage
    const storageDoc = await readSupabaseStorageDoc<any>(`bookings/${bookingIdOrRef}.json`);
    if (storageDoc) {
      return {
        bookingId: storageDoc.booking_id || storageDoc.bookingId || storageDoc.id,
        eventId: storageDoc.event_id || storageDoc.eventId,
        registrationId: storageDoc.registration_id || storageDoc.registrationId || storageDoc.id,
        reference: storageDoc.booking_reference || storageDoc.bookingReference || storageDoc.reference,
        attendee: {
          fullName: storageDoc.attendee_name || storageDoc.attendeeName || storageDoc.fullName,
          email: storageDoc.attendee_email || storageDoc.attendeeEmail || storageDoc.email,
          phone: storageDoc.attendee_phone || storageDoc.attendeePhone || storageDoc.phone || '',
          company: storageDoc.company || storageDoc.attendee_company || '',
          role: storageDoc.role || storageDoc.designation || 'Founder',
          city: storageDoc.city || 'India',
        },
        event: {
          title: storageDoc.event_title || storageDoc.eventTitle || 'YBF Founder Gathering',
          date: storageDoc.registered_at?.split('T')[0] || '2026-10-15',
          displayDate: 'Confirmed YBF Session',
          time: '06:00 PM IST',
          location: 'YBF City Chapter',
          format: 'in_person',
        },
        status: 'confirmed',
        createdAt: storageDoc.created_at || storageDoc.createdAt,
        idempotencyKey: storageDoc.idempotency_key || storageDoc.idempotencyKey,
      };
    }
  } catch {
    // Fallback
  }

  return null;
}

// ==========================================
// 3. INTEGRATION EVENTS PERSISTENCE
// ==========================================

export async function supabasePersistIntegrationEvent(event: IntegrationEvent): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return false;

  const eventUuid = isValidUuid(event.eventId) ? event.eventId : crypto.randomUUID();

  // 1. Try DB table
  try {
    await supabase.from('integration_events').insert({
      id: eventUuid,
      event_id: event.eventId,
      event_type: event.event,
      occurred_at: event.occurredAt || new Date().toISOString(),
      booking_id: event.data?.bookingId || null,
      registration_id: event.data?.registrationId || null,
      customer_reference: { reference: event.data?.bookingReference || null },
      source: 'YBF_APP_A',
      schema_version: '1.0.0',
      idempotency_key: event.idempotencyKey,
      payload: event.data,
      delivery_status: event.deliveryStatus || 'delivered',
      delivery_attempts: event.deliveryAttempts || 1,
      last_delivery_at: event.lastAttemptAt || new Date().toISOString(),
      last_error: event.error || null,
      created_at: new Date().toISOString(),
    });
  } catch {
    // Fallback
  }

  if (isInBackoff()) return false;

  // 2. Persist in Storage
  await writeSupabaseStorageDoc(`integration_events/${event.eventId}.json`, event);
  return true;
}

// ==========================================
// 4. IDEMPOTENCY PERSISTENCE
// ==========================================

export async function supabaseGetIdempotentResult(key: string): Promise<any | null> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return null;

  try {
    const { data, error } = await supabase
      .from('idempotency_keys')
      .select('response_body')
      .eq('idempotency_key', key)
      .limit(1);

    if (error && isNetworkFailure(error)) return null;

    if (data && data.length > 0 && data[0].response_body) {
      return data[0].response_body;
    }
  } catch {
    // Continue to storage
  }

  if (isInBackoff()) return null;

  try {
    const stored = await readSupabaseStorageDoc<any>(`idempotency/${key}.json`);
    if (stored) return stored;
  } catch {
    // Fallback
  }

  return null;
}

export async function supabaseSaveIdempotentResult(key: string, result: any, endpoint: string): Promise<void> {
  if (!supabase || !isSupabaseConfigured || isInBackoff()) return;

  try {
    const id = crypto.randomUUID();
    await supabase.from('idempotency_keys').upsert({
      id,
      idempotency_key: key,
      endpoint,
      response_status: 201,
      response_body: result,
      created_at: new Date().toISOString(),
    });
  } catch {
    // Ignore DB error
  }

  if (isInBackoff()) return;

  await writeSupabaseStorageDoc(`idempotency/${key}.json`, result);
}

// Helper to check for standard UUID pattern
function isValidUuid(str: string): boolean {
  if (!str) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
}
