import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Video,
  Calendar,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  MonitorPlay,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useLearner } from '../context/LearnerContext';

/* ── Completed-class static data ── */
const COMPLETED = [
  {
    id: 'comp-1',
    title: 'Vedic Panchanga & Muhurta Basics',
    sessions: '6 Sessions',
    completedDate: 'Completed 12 Nov 2026',
    image: '/assets/generated/course-astrology-fundamentals.jpg',
  },
  {
    id: 'comp-2',
    title: 'Residential Vasthu Orientation',
    sessions: '8 Sessions',
    completedDate: 'Completed 28 Oct 2026',
    image: '/assets/generated/course-vasthu-foundation.jpg',
  },
  {
    id: 'comp-3',
    title: 'Nakshatra Foundations Workshop',
    sessions: '4 Sessions',
    completedDate: 'Completed 10 Oct 2026',
    image: '/assets/generated/course-astrology-advanced.jpg',
  },
];

/* ── Enrolled course card ── */
function LiveCourseCard({ course, progress, isLive }) {
  const navigate = useNavigate();
  const nextSession =
    course.id === 'c2'
      ? 'Session 4: Directions & Energy Flow'
      : course.id === 'c1'
      ? 'Session 2: Planets & Their Influence'
      : course.syllabus?.[0]?.topic ?? course.subtitle ?? '';
  const time =
    course.id === 'c2'
      ? 'Today, 7:00 PM – 8:30 PM'
      : course.id === 'c1'
      ? 'Thu, 04 Dec | 7:00 PM – 8:30 PM'
      : course.schedule ?? '';

  return (
    <article className="bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm overflow-hidden">
      {/* Thumbnail */}
      <div className="relative h-36 bg-[#FAF5E8]">
        <img
          src={course.bannerImage || course.image}
          alt={course.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {isLive && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[#D92D20] text-white text-[10px] font-extrabold tracking-wider inline-flex items-center gap-1 shadow">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            LIVE
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="text-[15px] font-bold text-[#141916] leading-snug">{course.title}</h3>
          <p className="text-xs text-[#5B645E] mt-0.5 flex items-center gap-1">
            <MonitorPlay className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            {nextSession}
          </p>
          <p className="text-xs text-[#5B645E] mt-0.5 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            {time}
          </p>
        </div>

        {/* Progress */}
        <div>
          <div className="flex justify-between text-[11px] text-[#5B645E] mb-1">
            <span>Progress</span>
            <span className="font-semibold text-[#115B2E]">{progress}%</span>
          </div>
          <div className="h-2 bg-[#E8E0D0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#115B2E] rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Join button */}
        <button
          type="button"
          onClick={() => navigate(`/classes/${course.id}`)}
          className="
            w-full py-2.5 rounded-full bg-[#115B2E] text-white text-sm font-semibold
            inline-flex items-center justify-center gap-2
            hover:bg-[#0F4D28] active:scale-95 transition-all
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
          "
        >
          <Video className="w-4 h-4" aria-hidden="true" />
          {isLive ? 'Join Class' : 'View Class'}
        </button>
      </div>
    </article>
  );
}

/* ── Completed course card ── */
function CompletedCard({ item }) {
  return (
    <article className="bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm flex items-center gap-4 p-4">
      <img
        src={item.image}
        alt={item.title}
        width={72}
        height={72}
        loading="lazy"
        className="w-[72px] h-[72px] object-cover rounded-xl flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <h3 className="text-[14px] font-bold text-[#141916] leading-snug">{item.title}</h3>
        <p className="text-xs text-[#5B645E] mt-0.5">{item.sessions}</p>
        <p className="text-xs text-[#5B645E] mt-0.5 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#115B2E] flex-shrink-0" aria-hidden="true" />
          {item.completedDate}
        </p>
      </div>
      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#E8F3EC] flex items-center justify-center">
        <CheckCircle2 className="w-5 h-5 text-[#115B2E]" aria-hidden="true" />
      </div>
    </article>
  );
}

/* ── Page ── */
export function MyClassesPage() {
  const { courses, enrolledCourseIds, courseProgress, books, purchasedBookIds } = useLearner();
  const [activeTab, setActiveTab] = useState('live');

  const enrolledCourses = [
    ...courses.filter((c) => c.id === 'c2' && enrolledCourseIds.includes('c2')),
    ...courses.filter((c) => c.id !== 'c2' && enrolledCourseIds.includes(c.id)),
  ];

  const purchasedBooks = books.filter((b) => purchasedBookIds.includes(b.id));

  return (
    <AppShell mobileHeaderVariant="brand" showMobileBell={false}>
      {/* ── Hero ── */}
      <section className="relative px-5 pt-5 pb-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 pointer-events-none select-none" aria-hidden="true">
          <img
            src="/assets/home-temple-gopuram.png"
            alt=""
            width={176}
            height={176}
            fetchPriority="high"
            className="w-full h-full object-contain object-top-right"
          />
        </div>
        <div className="relative z-10 max-w-[62%]">
          <h1 className="text-[26px] font-extrabold text-[#115B2E] leading-tight">My Learning</h1>
          <p className="text-sm text-[#3D4A40] mt-1 leading-snug">
            Your enrolled classes and purchased books
          </p>
        </div>
        <div className="h-5" />
      </section>

      {/* ── Tab pills ── */}
      <div className="px-5 pb-3">
        <div
          role="group"
          aria-label="Learning tabs"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 pb-1"
        >
          {[
            { key: 'live', label: `Live Classes (${enrolledCourses.length})` },
            { key: 'completed', label: `Completed (${COMPLETED.length})` },
            { key: 'books', label: `My Books (${purchasedBooks.length})` },
          ].map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`
                  px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap
                  flex-shrink-0 transition-all
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
                  ${isActive
                    ? 'bg-[#115B2E] text-white shadow'
                    : 'bg-white text-[#374151] border border-[#E8E0D0] shadow-sm hover:border-[#115B2E]'}
                `}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Content ── */}
      <section className="px-4 pb-28 space-y-3">
        {activeTab === 'live' && (
          enrolledCourses.length > 0 ? (
            enrolledCourses.map((course, idx) => (
              <LiveCourseCard
                key={course.id}
                course={course}
                progress={courseProgress[course.id] ?? 25}
                isLive={course.id === 'c2' || idx === 0}
              />
            ))
          ) : (
            <EmptyState
              icon={<Video className="w-8 h-8 text-[#115B2E]" />}
              title="No live classes yet"
              sub="Explore our classes and enroll to get started."
              to="/classes"
              cta="Explore Classes"
            />
          )
        )}

        {activeTab === 'completed' && (
          COMPLETED.length > 0 ? (
            COMPLETED.map((item) => <CompletedCard key={item.id} item={item} />)
          ) : (
            <EmptyState
              icon={<CheckCircle2 className="w-8 h-8 text-[#115B2E]" />}
              title="No completed classes yet"
              sub="Keep learning — your completed courses will appear here."
            />
          )
        )}

        {activeTab === 'books' && (
          purchasedBooks.length > 0 ? (
            purchasedBooks.map((book) => (
              <Link
                key={book.id}
                to={`/reader/${book.id}`}
                className="
                  bg-white rounded-[20px] border border-[#EAE2D3] shadow-sm
                  flex items-center gap-4 p-4
                  hover:border-[#115B2E]/40 transition-colors
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
                "
              >
                <img
                  src={book.cover}
                  alt={book.title}
                  width={72}
                  height={90}
                  loading="lazy"
                  className="w-[72px] h-[90px] object-cover rounded-xl flex-shrink-0 shadow"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-[14px] font-bold text-[#141916] leading-snug">{book.title}</h3>
                  <p className="text-xs text-[#5B645E] mt-0.5">By {book.author}</p>
                  <p className="text-xs text-[#5B645E] mt-0.5">{book.pages} pages</p>
                  <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-[#115B2E]">
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    Read Now
                  </span>
                </div>
                <ArrowRight className="w-5 h-5 text-[#115B2E] flex-shrink-0" aria-hidden="true" />
              </Link>
            ))
          ) : (
            <EmptyState
              icon={<BookOpen className="w-8 h-8 text-[#115B2E]" />}
              title="No books purchased yet"
              sub="Browse our book store to find your next read."
              to="/books"
              cta="Browse Books"
            />
          )
        )}
      </section>
    </AppShell>
  );
}

/* ── Empty-state helper ── */
function EmptyState({ icon, title, sub, to, cta }) {
  const navigate = useNavigate();
  return (
    <div className="bg-white rounded-[20px] border border-[#EAE2D3] p-10 flex flex-col items-center text-center space-y-3">
      <div className="w-14 h-14 rounded-full bg-[#E8F3EC] flex items-center justify-center">
        {icon}
      </div>
      <p className="text-sm font-bold text-[#141916]">{title}</p>
      <p className="text-xs text-[#5B645E]">{sub}</p>
      {to && cta && (
        <button
          type="button"
          onClick={() => navigate(to)}
          className="
            px-6 py-2.5 rounded-full bg-[#115B2E] text-white text-sm font-semibold
            hover:bg-[#0F4D28] transition-colors
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]
          "
        >
          {cta}
        </button>
      )}
    </div>
  );
}
