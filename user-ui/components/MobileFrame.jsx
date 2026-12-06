import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';
import { BottomNavigation } from './ui/BottomNavigation';

/**
 * Smartphone frame shell matching the reference screenshot:
 * - statusBarTone="green" merges seamlessly with the #0E4B28 header on Screens 2–6.
 * - statusBarTone="light" matches the warm cream #FBF8F1 header on Screen 1.
 */
export function MobileFrame({
  children,
  currentTab = 'home',
  onTabChange,
  statusBarTone = 'light',
  hideBottomNav = false,
}) {
  const isGreenBar = statusBarTone === 'green';

  return (
    <div className="relative mx-auto w-[348px] h-[712px] bg-[#FBF8F1] rounded-[42px] shadow-2xl border-[8px] border-[#181B1A] overflow-hidden flex flex-col select-none ring-1 ring-black/10">
      {/* Top Status Bar */}
      <div
        className={`pt-2 px-5 pb-1 flex items-center justify-between text-[10.5px] font-semibold shrink-0 z-30 ${
          isGreenBar ? 'bg-[#0E4B28] text-white' : 'bg-[#FBF8F1] text-[#141916]'
        }`}
      >
        <span className="tracking-tight font-bold">9:41</span>
        <div className="flex items-center gap-1">
          <Signal className="w-3 h-3 stroke-[2.3]" />
          <Wifi className="w-3 h-3 stroke-[2.3]" />
          <Battery className="w-3.5 h-3.5 stroke-[2.2]" />
        </div>
      </div>

      {/* Main Screen Body Viewport */}
      <div className="flex-1 overflow-hidden flex flex-col bg-[#FBF8F1] relative">
        {children}
      </div>

      {/* 5-Tab Bottom Navigation Bar (hidden on Book Reader) */}
      {!hideBottomNav && (
        <BottomNavigation activeTab={currentTab} onTabChange={onTabChange} />
      )}

      {/* Home Indicator Bar */}
      <div className="bg-white pb-1.5 pt-0.5 flex justify-center shrink-0">
        <div className="w-24 h-1 bg-slate-300/90 rounded-full" />
      </div>
    </div>
  );
}
