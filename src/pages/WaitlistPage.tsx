import React, { useState } from 'react';
import { api } from '../services/apiClient.js';
import { CheckCircle2, ShieldCheck, Sparkles, ArrowRight, Smartphone, Users } from 'lucide-react';

interface WaitlistPageProps {
  onNavigate: (path: string) => void;
  onOpenIntegrationModal: () => void;
}

export const WaitlistPage: React.FC<WaitlistPageProps> = ({ onNavigate, onOpenIntegrationModal }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [city, setCity] = useState('');
  const [interestArea, setInterestArea] = useState('Mobile App & Community Chambers');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.submitLead({
        fullName,
        email,
        phone,
        company,
        city,
        source: 'waitlist',
        notes: `Area of interest: ${interestArea}${notes ? ` | Notes: ${notes}` : ''}`,
      });

      if (res.success) {
        setSubmitSuccess(true);
      } else {
        throw new Error(res.message || 'Submission failed');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit waitlist registration');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold font-display text-stone-900">
          You're on the YBF Waitlist!
        </h1>
        <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
          Welcome, {fullName}. Your registration has been securely recorded. An integration event (<code>lead.created</code>) has been dispatched to App B for onboarding coordination.
        </p>

        <div className="pt-4 flex justify-center gap-4">
          <button
            onClick={() => onNavigate('/events')}
            className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded transition-colors"
          >
            Browse Events
          </button>
          <button
            onClick={onOpenIntegrationModal}
            className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded transition-colors"
          >
            Inspect in Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
          Pan-India Founder Network
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-serif text-stone-950 tracking-tight">
          Join the YBF Community & App Waitlist
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          Get priority invites to regional founder breakfasts, closed-door AMA chambers, and early access to our dedicated mobile app.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Info Highlights */}
        <div className="md:col-span-5 space-y-6 bg-stone-100 p-6 sm:p-8 rounded-xl border border-stone-200">
          <h3 className="text-base font-bold font-display text-stone-900">
            What You'll Unlock
          </h3>

          <ul className="space-y-4 text-xs text-stone-700">
            <li className="flex items-start gap-3">
              <Smartphone className="w-4 h-4 text-stone-900 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-stone-900">YBF Mobile App Beta:</span>
                <p className="text-stone-500 mt-0.5">Direct peer SOS lines and verified founder recommendations on your phone.</p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <Users className="w-4 h-4 text-stone-900 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-stone-900">City Breakfast Invitations:</span>
                <p className="text-stone-500 mt-0.5">Priority seats at 15-person breakfast roundtables in Mumbai, Bengaluru, and Delhi NCR.</p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-stone-900 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-stone-900">Zero Spam Guarantee:</span>
                <p className="text-stone-500 mt-0.5">No promotional blasts or sponsor spam. Strictly founder-curated communications.</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Waitlist Form */}
        <div className="md:col-span-7 bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@venture.com"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Phone (WhatsApp)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 00000"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Company / Project Name
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. NextGen Logistics"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai, Bengaluru"
                  className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Primary Area of Interest
              </label>
              <select
                value={interestArea}
                onChange={(e) => setInterestArea(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
              >
                <option value="Mobile App & Community Chambers">Mobile App & Community Chambers</option>
                <option value="Offline City Chapter Meetups">Offline City Chapter Meetups</option>
                <option value="Founders Circle Peer Advisory">Founders Circle Peer Advisory</option>
                <option value="Listing My Business in Directory">Listing My Business in Directory</option>
                <option value="Hosting / Sponsoring an Event">Hosting / Sponsoring an Event</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Anything specific you need help with right now? (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Looking for supplier credit advice, hiring first engineer..."
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded border border-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
            >
              {submitting ? 'Submitting...' : 'Join the Community Waitlist'}
            </button>

            <p className="text-[11px] text-stone-400 text-center">
              Secured with server-side API validation · Dispatches <code>lead.created</code> to App B
            </p>

          </form>
        </div>

      </div>

    </div>
  );
};
