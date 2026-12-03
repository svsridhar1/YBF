import React from 'react';
import { Activity, ChevronRight, Sparkles } from 'lucide-react';

interface DemoBannerProps {
  onOpenIntegrationModal: () => void;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ onOpenIntegrationModal }) => {
  return (
    <aside
      aria-label="Demo environment announcement"
      className="bg-[#050C1F] text-slate-300 text-[11px] py-1.5 px-4 border-b border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Left: Professional Demo Environment Indicator */}
        <div className="flex items-center gap-2.5 overflow-hidden truncate">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-700/50 text-[10px] font-mono font-semibold tracking-wider uppercase shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>DEMO MODE · SIMULATED</span>
          </span>

          <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>

          <span className="truncate text-slate-300 font-sans tracking-wide">
            India's Premier Founder Sanctuary · Chapters in Mumbai, Bengaluru, Delhi NCR & Hyderabad
          </span>
        </div>

        {/* Right: Sub-note and Secretariat Sync trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:inline text-slate-400 text-[10px] font-sans">
            No real payments processed
          </span>

          <button
            onClick={onOpenIntegrationModal}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 transition-colors cursor-pointer text-[10px] font-mono"
            title="App B Secretariat & Database Diagnostics"
          >
            <Activity className="w-3 h-3 text-emerald-400" />
            <span>Secretariat Sync</span>
            <ChevronRight className="w-2.5 h-2.5 text-slate-500" />
          </button>
        </div>

      </div>
    </aside>
  );
};
