import React, { useId } from 'react';
import { Search, Bell, ChevronDown, Menu, X } from 'lucide-react';

const TAB_META = {
  dashboard: { title: 'Dashboard', subtitle: 'Manage your classes, books, users and revenue' },
  classes: { title: 'Classes', subtitle: 'Manage live batches, schedules and pricing' },
  books: { title: 'Books', subtitle: 'Manage digital publications and DRM PDFs' },
  users: { title: 'Users', subtitle: 'Registered learners and active enrollments' },
  reports: { title: 'Sales Reports', subtitle: 'Revenue overview and recent orders' },
  transactions: { title: 'Transactions', subtitle: 'Order history and payment modes' },
};

/**
 * Sticky top admin header with mobile menu trigger, dynamic page title,
 * global search input, and profile summary.
 */
export function AdminHeader({
  activeTab = 'dashboard',
  onOpenMenu,
  drawerOpen = false,
  searchQuery = '',
  onSearchChange,
}) {
  const searchId = useId();
  const meta = TAB_META[activeTab] || TAB_META.dashboard;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 py-3 shrink-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Top Row on Mobile: Menu Button + Title + Bell & Avatar */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open admin menu"
              aria-expanded={drawerOpen}
              aria-controls="admin-mobile-drawer"
              className="lg:hidden p-2 -ml-1.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate">
                {meta.title}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                <span className="hidden sm:inline">Welcome, Admin <span className="text-slate-300">|</span> </span>
                {meta.subtitle}
              </p>
            </div>
          </div>

          {/* Mobile Bell & Avatar (visible on < md right on the top row) */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-label="Admin notifications"
              className="p-2 text-slate-600 hover:text-slate-900 relative rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            </button>
            <div
              aria-label="Super Admin"
              className="w-8 h-8 rounded-full bg-[#047857] text-white text-[11px] font-bold flex items-center justify-center shadow-2xs"
            >
              AD
            </div>
          </div>
        </div>

        {/* Search + Desktop Profile */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <search className="relative w-full md:w-72 block">
            <label htmlFor={searchId} className="sr-only">
              Search classes, books, users, or orders
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder="Search classes, books, users, orders..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white rounded-xl text-xs text-slate-800 placeholder-slate-400 border border-slate-200 focus:outline-none focus:border-[#047857] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange && onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </search>

          {/* Desktop Notification Bell & Profile */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label="Admin notifications"
              className="p-2 text-slate-600 hover:text-slate-900 relative rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            </button>

            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#047857] text-white text-xs font-bold flex items-center justify-center shadow-2xs">
                AD
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900 leading-none">Admin</div>
                <div className="text-[10px] text-slate-500 font-medium leading-none mt-1 flex items-center gap-0.5">
                  <span>Super Admin</span>
                  <ChevronDown className="w-2.5 h-2.5" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
