import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Video,
  Calendar,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Clock,
  Play,
  ListChecks,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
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

/* ── Enrolled course card matching reference ── */
function EnrolledCourseCard({ course, progress }) {
  const navigate = useNavigate();
  const startsText = course.schedule
    ? course.schedule.split('|')[0].trim()
    : 'Starts on: 15 Jan 2027';

  return (
    <article className="bg-white rounded-[20px] border border-[#D4E8DA] shadow-xs p-3.5 sm:p-4 space-y-3">
      <div className="flex items-start gap-3.5">
        <img
          src={course.image || course.bannerImage}
          alt={course.title}
          loading="lazy"
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-[#EAE2D3] shrink-0"
        />

        <div className="flex-1 min-w-0 space-y-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F3EC] text-[#115B2E] text-[11px] font-bold">
            <CheckCircle2 className="w-3 h-3" />
            <span>Enrolled</span>
          </span>

          <h3 className="text-[15px] sm:text-base font-extrabold text-[#141916] leading-snug">
            {course.title}
          </h3>

          <p className="text-xs text-[#5B645E] font-medium">
            By {course.instructor?.name || 'Dr. S. Raman'}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-[#374151] font-semibold">
            <span className="inline-flex items-center gap-1">
              <ListChecks className="w-3.5 h-3.5 text-[#115B2E]" />
              {course.sessions || '8 Sessions'}
            </span>
            <span className="text-slate-300">|</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#115B2E]" />
              12 Hours
            </span>
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <span className="text-[11px] font-semibold text-[#5B645E] shrink-0">Progress</span>
            <div className="flex-1 h-2 bg-[#E8E0D0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#115B2E] rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-[#115B2E] shrink-0">
              {progress}% Completed
            </span>
          </div>
        </div>
      </div>

      {/* Bottom row: Start date pill + View Classes CTA */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#EFF7F0] border border-[#DCE8DD] text-[11.5px] font-bold text-[#115B2E] inline-flex items-center gap-1.5 truncate">
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{startsText}</span>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/my-classes/${course.id}`)}
          className="px-4 py-2 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-white" />
          <span>View Classes</span>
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

function EmptyState({ icon, title, sub, to, cta }) {
  return (
    <div className="bg-white rounded-[20px] border border-[#EAE2D3] p-8 text-center space-y-2.5 shadow-2xs">
      <div className="w-14 h-14 rounded-full bg-[#E8F3EC] flex items-center justify-center mx-auto">
        {icon}
      </div>
      <h3 className="text-sm font-extrabold text-[#141916]">{title}</h3>
      <p className="text-xs text-[#5B645E] max-w-xs mx-auto">{sub}</p>
      {to && cta && (
        <Link
          to={to}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#115B2E] text-white text-xs font-bold mt-1"
        >
          <span>{cta}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

/* ── Page ── */
export function MyClassesPage() {
  const { courses, enrolledCourseIds, courseProgress, books, purchasedBookIds } = useLearner();
  const [activeTab, setActiveTab] = useState('classes');

  const enrolledCourses = [
    ...courses.filter((c) => c.id === 'c2' && enrolledCourseIds.includes('c2')),
    ...courses.filter((c) => c.id !== 'c2' && enrolledCourseIds.includes(c.id)),
  ];

  const purchasedBooks = books.filter((b) => purchasedBookIds.includes(b.id));

  return (
    <AppShell mobileHeaderVariant="brand" showMobileBell={false}>
      {/* ── Hero ── */}
      <section className="max-w-5xl mx-auto relative px-4 sm:px-6 pt-3 pb-2 overflow-hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="relative z-10 max-w-[66%] space-y-1">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-[#115B2E] shrink-0" />
              <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#115B2E] leading-tight">
                My Learning
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#3D4A40] leading-snug">
              Track your enrolled classes, progress and access class sessions or books.
            </p>
          </div>
          <div className="w-24 h-24 sm:w-32 sm:h-32 pointer-events-none select-none shrink-0" aria-hidden="true">
            <img
              src="/assets/home-temple-gopuram.png"
              alt=""
              className="w-full h-full object-contain object-right"
            />
          </div>
        </div>
      </section>

      {/* ── Fixed Unmovable 3-Column Tab Bar ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-3">
        <div
          role="group"
          aria-label="Learning tabs"
          className="grid grid-cols-3 gap-2"
        >
          {[
            { key: 'classes', label: `My Classes (${enrolledCourses.length})`, icon: BookOpen },
            { key: 'books', label: `My Books (${purchasedBooks.length})`, icon: BookOpen },
            { key: 'completed', label: `Completed (${COMPLETED.length})`, icon: CheckCircle2 },
          ].map((tab) => {
            const isActive = activeTab === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`py-2 px-2 rounded-full text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer truncate ${
                  isActive
                    ? 'bg-[#115B2E] text-white shadow-xs'
                    : 'bg-white text-[#374151] border border-[#E8E0D0] hover:border-[#115B2E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Content ── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-28 space-y-3">
        {activeTab === 'classes' && (
          enrolledCourses.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {enrolledCourses.map((course) => (
                <EnrolledCourseCard
                  key={course.id}
                  course={course}
                  progress={courseProgress[course.id] ?? 60}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Video className="w-8 h-8 text-[#115B2E]" />}
              title="No enrolled classes yet"
              sub="Explore our classes and enroll to get started."
              to="/classes"
              cta="Explore Classes"
            />
          )
        )}

        {activeTab === 'books' && (
          purchasedBooks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {purchasedBooks.map((book) => (
                <Link
                  key={book.id}
                  to={`/reader/${book.id}`}
                  className="bg-white rounded-[20px] border border-[#D4E8DA] shadow-xs flex items-center gap-4 p-4 hover:border-[#115B2E] transition-all"
                >
                  <img
                    src={book.cover}
                    alt={book.title}
                    loading="lazy"
                    className="w-16 h-22 object-cover rounded-xl border border-[#EAE2D3] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F3EC] text-[#115B2E] text-[10px] font-bold mb-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Owned
                    </span>
                    <h3 className="text-[14px] font-extrabold text-[#141916] leading-snug">
                      {book.title}
                    </h3>
                    <p className="text-xs text-[#5B645E] mt-0.5">By {book.author}</p>
                    <p className="text-xs text-[#5B645E]">{book.pages || 128} pages</p>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#115B2E]">
                      <BookOpen className="w-3.5 h-3.5" /> Read Now
                    </span>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#115B2E] shrink-0" />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<BookOpen className="w-8 h-8 text-[#115B2E]" />}
              title="No enrolled books yet"
              sub="Explore our digital books library and unlock instant reading."
              to="/books"
              cta="Explore Books"
            />
          )
        )}

        {activeTab === 'completed' && (
          COMPLETED.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {COMPLETED.map((item) => <CompletedCard key={item.id} item={item} />)}
            </div>
          ) : (
            <EmptyState
              icon={<CheckCircle2 className="w-8 h-8 text-[#115B2E]" />}
              title="No completed classes yet"
              sub="Keep learning — your completed courses will appear here."
            />
          )
        )}
      </section>
    </AppShell>
  );
}
