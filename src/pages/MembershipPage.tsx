import React, { useState, useEffect } from 'react';
import { api } from '../services/apiClient.js';
import { MembershipPlan } from '../types/index.js';
import { Shield, CheckCircle2, ArrowRight, Sparkles, Building, User, Mail, Phone, MessageSquare } from 'lucide-react';

interface MembershipPageProps {
  onNavigate: (path: string) => void;
  onOpenIntegrationModal: () => void;
}

export const MembershipPage: React.FC<MembershipPageProps> = ({ onNavigate, onOpenIntegrationModal }) => {
  const [tiers, setTiers] = useState<MembershipPlan[]>([]);
  const [selectedTier, setSelectedTier] = useState<string>('YBF Founders Circle');

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [city, setCity] = useState('');
  const [founderStatus, setFounderStatus] = useState('Active Founder / Operator');
  const [areaOfInterest, setAreaOfInterest] = useState('Founders Circle (Peer Advisory)');
  const [message, setMessage] = useState('');

  // Status
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api.getMembership()
      .then((res) => {
        if (res.success) {
          setTiers(res.tiers);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.submitContactEnquiry({
        fullName,
        email,
        phone,
        company,
        city,
        type: 'membership',
        founderStatus,
        areaOfInterest,
        message: message || `Enquiring for ${selectedTier}`,
      });

      if (res.success) {
        setSubmitSuccess(true);
      } else {
        throw new Error(res.message || 'Submission failed');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Page Header */}
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
          Curated Founder Ecosystem
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-serif text-stone-900 tracking-tight">
          Membership & Founder Circles
        </h1>
        <p className="text-base text-stone-600 leading-relaxed">
          YBF is a structured sanctuary for Indian founders. We do not sell open public access; all cohorts are curated to preserve vulnerability, high trust, and reciprocal commitment.
        </p>
      </div>

      {/* Membership Tiers Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        {tiers.map((tier) => {
          const isCircle = tier.id === 'plan-circle';
          return (
            <div
              key={tier.id}
              className={`rounded-xl p-8 flex flex-col justify-between transition-all ${
                isCircle
                  ? 'bg-stone-900 text-stone-100 border-2 border-amber-600/60 shadow-lg relative'
                  : 'bg-white text-stone-900 border border-stone-200 shadow-xs'
              }`}
            >
              {isCircle && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-600 text-white text-[11px] font-semibold uppercase tracking-wider px-3 py-0.5 rounded-full">
                  Flagship Advisory Cohort
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className={`text-xl font-bold font-serif ${isCircle ? 'text-white' : 'text-stone-900'}`}>
                    {tier.name}
                  </h3>
                  <p className={`text-xs mt-1 ${isCircle ? 'text-stone-300' : 'text-stone-500'}`}>
                    {tier.subtitle}
                  </p>
                </div>

                <div className="p-3 rounded bg-stone-100/10 border border-stone-200/10 text-xs">
                  <p className="font-semibold text-amber-400">
                    {tier.statusNote}
                  </p>
                </div>

                <p className={`text-xs leading-relaxed ${isCircle ? 'text-stone-300' : 'text-stone-600'}`}>
                  {tier.description}
                </p>

                <div className="space-y-3 pt-2">
                  <p className={`text-xs font-semibold uppercase tracking-wider ${isCircle ? 'text-stone-400' : 'text-stone-500'}`}>
                    Included Highlights:
                  </p>
                  <ul className="space-y-2 text-xs">
                    {tier.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${isCircle ? 'text-amber-400' : 'text-stone-800'}`} />
                        <span className={isCircle ? 'text-stone-200' : 'text-stone-700'}>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-8 mt-6 border-t border-stone-200/20">
                <button
                  onClick={() => {
                    setSelectedTier(tier.name);
                    setAreaOfInterest(tier.name);
                    const formEl = document.getElementById('enquiry-form');
                    formEl?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full py-3 px-4 rounded text-xs font-semibold transition-colors cursor-pointer text-center ${
                    isCircle
                      ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold'
                      : 'bg-stone-900 hover:bg-stone-800 text-white'
                  }`}
                >
                  {tier.ctaLabel}
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Membership Enquiry Form Section */}
      <div id="enquiry-form" className="bg-stone-50 border border-stone-200 rounded-xl p-8 sm:p-12 space-y-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Confidential Application & Enquiry
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900 mt-1">
            Enquire for Membership
          </h2>
          <p className="text-xs text-stone-600 mt-2 leading-relaxed">
            Please share brief information about your company. Our admissions committee reviews applications to ensure cohort synergy, founder stage alignment, and peer confidentiality.
          </p>
        </div>

        {submitSuccess ? (
          <div className="p-8 bg-white border border-stone-200 rounded-lg text-center space-y-4 max-w-xl mx-auto shadow-xs">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-display text-stone-900">
              Enquiry Successfully Received
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Thank you, {fullName}. Your membership application enquiry has been received and an integration event (membership.enquiry.created) was generated for App B follow-up.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => setSubmitSuccess(false)}
                className="px-4 py-2 bg-stone-100 text-stone-800 rounded text-xs font-semibold hover:bg-stone-200 transition-colors"
              >
                Submit Another Enquiry
              </button>
              <button
                onClick={onOpenIntegrationModal}
                className="px-4 py-2 bg-stone-900 text-white rounded text-xs font-semibold hover:bg-stone-800 transition-colors"
              >
                View in Integration Queue
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 max-w-3xl">
            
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
                  placeholder="e.g. Ananya Sharma"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya@vedabotanicals.com"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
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
                  placeholder="+91 98110 12345"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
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
                  placeholder="e.g. Veda Botanicals"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bengaluru, Mumbai"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Founder Status *
                </label>
                <select
                  value={founderStatus}
                  onChange={(e) => setFounderStatus(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                >
                  <option value="Active Founder / Operator">Active Founder / Operator</option>
                  <option value="Bootstrapped Entrepreneur">Bootstrapped Entrepreneur</option>
                  <option value="Venture-Backed Founder">Venture-Backed Founder</option>
                  <option value="Ecosystem Leader / Angel">Ecosystem Leader / Angel</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Area of Interest *
                </label>
                <select
                  value={areaOfInterest}
                  onChange={(e) => setAreaOfInterest(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                >
                  <option value="Founders Circle (Peer Advisory)">Founders Circle</option>
                  <option value="YBF Community Member">Community Member</option>
                  <option value="Own a Chapter (City Lead)">Own a Chapter</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Tell us about your venture and what you hope to give/receive from the community *
              </label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your business focus, current team size, and the challenges you're keen to tackle with fellow founders..."
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-700 bg-rose-50 p-3 rounded border border-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="py-3 px-6 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
            >
              {submitting ? 'Submitting Application...' : 'Submit Membership Enquiry'}
            </button>

            <p className="text-[11px] text-stone-500">
              Information is submitted directly to the App A API and enqueued for App B review. No browser-side Supabase keys are used.
            </p>

          </form>
        )}
      </div>

    </div>
  );
};
