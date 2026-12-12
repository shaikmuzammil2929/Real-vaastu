import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Video,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ProgressBar } from '../components/ui/ProgressBar';
import { CategoryIconGrid } from '../components/ui/CategoryIconGrid';
import { EXPLORE_CATEGORIES } from '../data/categoriesAndConsultants';
import { useLearner } from '../context/LearnerContext';

export function HomePage() {
  const navigate = useNavigate();
  const {
    courses,
    books,
    enrolledCourseIds,
    courseProgress,
    purchasedBookIds,
    profile,
  } = useLearner();

  const enrolledCourses = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const liveCourse = enrolledCourses.find((c) => c.id === 'c2') || enrolledCourses[0];
  const purchasedBooks = books.filter((b) => purchasedBookIds.includes(b.id));
  const featuredBook = purchasedBooks[0];
  const recommendedCourses = courses.filter((c) => !enrolledCourseIds.includes(c.id));
  const recommendedList = [recommendedCourses[0] || courses[2]];

  const greetingName =
    !profile.name || profile.name.trim() === 'Rajesh Kumar'
      ? 'Learner'
      : profile.name.trim().split(/\s+/)[0];

  const liveCardTitle = liveCourse?.title;

  return (
    <AppShell mobileHeaderVariant="brand">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-1 pb-3 md:py-7 space-y-3.5 md:space-y-6">
        {/* ================= HERO GREETING + TEMPLE ILLUSTRATION ================= */}
        <section className="relative min-h-[96px] sm:min-h-[144px] flex items-center justify-between pt-1 pb-0.5 overflow-hidden">
          <div className="relative z-10 max-w-[64%] sm:max-w-md space-y-1">
            <h1 className="text-[23px] sm:text-[30px] md:text-[34px] font-extrabold text-[#141916] tracking-tight leading-[1.15]">
              Hello, {greetingName}{' '}
              <span role="img" aria-label="waving hand" className="inline-block">
                👋
              </span>
            </h1>
            <p className="text-[13px] sm:text-[15.5px] text-[#222925] font-medium leading-[1.4]">
              Continue your learning journey in{' '}
              <span className="whitespace-nowrap">Astrology &amp; Vasthu</span>
            </p>
          </div>

          {/* Blended Golden Temple Gopuram Artwork */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-2 sm:right-0 -top-2 -bottom-2 w-[170px] sm:w-[250px] md:w-[290px] flex items-center justify-end"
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

        {/* ================= TWO FULL-PILL ACTION BUTTONS ================= */}
        <section aria-label="Quick actions" className="grid grid-cols-2 gap-3 sm:gap-4 relative z-10">
          <Link
            to="/classes"
            className="rounded-full bg-gradient-to-b from-[#136E37] via-[#0F5D2E] to-[#0A4A23] text-white px-4 sm:px-6 py-3 sm:py-4 shadow-[0_6px_16px_rgba(11,81,39,0.28)] flex items-center justify-center gap-2.5 sm:gap-3 hover:brightness-105 active:scale-[0.985] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
          >
            <GraduationCap className="w-6 h-6 sm:w-8 sm:h-8 stroke-[1.7] shrink-0" />
            <span className="text-[14px] sm:text-[16px] font-bold leading-[1.18] text-left">
              Explore
              <br />
              Classes
            </span>
          </Link>

          <Link
            to="/books"
            className="rounded-full bg-gradient-to-b from-[#CC9429] via-[#BB801A] to-[#A4680E] text-white px-4 sm:px-6 py-3 sm:py-4 shadow-[0_6px_16px_rgba(164,104,14,0.28)] flex items-center justify-center gap-2.5 sm:gap-3 hover:brightness-105 active:scale-[0.985] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A4680E]"
          >
            <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 stroke-[1.7] shrink-0" />
            <span className="text-[14px] sm:text-[16px] font-bold leading-[1.18] text-left">
              Browse
              <br />
              Books
            </span>
          </Link>
        </section>

        {/* ================= BOOK A CONSULTATION BANNER ================= */}
        <section aria-label="Book a Consultation" className="relative z-10">
          <div className="rounded-3xl bg-gradient-to-r from-[#0B4F28] via-[#116936] to-[#0D562C] text-white p-3.5 sm:p-5 shadow-[0_8px_22px_rgba(11,81,39,0.22)] flex items-center justify-between gap-3 overflow-hidden">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=180&auto=format&fit=crop&q=80"
                alt="Consultant"
                className="w-16 h-20 sm:w-20 sm:h-24 rounded-2xl object-cover border-2 border-amber-300/40 shrink-0"
              />
              <div className="min-w-0 space-y-1">
                <h2 className="text-base sm:text-xl font-extrabold leading-tight">
                  <span className="text-white">Book a </span>
                  <span className="text-[#FDE047]">Consultation</span>
                </h2>
                <p className="text-[11px] sm:text-xs text-emerald-100 leading-snug line-clamp-2">
                  Get Personal Guidance on Astrology, Vaastu, Numerology &amp; More
                </p>
                <Link
                  to="/consultation"
                  className="inline-flex items-center gap-1.5 mt-1 px-3.5 py-1.5 rounded-full bg-white text-[#0E4B28] text-xs font-extrabold hover:bg-emerald-50 transition-colors shadow-xs"
                >
                  <span>Book Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-white/10 items-center justify-center shrink-0">
              <Calendar className="w-6 h-6 text-[#FDE047]" />
            </div>
          </div>
        </section>

        {/* ================= EXPLORE CATEGORIES ================= */}
        <section className="space-y-2.5 sm:space-y-3 relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#143622] tracking-tight">
              Explore Categories
            </h2>
            <Link
              to="/classes"
              className="text-[13px] sm:text-sm font-semibold text-[#115B2E] hover:underline inline-flex items-center gap-1 rounded-md"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4 stroke-[2.2]" />
            </Link>
          </div>

          <CategoryIconGrid
            items={EXPLORE_CATEGORIES.slice(1, 11)}
            activeKey=""
            columnsClass="grid-cols-5"
            onSelect={(cat) => {
              if (cat.filterKey === 'Books') {
                navigate('/books');
              } else {
                navigate(`/classes?category=${encodeURIComponent(cat.filterKey)}`);
              }
            }}
          />
        </section>

        {/* ================= MY LEARNING SECTION ================= */}
        <section className="space-y-2.5 sm:space-y-3 relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#143622] tracking-tight">
              My Learning
            </h2>
            <Link
              to="/my-classes"
              className="text-[13px] sm:text-sm font-semibold text-[#115B2E] hover:underline inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] rounded-md"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4 stroke-[2.2]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {/* Enrolled Live Class Card */}
            {liveCourse && (
              <div className="bg-white p-3 sm:p-3.5 rounded-[20px] border border-[#ECE4D3] shadow-[0_4px_16px_rgba(15,35,20,0.06)] flex items-center gap-3.5">
                <Link
                  to={`/classes/${liveCourse.id}`}
                  className="relative w-[100px] h-[100px] sm:w-[116px] sm:h-[116px] rounded-[14px] overflow-hidden shrink-0 border border-[#DFC996]/60 bg-[#FAF5E8]"
                >
                  <img
                    src="/assets/home-compass-square.jpg"
                    alt={liveCourse.title}
                    width={560}
                    height={560}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#E1221C] text-white text-[9.5px] font-extrabold tracking-wider inline-flex items-center gap-1 shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    LIVE
                  </span>
                </Link>

                <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                  <div>
                    <Link
                      to={`/classes/${liveCourse.id}`}
                      className="block group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] rounded-sm"
                    >
                      <h3 className="text-[15px] sm:text-[16.5px] font-extrabold text-[#141916] leading-[1.2] group-hover:text-[#115B2E] transition-colors">
                        {liveCardTitle}
                        <span className="block">Live Class</span>
                      </h3>
                    </Link>
                    <p className="text-[11.5px] text-[#5B645E] flex items-center gap-1.5 mt-1 whitespace-nowrap overflow-hidden text-ellipsis">
                      <Calendar className="w-3.5 h-3.5 text-[#5B645E] shrink-0" />
                      <span>
                        Next Class:{' '}
                        <span className="font-semibold text-[#166534]">Today, 7:00 PM</span>
                      </span>
                    </p>
                  </div>

                  <ProgressBar
                    variant="inline"
                    value={courseProgress[liveCourse.id] ?? 60}
                  />

                  <Link
                    to="/my-classes"
                    className="w-full py-1.5 sm:py-2 px-4 bg-[#115B2E] hover:bg-[#0C4622] text-white rounded-full text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
                  >
                    <Video className="w-4 h-4 fill-white" />
                    <span>Join Class</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Purchased Book Card */}
            {featuredBook && (
              <Link
                to={`/reader/${featuredBook.id}`}
                className="bg-white p-3 sm:p-3.5 rounded-[20px] border border-[#ECE4D3] shadow-[0_4px_16px_rgba(15,35,20,0.06)] flex items-center gap-3.5 hover:border-[#115B2E]/45 transition-colors group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
              >
                <div className="w-[82px] h-[92px] sm:w-[96px] sm:h-[108px] rounded-[12px] overflow-hidden shrink-0 border border-[#1E3A2A]/40 bg-[#0F4329] shadow-[0_2px_8px_rgba(0,0,0,0.14)]">
                  <img
                    src={featuredBook.cover}
                    alt={featuredBook.title}
                    width={896}
                    height={1200}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1 sm:space-y-1.5">
                  <h3 className="text-[15px] sm:text-[16.5px] font-extrabold text-[#141916] leading-snug group-hover:text-[#115B2E] transition-colors">
                    {featuredBook.title}
                  </h3>
                  <p className="text-[12px] text-[#5B645E] font-medium">
                    By {featuredBook.author} • {featuredBook.pages} Pages
                  </p>
                  <div className="pt-1 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-[#115B2E] text-white flex items-center justify-center shrink-0">
                      <BookOpen className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[12.5px] font-bold text-[#141916] group-hover:text-[#115B2E] transition-colors">
                      Purchased • Read Now
                    </span>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </section>

        {/* ================= RECOMMENDED NEXT SECTION ================= */}
        <section className="space-y-2.5 sm:space-y-3 relative z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#143622] tracking-tight">
              Recommended Next
            </h2>
            <Link
              to="/classes"
              className="text-[13px] sm:text-sm font-semibold text-[#115B2E] hover:underline inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] rounded-md"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4 stroke-[2.2]" />
            </Link>
          </div>

          <div
            className={`grid grid-cols-1 gap-3.5 ${
              recommendedList.length > 1 ? 'md:grid-cols-2' : ''
            }`}
          >
            {recommendedList.map((course) => (
              <Link
                key={course.id}
                to={`/classes/${course.id}`}
                className="bg-white p-2.5 sm:p-3 rounded-[20px] border border-[#ECE4D3] shadow-[0_4px_16px_rgba(15,35,20,0.06)] flex items-center justify-between gap-3.5 hover:border-[#115B2E]/45 transition-colors group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
              >
                <div className="w-[74px] h-[60px] sm:w-[88px] sm:h-[74px] rounded-[12px] overflow-hidden shrink-0 border border-[#EAE2D3] bg-[#0B1736]">
                  <img
                    src={course.image}
                    alt={course.title}
                    width={1200}
                    height={896}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-[14px] sm:text-[15.5px] font-extrabold text-[#141916] leading-[1.22] group-hover:text-[#115B2E] transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-[12px] text-[#5B645E] font-medium mt-0.5">
                    {course.sessions} • ₹{course.price.toLocaleString('en-IN')}
                  </p>
                </div>

                <span className="px-4 py-1.5 rounded-full bg-[#E5F0E8] group-hover:bg-[#D2E5D7] text-[#115B2E] text-[13px] font-bold shrink-0 transition-colors">
                  View
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
