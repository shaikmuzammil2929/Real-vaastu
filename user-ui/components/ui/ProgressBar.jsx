import React from 'react';

/**
 * Compact sage-green progress bar for enrolled courses.
 */
export function ProgressBar({ value = 0, label, className = '' }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <div className="flex items-center justify-between text-[9.5px] font-medium text-[#4B5563]">
          <span>{label}</span>
          <span className="font-semibold text-[#0E4B28]">{clamped}%</span>
        </div>
      )}
      <div className="w-full h-1.5 rounded-full bg-[#E5EFE8] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#0F5A2E] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
