import React from 'react';
import {
  ShieldCheck,
  HeartHandshake,
  Lock,
  Sparkles,
  Users,
  Compass,
  ArrowRight,
  Smile,
  Heart
} from 'lucide-react';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-20">
      
      {/* Editorial Header */}
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
          Our Foundation & Philosophy
        </span>
        <h1 className="text-4xl sm:text-6xl font-bold font-serif text-stone-950 tracking-tight leading-[1.1]">
          Building the sanctuary we needed when we started.
        </h1>
        <p className="text-lg text-stone-600 leading-relaxed font-light">
          YBF (Your Best Friend) was born from a simple realization: the hardest part of building a business isn't the code or the capital—it is the silent isolation of carrying the burden alone.
        </p>
      </div>

      {/* Founder Story Block (Avikaa Singh) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white border border-stone-200 rounded-2xl p-8 sm:p-14 shadow-xs">
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-8 bg-stone-100 rounded-xl text-center space-y-4">
          <div className="w-28 h-28 rounded-full bg-stone-950 text-amber-400 flex items-center justify-center text-4xl font-bold font-serif shadow-sm">
            AS
          </div>
          <div>
            <h3 className="text-xl font-bold font-serif text-stone-950">
              Avikaa Singh
            </h3>
            <p className="text-xs font-semibold text-amber-800 uppercase tracking-widest font-mono">
              Founder & CEO, YBF
            </p>
          </div>
          <p className="text-xs text-stone-500 italic max-w-xs font-serif leading-relaxed">
            "Entrepreneurs don't need another sales seminar or vanity networking mixer. They need reliable friends who understand the quiet weight of payroll and late receivables."
          </p>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
            The Founder's Journey
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-950">
            The Spark That Created a Sanctuary
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            Like thousands of Indian founders, Avikaa experienced the profound loneliness that accompanies the early years of company building. Traditional networking events across Mumbai and Bengaluru felt performative: everyone was pitching, boasting inflated ARR numbers, and wearing a mask of effortless success.
          </p>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            When she faced severe cash flow dilemmas and operational roadblocks, there was no safe space to speak openly without looking weak to investors or alarming employees.
          </p>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            She invited four founders to coffee with a single rule: <em>no elevator pitches</em>. That morning lasted four hours. They discussed real burn rates, sleepless nights, vendor disputes, and personal wellness. The relief and clarity in that room proved that founders didn't need another conference—they needed a sanctuary of true best friends.
          </p>
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 sm:p-10 rounded-2xl bg-white border border-stone-200 space-y-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
            Our Mission
          </span>
          <h3 className="text-2xl font-bold font-serif text-stone-950">
            Eliminate Founder Isolation
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            To provide every ambitious entrepreneur in India with a trusted peer advisory circle where they can speak without pretense, solve difficult business problems, and find lasting friendships.
          </p>
        </div>

        <div className="p-8 sm:p-10 rounded-2xl bg-white border border-stone-200 space-y-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
            Our Vision
          </span>
          <h3 className="text-2xl font-bold font-serif text-stone-950">
            Healthy Founders, Resilient Companies
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            A resilient Indian startup ecosystem where mental wellness, sustainable unit economics, and honest reciprocity are prized above vanity hypergrowth and performative hype.
          </p>
        </div>
      </div>

      {/* The Pillars of YBF */}
      <div className="space-y-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
            The Three Commandments
          </span>
          <h2 className="text-3xl font-bold font-serif text-stone-950 mt-1">
            How We Protect the Sanctuary
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 bg-white border border-stone-200 rounded-xl space-y-3 shadow-xs">
            <Lock className="w-5 h-5 text-stone-900" />
            <h3 className="text-lg font-bold font-serif text-stone-950">
              01. Absolute Confidentiality
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed font-light">
              Governed strictly by the Chatham House Rule. Everything spoken inside stays inside. No investor leaks, no press quotes, and no public attribution.
            </p>
          </div>

          <div className="p-8 bg-white border border-stone-200 rounded-xl space-y-3 shadow-xs">
            <HeartHandshake className="w-5 h-5 text-stone-900" />
            <h3 className="text-lg font-bold font-serif text-stone-950">
              02. Give First Mentality
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed font-light">
              Members are chosen for their generosity of spirit. Before asking for intros or favors, founders share tactical playbooks, vendor contacts, and honest feedback.
            </p>
          </div>

          <div className="p-8 bg-white border border-stone-200 rounded-xl space-y-3 shadow-xs">
            <Heart className="w-5 h-5 text-stone-900" />
            <h3 className="text-lg font-bold font-serif text-stone-950">
              03. Whole-Founder Wellness
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed font-light">
              We look beyond company metrics to support founder mental health, emotional resilience, sleep, and sustainable pace over the entrepreneurial decade.
            </p>
          </div>
        </div>
      </div>

      {/* Ways to Participate */}
      <div className="bg-stone-950 text-white rounded-2xl p-8 sm:p-14 space-y-8">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs uppercase tracking-widest text-amber-400 font-mono font-semibold">
            Community Ecosystem
          </span>
          <h2 className="text-3xl font-bold font-serif text-white">
            Ways to Participate with YBF
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 font-light">
            Whether you are scaling an operational business, leading an ecosystem hub, or writing about entrepreneurship:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="p-5 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
            <p className="font-semibold text-white font-serif text-sm">Host a City Gathering</p>
            <p className="text-stone-400 leading-relaxed font-light">Provide a calm space or co-curate an intimate breakfast salon in your metropolitan hub.</p>
          </div>
          <div className="p-5 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
            <p className="font-semibold text-white font-serif text-sm">Join the Weekly Chambers</p>
            <p className="text-stone-400 leading-relaxed font-light">RSVP for closed-door digital AMAs on unit economics, enterprise sales, and hiring.</p>
          </div>
          <div className="p-5 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
            <p className="font-semibold text-white font-serif text-sm">Own a City Chapter</p>
            <p className="text-stone-400 leading-relaxed font-light">Lead regional founder cohorts as a designated City Chapter Director.</p>
          </div>
          <div className="p-5 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
            <p className="font-semibold text-white font-serif text-sm">List Your Venture</p>
            <p className="text-stone-400 leading-relaxed font-light">Feature your company in the community directory and offer reciprocal perks.</p>
          </div>
          <div className="p-5 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
            <p className="font-semibold text-white font-serif text-sm">Write for the Journal</p>
            <p className="text-stone-400 leading-relaxed font-light">Publish honest breakdowns of pivots, working capital crunches, and margin growth.</p>
          </div>
          <div className="p-5 bg-stone-900 border border-stone-800 rounded-xl space-y-2">
            <p className="font-semibold text-white font-serif text-sm">Ecosystem Partnerships</p>
            <p className="text-stone-400 leading-relaxed font-light">Provide credits, legal advisory, or operational tools to community founders.</p>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap items-center gap-4">
          <button
            onClick={() => onNavigate('/waitlist')}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs uppercase tracking-wider rounded transition-colors cursor-pointer"
          >
            Apply for Community Intake
          </button>
          <button
            onClick={() => onNavigate('/events')}
            className="px-6 py-3 bg-stone-900 hover:bg-stone-800 text-stone-200 font-semibold text-xs uppercase tracking-wider rounded border border-stone-800 transition-colors cursor-pointer"
          >
            Explore Events
          </button>
        </div>
      </div>

    </div>
  );
};
