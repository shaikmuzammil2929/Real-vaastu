import React, { useEffect } from 'react';
import {
  Home,
  Video,
  Calendar,
  PlaySquare,
  BookOpen,
  Users,
  Layers,
  BarChart2,
  Settings,
  Headphones,
  ExternalLink,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home, path: '/admin' },
  { id: 'live-classes', label: 'Live Classes', shortLabel: 'Live', icon: Video, path: '/admin/live-classes' },
  { id: 'scheduled-classes', label: 'Scheduled Classes', shortLabel: 'Schedule', icon: Calendar, path: '/admin/scheduled-classes' },
  { id: 'recordings', label: 'Class Recordings', shortLabel: 'Videos', icon: PlaySquare, path: '/admin/recordings' },
  { id: 'books', label: 'Books', shortLabel: 'Books', icon: BookOpen, path: '/admin/books' },
  { id: 'users', label: 'Users', shortLabel: 'Users', icon: Users, path: '/admin/users' },
  { id: 'categories', label: 'Categories / Courses', shortLabel: 'Courses', icon: Layers, path: '/admin/categories' },
  { id: 'consultants', label: 'Consultant Management', shortLabel: 'Consultants', icon: Headphones, path: '/admin/consultants' },
  { id: 'reports', label: 'Reports', shortLabel: 'Reports', icon: BarChart2, path: '/admin/reports' },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings, path: '/admin/settings' },
];

export const MOBILE_BOTTOM_NAV_ITEMS = [
  ADMIN_NAV_ITEMS[0], // Dashboard
  ADMIN_NAV_ITEMS[1], // Live Classes
  ADMIN_NAV_ITEMS[4], // Books
  ADMIN_NAV_ITEMS[7], // Consultant Management
  ADMIN_NAV_ITEMS[8], // Reports
  ADMIN_NAV_ITEMS[9], // Settings
];

function SidebarContent({ activeTab, onNavigate, onClose, showClose = false }) {
  const handleSelect = (item) => {
    if (onNavigate) onNavigate(item.id);
    if (onClose) onClose();
  };

  return (
    <div className="h-full flex flex-col justify-between bg-[#0B1E3D] text-slate-200 select-none overflow-y-auto">
      <div className="p-4 space-y-5">
        {/* Brand Logo Header */}
        <div className="pb-3 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/logo.png"
              alt="RealVaastu"
              className="w-11 h-11 rounded-xl object-contain bg-white/5 p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight text-white leading-tight truncate">
                Real<span className="text-sky-400">Vaastu</span>
              </div>
              <div className="text-[9.5px] text-slate-400 truncate">
                Balance Your Space • Enhance Life
              </div>
            </div>
          </div>
          {showClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin menu"
              className="p-2 rounded-xl text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav aria-label="Admin sections" className="space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1A73E8] to-[#2563EB] text-white shadow-md shadow-blue-950/50'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'}`} aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Live Website Quick Switch */}
      <div className="p-4 shrink-0">
        <div className="bg-white/5 p-3 rounded-xl border border-white/10">
          <p className="text-[10px] text-sky-300 font-semibold uppercase tracking-wider">Public Website</p>
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            onClick={onClose}
            className="mt-1 flex items-center justify-between text-xs font-bold text-white hover:text-sky-300 transition-colors"
          >
            <span>Open Main Website</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Responsive dark-navy admin navigation: sticky left sidebar on desktop (lg+)
 * and slide-over drawer on mobile/tablet viewports.
 */
export function AdminSidebar({ activeTab = 'dashboard', onNavigate, mobileOpen = false, onClose }) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onClose]);

  return (
    <>
      <aside className="hidden lg:flex w-60 flex-col shrink-0 sticky top-0 h-screen border-r border-slate-800/40">
        <SidebarContent activeTab={activeTab} onNavigate={onNavigate} />
      </aside>

      {mobileOpen && (
        <div
          id="admin-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
          className="lg:hidden fixed inset-0 z-50 flex"
        >
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" onClick={onClose} />
          <aside className="relative z-10 w-72 max-w-[82dvw] h-full shadow-2xl">
            <SidebarContent
              activeTab={activeTab}
              onNavigate={onNavigate}
              onClose={onClose}
              showClose={true}
            />
          </aside>
        </div>
      )}
    </>
  );
}
