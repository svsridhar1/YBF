import React, { useState, useEffect } from 'react';
import { api } from '../services/apiClient.js';
import { BusinessListing } from '../types/index.js';
import { Search, Building, ShieldCheck, Tag, ExternalLink, ArrowRight, PlusCircle, Sparkles } from 'lucide-react';

interface BusinessListingPageProps {
  onNavigate: (path: string) => void;
}

export const BusinessListingPage: React.FC<BusinessListingPageProps> = ({ onNavigate }) => {
  const [listings, setListings] = useState<BusinessListing[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDealsOnly, setShowDealsOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const categories = [
    'All',
    'D2C & Lifestyle',
    'Enterprise SaaS',
    'Speciality F&B',
    'Legal & Compliance',
    'Design & Creative',
    'HR Tech',
    'Architecture & Workspace',
    'Financial Services'
  ];

  const fetchListings = () => {
    setLoading(true);
    api.getBusinessListings(selectedCategory, searchQuery)
      .then((res) => {
        if (res.success) {
          setListings(res.listings);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchListings();
  }, [selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings();
  };

  const displayedListings = showDealsOnly
    ? listings.filter((b) => Boolean(b.exclusiveOffer))
    : listings;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
            YBF Founder Ecosystem
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold font-serif text-stone-950 tracking-tight">
            Community Business Directory
          </h1>
          <p className="text-base text-stone-600 leading-relaxed font-light">
            Discover verified companies built by YBF founders across India. Community members share peer endorsements and exclusive reciprocity deals.
          </p>
        </div>

        <button
          onClick={() => onNavigate('/list-business')}
          className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white bg-stone-950 hover:bg-stone-800 rounded-md transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer shadow-xs"
        >
          <PlusCircle className="w-4 h-4" />
          <span>List Your Business</span>
        </button>
      </div>

      {/* Directory Controls: Search, View Mode, and Category Filters */}
      <div className="space-y-4">
        
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by business name, founder, city, or keywords..."
                className="w-full text-xs pl-10 pr-3.5 py-2.5 rounded-md border border-stone-300 bg-white focus:outline-none focus:ring-1 focus:ring-stone-950"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-md transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Directory vs Deals Toggle (Requirement 2) */}
          <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg shrink-0">
            <button
              onClick={() => setShowDealsOnly(false)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                !showDealsOnly ? 'bg-white text-stone-950 shadow-xs font-semibold' : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              All Directory
            </button>
            <button
              onClick={() => setShowDealsOnly(true)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                showDealsOnly ? 'bg-white text-stone-950 shadow-xs font-semibold' : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              <Tag className="w-3.5 h-3.5 text-amber-700" />
              <span>Offers & Deals ({listings.filter((b) => Boolean(b.exclusiveOffer)).length})</span>
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 p-1 bg-stone-200/60 rounded-lg overflow-x-auto max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white text-stone-950 shadow-xs font-semibold'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="py-24 text-center text-sm text-stone-500">
          Loading directory listings...
        </div>
      ) : displayedListings.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-stone-300 rounded-xl bg-white p-8 space-y-3">
          <p className="text-base font-semibold text-stone-900 font-serif">
            {showDealsOnly ? 'No exclusive deals currently active in this category' : 'No businesses found matching your criteria'}
          </p>
          <p className="text-xs text-stone-500">
            {showDealsOnly ? 'Try switching back to "All Directory" to browse all founder-owned companies.' : 'Try changing the category or clearing the search query.'}
          </p>
          <button
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setShowDealsOnly(false); }}
            className="text-xs font-semibold text-stone-950 underline underline-offset-4 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedListings.map((biz) => (
            <div
              key={biz.id}
              className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between hover:border-stone-400 transition-colors shadow-xs"
            >
              <div className="space-y-4">
                
                {/* Meta header */}
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-semibold text-amber-800 uppercase tracking-widest font-mono text-[11px]">{biz.category}</span>
                  <span className="text-[11px] text-stone-500">{biz.city}</span>
                </div>

                <div>
                  <h3 className="text-xl font-bold font-serif text-stone-950">
                    {biz.businessName}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Founded by <span className="text-stone-800 font-medium">{biz.founderName}</span> · Member since {biz.memberSince}
                  </p>
                </div>

                <p className="text-xs font-medium text-stone-800">
                  {biz.tagline}
                </p>

                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3 font-light">
                  {biz.description}
                </p>

                {/* Exclusive offer highlight */}
                {biz.exclusiveOffer && (
                  <div className="p-3 bg-amber-50/80 border border-amber-200/90 rounded-lg text-xs space-y-1">
                    <span className="font-semibold text-amber-900 text-[10px] uppercase tracking-wider flex items-center gap-1 font-mono">
                      <Tag className="w-3 h-3 text-amber-700" />
                      Community Perk & Offer
                    </span>
                    <p className="text-amber-950 text-xs leading-relaxed font-medium">
                      {biz.exclusiveOffer}
                    </p>
                  </div>
                )}

              </div>

              <div className="pt-6 mt-4 border-t border-stone-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] text-stone-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Verified Founder
                </span>

                <a
                  href={biz.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900 hover:text-stone-700"
                >
                  <span>Visit Website</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Directory CTA */}
      <div className="bg-stone-950 text-white rounded-2xl p-8 sm:p-12 text-center space-y-4">
        <span className="text-xs uppercase tracking-widest text-amber-400 font-mono font-semibold">
          Reciprocal Founder Economy
        </span>
        <h3 className="text-2xl sm:text-3xl font-bold font-serif text-white">
          Are you a founder? Showcase your venture to 2,000+ peers.
        </h3>
        <p className="text-xs sm:text-sm text-stone-300 max-w-md mx-auto leading-relaxed font-light">
          List your business, offer an exclusive community discount, and receive direct inbound partnerships from founders across India.
        </p>
        <div className="pt-2">
          <button
            onClick={() => onNavigate('/list-business')}
            className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-stone-950 bg-stone-100 hover:bg-white rounded-md transition-colors cursor-pointer"
          >
            Submit Your Business Listing
          </button>
        </div>
      </div>

    </div>
  );
};
