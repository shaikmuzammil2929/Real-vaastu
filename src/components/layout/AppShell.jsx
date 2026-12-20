import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  GraduationCap,
  BookOpen,
  MonitorPlay,
  User,
  Headphones,
  Bell,
  ArrowLeft,
  CheckCheck,
  Menu,
  X,
  ShoppingCart,
  Trash2,
  Zap,
} from 'lucide-react';
import { useLearner } from '../../context/LearnerContext';

const DESKTOP_NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/classes', label: 'Classes', icon: GraduationCap },
  { to: '/books', label: 'Books', icon: BookOpen },
  { to: '/my-classes', label: 'My Learning', icon: MonitorPlay },
  { to: '/consultation', label: 'Consultation', icon: Headphones },
];

const MOBILE_NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/classes', label: 'Classes', icon: GraduationCap },
  { to: '/books', label: 'Books', icon: BookOpen },
  { to: '/my-classes', label: 'My Learning', icon: MonitorPlay },
  { to: '/consultation', label: 'Consultation', icon: Headphones },
];

/**
 * Responsive application shell:
 * - Desktop / Tablet: Clean top navbar with stacked RealVaastu brand, route links, notifications, and profile link.
 * - Mobile:
 *   - variant="brand" (Home): Transparent parchment bar with hamburger menu, centered stacked RealVaastu logo, notification bell with unread dot, and circular RK profile badge.
 *   - variant="green" (Inner routes): Deep forest green header with back arrow and route title.
 *   - Floating rounded white bottom navigation pill with solid forest-green active Home pill.
 */
export function AppShell({
  title,
  backTo,
  mobileHeaderVariant = 'green',
  mobileHeaderTone = 'dark',
  showMobileBell = true,
  mobileRightActions,
  hideBottomNav = false,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    profile,
    notifications,
    unreadCount,
    markNotificationsRead,
    isAuthenticated,
    logoutLearner,
    cartItems,
    removeFromCart,
    clearCart,
    openCheckout,
    courses,
    books,
  } = useLearner();

  const [notifOpen, setNotifOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const isBrandHome = mobileHeaderVariant === 'brand';

  useEffect(() => {
    setDrawerOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleBellClick = () => {
    setNotifOpen((o) => !o);
    if (unreadCount > 0) {
      markNotificationsRead();
    }
  };

  return (
    <div
      className={`min-h-dvh flex flex-col text-[#141916] relative overflow-x-hidden ${
        isBrandHome
          ? 'bg-gradient-to-b from-[#FDF9EC] via-[#FBF5E4] to-[#F7EED7]'
          : 'bg-[#FBF8F1]'
      }`}
    >
      {/* Subtle Compass Rose Watermark + Corner Botanical Leaves on Home */}
      {isBrandHome && (
        <>
          <CompassWatermark />
          <BotanicalCornerLeaves />
        </>
      )}

      {/* ================= DESKTOP / TABLET TOP NAVBAR ================= */}
      <header
        className={`hidden md:block sticky top-0 z-40 transition-colors ${
          isBrandHome
            ? 'bg-[#FDF9EC]/90 backdrop-blur-md border-b border-[#EAE1CC]/80'
            : 'bg-white border-b border-[#EAE2D3] shadow-[0_1px_3px_rgba(15,35,20,0.04)]'
        }`}
      >
        <div className="max-w-5xl mx-auto px-6 h-[70px] flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] rounded-lg">
            <img
              src="/assets/clean/logo_emblem.png"
              alt="RealVaastu"
              width={77}
              height={48}
              className="h-12 w-auto object-contain mix-blend-multiply"
            />
            <span className="serif-heading text-2xl font-bold tracking-tight leading-none">
              <span className="text-[#0F3F8C]">Real</span>
              <span className="text-[#116930]">Vaastu</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-1.5">
            {DESKTOP_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] ${
                      isActive
                        ? 'bg-[#115B2E] text-white shadow-2xs'
                        : 'text-[#2B352F] hover:text-[#115B2E] hover:bg-[#EFE7D4]/70'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 stroke-[2]" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={handleBellClick}
              aria-label="Notifications"
              className="relative p-2 rounded-full text-[#141916] hover:bg-[#EFE7D4]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
            >
              <Bell className="w-[19px] h-[19px] stroke-[2]" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[#E1221C] rounded-full ring-2 ring-[#FDF9EC]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Cart"
              className="relative p-2 rounded-full text-[#141916] hover:bg-[#EFE7D4]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
            >
              <ShoppingCart className="w-[19px] h-[19px] stroke-[2]" />
              {cartItems.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 bg-[#E1221C] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#FDF9EC]">
                  {cartItems.length}
                </span>
              )}
            </button>

            <Link
              to="/profile"
              aria-label="Profile"
              className={`flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] ${
                location.pathname === '/profile'
                  ? 'border-[#115B2E] bg-[#E5F0E8]'
                  : 'border-[#E6DEC9] bg-white/80 hover:border-[#115B2E]/50'
              }`}
            >
              <span className="w-7 h-7 rounded-full bg-[#10532A] text-white text-[11px] font-bold flex items-center justify-center">
                {profile.initials}
              </span>
              <span className="text-xs font-semibold text-[#141916]">
                {profile.name.split(' ')[0]}
              </span>
            </Link>

            {notifOpen && (
              <NotificationsPopover
                notifications={notifications}
                onClose={() => setNotifOpen(false)}
                onNavigate={(to) => {
                  setNotifOpen(false);
                  navigate(to);
                }}
              />
            )}
          </div>
        </div>
      </header>

      {/* ================= MOBILE TOP APP BAR ================= */}
      {/* Brand header uses a 3-column grid (1fr auto 1fr) so the center logo stays pixel-centered regardless of right-side icons */}
      {isBrandHome ? (
        <header className="md:hidden relative z-30 px-4 pt-[calc(0.6rem+env(safe-area-inset-top))] pb-2 grid grid-cols-[1fr_auto_1fr] items-center">
          {/* Left: hamburger */}
          <div className="justify-self-start flex items-center">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              className="p-2 -ml-2 rounded-xl text-[#143622] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
            >
              <Menu className="w-[22px] h-[22px] stroke-[2]" />
            </button>
          </div>

          {/* Center: in-flow RealVaastu logo, guaranteed horizontally centered */}
          <Link
            to="/"
            className="justify-self-center flex flex-col items-center leading-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] rounded-lg"
          >
            <img
              src="/assets/clean/logo_emblem.png"
              alt="RealVaastu"
              width={77}
              height={48}
              className="h-12 w-auto object-contain mix-blend-multiply -mb-0.5"
            />
            <span className="serif-heading text-[21px] font-bold tracking-tight leading-none">
              <span className="text-[#0F3F8C]">Real</span>
              <span className="text-[#116930]">Vaastu</span>
            </span>
          </Link>

          {/* Right: bell (optional) + cart + RK badge */}
          <div className="justify-self-end flex items-center justify-end gap-1.5 relative">
            {showMobileBell && (
              <button
                type="button"
                onClick={handleBellClick}
                aria-label="Notifications"
                className="relative p-1.5 rounded-full text-[#141916] hover:bg-black/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
              >
                <Bell className="w-[21px] h-[21px] stroke-[1.9]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#E1221C] rounded-full ring-2 ring-[#FDF9EC]" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Cart"
              className="relative p-1.5 rounded-full text-[#141916] hover:bg-black/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
            >
              <ShoppingCart className="w-[21px] h-[21px] stroke-[1.9]" />
              {cartItems.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 bg-[#E1221C] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#FDF9EC]">
                  {cartItems.length}
                </span>
              )}
            </button>
            <Link
              to="/profile"
              aria-label="Profile"
              className="w-9 h-9 rounded-full bg-[#10532A] text-white text-[13px] font-bold flex items-center justify-center shadow-xs shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E]"
            >
              {profile.initials}
            </Link>

            {notifOpen && (
              <NotificationsPopover
                notifications={notifications}
                onClose={() => setNotifOpen(false)}
                onNavigate={(to) => {
                  setNotifOpen(false);
                  navigate(to);
                }}
              />
            )}
          </div>
        </header>
      ) : (
        <header
          className={`md:hidden sticky top-0 z-40 px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] flex items-center justify-between shadow-xs ${
            mobileHeaderTone === 'light'
              ? 'bg-[#FDF9EC]/95 backdrop-blur-md text-[#141916] border-b border-[#EAE1CC]'
              : 'bg-[#0E4B28] text-white'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {backTo && (
              <button
                type="button"
                onClick={() => navigate(backTo)}
                aria-label="Go back"
                className={`p-1 -ml-1 rounded-lg cursor-pointer shrink-0 ${
                  mobileHeaderTone === 'light' ? 'text-[#141916] hover:bg-black/5' : 'text-white/95 hover:bg-white/10'
                }`}
              >
                <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
              </button>
            )}
            <h1 className="text-base font-extrabold tracking-tight truncate">{title}</h1>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            {mobileRightActions}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Cart"
              className={`relative p-1.5 rounded-full cursor-pointer ${
                mobileHeaderTone === 'light' ? 'text-[#141916] hover:bg-black/5' : 'text-white/95 hover:bg-white/10'
              }`}
            >
              <ShoppingCart className="w-[18px] h-[18px] stroke-[2]" />
              {cartItems.length > 0 && (
                <span
                  className={`absolute top-0 right-0 min-w-[16px] h-[16px] px-1 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-1 ${
                    mobileHeaderTone === 'light' ? 'bg-[#115B2E] ring-[#FDF9EC]' : 'bg-[#E1221C] ring-[#0E4B28]'
                  }`}
                >
                  {cartItems.length}
                </span>
              )}
            </button>
            {!mobileRightActions && (
              <button
                type="button"
                onClick={handleBellClick}
                aria-label="Notifications"
                className="relative p-1.5 rounded-full text-white/95 hover:bg-white/10 cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px] stroke-[2]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-[#D92D20] rounded-full ring-1 ring-[#0E4B28]" />
                )}
              </button>
            )}

            {notifOpen && (
              <NotificationsPopover
                notifications={notifications}
                onClose={() => setNotifOpen(false)}
                onNavigate={(to) => {
                  setNotifOpen(false);
                  navigate(to);
                }}
              />
            )}
          </div>
        </header>
      )}

      {/* ================= MOBILE SLIDE-OVER MENU DRAWER ================= */}
      {drawerOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="md:hidden fixed inset-0 z-50 flex"
        >
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82dvw] bg-[#FDF9EC] h-full shadow-2xl border-r border-[#EAE1CC] flex flex-col justify-between p-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2" onClick={() => setDrawerOpen(false)}>
                  <img
                    src="/assets/clean/logo_emblem.png"
                    alt="RealVaastu"
                    width={48}
                    height={30}
                    className="h-10 w-auto object-contain mix-blend-multiply"
                  />
                  <span className="serif-heading text-xl font-bold tracking-tight">
                    <span className="text-[#0F3F8C]">Real</span>
                    <span className="text-[#116930]">Vaastu</span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-[#143622] hover:bg-black/5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-[#EAE1CC] flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-[#10532A] text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {profile.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#141916] truncate">{profile.name}</p>
                  <p className="text-[11px] text-[#5B645E] truncate">{profile.city}</p>
                </div>
              </div>

              <nav aria-label="Drawer navigation" className="space-y-1">
                {MOBILE_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#115B2E] text-white'
                            : 'text-[#1F2937] hover:bg-[#EFE7D4]/70'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      logoutLearner();
                      setDrawerOpen(false);
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#115B2E] hover:bg-[#EFE7D4]/70 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>Login / Account</span>
                  </Link>
                )}
              </nav>
            </div>

            <p className="text-[11px] text-[#5B645E]">
              Balance Your Space • Enhance Your Life
            </p>
          </aside>
        </div>
      )}

      {/* ================= MAIN PAGE CONTENT ================= */}
      <main
        className={`flex-1 w-full relative z-10 ${
          hideBottomNav ? '' : 'pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-10'
        }`}
      >
        {children}
      </main>

      {/* ================= MOBILE FLOATING PILL BOTTOM NAVIGATION ================= */}
      {!hideBottomNav && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pt-1 pb-[calc(0.45rem+env(safe-area-inset-bottom))] pointer-events-none">
          <nav
            aria-label="Mobile navigation"
            className="pointer-events-auto bg-white/98 backdrop-blur-md rounded-[26px] border border-[#EBE3D2] shadow-[0_8px_28px_rgba(15,35,20,0.12)] px-2 py-1.5 flex items-center justify-between gap-0.5"
          >
            {MOBILE_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115B2E] ${
                      isActive
                        ? 'bg-[#115B2E] text-white shadow-xs'
                        : 'text-[#1F2937] hover:text-[#115B2E]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-[19px] h-[19px] shrink-0 ${
                          isActive ? 'stroke-[2.1]' : 'stroke-[1.7]'
                        }`}
                      />
                      <span
                        className={`text-[10px] leading-tight whitespace-nowrap truncate max-w-full ${
                          isActive ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
          <div className="w-28 h-[3px] rounded-full bg-[#115B2E]/85 mx-auto mt-1.5" aria-hidden="true" />
        </div>
      )}

      {/* ================= CART DRAWER MODAL ================= */}
      {cartOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[75] flex justify-end bg-slate-950/50 backdrop-blur-[1px]">
            <div className="fixed inset-0" onClick={() => setCartOpen(false)} />
            <aside className="relative z-10 w-full max-w-md bg-[#FDF9EC] h-full shadow-2xl border-l border-[#EAE1CC] flex flex-col">
              <div className="px-5 py-4 bg-white border-b border-[#EAE2D3] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-[#115B2E]" />
                  <h2 className="text-base font-extrabold text-[#141916]">
                    Your Cart ({cartItems.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close cart"
                  className="p-1.5 rounded-full hover:bg-black/5 text-[#4B5563] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {cartItems.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#EAE2D3] p-8 text-center space-y-2 mt-6">
                    <ShoppingCart className="w-10 h-10 text-[#9CA3AF] mx-auto" />
                    <p className="text-sm font-bold text-[#141916]">Your cart is empty</p>
                    <p className="text-xs text-[#5B645E]">
                      Add classes or books to your cart to purchase them anytime.
                    </p>
                  </div>
                ) : (
                  cartItems.map((ci) => {
                    const fullItem =
                      ci.itemType === 'course'
                        ? courses.find((c) => c.id === ci.id) || ci
                        : books.find((b) => b.id === ci.id) || ci;
                    return (
                      <div
                        key={`${ci.itemType}-${ci.id}`}
                        className="bg-white rounded-2xl border border-[#EAE2D3] p-3 flex items-center gap-3 shadow-2xs"
                      >
                        {ci.image && (
                          <img
                            src={ci.image}
                            alt={ci.title}
                            className="w-16 h-16 rounded-xl object-cover border border-[#EAE2D3] shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#115B2E]">
                            {ci.itemType === 'course' ? 'Class' : 'Book'}
                          </span>
                          <h3 className="text-xs font-extrabold text-[#141916] line-clamp-1">
                            {ci.title}
                          </h3>
                          <p className="text-[11px] text-[#5B645E] truncate">{ci.subtitle}</p>
                          <div className="text-sm font-extrabold text-[#115B2E] mt-1">
                            ₹{Number(ci.price).toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setCartOpen(false);
                              openCheckout({ ...fullItem, itemType: ci.itemType }, () => {
                                navigate(ci.itemType === 'course' ? '/my-classes' : `/reader/${ci.id}`);
                              });
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Zap className="w-3 h-3" />
                            <span>Pay</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(ci.id, ci.itemType)}
                            aria-label="Remove from cart"
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {cartItems.length > 0 && (
                <div className="p-4 bg-white border-t border-[#EAE2D3] space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#5B645E]">Cart Total</span>
                    <span className="text-lg font-extrabold text-[#115B2E]">
                      ₹{cartItems.reduce((sum, i) => sum + Number(i.price || 0), 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={clearCart}
                      className="px-4 py-2.5 rounded-full border border-[#EAE2D3] text-xs font-bold text-[#4B5563] hover:bg-slate-50 cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        navigate('/checkout');
                      }}
                      className="flex-1 py-2.5 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Proceed to Checkout</span>
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>,
          document.body
        )}
    </div>
  );
}

function CompassWatermark() {
  return (
    <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0">
      <svg
        viewBox="0 0 220 220"
        className="absolute -top-10 -left-10 w-52 h-52 sm:w-64 sm:h-64 text-[#B59247] opacity-[0.14]"
        fill="none"
      >
        <circle cx="110" cy="110" r="102" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="110" cy="110" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
        <circle cx="110" cy="110" r="70" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="110" cy="110" r="28" stroke="currentColor" strokeWidth="1" />
        <line x1="110" y1="8" x2="110" y2="212" stroke="currentColor" strokeWidth="1" />
        <line x1="8" y1="110" x2="212" y2="110" stroke="currentColor" strokeWidth="1" />
        <line x1="38" y1="38" x2="182" y2="182" stroke="currentColor" strokeWidth="0.8" />
        <line x1="182" y1="38" x2="38" y2="182" stroke="currentColor" strokeWidth="0.8" />
        <polygon points="110,22 122,98 110,110 98,98" fill="currentColor" fillOpacity="0.28" />
        <polygon points="110,198 122,122 110,110 98,122" fill="currentColor" fillOpacity="0.16" />
        <polygon points="198,110 122,122 110,110 122,98" fill="currentColor" fillOpacity="0.22" />
        <polygon points="22,110 98,122 110,110 98,98" fill="currentColor" fillOpacity="0.14" />
        <text x="110" y="18" fontSize="9" textAnchor="middle" fill="currentColor" fontWeight="bold">N</text>
        <text x="205" y="113" fontSize="9" textAnchor="middle" fill="currentColor" fontWeight="bold">E</text>
        <text x="110" y="209" fontSize="9" textAnchor="middle" fill="currentColor" fontWeight="bold">S</text>
        <text x="15" y="113" fontSize="9" textAnchor="middle" fill="currentColor" fontWeight="bold">W</text>
      </svg>
    </div>
  );
}

function BotanicalCornerLeaves() {
  return (
    <div aria-hidden="true" className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0">
      {/* Left mid-upper sage leaves */}
      <svg viewBox="0 0 90 140" className="absolute -left-3 top-44 w-14 h-24 opacity-40 text-[#9CAF69]">
        <path d="M5,115 C22,92 26,65 18,35 C38,48 44,75 26,105 Z" fill="currentColor" />
        <path d="M2,85 C20,78 40,62 46,42 C52,65 36,88 8,98 Z" fill="#B7C67E" />
        <path d="M0,128 C16,120 34,114 48,104 C38,124 22,134 2,136 Z" fill="#8EA25B" />
      </svg>

      {/* Right mid-upper sage leaves */}
      <svg viewBox="0 0 90 140" className="absolute -right-3 top-48 w-14 h-24 opacity-35 text-[#9CAF69]">
        <path d="M85,115 C68,92 64,65 72,35 C52,48 46,75 64,105 Z" fill="currentColor" />
        <path d="M88,85 C70,78 50,62 44,42 C38,65 54,88 82,98 Z" fill="#B7C67E" />
      </svg>

      {/* Bottom-left corner leaves */}
      <svg viewBox="0 0 110 110" className="absolute -left-2 bottom-10 w-20 h-20 opacity-50 text-[#8AA058]">
        <path d="M6,104 C16,74 34,54 60,44 C48,72 30,94 6,104 Z" fill="currentColor" />
        <path d="M4,106 C10,68 18,36 38,18 C36,48 26,82 4,106 Z" fill="#A3B66E" />
        <path d="M12,106 C38,94 62,92 84,84 C62,104 38,108 12,106 Z" fill="#7C944C" />
      </svg>

      {/* Bottom-right corner leaves */}
      <svg viewBox="0 0 110 110" className="absolute -right-2 bottom-10 w-20 h-20 opacity-50 text-[#8AA058]">
        <path d="M104,104 C94,74 76,54 50,44 C62,72 80,94 104,104 Z" fill="currentColor" />
        <path d="M106,106 C100,68 92,36 72,18 C74,48 84,82 106,106 Z" fill="#A3B66E" />
        <path d="M98,106 C72,94 48,92 26,84 C48,104 72,108 98,106 Z" fill="#7C944C" />
      </svg>
    </div>
  );
}

function NotificationsPopover({ notifications, onClose, onNavigate }) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-0 top-11 z-50 w-72 bg-white text-[#141916] rounded-2xl border border-[#EAE2D3] shadow-xl p-3 space-y-2">
        <div className="flex items-center justify-between pb-1.5 border-b border-[#EAE2D3]">
          <span className="text-xs font-bold text-[#141916]">Notifications</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0F5A2E]">
            <CheckCheck className="w-3 h-3" /> Up to date
          </span>
        </div>
        <div className="space-y-1.5">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onNavigate(n.to)}
              className="w-full text-left p-2 rounded-xl hover:bg-[#FBF8F1] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#141916]">{n.title}</span>
                <span className="text-[9.5px] text-[#6B7280] shrink-0">{n.time}</span>
              </div>
              <p className="text-[10.5px] text-[#4B5563] mt-0.5 leading-snug">{n.body}</p>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}