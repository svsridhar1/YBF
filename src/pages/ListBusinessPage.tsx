import React, { useState } from 'react';
import { api } from '../services/apiClient.js';
import { ArrowLeft, CheckCircle2, Building, ShieldCheck, Tag, Globe, Mail, Phone, User } from 'lucide-react';

interface ListBusinessPageProps {
  onNavigate: (path: string) => void;
  onOpenIntegrationModal: () => void;
}

export const ListBusinessPage: React.FC<ListBusinessPageProps> = ({ onNavigate, onOpenIntegrationModal }) => {
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('D2C & Lifestyle');
  const [website, setWebsite] = useState('');
  const [city, setCity] = useState('');
  const [description, setDescription] = useState('');
  const [communityOffer, setCommunityOffer] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const categories = [
    'D2C & Lifestyle',
    'Enterprise SaaS',
    'Speciality F&B',
    'Legal & Compliance',
    'Design & Creative',
    'HR Tech',
    'Architecture & Workspace',
    'Financial Services',
    'Healthcare & Biotech',
    'Other Technology'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.submitBusinessPromotion({
        businessName,
        contactName,
        email,
        phone,
        category,
        website,
        city,
        description,
        communityOffer,
      });

      if (res.success) {
        setSubmitSuccess(true);
      } else {
        throw new Error(res.message || 'Submission failed');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error submitting listing');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold font-serif text-stone-900">
          Listing Application Submitted
        </h1>
        <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
          Thank you, {contactName}. We have received your business directory application for <strong>{businessName}</strong>. An integration event (<code>business.enquiry.created</code>) has been dispatched to App B for founder verification.
        </p>

        <div className="pt-4 flex justify-center gap-4">
          <button
            onClick={() => onNavigate('/business-listing')}
            className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded transition-colors"
          >
            Back to Directory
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div>
        <button
          onClick={() => onNavigate('/business-listing')}
          className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Directory</span>
        </button>
      </div>

      <div className="space-y-2">
        <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider font-mono">
          Community Business Promotion
        </span>
        <h1 className="text-3xl font-bold font-serif text-stone-950">
          List Your Business on YBF
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          Showcase your venture to over 2,000 verified founders across India. Community directory listings are vetted to ensure authenticity and mutual respect.
        </p>
      </div>

      <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-6 shadow-xs">
        
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Business / Brand Name *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Veda Botanicals"
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Founder / Contact Person *
              </label>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g. Ananya Sharma"
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>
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
                placeholder="ananya@company.com"
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Industry Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                City / Location *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai, Bengaluru"
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Website URL
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Short Description & Value Proposition *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what your venture does, what problem you solve, and what stage you're in..."
              className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Exclusive Community Offer or Reciprocal Perk (Optional)
            </label>
            <input
              type="text"
              value={communityOffer}
              onChange={(e) => setCommunityOffer(e.target.value)}
              placeholder="e.g. 15% discount on first invoice, free 30-min architecture consultation, pilot credit..."
              className="w-full text-xs px-3.5 py-2.5 rounded border border-stone-300 focus:outline-none focus:ring-1 focus:ring-stone-900"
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
            className="w-full py-3 px-4 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
          >
            {submitting ? 'Submitting Directory Profile...' : 'Submit Business Listing'}
          </button>

          <p className="text-[11px] text-stone-400 text-center">
            Submitted via App A API · Idempotent · Triggers App B verification webhook
          </p>

        </form>

      </div>

    </div>
  );
};
