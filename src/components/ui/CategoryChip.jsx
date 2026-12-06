import React from 'react';

export function CategoryChip({ label, icon, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold leading-none transition-colors shrink-0 cursor-pointer ${
        active
          ? 'bg-[#0F5A2E] text-white shadow-2xs'
          : 'bg-white text-[#1F2937] border border-[#E4DDD0] hover:border-[#0F5A2E]/45'
      }`}
    >
      {icon && <span className="flex items-center justify-center shrink-0">{icon}</span>}
      <span>{label}</span>
    </button>
  );
}
