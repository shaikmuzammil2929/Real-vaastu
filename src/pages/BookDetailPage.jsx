import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { BookCard } from '../components/ui/BookCard';
import { useLearner } from '../context/LearnerContext';

export function BookDetailPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const { books, purchasedBookIds, openCheckout } = useLearner();

  const book = books.find((b) => b.id === bookId) || books[0];
  const isPurchased = purchasedBookIds.includes(book.id);
  const relatedBooks = books.filter((b) => b.id !== book.id);

  const handleAction = () => {
    if (isPurchased) {
      navigate(`/reader/${book.id}`);
      return;
    }
    openCheckout({ ...book, itemType: 'book' }, (purchased) => {
      navigate(`/reader/${purchased.id}`);
    });
  };

  return (
    <AppShell title="Book Details" backTo="/books">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 md:py-7 space-y-6">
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

        {/* Main Book Overview Card */}
        <div className="bg-white rounded-3xl border border-[#EAE2D3] shadow-[0_2px_8px_rgba(15,35,20,0.04)] p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Full Uncropped Book Cover */}
          <div className="md:col-span-5 flex justify-center">
            <div className="w-48 sm:w-56 aspect-[3/4] rounded-2xl bg-[#FAF5E8] border border-[#EAE2D3] p-3 flex items-center justify-center shadow-sm">
              <img
                src={book.cover}
                alt={book.title}
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
          </div>

          {/* Book Metadata & Purchase/Read Action */}
          <div className="md:col-span-7 space-y-4">
            <div className="space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF3C7] text-[#92400E]">
                {book.category}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#141916] tracking-tight">
                {book.title}
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#5B645E]">
                By {book.author}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
              {book.description}
            </p>

            {/* Book Specs */}
            <div className="grid grid-cols-3 gap-2.5 bg-[#FBF8F1] p-3 rounded-2xl border border-[#EAE2D3] text-center">
              <div>
                <FileText className="w-4 h-4 text-[#0E4B28] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#141916]">{book.pages} Pages</div>
                <div className="text-[10px] text-[#5B645E]">Length</div>
              </div>
              <div className="border-x border-[#EAE2D3]">
                <BookOpen className="w-4 h-4 text-[#0E4B28] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#141916]">In-App</div>
                <div className="text-[10px] text-[#5B645E]">Format</div>
              </div>
              <div>
                <ShieldCheck className="w-4 h-4 text-[#0E4B28] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#141916]">Protected</div>
                <div className="text-[10px] text-[#5B645E]">DRM Reader</div>
              </div>
            </div>

            {/* Price & Primary Action */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE2D3]">
              <div>
                {isPurchased ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F3EC] text-[#0E4B28] text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Purchased • Unlocked in Library
                  </span>
                ) : (
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B645E] block">
                      Digital Edition
                    </span>
                    <span className="text-2xl font-extrabold text-[#141916]">
                      ₹{book.price}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleAction}
                className="px-7 py-2.5 bg-[#0F5A2E] hover:bg-[#0B4623] text-white rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>{isPurchased ? 'Open Book Reader' : `Buy Now • ₹${book.price}`}</span>
              </button>
            </div>

            <p className="text-[11px] text-[#6B7280] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#0F5A2E]" />
              <span>Available exclusively in the RealVaastu protected in-app reader.</span>
            </p>
          </div>
        </div>

        {/* More Books */}
        <section className="space-y-3">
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
    </AppShell>
  );
}
