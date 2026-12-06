import React, { useState } from 'react';
import { Search, X, Sparkles, Home } from 'lucide-react';
import { AppHeader } from './ui/AppHeader';
import { CategoryChip } from './ui/CategoryChip';
import { BookCard } from './ui/BookCard';
import { BOOKS } from '../../src/data/mockData';

/**
 * Screen 5: Book Store – Astrology & Vasthu Books
 * Matches the deep green header, right-icon search input, category pills,
 * and compact product cards with crisp book covers and green Buy/Read pill CTAs.
 */
export function Screen5BookStore({
  onNavigate,
  onSelectBook,
  purchasedBookIds = ['b1'],
  onBuyBook,
  onNotificationClick,
}) {
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBooks = BOOKS.filter((book) => {
    const matchesCategory = filter === 'All' || book.category === filter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleRead = (book) => {
    onSelectBook && onSelectBook(book);
    onNavigate && onNavigate('reader', book);
  };

  const handleBuy = (book) => {
    if (onBuyBook) {
      onBuyBook(book);
    } else {
      handleRead(book);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FBF8F1] text-[#141916]">
      <AppHeader
        variant="green"
        title="Book Store"
        onBack={() => onNavigate && onNavigate('home')}
        showBellButton
        onNotificationClick={onNotificationClick}
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 space-y-3">
        {/* Search Input (icon on right, matching reference) */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search books by title or author..."
            className="w-full pl-3.5 pr-9 py-2 bg-white rounded-xl text-[11px] border border-[#E4DDD0] text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0F5A2E] shadow-2xs"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#141916] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Search className="w-3.5 h-3.5 text-[#374151] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <CategoryChip
            label="All"
            active={filter === 'All'}
            onClick={() => setFilter('All')}
          />
          <CategoryChip
            label="Astrology"
            active={filter === 'Astrology'}
            onClick={() => setFilter('Astrology')}
            icon={
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center ${
                  filter === 'Astrology' ? 'bg-white/20 text-white' : 'bg-[#EDE9FE] text-[#6D28D9]'
                }`}
              >
                <Sparkles className="w-2.5 h-2.5" />
              </span>
            }
          />
          <CategoryChip
            label="Vasthu"
            active={filter === 'Vasthu'}
            onClick={() => setFilter('Vasthu')}
            icon={
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center ${
                  filter === 'Vasthu' ? 'bg-white/20 text-white' : 'bg-[#FEF3C7] text-[#B45309]'
                }`}
              >
                <Home className="w-2.5 h-2.5" />
              </span>
            }
          />
        </div>

        {/* Books Catalog */}
        <div className="space-y-2.5">
          {filteredBooks.length > 0 ? (
            filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isPurchased={purchasedBookIds.includes(book.id)}
                onRead={handleRead}
                onBuy={handleBuy}
              />
            ))
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-[#EAE2D3] text-center space-y-1">
              <p className="text-xs font-bold text-[#141916]">No books found</p>
              <p className="text-[10.5px] text-[#5B645E]">
                Try a different title, author, or category.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
