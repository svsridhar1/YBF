import React, { useState, useEffect } from 'react';
import { api } from '../services/apiClient.js';
import { YbfEvent } from '../types/index.js';
import { getEventFeeInfo } from '../utils/eventPricing.js';
import { EditorialEventImage } from '../components/EditorialEventImage.js';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ArrowLeft,
  CheckCircle,
  Shield,
  Tag,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock
} from 'lucide-react';

interface EventDetailPageProps {
  eventId: string;
  onNavigate: (path: string) => void;
}

export const EventDetailPage: React.FC<EventDetailPageProps> = ({ eventId, onNavigate }) => {
  const [event, setEvent] = useState<YbfEvent | null>(null);
  const [relatedEvents, setRelatedEvents] = useState<YbfEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getEventById(eventId)
      .then((res) => {
        if (res.success) {
          setEvent(res.event);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    api.getEvents()
      .then((res) => {
        if (res.success) {
          setRelatedEvents(res.events.filter((e) => e.id !== eventId).slice(0, 2));
        }
      })
      .catch((err) => console.error(err));
  }, [eventId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-28 text-center text-sm text-stone-500">
        Loading event chamber details...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold font-serif text-stone-900">Event Not Found</h2>
        <p className="text-sm text-stone-600">The event you are looking for may have concluded or been rescheduled.</p>
        <button
          onClick={() => onNavigate('/events')}
          className="px-5 py-2.5 bg-stone-950 text-white rounded text-xs font-semibold cursor-pointer"
        >
          Back to Events Catalogue
        </button>
      </div>
    );
  }

  const feeInfo = getEventFeeInfo(event);

  const durationText =
    event.duration ||
    (event.time.toLowerCase().includes('weekend')
      ? 'Full Weekend Immersion'
      : event.time.includes('-')
      ? '2.5 Hours Closed-Door Session'
      : '90 Minutes Virtual Chamber');

  const whoShouldAttend = event.whoShouldAttend || [
    'Active Founders & Co-Founders with operational ventures',
    'Founders navigating margin, burn, or distribution roadblocks',
    'Operators committed to giving advice first before asking',
  ];

  const whatToExpect = event.whatToExpect || [
    'Strict Chatham House Rule: Zero recordings, attribution, or marketing pitches',
    'Vulnerable roundtable format with direct peer teardowns',
    'High-trust connections with like-minded Indian builders',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Back button */}
      <div>
        <button
          onClick={() => onNavigate('/events')}
          className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-stone-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Events</span>
        </button>
      </div>

      {/* 12. ABOVE THE FOLD DECISION EXPERIENCE (Section 12) */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 shadow-xs space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (7 cols): Event Details & Logistics */}
          <div className="lg:col-span-7 space-y-4">
            
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <span className="font-semibold text-amber-800 uppercase tracking-widest font-mono text-[11px]">
                {event.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-stone-600">
                {event.format === 'online' ? 'Confidential Virtual Chamber' : event.city}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-stone-800">{event.period}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold font-serif text-stone-950 leading-tight">
              {event.title}
            </h1>

            <p className="text-base sm:text-lg text-stone-600 leading-relaxed font-light">
              {event.tagline}
            </p>

            {/* Logistics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 text-xs text-stone-700">
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-stone-50 border border-stone-200/80">
                <Calendar className="w-4 h-4 text-stone-500 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase font-mono text-stone-400 block">Date</span>
                  <span className="font-semibold text-stone-900">{event.displayDate}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-stone-50 border border-stone-200/80">
                <Clock className="w-4 h-4 text-stone-500 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase font-mono text-stone-400 block">Time</span>
                  <span className="font-semibold text-stone-900">{event.time}</span>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-center gap-2.5 p-3 rounded-lg bg-stone-50 border border-stone-200/80">
                <MapPin className="w-4 h-4 text-stone-500 shrink-0" />
                <div className="truncate">
                  <span className="text-[10px] uppercase font-mono text-stone-400 block">Location</span>
                  <span className="font-semibold text-stone-900 truncate block">{event.location}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column (5 cols): PASS / TIER + EXACT FEE + CTA (Section 12) */}
          <div className="lg:col-span-5 bg-stone-50 border border-stone-200/90 rounded-xl p-6 sm:p-7 space-y-6">
            
            {/* Pass / Tier */}
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-semibold">
                PASS / TIER
              </span>
              <span className="px-2.5 py-1 rounded bg-stone-200/80 text-stone-800 text-[11px] font-mono font-bold">
                {feeInfo.passTier}
              </span>
            </div>

            {/* FEE BREAKDOWN */}
            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-semibold block">
                FEE
              </span>

              {feeInfo.isComplimentary ? (
                <div className="space-y-1">
                  <span className="text-3xl font-bold font-serif text-stone-950 block">
                    COMPLIMENTARY
                  </span>
                  <span className="text-xs text-emerald-700 font-medium block">
                    ₹0 Total · Verified Founder Pass
                  </span>
                </div>
              ) : feeInfo.isAvailable && feeInfo.baseFee !== null ? (
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between text-stone-700 text-sm">
                    <span>Base Fee</span>
                    <span className="font-mono font-semibold">₹{feeInfo.baseFee.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-baseline justify-between text-stone-500 text-xs">
                    <span>+ {feeInfo.gstPercent}% GST</span>
                    <span className="font-mono">+ ₹{feeInfo.gstAmount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="pt-2 border-t border-stone-200 flex items-baseline justify-between">
                    <span className="text-xs font-mono uppercase font-bold text-stone-500">TOTAL</span>
                    <span className="text-3xl font-bold font-mono text-stone-950">
                      ₹{feeInfo.total?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-xl font-bold font-serif text-stone-950 block">
                    {feeInfo.displayStatus}
                  </span>
                  <span className="text-xs text-stone-500 block">
                    Confirmed upon seat availability review.
                  </span>
                </div>
              )}
            </div>

            {/* Primary Action Button (Section 12: REGISTER NOW — SIMULATED) */}
            <div className="space-y-2 pt-1">
              <button
                onClick={() => onNavigate(`/events/${event.id}/register`)}
                className="w-full py-4 px-6 bg-stone-950 hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all shadow-md uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 text-center"
              >
                <span>REGISTER NOW — SIMULATED</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center space-y-1">
                <p className="text-[11px] font-medium text-amber-800">
                  Demo only — no payment will be processed.
                </p>
                <p className="text-[10px] text-stone-400 font-mono">
                  {event.seatsRemaining} of {event.seatsTotal} seats open · Instant reservation
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Main Grid: Editorial Visual & Detailed Context */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Column (8 cols): Event Sections */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Editorial Visual */}
          <EditorialEventImage
            title={event.title}
            category={event.category}
            city={event.city}
            format={event.format}
            aspectRatio="16:9"
          />

          {/* ABOUT THE EVENT */}
          <div className="p-7 bg-white border border-stone-200 rounded-2xl space-y-4 shadow-xs">
            <h2 className="text-lg font-bold font-serif text-stone-950 uppercase tracking-wider">
              ABOUT THE EVENT
            </h2>
            <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* WHO SHOULD ATTEND */}
          <div className="p-7 bg-white border border-stone-200 rounded-2xl space-y-4 shadow-xs">
            <h2 className="text-lg font-bold font-serif text-stone-950 uppercase tracking-wider">
              WHO SHOULD ATTEND
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-700">
              {whoShouldAttend.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* WHAT TO EXPECT */}
          <div className="p-7 bg-white border border-stone-200 rounded-2xl space-y-4 shadow-xs">
            <h2 className="text-lg font-bold font-serif text-stone-950 uppercase tracking-wider">
              WHAT TO EXPECT
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-700">
              {whatToExpect.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-950 shrink-0 mt-2" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Session Agenda */}
          {event.agenda && event.agenda.length > 0 && (
            <div className="p-7 bg-white border border-stone-200 rounded-2xl space-y-5 shadow-xs">
              <h2 className="text-lg font-bold font-serif text-stone-950 uppercase tracking-wider">
                SESSION AGENDA
              </h2>
              <div className="space-y-4 border-l-2 border-stone-200 pl-4 ml-2">
                {event.agenda.map((item, idx) => (
                  <div key={idx} className="relative space-y-0.5">
                    <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-stone-950" />
                    <p className="text-xs font-semibold text-stone-500 font-mono">{item.time}</p>
                    <p className="text-sm font-medium text-stone-900">{item.topic}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LOCATION / LOGISTICS */}
          <div className="p-7 bg-white border border-stone-200 rounded-2xl space-y-4 shadow-xs">
            <h2 className="text-lg font-bold font-serif text-stone-950 uppercase tracking-wider">
              LOCATION & LOGISTICS
            </h2>
            <div className="space-y-3 text-xs sm:text-sm text-stone-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-stone-900 block">Venue / Format</span>
                  <span>{event.location} ({event.city})</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-stone-900 block">Session Facilitator</span>
                  <span>{event.host} · {event.hostRole}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chatham House Rule Notice */}
          <div className="p-6 bg-stone-100 border border-stone-200 rounded-xl flex items-start gap-4">
            <Shield className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1.5">
              <p className="font-semibold text-stone-950">Chatham House Rule Strictly Enforced</p>
              <p className="text-stone-600 leading-relaxed">
                Participants are free to use information received, but neither the identity nor the affiliation of the speaker(s), nor that of any other participant, may be revealed. Recordings and public promotion are forbidden.
              </p>
            </div>
          </div>

        </div>

        {/* Right Column (4 cols): Sticky Quick Action & Host Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="sticky top-28 bg-white border border-stone-200 rounded-2xl p-6 space-y-6 shadow-md">
            
            <div className="space-y-2 border-b border-stone-100 pb-4">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-semibold">
                CHAMBER CAPACITY
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-bold font-serif text-stone-950">
                  {event.seatsRemaining} seats left
                </span>
                <span className="text-xs font-mono text-stone-500">
                  of {event.seatsTotal} total
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Roundtables are capped to preserve high-trust conversation.
              </p>
            </div>

            <button
              onClick={() => onNavigate(`/events/${event.id}/register`)}
              className="w-full py-3.5 px-4 bg-stone-950 hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all shadow-md uppercase tracking-wider cursor-pointer text-center"
            >
              REGISTER NOW — SIMULATED
            </button>

            <p className="text-[11px] text-stone-500 text-center">
              Demo only — no payment will be processed.
            </p>

            <div className="pt-2 border-t border-stone-100 text-xs text-stone-600 space-y-2">
              <span className="font-semibold text-stone-900 block text-[11px] uppercase tracking-wider font-mono">
                Host / Steward
              </span>
              <p className="font-medium text-stone-950">{event.host}</p>
              <p className="text-stone-500 text-[11px]">{event.hostRole}</p>
            </div>

          </div>
        </div>

      </div>

      {/* Related Upcoming Sessions */}
      {relatedEvents.length > 0 && (
        <div className="pt-10 border-t border-stone-200 space-y-6">
          <h2 className="text-2xl font-bold font-serif text-stone-950">
            Other Upcoming Sessions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedEvents.map((rEvt) => {
              const rFee = getEventFeeInfo(rEvt);
              return (
                <div
                  key={rEvt.id}
                  onClick={() => onNavigate(`/events/${rEvt.id}`)}
                  className="p-6 bg-white border border-stone-200 rounded-xl hover:border-stone-400 transition-colors cursor-pointer space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-semibold text-amber-800 uppercase font-mono">{rEvt.category}</span>
                    <span>{rEvt.displayDate}</span>
                  </div>
                  <h3 className="text-lg font-bold font-serif text-stone-950">{rEvt.title}</h3>
                  <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">{rEvt.tagline}</p>
                  <div className="pt-2 flex items-center justify-between text-xs border-t border-stone-100">
                    <span className="text-stone-500">{rEvt.city}</span>
                    <span className="font-semibold text-stone-900 font-mono">
                      {rFee.isComplimentary ? 'COMPLIMENTARY' : rFee.displayStatus}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
