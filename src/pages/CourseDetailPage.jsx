import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Video,
  Calendar,
  Award,
  CheckCircle2,
  ArrowLeft,
  Clock,
  BarChart3,
  BookOpen,
  ChevronRight,
  ShoppingCart,
  Zap,
  Check,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { CourseCard } from '../components/ui/CourseCard';
import { useLearner } from '../context/LearnerContext';

export function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    courses,
    enrolledCourseIds,
    openCheckout,
    addToCart,
    isInCart,
  } = useLearner();

  const course = courses.find((c) => c.id === courseId) || courses[0];
  if (!course) return null;

  const isEnrolled = enrolledCourseIds.includes(course.id);
  const inCart = isInCart(course.id, 'course');
  const relatedCourses = courses.filter((c) => c.id !== course.id);

  const mrp = Math.round(Number(course.price) * 1.5);
  const discountPct = Math.max(10, Math.round(((mrp - Number(course.price)) / mrp) * 100));
  const syllabusList = Array.isArray(course.syllabus) ? course.syllabus : [];

  const handleEnroll = () => {
    if (isEnrolled) {
      navigate('/my-classes');
      return;
    }
    navigate('/checkout', {
      state: {
        item: {
          id: course.id,
          itemType: 'course',
          title: course.title,
          price: Number(course.price || 0),
          image: course.image,
          subtitle: `${course.sessions} • ${course.type || 'Live Classes'}`,
        },
      },
    });
  };

  const handleAddToCart = () => {
    if (!inCart && !isEnrolled) {
      addToCart(course, 'course');
    }
  };

  return (
    <AppShell title="Course Details" backTo="/classes" hideBottomNav mobileHeaderTone="light">
      <div className="max-w-6xl mx-auto px-0 sm:px-6 md:py-7 pb-28 lg:pb-10 space-y-5">
        {/* Desktop Back Link */}
        <div className="hidden md:flex items-center justify-between">
          <Link
            to="/classes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4B28] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Explore Classes</span>
          </Link>
          <span className="px-3 py-1 rounded-full bg-[#E8F3EC] text-[#0E4B28] text-xs font-bold">
            {course.category}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Left Column */}
          <div className="lg:col-span-8 space-y-5">
            {/* Hero Banner with Overlay Text */}
            <div className="relative w-full h-48 sm:h-64 md:h-72 sm:rounded-3xl overflow-hidden bg-[#0D1E2E] border-b sm:border border-[#EAE2D3] shadow-sm">
              <img
                src={course.bannerImage || course.image}
                alt={course.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-transparent flex flex-col justify-center px-5 sm:px-8">
                <h1 className="text-xl sm:text-3xl font-extrabold text-[#FDE68A] leading-tight max-w-[75%]">
                  {course.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-200 mt-2 max-w-[68%] leading-relaxed line-clamp-3">
                  {course.subtitle}
                </p>
              </div>
            </div>

            {/* 4-Pill Feature Strip (Full labels, no truncation) */}
            <div className="px-4 sm:px-0 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { icon: Video, label: course.type || 'Live Classes' },
                { icon: BookOpen, label: course.sessions || '8 Sessions' },
                { icon: BarChart3, label: 'Beginner Friendly' },
                { icon: Award, label: 'Certificate' },
              ].map((pill) => {
                const Icon = pill.icon;
                return (
                  <div
                    key={pill.label}
                    className="bg-white rounded-xl border border-[#EAE2D3] px-3 py-2 flex items-center justify-center gap-1.5 text-center shadow-2xs"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#115B2E] shrink-0" />
                    <span className="text-[11px] sm:text-xs font-bold text-[#141916] whitespace-nowrap">
                      {pill.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Course Overview + 3-Column Strip */}
            <div className="px-4 sm:px-0 space-y-3">
              <h2 className="text-base sm:text-lg font-extrabold text-[#141916]">
                Course Overview
              </h2>
              <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                {course.overview || course.subtitle}
              </p>

              <div className="bg-[#EEF6F0] border border-[#D4E8DA] rounded-2xl p-3 grid grid-cols-3 gap-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#115B2E] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-[#141916] truncate">
                      {course.sessions}
                    </div>
                    <div className="text-[10px] text-[#4B5563] truncate">
                      ({course.type || 'Live Classes'})
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 border-x border-[#D4E8DA] px-2">
                  <Clock className="w-4 h-4 text-[#115B2E] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-[#141916] truncate">
                      1.5 Hours
                    </div>
                    <div className="text-[10px] text-[#4B5563] truncate">
                      Per Session
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 pl-1">
                  <BarChart3 className="w-4 h-4 text-[#115B2E] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-[#141916] truncate">
                      Beginner to
                    </div>
                    <div className="text-[10px] text-[#4B5563] truncate">
                      Intermediate
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Session Schedule */}
            <div className="px-4 sm:px-0 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-[#141916]">
                  Session Schedule
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F3EC] text-[#115B2E] text-[10.5px] font-bold">
                  <Calendar className="w-3 h-3" />
                  <span>{course.schedule ? course.schedule.split('|')[0].trim() : 'Next Batch: Open'}</span>
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-[#EAE2D3] divide-y divide-[#F1EBE0] overflow-hidden shadow-2xs">
                {syllabusList.map((lesson, idx) => (
                  <div
                    key={idx}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-[#E8F3EC] text-[#115B2E] text-[11px] font-extrabold shrink-0">
                        S{idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#141916] leading-snug">
                        {lesson.topic}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#5B645E] shrink-0">
                      <Calendar className="w-3 h-3 text-[#115B2E]" />
                      <span>{lesson.session}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Course Mentor Card */}
            {course.instructor && (
              <div className="px-4 sm:px-0">
                <div className="bg-white rounded-2xl border border-[#EAE2D3] p-3.5 flex items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={course.instructor.avatar}
                      alt={course.instructor.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-[#D4E8DA] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#E8F3EC] text-[#115B2E] text-[10px] font-bold mb-0.5">
                        Course Mentor
                      </span>
                      <h3 className="text-sm font-extrabold text-[#141916] truncate">
                        {course.instructor.name}
                      </h3>
                      <p className="text-[11px] text-[#5B645E] truncate">
                        {course.instructor.designation}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#6B7280] shrink-0" />
                </div>
              </div>
            )}

            {/* Mobile Price Strip */}
            <div className="px-4 sm:px-0 lg:hidden">
              <div className="bg-[#EEF6F0] border border-[#D4E8DA] rounded-2xl px-4 py-3 flex items-center gap-3">
                <span className="text-2xl font-extrabold text-[#115B2E]">
                  ₹{Number(course.price).toLocaleString('en-IN')}
                </span>
                <span className="text-sm font-semibold text-[#6B7280] line-through">
                  ₹{mrp.toLocaleString('en-IN')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-extrabold">
                  {discountPct}% OFF
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Enrollment Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 space-y-4 sticky top-24">
            <div className="bg-white p-6 rounded-3xl border border-[#EAE2D3] shadow-[0_2px_8px_rgba(15,35,20,0.04)] space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B645E] block">
                  Total Course Fee
                </span>
                <div className="flex items-baseline gap-2.5 mt-1">
                  <span className="text-3xl font-extrabold text-[#115B2E]">
                    ₹{Number(course.price).toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm font-semibold text-slate-400 line-through">
                    ₹{mrp.toLocaleString('en-IN')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-extrabold">
                    {discountPct}% OFF
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleEnroll}
                  className="w-full py-3 px-6 bg-[#115B2E] hover:bg-[#0D4A25] text-white rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  {isEnrolled ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Enrolled • Go to My Classes</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Buy Now</span>
                    </>
                  )}
                </button>

                {!isEnrolled && (
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="w-full py-2.5 px-6 bg-white hover:bg-[#FAF5E8] text-[#115B2E] border border-[#115B2E] rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {inCart ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#EAE2D3] text-xs text-[#4B5563]">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-[#0F5A2E]" />
                  <span>{course.type} with Q&amp;A</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0F5A2E]" />
                  <span>{course.sessions} structured curriculum</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#0F5A2E]" />
                  <span>Verified Completion Certificate</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Courses */}
        <section className="px-4 sm:px-0 space-y-3 pb-4">
          <h2 className="text-base md:text-lg font-bold text-[#141916]">
            Related Courses
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedCourses.map((rel) => (
              <CourseCard key={rel.id} course={rel} layout="horizontal" />
            ))}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Dual CTA Bar (Add to Cart + Buy Now) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE2D3] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center gap-3">
        {!isEnrolled && (
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 py-3 px-4 rounded-full border-2 border-[#115B2E] bg-white text-[#115B2E] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {inCart ? (
              <>
                <Check className="w-4 h-4" />
                <span>In Cart</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleEnroll}
          className="flex-1 py-3 px-4 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
        >
          {isEnrolled ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Go to My Classes</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              <span>Buy Now</span>
            </>
          )}
        </button>
      </div>
    </AppShell>
  );
}
