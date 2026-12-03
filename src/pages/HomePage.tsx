import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Calendar,
  Users,
  Shield,
  Sparkles,
  Building2,
  BookOpen,
  Clock,
  MapPin,
  ChevronRight,
  Smartphone,
  MessageSquare,
  Compass,
  Award
} from 'lucide-react';
import { api } from '../services/apiClient.js';
import { YbfEvent } from '../types/index.js';
import { getEventFeeInfo } from '../utils/eventPricing.js';
import { EditorialEventImage } from '../components/EditorialEventImage.js';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenAssistant: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenAssistant }) => {
  const [upcomingEvents, setUpcomingEvents] = useState<YbfEvent[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistName, setWaitlistName] = useState('');
  const [waitlistPhone, setWaitlistPhone] = useState('');
  const [waitlistCompany, setWaitlistCompany] = useState('');
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [waitlistMessage, setWaitlistMessage] = useState('');

  useEffect(() => {
    api.getEvents()
      .then((res) => {
        if (res.success && res.events) {
          setUpcomingEvents(res.events.slice(0, 3));
        }
      })
      .catch((err) => console.error(err));

    api.getBlogs()
      .then((res) => {
        if (res.success && res.blogs) {
          setBlogs(res.blogs.slice(0, 3));
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleHeroWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail || !waitlistName) return;

    setWaitlistStatus('loading');
    try {
      await api.submitLead({
        fullName: waitlistName,
        email: waitlistEmail,
        phone: waitlistPhone,
        company: waitlistCompany,
        source: 'website_hero',
        notes: 'Submitted via Home Page membership waitlist',
      });
      setWaitlistStatus('success');
      setWaitlistMessage('Your application has been received. Our chapter concierge will contact you shortly.');
      setWaitlistEmail('');
      setWaitlistName('');
      setWaitlistPhone('');
      setWaitlistCompany('');
    } catch (err: any) {
      setWaitlistStatus('error');
      setWaitlistMessage(err.message || 'Failed to submit. Please try again.');
    }
  };

  return (
    <div className="space-y-24 pb-20">
      
      {/* 1. HERO SECTION (Aligned with live YBF positioning) */}
      <section className="pt-16 sm:pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-900 bg-amber-50/90 border border-amber-200/80 px-3.5 py-1.5 rounded-full font-mono">
            <span>India's High-Trust Founder Community</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-stone-950 font-serif leading-[1.08] text-balance">
            Every great founder needs someone.
          </h1>

          <p className="text-lg sm:text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed font-light">
            YBF connects 2,000+ ambitious entrepreneurs across India through confidential peer problem-solving, intimate breakfast roundtables, and high-trust advisory circles.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigate('/waitlist')}
              className="w-full sm:w-auto px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-white bg-stone-950 hover:bg-stone-800 rounded-md transition-all shadow-sm cursor-pointer"
            >
              Join the Community
            </button>
            <button
              onClick={() => onNavigate('/events')}
              className="w-full sm:w-auto px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-stone-800 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-md transition-all cursor-pointer"
            >
              Explore Gatherings
            </button>
          </div>

          {/* Micro proof line */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-stone-500 font-sans">
            <span>2,000+ Verified Founders</span>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <span>Weekly Confidential Sessions</span>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <span>Chatham House Rules</span>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <span>Zero Sales Pitches</span>
          </div>
        </div>

        {/* Hero Editorial Composition */}
        <div className="mt-14 max-w-5xl mx-auto rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-5 shadow-xs">
          <div className="relative rounded-xl bg-stone-950 text-stone-100 p-8 sm:p-14 overflow-hidden">
            <div className="relative z-10 max-w-2xl space-y-5">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold font-mono">
                The YBF Philosophy
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold font-serif text-white text-balance leading-snug">
                "Building a business is lonely enough. Your peer community should be a sanctuary, not another pitch competition."
              </h2>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-light">
                Created by Avikaa Singh to replace the posturing of traditional networking with radical vulnerability, reciprocal mentorship, and practical problem-solving.
              </p>
            </div>
            
            {/* Ambient luxury lighting */}
            <div className="absolute right-0 bottom-0 top-0 w-1/2 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-600/15 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* 2. COMMUNITY STATISTICS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-y border-stone-200">
          <div>
            <p className="text-3xl sm:text-4xl font-bold font-serif text-stone-950 tabular-nums">2,000+</p>
            <p className="text-xs font-semibold text-stone-500 mt-1 uppercase tracking-widest font-mono">Verified Founders</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-bold font-serif text-stone-950 tabular-nums">5+</p>
            <p className="text-xs font-semibold text-stone-500 mt-1 uppercase tracking-widest font-mono">City Chapters</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-bold font-serif text-stone-950 tabular-nums">Weekly</p>
            <p className="text-xs font-semibold text-stone-500 mt-1 uppercase tracking-widest font-mono">Closed Gatherings</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-bold font-serif text-stone-950 tabular-nums">100%</p>
            <p className="text-xs font-semibold text-stone-500 mt-1 uppercase tracking-widest font-mono">Confidentiality</p>
          </div>
        </div>
      </section>

      {/* 3. WHAT JOINING YBF MEANS (Founder/Community Positioning) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
            What Joining YBF Means
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold font-serif text-stone-950">
            A sanctuary engineered for mutual growth, vulnerability, and real founder friendships.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="p-8 rounded-xl bg-white border border-stone-200/90 space-y-4 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-900">
              <Users className="w-5 h-5 text-stone-800" />
            </div>
            <h3 className="text-xl font-bold font-serif text-stone-950">
              Curated Peer Circles
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              Matched into intimate cohorts of complementary founders at similar inflection points to solve unit economics, talent retention, and burn challenges.
            </p>
          </div>

          <div className="p-8 rounded-xl bg-white border border-stone-200/90 space-y-4 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-900">
              <Shield className="w-5 h-5 text-stone-800" />
            </div>
            <h3 className="text-xl font-bold font-serif text-stone-950">
              Radical Confidentiality
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              Governed strictly by the Chatham House Rule. Speak plainly about cash crunches, co-founder frictions, and investor pressure without fear of judgment.
            </p>
          </div>

          <div className="p-8 rounded-xl bg-white border border-stone-200/90 space-y-4 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-900">
              <Compass className="w-5 h-5 text-stone-800" />
            </div>
            <h3 className="text-xl font-bold font-serif text-stone-950">
              Give-First Ethos
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              Every member pledges to share candid playbooks, introduce dependable suppliers, and support peers before seeking introductions for themselves.
            </p>
          </div>

        </div>
      </section>

      {/* 4. WEEKLY ONLINE EVENTS & OFFLINE MEETUPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 pb-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
              Gatherings & Salons
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-stone-950">
              Weekly Online AMAs & Intimate City Meetups
            </h2>
            <p className="text-sm text-stone-600 font-light">
              From Indiranagar breakfast roundtables to confidential Pan-India Zoom chambers.
            </p>
          </div>

          <button
            onClick={() => onNavigate('/events')}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-950 hover:text-stone-700 cursor-pointer self-start md:self-auto"
          >
            <span>View All Gatherings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Three Featured Events from API */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upcomingEvents.map((evt) => {
            const fee = getEventFeeInfo(evt);
            return (
              <div
                key={evt.id}
                className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-stone-400 transition-colors shadow-xs"
              >
                <div>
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
                      <span className="font-semibold text-amber-800 uppercase font-mono text-[11px]">
                        {evt.category}
                      </span>
                      <span className="text-xs text-stone-500 font-mono">
                        {evt.format === 'online' ? 'Online Salon' : 'In-Person Gathering'}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold font-serif text-stone-950 leading-snug line-clamp-2">
                      {evt.title}
                    </h3>

                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {evt.tagline}
                    </p>

                    {/* Prominent Price / Fee Section */}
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
                        {fee.isComplimentary ? '₹0 Member Access' : (fee.baseFee ? '+ 18% GST' : 'At Registration')}
                      </span>
                    </div>

                    <div className="pt-2 text-xs text-stone-500 space-y-1.5 border-t border-stone-100">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span className="font-medium text-stone-900">{evt.displayDate}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span className="truncate">{evt.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 border-t border-stone-100 flex items-center justify-between">
                  <button
                    onClick={() => onNavigate(`/events/${evt.id}`)}
                    className="text-xs font-semibold text-stone-700 hover:text-stone-950 cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onNavigate(`/events/${evt.id}/register`)}
                    className="px-4 py-2 bg-stone-950 hover:bg-stone-800 text-white text-xs font-semibold rounded transition-colors uppercase tracking-wider cursor-pointer"
                  >
                    Register Now
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. MENTORSHIP & GUIDANCE + MOBILE APP FUTURE EXPERIENCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          
          {/* Mentorship & Guidance */}
          <div className="bg-stone-950 text-white rounded-2xl p-8 sm:p-12 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-mono font-semibold">
                Mentorship & Guidance
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold font-serif text-white leading-snug">
                Real operational guidance from founders who have crossed your stage.
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-light">
                No textbook theories. Gain direct access to seasoned bootstrapped and venture-backed operators who share actual procurement playbooks, supplier term agreements, and team restructuring frameworks.
              </p>
            </div>

            <div className="pt-4 border-t border-stone-800">
              <button
                onClick={() => onNavigate('/membership')}
                className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300 hover:text-white uppercase tracking-wider cursor-pointer"
              >
                <span>Learn About Founders Circle</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile App & Future Community Channels */}
          <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-12 space-y-6 flex flex-col justify-between shadow-xs">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
                <Smartphone className="w-4 h-4" />
                <span>The YBF Mobile App</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold font-serif text-stone-950 leading-snug">
                Your private founder community in your pocket.
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
                We are building the dedicated YBF mobile platform: instant founder discovery by city, private direct messaging, member deal claims, and 1-tap RSVP passes for confidential roundtables.
              </p>
            </div>

            <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500">Waitlist Open for Verified Members</span>
              <button
                onClick={() => onNavigate('/waitlist')}
                className="px-4 py-2 bg-stone-950 text-white rounded text-xs font-semibold hover:bg-stone-800 transition-colors uppercase tracking-wider"
              >
                Join App Waitlist
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 6. BUSINESS VISIBILITY & RECIPROCAL OFFERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 pb-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
              Business Visibility & Directory
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-stone-950">
              Support and buy from fellow founders.
            </h2>
            <p className="text-sm text-stone-600 font-light">
              Browse 200+ verified businesses in our community directory offering exclusive reciprocity deals.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('/list-business')}
              className="px-4 py-2 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-md transition-colors"
            >
              List Your Business
            </button>
            <button
              onClick={() => onNavigate('/business-listing')}
              className="px-4 py-2 text-xs font-semibold text-white bg-stone-950 hover:bg-stone-800 rounded-md transition-colors"
            >
              Browse Directory
            </button>
          </div>
        </div>
      </section>

      {/* 7. ABOUT YBF & FOUNDER STORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-stone-100/90 border border-stone-200 rounded-2xl p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-8 bg-white rounded-xl text-center space-y-3 shadow-xs">
            <div className="w-24 h-24 rounded-full bg-stone-950 text-amber-400 flex items-center justify-center text-3xl font-bold font-serif">
              AS
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif text-stone-950">
                Avikaa Singh
              </h3>
              <p className="text-xs font-semibold text-amber-800 uppercase tracking-widest font-mono">
                Founder & CEO, YBF
              </p>
            </div>
            <p className="text-xs text-stone-500 italic max-w-xs pt-1 font-serif">
              "We didn't need another networking conference. We needed true companions who understand the quiet weight of payroll."
            </p>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
              The YBF Origin
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-950">
              Why Your Best Friend Exists
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              When Avikaa Singh was scaling her early venture, she attended countless networking meetups in Mumbai and Bengaluru. The atmosphere was always the same: entrepreneurs exchanging business cards, exaggerating metrics, and hiding their genuine struggles.
            </p>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              One Sunday morning, she gathered four other founders for coffee with a single ground rule: zero elevator pitches. For four uninterrupted hours, they shared vulnerable truths about working capital dips, supplier delays, and personal burnout. That single gathering was the spark for YBF.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-2 text-xs font-semibold text-stone-950 hover:text-stone-700 uppercase tracking-wider cursor-pointer"
              >
                <span>Read the Complete Story</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 8. BLOGS & ESSAYS */}
      {blogs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 pb-6">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
                The YBF Journal
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-serif text-stone-950">
                Essays on Founder Realities & Unit Economics
              </h2>
            </div>

            <button
              onClick={() => onNavigate('/blogs')}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-950 hover:text-stone-700 cursor-pointer self-start md:self-auto"
            >
              <span>View All Articles</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.map((b) => (
              <div
                key={b.id}
                onClick={() => onNavigate('/blogs')}
                className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between hover:border-stone-400 transition-colors cursor-pointer shadow-xs space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-stone-500 font-mono text-[11px]">
                    <span className="font-semibold text-amber-800 uppercase">{b.category}</span>
                    <span>{b.readTime}</span>
                  </div>
                  <h3 className="text-lg font-bold font-serif text-stone-950 leading-snug">
                    {b.title}
                  </h3>
                  <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed font-light">
                    {b.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-100 text-xs text-stone-500 flex items-center justify-between">
                  <span>By {b.author}</span>
                  <span className="text-stone-400">{b.publishedDate}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 9. JOIN COMMUNITY LEAD CAPTURE CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-stone-950 text-white rounded-2xl p-8 sm:p-14 space-y-8 shadow-xl">
          
          <div className="max-w-2xl space-y-3 text-center sm:text-left">
            <span className="text-xs uppercase tracking-widest text-amber-400 font-mono font-semibold">
              Curated Community Intake
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-white">
              Ready to find your best friends in business?
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-light">
              Join 2,000+ founders across India. Apply to join our local city chapters and weekly Chatham House chambers.
            </p>
          </div>

          {waitlistStatus === 'success' ? (
            <div className="p-6 bg-emerald-950/80 border border-emerald-700/80 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-sm font-semibold text-emerald-200">Application Received</p>
              <p className="text-xs text-emerald-300">{waitlistMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleHeroWaitlist} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={waitlistName}
                  onChange={(e) => setWaitlistName(e.target.value)}
                  placeholder="Your Full Name *"
                  className="w-full text-xs px-3.5 py-3 rounded bg-stone-900 border border-stone-800 text-white placeholder-stone-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="email"
                  required
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="Founder Work Email *"
                  className="w-full text-xs px-3.5 py-3 rounded bg-stone-900 border border-stone-800 text-white placeholder-stone-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="tel"
                  value={waitlistPhone}
                  onChange={(e) => setWaitlistPhone(e.target.value)}
                  placeholder="WhatsApp Number"
                  className="w-full text-xs px-3.5 py-3 rounded bg-stone-900 border border-stone-800 text-white placeholder-stone-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  value={waitlistCompany}
                  onChange={(e) => setWaitlistCompany(e.target.value)}
                  placeholder="Venture / Startup Name"
                  className="w-full text-xs px-3.5 py-3 rounded bg-stone-900 border border-stone-800 text-white placeholder-stone-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {waitlistStatus === 'error' && (
                <p className="text-xs text-rose-300 bg-rose-950/60 p-2.5 rounded border border-rose-800">
                  {waitlistMessage}
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={waitlistStatus === 'loading'}
                  className="w-full sm:w-auto px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
                >
                  {waitlistStatus === 'loading' ? 'Submitting Application...' : 'Apply for Community Intake'}
                </button>
                <p className="text-[11px] text-stone-400">
                  Curated entry · Chatham House confidentiality guaranteed
                </p>
              </div>
            </form>
          )}

        </div>
      </section>

    </div>
  );
};
