import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { COURSES as FALLBACK_COURSES, BOOKS as FALLBACK_BOOKS } from '../data/mockData';
import { INITIAL_CONSULTANTS } from '../data/categoriesAndConsultants';
import { apiFetch, subscribeCatalogEvents } from '../lib/api';

const LearnerContext = createContext(null);
const LEARNER_TOKEN_KEY = 'rv_learner_token';
const LEARNER_USER_ID_KEY = 'rv_learner_user_id';
const CONSULTANTS_KEY = 'rv_consultants_v1';
const CART_KEY = 'rv_cart_v1';

const DEFAULT_PROFILE = {
  name: 'Rajesh Kumar',
  initials: 'RK',
  email: 'rajesh.learner@realvaastu.in',
  phone: '+91 98450 12345',
  city: 'Bengaluru, India',
  preferredLanguage: 'English',
  liveReminders: true,
  emailUpdates: true,
};

export function LearnerProvider({ children }) {
  const [courses, setCourses] = useState(FALLBACK_COURSES);
  const [books, setBooks] = useState(FALLBACK_BOOKS);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [consultants, setConsultants] = useState(() => {
    try {
      const saved = localStorage.getItem(CONSULTANTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_CONSULTANTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(CONSULTANTS_KEY, JSON.stringify(consultants));
    } catch {
      // Ignore storage errors
    }
  }, [consultants]);

  const addConsultant = useCallback((consultant) => {
    setConsultants((prev) => [
      {
        ...consultant,
        id: `con-${Date.now()}`,
        rating: consultant.rating ?? 4.9,
        reviewsCount: consultant.reviewsCount ?? 120,
        bookingsCount: consultant.bookingsCount ?? 0,
        online: true,
        active: consultant.active ?? true,
      },
      ...prev,
    ]);
  }, []);

  const updateConsultant = useCallback((id, patch) => {
    setConsultants((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const deleteConsultant = useCallback((id) => {
    setConsultants((prev) => prev.filter((c) => c.id !== id));
  }, []);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  const [learnerToken, setLearnerToken] = useState(() => {
    try {
      return localStorage.getItem(LEARNER_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [userId, setUserId] = useState(() => {
    try {
      return localStorage.getItem(LEARNER_USER_ID_KEY) || 'u1';
    } catch {
      return 'u1';
    }
  });

  const [state, setState] = useState({
    enrolledCourseIds: ['c2', 'c1'],
    courseProgress: { c2: 60, c1: 25 },
    purchasedBookIds: ['b1'],
    bookmarkedPages: { b1: [1] },
    readingProgress: { b1: 1 },
    profile: DEFAULT_PROFILE,
  });

  const [checkoutItem, setCheckoutItem] = useState(null);
  const [checkoutCallback, setCheckoutCallback] = useState(null);
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  const addToCart = useCallback((item, itemType) => {
    if (!item?.id) return;
    const resolvedType = itemType || item.itemType || (item.sessions ? 'course' : 'book');
    setCartItems((prev) => {
      if (prev.some((c) => c.id === item.id && c.itemType === resolvedType)) return prev;
      return [
        ...prev,
        {
          id: item.id,
          itemType: resolvedType,
          title: item.title,
          price: Number(item.price || 0),
          image: item.image || item.cover || '',
          subtitle: item.sessions ? `${item.sessions} • ${item.type || 'Live Classes'}` : `By ${item.author || 'RealVaastu'}`,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((id, itemType) => {
    setCartItems((prev) =>
      prev.filter((c) => !(c.id === id && (!itemType || c.itemType === itemType)))
    );
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const isInCart = useCallback(
    (id, itemType) => cartItems.some((c) => c.id === id && (!itemType || c.itemType === itemType)),
    [cartItems]
  );
  const [notifications, setNotifications] = useState([
    {
      id: 'n1',
      title: 'Live Class Starting Today',
      body: 'Vasthu Shastra Foundation • Session 4 begins at 7:00 PM.',
      time: 'Today',
      unread: true,
      to: '/my-classes',
    },
    {
      id: 'n2',
      title: 'Book Unlocked',
      body: 'Vasthu Shastra Essentials is ready in your In-App Reader.',
      time: 'Yesterday',
      unread: false,
      to: '/reader/b1',
    },
  ]);

  const fetchCatalog = useCallback(async () => {
    try {
      const [coursesRes, booksRes, upcomingRes, consultantsRes] = await Promise.all([
        apiFetch('/api/courses'),
        apiFetch('/api/books'),
        apiFetch('/api/upcoming-classes'),
        apiFetch('/api/consultants').catch(() => ({})),
      ]);
      if (Array.isArray(coursesRes.courses)) {
        setCourses(coursesRes.courses);
      }
      if (Array.isArray(booksRes.books)) {
        setBooks(booksRes.books);
      }
      if (Array.isArray(upcomingRes.upcomingClasses)) {
        setUpcomingClasses(upcomingRes.upcomingClasses);
      }
      if (Array.isArray(consultantsRes.consultants) && consultantsRes.consultants.length > 0) {
        setConsultants(consultantsRes.consultants);
      }
      setCatalogError('');
    } catch (err) {
      setCatalogError(err.message || 'Unable to load catalog from server.');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  const fetchLearnerState = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await apiFetch(`/api/learner/state?userId=${encodeURIComponent(userId)}`);
      setState((prev) => ({
        enrolledCourseIds: data.enrolledCourseIds || prev.enrolledCourseIds,
        courseProgress: data.courseProgress || prev.courseProgress,
        purchasedBookIds: data.purchasedBookIds || prev.purchasedBookIds,
        bookmarkedPages: data.bookmarkedPages || prev.bookmarkedPages,
        readingProgress: data.readingProgress || prev.readingProgress,
        profile: data.profile || prev.profile,
      }));
    } catch {
      // Keep current state if backend is unreachable
    }
  }, [userId]);

  const setAuthSession = useCallback((token, user) => {
    try {
      localStorage.setItem(LEARNER_TOKEN_KEY, token || '');
      if (user?.id) localStorage.setItem(LEARNER_USER_ID_KEY, user.id);
    } catch {
      // Ignore storage errors
    }
    setLearnerToken(token || '');
    if (user?.id) setUserId(user.id);
    if (user) {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...user },
      }));
    }
  }, []);

  const logoutLearner = useCallback(() => {
    try {
      localStorage.removeItem(LEARNER_TOKEN_KEY);
      localStorage.removeItem(LEARNER_USER_ID_KEY);
    } catch {
      // Ignore
    }
    setLearnerToken('');
    setUserId('');
    setState({
      enrolledCourseIds: [],
      courseProgress: {},
      purchasedBookIds: [],
      bookmarkedPages: {},
      readingProgress: {},
      profile: {
        ...DEFAULT_PROFILE,
        name: 'Guest Learner',
        initials: 'GL',
        email: 'Sign in to access your account',
      },
    });
  }, []);

  useEffect(() => {
    fetchCatalog();
    fetchLearnerState();
    const unsubscribe = subscribeCatalogEvents((ev) => {
      if (!ev?.dashboardOnly) {
        fetchCatalog();
      }
    });

    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchCatalog();
      }
    };
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
    const pollId = setInterval(fetchCatalog, 15000);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      clearInterval(pollId);
    };
  }, [fetchCatalog, fetchLearnerState]);

  const openCheckout = (item, onSuccess) => {
    setCheckoutItem(item);
    setCheckoutCallback(() => onSuccess || null);
  };

  const closeCheckout = () => {
    setCheckoutItem(null);
    setCheckoutCallback(null);
  };

  const completePurchase = async (item, meta = {}) => {
    if (!item) return;
    const isCourse = Boolean(item.sessions);
    try {
      if (!meta.verified) {
        await apiFetch('/api/learner/purchase', {
          method: 'POST',
          body: {
            userId: 'u1',
            itemType: isCourse ? 'course' : 'book',
            itemId: item.id,
            mode: 'Razorpay',
          },
        });
      }
      await fetchLearnerState();
      await fetchCatalog();
      setCartItems((prev) => prev.filter((c) => c.id !== item.id));
      if (checkoutCallback) {
        checkoutCallback(item);
      }
    } catch (err) {
      console.error('Purchase failed:', err);
      throw err;
    }
  };

  const toggleBookmark = async (bookId, page) => {
    const existing = state.bookmarkedPages[bookId] || [];
    const updated = existing.includes(page)
      ? existing.filter((p) => p !== page)
      : [...existing, page];

    setState((prev) => ({
      ...prev,
      bookmarkedPages: { ...prev.bookmarkedPages, [bookId]: updated },
    }));

    try {
      await apiFetch('/api/learner/bookmarks', {
        method: 'PUT',
        body: { userId: 'u1', bookId, bookmarks: updated },
      });
    } catch {
      // Non-blocking bookmark sync
    }
  };

  const setReadingPage = async (bookId, page) => {
    setState((prev) => ({
      ...prev,
      readingProgress: { ...prev.readingProgress, [bookId]: page },
    }));
    try {
      await apiFetch('/api/learner/reading-progress', {
        method: 'PUT',
        body: { userId: 'u1', bookId, page },
      });
    } catch {
      // Non-blocking progress sync
    }
  };

  const updateProfile = async (patch) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
    try {
      await apiFetch('/api/learner/profile', {
        method: 'PUT',
        body: { userId: 'u1', ...patch },
      });
    } catch {
      // Non-blocking profile sync
    }
  };

  const markNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const value = {
    courses,
    books,
    upcomingClasses,
    loadingCatalog,
    catalogError,
    refreshCatalog: fetchCatalog,
    enrolledCourseIds: state.enrolledCourseIds,
    courseProgress: state.courseProgress,
    purchasedBookIds: state.purchasedBookIds,
    bookmarkedPages: state.bookmarkedPages,
    readingProgress: state.readingProgress,
    profile: state.profile,
    notifications,
    unreadCount: notifications.filter((n) => n.unread).length,
    markNotificationsRead,
    checkoutItem,
    openCheckout,
    closeCheckout,
    completePurchase,
    toggleBookmark,
    setReadingPage,
    updateProfile,
    isAuthenticated: Boolean(learnerToken),
    userId,
    setAuthSession,
    logoutLearner,
    consultants,
    addConsultant,
    updateConsultant,
    deleteConsultant,
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
    isInCart,
  };

  return <LearnerContext.Provider value={value}>{children}</LearnerContext.Provider>;
}

export function useLearner() {
  const ctx = useContext(LearnerContext);
  if (!ctx) {
    throw new Error('useLearner must be used within LearnerProvider');
  }
  return ctx;
}
