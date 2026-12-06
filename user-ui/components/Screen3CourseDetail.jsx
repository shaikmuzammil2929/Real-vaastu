import React, { useState } from 'react';
import { MonitorPlay, Calendar, Award, MoreHorizontal, CheckCircle2 } from 'lucide-react';
import { AppHeader } from './ui/AppHeader';
import { PrimaryButton } from './ui/PrimaryButton';
import { COURSES } from '../../src/data/mockData';

/**
 * Screen 3: Course Detail – Syllabus, Schedule & Enrollment
 * Matches the reference banner, 3-icon summary strip, price + Enroll pill,
 * segmented tabs (Overview, Syllabus, Instructor), and clean white Schedule card.
 */
export function Screen3CourseDetail({
  course = COURSES[1],
  onNavigate,
  isEnrolled = false,
  onEnroll,
}) {
  const [activeTab, setActiveTab] = useState('Overview');

  const bannerSrc =
    course?.id === 'c2'
      ? '/assets/clean/hero_house_compass.png'
      : course?.id === 'c1'
      ? '/assets/clean/session_astro_banner.png'
      : course?.image || '/assets/clean/hero_house_compass.png';

  const handleAction = () => {
    if (isEnrolled) {
      onNavigate && onNavigate('mylearning');
      return;
    }
    if (onEnroll) {
      onEnroll(course);
    } else if (onNavigate) {
      onNavigate('mylearning');
    }
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#141916]">
      <AppHeader
        variant="green"
        title="Course Detail"
        onBack={() => onNavigate && onNavigate('classes')}
        rightActions={
          <button
            type="button"
            aria-label="Course options"
            className="p-1 rounded-lg text-white/80 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
        {/* Hero Banner */}
        <div className="w-full h-[116px] bg-[#EBD9B4] overflow-hidden border-b border-[#EAE2D3]">
          <img
            src={bannerSrc}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="px-3.5 py-3 space-y-3 bg-white">
          {/* Course Title & Subtitle */}
          <div>
            <h2 className="text-[15px] font-extrabold text-[#141916] tracking-tight leading-snug">
              {course.title}
            </h2>
            <p className="text-[10.5px] text-[#4B5563] mt-0.5 leading-snug">
              {course.subtitle}
            </p>
          </div>

          {/* 3-Column Icon-Above-Label Metadata Strip */}
          <div className="grid grid-cols-3 gap-2 py-1 text-center">
            <div className="flex flex-col items-center gap-1">
              <MonitorPlay className="w-4 h-4 text-[#1F2937] stroke-[1.75]" />
              <span className="text-[10px] font-medium text-[#1F2937]">
                {course.type}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Calendar className="w-4 h-4 text-[#1F2937] stroke-[1.75]" />
              <span className="text-[10px] font-medium text-[#1F2937]">
                {course.sessions}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Award className="w-4 h-4 text-[#1F2937] stroke-[1.75]" />
              <span className="text-[10px] font-medium text-[#1F2937]">
                Certificate
              </span>
            </div>
          </div>

          {/* Price & Enroll CTA */}
          <div className="flex items-center justify-between gap-3 pt-0.5">
            <span className="text-[19px] font-extrabold text-[#141916] tracking-tight">
              ₹{course.price.toLocaleString('en-IN')}
            </span>

            <PrimaryButton
              size="md"
              className="px-7 py-2 text-[12px]"
              onClick={handleAction}
            >
              {isEnrolled ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Go to Class</span>
                </>
              ) : (
                <span>Enroll Now</span>
              )}
            </PrimaryButton>
          </div>

          {/* Segmented Tabs: Overview | Syllabus | Instructor */}
          <div className="flex border-b border-[#E8E1D3] pt-1">
            {['Overview', 'Syllabus', 'Instructor'].map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 pb-2 text-center text-[11px] font-bold tracking-tight relative transition-colors cursor-pointer ${
                    isActive ? 'text-[#0E4B28]' : 'text-[#5B645E] hover:text-[#141916]'
                  }`}
                >
                  {tab}
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#0F5A2E] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Tab Content */}
          {activeTab === 'Overview' && (
            <div className="space-y-2.5 pb-2">
              <p className="text-[10.5px] text-[#374151] leading-[1.5]">
                {course.overview}
              </p>

              <div className="bg-[#FBF8F1] p-2.5 rounded-xl border border-[#EAE2D3] flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#4B5563] shrink-0 mt-0.5 stroke-[1.8]" />
                <div className="min-w-0">
                  <div className="text-[10.5px] font-bold text-[#141916]">Schedule</div>
                  <p className="text-[9.5px] text-[#4B5563] font-medium leading-[1.4] mt-0.5">
                    {course.schedule}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Syllabus' && (
            <div className="space-y-2 pb-2">
              {course.syllabus.map((item, index) => (
                <div
                  key={index}
                  className="bg-[#FBF8F1] p-2.5 rounded-xl border border-[#EAE2D3] flex items-start gap-2.5"
                >
                  <span className="w-5 h-5 rounded-full bg-[#E8F3EC] text-[#0E4B28] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[9.5px] font-bold text-[#0F5A2E] uppercase tracking-wide">
                      {item.session}
                    </div>
                    <div className="text-[11px] font-semibold text-[#141916] leading-snug">
                      {item.topic}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Instructor' && (
            <div className="bg-[#FBF8F1] p-3 rounded-xl border border-[#EAE2D3] flex items-center gap-3 mb-2">
              <img
                src={course.instructor.avatar}
                alt={course.instructor.name}
                className="w-11 h-11 rounded-full object-cover border border-[#D4E8DA] shrink-0"
              />
              <div className="min-w-0">
                <h4 className="text-[12px] font-bold text-[#141916]">
                  {course.instructor.name}
                </h4>
                <p className="text-[10px] text-[#0F5A2E] font-semibold">
                  {course.instructor.designation}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
