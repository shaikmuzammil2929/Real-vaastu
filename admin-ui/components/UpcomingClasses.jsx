import React from 'react';
import { ArrowRight, ExternalLink, Calendar } from 'lucide-react';
import { UPCOMING_CLASSES } from '../../src/data/mockData';

/**
 * Upcoming live class schedule list with mobile-friendly stacked action buttons.
 */
export function UpcomingClasses({ onViewAll, upcomingClasses = UPCOMING_CLASSES }) {
  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 min-w-0">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-900">Upcoming Classes</h2>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-bold text-[#047857] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Class Schedule Rows */}
      <div className="space-y-3">
        {upcomingClasses.map((item, idx) => (
          <div
            key={idx}
            className="p-3 rounded-xl border border-slate-200/90 hover:border-emerald-300 bg-slate-50/50 hover:bg-white transition-all flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-lg bg-emerald-50 border border-emerald-100 text-[#047857] flex flex-col items-center shrink-0">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span className="text-[10px] font-bold mt-0.5 whitespace-nowrap">{item.date}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h4 className="text-xs font-bold text-slate-900">{item.course}</h4>
                  <span className="text-[10px] text-slate-500 font-semibold">• {item.time}</span>
                </div>
                <p className="text-[11px] text-slate-600 font-medium mt-0.5">{item.session}</p>
              </div>
            </div>

            <a
              href={item.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 sm:py-1.5 px-3 bg-emerald-50 hover:bg-[#047857] text-[#047857] hover:text-white rounded-lg text-xs font-bold tracking-tight border border-emerald-200/80 hover:border-transparent flex items-center justify-center gap-1.5 transition-all shadow-2xs shrink-0"
            >
              <span>Join Meeting</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
