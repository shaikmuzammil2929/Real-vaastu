import React, { useState, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bookmark, Star, ArrowRight, X, MonitorPlay, ShoppingCart } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { CategoryIconGrid } from '../components/ui/CategoryIconGrid';
import { EXPLORE_CATEGORIES } from '../data/categoriesAndConsultants';
import { useLearner } from '../context/LearnerContext';

const BOOK_CATEGORIES = EXPLORE_CATEGORIES.filter((c) => c.id !== 'books' && c.id !== 'career');

function BookListCard({ book, isPurchased, isSaved, onToggleSave, onAction, onOpenDetail }) {
  const reviewsCount = book.reviewsCount || (book.id === 'b1' ? 1240 : book.id === 'b2' ? 980 : 1560);
  const rating = book.rating || (book.id === 'b1' ? '4.8' : book.id === 'b2' ? '4.7' : '4.9');

  return (
    <article
      onClick={onOpenDetail}
      className="bg-white rounded-[20px] border border-[#EAE2D3] p-3.5 shadow-[0_2px_10px_rgba(15,35,20,0.05)] flex items-center gap-3.5 cursor-pointer hover:border-[#115B2E]/45 transition-all"
    >
      <div className="w-20 h-[106px] rounded-xl overflow-hidden bg-[#1B3A26] shrink-0 border border-[#E5DEC9]">
        <img
          src={book.cover}
          alt={`${book.title} cover`}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-extrabold text-[#141916] leading-snug line-clamp-2">
            {book.title}
          </h3>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            aria-label="Bookmark book"
            className="p-1 text-[#6B7280] hover:text-[#115B2E] shrink-0 cursor-pointer"
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#115B2E] text-[#115B2E]' : ''}`} />
          </button>
        </div>

        <p className="text-xs text-[#4B5563] font-medium flex items-center gap-1.5 truncate">
          <MonitorPlay className="w-3.5 h-3.5 text-[#115B2E] shrink-0" />
          <span className="truncate">By {book.author}</span>
        </p>

        <div className="flex items-center gap-1 text-xs">
          <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B] shrink-0" />
          <span className="font-bold text-[#141916]">{rating}</span>
          <span className="text-[#6B7280]">({reviewsCount.toLocaleString('en-IN')} Reviews)</span>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          {isPurchased ? (
            <span className="text-xs font-extrabold text-[#115B2E] bg-emerald-50 px-2.5 py-0.5 rounded-full">
              Owned • Read Now
            </span>
          ) : (
            <span className="text-[18px] font-extrabold text-[#115B2E]">
              ₹{Number(book.price).toLocaleString('en-IN')}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAction();
            }}
            aria-label={isPurchased ? `Read ${book.title}` : `Buy ${book.title}`}
            className="px-4 py-2 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 shadow-[0_3px_8px_rgba(17,91,46,0.28)] cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Buy</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function BookStorePage() {
  const navigate = useNavigate();
  const { books, purchasedBookIds, openCheckout } = useLearner();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedBooks, setSavedBooks] = useState([]);
  const searchId = useId();

  const filteredBooks = books.filter((book) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q);

    const matchesCat =
      activeCategory === 'All' ||
      (book.category || '').toLowerCase() === activeCategory.toLowerCase() ||
      (book.title || '').toLowerCase().includes(activeCategory.toLowerCase()) ||
      (book.description || '').toLowerCase().includes(activeCategory.toLowerCase());

    return matchesSearch && matchesCat;
  });

  const handleAction = (book) => {
    if (purchasedBookIds.includes(book.id)) {
      navigate(`/reader/${book.id}`);
    } else {
      openCheckout({ ...book, itemType: 'book' }, (purchased) => navigate(`/reader/${purchased.id}`));
    }
  };

  return (
    <AppShell mobileHeaderVariant="brand" showMobileBell={false}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-0.5 pb-4 md:py-7 space-y-3.5 md:space-y-5">
        {/* ================= HERO HEADER + TEMPLE ILLUSTRATION ================= */}
        <section className="relative min-h-[78px] sm:min-h-[124px] flex items-center justify-between pt-0.5 pb-0.5 overflow-hidden">
          <div className="relative z-10 max-w-[64%] sm:max-w-md space-y-0.5 sm:space-y-1">
            <h1 className="text-[23px] sm:text-[30px] md:text-[34px] font-extrabold text-[#143622] tracking-tight leading-[1.15]">
              Explore Books
            </h1>
            <p className="text-[12.5px] sm:text-[15px] text-[#222925] font-medium leading-[1.35]">
              Knowledge-rich books to guide
              <br />
              and transform your life
            </p>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-2 sm:right-0 -top-2 -bottom-2 w-[162px] sm:w-[250px] md:w-[290px] flex items-center justify-end"
          >
            <img
              src="/assets/home-temple-gopuram.png"
              alt=""
              width={720}
              height={720}
              fetchPriority="high"
              className="w-full h-full object-contain object-right"
            />
          </div>
        </section>

        {/* ================= SEARCH BAR + CATEGORY GRID ================= */}
        <section aria-label="Search and filter books" className="space-y-3 relative z-10">
          <search className="relative block">
            <label htmlFor={searchId} className="sr-only">Search books</label>
            <Search className="w-[18px] h-[18px] text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={searchId}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books..."
              className="w-full pl-10 pr-10 py-2.5 bg-white rounded-full text-sm text-[#141916] placeholder-[#6B7280] border border-[#E5DEC9] shadow-[0_2px_10px_rgba(15,35,20,0.04)] focus:outline-none focus:border-[#115B2E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#6B7280] hover:text-[#141916] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </search>

          <CategoryIconGrid
            items={BOOK_CATEGORIES}
            activeKey={activeCategory}
            onSelect={(cat) => setActiveCategory(cat.filterKey)}
            columnsClass="grid-cols-5"
          />
        </section>

        {/* ================= BOOKS LIST ================= */}
        <section className="space-y-3 relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#143622] tracking-tight">
              Books
            </h2>
            {activeCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="text-xs font-bold text-[#115B2E] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {filteredBooks.length === 0 ? (
            <div className="bg-white rounded-[20px] border border-[#EAE2D3] p-8 text-center space-y-2">
              <p className="text-sm font-bold text-[#141916]">
                No books found in {activeCategory === 'Vasthu' ? 'Vaastu' : activeCategory}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="text-xs font-bold text-[#115B2E] hover:underline cursor-pointer"
              >
                Show all books
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredBooks.map((book) => (
                <BookListCard
                  key={book.id}
                  book={book}
                  isPurchased={purchasedBookIds.includes(book.id)}
                  isSaved={savedBooks.includes(book.id)}
                  onToggleSave={() =>
                    setSavedBooks((prev) =>
                      prev.includes(book.id) ? prev.filter((id) => id !== book.id) : [...prev, book.id]
                    )
                  }
                  onOpenDetail={() => navigate(`/books/${book.id}`)}
                  onAction={() => handleAction(book)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
