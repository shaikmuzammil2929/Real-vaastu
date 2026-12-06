import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2 } from 'lucide-react';

/**
 * Responsive BookCard preserving full uncropped cover proportions (object-contain).
 */
export function BookCard({ book, isPurchased, onBuy }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] hover:border-[#0F5A2E]/45 transition-all p-3 md:p-4 flex flex-row md:flex-col gap-3.5">
      {/* Uncropped Book Cover */}
      <Link
        to={`/books/${book.id}`}
        className="w-[74px] h-[100px] md:w-full md:h-52 rounded-xl bg-[#FAF5E8] border border-[#EAE2D3] p-1.5 flex items-center justify-center shrink-0 overflow-hidden"
      >
        <img
          src={book.cover}
          alt={book.title}
          className="w-full h-full object-contain rounded-lg"
        />
      </Link>

      {/* Details & CTA */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <span className="hidden md:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] mb-1.5">
            {book.category}
          </span>
          <Link to={`/books/${book.id}`}>
            <h3 className="text-[13.5px] md:text-[15px] font-bold text-[#141916] leading-snug hover:text-[#0F5A2E] transition-colors line-clamp-2">
              {book.title}
            </h3>
          </Link>
          <p className="text-[11px] text-[#5B645E] font-medium mt-0.5">
            By {book.author}
          </p>
          <p className="hidden md:block text-xs text-[#4B5563] mt-2 line-clamp-2 leading-relaxed">
            {book.description}
          </p>
        </div>

        <div className="mt-2.5 md:mt-4 md:pt-3 md:border-t md:border-[#EAE2D3]/70 flex items-center justify-between gap-2">
          <div>
            <span className="text-[15px] md:text-base font-extrabold text-[#141916]">
              ₹{book.price}
            </span>
            {isPurchased && (
              <span className="hidden md:inline-flex items-center gap-1 ml-2 text-[10.5px] font-semibold text-[#0F5A2E]">
                <CheckCircle2 className="w-3 h-3" /> Owned
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isPurchased ? (
              <Link
                to={`/reader/${book.id}`}
                className="px-4 py-1.5 bg-[#0F5A2E] hover:bg-[#0B4623] text-white rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <BookOpen className="w-3 h-3" />
                <span>Read Now</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onBuy && onBuy(book)}
                className="px-4 py-1.5 bg-[#0F5A2E] hover:bg-[#0B4623] text-white rounded-full text-[11px] font-semibold transition-colors cursor-pointer"
              >
                Buy Now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
