import React from 'react';
import { MobileFrame } from './MobileFrame';
import { Screen1Home } from './Screen1Home';
import { Screen2Explore } from './Screen2Explore';
import { Screen3CourseDetail } from './Screen3CourseDetail';
import { Screen4MyClasses } from './Screen4MyClasses';
import { Screen5BookStore } from './Screen5BookStore';
import { Screen6ReadBook } from './Screen6ReadBook';
import { RealVaastuLogo } from '../../src/components/RealVaastuLogo';

export function ScreenGalleryView({ onSelectScreen }) {
  const screens = [
    {
      id: 'home',
      label: 'Home – Enrolled Classes & Books',
      tab: 'home',
      statusBarTone: 'light',
      hideBottomNav: false,
      component: (
        <Screen1Home
          onNavigate={(target, payload) => onSelectScreen && onSelectScreen(target, payload)}
        />
      ),
    },
    {
      id: 'explore',
      label: 'Explore Classes (Astrology & Vasthu)',
      tab: 'classes',
      statusBarTone: 'green',
      hideBottomNav: false,
      component: (
        <Screen2Explore
          onNavigate={(target, payload) => onSelectScreen && onSelectScreen(target, payload)}
        />
      ),
    },
    {
      id: 'coursedetail',
      label: 'Course Detail – Syllabus, Schedule',
      tab: 'classes',
      statusBarTone: 'green',
      hideBottomNav: false,
      component: (
        <Screen3CourseDetail
          onNavigate={(target, payload) => onSelectScreen && onSelectScreen(target, payload)}
        />
      ),
    },
    {
      id: 'myclasses',
      label: 'Live Class – Join Meeting',
      tab: 'mylearning',
      statusBarTone: 'green',
      hideBottomNav: false,
      component: (
        <Screen4MyClasses
          onNavigate={(target, payload) => onSelectScreen && onSelectScreen(target, payload)}
        />
      ),
    },
    {
      id: 'bookstore',
      label: 'Book Store – Astrology & Vasthu Books',
      tab: 'books',
      statusBarTone: 'green',
      hideBottomNav: false,
      component: (
        <Screen5BookStore
          onNavigate={(target, payload) => onSelectScreen && onSelectScreen(target, payload)}
        />
      ),
    },
    {
      id: 'readbook',
      label: 'Read Book – In-App Only (No Download)',
      tab: 'books',
      statusBarTone: 'green',
      hideBottomNav: true,
      component: (
        <Screen6ReadBook
          onNavigate={(target, payload) => onSelectScreen && onSelectScreen(target, payload)}
        />
      ),
    },
  ];

  return (
    <div className="w-full space-y-5">
      {/* Presentation Top Banner */}
      <div className="bg-gradient-to-r from-[#FAF4E4] via-white to-[#EEF6F0] p-4 rounded-2xl border border-[#E5DEC9] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <RealVaastuLogo size="md" />
          <div className="h-6 w-px bg-slate-300 hidden sm:block" />
          <h2 className="text-base sm:text-lg font-bold text-[#141916] tracking-tight">
            Customer Android App (Learner Experience)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="px-3 py-1 bg-[#0E4B28] text-white rounded-full">
            Live Classes
          </span>
          <span className="px-3 py-1 bg-[#0E4B28] text-white rounded-full">
            Buy &amp; Read Books (In-App Only)
          </span>
          <span className="px-3 py-1 bg-[#0E4B28] text-white rounded-full">
            Secure Payments (UPI / Cards / Net Banking / Wallets)
          </span>
        </div>
      </div>

      {/* Horizontal Grid of all 6 Android Screens */}
      <div className="overflow-x-auto pb-6 pt-2">
        <div className="flex items-start gap-6 min-w-max px-2">
          {screens.map((item) => (
            <div key={item.id} className="flex flex-col items-center gap-3">
              <MobileFrame
                currentTab={item.tab}
                onTabChange={(t) => onSelectScreen && onSelectScreen(t)}
                statusBarTone={item.statusBarTone}
                hideBottomNav={item.hideBottomNav}
              >
                {item.component}
              </MobileFrame>

              <button
                type="button"
                onClick={() => onSelectScreen && onSelectScreen(item.id)}
                className="px-4 py-1.5 bg-[#0E4B28] hover:bg-[#0B4623] text-white rounded-full text-[11px] font-bold tracking-tight shadow-sm transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
