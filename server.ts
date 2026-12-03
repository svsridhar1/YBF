import 'dotenv/config';
import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { ybfStore, INITIAL_BLOGS } from './server/store.js';
import { processAssistantMessage } from './server/assistant.js';
import { isSupabaseConfigured, supabaseGetRegistration, getSupabaseStatus } from './server/supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.path.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.path} -> ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// ==========================================
// 1. BASELINE API CONTRACT (Section 16)
// ==========================================

// GET /api/v1/health
app.get('/api/v1/health', async (req: Request, res: Response) => {
  const webhookUrl = process.env.APP_B_WEBHOOK_URL;
  const isWebhookConfigured = Boolean(webhookUrl && !webhookUrl.includes('example.com') && webhookUrl.trim() !== '');
  const events = await ybfStore.getEvents();
  const sbStatus = getSupabaseStatus();

  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'YBF_APP_A',
    version: '1.0.0',
    environment: 'demo',
    integrations: {
      app_b_webhook: {
        configured: isWebhookConfigured,
        url_configured: Boolean(webhookUrl),
        target_url: webhookUrl || null,
        status: isWebhookConfigured ? 'active' : 'unconfigured_queue_only',
        signature_algorithm: 'HMAC-SHA256',
        events_supported: ['registration.created', 'booking.created', 'registration.confirmed'],
        note: isWebhookConfigured 
          ? 'Live dispatching to App B active' 
          : 'App B webhook URL not set; integration events persist safely in durable queue.',
      },
      supabase: {
        configured: isSupabaseConfigured,
        reachable: sbStatus.reachable,
        mode: isSupabaseConfigured && sbStatus.reachable !== false ? 'live_supabase' : 'in_memory_resilient_store',
        persistence_source: 'Supabase Cloud (events, registrations, bookings, integration_events)',
        storage_bucket: 'persistence_store',
        ...(sbStatus.lastErrorCode ? { last_error_code: sbStatus.lastErrorCode } : {}),
      },
    },
    counts: {
      events: events.length,
      memberships: ybfStore.getMembership().length,
      integrationEvents: ybfStore.getIntegrationEvents(100).length,
    }
  });
});

// GET /api/v1/events
app.get('/api/v1/events', async (req: Request, res: Response) => {
  try {
    const period = req.query.period as string | undefined;
    const events = await ybfStore.getEvents(period);
    res.json({
      success: true,
      count: events.length,
      events,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || 'Error loading events from Supabase',
    });
  }
});

// GET /api/v1/events/:eventId
app.get('/api/v1/events/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const event = await ybfStore.getEventById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found',
        eventId,
      });
    }
    res.json({
      success: true,
      event,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || 'Error loading event from Supabase',
    });
  }
});

// GET /api/v1/membership
app.get('/api/v1/membership', (req: Request, res: Response) => {
  const tiers = ybfStore.getMembership();
  res.json({
    success: true,
    tiers,
    summary: 'YBF offers community membership, curated Founders Circle cohorts, and Chapter leadership fellowships.',
  });
});

// GET /api/v1/bookings/:bookingId
app.get('/api/v1/bookings/:bookingId', async (req: Request, res: Response) => {
  const { bookingId } = req.params;
  const booking = await ybfStore.getBooking(bookingId);
  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Booking not found with the provided ID or Reference code',
      bookingId,
    });
  }
  res.json({
    success: true,
    booking,
  });
});

// GET /api/v1/registrations/:registrationId
app.get('/api/v1/registrations/:registrationId', async (req: Request, res: Response) => {
  const { registrationId } = req.params;
  const registration = await supabaseGetRegistration(registrationId);
  if (!registration) {
    return res.status(404).json({
      success: false,
      error: 'Registration not found with the provided ID or Reference code',
      registrationId,
    });
  }
  res.json({
    success: true,
    registration,
  });
});

// GET /api/v1/integration/events
app.get('/api/v1/integration/events', (req: Request, res: Response) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
  const events = ybfStore.getIntegrationEvents(limit);
  res.json({
    success: true,
    count: events.length,
    integrationEvents: events,
  });
});

// POST /api/v1/events/:eventId/registrations
app.post('/api/v1/events/:eventId/registrations', async (req: Request, res: Response) => {
  const { eventId } = req.params;
  const { fullName, email, phone, company, role, city, notes } = req.body;
  const idempotencyKey = (req.headers['x-idempotency-key'] as string) || req.body.idempotencyKey;

  // Validation
  if (!fullName || !email || !phone || !company) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed: fullName, email, phone, and company are required.',
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid email address format.',
    });
  }

  try {
    const result = await ybfStore.createRegistration({
      eventId,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      company: company.trim(),
      role: (role || 'Founder').trim(),
      city: (city || 'Bengaluru').trim(),
      notes: notes ? notes.trim() : undefined,
      idempotencyKey,
    });

    res.status(result.isIdempotentReplay ? 200 : 201).json({
      success: true,
      isIdempotentReplay: result.isIdempotentReplay,
      registration: result.registration,
      booking: result.booking,
      message: 'Registration confirmed. Booking reference generated and integration event dispatched.',
    });
  } catch (err: any) {
    console.error('[Registration Error]', err);
    res.status(err.message.includes('not found') ? 404 : 500).json({
      success: false,
      error: err.message || 'Internal error creating registration',
    });
  }
});

// POST /api/v1/contact/enquiries
app.post('/api/v1/contact/enquiries', async (req: Request, res: Response) => {
  const { fullName, email, phone, company, city, type, founderStatus, areaOfInterest, message } = req.body;
  const idempotencyKey = (req.headers['x-idempotency-key'] as string) || req.body.idempotencyKey;

  if (!fullName || !email || !message) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed: fullName, email, and message are required.',
    });
  }

  try {
    const result = await ybfStore.createContactEnquiry({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || '').trim(),
      company: (company || '').trim(),
      city: (city || 'India').trim(),
      type: type || 'membership',
      founderStatus,
      areaOfInterest,
      message: message.trim(),
      idempotencyKey,
    });

    res.status(result.isIdempotentReplay ? 200 : 201).json({
      success: true,
      isIdempotentReplay: result.isIdempotentReplay,
      enquiry: result.enquiry,
      message: 'Enquiry received. Integration event logged for App B follow-up.',
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || 'Internal error processing enquiry',
    });
  }
});

// POST /api/v1/business-promotion/enquiries
app.post('/api/v1/business-promotion/enquiries', async (req: Request, res: Response) => {
  const { businessName, contactName, email, phone, category, website, city, description, communityOffer } = req.body;
  const idempotencyKey = (req.headers['x-idempotency-key'] as string) || req.body.idempotencyKey;

  if (!businessName || !contactName || !email || !category) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed: businessName, contactName, email, and category are required.',
    });
  }

  try {
    const result = await ybfStore.createBusinessPromotionEnquiry({
      businessName: businessName.trim(),
      contactName: contactName.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || '').trim(),
      category: category.trim(),
      website: (website || '').trim(),
      city: (city || 'Pan-India').trim(),
      description: (description || '').trim(),
      communityOffer: (communityOffer || '').trim(),
      idempotencyKey,
    });

    res.status(result.isIdempotentReplay ? 200 : 201).json({
      success: true,
      isIdempotentReplay: result.isIdempotentReplay,
      enquiry: result.enquiry,
      message: 'Business listing submitted. Integration event recorded for App B verification.',
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || 'Internal error processing business promotion enquiry',
    });
  }
});

// POST /api/v1/leads
app.post('/api/v1/leads', async (req: Request, res: Response) => {
  const { fullName, email, phone, company, city, source, notes } = req.body;
  const idempotencyKey = (req.headers['x-idempotency-key'] as string) || req.body.idempotencyKey;

  if (!fullName || !email) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed: fullName and email are required.',
    });
  }

  try {
    const result = await ybfStore.createLead({
      source: source || 'waitlist',
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : undefined,
      company: company ? company.trim() : undefined,
      city: city ? city.trim() : undefined,
      notes: notes ? notes.trim() : undefined,
      idempotencyKey,
    });

    res.status(result.isIdempotentReplay ? 200 : 201).json({
      success: true,
      isIdempotentReplay: result.isIdempotentReplay,
      lead: result.lead,
      message: 'Waitlist entry recorded. Integration event dispatched.',
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || 'Internal error saving lead',
    });
  }
});

// POST /api/v1/checkout/status (Demo Checkout Simulator per Section 22)
app.post('/api/v1/checkout/status', async (req: Request, res: Response) => {
  const { sessionId, status, bookingId, amount, currency, customerEmail } = req.body;
  const idempotencyKey = (req.headers['x-idempotency-key'] as string) || req.body.idempotencyKey;

  if (!sessionId || !status) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed: sessionId and status are required.',
    });
  }

  const validStatuses = ['checkout.started', 'payment.success', 'payment.failed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
    });
  }

  try {
    const result = await ybfStore.simulateCheckoutStatus({
      sessionId,
      status,
      bookingId,
      amount,
      currency,
      customerEmail,
      idempotencyKey,
    });

    res.json({
      success: true,
      ...result,
      message: 'Demo checkout status recorded. Integration event created for App B.',
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || 'Internal error simulating checkout',
    });
  }
});

// POST /api/v1/webhooks (Inbound Webhook Receiver for testing & App B two-way verification)
app.post('/api/v1/webhooks', async (req: Request, res: Response) => {
  const signature = req.headers['x-ybf-signature'] || req.headers['x-hub-signature'];
  const eventName = req.headers['x-ybf-event'] || req.body.event || 'test.webhook';
  
  console.log(`[Inbound Webhook Received] event=${eventName} signature=${signature ? 'present' : 'none'}`);

  res.status(200).json({
    received: true,
    acknowledgedAt: new Date().toISOString(),
    event: eventName,
    message: 'Webhook received and acknowledged by YBF App A.',
  });
});

// ==========================================
// 2. ADDITIONAL EXPERIENTIAL APIS
// ==========================================

// GET /api/v1/business-listings
app.get('/api/v1/business-listings', (req: Request, res: Response) => {
  const category = req.query.category as string | undefined;
  const query = req.query.q as string | undefined;
  const listings = ybfStore.getBusinessListings(category, query);
  res.json({
    success: true,
    count: listings.length,
    listings,
  });
});

// GET /api/v1/blogs
app.get('/api/v1/blogs', (req: Request, res: Response) => {
  res.json({
    success: true,
    count: INITIAL_BLOGS.length,
    blogs: INITIAL_BLOGS,
  });
});

// POST /api/v1/assistant/chat (Controlled Server-Side YBF Personal Assistant)
app.post('/api/v1/assistant/chat', async (req: Request, res: Response) => {
  const { message, history } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Message is required.',
    });
  }

  try {
    const reply = await processAssistantMessage(message, history || []);
    res.json({
      success: true,
      ...reply,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || 'Error processing assistant request',
    });
  }
});

// ==========================================
// 3. FRONTEND MIDDLEWARE & STATIC SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[YBF App A] Platform running on http://0.0.0.0:${PORT}`);
    console.log(`[YBF App A] Environment: DEMO ENVIRONMENT`);
    console.log(`[YBF App A] Base API Contract ready at /api/v1/*`);
  });
}

startServer();
