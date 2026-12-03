import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, Sparkles, ChevronDown, User, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenAssistant: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate, onOpenAssistant }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [businessDropdownOpen, setBusinessDropdownOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginSubmitted, setLoginSubmitted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setBusinessDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    setBusinessDropdownOpen(false);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier) return;
    setLoginSubmitted(true);
    setTimeout(() => {
      setLoginSubmitted(false);
      setShowLoginModal(false);
      setLoginIdentifier('');
      onNavigate('/membership');
    }, 1500);
  };

  const isNavActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0B132B] text-white border-b border-slate-800/80 shadow-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo / Wordmark (Left) + Demo Badge */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavClick('/')}
              className="flex items-baseline gap-2.5 text-left group cursor-pointer"
            >
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
                YBF
              </span>
              <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-widest text-slate-400 font-sans border-l border-slate-700 pl-2.5">
                Your Best Friend
              </span>
            </button>

            {/* Subtle Professional Demo Badge in Header */}
            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-medium tracking-wider bg-slate-900/90 text-slate-300 border border-slate-700/80">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>DEMO MODE · SIMULATED</span>
            </span>
          </div>

          {/* Primary Navigation (Center / Horizontal) */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-[12px] font-semibold tracking-wider text-slate-300">
            <button
              onClick={() => handleNavClick('/')}
              className={`transition-colors py-1 cursor-pointer uppercase ${
                isNavActive('/') ? 'text-white border-b-2 border-blue-500 pb-0.5' : 'hover:text-white'
              }`}
            >
              HOME
            </button>

            <button
              onClick={() => handleNavClick('/about')}
              className={`transition-colors py-1 cursor-pointer uppercase ${
                isNavActive('/about') ? 'text-white border-b-2 border-blue-500 pb-0.5' : 'hover:text-white'
              }`}
            >
              ABOUT US
            </button>

            <button
              onClick={() => handleNavClick('/blogs')}
              className={`transition-colors py-1 cursor-pointer uppercase ${
                isNavActive('/blogs') ? 'text-white border-b-2 border-blue-500 pb-0.5' : 'hover:text-white'
              }`}
            >
              BLOGS
            </button>

            <button
              onClick={() => handleNavClick('/events')}
              className={`transition-colors py-1 cursor-pointer uppercase ${
                isNavActive('/events') ? 'text-white border-b-2 border-blue-500 pb-0.5' : 'hover:text-white'
              }`}
            >
              EVENTS
            </button>

            <button
              onClick={() => handleNavClick('/membership')}
              className={`transition-colors py-1 cursor-pointer uppercase ${
                isNavActive('/membership') ? 'text-white border-b-2 border-blue-500 pb-0.5' : 'hover:text-white'
              }`}
            >
              MEMBERSHIP
            </button>

            <button
              onClick={() => handleNavClick('/media')}
              className={`transition-colors py-1 cursor-pointer uppercase ${
                isNavActive('/media') ? 'text-white border-b-2 border-blue-500 pb-0.5' : 'hover:text-white'
              }`}
            >
              MEDIA
            </button>

            {/* Business Listing with dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setBusinessDropdownOpen(!businessDropdownOpen)}
                onMouseEnter={() => setBusinessDropdownOpen(true)}
                className={`flex items-center gap-1 transition-colors py-1 cursor-pointer uppercase ${
                  currentPath.includes('business') ? 'text-white border-b-2 border-blue-500 pb-0.5' : 'hover:text-white'
                }`}
              >
                <span>BUSINESS LISTING</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {businessDropdownOpen && (
                <div
                  onMouseLeave={() => setBusinessDropdownOpen(false)}
                  className="absolute left-0 top-full mt-2 w-72 bg-[#0F172A] border border-slate-700/80 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in"
                >
                  <button
                    onClick={() => handleNavClick('/business-listing')}
                    className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="block font-semibold text-white">Community Directory</span>
                    <span className="text-[11px] text-slate-400">Discover companies founded by members</span>
                  </button>
                  <button
                    onClick={() => handleNavClick('/list-business')}
                    className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-800 transition-colors border-t border-slate-800 cursor-pointer"
                  >
                    <span className="block font-semibold text-white">List Your Business</span>
                    <span className="text-[11px] text-slate-400">Promote your brand to 2,000+ founders</span>
                  </button>
                  <button
                    onClick={() => handleNavClick('/business-listing')}
                    className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-800 transition-colors border-t border-slate-800 cursor-pointer"
                  >
                    <span className="block font-semibold text-white">Offers & Deals by the Community</span>
                    <span className="text-[11px] text-slate-400">Exclusive founder discounts & reciprocal perks</span>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-3">
            
            {/* Assistant Trigger in Navbar */}
            <button
              onClick={onOpenAssistant}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-200 bg-blue-950/80 hover:bg-blue-900 border border-blue-700/60 rounded-md transition-colors cursor-pointer"
              title="YBF Concierge AI"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>✦ YBF Concierge</span>
            </button>

            {/* Login */}
            <button
              onClick={() => setShowLoginModal(true)}
              className="text-xs font-semibold tracking-wider text-slate-300 hover:text-white px-2.5 py-1.5 transition-colors cursor-pointer uppercase"
            >
              LOGIN
            </button>

            {/* Primary Community CTA */}
            <button
              onClick={() => handleNavClick('/waitlist')}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-500 rounded-md transition-all shadow-md cursor-pointer whitespace-nowrap"
            >
              JOIN YBF
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-300 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0A1128] border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-2">
            
            {/* Demo indicator on mobile menu */}
            <div className="py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>DEMO MODE · SIMULATED</span>
              </span>
              <span className="text-[11px] text-slate-500">Demo Environment</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <button
                onClick={() => handleNavClick('/')}
                className={`text-left p-2.5 rounded ${isNavActive('/') ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
              >
                Home
              </button>
              <button
                onClick={() => handleNavClick('/about')}
                className={`text-left p-2.5 rounded ${isNavActive('/about') ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
              >
                About Us
              </button>
              <button
                onClick={() => handleNavClick('/events')}
                className={`text-left p-2.5 rounded ${isNavActive('/events') ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
              >
                Events
              </button>
              <button
                onClick={() => handleNavClick('/membership')}
                className={`text-left p-2.5 rounded ${isNavActive('/membership') ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
              >
                Membership
              </button>
              <button
                onClick={() => handleNavClick('/business-listing')}
                className={`text-left p-2.5 rounded ${currentPath.includes('business') ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
              >
                Business Directory
              </button>
              <button
                onClick={() => handleNavClick('/list-business')}
                className="text-left p-2.5 rounded hover:bg-slate-800/50"
              >
                List Your Business
              </button>
              <button
                onClick={() => handleNavClick('/blogs')}
                className={`text-left p-2.5 rounded ${isNavActive('/blogs') ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
              >
                Blogs
              </button>
              <button
                onClick={() => handleNavClick('/media')}
                className={`text-left p-2.5 rounded ${isNavActive('/media') ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
              >
                Media & Press
              </button>
            </div>

            <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAssistant();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-950 text-blue-200 border border-blue-700/60 rounded text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span>Open YBF Concierge</span>
              </button>

              <button
                onClick={() => handleNavClick('/waitlist')}
                className="w-full py-2.5 px-4 bg-blue-600 text-white rounded text-xs font-semibold uppercase tracking-wider text-center"
              >
                Join Community
              </button>
            </div>

          </div>
        )}
      </header>

      {/* Member Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#0F172A] border border-slate-800 text-white rounded-2xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-blue-400 font-semibold">
                Member Authentication · Demo
              </span>
              <h3 className="text-2xl font-bold font-serif text-white">
                Member Portal Access
              </h3>
              <p className="text-xs text-slate-300">
                Enter your founder email or registered phone to access your member dashboard, confidential directory, and upcoming RSVP passes.
              </p>
            </div>

            {loginSubmitted ? (
              <div className="p-4 bg-blue-950/60 border border-blue-600/60 rounded-lg text-center space-y-2">
                <ShieldCheck className="w-6 h-6 text-emerald-400 mx-auto" />
                <p className="text-xs font-semibold text-white">One-Time Access Link Dispatched</p>
                <p className="text-[11px] text-slate-300">Redirecting to verified member chamber...</p>
              </div>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Founder Email or Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="founder@venture.com or +91 98..."
                    className="w-full text-xs px-3.5 py-2.5 rounded bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Send Access Link
                </button>

                <p className="text-[10px] text-slate-400 text-center font-mono">
                  DEMO MODE · Instant simulation without password hurdles.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
