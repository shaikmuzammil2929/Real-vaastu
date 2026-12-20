import React from 'react';
import {
  BarChart2,
  Video,
  Calendar,
  PlaySquare,
  BookOpen,
  Users,
  GraduationCap,
  Settings,
  Headphones,
  Bell,
  ChevronDown,
  Menu,
  LogOut,
} from 'lucide-react';

const TAB_META = {
  dashboard: {
    title: 'Admin Dashboard',
    subtitle: 'Manage classes, books, students and performance at a glance',
    icon: BarChart2,
    iconBg: 'bg-blue-600 text-white',
  },
  'live-classes': {
    title: 'Live Classes Management',
    subtitle: 'Create, schedule and manage your Zoom live classes',
    icon: Video,
    iconBg: 'bg-[#115B2E] text-white',
  },
  'create-class': {
    title: 'Create New Class',
    subtitle: 'Build a new live or recorded class with banner, pricing & schedule',
    icon: GraduationCap,
    iconBg: 'bg-[#115B2E] text-white',
  },
  'scheduled-classes': {
    title: 'Scheduled Classes',
    subtitle: 'View and manage upcoming scheduled batch sessions',
    icon: Calendar,
    iconBg: 'bg-indigo-600 text-white',
  },
  recordings: {
    title: 'Class Recordings',
    subtitle: 'Manage recorded class sessions and video archives',
    icon: PlaySquare,
    iconBg: 'bg-purple-600 text-white',
  },
  books: {
    title: 'Books Management',
    subtitle: 'Create, upload and manage your books, prices and details',
    icon: BookOpen,
    iconBg: 'bg-[#115B2E] text-white',
  },
  'upload-book': {
    title: 'Add / Upload Book',
    subtitle: 'Upload cover image, PDF book, pricing & publish settings',
    icon: BookOpen,
    iconBg: 'bg-[#115B2E] text-white',
  },
  users: {
    title: 'Users Management',
    subtitle: 'Manage all registered users, their access, enrollments and activity',
    icon: Users,
    iconBg: 'bg-blue-600 text-white',
  },
  categories: {
    title: 'Categories & Courses Management',
    subtitle: 'Create, manage and organize course categories and courses',
    icon: GraduationCap,
    iconBg: 'bg-blue-600 text-white',
  },
  consultants: {
    title: 'Consultant Management',
    subtitle: 'Add, manage consultants, set prices & track revenue',
    icon: Headphones,
    iconBg: 'bg-[#115B2E] text-white',
  },
  reports: {
    title: 'Reports & Analytics',
    subtitle: 'Track classes, books, revenue and user performance',
    icon: BarChart2,
    iconBg: 'bg-blue-600 text-white',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage platform configuration, preferences and system settings',
    icon: Settings,
    iconBg: 'bg-blue-600 text-white',
  },
};

export function AdminHeader({
  activeTab = 'dashboard',
  onOpenMenu,
  drawerOpen = false,
  adminEmail = 'admin@realvaastu.in',
  onLogout,
}) {
  const meta = TAB_META[activeTab] || TAB_META.dashboard;
  const HeaderIcon = meta.icon;

  return (
    <>
      {/* Mobile Deep Forest Green Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#093A1E] text-white px-4 py-2.5 pt-[calc(0.65rem+env(safe-area-inset-top))] flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open admin menu"
            aria-expanded={drawerOpen}
            aria-controls="admin-mobile-drawer"
            className="p-1.5 -ml-1.5 rounded-xl text-white/95 hover:bg-white/10 cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <img
            src="/assets/clean/logo_emblem.png"
            alt="RealVaastu"
            className="w-9 h-9 rounded-lg object-contain bg-white/95 p-0.5 shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-sm font-extrabold text-white truncate">RealVaastu</div>
            <div className="text-[10px] text-emerald-200/85 truncate">Admin Panel</div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="Admin notifications"
            className="p-2 text-white/90 hover:bg-white/10 relative rounded-full cursor-pointer"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-1 ring-[#093A1E]" />
          </button>
          <div className="w-8 h-8 rounded-full bg-[#156936] border border-emerald-400/30 text-white text-xs font-bold flex items-center justify-center">
            RK
          </div>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title="Logout"
              aria-label="Logout"
              className="p-1.5 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Desktop Header */}
      <header className="hidden lg:block sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-6 py-3 shrink-0">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open admin menu"
            aria-expanded={drawerOpen}
            aria-controls="admin-mobile-drawer"
            className="lg:hidden p-2 -ml-1.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-xs ${meta.iconBg}`}>
            <HeaderIcon className="w-4 h-4" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
              {meta.title}
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Right Bell + Admin Profile + Logout */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            aria-label="Admin notifications"
            className="p-2 text-slate-600 hover:text-slate-900 relative rounded-full bg-slate-50 border border-slate-200/80 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          </button>

          <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-[#115B2E] text-white text-xs font-bold flex items-center justify-center shadow-xs shrink-0">
              RK
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-slate-900 leading-none">Admin</div>
              <div className="text-[10px] text-slate-500 font-medium mt-0.5 truncate max-w-[130px]">
                {adminEmail}
              </div>
            </div>
            <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title="Logout"
              aria-label="Logout"
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-600 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
    </>
  );
}
