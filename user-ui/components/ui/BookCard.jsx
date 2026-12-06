import React from 'react';
import { PrimaryButton } from './PrimaryButton';

/**
 * Crisp high-resolution book cover artwork matching the three signature titles
 * in the reference screenshot, with a clean image fallback for added books.
 */
export function BookCoverArtwork({ book, size = 'md' }) {
  const dimensions =
    size === 'sm'
      ? 'w-[54px] h-[72px] rounded-md'
      : 'w-[66px] h-[90px] rounded-lg';

  if (book?.id === 'b1') {
    return (
      <div
        className={`${dimensions} relative overflow-hidden shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.18)] border border-[#1E3A2A] bg-gradient-to-b from-[#0E2638] via-[#124B36] to-[#1D6B3C] select-none`}
      >
        {/* Spine highlight */}
        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-[#5A2918]/80 via-[#8E562E]/50 to-transparent" />
        {/* Inner gold frame */}
        <div className="absolute inset-1 border border-[#D4AF37]/65 rounded-[3px] flex flex-col items-center justify-between p-1 text-center">
          <div className="pt-0.5 leading-[1.08]">
            <div className={`${size === 'sm' ? 'text-[7.5px]' : 'text-[9px]'} font-serif font-bold text-[#F3D06B]`}>
              Vasthu
            </div>
            <div className={`${size === 'sm' ? 'text-[7.5px]' : 'text-[9px]'} font-serif font-bold text-white`}>
              Shastra
            </div>
            <div className={`${size === 'sm' ? 'text-[7px]' : 'text-[8.5px]'} font-serif font-semibold text-[#F8FAFC]`}>
              Essentials
            </div>
          </div>

          {/* Sunlit house illustration */}
          <svg viewBox="0 0 64 38" className="w-full h-6 mt-auto">
            <rect x="0" y="31" width="64" height="7" fill="#154728" rx="1" />
            <polygon points="32,5 12,19 52,19" fill="#E6B655" stroke="#7A4B12" strokeWidth="1.2" />
            <rect x="17" y="19" width="30" height="13" fill="#F9DDA4" stroke="#7A4B12" strokeWidth="1" />
            <rect x="28" y="22" width="8" height="10" fill="#7A4B12" />
            <rect x="20" y="22" width="5" height="5" fill="#4A3520" />
            <rect x="39" y="22" width="5" height="5" fill="#4A3520" />
            <circle cx="53" cy="24" r="5" fill="#2A7A3B" />
          </svg>
        </div>
      </div>
    );
  }

  if (book?.id === 'b2') {
    return (
      <div
        className={`${dimensions} relative overflow-hidden shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.18)] border border-[#2B174D] bg-gradient-to-b from-[#1A1040] via-[#3A165B] to-[#6E2A3C] select-none`}
      >
        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/40 to-transparent" />
        <div className="absolute inset-1 border border-[#D4AF37]/65 rounded-[3px] flex flex-col items-center justify-between p-1 text-center">
          <div className="pt-0.5 leading-[1.1]">
            <div className="text-[9px] font-serif font-bold text-[#F5EFE6]">Jyotisha</div>
            <div className="text-[9px] font-serif font-bold text-[#F5EFE6]">Basics</div>
          </div>

          {/* Glowing Sun/Chakra Mandala */}
          <svg viewBox="0 0 60 60" className="w-10 h-10 mb-0.5">
            <defs>
              <radialGradient id="jyotishGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="65%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#7C2D12" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="30" cy="30" r="24" fill="url(#jyotishGlow)" opacity="0.5" />
            <circle cx="30" cy="30" r="19" fill="none" stroke="#F3C75F" strokeWidth="1.5" />
            <circle cx="30" cy="30" r="13" fill="#F59E0B" opacity="0.85" />
            <line x1="30" y1="8" x2="30" y2="52" stroke="#FFFBEB" strokeWidth="1" />
            <line x1="8" y1="30" x2="52" y2="30" stroke="#FFFBEB" strokeWidth="1" />
            <line x1="14" y1="14" x2="46" y2="46" stroke="#FFFBEB" strokeWidth="0.9" />
            <line x1="14" y1="46" x2="46" y2="14" stroke="#FFFBEB" strokeWidth="0.9" />
            <circle cx="30" cy="30" r="4" fill="#FFFBEB" />
          </svg>
        </div>
      </div>
    );
  }

  if (book?.id === 'b3') {
    return (
      <div
        className={`${dimensions} relative overflow-hidden shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.18)] border border-[#0B193D] bg-gradient-to-b from-[#0A183D] via-[#13295E] to-[#1D1B4B] select-none`}
      >
        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/40 to-transparent" />
        <div className="absolute inset-1 border border-[#D4AF37]/60 rounded-[3px] flex items-center justify-center p-1">
          <svg viewBox="0 0 64 64" className="w-12 h-12">
            <circle cx="32" cy="32" r="25" fill="none" stroke="#EAB308" strokeWidth="1.4" />
            <circle cx="32" cy="32" r="19" fill="none" stroke="#EAB308" strokeWidth="1" strokeDasharray="3 2" />
            <circle cx="32" cy="32" r="11" fill="#7C3AED" fillOpacity="0.45" stroke="#FDE047" strokeWidth="1" />
            <line x1="32" y1="5" x2="32" y2="59" stroke="#FDE047" strokeWidth="0.8" />
            <line x1="5" y1="32" x2="59" y2="32" stroke="#FDE047" strokeWidth="0.8" />
            <line x1="13" y1="13" x2="51" y2="51" stroke="#FDE047" strokeWidth="0.8" />
            <line x1="13" y1="51" x2="51" y2="13" stroke="#FDE047" strokeWidth="0.8" />
            <circle cx="32" cy="32" r="4.5" fill="#FDE047" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className={`${dimensions} overflow-hidden shrink-0 border border-[#E5DFD3] bg-[#F5F1E8]`}>
      <img src={book?.cover} alt={book?.title} className="w-full h-full object-cover" />
    </div>
  );
}

/**
 * Compact BookCard matching Screen 5 (Book Store) in the reference.
 */
export function BookCard({ book, isPurchased, onRead, onBuy }) {
  return (
    <div className="bg-white px-2.5 py-2.5 rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] flex items-center gap-3">
      <div
        onClick={() => (isPurchased ? onRead && onRead(book) : onBuy && onBuy(book))}
        className="cursor-pointer"
      >
        <BookCoverArtwork book={book} size="md" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[82px]">
        <div>
          <h3 className="text-[12.5px] font-bold text-[#141916] leading-snug line-clamp-2">
            {book.title}
          </h3>
          <p className="text-[10.5px] text-[#5B645E] font-medium mt-0.5 truncate">
            By {book.author}
          </p>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[14px] font-extrabold text-[#141916] tracking-tight">
            ₹{book.price}
          </span>
          {isPurchased ? (
            <PrimaryButton size="xs" onClick={() => onRead && onRead(book)}>
              Read Now
            </PrimaryButton>
          ) : (
            <PrimaryButton size="xs" onClick={() => onBuy && onBuy(book)}>
              Buy Now
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}
