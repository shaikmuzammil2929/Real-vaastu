import React from 'react';
import { ArrowLeft, Menu, Bell, Search } from 'lucide-react';

/**
 * Compact mobile app top bar matching the reference design:
 * - variant="brand": Warm light cream/white bar with menu, centered RealVaastu logo, notification bell & learner avatar.
 * - variant="green": Deep forest green (#0E4B28) bar with back arrow, title, and custom right actions.
 */
export function AppHeader({
  variant = 'green',
  title,
  onBack,
  onMenuClick,
  onNotificationClick,
  onSearchClick,
  onProfileClick,
  hasUnread = true,
  rightActions,
  showSearchButton = false,
  showBellButton = false,
}) {
  if (variant === 'brand') {
    return (
      <header className="px-3.5 py-2 bg-[#FBF8F1] border-b border-[#EAE3D4] flex items-center justify-between shrink-0 sticky top-0 z-20">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="p-1.5 -ml-1 rounded-lg text-[#1F2937] hover:bg-black/5 transition-colors cursor-pointer"
        >
          <Menu className="w-[18px] h-[18px] stroke-[2]" />
        </button>

        {/* Centered stacked emblem + RealVaastu wordmark */}
        <div className="flex flex-col items-center leading-none select-none">
          <img
            src="/assets/clean/logo_emblem.png"
            alt="RealVaastu"
            className="h-6 w-auto object-contain mb-0.5"
          />
          <span className="text-[11px] font-extrabold tracking-tight font-serif leading-none">
            <span className="text-[#1D4E89]">Real</span>
            <span className="text-[#0E4B28]">Vaastu</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onNotificationClick}
            aria-label="Notifications"
            className="relative p-1.5 rounded-lg text-[#1F2937] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <Bell className="w-[17px] h-[17px] stroke-[2]" />
            {hasUnread && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#D92D20] rounded-full ring-1 ring-[#FBF8F1]" />
            )}
          </button>
          {onProfileClick && (
            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Learner profile"
              className="w-6 h-6 rounded-full bg-[#0F5A2E] text-white text-[9px] font-bold flex items-center justify-center ring-1 ring-[#D4E8DA] cursor-pointer"
            >
              RK
            </button>
          )}
        </div>
      </header>
    );
  }

  return (
    <header className="px-3.5 py-2.5 bg-[#0E4B28] text-white flex items-center justify-between shrink-0 sticky top-0 z-20">
      <div className="flex items-center gap-2.5 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="p-1 -ml-1 rounded-lg text-white/95 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-[18px] h-[18px] stroke-[2.1]" />
          </button>
        )}
        <h1 className="text-[14.5px] font-semibold tracking-tight truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {rightActions}
        {showSearchButton && (
          <button
            type="button"
            onClick={onSearchClick}
            aria-label="Search"
            className="p-1 rounded-lg text-white/95 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Search className="w-[16px] h-[16px] stroke-[2.1]" />
          </button>
        )}
        {showBellButton && (
          <button
            type="button"
            onClick={onNotificationClick}
            aria-label="Notifications"
            className="relative p-1 rounded-lg text-white/95 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Bell className="w-[16px] h-[16px] stroke-[2.1]" />
          </button>
        )}
      </div>
    </header>
  );
}
