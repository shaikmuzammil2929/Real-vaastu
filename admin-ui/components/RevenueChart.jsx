import React from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Responsive revenue trend area chart.
 */
export function RevenueChart() {
  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full min-w-0">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Revenue Trend</h2>
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          <span>Last 6 Months</span>
          <ChevronDown className="w-3 h-3 text-slate-500" aria-hidden="true" />
        </button>
      </div>

      {/* SVG Line Chart Viewport */}
      <div className="pt-4 flex-1 flex flex-col justify-end min-w-0">
        <div className="relative w-full h-40 sm:h-44">
          <svg viewBox="0 0 500 160" className="w-full h-full">
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            <line x1="35" y1="10" x2="490" y2="10" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="35" y1="40" x2="490" y2="40" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="35" y1="70" x2="490" y2="70" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="35" y1="100" x2="490" y2="100" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="35" y1="130" x2="490" y2="130" stroke="#E2E8F0" strokeWidth="1" />

            {/* Y Axis Labels */}
            <text x="30" y="14" fontSize="10" textAnchor="end" fill="#94A3B8" fontWeight="500">₹10L</text>
            <text x="30" y="44" fontSize="10" textAnchor="end" fill="#94A3B8" fontWeight="500">₹8L</text>
            <text x="30" y="74" fontSize="10" textAnchor="end" fill="#94A3B8" fontWeight="500">₹6L</text>
            <text x="30" y="104" fontSize="10" textAnchor="end" fill="#94A3B8" fontWeight="500">₹4L</text>
            <text x="30" y="134" fontSize="10" textAnchor="end" fill="#94A3B8" fontWeight="500">₹0</text>

            {/* Area Path */}
            <path
              d="M 50 120 Q 120 105 190 85 T 330 65 T 460 30 L 460 130 L 50 130 Z"
              fill="url(#revenueGradient)"
            />

            {/* Trend Curve Line */}
            <path
              d="M 50 120 Q 120 105 190 85 T 330 65 T 460 30"
              fill="none"
              stroke="#047857"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Data Points */}
            <circle cx="50" cy="120" r="3.5" fill="#047857" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="132" cy="100" r="3.5" fill="#047857" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="214" cy="85" r="3.5" fill="#047857" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="296" cy="72" r="3.5" fill="#047857" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="378" cy="55" r="3.5" fill="#047857" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="460" cy="30" r="4.5" fill="#065F46" stroke="#FFFFFF" strokeWidth="2" />

            {/* Floating Value Pill on November */}
            <g transform="translate(415, 6)">
              <rect width="72" height="19" rx="4" fill="#064E3B" />
              <text x="36" y="13" fill="#FFFFFF" fontSize="9.5" fontWeight="bold" textAnchor="middle">
                ₹8,47,500
              </text>
            </g>
          </svg>
        </div>

        {/* X Axis Month Labels */}
        <div className="flex justify-between pl-7 pr-2 pt-2 text-[11px] font-semibold text-slate-500">
          <span>Jun</span>
          <span>Jul</span>
          <span>Aug</span>
          <span>Sep</span>
          <span>Oct</span>
          <span className="text-[#047857] font-bold">Nov</span>
        </div>
      </div>
    </div>
  );
}
