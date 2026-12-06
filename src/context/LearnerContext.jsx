import React, { createContext, useContext, useState, useEffect } from 'react';
import { COURSES, BOOKS } from '../data/mockData';

const LearnerContext = createContext(null);

const STORAGE_KEY = 'realvaastu_learner_state_v2';

const DEFAULT_STATE = {
  enrolledCourseIds: ['c2', 'c1'],
  courseProgress: { c2: 60, c1: 25 },
  purchasedBookIds: ['b1'],
  bookmarkedPages: { b1: [1] },
  readingProgress: { b1: 1 },
  profile: {
    name: 'Rajesh Kumar',
    initials: 'RK',
    email: 'rajesh.learner@realvaastu.in',
    phone: '+91 98450 12345',
    city: 'Bengaluru, India',
    preferredLanguage: 'English',
    liveReminders: true,
    emailUpdates: true,
  },
};

export function LearnerProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_STATE;
  });

  const [checkoutItem, setCheckoutItem] = useState(null);
  const [checkoutCallback, setCheckoutCallback] = useState(null);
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  const openCheckout = (item, onSuccess) => {
    setCheckoutItem(item);
    setCheckoutCallback(() => onSuccess || null);
  };

  const closeCheckout = () => {
    setCheckoutItem(null);
    setCheckoutCallback(null);
  };

  const completePurchase = (item) => {
    if (!item) return;
    const isCourse = Boolean(item.sessions);
    setState((prev) => {
      if (isCourse) {
        const already = prev.enrolledCourseIds.includes(item.id);
        return {
          ...prev,
          enrolledCourseIds: already
            ? prev.enrolledCourseIds
            : [...prev.enrolledCourseIds, item.id],
          courseProgress: {
            ...prev.courseProgress,
            [item.id]: prev.courseProgress[item.id] ?? 10,
          },
        };
      }
      const alreadyBook = prev.purchasedBookIds.includes(item.id);
      return {
        ...prev,
        purchasedBookIds: alreadyBook
          ? prev.purchasedBookIds
          : [...prev.purchasedBookIds, item.id],
        readingProgress: {
          ...prev.readingProgress,
          [item.id]: prev.readingProgress[item.id] ?? 1,
        },
      };
    });

    if (checkoutCallback) {
      checkoutCallback(item);
    }
  };

  const toggleBookmark = (bookId, page) => {
    setState((prev) => {
      const existing = prev.bookmarkedPages[bookId] || [];
      const updated = existing.includes(page)
        ? existing.filter((p) => p !== page)
        : [...existing, page];
      return {
        ...prev,
        bookmarkedPages: { ...prev.bookmarkedPages, [bookId]: updated },
      };
    });
  };

  const setReadingPage = (bookId, page) => {
    setState((prev) => ({
      ...prev,
      readingProgress: { ...prev.readingProgress, [bookId]: page },
    }));
  };

  const updateProfile = (patch) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const markNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const value = {
    courses: COURSES,
    books: BOOKS,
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
