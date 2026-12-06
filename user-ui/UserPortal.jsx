import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, Smartphone } from 'lucide-react';
import { MobileFrame } from './components/MobileFrame';
import { Screen1Home } from './components/Screen1Home';
import { Screen2Explore } from './components/Screen2Explore';
import { Screen3CourseDetail } from './components/Screen3CourseDetail';
import { Screen4MyClasses } from './components/Screen4MyClasses';
import { Screen5BookStore } from './components/Screen5BookStore';
import { Screen6ReadBook } from './components/Screen6ReadBook';
import { ScreenProfile } from './components/ScreenProfile';
import { ScreenGalleryView } from './components/ScreenGalleryView';
import { CheckoutModal } from './components/CheckoutModal';
import { COURSES, BOOKS } from '../src/data/mockData';

const SCREEN_ALIASES = {
  home: 'home',
  classes: 'classes',
  explore: 'classes',
  detail: 'detail',
  coursedetail: 'detail',
  mylearning: 'mylearning',
  myclasses: 'mylearning',
  books: 'books',
  bookstore: 'books',
  reader: 'reader',
  readbook: 'reader',
  profile: 'profile',
};

export function UserPortal() {
  const initialParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialScreen = SCREEN_ALIASES[initialParams?.get('screen')] || 'home';
  const initialView = initialParams?.get('view') === 'gallery' ? 'gallery' : 'single';

  const [activeScreen, setActiveScreen] = useState(initialScreen);
  const [viewMode, setViewMode] = useState(initialView); // 'single' | 'gallery'
  const [selectedCourse, setSelectedCourse] = useState(COURSES[1]);
  const [selectedBook, setSelectedBook] = useState(BOOKS[0]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState(['c2', 'c1']);
  const [newlyEnrolledIds, setNewlyEnrolledIds] = useState([]);
  const [purchasedBookIds, setPurchasedBookIds] = useState(
    BOOKS.filter((b) => b.purchased).map((b) => b.id)
  );
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const navigate = (target, payload) => {
    const normalized = SCREEN_ALIASES[target] || 'home';
    if (normalized === 'detail' && payload) {
      setSelectedCourse(payload);
    }
    if (normalized === 'reader' && payload) {
      setSelectedBook(payload);
    }
    setActiveScreen(normalized);
  };

  const getNavTab = () => {
    if (activeScreen === 'home') return 'home';
    if (activeScreen === 'classes' || activeScreen === 'detail') return 'classes';
    if (activeScreen === 'books' || activeScreen === 'reader') return 'books';
    if (activeScreen === 'mylearning') return 'mylearning';
    if (activeScreen === 'profile') return 'profile';
    return 'home';
  };

  const handlePaymentSuccess = (item) => {
    if (item.sessions) {
      setEnrolledCourseIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      setNewlyEnrolledIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      setSelectedCourse(item);
      setActiveScreen('mylearning');
      showToast(`Enrolled in ${item.title}`);
    } else {
      setPurchasedBookIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      setSelectedBook(item);
      setActiveScreen('reader');
      showToast(`${item.title} unlocked in My Book`);
    }
  };

  const navTab = getNavTab();
  const statusBarTone = activeScreen === 'home' ? 'light' : 'green';

  return (
    <div className="min-h-screen bg-[#F4EFE6] text-[#141916] flex flex-col items-center justify-center font-sans p-0 sm:p-5 select-none">
      {/* Top Demo Navigation Controls */}
      <header className="w-full max-w-5xl hidden sm:flex items-center justify-between mb-3.5 text-xs text-slate-700 font-semibold px-2 gap-3">
        <div className="flex items-center gap-2 font-bold text-[#0E4B28] shrink-0">
          <span className="w-2 h-2 rounded-full bg-[#0F5A2E] animate-pulse" />
          <span>RealVaastu App</span>
        </div>

        {/* Screen Quick Jump Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10.5px] font-bold">
          {[
            { id: 'home', label: '1. Home' },
            { id: 'classes', label: '2. Classes' },
            { id: 'detail', label: '3. Detail' },
            { id: 'mylearning', label: '4. My Classes' },
            { id: 'books', label: '5. Books' },
            { id: 'reader', label: '6. Reader' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                setViewMode('single');
                setActiveScreen(btn.id);
              }}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                viewMode === 'single' && activeScreen === btn.id
                  ? 'bg-[#0F5A2E] text-white shadow-2xs'
                  : 'bg-white/80 text-slate-700 border border-[#E2DACB] hover:border-[#0F5A2E]/40'
              }`}
            >
              {btn.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'single' ? 'gallery' : 'single'))}
            className={`px-2.5 py-1 rounded-full flex items-center gap-1 transition-colors cursor-pointer ${
              viewMode === 'gallery'
                ? 'bg-[#0E4B28] text-white shadow-2xs'
                : 'bg-white/80 text-[#0E4B28] border border-[#C6E1CF] hover:bg-[#E8F3EC]'
            }`}
          >
            {viewMode === 'gallery' ? (
              <>
                <Smartphone className="w-3 h-3" />
                <span>Single View</span>
              </>
            ) : (
              <>
                <LayoutGrid className="w-3 h-3" />
                <span>All 6 Screens</span>
              </>
            )}
          </button>

          <Link
            to="/admin"
            className="ml-1 px-2.5 py-1 rounded-full bg-white/80 border border-[#E2DACB] text-[#0E4B28] hover:bg-[#E8F3EC] transition-colors"
          >
            Admin ↗
          </Link>
        </div>
      </header>

      {viewMode === 'gallery' ? (
        <div className="w-full max-w-full px-3">
          <ScreenGalleryView
            onSelectScreen={(target, payload) => {
              setViewMode('single');
              navigate(target, payload);
            }}
          />
        </div>
      ) : (
        <div className="relative w-full sm:w-auto flex justify-center">
          <MobileFrame
            currentTab={navTab}
            onTabChange={(tab) => navigate(tab)}
            statusBarTone={statusBarTone}
            hideBottomNav={activeScreen === 'reader'}
          >
            {activeScreen === 'home' && (
              <Screen1Home
                onNavigate={navigate}
                onSelectCourse={setSelectedCourse}
                onSelectBook={setSelectedBook}
                enrolledCourseIds={enrolledCourseIds}
                purchasedBookIds={purchasedBookIds}
                onMenuClick={() => navigate('profile')}
                onNotificationClick={() =>
                  showToast('Live class "Vasthu Shastra Foundation" starts at 7:00 PM today.')
                }
              />
            )}
            {activeScreen === 'classes' && (
              <Screen2Explore
                onNavigate={navigate}
                onSelectCourse={setSelectedCourse}
              />
            )}
            {activeScreen === 'detail' && (
              <Screen3CourseDetail
                course={selectedCourse}
                onNavigate={navigate}
                isEnrolled={newlyEnrolledIds.includes(selectedCourse?.id)}
                onEnroll={(course) => setCheckoutItem(course)}
              />
            )}
            {activeScreen === 'mylearning' && (
              <Screen4MyClasses
                onNavigate={navigate}
                onSelectCourse={setSelectedCourse}
                enrolledCourseIds={enrolledCourseIds}
                onNotificationClick={() =>
                  showToast('2 upcoming live sessions scheduled this week.')
                }
              />
            )}
            {activeScreen === 'books' && (
              <Screen5BookStore
                onNavigate={navigate}
                onSelectBook={setSelectedBook}
                purchasedBookIds={purchasedBookIds}
                onBuyBook={(book) => setCheckoutItem(book)}
                onNotificationClick={() =>
                  showToast('New edition of Vasthu Shastra Essentials is ready to read.')
                }
              />
            )}
            {activeScreen === 'reader' && (
              <Screen6ReadBook
                key={selectedBook?.id || 'b1'}
                book={selectedBook}
                onNavigate={navigate}
              />
            )}
            {activeScreen === 'profile' && (
              <ScreenProfile
                onNavigate={navigate}
                enrolledCount={enrolledCourseIds.length}
                purchasedCount={purchasedBookIds.length}
              />
            )}

            {/* In-screen toast notification */}
            {toastMsg && (
              <div className="absolute bottom-3 left-3 right-3 z-40 px-3 py-2 rounded-xl bg-[#0E4B28] text-white text-[10.5px] font-semibold shadow-lg text-center">
                {toastMsg}
              </div>
            )}
          </MobileFrame>
        </div>
      )}

      {/* Checkout Modal for Course Enrollment & Book Purchase */}
      <CheckoutModal
        isOpen={Boolean(checkoutItem)}
        onClose={() => setCheckoutItem(null)}
        item={checkoutItem}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
