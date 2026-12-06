import React, { useState } from 'react';
import { AdminSidebar, ADMIN_NAV_ITEMS } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { KpiCards } from './components/KpiCards';
import { RevenueChart } from './components/RevenueChart';
import { SalesDonutChart } from './components/SalesDonutChart';
import { TransactionsTable } from './components/TransactionsTable';
import { UpcomingClasses } from './components/UpcomingClasses';
import { CourseManagementForm } from './components/CourseManagementModal';
import { BookManagementForm } from './components/BookManagementModal';
import { COURSES, BOOKS } from '../src/data/mockData';
import { Plus, Trash2, Edit, X, CheckCircle2 } from 'lucide-react';

const REGISTERED_USERS = [
  { name: 'Rajesh K.', email: 'rajesh.k@gmail.com', phone: '+91 98450 12345', course: 'Vasthu Shastra Foundation', books: 'Vasthu Shastra Essentials', status: 'Active' },
  { name: 'Priya M.', email: 'priya.m@yahoo.com', phone: '+91 97412 89012', course: 'None', books: 'Basics of Astrology', status: 'Active' },
  { name: 'Anil S.', email: 'anil.s@outlook.com', phone: '+91 99880 34567', course: 'Fundamentals of Astrology', books: 'None', status: 'Active' },
  { name: 'Sunitha R.', email: 'sunitha.r@gmail.com', phone: '+91 94480 67890', course: 'None', books: 'Vasthu Shastra Essentials', status: 'Active' },
];

/**
 * Responsive Admin Portal supporting mobile drawer + bottom tabs,
 * stacked mobile lists/cards, and full desktop analytics workspace.
 */
export function AdminPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [courseList, setCourseList] = useState(COURSES);
  const [bookList, setBookList] = useState(BOOKS);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSaveCourse = (data) => {
    setCourseList((prev) => [
      ...prev,
      {
        id: 'c' + (prev.length + 1),
        category: 'Vasthu',
        ...data,
        sessions: '10 Sessions',
        type: 'Live Classes',
      },
    ]);
    setShowAddCourseModal(false);
    showToast(`Course "${data.title}" saved successfully!`);
  };

  const handleSaveBook = (data) => {
    setBookList((prev) => [
      ...prev,
      {
        id: 'b' + (prev.length + 1),
        category: 'Vasthu',
        ...data,
        pages: 120,
      },
    ]);
    setShowAddBookModal(false);
    showToast(`Book "${data.title}" saved successfully!`);
  };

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
    ? REGISTERED_USERS
    : REGISTERED_USERS.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.course.toLowerCase().includes(q) ||
          u.books.toLowerCase().includes(q)
      );

  return (
    <div className="min-h-dvh bg-[#F8F9FA] flex flex-col font-sans text-slate-900 overflow-x-hidden">
      <div className="flex-1 flex min-w-0">
        {/* Responsive Sidebar (desktop rail + mobile drawer) */}
        <AdminSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          <AdminHeader
            activeTab={activeTab}
            onOpenMenu={() => setMobileMenuOpen(true)}
            drawerOpen={mobileMenuOpen}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <main className="p-4 sm:p-6 pb-24 lg:pb-8 space-y-4 sm:space-y-6 max-w-[1600px] w-full mx-auto">
            {toastMessage && (
              <div
                role="status"
                className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#047857] text-xs font-bold flex items-center justify-between gap-2 shadow-xs"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{toastMessage}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setToastMessage('')}
                  aria-label="Dismiss notification"
                  className="p-1 hover:bg-emerald-100 rounded-lg cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* ================= VIEW 1: DASHBOARD ================= */}
            {activeTab === 'dashboard' && (
              <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                <KpiCards />

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
                  {/* Left 8 Cols: Charts & Operations */}
                  <div className="xl:col-span-8 space-y-4 sm:space-y-6 min-w-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      <RevenueChart />
                      <SalesDonutChart />
                    </div>

                    <TransactionsTable
                      searchQuery={searchQuery}
                      onViewAll={() => setActiveTab('transactions')}
                    />

                    <UpcomingClasses onViewAll={() => setActiveTab('classes')} />
                  </div>

                  {/* Right 4 Cols: Course & Book Quick Forms */}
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
                    <p className="text-xs text-slate-500">Manage live batches, schedules, meeting links and pricing</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddCourseModal(true)}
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
                        <div className="min-w-0">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#047857]">
                            {c.category}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 mt-2">{c.title}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">{c.sessions} • {c.type}</p>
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

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setShowAddCourseModal(true)}
                          aria-label={`Edit ${c.title}`}
                          className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCourseList(courseList.filter((item) => item.id !== c.id))}
                          aria-label={`Delete ${c.title}`}
                          className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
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
                    <p className="text-xs text-slate-500">Manage DRM-protected publications, upload PDFs, and set pricing</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddBookModal(true)}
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
                        <div className="min-w-0">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800">
                            {b.category}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 mt-2">{b.title}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">By {b.author}</p>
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

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setShowAddBookModal(true)}
                          aria-label={`Edit ${b.title}`}
                          className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookList(bookList.filter((item) => item.id !== b.id))}
                          aria-label={`Delete ${b.title}`}
                          className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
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
                    <p className="text-xs text-slate-500">4,532 Total registered learners and active enrollments</p>
                  </div>
                </div>

                {filteredUsers.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">No matching learners found.</p>
                ) : (
                  <>
                    {/* Mobile User Cards */}
                    <div className="md:hidden space-y-2.5">
                      {filteredUsers.map((u, i) => (
                        <div key={i} className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2">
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

                    {/* Desktop Users Table */}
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
                            <tr key={i} className="hover:bg-slate-50">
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
                    <SalesDonutChart />
                  </div>
                )}
                <TransactionsTable searchQuery={searchQuery} />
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
      {showAddCourseModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create or edit course"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl">
            <CourseManagementForm
              onSave={handleSaveCourse}
              onCancel={() => setShowAddCourseModal(false)}
            />
          </div>
        </div>
      )}

      {/* ================= ADD/EDIT BOOK MODAL ================= */}
      {showAddBookModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Upload or edit book"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl">
            <BookManagementForm
              onSave={handleSaveBook}
              onCancel={() => setShowAddBookModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
