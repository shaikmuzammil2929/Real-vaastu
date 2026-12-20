import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AdminSidebar,
  ADMIN_NAV_ITEMS,
  MOBILE_BOTTOM_NAV_ITEMS,
} from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { RevenueChart } from './components/RevenueChart';
import { ClassStatusDonutChart, StudentGrowthBarChart } from './components/AdminCharts';
import { LiveClassesPage } from './components/LiveClassesPage';
import { BooksPage } from './components/BooksPage';
import { UsersPage } from './components/UsersPage';
import { CategoriesCoursesPage } from './components/CategoriesCoursesPage';
import { ConsultantsPage } from './components/ConsultantsPage';
import { SettingsPage } from './components/SettingsPage';
import { CourseManagementForm } from './components/CourseManagementModal';
import { CreateClassPage } from './components/CreateClassPage';
import { BookManagementForm } from './components/BookManagementModal';
import { UploadBookPage } from './components/UploadBookPage';
import { TransactionsTable } from './components/TransactionsTable';
import { apiFetch, getAdminToken, setAdminToken, subscribeCatalogEvents } from '../src/lib/api';
import {
  GraduationCap,
  Video,
  BookOpen,
  IndianRupee,
  Eye,
  Zap,
  Clock,
  Calendar,
  BarChart2,
  Users,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Lock,
  X,
  PlayCircle,
  ClipboardList,
} from 'lucide-react';

function getTabFromPath(pathname) {
  const clean = pathname.replace(/^\/admin\/?/, '').replace(/\/+$/, '');
  if (!clean) return 'dashboard';
  const match = ADMIN_NAV_ITEMS.find((item) => item.id === clean);
  return match ? match.id : 'dashboard';
}

export function AdminPortal() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = getTabFromPath(location.pathname);

  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('admin@realvaastu.in');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [courseList, setCourseList] = useState([]);
  const [bookList, setBookList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [upcomingClasses, setUpcomingClasses] = useState([]);

  const [editingCourse, setEditingCourse] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [showBookModal, setShowBookModal] = useState(false);

  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'success' }), 3500);
  }, []);

  const navigateToSection = useCallback(
    (tabId) => {
      const target = ADMIN_NAV_ITEMS.find((i) => i.id === tabId);
      navigate(target ? target.path : '/admin');
    },
    [navigate]
  );

  const loadAdminData = useCallback(async () => {
    try {
      const [dashRes, coursesRes, booksRes, usersRes, catsRes] = await Promise.all([
        apiFetch('/api/admin/dashboard', { auth: true }),
        apiFetch('/api/admin/courses', { auth: true }),
        apiFetch('/api/admin/books', { auth: true }),
        apiFetch('/api/admin/users', { auth: true }),
        apiFetch('/api/admin/categories', { auth: true }),
      ]);
      setDashboardStats(dashRes.stats || {});
      setTransactions(dashRes.recentTransactions || []);
      setUpcomingClasses(dashRes.upcomingClasses || []);
      setCourseList(coursesRes.courses || []);
      setBookList(booksRes.books || []);
      setUserList(usersRes.users || []);
      setCategoryList(catsRes.categories || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setAdminToken('');
        setAdminUser(null);
      } else {
        showToast(err.message || 'Failed to load admin data.', 'error');
      }
    }
  }, [showToast]);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setAuthChecked(true);
      return;
    }
    apiFetch('/api/auth/admin/me', { auth: true })
      .then((res) => {
        setAdminUser(res.user);
        return loadAdminData();
      })
      .catch(() => {
        setAdminToken('');
        setAdminUser(null);
      })
      .finally(() => setAuthChecked(true));
  }, [loadAdminData]);

  useEffect(() => {
    if (!adminUser) return undefined;
    return subscribeCatalogEvents(() => {
      loadAdminData();
    });
  }, [adminUser, loadAdminData]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await apiFetch('/api/auth/admin/login', {
        method: 'POST',
        body: { email: loginEmail, password: loginPassword },
      });
      setAdminToken(res.token);
      setAdminUser(res.user);
      setLoginPassword('');
      await loadAdminData();
    } catch (err) {
      setLoginError(err.message || 'Invalid credentials.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setAdminToken('');
    setAdminUser(null);
  };

  const handleSaveCourse = async (data) => {
    if (data.id) {
      await apiFetch(`/api/admin/courses/${data.id}`, {
        method: 'PUT',
        auth: true,
        body: data,
      });
      showToast(`Course "${data.title}" updated and synced!`);
    } else {
      await apiFetch('/api/admin/courses', {
        method: 'POST',
        auth: true,
        body: data,
      });
      showToast(`Course "${data.title}" created and synced!`);
    }
    setShowCourseModal(false);
    setEditingCourse(null);
    await loadAdminData();
    if (activeTab === 'create-class') {
      navigateToSection('live-classes');
    }
  };

  const handleSaveBook = async (data) => {
    if (data.id) {
      await apiFetch(`/api/admin/books/${data.id}`, {
        method: 'PUT',
        auth: true,
        body: data,
      });
      showToast(`Book "${data.title}" updated and synced!`);
    } else {
      await apiFetch('/api/admin/books', {
        method: 'POST',
        auth: true,
        body: data,
      });
      showToast(`Book "${data.title}" created and synced!`);
    }
    setShowBookModal(false);
    setEditingBook(null);
    await loadAdminData();
    if (activeTab === 'upload-book') {
      navigateToSection('books');
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-dvh bg-[#F4F7FB] flex items-center justify-center text-sm text-slate-600 font-semibold">
        Verifying admin session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="min-h-dvh bg-[#F4F7FB] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="RealVaastu" className="w-11 h-11 rounded-xl object-contain bg-[#0B1E3D] p-1" />
            <div>
              <h1 className="text-lg font-bold text-slate-900">RealVaastu Admin Portal</h1>
              <p className="text-xs text-slate-500">Sign in to manage courses, books, S3 media &amp; live sync</p>
            </div>
          </div>

          {loginError && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Admin Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                placeholder="Enter admin password"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{loggingIn ? 'Signing in...' : 'Sign In to Admin Portal'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalRevenueStr = dashboardStats.totalRevenue || '₹ 0';
  const totalStudentsCount = userList.length;
  const totalClassesCount = courseList.length;
  const totalBooksCount = bookList.length;

  const dashboardKpis = [
    { label: 'Total Students', value: totalStudentsCount.toLocaleString('en-IN'), trend: '+12%', bg: 'bg-sky-50/90 border-sky-100', iconBg: 'bg-blue-600 text-white', icon: GraduationCap },
    { label: 'Total Classes', value: totalClassesCount, trend: '+8%', bg: 'bg-emerald-50/90 border-emerald-100', iconBg: 'bg-emerald-500 text-white', icon: Video },
    { label: 'Total Books', value: totalBooksCount, trend: '+15%', bg: 'bg-violet-50/90 border-violet-100', iconBg: 'bg-violet-600 text-white', icon: BookOpen },
    { label: 'Total Revenue', value: totalRevenueStr, trend: '+18%', bg: 'bg-amber-50/90 border-amber-100', iconBg: 'bg-amber-500 text-white', icon: IndianRupee },
    { label: 'Total Views', value: '24,560', trend: '+20%', bg: 'bg-rose-50/90 border-rose-100', iconBg: 'bg-rose-500 text-white', icon: Eye },
  ];

  const topBooks = bookList.slice(0, 3).map((b, i) => ({
    ...b,
    sales: [342, 276, 198][i] || 120,
    revenue: `₹${(Number(b.price) * ([342, 276, 198][i] || 120)).toLocaleString('en-IN')}`,
  }));

  const recentActivities = [
    ...transactions.slice(0, 3).map((tx) => ({
      icon: IndianRupee,
      bg: 'bg-amber-100 text-amber-600',
      text: `Payment received: ${tx.amount} (${tx.item})`,
      time: tx.date || 'Today',
    })),
    ...upcomingClasses.slice(0, 2).map((u) => ({
      icon: Video,
      bg: 'bg-emerald-100 text-emerald-600',
      text: `"${u.course}" scheduled`,
      time: u.date || 'Upcoming',
    })),
  ].slice(0, 5);

  return (
    <div className="min-h-dvh bg-[#F4F7FB] flex flex-col font-sans text-slate-900 overflow-x-hidden">
      <div className="flex-1 flex min-w-0">
        <AdminSidebar
          activeTab={activeTab}
          onNavigate={navigateToSection}
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <AdminHeader
            activeTab={activeTab}
            onOpenMenu={() => setMobileMenuOpen(true)}
            drawerOpen={mobileMenuOpen}
            adminEmail={adminUser.email}
            onLogout={handleLogout}
          />

          <main className="p-4 sm:p-6 pb-24 lg:pb-8 space-y-5 max-w-[1600px] w-full mx-auto">
            {toast.message && (
              <div
                role="status"
                className={`px-4 py-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 shadow-xs ${
                  toast.type === 'error'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                }`}
              >
                <span className="flex items-center gap-2">
                  {toast.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{toast.message}</span>
                </span>
                <button type="button" onClick={() => setToast({ message: '', type: 'success' })} className="p-1 rounded-lg hover:bg-black/5 cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* ================= 1. DASHBOARD ================= */}
            {activeTab === 'dashboard' && (
              <div className="space-y-5">
                {/* 5 Pastel KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
                  {dashboardKpis.map((k, idx) => {
                    const Icon = k.icon;
                    return (
                      <div
                        key={k.label}
                        className={`p-3.5 sm:p-4 rounded-2xl border ${k.bg} flex items-center gap-3 shadow-2xs ${
                          idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                        }`}
                      >
                        <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shrink-0 shadow-xs ${k.iconBg}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-slate-600 truncate">{k.label}</div>
                          <div className="text-lg sm:text-xl font-black text-slate-900 leading-tight truncate">{k.value}</div>
                          <div className="text-[10px] font-bold text-emerald-600 mt-0.5">▲ {k.trend}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Main 12-Col Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  {/* Left 8 Cols */}
                  <div className="xl:col-span-8 space-y-5 min-w-0">
                    <RevenueChart totalRevenue={totalRevenueStr} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <ClassStatusDonutChart
                        totalCount={totalClassesCount}
                        completed={Math.max(1, courseList.filter((c) => c.published).length)}
                        upcoming={upcomingClasses.length}
                        cancelled={Math.max(0, courseList.filter((c) => !c.published).length)}
                      />
                      <StudentGrowthBarChart totalUsersCount={totalStudentsCount * 700} />
                    </div>

                    {/* Top Books (By Sales) */}
                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-blue-600" />
                          <h2 className="text-sm font-bold text-slate-900">Top Books (By Sales)</h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateToSection('books')}
                          className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          View All →
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400">
                              <th className="pb-2 pr-2">#</th>
                              <th className="pb-2 px-2">Book Title</th>
                              <th className="pb-2 px-2">Sales</th>
                              <th className="pb-2 pl-2 text-right">Revenue</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {topBooks.map((b, i) => (
                              <tr key={b.id} className="hover:bg-slate-50">
                                <td className="py-2.5 pr-2 font-bold text-slate-500">{i + 1}</td>
                                <td className="py-2.5 px-2">
                                  <div className="flex items-center gap-2.5">
                                    <img src={b.cover} alt={b.title} className="w-8 h-10 rounded-lg object-cover border border-slate-200 shrink-0" />
                                    <span className="font-bold text-slate-900 truncate">{b.title}</span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-2 font-semibold text-slate-700">{b.sales}</td>
                                <td className="py-2.5 pl-2 font-black text-slate-900 text-right">{b.revenue}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Right 4 Cols */}
                  <div className="xl:col-span-4 space-y-5 min-w-0">
                    {/* Quick Actions */}
                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-600" />
                        <h2 className="text-sm font-bold text-slate-900">Quick Actions</h2>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => navigateToSection('live-classes')}
                          className="p-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-slate-800 border border-sky-100 flex items-center gap-2 cursor-pointer text-left"
                        >
                          <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0"><Video className="w-3.5 h-3.5" /></span>
                          <span className="leading-tight">+ Create Live Class</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToSection('books')}
                          className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-slate-800 border border-emerald-100 flex items-center gap-2 cursor-pointer text-left"
                        >
                          <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0"><BookOpen className="w-3.5 h-3.5" /></span>
                          <span className="leading-tight">+ Add New Book</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToSection('scheduled-classes')}
                          className="p-3 rounded-xl bg-violet-50 hover:bg-violet-100 text-slate-800 border border-violet-100 flex items-center gap-2 cursor-pointer text-left"
                        >
                          <span className="w-7 h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center shrink-0"><Calendar className="w-3.5 h-3.5" /></span>
                          <span className="leading-tight">Schedule Class</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToSection('reports')}
                          className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-slate-800 border border-amber-100 flex items-center gap-2 cursor-pointer text-left"
                        >
                          <span className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0"><BarChart2 className="w-3.5 h-3.5" /></span>
                          <span className="leading-tight">View Reports</span>
                        </button>
                      </div>
                    </div>

                    {/* Recent Activities */}
                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <h2 className="text-sm font-bold text-slate-900">Recent Activities</h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateToSection('reports')}
                          className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          View All →
                        </button>
                      </div>
                      <div className="space-y-2.5">
                        {recentActivities.map((act, idx) => {
                          const Icon = act.icon;
                          return (
                            <div key={idx} className="flex items-center justify-between gap-2.5 text-xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${act.bg}`}>
                                  <Icon className="w-3.5 h-3.5" />
                                </div>
                                <span className="text-slate-700 font-medium truncate">{act.text}</span>
                              </div>
                              <span className="text-[10.5px] text-slate-400 shrink-0">{act.time}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Upcoming Classes */}
                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          <h2 className="text-sm font-bold text-slate-900">Upcoming Classes</h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateToSection('live-classes')}
                          className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          View All →
                        </button>
                      </div>
                      <div className="space-y-2.5">
                        {upcomingClasses.slice(0, 3).map((item, idx) => (
                          <div key={item.id || idx} className="p-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={['/assets/home-compass-square.jpg', '/assets/course_cosmic.png', '/assets/course_house.png'][idx % 3]}
                                alt={item.course}
                                className="w-10 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 truncate">{item.course}</div>
                                <div className="text-[10.5px] text-slate-500 truncate">{item.date} | {item.time}</div>
                              </div>
                            </div>
                            <a
                              href={item.meetingLink || '#'}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[10.5px] font-bold inline-flex items-center gap-1 shrink-0 hover:bg-blue-600 hover:text-white transition-colors"
                            >
                              <Video className="w-3 h-3" />
                              <span>Zoom</span>
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================= 2. LIVE CLASSES & SCHEDULED CLASSES ================= */}
            {(activeTab === 'live-classes' || activeTab === 'scheduled-classes') && (
              <LiveClassesPage
                courses={courseList}
                upcomingClasses={upcomingClasses}
                totalUsers={totalStudentsCount}
                onRefresh={loadAdminData}
                onNavigate={navigateToSection}
                showToast={showToast}
              />
            )}

            {/* ================= 3. CLASS RECORDINGS ================= */}
            {activeTab === 'recordings' && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PlayCircle className="w-5 h-5 text-purple-600" />
                    <h2 className="text-base font-bold text-slate-900">Class Recordings ({courseList.length})</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToSection('live-classes')}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                  >
                    + Schedule Live Class
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {courseList.map((c) => (
                    <div key={c.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                      <img src={c.image} alt={c.title} className="w-full h-36 rounded-xl object-cover border border-slate-200" />
                      <div>
                        <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold">{c.category}</span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1.5">{c.title}</h3>
                        <p className="text-xs text-slate-500">{c.sessions} • {c.schedule}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                        <a href={c.meetingLink || '#'} target="_blank" rel="noreferrer" className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
                          <span>Open Session Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourse(c);
                            setShowCourseModal(true);
                          }}
                          className="text-xs font-bold text-slate-700 hover:text-blue-600 cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= 4. BOOKS MANAGEMENT ================= */}
            {activeTab === 'books' && (
              <BooksPage
                books={bookList}
                onRefresh={loadAdminData}
                showToast={showToast}
              />
            )}

            {/* ================= 5. USERS MANAGEMENT ================= */}
            {activeTab === 'users' && (
              <UsersPage
                users={userList}
                onRefresh={loadAdminData}
                showToast={showToast}
              />
            )}

            {/* ================= 6. CATEGORIES / COURSES ================= */}
            {activeTab === 'categories' && (
              <CategoriesCoursesPage
                categories={categoryList}
                courses={courseList}
                onRefresh={loadAdminData}
                onAddCourse={() => {
                  setEditingCourse(null);
                  setShowCourseModal(true);
                }}
                onEditCourse={(c) => {
                  setEditingCourse(c);
                  setShowCourseModal(true);
                }}
                showToast={showToast}
              />
            )}

            {/* ================= 6B. CONSULTANT MANAGEMENT ================= */}
            {activeTab === 'consultants' && (
              <ConsultantsPage onNavigate={navigateToSection} showToast={showToast} />
            )}

            {/* ================= 6C. CREATE NEW CLASS ================= */}
            {activeTab === 'create-class' && (
              <CreateClassPage
                onSave={handleSaveCourse}
                onCancel={() => navigateToSection('live-classes')}
              />
            )}

            {/* ================= 6D. UPLOAD BOOK ================= */}
            {activeTab === 'upload-book' && (
              <UploadBookPage
                onSave={handleSaveBook}
                onCancel={() => navigateToSection('books')}
              />
            )}

            {/* ================= 7. REPORTS & ANALYTICS ================= */}
            {activeTab === 'reports' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {dashboardKpis.slice(0, 4).map((k) => {
                    const Icon = k.icon;
                    return (
                      <div key={k.label} className={`p-4 rounded-2xl border ${k.bg} flex items-center gap-3.5 shadow-2xs`}>
                        <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${k.iconBg}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-600 truncate">{k.label}</div>
                          <div className="text-lg sm:text-xl font-black text-slate-900 truncate">{k.value}</div>
                          <div className="text-[10.5px] font-bold text-emerald-600">▲ {k.trend}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  <div className="xl:col-span-7">
                    <RevenueChart totalRevenue={totalRevenueStr} />
                  </div>
                  <div className="xl:col-span-5 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                      <ClipboardList className="w-4 h-4 text-blue-600" />
                      <h2 className="text-sm font-bold text-slate-900">Reports Summary</h2>
                    </div>
                    {[
                      { title: 'Class Reports', sub: 'View live class & attendance reports', tab: 'live-classes', icon: Video, bg: 'bg-sky-50 text-blue-600' },
                      { title: 'Book Reports', sub: 'View book sales & download reports', tab: 'books', icon: BookOpen, bg: 'bg-purple-50 text-purple-600' },
                      { title: 'Student Reports', sub: 'View student registration & activity', tab: 'users', icon: Users, bg: 'bg-blue-50 text-blue-600' },
                      { title: 'Revenue Reports', sub: 'View earnings, orders & payments', tab: 'reports', icon: IndianRupee, bg: 'bg-amber-50 text-amber-600' },
                    ].map((r) => {
                      const Icon = r.icon;
                      return (
                        <button
                          key={r.title}
                          type="button"
                          onClick={() => navigateToSection(r.tab)}
                          className="w-full p-3 rounded-xl border border-slate-200/80 hover:border-blue-300 bg-slate-50/50 hover:bg-white flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${r.bg}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900">{r.title}</div>
                              <div className="text-[11px] text-slate-500 truncate">{r.sub}</div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-900">Top Books (Sales)</h2>
                      <button type="button" onClick={() => navigateToSection('books')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">View All →</button>
                    </div>
                    <div className="space-y-2.5">
                      {topBooks.map((b, i) => (
                        <div key={b.id} className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-bold text-slate-400">{i + 1}</span>
                            <img src={b.cover} alt={b.title} className="w-8 h-9 rounded-lg object-cover border border-slate-200 shrink-0" />
                            <span className="font-bold text-slate-900 truncate">{b.title}</span>
                          </div>
                          <span className="font-black text-slate-900 shrink-0">{b.revenue}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <ClassStatusDonutChart title="Class Performance" totalLabel="Total Classes" totalCount={totalClassesCount} />
                  <StudentGrowthBarChart totalUsersCount={totalStudentsCount * 700} />
                </div>

                <TransactionsTable transactions={transactions} />
              </div>
            )}

            {/* ================= 8. SETTINGS ================= */}
            {activeTab === 'settings' && <SettingsPage showToast={showToast} />}
          </main>
        </div>
      </div>

      {/* ================= MOBILE BOTTOM NAVIGATION BAR ================= */}
      {activeTab !== 'create-class' && activeTab !== 'upload-book' && (
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 py-1.5 pb-[calc(0.35rem+env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        {MOBILE_BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToSection(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
                isActive ? 'text-blue-600 bg-blue-50/90' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} aria-hidden="true" />
              <span className={`text-[10px] truncate ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
      )}

      {/* ================= ADD/EDIT COURSE MODAL ================= */}
      {showCourseModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create or edit course"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl">
            <CourseManagementForm
              initialCourse={editingCourse}
              onSave={handleSaveCourse}
              onCancel={() => {
                setShowCourseModal(false);
                setEditingCourse(null);
              }}
            />
          </div>
        </div>
      )}

      {/* ================= ADD/EDIT BOOK MODAL ================= */}
      {showBookModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Upload or edit book"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl">
            <BookManagementForm
              initialBook={editingBook}
              onSave={handleSaveBook}
              onCancel={() => {
                setShowBookModal(false);
                setEditingBook(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
