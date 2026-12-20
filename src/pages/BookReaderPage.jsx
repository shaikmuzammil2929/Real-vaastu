import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Lock,
  BookOpen,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { ProgressBar } from '../components/ui/ProgressBar';

const READER_CHAPTERS = {
  b1: [
    {
      chapter: 'Chapter 1: Introduction to Vasthu',
      showDiagram: true,
      paragraphs: [
        'Vasthu Shastra is an ancient Indian science of architecture and spatial harmony. It guides the planning and design of living and working spaces to ensure balance, positivity and well-being.',
        'Rooted in Vedic tradition, Vasthu aligns human dwellings with solar movement, geomagnetic currents, and the natural rhythm of the five primal elements.',
      ],
    },
    {
      chapter: 'Chapter 2: The Five Primal Elements',
      showDiagram: false,
      paragraphs: [
        'Every physical space resonates with five foundational energies known as the Pancha Bhootas: Earth (Bhumi), Water (Jala), Fire (Agni), Air (Vayu), and Space (Akasha).',
        'Balancing heavy Earth structures in the South-West while keeping the North-East open and water-aligned invites clarity, rest, and steady vitality.',
      ],
    },
    {
      chapter: 'Chapter 3: Cardinal Directions & Entrances',
      showDiagram: true,
      paragraphs: [
        'The North and East quadrants receive invigorating morning solar rays and gentle magnetic alignment, making them ideal for main entrances, study corners, and meditation spaces.',
      ],
    },
  ],
  b2: [
    {
      chapter: 'Chapter 1: The Twelve Rashis',
      showDiagram: false,
      paragraphs: [
        'Jyotisha divides the celestial ecliptic into twelve equal zodiac signs of thirty degrees each, beginning with Mesha (Aries) and culminating with Meena (Pisces).',
        'Each sign reflects a unique blend of element (Agni, Prithvi, Vayu, Jala) and modality (Chara, Sthira, Dwiswabhava).',
      ],
    },
    {
      chapter: 'Chapter 2: The Nine Grahas',
      showDiagram: false,
      paragraphs: [
        'The Navagrahas—Surya, Chandra, Mangala, Budha, Guru, Shukra, Shani, Rahu, and Ketu—illuminate karmic patterns, temperament, and life timing across planetary periods.',
      ],
    },
  ],
  b3: [
    {
      chapter: 'Chapter 1: Anatomy of a Birth Chart',
      showDiagram: false,
      paragraphs: [
        'A Vedic Kundali maps the exact planetary positions at birth across twelve Bhavas (houses), anchored by the rising Lagna on the eastern horizon.',
        'Begin every chart reading by observing the Lagna lord, the Moon sign (Rashi), and planetary aspects linking key houses.',
      ],
    },
  ],
};

export function BookReaderPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const {
    books,
    purchasedBookIds,
    bookmarkedPages,
    readingProgress,
    toggleBookmark,
    setReadingPage,
    openCheckout,
  } = useLearner();

  const book = books.find((b) => b.id === bookId) || books[0];
  const isPurchased = purchasedBookIds.includes(book.id);
  const totalPages = book.pages || 128;

  const [page, setPage] = useState(() => readingProgress[book.id] || 1);
  const [fontSize, setFontSize] = useState('md'); // 'sm' | 'md' | 'lg'
  const [theme, setTheme] = useState('parchment'); // 'parchment' | 'light' | 'dark'

  useEffect(() => {
    setPage(readingProgress[book.id] || 1);
  }, [book.id]);

  const handlePageChange = (nextPage) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setPage(clamped);
    setReadingPage(book.id, clamped);
  };

  if (!isPurchased) {
    return (
      <div className="min-h-dvh bg-[#FAF5E8] text-[#1C211E] flex flex-col">
        <header className="bg-[#0E4B28] text-white px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/books/${book.id}`)}
            className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-semibold">My Book</span>
        </header>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-white rounded-3xl border border-[#EAE2D3] p-6 text-center space-y-4 shadow-sm">
            <img
              src={book.cover}
              alt={book.title}
              className="w-36 h-48 object-contain mx-auto rounded-lg"
            />
            <div>
              <h1 className="text-lg font-bold text-[#141916]">{book.title}</h1>
              <p className="text-xs text-[#5B645E] mt-1">
                Purchase this digital book to unlock full in-app reading access.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCheckout({ ...book, itemType: 'book' })}
              className="w-full py-2.5 px-5 bg-[#0F5A2E] hover:bg-[#0B4623] text-white rounded-full text-xs font-semibold cursor-pointer"
            >
              Buy Now • ₹{book.price}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const chapters = READER_CHAPTERS[book.id] || READER_CHAPTERS.b1;
  const currentEntry = chapters[(page - 1) % chapters.length];
  const isBookmarked = (bookmarkedPages[book.id] || []).includes(page);

  const themeBg =
    theme === 'dark'
      ? 'bg-[#171918] text-[#E6E2D8]'
      : theme === 'light'
      ? 'bg-white text-[#141916]'
      : 'bg-[#FAF5E8] text-[#1C211E]';

  const footerTheme =
    theme === 'dark'
      ? 'bg-[#1F2220] border-zinc-800 text-[#E6E2D8]'
      : 'bg-white/95 border-[#E6DFD0] text-[#1C211E]';

  const textSizeClass =
    fontSize === 'sm'
      ? 'text-sm leading-relaxed'
      : fontSize === 'lg'
      ? 'text-lg leading-[1.8]'
      : 'text-[15.5px] leading-[1.75]';

  const cycleFontSize = () => {
    setFontSize((s) => (s === 'sm' ? 'md' : s === 'md' ? 'lg' : 'sm'));
  };

  const progressPct = Math.round((page / totalPages) * 100);

  return (
    <div className={`min-h-dvh flex flex-col select-none transition-colors ${themeBg}`}>
      {/* Dedicated Reader Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0E4B28] text-white px-4 sm:px-6 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(`/books/${book.id}`)}
            aria-label="Back to book"
            className="p-1.5 -ml-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold truncate">My Book</h1>
            <p className="hidden sm:block text-[11px] text-emerald-100/80 truncate">
              {book.title} • {book.author}
            </p>
          </div>
        </div>

        {/* Reader Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center bg-white/10 rounded-full p-0.5">
            <button
              type="button"
              onClick={() => setTheme('parchment')}
              title="Warm Parchment"
              className={`px-2 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                theme === 'parchment' ? 'bg-white text-[#0E4B28]' : 'text-white/80'
              }`}
            >
              Sepia
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              title="Light Mode"
              className={`p-1 rounded-full cursor-pointer ${
                theme === 'light' ? 'bg-white text-[#0E4B28]' : 'text-white/80'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              title="Night Reading Mode"
              className={`p-1 rounded-full cursor-pointer ${
                theme === 'dark' ? 'bg-white text-[#0E4B28]' : 'text-white/80'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={cycleFontSize}
            aria-label="Toggle font size"
            className="px-2 py-1 rounded-lg hover:bg-white/10 text-sm font-serif font-bold cursor-pointer"
          >
            Aa
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark(book.id, page)}
            aria-label="Bookmark page"
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <Bookmark
              className={`w-4 h-4 ${isBookmarked ? 'fill-white' : ''}`}
            />
          </button>
        </div>
      </header>

      {/* Comfortable Reading Canvas */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-10 flex flex-col justify-between space-y-6">
        <article className="space-y-5">
          <header className="text-center space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif tracking-tight">
              {book.title}
            </h2>
            <p className="text-xs sm:text-sm font-serif font-semibold opacity-80">
              {currentEntry.chapter}
            </p>
          </header>

          {currentEntry.showDiagram && (
            <div className="py-2 flex flex-col items-center">
              <img
                src="/assets/generated/reader-vasthu-diagram.jpg"
                alt="Traditional house layout beside 8-direction Vaastu compass"
                className={`w-full max-w-md rounded-2xl ${
                  theme === 'dark'
                    ? 'border border-zinc-700 opacity-90'
                    : theme === 'parchment'
                    ? 'mix-blend-multiply'
                    : 'border border-[#E6DFD0] shadow-2xs'
                }`}
              />
              <span className="text-[11px] opacity-65 mt-2 font-serif italic">
                Figure {page}.1: Spatial alignment &amp; 8-direction cardinal compass
              </span>
            </div>
          )}

          <div className={`font-serif space-y-4 ${textSizeClass}`}>
            {currentEntry.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </article>

        <div className="pt-4 text-center text-[10px] uppercase tracking-wider font-semibold opacity-55 flex items-center justify-center gap-1.5">
          <Lock className="w-3 h-3" />
          <span>Protected In-App Reader • Licensed to Learner</span>
        </div>
      </main>

      {/* Bottom Pagination & Progress Bar */}
      <footer
        className={`sticky bottom-0 z-30 border-t px-5 sm:px-8 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] ${footerTheme}`}
      >
        <div className="max-w-2xl mx-auto space-y-2">
          <ProgressBar value={progressPct} />
          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full hover:bg-black/5 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <div className="inline-flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-[#0F5A2E]" />
              <span>
                {page} / {totalPages}
              </span>
              <span className="text-[11px] opacity-60">({progressPct}%)</span>
            </div>

            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full hover:bg-black/5 disabled:opacity-30 cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
