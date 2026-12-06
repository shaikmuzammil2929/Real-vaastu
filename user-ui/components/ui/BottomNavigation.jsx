import React from 'react';
import { Home, GraduationCap, BookOpen, MonitorPlay, User } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'classes', label: 'Classes', icon: GraduationCap },
  { id: 'books', label: 'Books', icon: BookOpen },
  { id: 'mylearning', label: 'My Learning', icon: MonitorPlay },
  { id: 'profile', label: 'Profile', icon: User },
];

/**
 * 5-tab mobile bottom navigation matching the reference:
 * Active item sits inside a solid deep forest green (#0F5A2E) rounded pill/card with white icon and label.
 */
export function BottomNavigation({ activeTab = 'home', onTabChange }) {
  return (
    <nav
      aria-label="Primary navigation"
      className="bg-white border-t border-[#E6DFD1] px-2 py-1.5 flex items-center justify-between shrink-0 z-20"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange && onTabChange(item.id)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#0F5A2E] text-white shadow-2xs'
                : 'text-[#374151] hover:text-[#0E4B28] hover:bg-[#F5F1E8]/60'
            }`}
          >
            <Icon className={`w-[16px] h-[16px] ${isActive ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
            <span className={`text-[9.5px] leading-tight tracking-tight whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
