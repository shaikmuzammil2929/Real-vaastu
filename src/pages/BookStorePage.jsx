import React, { useState, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MonitorPlay, ArrowRight, BookOpen } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useLearner } from '../context/LearnerContext';

/* ─── Filter pill definitions ─── */
const FILTERS = [
  { key: 'Books', label: 'Books', icon: null },
  {
    key: 'Astrology',
    label: 'Astrology',
    icon: (
      /* Chakra-wheel SVG */
      <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true" fill="none">
        <circle cx="10" cy="10" r="9" stroke="#7C3AED" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="3" fill="#7C3AED" />
        {[0,45,90,135,180,225,270,315].map((deg, i) => (
          <line
            key={i}
            x1="10" y1="10"
            x2={10 + 7 * Math.cos((deg * Math.PI) / 180)}
            y2={10 + 7 * Math.sin((deg * Math.PI) / 180)}
            stroke="#7C3AED" strokeWidth="1.2"
          />
        ))}
      </svg>
    ),
  },
  {
    key: 'Vasthu',
    label: 'Vaastu',
    icon: (
      /* Temple / landmark icon */
      <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true" fill="none">
        <rect x="2" y="13" width="16" height="5" rx="1" fill="#B45309" />
        <rect x="5" y="8" width="10" height="6" rx="1" fill="#D97706" />
        <polygon points="10,2 15,8 5,8" fill="#B45309" />
        <rect x="8" y="13" width="4" height="5" fill="#92400E" />
      </svg>
    ),
  },
  {
    key: 'MyLibrary',
    label: 'My Library',
    icon: <BookOpen className="w-4 h-4" aria-hidden="true" />,
  },
];

/* ─── Individual book card ─── */
function BookCard({ book, isPurchased, onAction }) {
  return (
    <article
      className="bg-white rounded-[20px] border border-[#EAE2D3] p-4 flex items-center gap-4 shadow-sm"
    >
      {/* Cover thumbnail */}
      <img
        src={book.cover}
        alt={book.title}
        width={96}
        height={120}
        loading="lazy"
        className="w-24 h-[120px] object-cover rounded-xl flex-shrink-0 shadow"
      />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="text-[15px] font-bold text-[#141916] leading-snug mb-1">
          {book.title}
        </h3>
        <p className="text-xs text-[#5B645E] flex items-center gap-1 mb-3">
          <MonitorPlay className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
          By {book.author}
        </p>
        <p className="text-xl font-extrabold text-[#141916]">
          ₹{book.price.toLocaleString('en-IN')}
        </p>
      </div>

      {/* Arrow CTA */}
      <button
        type="button"
        onClick={() => onAction(book)}
        aria-label={isPurchased ? `Read ${book.title}` : `Buy ${book.title}`}
        className="
          w-10 h-10 rounded-full bg-[#115B2E] flex items-center justify-center
          flex-shrink-0 shadow-md
          hover:bg-[#0F4D28] active:scale-95 transition-all
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
        "
      >
        <ArrowRight className="w-5 h-5 text-white" aria-hidden="true" />
      </button>
    </article>
  );
}

/* ─── Page ─── */
export function BookStorePage() {
  const navigate = useNavigate();
  const { books, purchasedBookIds, openCheckout } = useLearner();
  const [activeFilter, setActiveFilter] = useState('Books');
  const [searchQuery, setSearchQuery] = useState('');
  const searchId = useId();

  /* Filter logic */
  const filteredBooks = books.filter((book) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q);

    let matchesFilter = true;
    if (activeFilter === 'Astrology') matchesFilter = book.category === 'Astrology';
    else if (activeFilter === 'Vasthu') matchesFilter = book.category === 'Vasthu';
    else if (activeFilter === 'MyLibrary') matchesFilter = purchasedBookIds.includes(book.id);

    return matchesSearch && matchesFilter;
  });

  const handleAction = (book) => {
    if (purchasedBookIds.includes(book.id)) {
      navigate(`/reader/${book.id}`);
    } else {
      openCheckout(book, (purchased) => navigate(`/reader/${purchased.id}`));
    }
  };

  return (
    <AppShell mobileHeaderVariant="brand" showMobileBell={false}>
      {/* ── Hero: temple + text only (overflow-hidden to clip illustration) ── */}
      <section className="relative px-5 pt-5 pb-0 overflow-hidden">
        {/* Temple illustration – top-right */}
        <div
          className="absolute top-0 right-0 w-44 h-44 pointer-events-none select-none"
          aria-hidden="true"
        >
          <img
            src="/assets/home-temple-gopuram.png"
            alt=""
            width={176}
            height={176}
            fetchPriority="high"
            className="w-full h-full object-contain object-top-right"
          />
        </div>

        {/* Hero text */}
        <div className="relative z-10 max-w-[60%]">
          <h1 className="text-[26px] font-extrabold text-[#115B2E] leading-tight">
            Explore Books
          </h1>
          <p className="text-sm text-[#3D4A40] mt-1 leading-snug">
            Knowledge-rich books to guide and transform your life
          </p>
        </div>

        {/* Spacer so section height encloses hero text */}
        <div className="h-5" />
      </section>

      {/* ── Search + Filter pills: outside overflow-hidden so pills can scroll freely ── */}
      <div className="px-5 pt-0 pb-3">
        {/* Search bar */}
        <search className="relative block">
          <label htmlFor={searchId} className="sr-only">Search books</label>
          <span className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <Search className="w-4 h-4 text-[#9CA3AF]" aria-hidden="true" />
          </span>
          <input
            id={searchId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search books..."
            autoComplete="off"
            className="
              w-full pl-10 pr-4 py-3 rounded-full bg-white border border-[#E8E0D0]
              text-sm text-[#141916] placeholder-[#9CA3AF]
              shadow-sm focus:outline-none focus:border-[#115B2E]
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
            "
          />
        </search>

        {/* Filter pills – negative mx to allow scroll to full edges */}
        <div
          role="group"
          aria-label="Filter books"
          className="flex items-center gap-2 mt-4 overflow-x-auto no-scrollbar pb-1 -mx-5 px-5"
        >
          {FILTERS.map((f) => {
            const isActive = activeFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(f.key)}
                className={`
                  flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold
                  whitespace-nowrap transition-all flex-shrink-0
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
                  ${isActive
                    ? 'bg-[#115B2E] text-white shadow'
                    : 'bg-white text-[#374151] border border-[#E8E0D0] shadow-sm hover:border-[#115B2E]'}
                `}
              >
                {f.icon && (
                  <span className={isActive ? 'text-white [&_*]:stroke-white [&_*]:fill-white' : ''}>
                    {f.icon}
                  </span>
                )}
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Book list ── */}
      <section className="px-4 pb-28 space-y-3">
        {filteredBooks.length > 0 ? (
          filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isPurchased={purchasedBookIds.includes(book.id)}
              onAction={handleAction}
            />
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-[#EAE2D3] p-10 text-center space-y-2">
            <p className="text-sm font-bold text-[#141916]">No books found</p>
            <p className="text-xs text-[#5B645E]">
              Try a different search or filter.
            </p>
          </div>
        )}
      </section>
    </AppShell>
  );
}
