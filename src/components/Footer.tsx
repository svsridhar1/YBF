import React from 'react';
import { ArrowUpRight, Mail, MapPin, ShieldCheck, Heart } from 'lucide-react';

interface FooterProps {
  onNavigate: (path: string) => void;
  onOpenIntegrationModal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenIntegrationModal }) => {
  return (
    <footer className="bg-stone-950 text-stone-300 pt-20 pb-12 border-t border-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Brand & mission statement */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-stone-800/80">
          
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight text-white font-serif">
                YBF
              </span>
              <span className="text-xs font-semibold uppercase tracking-widest text-stone-400 font-sans border-l border-stone-700 pl-2.5">
                Your Best Friend
              </span>
            </div>
            
            <p className="text-sm text-stone-400 max-w-sm leading-relaxed font-light">
              Every great founder needs someone. India's premier founder community connecting 2,000+ ambitious entrepreneurs across weekly confidential chambers, city breakfast roundtables, and high-trust peer advisory.
            </p>

            <div className="pt-1 text-xs text-stone-500 space-y-1">
              <p>Founded by <span className="text-stone-300 font-medium">Avikaa Singh</span></p>
              <p>Chapters in Mumbai · Bengaluru · Delhi NCR · Hyderabad · Pune</p>
              <p className="flex items-center gap-1.5 pt-1 text-stone-400">
                <Mail className="w-3.5 h-3.5" />
                <span>connect@yourbestfrnd.com</span>
              </p>
            </div>
          </div>

          {/* Column 1: Explore */}
          <div>
            <h4 className="text-xs font-semibold text-stone-100 uppercase tracking-widest mb-4 font-mono">
              Explore
            </h4>
            <ul className="space-y-3 text-sm text-stone-400">
              <li>
                <button onClick={() => onNavigate('/')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/about')} className="hover:text-white transition-colors cursor-pointer text-left">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/events')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Events & Gatherings
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/membership')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Membership Circle
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/business-listing')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Business Listing
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/blogs')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Blogs & Essays
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/media')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Media & Press
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Participation */}
          <div>
            <h4 className="text-xs font-semibold text-stone-100 uppercase tracking-widest mb-4 font-mono">
              Participation
            </h4>
            <ul className="space-y-3 text-sm text-stone-400">
              <li>
                <button onClick={() => onNavigate('/waitlist')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Join Community
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/list-business')} className="hover:text-white transition-colors cursor-pointer text-left">
                  List Your Business
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/business-listing')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Offers & Deals
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/membership')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Own a City Chapter
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/about')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Partner with YBF
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Presence & Pillars */}
          <div>
            <h4 className="text-xs font-semibold text-stone-100 uppercase tracking-widest mb-4 font-mono">
              Active Chapters
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li className="flex items-center justify-between">
                <span className="font-medium text-stone-300">Mumbai</span>
                <span className="text-stone-500">BKC & Lower Parel</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="font-medium text-stone-300">Bengaluru</span>
                <span className="text-stone-500">Indiranagar & HSR</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="font-medium text-stone-300">Delhi NCR</span>
                <span className="text-stone-500">Gurugram & South Delhi</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="font-medium text-stone-300">Hyderabad</span>
                <span className="text-stone-500">HITEC City</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="font-medium text-stone-300">Pune</span>
                <span className="text-stone-500">Koregaon Park</span>
              </li>
              <li className="flex items-center justify-between border-t border-stone-800/80 pt-2 mt-2">
                <span className="font-medium text-stone-300">Pan-India Virtual</span>
                <span className="text-stone-500">Weekly Chambers</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div>
            © {new Date().getFullYear()} YBF (Your Best Friend) Community. All rights reserved.
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <span>Chatham House Rule</span>
            <span>Founder Privacy</span>
            <span>Terms of Community</span>

            {onOpenIntegrationModal && (
              <button
                onClick={onOpenIntegrationModal}
                className="text-stone-600 hover:text-stone-400 transition-colors text-[11px] underline underline-offset-2 cursor-pointer"
                title="System Integration Diagnostics"
              >
                API Diagnostics
              </button>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
};
