import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Video, Calendar } from 'lucide-react';

/**
 * Responsive CourseCard used in Explore Classes and related course sections.
 * Horizontal compact card on mobile, structured card on desktop/tablet grids.
 */
export function CourseCard({ course, layout = 'responsive' }) {
  const isHorizontalOnly = layout === 'horizontal';

  return (
    <Link
      to={`/classes/${course.id}`}
      className={`group bg-white rounded-2xl border border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)] hover:border-[#0F5A2E]/50 hover:shadow-md transition-all overflow-hidden flex ${
        isHorizontalOnly
          ? 'flex-row items-center gap-3.5 p-3'
          : 'flex-row md:flex-col items-center md:items-stretch gap-3.5 md:gap-0 p-3 md:p-0'
      }`}
    >
      {/* Thumbnail */}
      <div
        className={`shrink-0 overflow-hidden bg-[#F5F1E8] ${
          isHorizontalOnly
            ? 'w-20 h-20 rounded-xl border border-[#EAE2D3]'
            : 'w-20 h-20 md:w-full md:h-44 rounded-xl md:rounded-none border md:border-0 md:border-b border-[#EAE2D3]'
        }`}
      >
        <img
          src={course.image}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Body */}
      <div className={`flex-1 min-w-0 ${isHorizontalOnly ? '' : 'md:p-4 flex flex-col justify-between'}`}>
        <div>
          <div className="hidden md:flex items-center justify-between gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F3EC] text-[#0E4B28]">
              {course.category}
            </span>
            {course.rating && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A6B16]">
                <Star className="w-3 h-3 fill-[#D99B26] text-[#D99B26]" />
                {course.rating}
              </span>
            )}
          </div>

          <h3 className="text-[13.5px] md:text-[15px] font-bold text-[#141916] leading-snug line-clamp-2">
            {course.title}
          </h3>

          <p className="hidden md:block text-xs text-[#5B645E] mt-1 line-clamp-2">
            {course.subtitle}
          </p>

          <div className="flex items-center gap-2 text-[11px] text-[#5B645E] font-medium mt-1 md:mt-2.5">
            <span className="inline-flex items-center gap-1">
              <Video className="w-3 h-3 text-[#0F5A2E]" />
              {course.type}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#0F5A2E]" />
              {course.sessions}
            </span>
            {course.rating && (
              <span className="md:hidden inline-flex items-center gap-0.5 text-[#9A6B16] font-semibold">
                <Star className="w-3 h-3 fill-[#D99B26] text-[#D99B26]" />
                {course.rating}
              </span>
            )}
          </div>
        </div>

        <div className="mt-2 md:mt-4 md:pt-3 md:border-t md:border-[#EAE2D3]/70 flex items-center justify-between gap-2">
          <span className="text-[15px] md:text-base font-extrabold text-[#141916]">
            ₹{course.price.toLocaleString('en-IN')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5A2E] md:bg-[#0F5A2E] md:text-white md:px-3.5 md:py-1.5 rounded-full">
            <span className="hidden md:inline">View Details</span>
            <span className="w-7 h-7 md:w-auto md:h-auto rounded-full bg-[#0F5A2E] md:bg-transparent text-white flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
