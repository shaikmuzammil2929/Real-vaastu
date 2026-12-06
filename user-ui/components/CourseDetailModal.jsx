import React, { useState } from 'react';
import { X, Video, Calendar, Award, CheckCircle, Clock, Users, ArrowRight } from 'lucide-react';

export function CourseDetailModal({ isOpen, onClose, course, onEnroll }) {
  const [activeTab, setActiveTab] = useState('Overview');

  if (!isOpen || !course) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Banner */}
        <div className="relative h-56 sm:h-64 bg-slate-900 overflow-hidden">
          <img
            src={course.image}
            alt={course.title}
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          
          <div className="absolute bottom-4 left-6 right-6 text-white space-y-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#047857] text-white">
              {course.category}
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">{course.title}</h2>
            <p className="text-xs text-slate-300 font-medium line-clamp-1">{course.subtitle}</p>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5">
          {/* Metadata Badges */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center">
            <div className="flex flex-col items-center justify-center">
              <Video className="w-4 h-4 text-[#047857] mb-1" />
              <span className="text-[10px] text-slate-500 font-semibold">Format</span>
              <span className="text-xs font-bold text-slate-900">{course.type}</span>
            </div>
            <div className="flex flex-col items-center justify-center border-x border-slate-200">
              <Calendar className="w-4 h-4 text-[#047857] mb-1" />
              <span className="text-[10px] text-slate-500 font-semibold">Duration</span>
              <span className="text-xs font-bold text-slate-900">{course.sessions}</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <Award className="w-4 h-4 text-[#047857] mb-1" />
              <span className="text-[10px] text-slate-500 font-semibold">Completion</span>
              <span className="text-xs font-bold text-slate-900">Certificate</span>
            </div>
          </div>

          {/* Pricing & Primary CTA Banner */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider block">
                Total Course Fee
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">
                  ₹{course.price.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-slate-400 line-through">
                  ₹{(course.price * 1.3).toFixed(0)}
                </span>
              </div>
            </div>

            <button
              onClick={() => onEnroll && onEnroll(course)}
              className="px-6 py-3 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl text-xs font-bold tracking-tight shadow-md shadow-emerald-950/20 transition-all flex items-center gap-1.5"
            >
              <span>Enroll Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented Tabs */}
          <div className="border-b border-slate-200 flex">
            {['Overview', 'Syllabus', 'Instructor'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 pb-3 text-center text-xs font-bold tracking-tight transition-all relative ${
                  activeTab === tab ? 'text-[#047857]' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-[#047857] rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content Panes */}
          <div className="min-h-[160px]">
            {activeTab === 'Overview' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-700 leading-relaxed">{course.overview}</p>
                <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                    <Clock className="w-4 h-4 text-amber-700" />
                    <span>Live Batch Schedule</span>
                  </div>
                  <p className="text-xs text-amber-900 font-medium">
                    {course.schedule}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'Syllabus' && (
              <div className="space-y-2.5">
                {course.syllabus.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200/80 bg-slate-50 flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-[#047857] text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase">{s.session}</div>
                      <div className="text-xs font-bold text-slate-900">{s.topic}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'Instructor' && (
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center gap-4">
                <img
                  src={course.instructor.avatar}
                  alt={course.instructor.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-emerald-500"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{course.instructor.name}</h4>
                  <p className="text-xs text-[#047857] font-semibold">{course.instructor.designation}</p>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Renowned speaker and educator with thousands of successful learners across India and abroad.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
