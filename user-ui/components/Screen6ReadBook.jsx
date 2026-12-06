import React, { useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';
import { AppHeader } from './ui/AppHeader';
import { BOOKS } from '../../src/data/mockData';

const CHAPTER_CONTENT = {
  b1: [
    {
      chapter: 'Chapter 1: Introduction to Vasthu',
      showDiagram: true,
      paragraphs: [
        'Vasthu Shastra is an ancient Indian science of architecture and spatial harmony. It guides the planning and design of living and working spaces to ensure balance, positivity and well-being.',
      ],
    },
    {
      chapter: 'Chapter 1: The Five Elements (Pancha Bhootas)',
      showDiagram: false,
      paragraphs: [
        'Every structure interacts continuously with five primal elements: Earth (Bhumi), Water (Jala), Fire (Agni), Air (Vayu), and Space (Akasha).',
        'Aligning water sources in the Northeast (Ishanya) and thermal zones in the Southeast (Agneya) sustains natural harmony across every room.',
      ],
    },
    {
      chapter: 'Chapter 2: Cardinal Directions & Entrances',
      showDiagram: true,
      paragraphs: [
        'The North and East quadrants receive invigorating morning solar rays and subtle magnetic flow, making them ideal for main entrances, study areas, and meditation spaces.',
      ],
    },
  ],
  b2: [
    {
      chapter: 'Chapter 1: The Twelve Zodiac Signs',
      showDiagram: false,
      paragraphs: [
        'Jyotisha divides the ecliptic into twelve Rashis of thirty degrees each, beginning with Mesha (Aries) and culminating in Meena (Pisces).',
        'Each sign carries distinct elemental qualities—Fire, Earth, Air, or Water—shaping planetary expression in a native horoscope.',
      ],
    },
    {
      chapter: 'Chapter 2: The Nine Grahas',
      showDiagram: false,
      paragraphs: [
        'The Navagrahas—Surya, Chandra, Mangala, Budha, Guru, Shukra, Shani, Rahu, and Ketu—act as cosmic indicators of karma, vitality, intellect, and dharma.',
      ],
    },
  ],
  b3: [
    {
      chapter: 'Chapter 1: Reading a Birth Chart',
      showDiagram: false,
      paragraphs: [
        'A Vedic Kundali maps the exact planetary longitudes at the moment and coordinates of birth across twelve Bhavas (houses).',
        'Start every chart reading by examining the Lagna (Ascendant), its lord, and the strength of the Moon sign.',
      ],
    },
  ],
};

/**
 * Screen 6: My Book – In-App Only Digital Book Reader
 * Replicates the parchment canvas, serif title/chapter, unboxed diagram,
 * Aa typography toggle, bookmark, and < 1 / 128 > bottom page bar.
 */
export function Screen6ReadBook({ book = BOOKS[0], onNavigate }) {
  const [page, setPage] = useState(1);
  const [fontSize, setFontSize] = useState('md'); // 'sm' | 'md' | 'lg'
  const [bookmarkedPages, setBookmarkedPages] = useState([]);

  const totalPages = book?.pages || 128;
  const pagesData = CHAPTER_CONTENT[book?.id] || CHAPTER_CONTENT.b1;
  const currentEntry = pagesData[(page - 1) % pagesData.length];
  const isBookmarked = bookmarkedPages.includes(page);

  const cycleFontSize = () => {
    setFontSize((prev) => (prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'sm'));
  };

  const toggleBookmark = () => {
    setBookmarkedPages((prev) =>
      prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page]
    );
  };

  const textSizeClass =
    fontSize === 'sm'
      ? 'text-[10.5px] leading-[1.6]'
      : fontSize === 'lg'
      ? 'text-[13px] leading-[1.68]'
      : 'text-[11.5px] leading-[1.65]';

  return (
    <div className="flex flex-col h-full bg-[#FAF5E8] text-[#1C211E] select-none">
      <AppHeader
        variant="green"
        title="My Book"
        onBack={() => onNavigate && onNavigate('books')}
        rightActions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleBookmark}
              aria-label="Bookmark page"
              className="p-1 rounded-lg text-white/95 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Bookmark
                className={`w-4 h-4 stroke-[2] ${isBookmarked ? 'fill-white' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={cycleFontSize}
              aria-label="Change font size"
              title="Toggle text size"
              className="px-1 py-0.5 rounded-lg text-white/95 hover:bg-white/10 text-[13px] font-serif font-bold transition-colors cursor-pointer"
            >
              Aa
            </button>
          </div>
        }
      />

      {/* Parchment Reading Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 flex flex-col justify-between relative bg-gradient-to-b from-[#F5E9CE]/55 via-[#FAF5E8] to-[#F4E7C9]/55">
        <div className="space-y-3">
          {/* Book Title & Chapter */}
          <div className="text-center space-y-1.5 pt-1">
            <h2 className="text-[19px] font-bold font-serif text-[#1C211E] leading-[1.2]">
              {book.title}
            </h2>
            <p className="text-[11.5px] font-semibold font-serif text-[#2B312C]">
              {currentEntry.chapter}
            </p>
          </div>

          {/* Unboxed Technical Diagram blended directly on parchment */}
          {currentEntry.showDiagram && (
            <div className="py-1 flex items-center justify-center">
              <img
                src="/assets/clean/diagram_reader_house_compass.png"
                alt="Vasthu House and Directional Compass"
                className="w-full max-w-[270px] h-auto object-contain"
              />
            </div>
          )}

          {/* Reading Copy */}
          <div className={`font-serif text-[#1F2421] space-y-2.5 text-left ${textSizeClass}`}>
            {currentEntry.paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>

        {/* Subtle DRM notice at bottom of reading page */}
        <div className="pt-4 text-center">
          <span className="text-[8.5px] tracking-wider uppercase font-semibold text-[#7A6A4B]/75">
            In-App Protected Reader • No Download
          </span>
        </div>
      </div>

      {/* Bottom Page Navigation Bar: < 1 / 128 > */}
      <div className="px-7 py-2.5 bg-white/95 border-t border-[#E6DFD0] flex items-center justify-between shrink-0 text-[12px] font-bold text-[#1C211E]">
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          aria-label="Previous page"
          className="p-1 text-[#374151] hover:text-[#0E4B28] disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
        </button>

        <span className="tracking-wide font-semibold">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          aria-label="Next page"
          className="p-1 text-[#374151] hover:text-[#0E4B28] disabled:opacity-30 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 stroke-[2.2]" />
        </button>
      </div>
    </div>
  );
}
