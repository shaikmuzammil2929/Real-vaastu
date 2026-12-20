# RealVaastu – Complete Website Audit

Reference URLs:
- `https://vaastu-xi.vercel.app/`
- `https://real-vaastu.vercel.app/`
- Shared Backend API: `http://16.113.78.21` (proxied via `/api/*`)

## Brand Identity & Design System
- **Palette**:
  - Parchment Background: `#FDF9EC` / `#FAF8F5`
  - Forest Green Primary: `#115B2E` / `#0A5828` / `#047857`
  - Warm Gold Accent: `#CC9429` / `#BB801A` / `#FDE047`
  - Card Borders: `#EAE2D3` / `#E5DEC9`
  - Primary Text: `#141916` / `#143622`
- **Typography**: `Plus Jakarta Sans` (UI), `Playfair Display` (Brand serif heading).
- **Assets**: `/assets/clean/logo_emblem.png`, `/assets/home-temple-gopuram.png`, `/assets/generated/*`, `/logo.png`.

## Page & Route Inventory
| Route | Page Component | Key Features & API |
|---|---|---|
| `/` | `HomePage.jsx` | Greeting + Temple Gopuram, Explore Classes & Browse Books pills, Book a Consultation banner, Explore Categories 5-col grid, My Learning (live class + purchased book), Recommended Next. |
| `/classes` | `ExploreClassesPage.jsx` | Search bar, 12-item Category Icon Grid (`All`, `Astrology`, `Vaastu`, `Books`, `Numerology`, etc.), course cards with thumbnail, sessions, price, arrow button. |
| `/classes/:courseId` | `CourseDetailPage.jsx` | Hero banner, rating, enrolled count, Overview/Syllabus/Instructor tabs, Enroll Now (Razorpay checkout) or Join Live Class. |
| `/my-classes` | `MyClassesPage.jsx` | Enrolled live classes with progress bar & Join Meeting link, Purchased Books with Read Now. |
| `/books` | `BookStorePage.jsx` | Search bar, 10-item Category Icon Grid, book cards with cover, author, rating, reviews, price, bookmark toggle, buy/read button. |
| `/books/:bookId` | `BookDetailPage.jsx` | Book cover, author, pages, file size, description, Buy Now (Razorpay) or Open Reader. |
| `/reader/:bookId` | `BookReaderPage.jsx` | In-app DRM reader with page navigation, bookmarks, reading progress sync. |
| `/consultation` | `ConsultationPage.jsx` | Expert Consultation banner, 5 mode badges (Video/Audio/Chat/Flexible/Verified), search & category pills, consultant cards, Profile & Schedule slot modal, WhatsApp & Direct Call. |
| `/profile` | `ProfilePage.jsx` | User profile card, Edit Name/City, Reminders & Email toggles, stats, Sign Out. |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | `AuthPages.jsx` | Email/Password login, Create Account + 6-digit Gmail OTP, Continue with Google OAuth, Forgot/Reset Password via Gmail SMTP. |
| `/admin/*` | `AdminPortal.jsx` | Dashboard KPIs & charts, Live Classes, Scheduled Classes, Recordings, Books, Users, Categories/Courses, Consultant Management, Reports, Settings, Notifications. |
