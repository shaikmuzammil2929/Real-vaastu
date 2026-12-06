import React from 'react';

export function ProgressBar({
  value = 0,
  label,
  showPercent = false,
  variant = 'stacked',
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, value));

  if (variant === 'inline') {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <div className="flex-1 h-2 rounded-full bg-[#E5EAE6] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#115B2E] transition-all duration-300"
            style={{ width: `${clamped}%` }}
          />
        </div>
        <span className="text-[12px] font-bold text-[#141916] tabular-nums shrink-0">
          {clamped}%
        </span>
      </div>
    );
  }

  return (
    <div className={`space-y-1 ${className}`}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-[11px] font-medium text-[#4B5563]">
          <span>{label}</span>
          {showPercent && <span className="font-bold text-[#0E4B28]">{clamped}%</span>}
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
