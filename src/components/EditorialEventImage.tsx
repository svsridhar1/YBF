import React from 'react';
import { Calendar, MapPin, Users, Shield } from 'lucide-react';

interface EditorialEventImageProps {
  category?: string;
  city?: string;
  title: string;
  format?: 'in_person' | 'online';
  aspectRatio?: '16:9' | '4:3' | '3:2' | '2:1';
  className?: string;
}

export const EditorialEventImage: React.FC<EditorialEventImageProps> = ({
  category = 'Founder Gathering',
  city = 'Pan-India',
  title,
  format = 'in_person',
  aspectRatio = '16:9',
  className = '',
}) => {
  const getTheme = () => {
    const t = (title + ' ' + city + ' ' + category).toLowerCase();
    if (t.includes('alibaug') || t.includes('retreat')) {
      return {
        bg: 'from-[#061826] via-[#0b253a] to-[#04101a]',
        badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60',
        label: 'Coastal Retreat',
        subtext: 'Awas Estate · Alibaug',
      };
    }
    if (t.includes('mumbai') || t.includes('mixer') || t.includes('bkc')) {
      return {
        bg: 'from-[#0b132b] via-[#1c2541] to-[#0a0f1d]',
        badge: 'bg-blue-950/80 text-blue-300 border-blue-700/60',
        label: 'Evening Mixer',
        subtext: 'The Pavilion Club · BKC Mumbai',
      };
    }
    if (t.includes('bengaluru') || t.includes('breakfast') || t.includes('coffee')) {
      return {
        bg: 'from-[#0f172a] via-[#1e293b] to-[#0a0f1d]',
        badge: 'bg-amber-950/80 text-amber-300 border-amber-700/60',
        label: 'Founder Breakfast',
        subtext: 'Third Wave · Indiranagar',
      };
    }
    if (t.includes('delhi') || t.includes('gurugram') || t.includes('circle')) {
      return {
        bg: 'from-[#0d1b2a] via-[#1b263b] to-[#0a0f1d]',
        badge: 'bg-indigo-950/80 text-indigo-300 border-indigo-700/60',
        label: 'Founder Circle',
        subtext: 'DLF CyberCity · Gurugram',
      };
    }
    return {
      bg: 'from-[#0b132b] via-[#152238] to-[#080d1a]',
      badge: 'bg-slate-900/80 text-slate-300 border-slate-700/60',
      label: format === 'online' ? 'Virtual Chamber' : 'Masterclass',
      subtext: format === 'online' ? 'Zoom Chamber · Pan-India' : 'YBF Partner Venue',
    };
  };

  const theme = getTheme();

  const aspectClass =
    aspectRatio === '4:3'
      ? 'aspect-4/3'
      : aspectRatio === '3:2'
      ? 'aspect-3/2'
      : aspectRatio === '2:1'
      ? 'aspect-2/1'
      : 'aspect-16/9';

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-linear-to-br ${theme.bg} text-white flex flex-col justify-between p-6 select-none ${aspectClass} ${className}`}
      role="img"
      aria-label={`${title} banner`}
    >
      {/* Cinematic subtle ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-600/20 via-transparent to-black/75 pointer-events-none" />
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

      {/* Top Header metadata */}
      <div className="relative z-10 flex items-center justify-between gap-3 text-xs">
        <span
          className={`px-3 py-1 rounded text-[11px] font-semibold uppercase tracking-widest border font-mono ${theme.badge}`}
        >
          {theme.label}
        </span>
        <span className="text-slate-300 font-sans tracking-wide text-xs flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-blue-400" />
          <span>{city}</span>
        </span>
      </div>

      {/* Center Motif Branding */}
      <div className="relative z-10 my-auto py-2">
        <p className="text-[11px] uppercase tracking-widest text-blue-300 font-mono font-medium mb-1.5">
          {theme.subtext}
        </p>
        <h3 className="text-xl sm:text-2xl font-bold font-serif text-white leading-tight drop-shadow-sm line-clamp-2">
          {title}
        </h3>
      </div>

      {/* Bottom Bar: YBF signature */}
      <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300 font-sans">
        <span className="font-serif tracking-wider text-white font-bold text-xs">
          YBF <span className="font-sans font-normal text-slate-400 text-[10px]">· PRIVATE SESSION</span>
        </span>
        <span className="flex items-center gap-1 text-slate-400">
          <Shield className="w-3 h-3 text-blue-400" />
          <span>Chatham House Rule</span>
        </span>
      </div>
    </div>
  );
};
