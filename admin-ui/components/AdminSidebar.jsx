import React, { useEffect } from 'react';
import { LayoutDashboard, BookOpen, Users, BarChart3, Receipt, Layers, ExternalLink, X } from 'lucide-react';
import { RealVaastuLogo, VasthuCompassGraphic } from '../../src/components/RealVaastuLogo';
import { Link } from 'react-router-dom';

export const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'classes', label: 'Classes', shortLabel: 'Classes', icon: Layers },
  { id: 'books', label: 'Books', shortLabel: 'Books', icon: BookOpen },
  { id: 'users', label: 'Users', shortLabel: 'Users', icon: Users },
  { id: 'reports', label: 'Sales Reports', shortLabel: 'Reports', icon: BarChart3 },
  { id: 'transactions', label: 'Transactions', shortLabel: 'Orders', icon: Receipt },
];

function SidebarContent({ activeTab, setActiveTab, onClose, showClose = false }) {
  const handleSelect = (id) => {
    if (setActiveTab) setActiveTab(id);
    if (onClose) onClose();
  };

  return (
    <div className="h-full flex flex-col justify-between bg-[#03261C] text-emerald-100 select-none overflow-y-auto">
      <div className="p-5 space-y-6">
        {/* Brand Header */}
        <div className="pb-3 border-b border-emerald-900/40 flex items-center justify-between gap-2">
          <RealVaastuLogo size="lg" light={true} />
          {showClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin menu"
              className="p-2 rounded-xl text-emerald-200 hover:bg-emerald-900/50 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav aria-label="Admin sections" className="space-y-1.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all tracking-tight cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                  isActive
                    ? 'bg-[#047857] text-white shadow-md shadow-emerald-950/40 ring-1 ring-emerald-400/30'
                    : 'text-emerald-200/75 hover:bg-emerald-900/40 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'stroke-[2.5]' : 'stroke-[2]'}`} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Decorative Compass & Learner UI Quick Switch */}
      <div className="p-5 space-y-4 relative overflow-hidden shrink-0">
        <div className="opacity-15 flex justify-center -mb-8 pointer-events-none" aria-hidden="true">
          <VasthuCompassGraphic className="w-44 h-44 text-emerald-400" />
        </div>

        <div className="bg-emerald-900/50 p-3 rounded-xl border border-emerald-800/60 relative z-10">
          <p className="text-[10px] text-emerald-300 font-semibold uppercase tracking-wider">Live Preview</p>
          <Link
            to="/"
            onClick={onClose}
            className="mt-1 flex items-center justify-between text-xs font-bold text-white hover:text-emerald-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 rounded"
          >
            <span>Open Learner App</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Responsive admin navigation: sticky left sidebar on desktop (lg+) and
 * slide-over drawer on mobile/tablet viewports.
 */
export function AdminSidebar({ activeTab = 'dashboard', setActiveTab, mobileOpen = false, onClose }) {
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
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col shrink-0 sticky top-0 h-screen border-r border-emerald-900/60">
        <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} />
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div
          id="admin-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
          className="lg:hidden fixed inset-0 z-50 flex"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <aside className="relative z-10 w-72 max-w-[82dvw] h-full shadow-2xl border-r border-emerald-900/60">
            <SidebarContent
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onClose={onClose}
              showClose={true}
            />
          </aside>
        </div>
      )}
    </>
  );
}
