import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import { apiRequest } from '../services/api';
import { registerForPushNotificationsAsync } from '../notifications/pushService';
import type {
  Course,
  Book,
  Consultant,
  UserProfile,
  AppNotification,
} from '../types/models';

const STORAGE_TOKEN = 'rv_mobile_token';
const STORAGE_USER_ID = 'rv_mobile_user_id';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Rajesh Kumar',
  initials: 'RK',
  email: 'rajesh.learner@realvaastu.in',
  phone: '+91 98450 12345',
  city: 'Bengaluru, India',
  preferredLanguage: 'English',
  liveReminders: true,
  emailUpdates: true,
};

interface AppContextValue {
  courses: Course[];
  books: Book[];
  consultants: Consultant[];
  enrolledCourseIds: string[];
  courseProgress: Record<string, number>;
  purchasedBookIds: string[];
  bookmarkedPages: Record<string, number[]>;
  readingProgress: Record<string, number>;
  profile: UserProfile;
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  error: string;
  userId: string;
  token: string;
  isAuthenticated: boolean;
  expoPushToken: string | null;
  refreshAll: () => Promise<void>;
  setAuthSession: (token: string, user: Partial<UserProfile> & { id?: string }) => Promise<void>;
  logout: () => Promise<void>;
  purchaseItem: (itemType: 'course' | 'book' | 'consultation', itemId: string) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  toggleBookmark: (bookId: string, page: number) => Promise<void>;
  setReadingPage: (bookId: string, page: number) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [courseProgress, setCourseProgress] = useState<Record<string, number>>({});
  const [purchasedBookIds, setPurchasedBookIds] = useState<string[]>([]);
  const [bookmarkedPages, setBookmarkedPages] = useState<Record<string, number[]>>({});
  const [readingProgress, setReadingProgress] = useState<Record<string, number>>({});
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [token, setToken] = useState('');
  const [userId, setUserId] = useState('u1');
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(STORAGE_TOKEN),
      AsyncStorage.getItem(STORAGE_USER_ID),
    ])
      .then(([savedToken, savedUid]) => {
        if (savedToken) setToken(savedToken);
        if (savedUid) setUserId(savedUid);
      })
      .catch(() => {});
  }, []);

  const refreshAll = useCallback(async (overrideUserId?: string) => {
    const activeUid = overrideUserId !== undefined ? overrideUserId : userId;
    try {
      setError('');
      const [coursesRes, booksRes, consultantsRes] = await Promise.all([
        apiRequest<{ courses: Course[] }>('/api/courses'),
        apiRequest<{ books: Book[] }>('/api/books'),
        apiRequest<{ consultants: Consultant[] }>('/api/consultants'),
      ]);

      setCourses(coursesRes.courses || []);
      setBooks(booksRes.books || []);
      setConsultants(consultantsRes.consultants || []);

      if (activeUid) {
        const [stateRes, notifRes] = await Promise.all([
          apiRequest<{
            enrolledCourseIds: string[];
            courseProgress: Record<string, number>;
            purchasedBookIds: string[];
            bookmarkedPages: Record<string, number[]>;
            readingProgress: Record<string, number>;
            profile: UserProfile | null;
          }>(`/api/learner/state?userId=${encodeURIComponent(activeUid)}`),
          apiRequest<{ notifications: AppNotification[]; unreadCount: number }>(
            `/api/notifications?userId=${encodeURIComponent(activeUid)}`
          ),
        ]);
        setEnrolledCourseIds(stateRes.enrolledCourseIds || []);
        setCourseProgress(stateRes.courseProgress || {});
        setPurchasedBookIds(stateRes.purchasedBookIds || []);
        setBookmarkedPages(stateRes.bookmarkedPages || {});
        setReadingProgress(stateRes.readingProgress || {});
        if (stateRes.profile) setProfile(stateRes.profile);
        setNotifications(notifRes.notifications || []);
        setUnreadCount(notifRes.unreadCount || 0);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    if (!userId) return;
    registerForPushNotificationsAsync(userId).then((t) => {
      if (t) setExpoPushToken(t);
    });
  }, [userId]);

  const setAuthSession = async (
    nextToken: string,
    user: Partial<UserProfile> & { id?: string }
  ) => {
    await AsyncStorage.setItem(STORAGE_TOKEN, nextToken);
    const nextUid = user.id || userId || 'u1';
    await AsyncStorage.setItem(STORAGE_USER_ID, nextUid);
    setToken(nextToken);
    setUserId(nextUid);
    setProfile((prev) => ({ ...prev, ...user }));
    await refreshAll(nextUid);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove([STORAGE_TOKEN, STORAGE_USER_ID]);
    setToken('');
    setUserId('');
    setEnrolledCourseIds([]);
    setCourseProgress({});
    setPurchasedBookIds([]);
    setBookmarkedPages({});
    setReadingProgress({});
    setNotifications([]);
    setUnreadCount(0);
    setProfile({
      ...DEFAULT_PROFILE,
      name: 'Guest Learner',
      initials: 'GL',
      email: 'Sign in to sync your progress',
    });
  };

  const purchaseItem = async (itemType: 'course' | 'book' | 'consultation', itemId: string) => {
    const redirectUri = 'realvaastu://payment';
    const uid = userId || 'u1';
    const payUrl = `https://real-vaastu.vercel.app/razorpay-mobile?userId=${encodeURIComponent(uid)}&itemType=${encodeURIComponent(itemType)}&itemId=${encodeURIComponent(itemId)}&redirect=${encodeURIComponent(redirectUri)}`;
    const result = await WebBrowser.openAuthSessionAsync(payUrl, redirectUri);

    if (result.type === 'success' && result.url && result.url.includes('status=success')) {
      await refreshAll(uid);
      return;
    }
    throw new Error('Payment was cancelled or not completed.');
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    await apiRequest('/api/learner/profile', {
      method: 'PUT',
      body: { userId, ...patch },
    });
  };

  const toggleBookmark = async (bookId: string, page: number) => {
    const existing = bookmarkedPages[bookId] || [];
    const updated = existing.includes(page)
      ? existing.filter((p) => p !== page)
      : [...existing, page];
    setBookmarkedPages((prev) => ({ ...prev, [bookId]: updated }));
    await apiRequest('/api/learner/bookmarks', {
      method: 'PUT',
      body: { userId, bookId, bookmarks: updated },
    });
  };

  const setReadingPage = async (bookId: string, page: number) => {
    setReadingProgress((prev) => ({ ...prev, [bookId]: page }));
    await apiRequest('/api/learner/reading-progress', {
      method: 'PUT',
      body: { userId, bookId, page },
    });
  };

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
    await apiRequest(`/api/notifications/${id}/read`, { method: 'PUT' });
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    setUnreadCount(0);
    await apiRequest('/api/notifications/read-all', {
      method: 'PUT',
      body: { userId },
    });
  };

  return (
    <AppContext.Provider
      value={{
        courses,
        books,
        consultants,
        enrolledCourseIds,
        courseProgress,
        purchasedBookIds,
        bookmarkedPages,
        readingProgress,
        profile,
        notifications,
        unreadCount,
        loading,
        error,
        userId,
        token,
        isAuthenticated: Boolean(token),
        expoPushToken,
        refreshAll,
        setAuthSession,
        logout,
        purchaseItem,
        updateProfile,
        toggleBookmark,
        setReadingPage,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
