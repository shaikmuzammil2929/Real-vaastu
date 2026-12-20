# RealVaastu Shared Backend API Documentation

Base URL: `http://16.113.78.21` (or `https://real-vaastu.vercel.app`)

## Health & Config
- `GET /api/health` — Database, S3, Zoom, SMTP, Razorpay health
- `GET /api/config/public` — Public Google Client ID
- `GET /api/events` — Server-Sent Events (SSE) for real-time catalog & dashboard sync

## Learner Authentication
- `POST /api/auth/learner/register` — Register & send 6-digit Gmail OTP
- `POST /api/auth/learner/verify-otp` — Verify OTP & issue JWT
- `POST /api/auth/learner/resend-otp` — Resend OTP
- `POST /api/auth/learner/login` — Email & password login
- `POST /api/auth/learner/google` — Google OAuth token verification
- `POST /api/auth/learner/forgot-password` — Send reset link & OTP via Gmail SMTP
- `POST /api/auth/learner/reset-password` — Reset password with token/OTP
- `GET /api/auth/learner/me` — Get authenticated learner profile

## Catalog & Consultants
- `GET /api/courses`, `GET /api/courses/:id`
- `GET /api/books`, `GET /api/books/:id`
- `GET /api/categories`
- `GET /api/upcoming-classes`
- `GET /api/consultants`

## Learner State & Payments
- `GET /api/learner/state?userId=...`
- `POST /api/learner/purchase`
- `PUT /api/learner/profile`
- `PUT /api/learner/bookmarks`
- `PUT /api/learner/reading-progress`
- `POST /api/payments/create-order` (Razorpay)
- `POST /api/payments/verify` (Razorpay HMAC signature verification)

## Notifications & Expo Push API
- `GET /api/notifications?userId=...` — Fetch in-app notifications & unread count
- `PUT /api/notifications/:id/read` — Mark single notification read
- `PUT /api/notifications/read-all` — Mark all notifications read for user
- `POST /api/notifications/push-token` — Register Expo Push Token (`ExponentPushToken[...]`)
- `POST /api/admin/notifications/send` — Send notification to all users / selected user / category via Expo Push API & save to DB
- `GET /api/admin/notifications` — List notification history & delivery status
