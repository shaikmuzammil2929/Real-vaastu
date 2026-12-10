import React, { useState } from 'react';
import { ChevronDown, IndianRupee } from 'lucide-react';

/**
 * Blue smooth area/line chart matching the Revenue Overview reference design.
 */
export function RevenueChart({ totalRevenue = '₹ 0' }) {
  const [range, setRange] = useState('This Month');

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between h-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">Revenue Overview</h2>
        </div>

        <button
          type="button"
          onClick={() => setRange((r) => (r === 'This Month' ? 'Last 6 Months' : 'This Month'))}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
        >
          <span>{range}</span>
          <ChevronDown className="w-3 h-3 text-slate-500" aria-hidden="true" />
        </button>
      </div>

      <div className="pt-3 space-y-2">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {totalRevenue}
          </span>
          <span className="text-xs font-bold text-emerald-600">
            ▲ +18% <span className="text-slate-500 font-medium">vs last month</span>
          </span>
        </div>

        <div className="relative w-full h-40 sm:h-44">
          <svg viewBox="0 0 500 160" className="w-full h-full">
            <defs>
              <linearGradient id="blueRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            <line x1="38" y1="15" x2="490" y2="15" stroke="#F1F5F9" strokeWidth="1" />
            <line x1="38" y1="45" x2="490" y2="45" stroke="#F1F5F9" strokeWidth="1" />
            <line x1="38" y1="75" x2="490" y2="75" stroke="#F1F5F9" strokeWidth="1" />
            <line x1="38" y1="105" x2="490" y2="105" stroke="#F1F5F9" strokeWidth="1" />
            <line x1="38" y1="135" x2="490" y2="135" stroke="#E2E8F0" strokeWidth="1" />

            <text x="32" y="19" fontSize="9.5" textAnchor="end" fill="#64748B" fontWeight="500">2L</text>
            <text x="32" y="49" fontSize="9.5" textAnchor="end" fill="#64748B" fontWeight="500">1.5L</text>
            <text x="32" y="79" fontSize="9.5" textAnchor="end" fill="#64748B" fontWeight="500">1L</text>
            <text x="32" y="109" fontSize="9.5" textAnchor="end" fill="#64748B" fontWeight="500">50K</text>
            <text x="32" y="139" fontSize="9.5" textAnchor="end" fill="#64748B" fontWeight="500">0</text>

            <path
              d="M 45 118 Q 85 102 125 88 T 205 90 T 285 78 T 365 58 T 485 22 L 485 135 L 45 135 Z"
              fill="url(#blueRevenueGradient)"
            />

            <path
              d="M 45 118 Q 85 102 125 88 T 205 90 T 285 78 T 365 58 T 485 22"
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {[
              [45, 118],
              [105, 96],
              [165, 86],
              [225, 88],
              [285, 78],
              [345, 64],
              [405, 52],
              [485, 22],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.8" />
            ))}
          </svg>
        </div>

        <div className="flex justify-between pl-8 pr-2 text-[10.5px] font-semibold text-slate-500">
          <span>Dec 1</span>
          <span>Dec 5</span>
          <span>Dec 10</span>
          <span>Dec 15</span>
          <span>Dec 20</span>
          <span>Dec 25</span>
          <span>Dec 31</span>
        </div>
      </div>
    </div>
  );
}
