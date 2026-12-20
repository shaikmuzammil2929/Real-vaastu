import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Video,
  Calendar,
  Award,
  CheckCircle2,
  ArrowLeft,
  Star,
  Users,
  BookOpen,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { CourseCard } from '../components/ui/CourseCard';
import { useLearner } from '../context/LearnerContext';

export function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { courses, enrolledCourseIds, openCheckout } = useLearner();
  const [activeTab, setActiveTab] = useState('Overview');

  const course = courses.find((c) => c.id === courseId) || courses[0];
  const isEnrolled = enrolledCourseIds.includes(course.id);
  const relatedCourses = courses.filter((c) => c.id !== course.id);

  const handleEnroll = () => {
    if (isEnrolled) {
      navigate('/my-classes');
      return;
    }
    openCheckout({ ...course, itemType: 'course' }, () => {
      navigate('/my-classes');
    });
  };

  return (
    <AppShell title="Course Detail" backTo="/classes">
      <div className="max-w-6xl mx-auto px-0 sm:px-6 md:py-7 space-y-6">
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
          <div className="lg:col-span-8 bg-white sm:rounded-3xl border-b sm:border border-[#EAE2D3] overflow-hidden shadow-[0_2px_8px_rgba(15,35,20,0.04)]">
            {/* Hero Artwork */}
            <div className="w-full h-48 sm:h-64 md:h-72 bg-[#FAF5E8] overflow-hidden border-b border-[#EAE2D3]">
              <img
                src={course.bannerImage || course.image}
                alt={course.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              {/* Title & Meta */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#E8F3EC] text-[#0E4B28]">
                    {course.category}
                  </span>
                  {course.rating && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6B16]">
                      <Star className="w-3.5 h-3.5 fill-[#D99B26] text-[#D99B26]" />
                      {course.rating}
                    </span>
                  )}
                  {course.enrolledCount && (
                    <span className="inline-flex items-center gap-1 text-xs text-[#5B645E]">
                      <Users className="w-3.5 h-3.5" />
                      {course.enrolledCount} learners
                    </span>
                  )}
                </div>

                <h1 className="text-lg sm:text-2xl font-extrabold text-[#141916] tracking-tight">
                  {course.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                  {course.subtitle}
                </p>
              </div>

              {/* 3-Column Feature Icons */}
              <div className="grid grid-cols-3 gap-3 py-3 px-2 rounded-2xl bg-[#FBF8F1] border border-[#EAE2D3] text-center">
                <div className="flex flex-col items-center gap-1">
                  <Video className="w-4 h-4 text-[#0E4B28]" />
                  <span className="text-[11px] sm:text-xs font-semibold text-[#141916]">
                    {course.type}
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1 border-x border-[#EAE2D3]">
                  <Calendar className="w-4 h-4 text-[#0E4B28]" />
                  <span className="text-[11px] sm:text-xs font-semibold text-[#141916]">
                    {course.sessions}
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Award className="w-4 h-4 text-[#0E4B28]" />
                  <span className="text-[11px] sm:text-xs font-semibold text-[#141916]">
                    Certificate
                  </span>
                </div>
              </div>

              {/* Mobile Price & Enroll CTA */}
              <div className="lg:hidden flex items-center justify-between gap-4 pt-1">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B645E] block">
                    Course Fee
                  </span>
                  <span className="text-xl font-extrabold text-[#141916]">
                    ₹{course.price.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleEnroll}
                  className="px-7 py-2.5 bg-[#0F5A2E] hover:bg-[#0B4623] text-white rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  {isEnrolled ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Go to My Classes</span>
                    </>
                  ) : (
                    <span>Enroll Now</span>
                  )}
                </button>
              </div>

              {/* Segmented Tabs */}
              <div className="flex border-b border-[#EAE2D3]">
                {['Overview', 'Syllabus', 'Instructor'].map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 sm:flex-none sm:px-6 pb-2.5 text-xs sm:text-sm font-bold relative transition-colors cursor-pointer ${
                        active ? 'text-[#0E4B28]' : 'text-[#5B645E] hover:text-[#141916]'
                      }`}
                    >
                      {tab}
                      {active && (
                        <span className="absolute bottom-0 inset-x-3 h-[2.5px] bg-[#0F5A2E] rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              {activeTab === 'Overview' && (
                <div className="space-y-4">
                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                    {course.overview}
                  </p>
                  <div className="bg-[#FBF8F1] p-3.5 rounded-2xl border border-[#EAE2D3] flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[#0E4B28] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-[#141916]">Batch Schedule</div>
                      <p className="text-xs text-[#4B5563] mt-0.5">{course.schedule}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Syllabus' && (
                <div className="space-y-2.5">
                  {course.syllabus.map((lesson, idx) => (
                    <div
                      key={idx}
                      className="bg-[#FBF8F1] p-3.5 rounded-2xl border border-[#EAE2D3] flex items-start gap-3"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#E8F3EC] text-[#0E4B28] text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="text-[10.5px] font-bold text-[#0F5A2E] uppercase tracking-wide">
                          {lesson.session}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-[#141916] mt-0.5">
                          {lesson.topic}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Instructor' && (
                <div className="bg-[#FBF8F1] p-4 rounded-2xl border border-[#EAE2D3] flex items-center gap-4">
                  <img
                    src={course.instructor.avatar}
                    alt={course.instructor.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-[#D4E8DA] shrink-0"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-[#141916]">
                      {course.instructor.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#0F5A2E]">
                      {course.instructor.designation}
                    </p>
                    <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                      Guiding students across live interactive sessions with structured practical case studies.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Enrollment Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 space-y-4 sticky top-24">
            <div className="bg-white p-6 rounded-3xl border border-[#EAE2D3] shadow-[0_2px_8px_rgba(15,35,20,0.04)] space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B645E] block">
                  Total Course Fee
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-extrabold text-[#141916]">
                    ₹{course.price.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleEnroll}
                className="w-full py-3 px-6 bg-[#0F5A2E] hover:bg-[#0B4623] text-white rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                {isEnrolled ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Enrolled • Go to My Classes</span>
                  </>
                ) : (
                  <span>Enroll Now</span>
                )}
              </button>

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
    </AppShell>
  );
}
