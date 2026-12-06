import React from 'react';
import { ChevronDown } from 'lucide-react';
import { ADMIN_STATS } from '../../src/data/mockData';

/**
 * Responsive sales breakdown donut chart card.
 */
export function SalesDonutChart({ stats = ADMIN_STATS }) {
  const totalSales = stats.totalSales ?? ADMIN_STATS.totalSales;
  const classesPct = stats.classesSalesPct ?? ADMIN_STATS.classesSalesPct;
  const classesCount = stats.classesSalesCount ?? ADMIN_STATS.classesSalesCount;
  const booksPct = stats.booksSalesPct ?? ADMIN_STATS.booksSalesPct;
  const booksCount = stats.booksSalesCount ?? ADMIN_STATS.booksSalesCount;
  const circumference = 238;
  const classesDash = Math.round((classesPct / 100) * circumference);
  const booksDash = circumference - classesDash;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full min-w-0">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-slate-100">
        <div className="min-w-0">
          <h2 className="text-[13px] xl:text-sm font-bold text-slate-900 truncate">Classes vs Books Sales</h2>
        </div>
        <button
          type="button"
          className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2 py-1 rounded-lg transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span>This Month</span>
          <ChevronDown className="w-3 h-3 text-slate-500" aria-hidden="true" />
        </button>
      </div>

      {/* Donut Chart & Legend */}
      <div className="pt-4 sm:pt-2 flex flex-col sm:flex-row items-center justify-around gap-4 flex-1">
        {/* SVG Donut */}
        <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center shrink-0">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="14" />

            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#047857"
              strokeWidth="14"
              strokeDasharray={`${classesDash} ${circumference}`}
              strokeDashoffset="0"
              className="transition-all duration-700"
            />

            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#9333EA"
              strokeWidth="14"
              strokeDasharray={`${booksDash} ${circumference}`}
              strokeDashoffset={-classesDash}
              className="transition-all duration-700"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-base font-black text-slate-900 leading-none">
              {totalSales}
            </span>
            <span className="text-[10px] text-slate-500 font-semibold mt-0.5">
              Total Sales
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="w-full sm:w-auto flex sm:flex-col justify-center gap-4 sm:gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-full bg-[#047857] shrink-0" />
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-700">Classes</span>
              <span className="font-extrabold text-slate-900">
                {classesPct}% ({classesCount})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-full bg-[#9333EA] shrink-0" />
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-700">Books</span>
              <span className="font-extrabold text-slate-900">
                {booksPct}% ({booksCount})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
