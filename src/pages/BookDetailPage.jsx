import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Layers,
  Globe,
  CheckCircle2,
  Star,
  User,
  Heart,
  ShoppingCart,
  Zap,
  Check,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { BookCard } from '../components/ui/BookCard';
import { useLearner } from '../context/LearnerContext';

export function BookDetailPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const {
    books,
    purchasedBookIds,
    openCheckout,
    addToCart,
    isInCart,
  } = useLearner();
  const [wishlisted, setWishlisted] = useState(false);

  const book = books.find((b) => b.id === bookId) || books[0];
  if (!book) return null;

  const isPurchased = purchasedBookIds.includes(book.id);
  const inCart = isInCart(book.id, 'book');
  const relatedBooks = books.filter((b) => b.id !== book.id);

  const mrp = Math.round(Number(book.price) * 1.28);
  const discountPct = Math.max(10, Math.round(((mrp - Number(book.price)) / mrp) * 100));
  const rating = book.rating || '4.8';
  const reviewsCount = book.reviewsCount || 1240;

  const highlights = [
    `Basics and principles of ${book.category || 'Vasthu & Astrology'}`,
    'Step-by-step practical guidelines (Home, Office, Shop)',
    "Do's and Don'ts for better energy flow & balance",
    'Common defects and easy non-structural remedies',
    'Illustrations, diagrams and practical examples',
  ];

  const handleAction = () => {
    if (isPurchased) {
      navigate(`/reader/${book.id}`);
      return;
    }
    navigate('/checkout', {
      state: {
        item: {
          id: book.id,
          itemType: 'book',
          title: book.title,
          price: Number(book.price || 0),
          image: book.cover,
          subtitle: `By ${book.author}`,
        },
      },
    });
  };

  const handleAddToCart = () => {
    if (!inCart && !isPurchased) {
      addToCart(book, 'book');
    }
  };

  return (
    <AppShell
      title="Book Details"
      backTo="/books"
      hideBottomNav
      mobileHeaderTone="light"
      mobileRightActions={
        <button
          type="button"
          onClick={() => setWishlisted((w) => !w)}
          aria-label="Wishlist book"
          className="p-1.5 rounded-full text-[#141916] hover:bg-black/5 cursor-pointer"
        >
          <Heart className={`w-[18px] h-[18px] ${wishlisted ? 'fill-red-400 text-red-400' : ''}`} />
        </button>
      }
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 md:py-7 pb-28 md:pb-10 space-y-5">
        {/* Desktop Back Link */}
        <div className="hidden md:flex items-center justify-between">
          <Link
            to="/books"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4B28] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Book Store</span>
          </Link>
        </div>

        {/* Top Book Overview */}
        <div className="grid grid-cols-12 gap-4 sm:gap-7 items-center">
          {/* Book Cover */}
          <div className="col-span-5 sm:col-span-4 flex justify-center">
            <div className="w-full max-w-[170px] sm:max-w-[220px] aspect-[3/4] rounded-2xl bg-[#FAF5E8] border border-[#EAE2D3] p-2 flex items-center justify-center shadow-md overflow-hidden">
              <img
                src={book.cover}
                alt={book.title}
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
          </div>

          {/* Right Metadata */}
          <div className="col-span-7 sm:col-span-8 space-y-2.5">
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#141916] leading-tight">
              {book.title}
            </h1>

            <p className="text-xs sm:text-sm font-semibold text-[#4B5563] inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#115B2E]" />
              <span>By {book.author}</span>
            </p>

            <div className="flex items-center gap-1 text-xs sm:text-sm">
              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
              <span className="font-extrabold text-[#141916]">{rating}</span>
              <span className="text-[#6B7280]">({reviewsCount.toLocaleString('en-IN')} Reviews)</span>
            </div>

            {/* 3 Mini Spec Cards */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-3 pt-1">
              <div className="bg-white rounded-xl border border-[#EAE2D3] py-2 px-1.5 text-center shadow-2xs">
                <BookOpen className="w-4 h-4 text-[#115B2E] mx-auto mb-0.5" />
                <div className="text-[10.5px] sm:text-xs font-bold text-[#141916]">Paperback</div>
              </div>
              <div className="bg-white rounded-xl border border-[#EAE2D3] py-2 px-1.5 text-center shadow-2xs">
                <Layers className="w-4 h-4 text-[#115B2E] mx-auto mb-0.5" />
                <div className="text-[10.5px] sm:text-xs font-bold text-[#141916]">{book.pages || 128} Pages</div>
              </div>
              <div className="bg-white rounded-xl border border-[#EAE2D3] py-2 px-1.5 text-center shadow-2xs">
                <Globe className="w-4 h-4 text-[#115B2E] mx-auto mb-0.5" />
                <div className="text-[10.5px] sm:text-xs font-bold text-[#141916]">English</div>
              </div>
            </div>

            {/* Desktop Price + CTAs */}
            <div className="hidden md:flex items-center gap-4 pt-2">
              {isPurchased ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F3EC] text-[#0E4B28] text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Purchased • Unlocked in Library
                </span>
              ) : (
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-[#115B2E]">
                    ₹{Number(book.price).toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-slate-400 line-through">
                    ₹{mrp.toLocaleString('en-IN')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-extrabold">
                    {discountPct}% OFF
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2.5 ml-auto">
                {!isPurchased && (
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="px-5 py-2.5 rounded-full border-2 border-[#115B2E] text-[#115B2E] text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-[#FAF5E8] cursor-pointer"
                  >
                    {inCart ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                    <span>{inCart ? 'In Cart' : 'Add to Cart'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAction}
                  className="px-6 py-2.5 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  {isPurchased ? <BookOpen className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                  <span>{isPurchased ? 'Open Book Reader' : 'Buy Now'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Discounted Price Bar */}
        <div className="md:hidden">
          {isPurchased ? (
            <div className="bg-[#EEF6F0] border border-[#D4E8DA] rounded-2xl px-4 py-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#115B2E]">
                <CheckCircle2 className="w-4 h-4" />
                Purchased • Unlocked in Library
              </span>
              <button
                type="button"
                onClick={() => navigate(`/reader/${book.id}`)}
                className="text-xs font-bold text-[#115B2E] underline cursor-pointer"
              >
                Read Now
              </button>
            </div>
          ) : (
            <div className="bg-[#EEF6F0] border border-[#D4E8DA] rounded-2xl px-4 py-3 flex items-center gap-3">
              <span className="text-2xl font-extrabold text-[#115B2E]">
                ₹{Number(book.price).toLocaleString('en-IN')}
              </span>
              <span className="text-sm font-semibold text-[#6B7280] line-through">
                ₹{mrp.toLocaleString('en-IN')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-extrabold">
                {discountPct}% OFF
              </span>
            </div>
          )}
        </div>

        {/* About This Book */}
        <section className="space-y-1.5">
          <h2 className="text-base sm:text-lg font-extrabold text-[#141916]">About This Book</h2>
          <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
            {book.description}
          </p>
        </section>

        {/* Key Highlights */}
        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-extrabold text-[#141916]">Key Highlights</h2>
          <div className="bg-white rounded-2xl border border-[#EAE2D3] divide-y divide-[#F1EBE0] shadow-2xs">
            {highlights.map((hl) => (
              <div key={hl} className="px-3.5 py-2.5 flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#D1FAE5] text-[#065F46] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
                <span className="text-xs sm:text-sm font-medium text-[#1F2937]">{hl}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Preview Pages Spread */}
        <section className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-[#FDF9EC] rounded-xl border border-[#E5DEC9] p-2.5 text-[10px] space-y-1 shadow-2xs">
              <div className="font-extrabold text-[#141916] text-center border-b border-[#E5DEC9] pb-1">Contents</div>
              <p className="text-[#4B5563]">1. Introduction ... 01</p>
              <p className="text-[#4B5563]">2. Five Elements ... 15</p>
              <p className="text-[#4B5563]">3. Directions ... 32</p>
              <p className="text-[#4B5563]">4. Remedies ... 82</p>
            </div>
            <div className="bg-[#FDF9EC] rounded-xl border border-[#E5DEC9] p-2.5 flex flex-col items-center justify-center text-center shadow-2xs">
              <div className="text-[10px] font-extrabold text-[#115B2E] mb-1">N</div>
              <div className="w-12 h-12 rounded-lg border-2 border-[#C8B994] bg-[#F5ECD5] grid grid-cols-2 gap-0.5 p-0.5">
                <div className="bg-emerald-200/70 rounded-xs" />
                <div className="bg-amber-200/70 rounded-xs" />
                <div className="bg-amber-100 rounded-xs" />
                <div className="bg-emerald-100 rounded-xs" />
              </div>
              <div className="text-[10px] font-extrabold text-[#115B2E] mt-1">S</div>
            </div>
            <div className="bg-[#FDF9EC] rounded-xl border border-[#E5DEC9] p-2.5 text-[10px] space-y-1 shadow-2xs">
              <div className="font-extrabold text-[#141916] text-center border-b border-[#E5DEC9] pb-1">Remedies</div>
              <p className="text-[#4B5563]">• Entrance Corrections</p>
              <p className="text-[#4B5563]">• Energy Balance Tips</p>
              <p className="text-[#4B5563]">• Practical Solutions</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#115B2E]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D1D5DB]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D1D5DB]" />
          </div>
        </section>

        {/* More Books */}
        <section className="space-y-3 pt-2">
          <h2 className="text-base md:text-lg font-bold text-[#141916]">
            More from RealVaastu Library
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedBooks.map((rel) => (
              <BookCard
                key={rel.id}
                book={rel}
                isPurchased={purchasedBookIds.includes(rel.id)}
                onBuy={(b) => openCheckout({ ...b, itemType: 'book' }, (p) => navigate(`/reader/${p.id}`))}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Dual CTA Bar (Add to Cart + Buy Now) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE2D3] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center gap-3">
        {!isPurchased && (
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 py-3 px-4 rounded-full border-2 border-[#115B2E] bg-white text-[#115B2E] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {inCart ? (
              <>
                <Check className="w-4 h-4" />
                <span>In Cart</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleAction}
          className="flex-1 py-3 px-4 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
        >
          {isPurchased ? (
            <>
              <BookOpen className="w-4 h-4" />
              <span>Open Book Reader</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              <span>Buy Now</span>
            </>
          )}
        </button>
      </div>
    </AppShell>
  );
}
