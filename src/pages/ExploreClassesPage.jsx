import React, { useState, useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  MonitorPlay,
  BookOpen,
  Landmark,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useLearner } from '../context/LearnerContext';

export function ExploreClassesPage() {
  const navigate = useNavigate();
  const { courses } = useLearner();
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputId = useId();

  const filteredCourses = courses.filter((course) => {
    const matchesCat = category === 'All' || course.category === category;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      course.title.toLowerCase().includes(q) ||
      course.subtitle.toLowerCase().includes(q) ||
      course.instructor?.name.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <AppShell mobileHeaderVariant="brand" showMobileBell={false}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-0.5 pb-3 md:py-7 space-y-2.5 md:space-y-5">
        {/* ================= HERO HEADER + TEMPLE ILLUSTRATION ================= */}
        <section className="relative min-h-[78px] sm:min-h-[124px] flex items-center justify-between pt-0.5 pb-0.5 overflow-hidden">
          <div className="relative z-10 max-w-[64%] sm:max-w-md space-y-0.5 sm:space-y-1">
            <h1 className="text-[23px] sm:text-[30px] md:text-[34px] font-extrabold text-[#143622] tracking-tight leading-[1.15]">
              Explore Classes
            </h1>
            <p className="text-[12.5px] sm:text-[15px] text-[#222925] font-medium leading-[1.35]">
              Learn from experts and
              <br />
              transform your life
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

        {/* ================= SEARCH BAR + CATEGORY PILLS ================= */}
        <section aria-label="Search and filter classes" className="space-y-2.5 relative z-10">
          <search>
            <form onSubmit={handleSearchSubmit} className="relative">
              <label htmlFor={searchInputId} className="sr-only">
                Search classes
              </label>
              <Search
                aria-hidden="true"
                className="w-[18px] h-[18px] text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id={searchInputId}
                name="q"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search classes..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                className="w-full pl-10 pr-10 py-2 sm:py-2.5 bg-white rounded-full text-sm text-[#141916] placeholder-[#6B7280] border border-[#E5DEC9] shadow-[0_2px_10px_rgba(15,35,20,0.04)] focus:outline-none focus:border-[#115B2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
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
            </form>
          </search>

          {/* Horizontal Category Filter Pills */}
          <div className="flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <FilterPill
              label="All"
              active={category === 'All'}
              onClick={() => setCategory('All')}
            />
            <FilterPill
              label="Astrology"
              active={category === 'Astrology'}
              onClick={() => setCategory('Astrology')}
              icon={<AstrologyWheelIcon active={category === 'Astrology'} />}
            />
            <FilterPill
              label="Vaastu"
              active={category === 'Vasthu'}
              onClick={() => setCategory('Vasthu')}
              icon={
                <Landmark
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                    category === 'Vasthu' ? 'text-white' : 'text-[#D99B26]'
                  }`}
                />
              }
            />
            <button
              type="button"
              onClick={() => navigate('/books')}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-[12.5px] font-semibold leading-none bg-white text-[#141916] border border-[#E5DEC9] hover:border-[#115B2E]/50 shadow-[0_1px_3px_rgba(15,35,20,0.04)] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
            >
              <BookOpen aria-hidden="true" className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#141916] shrink-0" />
              <span>Books</span>
            </button>
          </div>
        </section>

        {/* ================= COURSES LIST ================= */}
        {filteredCourses.length > 0 ? (
          <section aria-label="Available classes" className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4 relative z-10">
            {filteredCourses.map((course, idx) => (
              <Link
                key={course.id}
                to={`/classes/${course.id}`}
                className="group bg-white p-2.5 sm:p-3 rounded-[18px] sm:rounded-[20px] border border-[#ECE4D3] shadow-[0_4px_16px_rgba(15,35,20,0.06)] hover:border-[#115B2E]/45 transition-all flex items-center gap-3 sm:gap-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
              >
                <div className="w-[106px] h-[78px] sm:w-[132px] sm:h-[100px] rounded-[12px] sm:rounded-[14px] overflow-hidden shrink-0 border border-[#EAE2D3] bg-[#F5EFE2]">
                  <img
                    src={course.image}
                    alt={course.title}
                    width={1200}
                    height={896}
                    loading={idx > 1 ? 'lazy' : undefined}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
                  <div>
                    <h2 className="text-[14px] sm:text-[16px] font-extrabold text-[#141916] leading-[1.2] group-hover:text-[#115B2E] transition-colors">
                      {course.title}
                    </h2>
                    <p className="text-[11px] sm:text-[12px] text-[#5B645E] font-medium mt-0.5 sm:mt-1 flex items-center gap-1.5">
                      <MonitorPlay aria-hidden="true" className="w-3.5 h-3.5 text-[#5B645E] shrink-0" />
                      <span>
                        {course.sessions} • {course.type}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[16px] sm:text-[18px] font-extrabold text-[#143622] tracking-tight">
                      ₹{course.price.toLocaleString('en-IN')}
                    </span>
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#115B2E] group-hover:bg-[#0B4623] text-white flex items-center justify-center shadow-xs transition-colors shrink-0">
                      <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.4]" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </section>
        ) : (
          <div className="bg-white p-10 rounded-[20px] border border-[#ECE4D3] text-center space-y-2 relative z-10">
            <p className="text-sm font-bold text-[#141916]">No matching classes found</p>
            <p className="text-xs text-[#5B645E]">
              Try adjusting your search keywords or switching the category filter.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function FilterPill({ label, icon, active = false, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[12px] sm:text-[12.5px] font-semibold leading-none transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] ${
        active
          ? 'bg-[#115B2E] text-white shadow-xs font-bold'
          : 'bg-white text-[#141916] border border-[#E5DEC9] hover:border-[#115B2E]/50 shadow-[0_1px_3px_rgba(15,35,20,0.04)]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function AstrologyWheelIcon({ active }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#5B21B6]'}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="4.9" y1="4.9" x2="19.1" y2="19.1" />
      <line x1="19.1" y1="4.9" x2="4.9" y2="19.1" />
    </svg>
  );
}
