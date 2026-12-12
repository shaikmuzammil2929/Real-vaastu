import React from 'react';
import {
  LayoutGrid,
  Sparkles,
  Home,
  BookOpen,
  Lightbulb,
  Sprout,
  Flower2,
  User,
  Waves,
  TrendingUp,
} from 'lucide-react';

export function CategoryBadgeIcon({ id, className = 'w-7 h-7' }) {
  switch (id) {
    case 'all':
      return <LayoutGrid className={`${className} text-[#115B2E] fill-[#115B2E]`} />;
    case 'astrology':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="12" stroke="#7E22CE" strokeWidth="2.4" />
          <circle cx="16" cy="16" r="4.5" stroke="#7E22CE" strokeWidth="2" />
          <line x1="16" y1="4" x2="16" y2="28" stroke="#7E22CE" strokeWidth="1.8" />
          <line x1="4" y1="16" x2="28" y2="16" stroke="#7E22CE" strokeWidth="1.8" />
          <line x1="7.5" y1="7.5" x2="24.5" y2="24.5" stroke="#7E22CE" strokeWidth="1.6" />
          <line x1="24.5" y1="7.5" x2="7.5" y2="24.5" stroke="#7E22CE" strokeWidth="1.6" />
        </svg>
      );
    case 'vaastu':
      return <Home className={`${className} text-amber-500`} strokeWidth={2.2} />;
    case 'books':
      return <BookOpen className={`${className} text-blue-600`} strokeWidth={2.2} />;
    case 'numerology':
      return (
        <div className="flex flex-col items-center justify-center leading-none font-black text-indigo-800 text-[10px] tracking-wider">
          <span>1234</span>
          <span>6789</span>
        </div>
      );
    case 'fengshui':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="12" fill="#16A34A" stroke="#15803D" strokeWidth="1.8" />
          <path d="M16 4 A12 12 0 0 1 16 28 A6 6 0 0 1 16 16 A6 6 0 0 0 16 4 Z" fill="#FFFFFF" />
          <circle cx="16" cy="10" r="2" fill="#16A34A" />
          <circle cx="16" cy="22" r="2" fill="#FFFFFF" />
        </svg>
      );
    case 'vastutips':
      return <Lightbulb className={`${className} text-amber-500`} strokeWidth={2.2} />;
    case 'remedies':
      return <Sprout className={`${className} text-emerald-700`} strokeWidth={2.2} />;
    case 'spirituality':
      return <Flower2 className={`${className} text-pink-500`} strokeWidth={2.2} />;
    case 'meditation':
      return <User className={`${className} text-violet-600`} strokeWidth={2.2} />;
    case 'healing':
      return <Waves className={`${className} text-sky-500`} strokeWidth={2.2} />;
    case 'career':
      return <TrendingUp className={`${className} text-emerald-600`} strokeWidth={2.2} />;
    default:
      return <Sparkles className={`${className} text-emerald-700`} />;
  }
}

/**
 * Responsive rounded category card grid used on Home, Explore Classes, and Explore Books.
 */
export function CategoryIconGrid({
  items,
  activeKey,
  onSelect,
  columnsClass = 'grid-cols-4 sm:grid-cols-6',
}) {
  return (
    <div className={`grid ${columnsClass} gap-2 sm:gap-3`}>
      {items.map((cat) => {
        const isActive = activeKey === cat.filterKey;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat)}
            className={`p-2.5 sm:p-3 rounded-2xl bg-white border transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer shadow-[0_2px_8px_rgba(15,35,20,0.04)] hover:-translate-y-0.5 ${
              isActive
                ? 'border-[#115B2E] ring-2 ring-[#115B2E]/25 bg-emerald-50/40'
                : 'border-[#EAE2D3] hover:border-[#115B2E]/45'
            }`}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
              <CategoryBadgeIcon id={cat.id} className="w-7 h-7" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-[#141916] leading-tight line-clamp-2">
              {cat.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
