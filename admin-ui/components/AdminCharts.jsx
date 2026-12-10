import React from 'react';
import { Clock, Users } from 'lucide-react';

/**
 * Class Status Pie / Donut Chart matching image.png & image copy 3.png.
 */
export function ClassStatusDonutChart({
  title = 'Class Status',
  totalLabel = 'Classes',
  totalCount = 48,
  completed = 34,
  upcoming = 12,
  cancelled = 2,
}) {
  const sum = Math.max(1, completed + upcoming + cancelled);
  const pctCompleted = Math.round((completed / sum) * 100);
  const pctUpcoming = Math.round((upcoming / sum) * 100);
  const pctCancelled = Math.max(0, 100 - pctCompleted - pctUpcoming);

  const circumference = 238.76; // 2 * pi * 38
  const dashCompleted = (pctCompleted / 100) * circumference;
  const dashUpcoming = (pctUpcoming / 100) * circumference;
  const dashCancelled = Math.max(0, circumference - dashCompleted - dashUpcoming);

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between h-full min-w-0">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
        <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      </div>

      <div className="pt-4 flex flex-col sm:flex-row items-center justify-around gap-4 flex-1">
        <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="14" />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#22C55E"
              strokeWidth="14"
              strokeDasharray={`${dashCompleted} ${circumference}`}
              strokeDashoffset="0"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#2563EB"
              strokeWidth="14"
              strokeDasharray={`${dashUpcoming} ${circumference}`}
              strokeDashoffset={-dashCompleted}
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="14"
              strokeDasharray={`${dashCancelled} ${circumference}`}
              strokeDashoffset={-(dashCompleted + dashUpcoming)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-lg font-black text-slate-900 leading-none">{totalCount}</span>
            <span className="text-[10px] text-slate-500 font-semibold mt-0.5">{totalLabel}</span>
          </div>
        </div>

        <div className="space-y-2.5 text-xs w-full sm:w-auto">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <span className="flex items-center gap-2 text-slate-600 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 shrink-0" />
              Completed
            </span>
            <span className="font-bold text-slate-900">{completed} ({pctCompleted}%)</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <span className="flex items-center gap-2 text-slate-600 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" />
              Upcoming
            </span>
            <span className="font-bold text-slate-900">{upcoming} ({pctUpcoming}%)</span>
          </div>
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <span className="flex items-center gap-2 text-slate-600 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
              Cancelled
            </span>
            <span className="font-bold text-slate-900">{cancelled} ({pctCancelled}%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Student Growth Vertical Bar Chart matching image.png & image copy 3.png.
 */
export function StudentGrowthBarChart({ totalUsersCount = 2846 }) {
  const base = Math.max(10, Number(totalUsersCount) || 2846);
  const bars = [
    { month: 'Jul', pct: 38, val: Math.round(base * 0.35) },
    { month: 'Aug', pct: 52, val: Math.round(base * 0.49) },
    { month: 'Sep', pct: 64, val: Math.round(base * 0.62) },
    { month: 'Oct', pct: 76, val: Math.round(base * 0.74) },
    { month: 'Nov', pct: 86, val: Math.round(base * 0.86) },
    { month: 'Dec', pct: 100, val: base },
  ];

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between h-full min-w-0">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
        <h2 className="text-sm font-bold text-slate-900">Student Growth</h2>
      </div>

      <div className="pt-4 flex-1 flex flex-col justify-end">
        <div className="h-36 flex items-end justify-between gap-2.5 sm:gap-3 border-b border-slate-200 pb-1 px-1">
          {bars.map((b, idx) => (
            <div key={b.month} className="flex-1 flex flex-col items-center justify-end h-full group">
              <div
                title={`${b.month}: ${b.val.toLocaleString('en-IN')}`}
                style={{ height: `${b.pct}%` }}
                className={`w-full max-w-[34px] rounded-t-lg transition-all duration-500 ${
                  idx === bars.length - 1
                    ? 'bg-gradient-to-t from-violet-600 to-purple-500'
                    : idx >= 3
                      ? 'bg-gradient-to-t from-violet-500 to-purple-400'
                      : 'bg-gradient-to-t from-violet-400 to-purple-300'
                }`}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-between pt-2 px-1 text-[11px] font-semibold text-slate-500">
          {bars.map((b) => (
            <span key={b.month} className="flex-1 text-center">
              {b.month}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
