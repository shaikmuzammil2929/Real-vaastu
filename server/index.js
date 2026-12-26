import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import bcrypt from 'bcryptjs';

import { initDatabase, queryAll, queryOne, runSql, persistDb } from './db.js';
import { registerSseClient, broadcastEvent } from './services/events.js';
import {
  validateUploadFile,
  uploadBufferToS3,
  deleteObjectFromS3,
  extractS3KeyFromUrl,
  checkS3Health,
} from './services/s3.js';
import {
  createZoomMeeting,
  deleteZoomMeeting,
  extractZoomMeetingId,
  isValidZoomJoinUrl,
  checkZoomHealth,
} from './services/zoom.js';
import {
  isRazorpayConfigured,
  createRazorpayOrder,
  verifyRazorpaySignature,
} from './services/razorpay.js';
import {
  sendOtpEmail,
  sendPasswordResetEmail,
  checkMailerHealth,
} from './services/mailer.js';
import {
  isValidExpoPushToken,
  sendExpoPushMessages,
} from './services/pushNotifications.js';
import { signToken, requireAuth, requireAdmin } from './middleware/auth.js';

const PORT = Number(process.env.PORT) || 5000;
const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      if (
        !origin ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
      ) {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
});

// ================= HELPERS =================

function formatCourse(row) {
  if (!row) return null;
  let syllabus = [];
  let instructor = {};
  try {
    syllabus = JSON.parse(row.syllabus_json || '[]');
  } catch {
    syllabus = [];
  }
  try {
    instructor = JSON.parse(row.instructor_json || '{}');
  } catch {
    instructor = {};
  }
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    category: row.category,
    sessions: row.sessions,
    type: row.type,
    price: Number(row.price),
    rating: Number(row.rating),
    enrolledCount: Number(row.enrolled_count),
    badge: row.badge,
    image: row.image || '/assets/generated/course-vasthu-foundation.jpg',
    bannerImage: row.banner_image || row.image || '/assets/generated/banner-live-vasthu.jpg',
    schedule: row.schedule,
    meetingLink: row.meeting_link,
    overview: row.overview,
    syllabus,
    instructor,
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatBook(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    category: row.category,
    price: Number(row.price),
    pages: Number(row.pages),
    fileSize: row.file_size,
    fileName: row.file_name,
    fileUrl: row.file_url,
    description: row.description,
    cover: row.cover || '/assets/generated/book-vasthu-essentials.jpg',
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function safeDeleteS3UrlIfUnused(url) {
  const key = extractS3KeyFromUrl(url);
  if (!key) return;
  const courseRef = queryOne(
    'SELECT id FROM courses WHERE image = ? OR banner_image = ? LIMIT 1',
    [url, url]
  );
  const bookRef = queryOne(
    'SELECT id FROM books WHERE cover = ? OR file_url = ? LIMIT 1',
    [url, url]
  );
  if (!courseRef && !bookRef) {
    try {
      await deleteObjectFromS3(key);
      runSql('DELETE FROM media_assets WHERE s3_key = ?', [key]);
    } catch (err) {
      console.error('S3 cleanup warning:', err.message);
    }
  }
}

// ================= HEALTH & SSE =================

app.get('/api/health', async (_req, res) => {
  try {
    const dbCheck = queryOne('SELECT COUNT(*) as courses FROM courses');
    const [s3, zoom, smtp] = await Promise.all([
      checkS3Health(),
      checkZoomHealth(),
      checkMailerHealth(),
    ]);
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected',
      coursesCount: dbCheck?.courses ?? 0,
      s3,
      zoom,
      smtp,
      razorpay: { configured: isRazorpayConfigured() },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

app.get('/api/events', registerSseClient);

// ================= AUTHENTICATION =================

app.post('/api/auth/admin/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = queryOne('SELECT * FROM users WHERE LOWER(email) = LOWER(?) AND role = ?', [
      email.trim(),
      'admin',
    ]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }
    const token = signToken({ id: user.id, email: user.email, role: 'admin', name: user.name });
    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed.' });
  }
});

app.get('/api/auth/admin/me', requireAdmin, (req, res) => {
  res.json({ user: req.user });
});

// ================= LEARNER AUTHENTICATION (EMAIL, OTP, GOOGLE, RESET) =================

function buildLearnerPayload(user) {
  return {
    id: user.id,
    name: user.name,
    initials: user.initials || 'RV',
    email: user.email,
    phone: user.phone || '',
    city: user.city || '',
    preferredLanguage: user.preferred_language || 'English',
    liveReminders: Boolean(user.live_reminders),
    emailUpdates: Boolean(user.email_updates),
    role: user.role || 'learner',
  };
}

function generateSixDigitOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

app.post('/api/auth/learner/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanName = String(name).trim();
    const existing = queryOne('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [cleanEmail]);

    if (existing && existing.email_verified) {
      return res.status(409).json({ error: 'An account with this email already exists. Please login.' });
    }

    const hash = await bcrypt.hash(String(password), 10);
    const initials = cleanName
      .split(/\s+/)
      .map((s) => s[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'RV';

    if (existing) {
      runSql(
        'UPDATE users SET name = ?, initials = ?, password_hash = ?, email_verified = 0 WHERE id = ?',
        [cleanName, initials, hash, existing.id],
        false
      );
    } else {
      const id = `u-${crypto.randomUUID().slice(0, 8)}`;
      runSql(
        `INSERT INTO users (id, name, initials, email, password_hash, role, status, email_verified)
         VALUES (?, ?, ?, ?, ?, 'learner', 'Active', 0)`,
        [id, cleanName, initials, cleanEmail, hash],
        false
      );
    }

    const otp = generateSixDigitOtp();
    const expiresAt = Date.now() + 10 * 60 * 1000;
    runSql(
      'INSERT OR REPLACE INTO otp_codes (email, otp, purpose, expires_at) VALUES (?, ?, ?, ?)',
      [cleanEmail, otp, 'verify', expiresAt]
    );

    await sendOtpEmail({ to: cleanEmail, name: cleanName, otp });

    return res.status(201).json({
      requiresOtp: true,
      email: cleanEmail,
      message: `OTP sent to ${cleanEmail}. Please check your inbox.`,
    });
  } catch (err) {
    console.error('Learner register error:', err);
    return res.status(500).json({ error: err.message || 'Registration failed.' });
  }
});

app.post('/api/auth/learner/verify-otp', authLimiter, (req, res) => {
  try {
    const { email, otp } = req.body || {};
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required.' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const record = queryOne('SELECT * FROM otp_codes WHERE LOWER(email) = LOWER(?)', [cleanEmail]);
    if (!record || record.otp !== String(otp).trim()) {
      return res.status(400).json({ error: 'Invalid OTP code.' });
    }
    if (Date.now() > Number(record.expires_at)) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    runSql('UPDATE users SET email_verified = 1, status = ? WHERE LOWER(email) = LOWER(?)', ['Active', cleanEmail], false);
    runSql('DELETE FROM otp_codes WHERE LOWER(email) = LOWER(?)', [cleanEmail]);

    const user = queryOne('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [cleanEmail]);
    const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
    return res.json({ token, user: buildLearnerPayload(user) });
  } catch (err) {
    return res.status(500).json({ error: 'OTP verification failed.' });
  }
});

app.post('/api/auth/learner/resend-otp', authLimiter, async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'Email is required.' });
    const cleanEmail = String(email).trim().toLowerCase();
    const user = queryOne('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [cleanEmail]);
    if (!user) return res.status(404).json({ error: 'Account not found.' });

    const otp = generateSixDigitOtp();
    const expiresAt = Date.now() + 10 * 60 * 1000;
    runSql(
      'INSERT OR REPLACE INTO otp_codes (email, otp, purpose, expires_at) VALUES (?, ?, ?, ?)',
      [cleanEmail, otp, 'verify', expiresAt]
    );
    await sendOtpEmail({ to: cleanEmail, name: user.name, otp });
    return res.json({ success: true, message: `A new OTP has been sent to ${cleanEmail}.` });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to resend OTP.' });
  }
});

app.post('/api/auth/learner/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const user = queryOne('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [cleanEmail]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (user.status === 'Blocked') {
      return res.status(403).json({ error: 'Your account has been blocked. Contact support.' });
    }
    const valid = await bcrypt.compare(String(password), user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (user.email_verified === 0) {
      const otp = generateSixDigitOtp();
      runSql(
        'INSERT OR REPLACE INTO otp_codes (email, otp, purpose, expires_at) VALUES (?, ?, ?, ?)',
        [cleanEmail, otp, 'verify', Date.now() + 10 * 60 * 1000]
      );
      await sendOtpEmail({ to: cleanEmail, name: user.name, otp });
      return res.status(403).json({
        requiresOtp: true,
        email: cleanEmail,
        error: 'Please verify your email with the OTP sent to your inbox.',
      });
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
    return res.json({ token, user: buildLearnerPayload(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed.' });
  }
});

app.get('/api/config/public', (_req, res) => {
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  });
});

app.post('/api/auth/learner/google', authLimiter, async (req, res) => {
  try {
    const { accessToken, credential, email, name } = req.body || {};
    let verifiedEmail = '';
    let verifiedName = '';

    if (accessToken) {
      const gRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const profile = await gRes.json().catch(() => ({}));
      if (!gRes.ok || !profile.email) {
        return res.status(401).json({ error: 'Invalid Google access token.' });
      }
      verifiedEmail = profile.email;
      verifiedName = profile.name || '';
    } else if (credential) {
      const tRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
      );
      const info = await tRes.json().catch(() => ({}));
      const expectedCid = process.env.GOOGLE_CLIENT_ID;
      if (!tRes.ok || !info.email || (expectedCid && info.aud !== expectedCid)) {
        return res.status(401).json({ error: 'Invalid Google ID token.' });
      }
      verifiedEmail = info.email;
      verifiedName = info.name || '';
    } else if (email && process.env.NODE_ENV !== 'production') {
      verifiedEmail = email;
      verifiedName = name || '';
    } else {
      return res.status(400).json({ error: 'Google sign-in token is required.' });
    }

    const cleanEmail = String(verifiedEmail).trim().toLowerCase();
    const cleanName = String(verifiedName || cleanEmail.split('@')[0]).trim();
    let user = queryOne('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [cleanEmail]);

    if (!user) {
      const id = `u-${crypto.randomUUID().slice(0, 8)}`;
      const initials = cleanName
        .split(/\s+/)
        .map((s) => s[0])
        .join('')
        .toUpperCase()
        .slice(0, 2) || 'RV';
      const randomHash = await bcrypt.hash(crypto.randomUUID(), 10);
      runSql(
        `INSERT INTO users (id, name, initials, email, password_hash, role, status, email_verified)
         VALUES (?, ?, ?, ?, ?, 'learner', 'Active', 1)`,
        [id, cleanName, initials, cleanEmail, randomHash]
      );
      user = queryOne('SELECT * FROM users WHERE id = ?', [id]);
    }

    if (user.status === 'Blocked') {
      return res.status(403).json({ error: 'Your account has been blocked.' });
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
    return res.json({ token, user: buildLearnerPayload(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Google sign-in failed.' });
  }
});

app.post('/api/auth/learner/forgot-password', authLimiter, async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'Email address is required.' });
    const cleanEmail = String(email).trim().toLowerCase();
    const user = queryOne('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [cleanEmail]);

    if (!user) {
      return res.status(404).json({ error: 'No account found with this email address.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const otp = generateSixDigitOtp();
    const expiresAt = Date.now() + 30 * 60 * 1000;

    runSql('DELETE FROM password_resets WHERE LOWER(email) = LOWER(?)', [cleanEmail], false);
    runSql(
      'INSERT INTO password_resets (token, email, expires_at) VALUES (?, ?, ?)',
      [token, cleanEmail, expiresAt],
      false
    );
    runSql(
      'INSERT OR REPLACE INTO otp_codes (email, otp, purpose, expires_at) VALUES (?, ?, ?, ?)',
      [cleanEmail, otp, 'reset', expiresAt]
    );

    const origin = req.headers.origin || process.env.FRONTEND_URL || 'https://real-vaastu.vercel.app';
    const resetUrl = `${origin.replace(/\/+$/, '')}/reset-password?token=${token}&email=${encodeURIComponent(cleanEmail)}`;

    await sendPasswordResetEmail({ to: cleanEmail, name: user.name, resetUrl, otp });
    return res.json({
      success: true,
      message: `Password reset link sent to ${cleanEmail}. Check your inbox!`,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: err.message || 'Failed to send reset link.' });
  }
});

app.post('/api/auth/learner/reset-password', authLimiter, async (req, res) => {
  try {
    const { token, email, otp, newPassword } = req.body || {};
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    let targetEmail = null;

    if (token) {
      const resetRow = queryOne('SELECT * FROM password_resets WHERE token = ?', [String(token).trim()]);
      if (!resetRow || Date.now() > Number(resetRow.expires_at)) {
        return res.status(400).json({ error: 'Reset link is invalid or has expired.' });
      }
      targetEmail = resetRow.email;
    } else if (email && otp) {
      const cleanEmail = String(email).trim().toLowerCase();
      const otpRow = queryOne('SELECT * FROM otp_codes WHERE LOWER(email) = LOWER(?) AND purpose = ?', [cleanEmail, 'reset']);
      if (!otpRow || otpRow.otp !== String(otp).trim() || Date.now() > Number(otpRow.expires_at)) {
        return res.status(400).json({ error: 'Invalid or expired reset OTP.' });
      }
      targetEmail = cleanEmail;
    } else {
      return res.status(400).json({ error: 'Valid reset token is required.' });
    }

    const hash = await bcrypt.hash(String(newPassword), 10);
    runSql('UPDATE users SET password_hash = ?, email_verified = 1 WHERE LOWER(email) = LOWER(?)', [hash, targetEmail], false);
    runSql('DELETE FROM password_resets WHERE LOWER(email) = LOWER(?)', [targetEmail], false);
    runSql('DELETE FROM otp_codes WHERE LOWER(email) = LOWER(?)', [targetEmail]);

    return res.json({ success: true, message: 'Password updated successfully. You can now log in with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Failed to reset password.' });
  }
});

app.get('/api/auth/learner/me', requireAuth, (req, res) => {
  const user = queryOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  return res.json({ user: buildLearnerPayload(user) });
});

// ================= PUBLIC CATALOG =================

app.get('/api/courses', (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  const { category, search } = req.query;
  let sql = 'SELECT * FROM courses WHERE published = 1';
  const params = [];
  if (category && category !== 'All') {
    sql += ' AND LOWER(category) = LOWER(?)';
    params.push(String(category));
  }
  if (search) {
    sql += ' AND (LOWER(title) LIKE ? OR LOWER(subtitle) LIKE ? OR LOWER(category) LIKE ?)';
    const q = `%${String(search).toLowerCase()}%`;
    params.push(q, q, q);
  }
  sql += ' ORDER BY created_at DESC';
  const rows = queryAll(sql, params);
  res.json({ courses: rows.map(formatCourse) });
});

app.get('/api/courses/:id', (req, res) => {
  const row = queryOne('SELECT * FROM courses WHERE id = ? AND published = 1', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Course not found' });
  return res.json({ course: formatCourse(row) });
});

app.get('/api/books', (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  const { category, search } = req.query;
  let sql = 'SELECT * FROM books WHERE published = 1';
  const params = [];
  if (category && category !== 'All') {
    sql += ' AND LOWER(category) = LOWER(?)';
    params.push(String(category));
  }
  if (search) {
    sql += ' AND (LOWER(title) LIKE ? OR LOWER(author) LIKE ? OR LOWER(category) LIKE ?)';
    const q = `%${String(search).toLowerCase()}%`;
    params.push(q, q, q);
  }
  sql += ' ORDER BY created_at DESC';
  const rows = queryAll(sql, params);
  res.json({ books: rows.map(formatBook) });
});

app.get('/api/books/:id', (req, res) => {
  const row = queryOne('SELECT * FROM books WHERE id = ? AND published = 1', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Book not found' });
  return res.json({ book: formatBook(row) });
});

app.get('/api/categories', (_req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  const rows = queryAll('SELECT * FROM categories WHERE published = 1 ORDER BY name ASC');
  res.json({ categories: rows });
});

app.get('/api/upcoming-classes', (_req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  const rows = queryAll('SELECT * FROM upcoming_classes ORDER BY id DESC');
  res.json({
    upcomingClasses: rows.map((r) => ({
      id: r.id,
      date: r.date_label,
      time: r.time_label,
      course: r.course,
      session: r.session,
      meetingLink: r.meeting_link,
      status: r.status,
    })),
  });
});

// ================= LEARNER PERSISTENCE =================

const DEFAULT_LEARNER_ID = 'u1';

app.get('/api/learner/state', (req, res) => {
  const userId = String(req.query.userId || DEFAULT_LEARNER_ID);
  const user = queryOne('SELECT * FROM users WHERE id = ?', [userId]);
  const enrollments = queryAll('SELECT course_id, progress FROM enrollments WHERE user_id = ?', [userId]);
  const purchases = queryAll('SELECT book_id, reading_page, bookmarks_json FROM book_purchases WHERE user_id = ?', [userId]);

  const enrolledCourseIds = enrollments.map((e) => e.course_id);
  const courseProgress = {};
  for (const e of enrollments) {
    courseProgress[e.course_id] = e.progress;
  }

  const purchasedBookIds = purchases.map((p) => p.book_id);
  const readingProgress = {};
  const bookmarkedPages = {};
  for (const p of purchases) {
    readingProgress[p.book_id] = p.reading_page || 1;
    try {
      bookmarkedPages[p.book_id] = JSON.parse(p.bookmarks_json || '[]');
    } catch {
      bookmarkedPages[p.book_id] = [];
    }
  }

  res.json({
    enrolledCourseIds,
    courseProgress,
    purchasedBookIds,
    readingProgress,
    bookmarkedPages,
    profile: user
      ? {
          name: user.name,
          initials: user.initials || 'RK',
          email: user.email,
          phone: user.phone,
          city: user.city,
          preferredLanguage: user.preferred_language || 'English',
          liveReminders: Boolean(user.live_reminders),
          emailUpdates: Boolean(user.email_updates),
        }
      : null,
  });
});

app.post('/api/learner/purchase', (req, res) => {
  try {
    const { userId = DEFAULT_LEARNER_ID, itemType, itemId, mode = 'UPI' } = req.body || {};
    if (!itemType || !itemId) {
      return res.status(400).json({ error: 'itemType and itemId are required.' });
    }
    const user = queryOne('SELECT * FROM users WHERE id = ?', [userId]);
    const userName = user ? user.name : 'Learner';

    if (itemType === 'course') {
      const course = queryOne('SELECT * FROM courses WHERE id = ? AND published = 1', [itemId]);
      if (!course) return res.status(404).json({ error: 'Course not found' });

      const existing = queryOne('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?', [userId, itemId]);
      if (!existing) {
        runSql(
          'INSERT INTO enrollments (id, user_id, course_id, progress) VALUES (?, ?, ?, 10)',
          [crypto.randomUUID(), userId, itemId],
          false
        );
        runSql('UPDATE courses SET enrolled_count = enrolled_count + 1 WHERE id = ?', [itemId], false);
        const txId = `RV-${Math.floor(10000 + Math.random() * 89999)}`;
        const dateLabel = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        runSql(
          `INSERT INTO transactions (id, user_id, user_name, item, item_type, item_id, amount, mode, status, date_label)
           VALUES (?, ?, ?, ?, 'course', ?, ?, ?, 'Success', ?)`,
          [txId, userId, userName, `${course.title} (Class)`, itemId, course.price, mode, dateLabel],
          false
        );
        persistDb();
        broadcastEvent('dashboard_updated', { reason: 'enrollment' });
      }
      return res.json({ success: true, itemType, itemId });
    }

    if (itemType === 'book') {
      const book = queryOne('SELECT * FROM books WHERE id = ? AND published = 1', [itemId]);
      if (!book) return res.status(404).json({ error: 'Book not found' });

      const existing = queryOne('SELECT id FROM book_purchases WHERE user_id = ? AND book_id = ?', [userId, itemId]);
      if (!existing) {
        runSql(
          'INSERT INTO book_purchases (id, user_id, book_id, reading_page, bookmarks_json) VALUES (?, ?, ?, 1, ?)',
          [crypto.randomUUID(), userId, itemId, '[]'],
          false
        );
        const txId = `RV-${Math.floor(10000 + Math.random() * 89999)}`;
        const dateLabel = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        runSql(
          `INSERT INTO transactions (id, user_id, user_name, item, item_type, item_id, amount, mode, status, date_label)
           VALUES (?, ?, ?, ?, 'book', ?, ?, ?, 'Success', ?)`,
          [txId, userId, userName, `${book.title} (Book)`, itemId, book.price, mode, dateLabel],
          false
        );
        persistDb();
        broadcastEvent('dashboard_updated', { reason: 'book_purchase' });
      }
      return res.json({ success: true, itemType, itemId });
    }

    return res.status(400).json({ error: 'Invalid itemType' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to complete purchase.' });
  }
});

app.put('/api/learner/profile', (req, res) => {
  try {
    const { userId = DEFAULT_LEARNER_ID, name, phone, city, preferredLanguage, liveReminders, emailUpdates } = req.body || {};
    const existing = queryOne('SELECT * FROM users WHERE id = ?', [userId]);
    if (!existing) return res.status(404).json({ error: 'Learner not found' });

    const nextName = name !== undefined ? String(name) : existing.name;
    const initials = nextName
      .split(' ')
      .map((s) => s[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    runSql(
      `UPDATE users SET name = ?, initials = ?, phone = ?, city = ?, preferred_language = ?, live_reminders = ?, email_updates = ? WHERE id = ?`,
      [
        nextName,
        initials || existing.initials,
        phone !== undefined ? String(phone) : existing.phone,
        city !== undefined ? String(city) : existing.city,
        preferredLanguage !== undefined ? String(preferredLanguage) : existing.preferred_language,
        liveReminders !== undefined ? (liveReminders ? 1 : 0) : existing.live_reminders,
        emailUpdates !== undefined ? (emailUpdates ? 1 : 0) : existing.email_updates,
        userId,
      ]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});

app.put('/api/learner/bookmarks', (req, res) => {
  try {
    const { userId = DEFAULT_LEARNER_ID, bookId, bookmarks } = req.body || {};
    if (!bookId || !Array.isArray(bookmarks)) {
      return res.status(400).json({ error: 'bookId and bookmarks array required' });
    }
    runSql(
      'UPDATE book_purchases SET bookmarks_json = ? WHERE user_id = ? AND book_id = ?',
      [JSON.stringify(bookmarks), userId, bookId]
    );
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to save bookmarks' });
  }
});

app.put('/api/learner/reading-progress', (req, res) => {
  try {
    const { userId = DEFAULT_LEARNER_ID, bookId, page } = req.body || {};
    if (!bookId || !page) {
      return res.status(400).json({ error: 'bookId and page required' });
    }
    runSql(
      'UPDATE book_purchases SET reading_page = ? WHERE user_id = ? AND book_id = ?',
      [Number(page), userId, bookId]
    );
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to save reading progress' });
  }
});

// ================= RAZORPAY PAYMENTS =================

function recordPurchaseInDb({ userId, itemType, itemId, mode = 'Razorpay', paymentRef = '' }) {
  const user = queryOne('SELECT * FROM users WHERE id = ?', [userId]);
  const userName = user ? user.name : 'Learner';
  const txId = paymentRef || `RV-${Math.floor(10000 + Math.random() * 89999)}`;
  const dateLabel = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  if (itemType === 'course') {
    const course = queryOne('SELECT * FROM courses WHERE id = ? AND published = 1', [itemId]);
    if (!course) return { error: 'Course not found', status: 404 };
    const existing = queryOne('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?', [userId, itemId]);
    if (!existing) {
      runSql(
        'INSERT INTO enrollments (id, user_id, course_id, progress) VALUES (?, ?, ?, 10)',
        [crypto.randomUUID(), userId, itemId],
        false
      );
      runSql('UPDATE courses SET enrolled_count = enrolled_count + 1 WHERE id = ?', [itemId], false);
      runSql(
        `INSERT OR IGNORE INTO transactions (id, user_id, user_name, item, item_type, item_id, amount, mode, status, date_label)
         VALUES (?, ?, ?, ?, 'course', ?, ?, ?, 'Success', ?)`,
        [txId, userId, userName, `${course.title} (Class)`, itemId, course.price, mode, dateLabel],
        false
      );
      persistDb();
      broadcastEvent('dashboard_updated', { reason: 'enrollment' });
    }
    return { success: true };
  }

  if (itemType === 'book') {
    const book = queryOne('SELECT * FROM books WHERE id = ? AND published = 1', [itemId]);
    if (!book) return { error: 'Book not found', status: 404 };
    const existing = queryOne('SELECT id FROM book_purchases WHERE user_id = ? AND book_id = ?', [userId, itemId]);
    if (!existing) {
      runSql(
        'INSERT INTO book_purchases (id, user_id, book_id, reading_page, bookmarks_json) VALUES (?, ?, ?, 1, ?)',
        [crypto.randomUUID(), userId, itemId, '[]'],
        false
      );
      runSql(
        `INSERT OR IGNORE INTO transactions (id, user_id, user_name, item, item_type, item_id, amount, mode, status, date_label)
         VALUES (?, ?, ?, ?, 'book', ?, ?, ?, 'Success', ?)`,
        [txId, userId, userName, `${book.title} (Book)`, itemId, book.price, mode, dateLabel],
        false
      );
      persistDb();
      broadcastEvent('dashboard_updated', { reason: 'book_purchase' });
    }
    return { success: true };
  }

  if (itemType === 'consultation') {
    const consultant = queryOne('SELECT * FROM consultants WHERE id = ? AND active = 1', [itemId]);
    if (!consultant) return { error: 'Consultant not found', status: 404 };
    runSql('UPDATE consultants SET bookings_count = bookings_count + 1 WHERE id = ?', [itemId], false);
    runSql(
      `INSERT OR IGNORE INTO transactions (id, user_id, user_name, item, item_type, item_id, amount, mode, status, date_label)
       VALUES (?, ?, ?, ?, 'consultation', ?, ?, ?, 'Success', ?)`,
      [txId, userId, userName, `Consultation: ${consultant.name}`, itemId, consultant.price_per_hour, mode, dateLabel],
      false
    );
    persistDb();
    broadcastEvent('dashboard_updated', { reason: 'consultation_booking' });
    return { success: true };
  }

  return { error: 'Invalid itemType', status: 400 };
}

app.post('/api/payments/create-order', async (req, res) => {
  try {
    const { userId = DEFAULT_LEARNER_ID, itemType, itemId } = req.body || {};
    if (!itemType || !itemId) {
      return res.status(400).json({ error: 'itemType and itemId are required.' });
    }

    let record = null;
    if (itemType === 'course') {
      record = queryOne('SELECT id, title, price FROM courses WHERE id = ? AND published = 1', [itemId]);
    } else if (itemType === 'book') {
      record = queryOne('SELECT id, title, price FROM books WHERE id = ? AND published = 1', [itemId]);
    } else if (itemType === 'consultation') {
      const c = queryOne('SELECT id, name, price_per_hour FROM consultants WHERE id = ? AND active = 1', [itemId]);
      if (c) record = { id: c.id, title: `Consultation: ${c.name}`, price: c.price_per_hour };
    }

    if (!record) {
      return res.status(404).json({ error: `${itemType} not found.` });
    }

    const order = await createRazorpayOrder({
      amountInr: record.price,
      receipt: `rv_${itemType}_${record.id}_${Date.now()}`,
      notes: { userId, itemType, itemId, title: record.title },
    });

    return res.json({
      ...order,
      item: { id: record.id, title: record.title, price: Number(record.price), itemType },
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    return res.status(500).json({ error: err.message || 'Failed to create Razorpay order.' });
  }
});

app.post('/api/payments/verify', (req, res) => {
  try {
    const {
      userId = DEFAULT_LEARNER_ID,
      itemType,
      itemId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    const isValid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValid) {
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }

    const result = recordPurchaseInDb({
      userId,
      itemType,
      itemId,
      mode: 'Razorpay',
      paymentRef: razorpay_payment_id,
    });

    if (result.error) {
      return res.status(result.status || 400).json({ error: result.error });
    }

    return res.json({ success: true, paymentId: razorpay_payment_id, itemType, itemId });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    return res.status(500).json({ error: 'Failed to verify payment.' });
  }
});

// ================= ADMIN ZOOM MEETING GENERATION =================

app.get('/api/zoom/health', async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  const health = await checkZoomHealth();
  if (!health.reachable) {
    const status = health.code === 'ZOOM_APP_DISABLED' ? 424 : health.code === 'ZOOM_INVALID_CREDENTIALS' ? 401 : 500;
    return res.status(status).json({
      ok: false,
      code: health.code || 'ZOOM_API_ERROR',
      message: health.error || 'Zoom is not configured.',
      action: health.action || '',
    });
  }
  return res.json({ ok: true, provider: 'zoom_s2s_oauth' });
});

app.post('/api/admin/zoom/create-meeting', requireAdmin, async (req, res) => {
  try {
    const { topic, startTime, startTimeIso, durationMinutes, agenda } = req.body || {};
    const meeting = await createZoomMeeting({
      topic: topic || 'RealVaastu Live Class',
      startTime: startTime || startTimeIso,
      durationMinutes,
      agenda,
    });
    if (!isValidZoomJoinUrl(meeting.joinUrl)) {
      return res.status(502).json({
        success: false,
        code: 'ZOOM_API_ERROR',
        error: 'Zoom did not return a valid joinable meeting URL.',
      });
    }
    return res.status(201).json({ success: true, meeting });
  } catch (err) {
    console.error('Zoom create-meeting error:', err);
    return res.status(err.httpStatus || 500).json({
      success: false,
      code: err.code || 'ZOOM_API_ERROR',
      error: err.message || 'Failed to create Zoom meeting.',
      action: err.action || '',
    });
  }
});

app.post('/api/zoom/create-meeting', requireAdmin, async (req, res) => {
  try {
    const { topic, startTime, startTimeIso, durationMinutes, agenda } = req.body || {};
    const meeting = await createZoomMeeting({
      topic: topic || 'RealVaastu Live Class',
      startTime: startTime || startTimeIso,
      durationMinutes,
      agenda,
    });
    if (!isValidZoomJoinUrl(meeting.joinUrl)) {
      return res.status(502).json({
        success: false,
        code: 'ZOOM_API_ERROR',
        error: 'Zoom did not return a valid joinable meeting URL.',
      });
    }
    return res.status(201).json({ success: true, meeting });
  } catch (err) {
    console.error('Zoom create-meeting error:', err);
    return res.status(err.httpStatus || 500).json({
      success: false,
      code: err.code || 'ZOOM_API_ERROR',
      error: err.message || 'Failed to create Zoom meeting.',
      action: err.action || '',
    });
  }
});

app.delete('/api/admin/zoom/meetings/:meetingId', requireAdmin, async (req, res) => {
  try {
    await deleteZoomMeeting(req.params.meetingId);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Failed to delete Zoom meeting.' });
  }
});

// ================= ADMIN UPLOAD (S3) =================

app.post('/api/admin/upload', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    const kind = req.body?.kind === 'pdf' ? 'pdf' : 'image';
    const folder = req.body?.folder || (kind === 'pdf' ? 'books/pdfs' : 'media');

    const validationError = validateUploadFile(req.file, kind);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const uploaded = await uploadBufferToS3(req.file, folder);
    const assetId = crypto.randomUUID();
    runSql(
      `INSERT INTO media_assets (id, s3_key, url, original_name, mime_type, size_bytes, folder)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [assetId, uploaded.key, uploaded.url, uploaded.originalName, uploaded.mimetype, uploaded.size, folder]
    );

    return res.status(201).json({
      id: assetId,
      url: uploaded.url,
      key: uploaded.key,
      fileName: uploaded.originalName,
      sizeBytes: uploaded.size,
      fileSize: `${(uploaded.size / (1024 * 1024)).toFixed(2)} MB`,
    });
  } catch (err) {
    console.error('S3 Upload error:', err);
    return res.status(500).json({ error: 'Failed to upload file to S3. Please check AWS configuration.' });
  }
});

// ================= ADMIN DASHBOARD & ANALYTICS =================

app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const txRows = queryAll('SELECT * FROM transactions ORDER BY created_at DESC');
  const userCountRow = queryOne("SELECT COUNT(*) as cnt FROM users WHERE role = 'learner'");
  const courseCountRow = queryOne('SELECT COUNT(*) as cnt FROM courses');
  const bookCountRow = queryOne('SELECT COUNT(*) as cnt FROM books');
  const upcomingRows = queryAll('SELECT * FROM upcoming_classes ORDER BY id ASC');

  let totalRevenue = 0;
  let classSales = 0;
  let bookSales = 0;
  for (const tx of txRows) {
    if (tx.status === 'Success') {
      totalRevenue += Number(tx.amount || 0);
      if (tx.item_type === 'course') classSales += 1;
      else bookSales += 1;
    }
  }
  const totalSales = classSales + bookSales;
  const classesSalesPct = totalSales > 0 ? Math.round((classSales / totalSales) * 100) : 72;
  const booksSalesPct = totalSales > 0 ? 100 - classesSalesPct : 28;

  res.json({
    stats: {
      totalRevenue: `₹ ${totalRevenue.toLocaleString('en-IN')}`,
      totalRevenueRaw: totalRevenue,
      revenueGrowth: '+18%',
      totalSales: totalSales.toLocaleString('en-IN'),
      salesGrowth: '+12%',
      totalUsers: (userCountRow?.cnt || 0).toLocaleString('en-IN'),
      usersGrowth: '+20%',
      classesSalesPct,
      classesSalesCount: classSales,
      booksSalesPct,
      booksSalesCount: bookSales,
      coursesCount: courseCountRow?.cnt || 0,
      booksCount: bookCountRow?.cnt || 0,
    },
    recentTransactions: txRows.map((t) => ({
      id: t.id,
      user: t.user_name,
      item: t.item,
      amount: `₹${Number(t.amount).toLocaleString('en-IN')}`,
      mode: t.mode,
      status: t.status,
      date: t.date_label,
    })),
    upcomingClasses: upcomingRows.map((r) => ({
      id: r.id,
      date: r.date_label,
      time: r.time_label,
      course: r.course,
      session: r.session,
      meetingLink: r.meeting_link,
      status: r.status,
    })),
  });
});

// ================= ADMIN COURSES CRUD =================

app.get('/api/admin/courses', requireAdmin, (_req, res) => {
  const rows = queryAll('SELECT * FROM courses ORDER BY created_at DESC');
  res.json({ courses: rows.map(formatCourse) });
});

app.post('/api/admin/courses', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    if (!b.title || String(b.title).trim() === '') {
      return res.status(400).json({ error: 'Course title is required.' });
    }
    if (b.meetingLink && String(b.meetingLink).includes('marketplace.zoom.us')) {
      return res.status(400).json({ error: 'Invalid meeting link: marketplace.zoom.us is not a joinable Zoom meeting URL.' });
    }
    const id = `c-${crypto.randomUUID().slice(0, 8)}`;
    runSql(
      `INSERT INTO courses (
        id, title, subtitle, category, sessions, type, price, rating, enrolled_count,
        badge, image, banner_image, schedule, meeting_link, overview, syllabus_json, instructor_json, published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        String(b.title).trim(),
        String(b.subtitle || b.description || ''),
        String(b.category || 'Vasthu'),
        String(b.sessions || '10 Sessions'),
        String(b.type || 'Live Classes'),
        Number(b.price) || 0,
        Number(b.rating) || 4.9,
        Number(b.enrolledCount) || 0,
        String(b.badge || 'New'),
        String(b.image || '/assets/generated/course-vasthu-foundation.jpg'),
        String(b.bannerImage || b.image || '/assets/generated/banner-live-vasthu.jpg'),
        String(b.schedule || ''),
        String(b.meetingLink || ''),
        String(b.overview || b.description || ''),
        JSON.stringify(Array.isArray(b.syllabus) ? b.syllabus : []),
        JSON.stringify(b.instructor || { name: 'Dr. S. Raman', designation: 'Vasthu Master' }),
        b.published === false ? 0 : 1,
      ]
    );
    const created = formatCourse(queryOne('SELECT * FROM courses WHERE id = ?', [id]));
    broadcastEvent('catalog_updated', { entity: 'course', action: 'create', id });
    return res.status(201).json({ course: created });
  } catch (err) {
    console.error('Create course error:', err);
    return res.status(500).json({ error: 'Failed to create course.' });
  }
});

app.put('/api/admin/courses/:id', requireAdmin, async (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Course not found.' });

    const b = req.body || {};
    if (b.title !== undefined && String(b.title).trim() === '') {
      return res.status(400).json({ error: 'Course title cannot be empty.' });
    }
    if (b.meetingLink && String(b.meetingLink).includes('marketplace.zoom.us')) {
      return res.status(400).json({ error: 'Invalid meeting link: marketplace.zoom.us is not a joinable Zoom meeting URL.' });
    }

    const nextImage = b.image !== undefined ? String(b.image) : existing.image;
    const nextBanner =
      b.bannerImage !== undefined
        ? String(b.bannerImage)
        : b.image !== undefined && b.image !== existing.image
          ? nextImage
          : existing.banner_image;

    runSql(
      `UPDATE courses SET
        title = ?, subtitle = ?, category = ?, sessions = ?, type = ?, price = ?,
        badge = ?, image = ?, banner_image = ?, schedule = ?, meeting_link = ?,
        overview = ?, syllabus_json = ?, instructor_json = ?, published = ?,
        updated_at = datetime('now')
       WHERE id = ?`,
      [
        b.title !== undefined ? String(b.title).trim() : existing.title,
        b.subtitle !== undefined ? String(b.subtitle) : (b.description !== undefined ? String(b.description) : existing.subtitle),
        b.category !== undefined ? String(b.category) : existing.category,
        b.sessions !== undefined ? String(b.sessions) : existing.sessions,
        b.type !== undefined ? String(b.type) : existing.type,
        b.price !== undefined ? Number(b.price) : existing.price,
        b.badge !== undefined ? String(b.badge) : existing.badge,
        nextImage,
        nextBanner,
        b.schedule !== undefined ? String(b.schedule) : existing.schedule,
        b.meetingLink !== undefined ? String(b.meetingLink) : existing.meeting_link,
        b.overview !== undefined ? String(b.overview) : (b.description !== undefined ? String(b.description) : existing.overview),
        b.syllabus !== undefined ? JSON.stringify(b.syllabus) : existing.syllabus_json,
        b.instructor !== undefined ? JSON.stringify(b.instructor) : existing.instructor_json,
        b.published !== undefined ? (b.published ? 1 : 0) : existing.published,
        req.params.id,
      ]
    );

    if (existing.image && existing.image !== nextImage) {
      await safeDeleteS3UrlIfUnused(existing.image);
    }

    const updated = formatCourse(queryOne('SELECT * FROM courses WHERE id = ?', [req.params.id]));
    broadcastEvent('catalog_updated', { entity: 'course', action: 'update', id: req.params.id });
    return res.json({ course: updated });
  } catch (err) {
    console.error('Update course error:', err);
    return res.status(500).json({ error: 'Failed to update course.' });
  }
});

app.patch('/api/admin/courses/:id/publish', requireAdmin, (req, res) => {
  const existing = queryOne('SELECT * FROM courses WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Course not found.' });
  const nextPub = req.body?.published !== undefined ? (req.body.published ? 1 : 0) : (existing.published ? 0 : 1);
  runSql("UPDATE courses SET published = ?, updated_at = datetime('now') WHERE id = ?", [nextPub, req.params.id]);
  const updated = formatCourse(queryOne('SELECT * FROM courses WHERE id = ?', [req.params.id]));
  broadcastEvent('catalog_updated', { entity: 'course', action: 'publish', id: req.params.id });
  return res.json({ course: updated });
});

app.delete('/api/admin/courses/:id', requireAdmin, async (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Course not found.' });
    const zoomId = extractZoomMeetingId(existing.meeting_link);
    if (zoomId) {
      await deleteZoomMeeting(zoomId).catch((e) => console.warn('Zoom delete warning:', e.message));
    }
    runSql('DELETE FROM courses WHERE id = ?', [req.params.id]);
    await safeDeleteS3UrlIfUnused(existing.image);
    await safeDeleteS3UrlIfUnused(existing.banner_image);
    broadcastEvent('catalog_updated', { entity: 'course', action: 'delete', id: req.params.id });
    return res.json({ success: true, id: req.params.id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete course.' });
  }
});

// ================= ADMIN BOOKS CRUD =================

app.get('/api/admin/books', requireAdmin, (_req, res) => {
  const rows = queryAll('SELECT * FROM books ORDER BY created_at DESC');
  res.json({ books: rows.map(formatBook) });
});

app.post('/api/admin/books', requireAdmin, (req, res) => {
  try {
    const b = req.body || {};
    if (!b.title || !b.author) {
      return res.status(400).json({ error: 'Book title and author are required.' });
    }
    const id = `b-${crypto.randomUUID().slice(0, 8)}`;
    runSql(
      `INSERT INTO books (
        id, title, author, category, price, pages, file_size, file_name, file_url, description, cover, published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        String(b.title).trim(),
        String(b.author).trim(),
        String(b.category || 'Vasthu'),
        Number(b.price) || 0,
        Number(b.pages) || 120,
        String(b.fileSize || ''),
        String(b.fileName || 'document.pdf'),
        String(b.fileUrl || ''),
        String(b.description || ''),
        String(b.cover || '/assets/generated/book-vasthu-essentials.jpg'),
        b.published === false ? 0 : 1,
      ]
    );
    const created = formatBook(queryOne('SELECT * FROM books WHERE id = ?', [id]));
    broadcastEvent('catalog_updated', { entity: 'book', action: 'create', id });
    return res.status(201).json({ book: created });
  } catch (err) {
    console.error('Create book error:', err);
    return res.status(500).json({ error: 'Failed to create book.' });
  }
});

app.put('/api/admin/books/:id', requireAdmin, async (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM books WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Book not found.' });

    const b = req.body || {};
    const nextCover = b.cover !== undefined ? String(b.cover) : existing.cover;
    const nextFileUrl = b.fileUrl !== undefined ? String(b.fileUrl) : existing.file_url;

    runSql(
      `UPDATE books SET
        title = ?, author = ?, category = ?, price = ?, pages = ?,
        file_size = ?, file_name = ?, file_url = ?, description = ?, cover = ?, published = ?,
        updated_at = datetime('now')
       WHERE id = ?`,
      [
        b.title !== undefined ? String(b.title).trim() : existing.title,
        b.author !== undefined ? String(b.author).trim() : existing.author,
        b.category !== undefined ? String(b.category) : existing.category,
        b.price !== undefined ? Number(b.price) : existing.price,
        b.pages !== undefined ? Number(b.pages) : existing.pages,
        b.fileSize !== undefined ? String(b.fileSize) : existing.file_size,
        b.fileName !== undefined ? String(b.fileName) : existing.file_name,
        nextFileUrl,
        b.description !== undefined ? String(b.description) : existing.description,
        nextCover,
        b.published !== undefined ? (b.published ? 1 : 0) : existing.published,
        req.params.id,
      ]
    );

    if (existing.cover && existing.cover !== nextCover) {
      await safeDeleteS3UrlIfUnused(existing.cover);
    }
    if (existing.file_url && existing.file_url !== nextFileUrl) {
      await safeDeleteS3UrlIfUnused(existing.file_url);
    }

    const updated = formatBook(queryOne('SELECT * FROM books WHERE id = ?', [req.params.id]));
    broadcastEvent('catalog_updated', { entity: 'book', action: 'update', id: req.params.id });
    return res.json({ book: updated });
  } catch (err) {
    console.error('Update book error:', err);
    return res.status(500).json({ error: 'Failed to update book.' });
  }
});

app.patch('/api/admin/books/:id/publish', requireAdmin, (req, res) => {
  const existing = queryOne('SELECT * FROM books WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Book not found.' });
  const nextPub = req.body?.published !== undefined ? (req.body.published ? 1 : 0) : (existing.published ? 0 : 1);
  runSql("UPDATE books SET published = ?, updated_at = datetime('now') WHERE id = ?", [nextPub, req.params.id]);
  const updated = formatBook(queryOne('SELECT * FROM books WHERE id = ?', [req.params.id]));
  broadcastEvent('catalog_updated', { entity: 'book', action: 'publish', id: req.params.id });
  return res.json({ book: updated });
});

app.delete('/api/admin/books/:id', requireAdmin, async (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM books WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Book not found.' });
    runSql('DELETE FROM books WHERE id = ?', [req.params.id]);
    await safeDeleteS3UrlIfUnused(existing.cover);
    await safeDeleteS3UrlIfUnused(existing.file_url);
    broadcastEvent('catalog_updated', { entity: 'book', action: 'delete', id: req.params.id });
    return res.json({ success: true, id: req.params.id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete book.' });
  }
});

// ================= ADMIN USERS, TRANSACTIONS, MEDIA =================

app.get('/api/admin/users', requireAdmin, (_req, res) => {
  const learners = queryAll("SELECT id, name, email, phone, city, status, created_at FROM users WHERE role = 'learner' ORDER BY created_at DESC");
  const result = learners.map((u) => {
    const courses = queryAll(
      'SELECT c.title FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.user_id = ?',
      [u.id]
    ).map((r) => r.title);
    const books = queryAll(
      'SELECT b.title FROM book_purchases bp JOIN books b ON b.id = bp.book_id WHERE bp.user_id = ?',
      [u.id]
    ).map((r) => r.title);
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      city: u.city,
      course: courses.length ? courses.join(', ') : 'None',
      books: books.length ? books.join(', ') : 'None',
      enrolledCoursesCount: courses.length,
      purchasedBooksCount: books.length,
      createdAt: u.created_at,
      status: u.status,
    };
  });
  res.json({ users: result });
});

app.post('/api/admin/users', requireAdmin, async (req, res) => {
  try {
    const { name, email, phone = '', city = '', status = 'Active', password = 'Learner@2026' } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }
    const existing = queryOne('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', [email.trim()]);
    if (existing) {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    const id = `u-${crypto.randomUUID().slice(0, 8)}`;
    const initials = name
      .trim()
      .split(/\s+/)
      .map((s) => s[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    const hash = await bcrypt.hash(password, 10);
    runSql(
      `INSERT INTO users (id, name, initials, email, password_hash, role, phone, city, status)
       VALUES (?, ?, ?, ?, ?, 'learner', ?, ?, ?)`,
      [id, name.trim(), initials || 'LR', email.trim(), hash, phone, city, status]
    );
    return res.status(201).json({ id, name: name.trim(), email: email.trim(), phone, city, status });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create user.' });
  }
});

app.put('/api/admin/users/:id', requireAdmin, (req, res) => {
  const existing = queryOne('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'User not found.' });
  const { name, email, phone, city, status } = req.body || {};
  runSql(
    `UPDATE users SET name = ?, email = ?, phone = ?, city = ?, status = ? WHERE id = ?`,
    [
      name !== undefined ? String(name).trim() : existing.name,
      email !== undefined ? String(email).trim() : existing.email,
      phone !== undefined ? String(phone) : existing.phone,
      city !== undefined ? String(city) : existing.city,
      status !== undefined ? String(status) : existing.status,
      req.params.id,
    ]
  );
  return res.json({ success: true });
});

app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
  const existing = queryOne("SELECT id FROM users WHERE id = ? AND role = 'learner'", [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'User not found.' });
  runSql('DELETE FROM enrollments WHERE user_id = ?', [req.params.id], false);
  runSql('DELETE FROM book_purchases WHERE user_id = ?', [req.params.id], false);
  runSql('DELETE FROM users WHERE id = ?', [req.params.id]);
  return res.json({ success: true });
});

// ================= ADMIN CATEGORIES =================

app.get('/api/admin/categories', requireAdmin, (_req, res) => {
  const cats = queryAll('SELECT * FROM categories ORDER BY name ASC');
  const courses = queryAll('SELECT category FROM courses');
  const counts = {};
  for (const c of courses) {
    const k = (c.category || '').toLowerCase();
    counts[k] = (counts[k] || 0) + 1;
  }
  res.json({
    categories: cats.map((cat) => ({
      ...cat,
      published: Boolean(cat.published),
      coursesCount: counts[(cat.name || '').toLowerCase()] || 0,
    })),
  });
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const { name, published = true } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Category name is required.' });
  }
  const cleanName = String(name).trim();
  const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
  try {
    runSql(
      'INSERT INTO categories (id, name, slug, published) VALUES (?, ?, ?, ?)',
      [id, cleanName, slug || id, published ? 1 : 0]
    );
    broadcastEvent('catalog_updated', { entity: 'category', action: 'create', id });
    return res.status(201).json({ category: { id, name: cleanName, slug, published: Boolean(published), coursesCount: 0 } });
  } catch {
    return res.status(409).json({ error: 'Category already exists.' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const existing = queryOne('SELECT * FROM categories WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });
  const { name, published } = req.body || {};
  const nextName = name !== undefined ? String(name).trim() : existing.name;
  const nextSlug = nextName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  runSql(
    'UPDATE categories SET name = ?, slug = ?, published = ? WHERE id = ?',
    [nextName, nextSlug || existing.slug, published !== undefined ? (published ? 1 : 0) : existing.published, req.params.id]
  );
  broadcastEvent('catalog_updated', { entity: 'category', action: 'update', id: req.params.id });
  return res.json({ success: true });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const existing = queryOne('SELECT id FROM categories WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });
  runSql('DELETE FROM categories WHERE id = ?', [req.params.id]);
  broadcastEvent('catalog_updated', { entity: 'category', action: 'delete', id: req.params.id });
  return res.json({ success: true });
});

// ================= ADMIN UPCOMING / SCHEDULED CLASSES =================

app.post('/api/admin/upcoming-classes', requireAdmin, (req, res) => {
  const { date, time, course, session = 'Live Session', meetingLink = '', status = 'Scheduled' } = req.body || {};
  if (!course || !date || !time) {
    return res.status(400).json({ error: 'Class title, date, and time are required.' });
  }
  const id = `up-${crypto.randomUUID().slice(0, 8)}`;
  runSql(
    `INSERT INTO upcoming_classes (id, date_label, time_label, course, session, meeting_link, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, String(date), String(time), String(course), String(session), String(meetingLink), String(status)]
  );
  broadcastEvent('catalog_updated', { entity: 'upcoming_class', action: 'create', id });
  return res.status(201).json({
    upcomingClass: { id, date, time, course, session, meetingLink, status },
  });
});

app.put('/api/admin/upcoming-classes/:id', requireAdmin, (req, res) => {
  const existing = queryOne('SELECT * FROM upcoming_classes WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Scheduled class not found.' });
  const { date, time, course, session, meetingLink, status } = req.body || {};
  runSql(
    `UPDATE upcoming_classes SET date_label = ?, time_label = ?, course = ?, session = ?, meeting_link = ?, status = ? WHERE id = ?`,
    [
      date ?? existing.date_label,
      time ?? existing.time_label,
      course ?? existing.course,
      session ?? existing.session,
      meetingLink ?? existing.meeting_link,
      status ?? existing.status,
      req.params.id,
    ]
  );
  broadcastEvent('catalog_updated', { entity: 'upcoming_class', action: 'update', id: req.params.id });
  return res.json({ success: true });
});

app.delete('/api/admin/upcoming-classes/:id', requireAdmin, async (req, res) => {
  const existing = queryOne('SELECT * FROM upcoming_classes WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Scheduled class not found.' });
  const zoomId = extractZoomMeetingId(existing.meeting_link);
  if (zoomId) {
    await deleteZoomMeeting(zoomId).catch((e) => console.warn('Zoom delete warning:', e.message));
  }
  runSql('DELETE FROM upcoming_classes WHERE id = ?', [req.params.id]);
  broadcastEvent('catalog_updated', { entity: 'upcoming_class', action: 'delete', id: req.params.id });
  return res.json({ success: true });
});

// ================= SITE SETTINGS =================

app.get('/api/settings', (_req, res) => {
  const rows = queryAll('SELECT key, value FROM site_settings');
  const settings = {};
  for (const r of rows) settings[r.key] = r.value;
  res.json({ settings });
});

app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  const rows = queryAll('SELECT key, value FROM site_settings');
  const settings = {};
  for (const r of rows) settings[r.key] = r.value;
  res.json({ settings });
});

// ================= NOTIFICATIONS & EXPO PUSH =================

app.get('/api/notifications', (req, res) => {
  const userId = String(req.query.userId || DEFAULT_LEARNER_ID);
  const rows = queryAll(
    'SELECT * FROM notifications WHERE user_id = ? OR user_id = ? ORDER BY created_at DESC LIMIT 50',
    [userId, 'all']
  );
  const notifications = rows.map((r) => {
    let params = {};
    try {
      params = JSON.parse(r.params_json || '{}');
    } catch {
      params = {};
    }
    return {
      id: r.id,
      userId: r.user_id,
      title: r.title,
      body: r.body,
      screen: r.screen || 'Home',
      params,
      unread: !r.is_read,
      deliveryStatus: r.delivery_status,
      createdAt: r.created_at,
    };
  });
  res.json({
    notifications,
    unreadCount: notifications.filter((n) => n.unread).length,
  });
});

app.put('/api/notifications/:id/read', (req, res) => {
  runSql('UPDATE notifications SET is_read = 1 WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

app.put('/api/notifications/read-all', (req, res) => {
  const userId = String(req.body?.userId || req.query.userId || DEFAULT_LEARNER_ID);
  runSql('UPDATE notifications SET is_read = 1 WHERE user_id = ? OR user_id = ?', [userId, 'all']);
  res.json({ success: true });
});

app.post('/api/notifications/push-token', (req, res) => {
  const { userId = DEFAULT_LEARNER_ID, expoPushToken, platform = 'android' } = req.body || {};
  if (!isValidExpoPushToken(expoPushToken)) {
    return res.status(400).json({ error: 'Valid ExpoPushToken is required.' });
  }
  const id = `pt-${crypto.randomUUID().slice(0, 8)}`;
  runSql(
    `INSERT OR REPLACE INTO push_tokens (id, user_id, expo_push_token, platform, updated_at)
     VALUES (COALESCE((SELECT id FROM push_tokens WHERE expo_push_token = ?), ?), ?, ?, ?, datetime('now'))`,
    [expoPushToken.trim(), id, String(userId), expoPushToken.trim(), String(platform)]
  );
  return res.json({ success: true });
});

app.get('/api/admin/notifications', requireAdmin, (_req, res) => {
  const rows = queryAll('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 100');
  res.json({ notifications: rows });
});

app.post('/api/admin/notifications/send', requireAdmin, async (req, res) => {
  try {
    const {
      targetType = 'all', // 'all' | 'user' | 'category'
      targetUserId = '',
      title,
      body,
      screen = 'Home',
      params = {},
    } = req.body || {};

    if (!title || !body) {
      return res.status(400).json({ error: 'Notification title and message are required.' });
    }

    let targetUsers = [];
    if (targetType === 'user' && targetUserId) {
      targetUsers = queryAll('SELECT id FROM users WHERE id = ?', [String(targetUserId)]);
    } else if (targetType === 'category') {
      targetUsers = queryAll(
        'SELECT DISTINCT u.id FROM users u JOIN enrollments e ON e.user_id = u.id'
      );
    } else {
      targetUsers = queryAll("SELECT id FROM users WHERE role = 'learner'");
    }

    const userIds = targetUsers.map((u) => u.id);
    for (const uid of userIds) {
      runSql(
        `INSERT INTO notifications (id, user_id, title, body, screen, params_json, is_read, delivery_status)
         VALUES (?, ?, ?, ?, ?, ?, 0, 'sent')`,
        [crypto.randomUUID(), uid, String(title).trim(), String(body).trim(), String(screen), JSON.stringify(params)],
        false
      );
    }
    persistDb();

    // Fetch Expo push tokens for matching users
    const tokenRows =
      userIds.length > 0
        ? queryAll(
            `SELECT expo_push_token FROM push_tokens WHERE user_id IN (${userIds.map(() => '?').join(',')})`,
            userIds
          )
        : [];

    const pushMessages = tokenRows.map((t) => ({
      to: t.expo_push_token,
      sound: 'default',
      title: String(title).trim(),
      body: String(body).trim(),
      data: { screen, params },
      channelId: 'default',
    }));

    const pushResult = await sendExpoPushMessages(pushMessages);

    if (pushResult.invalidTokens.length > 0) {
      for (const bad of pushResult.invalidTokens) {
        runSql('DELETE FROM push_tokens WHERE expo_push_token = ?', [bad], false);
      }
      persistDb();
    }

    return res.status(201).json({
      success: true,
      inAppCount: userIds.length,
      pushSent: pushResult.sent,
      pushFailed: pushResult.failed,
    });
  } catch (err) {
    console.error('Admin notification send error:', err);
    return res.status(500).json({ error: 'Failed to send notification.' });
  }
});

// ================= CONSULTANTS =================

function formatConsultant(row) {
  let specializations = [];
  let options = ['Video Consultation', 'Audio Consultation', 'Chat Consultation'];
  try {
    specializations = JSON.parse(row.specializations_json || '[]');
  } catch {
    specializations = [];
  }
  try {
    options = JSON.parse(row.options_json || '[]');
  } catch {
    options = ['Video Consultation', 'Audio Consultation', 'Chat Consultation'];
  }
  return {
    id: row.id,
    name: row.name,
    designation: row.designation,
    category: row.category,
    experience: row.experience,
    qualifications: row.qualifications,
    specializations,
    biography: row.biography,
    consultationDescription: row.consultation_description,
    options,
    pricePerHour: Number(row.price_per_hour),
    rating: Number(row.rating),
    reviewsCount: Number(row.reviews_count),
    bookingsCount: Number(row.bookings_count),
    whatsappNumber: row.whatsapp_number,
    callNumber: row.call_number,
    image: row.image,
    active: Boolean(row.active),
    online: Boolean(row.online),
  };
}

app.get('/api/consultants', (_req, res) => {
  const rows = queryAll('SELECT * FROM consultants WHERE active = 1 ORDER BY created_at ASC');
  res.json({ consultants: rows.map(formatConsultant) });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const body = req.body || {};
  for (const [key, val] of Object.entries(body)) {
    runSql('INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)', [key, String(val ?? '')], false);
  }
  persistDb();
  broadcastEvent('catalog_updated', { entity: 'settings', action: 'update' });
  return res.json({ success: true });
});

app.get('/api/admin/transactions', requireAdmin, (_req, res) => {
  const rows = queryAll('SELECT * FROM transactions ORDER BY created_at DESC');
  res.json({
    transactions: rows.map((t) => ({
      id: t.id,
      user: t.user_name,
      item: t.item,
      amount: `₹${Number(t.amount).toLocaleString('en-IN')}`,
      mode: t.mode,
      status: t.status,
      date: t.date_label,
    })),
  });
});

app.get('/api/admin/media', requireAdmin, (_req, res) => {
  const rows = queryAll('SELECT * FROM media_assets ORDER BY created_at DESC');
  res.json({ media: rows });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled API error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// ================= START =================

initDatabase()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`RealVaastu API listening on http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
