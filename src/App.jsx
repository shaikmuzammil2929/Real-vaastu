import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LearnerProvider, useLearner } from './context/LearnerContext';
import { CheckoutModal } from '../user-ui/components/CheckoutModal';
import { HomePage } from './pages/HomePage';
import { ExploreClassesPage } from './pages/ExploreClassesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { MyClassesPage } from './pages/MyClassesPage';
import { MyClassSessionsPage } from './pages/MyClassSessionsPage';
import { BookStorePage } from './pages/BookStorePage';
import { BookDetailPage } from './pages/BookDetailPage';
import { BookReaderPage } from './pages/BookReaderPage';
import { ProfilePage } from './pages/ProfilePage';
import { ConsultationPage } from './pages/ConsultationPage';
import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage, GoogleMobileBridgePage } from './pages/AuthPages';
import { RazorpayMobileBridge } from './pages/RazorpayMobileBridge';
import { CheckoutPage } from './pages/CheckoutPage';
import { AdminPortal } from '../admin-ui/AdminPortal';

function GlobalCheckoutModal() {
  const { checkoutItem, closeCheckout, completePurchase, profile, userId } = useLearner();
  return (
    <CheckoutModal
      isOpen={Boolean(checkoutItem)}
      onClose={closeCheckout}
      item={checkoutItem}
      onPaymentSuccess={completePurchase}
      profile={profile}
      userId={userId}
    />
  );
}

export function App() {
  return (
    <LearnerProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/classes" element={<ExploreClassesPage />} />
        <Route path="/classes/:courseId" element={<CourseDetailPage />} />
        <Route path="/my-classes" element={<MyClassesPage />} />
        <Route path="/my-classes/:courseId" element={<MyClassSessionsPage />} />
        <Route path="/books" element={<BookStorePage />} />
        <Route path="/books/:bookId" element={<BookDetailPage />} />
        <Route path="/reader/:bookId" element={<BookReaderPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/consultation" element={<ConsultationPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/google-mobile" element={<GoogleMobileBridgePage />} />
        <Route path="/razorpay-mobile" element={<RazorpayMobileBridge />} />
        <Route path="/checkout" element={<CheckoutPage />} />

        {/* Preserve existing /user and /admin routes */}
        <Route path="/user" element={<Navigate to="/" replace />} />
        <Route path="/admin" element={<AdminPortal />} />
        <Route path="/admin/*" element={<AdminPortal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GlobalCheckoutModal />
    </LearnerProvider>
  );
}

export default App;
