import React, { useState, useEffect } from 'react';
import { api } from '../services/apiClient.js';
import { YbfEvent, Booking } from '../types/index.js';
import { getEventFeeInfo } from '../utils/eventPricing.js';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  Calendar,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Info
} from 'lucide-react';

interface EventRegisterPageProps {
  eventId: string;
  onNavigate: (path: string) => void;
  onOpenIntegrationModal: () => void;
}

export const EventRegisterPage: React.FC<EventRegisterPageProps> = ({
  eventId,
  onNavigate,
  onOpenIntegrationModal,
}) => {
  const [event, setEvent] = useState<YbfEvent | null>(null);
  const [loading, setLoading] = useState(true);

  // Form State (preserving ALL existing fields)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('Founder / CEO');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [agreeRules, setAgreeRules] = useState(false);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.getEventById(eventId)
      .then((res) => {
        if (res.success) {
          setEvent(res.event);
          setCity(res.event.city === 'Pan-India Virtual' ? 'Bengaluru' : res.event.city);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [eventId]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!agreeRules) {
      setErrorMsg('Please acknowledge the Chatham House confidentiality agreement to proceed.');
      return;
    }

    if (!fullName || !email || !phone || !company) {
      setErrorMsg('Please fill in all mandatory attendee fields marked with an asterisk (*).');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.registerForEvent(eventId, {
        fullName,
        email,
        phone,
        company,
        role,
        city,
        notes,
      });

      if (res.success && res.booking) {
        setConfirmedBooking(res.booking);
      } else {
        throw new Error(res.message || 'Registration failed');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error creating registration');
    } finally {
      setSubmitting(false);
    }
  };

  const copyBookingRef = () => {
    if (confirmedBooking?.reference) {
      navigator.clipboard.writeText(confirmedBooking.reference);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-28 text-center text-sm text-stone-500">
        Loading event registration chamber...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold font-serif text-stone-900">Event Not Found</h2>
        <p className="text-xs text-stone-500">The requested event could not be located in our catalogue.</p>
        <button
          onClick={() => onNavigate('/events')}
          className="px-5 py-2.5 bg-stone-950 text-white rounded text-xs font-semibold cursor-pointer"
        >
          Return to Events
        </button>
      </div>
    );
  }

  const feeInfo = getEventFeeInfo(event);

  // --- 3. CONFIRMATION SCREEN (Section 3) ---
  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-8 animate-in fade-in">
        
        {/* Success Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-[11px] font-mono font-semibold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span>CONFIRMED · DEMO</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold font-serif text-stone-950 tracking-tight">
            REGISTRATION CONFIRMED
          </h1>
          <p className="text-sm sm:text-base text-stone-600 max-w-lg mx-auto leading-relaxed">
            You're all set for: <strong className="text-stone-900 font-serif block text-lg mt-1">{confirmedBooking.event.title}</strong>
          </p>
        </div>

        {/* Confirmation Details Card */}
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 space-y-6 shadow-sm">
          
          {/* Registration Reference Block */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-stone-50 border border-stone-200/80 rounded-xl">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 font-semibold block">
                Registration Reference
              </span>
              <p className="text-2xl sm:text-3xl font-mono font-bold text-stone-950 tracking-tight mt-0.5">
                {confirmedBooking.reference}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-stone-200/80 text-stone-700 font-mono text-[11px] font-medium">
                STATUS: CONFIRMED · DEMO
              </span>
              <button
                onClick={copyBookingRef}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded text-xs font-semibold transition-colors cursor-pointer shadow-xs"
              >
                {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-stone-500" />}
                <span>{copiedRef ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Event Details Grid */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
              Event Logistics
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-700">
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-stone-50/60 border border-stone-100">
                <Calendar className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-mono">Date</span>
                  <span className="font-semibold text-stone-900">{confirmedBooking.event.displayDate}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-stone-50/60 border border-stone-100">
                <Clock className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-mono">Time</span>
                  <span className="font-semibold text-stone-900">{confirmedBooking.event.time}</span>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-start gap-2.5 p-3 rounded-lg bg-stone-50/60 border border-stone-100">
                <MapPin className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-mono">Location</span>
                  <span className="font-semibold text-stone-900">{confirmedBooking.event.location}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Attendee Details */}
          <div className="border-t border-stone-100 pt-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
              Registered Attendee
            </h3>
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200/80 text-xs space-y-1">
              <p className="font-bold text-stone-950 text-sm">
                {confirmedBooking.attendee.fullName} · {confirmedBooking.attendee.role}
              </p>
              <p className="text-stone-600 font-medium">
                {confirmedBooking.attendee.company} · {confirmedBooking.attendee.city}
              </p>
              <p className="text-stone-500 font-mono text-[11px] pt-1">
                {confirmedBooking.attendee.email} · {confirmedBooking.attendee.phone}
              </p>
            </div>
          </div>

          {/* Fee & Chatham House Notice */}
          <div className="p-4 bg-stone-50/90 border border-stone-200 rounded-xl flex items-start gap-3 text-xs text-stone-600">
            <ShieldCheck className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold text-stone-950 block">Chatham House Confidentiality Enforced</span>
              <p className="leading-relaxed">
                What is discussed inside the room remains confidential. Your registration is persisted to Supabase and dispatched to the App B secretariat ledger.
              </p>
            </div>
          </div>

          {/* Primary Action Buttons (Section 3: [ VIEW EVENT ] & [ BACK TO EVENTS ]) */}
          <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => onNavigate(`/events/${event.id}`)}
              className="w-full sm:w-auto px-6 py-3 bg-stone-950 hover:bg-stone-800 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer text-center"
            >
              VIEW EVENT
            </button>

            <button
              onClick={() => onNavigate('/events')}
              className="w-full sm:w-auto px-6 py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer text-center"
            >
              BACK TO EVENTS
            </button>
          </div>

        </div>

        {/* Secretariat Diagnostics Link */}
        <div className="text-center pt-2">
          <button
            onClick={onOpenIntegrationModal}
            className="text-xs text-stone-500 hover:text-stone-800 underline underline-offset-2 font-mono cursor-pointer"
          >
            Inspect App B Webhook Ledger & Supabase Row →
          </button>
        </div>

      </div>
    );
  }

  // --- REGISTRATION FORM SCREEN ---
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Back button */}
      <div>
        <button
          onClick={() => onNavigate(`/events/${event.id}`)}
          className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-stone-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Event Overview</span>
        </button>
      </div>

      {/* 4. SUBTLE 3-STEP PROGRESS INDICATOR (Section 4) */}
      <div className="bg-white border border-stone-200/80 rounded-xl p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          
          {/* Step 1 */}
          <div className="flex flex-col items-center gap-1 border-b-2 border-stone-950 pb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-bold">
              STEP 1
            </span>
            <span className="font-semibold text-stone-950 text-[11px] sm:text-xs">
              YOUR DETAILS
            </span>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center gap-1 border-b-2 border-stone-950 pb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-bold">
              STEP 2
            </span>
            <span className="font-semibold text-stone-950 text-[11px] sm:text-xs">
              EVENT & FEE
            </span>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center gap-1 border-b-2 border-stone-300 pb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold">
              STEP 3
            </span>
            <span className="font-semibold text-stone-400 text-[11px] sm:text-xs">
              CONFIRM REGISTRATION
            </span>
          </div>

        </div>
      </div>

      {/* Section Header */}
      <div className="space-y-1">
        <span className="text-xs font-semibold text-amber-800 uppercase tracking-widest font-mono">
          Executive Seat Reservation · {event.city}
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-stone-950 tracking-tight">
          Confirm Your Registration
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          {event.title}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Attendee Form (Section 13) */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
          
          <div className="border-b border-stone-100 pb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold font-serif text-stone-900">
              Attendee Details
            </h2>
            <span className="text-[11px] text-stone-400 font-mono">
              * Required fields
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Vikram Joshi"
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-950 bg-stone-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Work / Founder Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vikram@venture.in"
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-950 bg-stone-50/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Phone (with WhatsApp) *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-950 bg-stone-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Company / Venture Name *
                </label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. FlowSync AI"
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-950 bg-stone-50/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Founder Role / Designation *
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-950 bg-white"
                >
                  <option value="Founder / Co-Founder">Founder / Co-Founder</option>
                  <option value="CEO / Managing Director">CEO / Managing Director</option>
                  <option value="CTO / Tech Lead">CTO / Tech Lead</option>
                  <option value="Executive Operator">Executive Operator</option>
                  <option value="Aspiring Founder">Aspiring Founder</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bengaluru, Mumbai, Delhi NCR"
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-950 bg-stone-50/50"
                />
              </div>
            </div>

            {/* Optional Dilemma Field */}
            <div className="pt-1">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Dilemma or Topic You'd Like Discussed (Optional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Managing B2B enterprise procurement cycles, navigating dilution in bridge rounds, supplier credit terms..."
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-950 bg-stone-50/50"
              />
            </div>

            {/* Chatham House Rule Agreement */}
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl flex items-start gap-3">
              <input
                type="checkbox"
                id="agree-rules"
                checked={agreeRules}
                onChange={(e) => setAgreeRules(e.target.checked)}
                className="mt-0.5 rounded text-stone-950 focus:ring-stone-950 cursor-pointer h-4 w-4"
              />
              <label htmlFor="agree-rules" className="text-xs text-stone-700 cursor-pointer leading-relaxed">
                <span className="font-semibold text-stone-900 block mb-0.5">
                  Chatham House Confidentiality Agreement *
                </span>
                What is discussed inside the chamber stays inside. No pitching, recording, or attribution without explicit consent.
              </label>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-700 bg-rose-50 p-3.5 rounded-lg border border-rose-200">
                {errorMsg}
              </p>
            )}

            {/* Form CTA (Section 1 & 13) */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-6 bg-stone-950 hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow-md uppercase tracking-wider flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <span>CONFIRMING REGISTRATION...</span>
                ) : (
                  <>
                    <span>CONFIRM REGISTRATION — SIMULATED</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-center space-y-1">
                <p className="text-[11px] font-medium text-amber-800">
                  Demo only — no payment will be processed.
                </p>
                <p className="text-[10px] text-stone-400 font-mono">
                  Persists to Supabase & dispatches live App B webhooks.
                </p>
              </div>
            </div>

          </form>

        </div>

        {/* Right Column: Selected Event & Exact Fee Breakdown (Section 1) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-7 space-y-6 shadow-sm sticky top-28">
            
            {/* SELECTED EVENT */}
            <div className="space-y-1 border-b border-stone-100 pb-4">
              <span className="text-[10px] font-semibold text-amber-800 uppercase tracking-widest font-mono">
                SELECTED EVENT
              </span>
              <h3 className="text-lg font-bold font-serif text-stone-950 leading-snug">
                {event.title}
              </h3>
            </div>

            {/* Event Metadata */}
            <div className="space-y-3 text-xs text-stone-600">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-stone-400 shrink-0" />
                <span className="font-semibold text-stone-900">{event.displayDate}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                <span>{event.time}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-stone-400 shrink-0" />
                <span className="truncate">{event.location}</span>
              </div>
              <div className="pt-1 flex items-center justify-between text-[11px] text-stone-500 border-t border-stone-100">
                <span>Pass Tier:</span>
                <span className="font-semibold text-stone-900 font-mono">{feeInfo.passTier}</span>
              </div>
            </div>

            {/* FEE BREAKDOWN (Section 1) */}
            <div className="border-t border-stone-200 pt-5 space-y-3">
              <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider font-mono block">
                FEE BREAKDOWN
              </span>

              {feeInfo.isComplimentary ? (
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-stone-600">
                    <span>Event Fee</span>
                    <span className="font-semibold text-emerald-800 uppercase">COMPLIMENTARY</span>
                  </div>
                  <div className="flex items-center justify-between text-stone-500 text-[11px]">
                    <span>GST (0%)</span>
                    <span>₹0</span>
                  </div>
                  <div className="border-t border-stone-200 pt-3 flex items-center justify-between text-base font-bold text-stone-950 font-mono">
                    <span>TOTAL</span>
                    <span>₹0</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 pt-1">
                    Complimentary entry for verified founders upon capacity review.
                  </p>
                </div>
              ) : feeInfo.isAvailable && feeInfo.baseFee !== null ? (
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-stone-600">
                    <span>Event Fee</span>
                    <span className="font-semibold text-stone-900 font-mono">
                      ₹{feeInfo.baseFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-stone-500 text-[11px]">
                    <span>GST {feeInfo.gstPercent}%</span>
                    <span className="font-mono">
                      ₹{(feeInfo.gstAmount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="border-t border-stone-200 pt-3 flex items-center justify-between text-base font-bold text-stone-950 font-mono">
                    <span>TOTAL</span>
                    <span>₹{(feeInfo.total || 0).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-stone-50 rounded-lg border border-stone-200 text-stone-600 text-xs">
                    {feeInfo.displayStatus}
                  </div>
                  <div className="border-t border-stone-200 pt-2 flex items-center justify-between text-xs font-semibold text-stone-900">
                    <span>RSVP Status</span>
                    <span>Confirmed at Check-in</span>
                  </div>
                </div>
              )}
            </div>

            {/* Action Button on Summary Card */}
            <div className="space-y-2 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={submitting}
                className="w-full py-3.5 px-4 bg-stone-950 hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow-md uppercase tracking-wider text-center"
              >
                {submitting ? 'PROCESSING...' : 'REGISTER NOW — SIMULATED'}
              </button>

              <p className="text-[10px] text-stone-500 text-center">
                Demo only — no payment will be processed.
              </p>
            </div>

            {/* Capacity note */}
            <div className="border-t border-stone-100 pt-3 text-[11px] text-stone-500 flex items-center justify-between">
              <span>Seats: {event.seatsRemaining} of {event.seatsTotal} remaining</span>
              <span className="font-mono text-stone-700">{event.city}</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
