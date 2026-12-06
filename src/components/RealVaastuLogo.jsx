import React from 'react';

export function RealVaastuLogo({ size = 'md', light = false, showTagline = true }) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  const taglineSizes = {
    sm: 'text-[9px]',
    md: 'text-[11px]',
    lg: 'text-[12px]',
    xl: 'text-sm',
  };

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Geometric Sacred Mandala Icon */}
      <div className={`relative flex items-center justify-center shrink-0 ${iconSizes[size]}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
          <defs>
            <radialGradient id="sunCenter" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          {/* Petals / Rays in 8 Directions */}
          <path d="M50 8 L58 35 L50 42 L42 35 Z" fill="#EF4444" /> {/* North */}
          <path d="M79 21 L71 45 L62 42 L66 33 Z" fill="#F97316" /> {/* North-East */}
          <path d="M92 50 L65 58 L58 50 L65 42 Z" fill="#FBBF24" /> {/* East */}
          <path d="M79 79 L55 71 L58 62 L67 66 Z" fill="#10B981" /> {/* South-East */}
          <path d="M50 92 L42 65 L50 58 L58 65 Z" fill="#065F46" /> {/* South */}
          <path d="M21 79 L29 55 L38 58 L34 67 Z" fill="#0EA5E9" /> {/* South-West */}
          <path d="M8 50 L35 42 L42 50 L35 58 Z" fill="#6366F1" /> {/* West */}
          <path d="M21 21 L45 29 L42 38 L33 34 Z" fill="#EC4899" /> {/* North-West */}
          {/* Inner Golden Mandala Circle */}
          <circle cx="50" cy="50" r="14" fill="url(#sunCenter)" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="6" fill="#FFFFFF" opacity="0.9" />
        </svg>
      </div>

      {/* Brand Name & Tagline */}
      <div className="flex flex-col leading-tight">
        <div className={`font-bold tracking-tight font-serif flex items-center ${textSizes[size]} ${light ? 'text-white' : 'text-[#064E3B]'}`}>
          <span className="text-[#047857] drop-shadow-xs">Real</span>
          <span className={light ? 'text-amber-300' : 'text-[#1E3A8A]'}>Vaastu</span>
        </div>
        {showTagline && (
          <span className={`tracking-wide font-medium ${taglineSizes[size]} ${light ? 'text-emerald-100/80' : 'text-slate-500'}`}>
            Balance Your Space • Enhance Your Life
          </span>
        )}
      </div>
    </div>
  );
}

export function VasthuCompassGraphic({ className = "w-48 h-48 opacity-20" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor">
      <circle cx="100" cy="100" r="90" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="100" cy="100" r="75" strokeWidth="1.5" />
      <circle cx="100" cy="100" r="50" strokeWidth="1" />
      <circle cx="100" cy="100" r="20" strokeWidth="2" />
      
      {/* 8 Axis Lines */}
      <line x1="100" y1="10" x2="100" y2="190" strokeWidth="2" />
      <line x1="10" y1="100" x2="190" y2="100" strokeWidth="2" />
      <line x1="36" y1="36" x2="164" y2="164" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="36" y1="164" x2="164" y2="36" strokeWidth="1" strokeDasharray="3 3" />

      {/* Cardinal Points */}
      <polygon points="100,10 94,30 106,30" fill="currentColor" />
      <polygon points="100,190 94,170 106,170" fill="currentColor" />
      <polygon points="190,100 170,94 170,106" fill="currentColor" />
      <polygon points="10,100 30,94 30,106" fill="currentColor" />

      {/* Sanskrit & English Direction Labels */}
      <text x="100" y="27" fontSize="10" textAnchor="middle" fill="currentColor" fontWeight="bold">N</text>
      <text x="175" y="104" fontSize="10" textAnchor="middle" fill="currentColor" fontWeight="bold">E</text>
      <text x="100" y="183" fontSize="10" textAnchor="middle" fill="currentColor" fontWeight="bold">S</text>
      <text x="25" y="104" fontSize="10" textAnchor="middle" fill="currentColor" fontWeight="bold">W</text>
      <text x="155" y="45" fontSize="8" textAnchor="middle" fill="currentColor">NE</text>
      <text x="155" y="165" fontSize="8" textAnchor="middle" fill="currentColor">SE</text>
      <text x="45" y="165" fontSize="8" textAnchor="middle" fill="currentColor">SW</text>
      <text x="45" y="45" fontSize="8" textAnchor="middle" fill="currentColor">NW</text>
    </svg>
  );
}
