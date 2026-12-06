import React from 'react';

/**
 * Rounded pill CTA button matching the deep forest green & outlined reference styles.
 */
export function PrimaryButton({
  children,
  variant = 'solid',
  size = 'md',
  fullWidth = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-full font-semibold tracking-tight transition-colors cursor-pointer disabled:opacity-50';
  const variants = {
    solid: 'bg-[#0F5A2E] hover:bg-[#0B4623] text-white shadow-2xs',
    outline: 'bg-white hover:bg-[#F5F9F6] text-[#111827] border border-[#0F5A2E]/35',
    subtle: 'bg-[#E8F3EC] hover:bg-[#D4E8DA] text-[#0E4B28]',
  };
  const sizes = {
    xs: 'px-3.5 py-1 text-[10px]',
    sm: 'px-4 py-1.5 text-[11px]',
    md: 'px-5 py-2 text-[11.5px]',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
