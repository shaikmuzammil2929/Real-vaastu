import React from 'react';
import { GraduationCap, BookOpen, BookOpenCheck, Video } from 'lucide-react';
import { AppHeader } from './ui/AppHeader';
import { PrimaryButton } from './ui/PrimaryButton';
import { ProgressBar } from './ui/ProgressBar';
import { BookCoverArtwork } from './ui/BookCard';
import { BOOKS, COURSES } from '../../src/data/mockData';

/**
 * Screen 1: Home / Learner Dashboard
 * Matches the reference top brand header, temple greeting banner,
 * purple/gold horizontal action tiles, and compact My Learning cards.
 */
export function Screen1Home({
  onNavigate,
  onSelectCourse,
  onSelectBook,
  purchasedBookIds = ['b1'],
  enrolledCourseIds = ['c2', 'c1'],
  onMenuClick,
  onNotificationClick,
}) {
  const activeCourse =
    COURSES.find((c) => c.id === 'c2' && enrolledCourseIds.includes('c2')) ||
    COURSES.find((c) => enrolledCourseIds.includes(c.id)) ||
    COURSES[1];

  const featuredBook =
    BOOKS.find((b) => purchasedBookIds.includes(b.id)) || BOOKS[0];

  return (
    <div className="flex flex-col h-full bg-[#FBF8F1] text-[#141916]">
      <AppHeader
        variant="brand"
        onMenuClick={onMenuClick}
        onNotificationClick={onNotificationClick}
        onProfileClick={() => onNavigate && onNavigate('profile')}
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pb-3 pt-2.5 space-y-3">
        {/* Greeting + Blended Temple Gopuram Illustration */}
        <div className="relative rounded-2xl overflow-hidden py-1 min-h-[68px] flex items-center justify-between">
          <div className="relative z-10 max-w-[205px] space-y-0.5">
            <h2 className="text-[16.5px] font-extrabold text-[#141916] tracking-tight leading-tight">
              Hello, Learner 👋
            </h2>
            <p className="text-[10.5px] text-[#4B5563] font-medium leading-[1.35]">
              Continue your learning journey in{' '}
              <span className="whitespace-nowrap">Astrology &amp; Vasthu</span>
            </p>
          </div>

          <div className="absolute right-0 top-0 bottom-0 w-28 pointer-events-none select-none flex items-center justify-end">
            <img
              src="/assets/clean/temple_gopuram.png"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain object-right opacity-95"
            />
          </div>
        </div>

        {/* Two Hero Horizontal Action Tiles (Purple & Antique Gold) */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('classes')}
            className="px-3 py-2.5 rounded-2xl bg-gradient-to-r from-[#4A1C7C] to-[#6329A2] text-white flex items-center gap-2.5 shadow-[0_4px_12px_rgba(74,28,124,0.2)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <GraduationCap className="w-[18px] h-[18px] text-white stroke-[2]" />
            </div>
            <div className="text-left leading-[1.18]">
              <span className="block text-[11.5px] font-bold">Explore</span>
              <span className="block text-[11.5px] font-bold">Classes</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate && onNavigate('books')}
            className="px-3 py-2.5 rounded-2xl bg-gradient-to-r from-[#986814] to-[#B68222] text-white flex items-center gap-2.5 shadow-[0_4px_12px_rgba(152,104,20,0.2)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <BookOpen className="w-[18px] h-[18px] text-white stroke-[2]" />
            </div>
            <div className="text-left leading-[1.18]">
              <span className="block text-[11.5px] font-bold">Browse</span>
              <span className="block text-[11.5px] font-bold">Books</span>
            </div>
          </button>
        </div>

        {/* My Learning Section */}
        <section className="space-y-2.5 pt-0.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[13.5px] font-bold text-[#141916] tracking-tight">
              My Learning
            </h3>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('mylearning')}
              className="text-[10.5px] font-semibold text-[#0F5A2E] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          {/* Card 1: Enrolled Live Class */}
          {activeCourse && (
            <div className="bg-white p-2.5 rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] flex items-center gap-3">
              <div
                onClick={() => {
                  onSelectCourse && onSelectCourse(activeCourse);
                  onNavigate && onNavigate('detail');
                }}
                className="relative w-[76px] h-[76px] rounded-xl overflow-hidden shrink-0 border border-[#DFC996] bg-[#F5EAD2] cursor-pointer"
              >
                <img
                  src="/assets/clean/compass_square.png"
                  alt={activeCourse.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#D92D20] text-white text-[7.5px] font-extrabold tracking-wider inline-flex items-center gap-1 shadow-xs">
                  <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
                  LIVE
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-[12.5px] font-bold text-[#141916] leading-[1.2] truncate">
                  {activeCourse.id === 'c2' ? 'Vasthu Foundation' : activeCourse.title}
                </h4>
                <p className="text-[11.5px] font-bold text-[#141916] leading-[1.2]">
                  Live Class
                </p>
                <p className="text-[9.5px] text-[#5B645E] font-medium mt-0.5 truncate">
                  Next Class: Today, 7:00 PM
                </p>
                <ProgressBar value={40} className="mt-1.5" />
                <PrimaryButton
                  fullWidth
                  size="xs"
                  className="mt-1.5 py-1.5 text-[10.5px]"
                  onClick={() => onNavigate && onNavigate('mylearning')}
                >
                  <Video className="w-3 h-3" />
                  <span>Join Class</span>
                </PrimaryButton>
              </div>
            </div>
          )}

          {/* Card 2: Purchased Book */}
          {featuredBook && (
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                onSelectBook && onSelectBook(featuredBook);
                onNavigate && onNavigate('reader');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectBook && onSelectBook(featuredBook);
                  onNavigate && onNavigate('reader');
                }
              }}
              className="bg-white p-2.5 rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] flex items-center gap-3 cursor-pointer hover:border-[#0F5A2E]/45 transition-colors"
            >
              <BookCoverArtwork book={featuredBook} size="sm" />

              <div className="flex-1 min-w-0">
                <h4 className="text-[12.5px] font-bold text-[#141916] leading-snug line-clamp-2">
                  {featuredBook.title}
                </h4>
                <p className="text-[9.5px] text-[#5B645E] font-medium mt-0.5">
                  By {featuredBook.author} • {featuredBook.pages} Pages
                </p>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#1F2937] mt-1.5">
                  <span className="w-4 h-4 rounded bg-[#0F5A2E] text-white flex items-center justify-center shrink-0">
                    <BookOpenCheck className="w-2.5 h-2.5" />
                  </span>
                  <span>Purchased • Read Now</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Recommended Learning Strip (compact below fold) */}
        <section className="space-y-2 pt-0.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[12px] font-bold text-[#141916]">Recommended Next</h3>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('classes')}
              className="text-[10px] font-semibold text-[#0F5A2E] hover:underline cursor-pointer"
            >
              Explore
            </button>
          </div>
          <div
            onClick={() => {
              onSelectCourse && onSelectCourse(COURSES[2]);
              onNavigate && onNavigate('detail');
            }}
            className="bg-white px-2.5 py-2 rounded-xl border border-[#EAE2D3] flex items-center justify-between gap-2.5 cursor-pointer hover:border-[#0F5A2E]/40 transition-colors"
          >
            <img
              src="/assets/clean/course_cosmic.png"
              alt={COURSES[2].title}
              className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#EAE2D3]"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[10.5px] font-bold text-[#141916] leading-snug">
                {COURSES[2].title}
              </p>
              <p className="text-[9.5px] text-[#5B645E]">
                {COURSES[2].sessions} • ₹{COURSES[2].price.toLocaleString('en-IN')}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#E8F3EC] text-[#0E4B28] text-[9.5px] font-bold shrink-0">
              View
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
