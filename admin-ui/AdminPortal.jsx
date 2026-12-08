import React, { useState, useEffect, useCallback } from 'react';
import { AdminSidebar, ADMIN_NAV_ITEMS } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { KpiCards } from './components/KpiCards';
import { RevenueChart } from './components/RevenueChart';
import { SalesDonutChart } from './components/SalesDonutChart';
import { TransactionsTable } from './components/TransactionsTable';
import { UpcomingClasses } from './components/UpcomingClasses';
import { CourseManagementForm } from './components/CourseManagementModal';
import { BookManagementForm } from './components/BookManagementModal';
import { apiFetch, getAdminToken, setAdminToken, subscribeCatalogEvents } from '../src/lib/api';
import { Plus, Trash2, Edit, X, CheckCircle2, AlertCircle, Lock, Eye, EyeOff, LogOut } from 'lucide-react';

/**
 * Responsive Admin Portal with JWT authentication, real database CRUD,
 * AWS S3 media uploads, publish/unpublish controls, and live SSE sync.
 */
export function AdminPortal() {
  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('admin@realvaastu.in');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [courseList, setCourseList] = useState([]);
  const [bookList, setBookList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(undefined);
  const [transactions, setTransactions] = useState(undefined);
  const [upcomingClasses, setUpcomingClasses] = useState(undefined);

  const [editingCourse, setEditingCourse] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [showBookModal, setShowBookModal] = useState(false);

  const [toast, setToast] = useState({ message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'success' }), 3500);
  };

  const loadAdminData = useCallback(async () => {
    try {
      const [dashRes, coursesRes, booksRes, usersRes] = await Promise.all([
        apiFetch('/api/admin/dashboard', { auth: true }),
        apiFetch('/api/admin/courses', { auth: true }),
        apiFetch('/api/admin/books', { auth: true }),
        apiFetch('/api/admin/users', { auth: true }),
      ]);
      setDashboardStats(dashRes.stats);
      setTransactions(dashRes.recentTransactions);
      setUpcomingClasses(dashRes.upcomingClasses);
      setCourseList(coursesRes.courses || []);
      setBookList(booksRes.books || []);
      setUserList(usersRes.users || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setAdminToken('');
        setAdminUser(null);
      } else {
        showToast(err.message || 'Failed to load admin data.', 'error');
      }
    }
  }, []);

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
  };

  const handleToggleCoursePublish = async (course) => {
    try {
      await apiFetch(`/api/admin/courses/${course.id}/publish`, {
        method: 'PATCH',
        auth: true,
        body: { published: !course.published },
      });
      showToast(`"${course.title}" is now ${!course.published ? 'Published' : 'Unpublished (Draft)'}.`);
      await loadAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to update publish status.', 'error');
    }
  };

  const handleDeleteCourse = async (course) => {
    try {
      await apiFetch(`/api/admin/courses/${course.id}`, {
        method: 'DELETE',
        auth: true,
      });
      showToast(`Course "${course.title}" deleted.`);
      await loadAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to delete course.', 'error');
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
  };

  const handleToggleBookPublish = async (book) => {
    try {
      await apiFetch(`/api/admin/books/${book.id}/publish`, {
        method: 'PATCH',
        auth: true,
        body: { published: !book.published },
      });
      showToast(`"${book.title}" is now ${!book.published ? 'Published' : 'Unpublished (Draft)'}.`);
      await loadAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to update publish status.', 'error');
    }
  };

  const handleDeleteBook = async (book) => {
    try {
      await apiFetch(`/api/admin/books/${book.id}`, {
        method: 'DELETE',
        auth: true,
      });
      showToast(`Book "${book.title}" deleted.`);
      await loadAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to delete book.', 'error');
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-dvh bg-[#F8F9FA] flex items-center justify-center text-sm text-slate-600 font-semibold">
        Verifying admin session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="min-h-dvh bg-[#F8F9FA] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">RealVaastu Admin Portal</h1>
              <p className="text-xs text-slate-500">Sign in to manage courses, books, S3 media & live sync</p>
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
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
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
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-[#047857]"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl font-bold shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In to Admin Portal'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const q = searchQuery.trim().toLowerCase();
  const filteredCourses = !q
    ? courseList
    : courseList.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          (c.category && c.category.toLowerCase().includes(q))
      );

  const filteredBooks = !q
    ? bookList
    : bookList.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          (b.category && b.category.toLowerCase().includes(q))
      );

  const filteredUsers = !q
    ? userList
    : userList.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.course.toLowerCase().includes(q) ||
          u.books.toLowerCase().includes(q)
      );

  return (
    <div className="min-h-dvh bg-[#F8F9FA] flex flex-col font-sans text-slate-900 overflow-x-hidden">
      <div className="flex-1 flex min-w-0">
        <AdminSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <AdminHeader
            activeTab={activeTab}
            onOpenMenu={() => setMobileMenuOpen(true)}
            drawerOpen={mobileMenuOpen}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <div className="px-4 sm:px-6 pt-2 flex items-center justify-end gap-3 text-xs text-slate-500 max-w-[1600px] w-full mx-auto">
            <span>Signed in as <strong className="text-slate-800">{adminUser.email}</strong></span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>

          <main className="p-4 sm:p-6 pb-24 lg:pb-8 space-y-4 sm:space-y-6 max-w-[1600px] w-full mx-auto">
            {toast.message && (
              <div
                role="status"
                className={`px-4 py-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 shadow-xs ${
                  toast.type === 'error'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-emerald-50 border-emerald-200 text-[#047857]'
                }`}
              >
                <span className="flex items-center gap-2">
                  {toast.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{toast.message}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setToast({ message: '', type: 'success' })}
                  aria-label="Dismiss notification"
                  className="p-1 hover:bg-black/5 rounded-lg cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* ================= VIEW 1: DASHBOARD ================= */}
            {activeTab === 'dashboard' && (
              <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                <KpiCards stats={dashboardStats} />

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
                  <div className="xl:col-span-8 space-y-4 sm:space-y-6 min-w-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      <RevenueChart />
                      <SalesDonutChart stats={dashboardStats} />
                    </div>

                    <TransactionsTable
                      searchQuery={searchQuery}
                      transactions={transactions}
                      onViewAll={() => setActiveTab('transactions')}
                    />

                    <UpcomingClasses
                      upcomingClasses={upcomingClasses}
                      onViewAll={() => setActiveTab('classes')}
                    />
                  </div>

                  <div className="xl:col-span-4 space-y-4 sm:space-y-6 min-w-0">
                    <CourseManagementForm onSave={handleSaveCourse} onCancel={() => {}} />
                    <BookManagementForm onSave={handleSaveBook} onCancel={() => {}} />
                  </div>
                </div>
              </div>
            )}

            {/* ================= VIEW 2: CLASSES MANAGEMENT ================= */}
            {activeTab === 'classes' && (
              <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">Course &amp; Class Management</h2>
                    <p className="text-xs text-slate-500">Manage live batches, schedules, S3 covers, publish status and pricing</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCourse(null);
                      setShowCourseModal(true);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Create New Class</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {filteredCourses.map((c) => (
                    <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <img
                            src={c.image}
                            alt={c.title}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#047857]">
                                {c.category}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.published ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                                {c.published ? 'Published' : 'Draft'}
                              </span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-900 mt-1.5 truncate">{c.title}</h3>
                            <p className="text-xs text-slate-500 mt-0.5">{c.sessions} • {c.type}</p>
                          </div>
                        </div>
                        <span className="text-base font-black text-slate-900 shrink-0">
                          ₹{Number(c.price).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 space-y-1">
                        <div className="font-semibold text-slate-800">Meeting Room:</div>
                        <a
                          href={c.meetingLink || 'https://meet.realvaastu.in/demo'}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#047857] truncate block hover:underline"
                        >
                          {c.meetingLink || 'https://meet.realvaastu.in/demo'}
                        </a>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => handleToggleCoursePublish(c)}
                          className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1 cursor-pointer"
                        >
                          {c.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{c.published ? 'Unpublish' : 'Publish'}</span>
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourse(c);
                              setShowCourseModal(true);
                            }}
                            aria-label={`Edit ${c.title}`}
                            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 cursor-pointer"
                          >
                            <Edit className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(c)}
                            aria-label={`Delete ${c.title}`}
                            className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= VIEW 3: BOOKS MANAGEMENT ================= */}
            {activeTab === 'books' && (
              <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">Digital Book Inventory</h2>
                    <p className="text-xs text-slate-500">Manage publications, upload PDFs & covers to S3, and set pricing</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBook(null);
                      setShowBookModal(true);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Upload New Book</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {filteredBooks.map((b) => (
                    <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <img
                            src={b.cover}
                            alt={b.title}
                            className="w-11 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800">
                                {b.category}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${b.published ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                                {b.published ? 'Published' : 'Draft'}
                              </span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-900 mt-1.5 truncate">{b.title}</h3>
                            <p className="text-xs text-slate-500 mt-0.5">By {b.author}</p>
                          </div>
                        </div>
                        <span className="text-base font-black text-slate-900 shrink-0">
                          ₹{Number(b.price).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 space-y-1">
                        <div className="font-semibold text-slate-800">PDF File:</div>
                        <div className="text-slate-500 font-mono text-[11px] truncate">
                          {b.fileName || 'document.pdf'}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => handleToggleBookPublish(b)}
                          className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1 cursor-pointer"
                        >
                          {b.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{b.published ? 'Unpublish' : 'Publish'}</span>
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBook(b);
                              setShowBookModal(true);
                            }}
                            aria-label={`Edit ${b.title}`}
                            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 cursor-pointer"
                          >
                            <Edit className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBook(b)}
                            aria-label={`Delete ${b.title}`}
                            className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= VIEW 4: USERS & ENROLLMENTS ================= */}
            {activeTab === 'users' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4 animate-in fade-in duration-200">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">Registered Learners</h2>
                    <p className="text-xs text-slate-500">{userList.length} Total registered learners and active enrollments</p>
                  </div>
                </div>

                {filteredUsers.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">No matching learners found.</p>
                ) : (
                  <>
                    <div className="md:hidden space-y-2.5">
                      {filteredUsers.map((u, i) => (
                        <div key={u.id || i} className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-slate-900">{u.name}</h3>
                              <p className="text-[11px] text-slate-600 truncate">{u.email}</p>
                              <p className="text-[10px] text-slate-400">{u.phone}</p>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#047857] shrink-0">
                              {u.status}
                            </span>
                          </div>
                          <div className="pt-2 border-t border-slate-200/70 grid grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-slate-400 block">Enrolled Course</span>
                              <span className="font-semibold text-emerald-800">{u.course}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">Books</span>
                              <span className="text-slate-700 font-medium">{u.books}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase">
                            <th className="pb-3">Learner Name</th>
                            <th className="pb-3">Contact</th>
                            <th className="pb-3">Enrolled Course</th>
                            <th className="pb-3">Purchased Books</th>
                            <th className="pb-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredUsers.map((u, i) => (
                            <tr key={u.id || i} className="hover:bg-slate-50">
                              <td className="py-3 font-bold text-slate-900">{u.name}</td>
                              <td className="py-3 text-slate-600">
                                {u.email}
                                <br />
                                <span className="text-[10px] text-slate-400">{u.phone}</span>
                              </td>
                              <td className="py-3 font-semibold text-emerald-800">{u.course}</td>
                              <td className="py-3 text-slate-700">{u.books}</td>
                              <td className="py-3">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#047857]">
                                  {u.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ================= VIEW 5: TRANSACTIONS & REPORTS ================= */}
            {(activeTab === 'transactions' || activeTab === 'reports') && (
              <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                {activeTab === 'reports' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    <RevenueChart />
                    <SalesDonutChart stats={dashboardStats} />
                  </div>
                )}
                <TransactionsTable searchQuery={searchQuery} transactions={transactions} />
              </div>
            )}
          </main>
        </div>
      </div>

      {/* ================= MOBILE BOTTOM NAVIGATION BAR ================= */}
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 py-1.5 pb-[calc(0.35rem+env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
                isActive ? 'text-[#047857] bg-emerald-50/90' : 'text-slate-500 hover:text-slate-900'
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
