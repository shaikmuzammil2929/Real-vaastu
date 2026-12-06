import React from 'react';
import { ArrowRight, Star } from 'lucide-react';

const COURSE_THUMB_MAP = {
  c1: '/assets/clean/course_zodiac.png',
  c2: '/assets/clean/course_house.png',
  c3: '/assets/clean/course_cosmic.png',
};

export function getCourseThumb(course) {
  return COURSE_THUMB_MAP[course?.id] || course?.image || '/assets/clean/course_house.png';
}

/**
 * Compact horizontal CourseCard matching Screen 2 (Explore Classes) in the reference.
 */
export function CourseCard({ course, onSelect }) {
  const thumbSrc = getCourseThumb(course);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect && onSelect(course)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect && onSelect(course);
        }
      }}
      className="bg-white px-2.5 py-2.5 rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] flex items-center gap-3 cursor-pointer hover:border-[#0F5A2E]/45 transition-all group"
    >
      <div className="w-[68px] h-[68px] rounded-xl overflow-hidden shrink-0 border border-[#EAE2D3] bg-[#F5F1E8]">
        <img
          src={thumbSrc}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
        />
      </div>

      <div className="flex-1 min-w-0 py-0.5">
        <h3 className="text-[12.5px] font-bold text-[#141916] leading-[1.25] line-clamp-2">
          {course.title}
        </h3>
        <div className="flex items-center gap-1.5 text-[10px] text-[#5B645E] font-medium mt-1">
          <span className="truncate">
            {course.type} • {course.sessions}
          </span>
          {course.rating && (
            <span className="inline-flex items-center gap-0.5 text-[#9A6B16] font-semibold shrink-0">
              <Star className="w-2.5 h-2.5 fill-[#D99B26] text-[#D99B26]" />
              {course.rating}
            </span>
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-[13.5px] font-extrabold text-[#141916] tracking-tight">
            ₹{course.price.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="w-7 h-7 rounded-full bg-[#0F5A2E] group-hover:bg-[#0B4623] text-white flex items-center justify-center shrink-0 transition-colors"
      >
        <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
      </div>
    </div>
  );
}
