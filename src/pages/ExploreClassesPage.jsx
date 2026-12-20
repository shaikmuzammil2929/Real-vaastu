import React, { useState, useId, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  ShoppingCart,
  MonitorPlay,
  CheckCircle2,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { CategoryIconGrid } from '../components/ui/CategoryIconGrid';
import { EXPLORE_CATEGORIES } from '../data/categoriesAndConsultants';
import { useLearner } from '../context/LearnerContext';

export function ExploreClassesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { courses, enrolledCourseIds, openCheckout } = useLearner();
  const [category, setCategory] = useState(() => searchParams.get('category') || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputId = useId();

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) setCategory(paramCat);
  }, [searchParams]);

  const handleSelectCategory = (cat) => {
    if (cat.filterKey === 'Books') {
      navigate('/books');
      return;
    }
    setCategory(cat.filterKey);
    if (cat.filterKey === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat.filterKey });
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchesCat =
      category === 'All' ||
      (course.category || '').toLowerCase() === category.toLowerCase() ||
      (course.title || '').toLowerCase().includes(category.toLowerCase()) ||
      (course.subtitle || '').toLowerCase().includes(category.toLowerCase());
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      course.title.toLowerCase().includes(q) ||
      (course.subtitle && course.subtitle.toLowerCase().includes(q)) ||
      (course.instructor?.name && course.instructor.name.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  return (
    <AppShell mobileHeaderVariant="brand" showMobileBell={false}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-0.5 pb-4 md:py-7 space-y-3.5 md:space-y-5">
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

        {/* ================= SEARCH BAR + CATEGORY CARD GRID ================= */}
        <section aria-label="Search and filter classes" className="space-y-3 relative z-10">
          <search>
            <form onSubmit={(e) => e.preventDefault()} className="relative">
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
            </form>
          </search>

          {/* Rounded Category Icon Grid (4-col mobile, 6-col desktop) */}
          <CategoryIconGrid
            items={EXPLORE_CATEGORIES}
            activeKey={category}
            onSelect={handleSelectCategory}
            columnsClass="grid-cols-4 sm:grid-cols-6"
          />
        </section>

        {/* ================= CLASSES LIST ================= */}
        <section aria-label="Available courses" className="relative z-10">
          {filteredCourses.length === 0 ? (
            <div className="bg-white rounded-[22px] border border-[#EAE2D3] p-8 text-center space-y-2.5 shadow-[0_4px_16px_rgba(15,35,20,0.05)]">
              <p className="text-sm font-bold text-[#141916]">
                No classes found in {category === 'Vasthu' ? 'Vaastu' : category} yet.
              </p>
              <button
                type="button"
                onClick={() => handleSelectCategory(EXPLORE_CATEGORIES[0])}
                className="text-xs font-bold text-[#115B2E] hover:underline cursor-pointer"
              >
                Show all classes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {filteredCourses.map((course) => (
                <article
                  key={course.id}
                  onClick={() => navigate(`/classes/${course.id}`)}
                  className="group bg-white p-3 sm:p-3.5 rounded-[22px] border border-[#EAE2D3] shadow-[0_4px_16px_rgba(15,35,20,0.06)] hover:border-[#115B2E]/40 hover:shadow-[0_8px_22px_rgba(15,35,20,0.09)] transition-all flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Link
                      to={`/classes/${course.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="w-[106px] h-[78px] sm:w-[118px] sm:h-[86px] rounded-[14px] overflow-hidden shrink-0 bg-[#FAF5E8] border border-[#E6DEC9]"
                    >
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

                    <div className="min-w-0 flex flex-col justify-between py-0.5 space-y-1">
                      <h2 className="text-[14.5px] sm:text-[15.5px] font-extrabold text-[#141916] leading-snug line-clamp-2 group-hover:text-[#115B2E] transition-colors">
                        {course.title}
                      </h2>

                      <div className="flex items-center gap-1.5 text-[11.5px] sm:text-xs font-medium text-[#4B5563]">
                        <MonitorPlay className="w-3.5 h-3.5 text-[#115B2E] shrink-0" />
                        <span className="truncate">
                          {course.sessions} • {course.type}
                        </span>
                      </div>

                      <div className="text-[17px] sm:text-[18px] font-extrabold text-[#115B2E] leading-none pt-0.5">
                        ₹{Number(course.price).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (enrolledCourseIds.includes(course.id)) {
                        navigate('/my-classes');
                      } else {
                        openCheckout({ ...course, itemType: 'course' }, () => navigate('/my-classes'));
                      }
                    }}
                    aria-label={enrolledCourseIds.includes(course.id) ? `Open ${course.title}` : `Buy ${course.title}`}
                    className="px-4 py-2 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 shadow-[0_3px_8px_rgba(17,91,46,0.28)] transition-colors cursor-pointer"
                  >
                    {enrolledCourseIds.includes(course.id) ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Joined</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Buy</span>
                      </>
                    )}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
