import React, { useState } from 'react';
import { Search, X, Sparkles, Home } from 'lucide-react';
import { AppHeader } from './ui/AppHeader';
import { CategoryChip } from './ui/CategoryChip';
import { CourseCard } from './ui/CourseCard';
import { COURSES } from '../../src/data/mockData';

/**
 * Screen 2: Explore Classes (Astrology & Vasthu)
 * Replicates the deep forest green header, category pills, and compact course rows.
 */
export function Screen2Explore({ onNavigate, onSelectCourse }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = COURSES.filter((course) => {
    const matchesCategory = activeFilter === 'All' || course.category === activeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      course.title.toLowerCase().includes(q) ||
      course.subtitle.toLowerCase().includes(q) ||
      course.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleSelect = (course) => {
    if (onSelectCourse) {
      onSelectCourse(course);
    }
    if (onNavigate) {
      onNavigate('detail', course);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FBF8F1] text-[#141916]">
      <AppHeader
        variant="green"
        title="Explore Classes"
        onBack={() => onNavigate && onNavigate('home')}
        showSearchButton
        onSearchClick={() => setShowSearch((prev) => !prev)}
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 space-y-3">
        {/* Optional Expandable Search Field */}
        {showSearch && (
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search classes by title or topic..."
              autoFocus
              className="w-full pl-3 pr-8 py-2 bg-white rounded-xl text-[11px] text-[#141916] placeholder-[#6B7280] border border-[#E4DDD0] focus:outline-none focus:border-[#0F5A2E] shadow-2xs"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#141916] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Search className="w-3.5 h-3.5 text-[#6B7280] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            )}
          </div>
        )}

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <CategoryChip
            label="All"
            active={activeFilter === 'All'}
            onClick={() => setActiveFilter('All')}
          />
          <CategoryChip
            label="Astrology"
            active={activeFilter === 'Astrology'}
            onClick={() => setActiveFilter('Astrology')}
            icon={
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center ${
                  activeFilter === 'Astrology' ? 'bg-white/20 text-white' : 'bg-[#EDE9FE] text-[#6D28D9]'
                }`}
              >
                <Sparkles className="w-2.5 h-2.5" />
              </span>
            }
          />
          <CategoryChip
            label="Vasthu"
            active={activeFilter === 'Vasthu'}
            onClick={() => setActiveFilter('Vasthu')}
            icon={
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center ${
                  activeFilter === 'Vasthu' ? 'bg-white/20 text-white' : 'bg-[#FEF3C7] text-[#B45309]'
                }`}
              >
                <Home className="w-2.5 h-2.5" />
              </span>
            }
          />
        </div>

        {/* Courses List */}
        <div className="space-y-2.5">
          {filtered.length > 0 ? (
            filtered.map((course) => (
              <CourseCard key={course.id} course={course} onSelect={handleSelect} />
            ))
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-[#EAE2D3] text-center space-y-1.5">
              <p className="text-xs font-bold text-[#141916]">No matching classes</p>
              <p className="text-[10.5px] text-[#5B645E]">
                Try clearing your search or switching category filters.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
