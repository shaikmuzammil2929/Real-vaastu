import React, { useState } from 'react';
import { Calendar, Video, Award, CheckCircle2 } from 'lucide-react';
import { AppHeader } from './ui/AppHeader';
import { CategoryChip } from './ui/CategoryChip';
import { PrimaryButton } from './ui/PrimaryButton';
import { ProgressBar } from './ui/ProgressBar';
import { COURSES } from '../../src/data/mockData';

const COMPLETED_CLASSES = [
  {
    id: 'comp-1',
    title: 'Vedic Panchanga & Muhurta Basics',
    subtitle: '6 Sessions • Completed with Certificate',
    completedDate: 'Completed on 12 Nov 2026',
    image: '/assets/clean/course_zodiac.png',
  },
  {
    id: 'comp-2',
    title: 'Residential Vasthu Orientation',
    subtitle: '8 Sessions • Completed with Certificate',
    completedDate: 'Completed on 28 Oct 2026',
    image: '/assets/clean/course_house.png',
  },
  {
    id: 'comp-3',
    title: 'Nakshatra Foundations Workshop',
    subtitle: '4 Sessions • Completed with Certificate',
    completedDate: 'Completed on 10 Oct 2026',
    image: '/assets/clean/course_cosmic.png',
  },
];

/**
 * Screen 4: My Classes (Live Class – Join Meeting & Completed Courses)
 * Replicates the Live Classes (2) / Completed (3) pills, banner cards,
 * live indicator, progress bar, solid green Join Class CTA & outlined upcoming CTA.
 */
export function Screen4MyClasses({
  onNavigate,
  onSelectCourse,
  enrolledCourseIds = ['c2', 'c1'],
  onNotificationClick,
}) {
  const [toggle, setToggle] = useState('live');
  const [joinNotice, setJoinNotice] = useState('');

  // Order Vasthu Shastra Foundation (c2) first as the currently LIVE class, then Fundamentals (c1), plus any newly enrolled courses
  const liveCourses = [
    ...COURSES.filter((c) => c.id === 'c2' && enrolledCourseIds.includes('c2')),
    ...COURSES.filter((c) => c.id !== 'c2' && enrolledCourseIds.includes(c.id)),
  ];

  const handleJoinUpcoming = (course) => {
    setJoinNotice(`${course.title}: Meeting room opens 15 mins before 7:00 PM.`);
    setTimeout(() => setJoinNotice(''), 3500);
  };

  return (
    <div className="flex flex-col h-full bg-[#FBF8F1] text-[#141916]">
      <AppHeader
        variant="green"
        title="My Classes"
        onBack={() => onNavigate && onNavigate('home')}
        showBellButton
        onNotificationClick={onNotificationClick}
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 space-y-3">
        {/* Toggle Pills */}
        <div className="flex items-center gap-2">
          <CategoryChip
            label={`Live Classes (${liveCourses.length})`}
            active={toggle === 'live'}
            onClick={() => setToggle('live')}
          />
          <CategoryChip
            label={`Completed (${COMPLETED_CLASSES.length})`}
            active={toggle === 'completed'}
            onClick={() => setToggle('completed')}
          />
        </div>

        {joinNotice && (
          <div className="px-3 py-2 rounded-xl bg-[#E8F3EC] border border-[#C6E1CF] text-[#0E4B28] text-[10.5px] font-semibold">
            {joinNotice}
          </div>
        )}

        {toggle === 'live' ? (
          <div className="space-y-3">
            {liveCourses.map((course, idx) => {
              const isLiveNow = course.id === 'c2' || idx === 0;
              const bannerImg =
                course.id === 'c2'
                  ? '/assets/clean/compass_banner_wide.png'
                  : course.id === 'c1'
                  ? '/assets/clean/session_astro_banner.png'
                  : course.image;

              const sessionText =
                course.id === 'c2'
                  ? 'Session 4: Directions & Energy Flow'
                  : course.id === 'c1'
                  ? 'Session 2: Planets & Their Influence'
                  : course.syllabus?.[0]?.topic || course.subtitle;

              const timeText =
                course.id === 'c2'
                  ? 'Today, 7:00 PM - 8:30 PM'
                  : course.id === 'c1'
                  ? 'Thu, 04 Dec | 7:00 PM - 8:30 PM'
                  : course.schedule;

              const progressVal = course.id === 'c2' ? 40 : course.id === 'c1' ? 25 : 10;

              return (
                <div
                  key={course.id}
                  className="bg-white p-2.5 rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] space-y-2"
                >
                  {/* Banner Thumbnail */}
                  <div
                    onClick={() => {
                      onSelectCourse && onSelectCourse(course);
                      onNavigate && onNavigate('detail');
                    }}
                    className="relative h-[74px] rounded-xl overflow-hidden border border-[#EAE2D3] bg-[#F5F1E8] cursor-pointer"
                  >
                    <img
                      src={bannerImg}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                    {isLiveNow && (
                      <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#D92D20] text-white text-[8px] font-extrabold tracking-wider inline-flex items-center gap-1 shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        LIVE
                      </span>
                    )}
                  </div>

                  {/* Course Info */}
                  <div>
                    <h3 className="text-[13px] font-bold text-[#141916] leading-tight">
                      {course.title}
                    </h3>
                    <p className="text-[10px] text-[#5B645E] font-medium mt-0.5">
                      {sessionText}
                    </p>
                  </div>

                  {/* Date & Time */}
                  <div className="flex items-center gap-1.5 text-[10px] text-[#374151] font-medium">
                    <Calendar className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                    <span className="truncate">{timeText}</span>
                  </div>

                  {/* Progress Indicator */}
                  <ProgressBar value={progressVal} />

                  {/* CTA Button: Solid Green for LIVE, Outlined Green for Upcoming */}
                  {isLiveNow ? (
                    <a
                      href={course.meetingLink || 'https://meet.realvaastu.in/vsf-batch1'}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-2 px-4 bg-[#0F5A2E] hover:bg-[#0B4623] text-white rounded-full text-[11px] font-semibold tracking-tight flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Video className="w-3.5 h-3.5 fill-white" />
                      <span>Join Class</span>
                    </a>
                  ) : (
                    <PrimaryButton
                      variant="outline"
                      fullWidth
                      size="sm"
                      onClick={() => handleJoinUpcoming(course)}
                    >
                      <Video className="w-3.5 h-3.5 text-[#0F5A2E] fill-[#0F5A2E]" />
                      <span>Join Class</span>
                    </PrimaryButton>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {COMPLETED_CLASSES.map((item) => (
              <div
                key={item.id}
                className="bg-white p-2.5 rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] space-y-2"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-12 h-12 rounded-xl object-cover border border-[#EAE2D3] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 text-[9.5px] font-bold text-[#0F5A2E]">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Completed</span>
                    </div>
                    <h3 className="text-[12px] font-bold text-[#141916] leading-snug truncate">
                      {item.title}
                    </h3>
                    <p className="text-[9.5px] text-[#5B645E] truncate">{item.completedDate}</p>
                  </div>
                </div>
                <ProgressBar value={100} />
                <PrimaryButton
                  variant="subtle"
                  fullWidth
                  size="xs"
                  className="py-1.5"
                  onClick={() =>
                    setJoinNotice(`Certificate verified for "${item.title}".`)
                  }
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>View Certificate</span>
                </PrimaryButton>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
