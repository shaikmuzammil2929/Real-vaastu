import React, { useState } from 'react';
import { ArrowLeft, Bookmark, Type, Sun, Moon, BookOpen, ChevronLeft, ChevronRight, ShieldCheck, ZoomIn, ZoomOut } from 'lucide-react';
import { BOOKS } from '../../src/data/mockData';

export function RealBookReader({ book = BOOKS[0], onBack }) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = book.pages || 128;
  const [theme, setTheme] = useState('sepia'); // 'light', 'sepia', 'dark'
  const [fontSize, setFontSize] = useState('normal'); // 'small', 'normal', 'large'
  const [bookmarked, setBookmarked] = useState(false);

  const themeClasses = {
    light: 'bg-white text-slate-900 border-slate-200',
    sepia: 'bg-[#FAF6EC] text-[#2C2416] border-[#E8DFC9]',
    dark: 'bg-[#18181B] text-[#E4E4E7] border-zinc-800',
  };

  const contentBg = {
    light: 'bg-slate-50 border-slate-200',
    sepia: 'bg-[#F4EFE0] border-[#DFD5BE]',
    dark: 'bg-[#27272A] border-zinc-700',
  };

  return (
    <div className={`min-h-screen flex flex-col ${themeClasses[theme]} select-none transition-colors duration-200`}>
      {/* Top Reader Navigation Bar */}
      <header className="sticky top-0 z-40 border-b px-4 sm:px-8 py-3 flex items-center justify-between gap-4 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-1.5 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Back to Library</span>
          </button>
          <div className="h-4 w-px bg-current opacity-20 hidden sm:block" />
          <h1 className="text-sm font-bold truncate max-w-xs">{book.title}</h1>
        </div>

        {/* Reader Customization Controls */}
        <div className="flex items-center gap-2">
          {/* Theme Selector */}
          <div className="flex items-center bg-black/5 dark:bg-white/5 p-1 rounded-xl gap-1">
            <button
              onClick={() => setTheme('light')}
              className={`p-1.5 rounded-lg text-xs ${theme === 'light' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'opacity-60'}`}
              title="Light Theme"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTheme('sepia')}
              className={`p-1.5 rounded-lg text-xs ${theme === 'sepia' ? 'bg-[#FAF6EC] text-[#2C2416] shadow-2xs font-bold' : 'opacity-60'}`}
              title="Sepia Theme"
            >
              <span className="w-3.5 h-3.5 flex items-center justify-center font-serif text-[10px]">A</span>
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`p-1.5 rounded-lg text-xs ${theme === 'dark' ? 'bg-zinc-800 text-white shadow-2xs font-bold' : 'opacity-60'}`}
              title="Dark Theme"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Font Size Adjustment */}
          <button
            onClick={() => {
              if (fontSize === 'small') setFontSize('normal');
              else if (fontSize === 'normal') setFontSize('large');
              else setFontSize('small');
            }}
            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-xs font-bold flex items-center gap-1"
            title="Adjust Font Size"
          >
            <Type className="w-4 h-4" />
            <span className="text-[10px] uppercase font-semibold">{fontSize}</span>
          </button>

          {/* Bookmark Button */}
          <button
            onClick={() => setBookmarked(!bookmarked)}
            className={`p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
              bookmarked ? 'text-[#047857]' : 'opacity-60'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Book Reader Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-8 sm:py-12 flex flex-col justify-between space-y-8">
        <div className="space-y-6">
          {/* Chapter Header */}
          <div className="text-center space-y-2 border-b border-current pb-6 opacity-85">
            <span className="text-xs font-bold tracking-widest uppercase">RealVaastu Sacred Library</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-serif tracking-tight">
              {book.title}
            </h2>
            <p className="text-sm italic font-medium">Chapter 1: Introduction to Vasthu Shastra</p>
          </div>

          {/* Authentic Vastu Cardinal Directions Diagram matching the mockup image */}
          <div className={`my-6 p-6 rounded-3xl border flex flex-col items-center shadow-xs ${contentBg[theme]}`}>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#047857] mb-2">
              Cosmic Orientation Diagram
            </span>
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
              {/* Compass Axes */}
              <svg viewBox="0 0 200 200" className="w-full h-full opacity-60">
                <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" strokeWidth="1" />
                <line x1="100" y1="10" x2="100" y2="190" stroke="currentColor" strokeWidth="2" />
                <line x1="10" y1="100" x2="190" y2="100" stroke="currentColor" strokeWidth="2" />
                <line x1="36" y1="36" x2="164" y2="164" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
                <line x1="36" y1="164" x2="164" y2="36" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
              </svg>

              {/* Traditional House Blueprint Illustration in center */}
              <div className="absolute inset-12 flex items-center justify-center">
                <svg viewBox="0 0 100 80" className="w-32 h-28">
                  {/* Roof */}
                  <polygon points="50,10 10,40 90,40" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
                  {/* House Base */}
                  <rect x="20" y="40" width="60" height="35" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
                  {/* Door */}
                  <rect x="42" y="52" width="16" height="23" fill="#D97706" />
                  {/* Windows */}
                  <rect x="26" y="46" width="10" height="10" fill="#BFDBFE" stroke="#B45309" />
                  <rect x="64" y="46" width="10" height="10" fill="#BFDBFE" stroke="#B45309" />
                </svg>
              </div>

              {/* Cardinal & Intercardinal Markers */}
              <span className="absolute top-1 left-1/2 -translate-x-1/2 text-xs font-black">N (North)</span>
              <span className="absolute top-7 right-7 text-[10px] font-bold">NE (Ishanya)</span>
              <span className="absolute top-1/2 right-1 -translate-y-1/2 text-xs font-black">E (East)</span>
              <span className="absolute bottom-7 right-7 text-[10px] font-bold">SE (Agneya)</span>
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xs font-black">S (South)</span>
              <span className="absolute bottom-7 left-7 text-[10px] font-bold">SW (Nairuthi)</span>
              <span className="absolute top-1/2 left-1 -translate-y-1/2 text-xs font-black">W (West)</span>
              <span className="absolute top-7 left-7 text-[10px] font-bold">NW (Vayavya)</span>
            </div>
            <p className="text-[11px] font-medium opacity-75 mt-3 text-center">
              Figure 1.1: The 8 Cosmic Cardinal Headings and the Vastu Purusha Mandala Alignment.
            </p>
          </div>

          {/* Book Text Passage */}
          <div
            className={`font-serif leading-relaxed space-y-4 ${
              fontSize === 'small' ? 'text-xs' : fontSize === 'large' ? 'text-base' : 'text-sm'
            }`}
          >
            <p>
              Vasthu Shastra is an ancient Indian science of architecture and spatial harmony. It guides the planning and design of living and working spaces to ensure balance, positivity and well-being.
            </p>
            <p>
              Rooted in the Vedic tradition, the practice of Vasthu harmonizes the subtle cosmic energies radiating from celestial directions with the physical materials and structural geometry of our residences. Every plot of land, doorway, window, and kitchen hearth possesses an energetic frequency that impacts its dwellers.
            </p>
            <p>
              According to the ancient texts, the universe is composed of five primal elements known as the Pancha Bhootas: Earth (Bhumi), Water (Jala), Fire (Agni), Air (Vayu), and Space (Akasha). By aligning our dwellings with these natural principles, we cultivate health, abundance, mental clarity, and spiritual prosperity.
            </p>
          </div>
        </div>

        {/* DRM Protection Notice */}
        <div className="pt-6 border-t border-current opacity-40 text-center text-[10px] tracking-wider uppercase flex items-center justify-center gap-1.5 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>DRM Encrypted Reader • Licensed to Rajesh K. • Downloading & Printing Restricted</span>
        </div>
      </main>

      {/* Reader Bottom Bar */}
      <footer className="sticky bottom-0 z-40 border-t px-6 py-3.5 flex items-center justify-between gap-4 backdrop-blur-md bg-opacity-95">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className="px-3.5 py-1.5 rounded-xl border border-current text-xs font-bold flex items-center gap-1 hover:bg-black/5 disabled:opacity-30 transition-all"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold">
            Page {currentPage} of {totalPages}
          </span>
          <div className="w-24 h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden hidden sm:block">
            <div
              className="h-full bg-[#047857]"
              style={{ width: `${(currentPage / totalPages) * 100}%` }}
            />
          </div>
        </div>

        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className="px-3.5 py-1.5 rounded-xl border border-current text-xs font-bold flex items-center gap-1 hover:bg-black/5 disabled:opacity-30 transition-all"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </footer>
    </div>
  );
}
