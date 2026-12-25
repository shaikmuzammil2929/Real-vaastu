import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  GraduationCap,
  Calendar,
  Clock,
  Play,
  Lock,
  ExternalLink,
  X,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useLearner } from '../context/LearnerContext';

export function MyClassSessionsPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { courses } = useLearner();
  const [activeSessionModal, setActiveSessionModal] = useState(null);

  const course = courses.find((c) => c.id === courseId) || courses[0];
  if (!course) return null;

  const syllabus = Array.isArray(course.syllabus) && course.syllabus.length > 0
    ? course.syllabus
    : [
        { session: '15 Jan 2027', topic: 'Introduction & Foundations' },
        { session: '17 Jan 2027', topic: 'Core Concepts & Principles' },
        { session: '19 Jan 2027', topic: 'Practical Applications' },
        { session: '22 Jan 2027', topic: 'Case Studies & Q&A' },
      ];

  const handleJoinSession = (sessionItem, idx) => {
    const link = String(course.meetingLink || '').trim();
    const isRealExternalMeeting =
      link.startsWith('http') && !link.includes('meet.realvaastu.in');
    if (isRealExternalMeeting) {
      window.open(link, '_blank', 'noopener,noreferrer');
      return;
    }
    setActiveSessionModal({
      code: `S${idx + 1}`,
      topic: sessionItem.topic,
      date: sessionItem.date || sessionItem.session || '15 Jan 2027',
      time: sessionItem.time || '06:00 PM',
    });
  };

  return (
    <AppShell mobileHeaderVariant="brand" showMobileBell={false}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 md:py-7 pb-28 space-y-4">
        {/* Back + Title */}
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/my-classes')}
            aria-label="Back to My Learning"
            className="p-1.5 -ml-1.5 rounded-xl text-[#141916] hover:bg-black/5 cursor-pointer shrink-0 mt-0.5"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <GraduationCap className="w-6 h-6 text-[#115B2E] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-[#141916] leading-tight">
              {course.title}
            </h1>
            <p className="text-xs text-[#5B645E] font-medium">All Class Sessions</p>
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-2xl border border-[#D4E8DA] p-3.5 sm:p-4 flex items-center gap-3.5 shadow-2xs">
          <img
            src={course.image || course.bannerImage}
            alt={course.title}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border border-[#EAE2D3] shrink-0"
          />
          <div className="min-w-0 space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold text-[#141916] leading-snug">
              {course.title}
            </h2>
            <p className="text-xs font-semibold text-[#5B645E]">
              By {course.instructor?.name || 'Dr. S. Raman'}
            </p>
            <div className="flex items-center gap-3 text-xs font-semibold text-[#374151] pt-0.5">
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-[#115B2E]" />
                {course.sessions || `${syllabus.length} Sessions`}
              </span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#115B2E]" />
                12 Hours
              </span>
            </div>
          </div>
        </div>

        {/* Class Sessions Heading */}
        <div className="flex items-center gap-2 pt-1">
          <Calendar className="w-5 h-5 text-[#115B2E]" />
          <h2 className="text-base font-extrabold text-[#141916]">
            Class Sessions ({syllabus.length})
          </h2>
        </div>

        {/* Sessions List */}
        <div className="bg-white rounded-2xl border border-[#EAE2D3] divide-y divide-[#F1EBE0] shadow-2xs overflow-hidden">
          {syllabus.map((item, idx) => {
            const isUnlocked = idx < 3 || Boolean(course.meetingLink && idx === 0);
            const dateText = item.date || item.session || 'Upcoming';
            const timeText = item.time || '06:00 PM';
            return (
              <div
                key={idx}
                className="p-3 sm:p-4 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="px-2.5 py-1 rounded-lg bg-[#E8F3EC] text-[#115B2E] text-xs font-extrabold shrink-0">
                    S{idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-extrabold text-[#141916] leading-snug">
                      {item.topic}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#5B645E] mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#115B2E]" />
                        1.5 Hours
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#115B2E]" />
                        {dateText}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#115B2E]" />
                        {timeText}
                      </span>
                    </div>
                  </div>
                </div>

                {isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => handleJoinSession(item, idx)}
                    className="px-3.5 py-2 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-[11.5px] font-bold inline-flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-white" />
                    <span>Join Class</span>
                  </button>
                ) : (
                  <span className="px-3.5 py-2 rounded-full bg-[#8A948D] text-white text-[11.5px] font-bold inline-flex items-center gap-1.5 shrink-0">
                    <Lock className="w-3 h-3" />
                    <span>Upcoming</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Fallback Session Modal when no Zoom link is attached */}
      {activeSessionModal && (
        <div className="fixed inset-0 z-[70] bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 border border-[#EAE2D3] shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg bg-[#E8F3EC] text-[#115B2E] text-xs font-extrabold">
                {activeSessionModal.code} • Live Session
              </span>
              <button
                type="button"
                onClick={() => setActiveSessionModal(null)}
                className="p-1 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#141916]">
                {activeSessionModal.topic}
              </h3>
              <p className="text-xs text-[#5B645E] mt-1">
                Scheduled: {activeSessionModal.date} at {activeSessionModal.time}
              </p>
            </div>
            <Link
              to={`/classes/${course.id}`}
              onClick={() => setActiveSessionModal(null)}
              className="w-full py-2.5 rounded-full bg-[#115B2E] text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <span>Open Course Details</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </AppShell>
  );
}
