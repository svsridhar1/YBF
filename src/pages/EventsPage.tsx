import React, { useState, useEffect } from 'react';
import { api } from '../services/apiClient.js';
import { YbfEvent, EventPeriod } from '../types/index.js';
import { getEventFeeInfo } from '../utils/eventPricing.js';
import { EditorialEventImage } from '../components/EditorialEventImage.js';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ArrowRight,
  ShieldCheck,
  Tag
} from 'lucide-react';

interface EventsPageProps {
  onNavigate: (path: string) => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({ onNavigate }) => {
  const [events, setEvents] = useState<YbfEvent[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<EventPeriod>('All');
  const [loading, setLoading] = useState(true);

  const periods: EventPeriod[] = ['All', 'Today', 'This Week', 'Next Week', 'This Month', 'Next Month'];

  useEffect(() => {
    setLoading(true);
    api.getEvents(selectedPeriod)
      .then((res) => {
        if (res.success) {
          setEvents(res.events);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedPeriod]);

  // Featured event (first one in current list)
  const featuredEvent = events.length > 0 ? events[0] : null;
  const standardEvents = events.length > 1 ? events.slice(1) : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Page Header */}
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
          YBF Curated Chambers & Circles
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-serif text-stone-950 tracking-tight">
          Events & Founder Gatherings
        </h1>
        <p className="text-base text-stone-600 leading-relaxed font-light">
          Confidential breakfasts, city sundowner mixers, and unrecorded virtual AMAs. Every gathering runs strictly under the Chatham House Rule without investor pitching.
        </p>
      </div>

      {/* Filter Tabs (Interactive Segmented Controls) */}
      <div className="flex items-center gap-1.5 p-1 bg-stone-200/70 rounded-lg overflow-x-auto max-w-full w-fit">
        {periods.map((period) => (
          <button
            key={period}
            onClick={() => setSelectedPeriod(period)}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              selectedPeriod === period
                ? 'bg-white text-stone-950 shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-950'
            }`}
          >
            {period}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-24 text-center text-sm text-stone-500">
          Loading scheduled gatherings...
        </div>
      ) : events.length === 0 ? (
        <div className="py-20 text-center space-y-3 border border-dashed border-stone-300 rounded-xl bg-white p-8">
          <p className="text-base font-semibold text-stone-900 font-serif">
            No events found for period "{selectedPeriod}"
          </p>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try switching the period filter to "All" or enquire to host a gathering in your chapter city.
          </p>
          <button
            onClick={() => setSelectedPeriod('All')}
            className="text-xs font-semibold text-stone-950 underline underline-offset-4 cursor-pointer"
          >
            View all scheduled events
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          
          {/* Featured Event Showcase (Section 5) */}
          {featuredEvent && (
            <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 p-4 sm:p-6 flex flex-col justify-center">
                <EditorialEventImage
                  title={featuredEvent.title}
                  category={featuredEvent.category}
                  city={featuredEvent.city}
                  format={featuredEvent.format}
                  aspectRatio="16:9"
                  className="w-full h-full min-h-[240px]"
                />
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-semibold text-amber-800 uppercase tracking-widest font-mono">
                      FEATURED SESSION · {featuredEvent.category}
                    </span>
                    <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                      {getEventFeeInfo(featuredEvent).isComplimentary ? 'COMPLIMENTARY' : getEventFeeInfo(featuredEvent).displayStatus}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-950 leading-snug">
                    {featuredEvent.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {featuredEvent.tagline}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-stone-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span className="font-medium text-stone-900">{featuredEvent.displayDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span>{featuredEvent.time}</span>
                    </div>
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span className="truncate">{featuredEvent.location}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-stone-500">
                    <span className="font-semibold text-stone-900 tabular-nums">
                      {featuredEvent.seatsRemaining}
                    </span>
                    <span> of {featuredEvent.seatsTotal} seats open</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onNavigate(`/events/${featuredEvent.id}`)}
                      className="px-4 py-2 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-md transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => onNavigate(`/events/${featuredEvent.id}/register`)}
                      className="px-5 py-2 text-xs font-bold text-white bg-stone-950 hover:bg-stone-800 rounded-md transition-colors cursor-pointer uppercase tracking-wider"
                    >
                      Register — Simulated
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Standard Event Cards Grid */}
          {standardEvents.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {standardEvents.map((evt) => {
                const fee = getEventFeeInfo(evt);
                const duration =
                  evt.duration ||
                  (evt.time.toLowerCase().includes('weekend')
                    ? 'Weekend Immersion'
                    : evt.time.includes('-')
                    ? '2.5 Hours'
                    : '90 Minutes');

                return (
                  <div
                    key={evt.id}
                    className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-stone-400 transition-colors shadow-xs"
                  >
                    <div>
                      {/* Event Editorial Thumbnail Header */}
                      <EditorialEventImage
                        title={evt.title}
                        category={evt.category}
                        city={evt.city}
                        format={evt.format}
                        aspectRatio="16:9"
                        className="rounded-none border-b border-stone-100"
                      />

                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span className="font-semibold text-amber-800 uppercase tracking-widest font-mono text-[11px]">
                            {evt.category}
                          </span>
                          <span className="text-[11px] font-mono text-stone-500">
                            {evt.format === 'online' ? 'Online Salon' : evt.city}
                          </span>
                        </div>

                        <h3 className="text-xl font-bold font-serif text-stone-950 leading-snug line-clamp-2">
                          {evt.title}
                        </h3>

                        <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                          {evt.tagline}
                        </p>

                        {/* Prominent Price & Fee Box */}
                        <div className="p-3 bg-stone-50 border border-stone-200/80 rounded-lg flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block">
                              Pass Fee
                            </span>
                            <span className="text-sm font-bold font-serif text-stone-950">
                              {fee.isComplimentary ? 'COMPLIMENTARY' : (fee.baseFee ? `₹${fee.baseFee.toLocaleString('en-IN')}` : fee.displayStatus)}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-stone-500">
                            {fee.isComplimentary ? '₹0 Member Pass' : (fee.baseFee ? `+ ${fee.gstPercent}% GST` : 'At Check-in')}
                          </span>
                        </div>

                        {/* Logistics */}
                        <div className="pt-2 border-t border-stone-100 text-xs text-stone-600 space-y-2">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span className="font-medium text-stone-900">{evt.displayDate}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>{evt.time} ({duration})</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span className="truncate">{evt.location}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer with CTA */}
                    <div className="px-6 pb-6 pt-2 border-t border-stone-100 flex items-center justify-between">
                      <div className="text-[11px] text-stone-500">
                        <span className="font-semibold text-stone-900 tabular-nums">
                          {evt.seatsRemaining}
                        </span>
                        <span> seats open</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onNavigate(`/events/${evt.id}`)}
                          className="px-3 py-1.5 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => onNavigate(`/events/${evt.id}/register`)}
                          className="px-3.5 py-1.5 text-xs font-bold text-white bg-stone-950 hover:bg-stone-800 rounded transition-colors cursor-pointer"
                        >
                          Register · Demo
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* Host with Us / City Chapter CTA */}
      <div className="bg-stone-950 text-stone-100 rounded-2xl p-8 sm:p-12 space-y-4">
        <span className="text-xs uppercase tracking-widest text-amber-400 font-mono font-semibold">
          Expand the Sanctuary
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold font-serif text-white max-w-xl">
          Want to bring a YBF Founder Breakfast or Salon to your city?
        </h2>
        <p className="text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
          We collaborate with seasoned founders, verified venture spaces, and local chapter stewards in Hyderabad, Pune, Chennai, and tier-2 hubs.
        </p>
        <div className="pt-2">
          <button
            onClick={() => onNavigate('/membership')}
            className="px-6 py-3 text-xs font-semibold text-stone-950 bg-stone-100 hover:bg-white rounded-md transition-colors cursor-pointer uppercase tracking-wider"
          >
            Apply to Own a Chapter
          </button>
        </div>
      </div>

    </div>
  );
};
