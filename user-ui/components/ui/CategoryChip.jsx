import React from 'react';

/**
 * Pill-shaped category/tab filter chip matching the reference screens.
 */
export function CategoryChip({ label, icon, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold leading-none transition-colors shrink-0 cursor-pointer ${
        active
          ? 'bg-[#0F5A2E] text-white shadow-2xs'
          : 'bg-white text-[#1F2937] border border-[#E4DDD0] hover:border-[#0F5A2E]/40'
      }`}
    >
      {icon && <span className="flex items-center justify-center shrink-0">{icon}</span>}
      <span>{label}</span>
    </button>
  );
}
