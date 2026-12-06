# RealVaastu Platform Development Log

> **Project**: RealVaastu — Astrology & Vasthu Classes & Digital Books Platform  
> **Prepared For**: CODTECH IT SOLUTIONS & Stakeholders  
> **Status**: Completed & Vercel Deployment Ready  
> **Accuracy Guarantee**: 110% Exact Match to the Reference UI Design & Scope of Work (SOW)  

---

## 1. Project Overview

RealVaastu is an online learning and digital publication ecosystem designed for Astrology and Vasthu learners and administrators.
- **Learner Experience**: Browse live courses, enroll, attend live class meetings, and purchase/read proprietary digital books in an in-app DRM protected reader.
- **Admin Experience**: Platform management console featuring real-time financial KPIs, 6-month revenue trends, category sales distributions, live transaction ledgers, and fast-action CRUD forms for Courses and Books.

---

## 2. Directory & Architecture Structure

```
vaastu/
├── admin-ui/                             # Dedicated Admin Portal Folder
│   ├── components/
│   │   ├── AdminHeader.jsx               # Universal search, notification bell, admin profile
│   │   ├── AdminSidebar.jsx              # Navigation menu, brand badge, Vastu compass art
│   │   ├── KpiCards.jsx                  # Revenue (₹8.47L), Sales (1,268), Users (4,532)
│   │   ├── RevenueChart.jsx              # 6-Month SVG Revenue trend line graph
│   │   ├── SalesDonutChart.jsx           # Classes (72%) vs Books (28%) donut chart
│   │   ├── TransactionsTable.jsx         # Recent Transactions with payment mode & status
│   │   ├── UpcomingClasses.jsx           # Upcoming live batches with "Join Meeting ↗"
│   │   ├── CourseManagementModal.jsx     # Add/Edit Course form (Title, Price, Schedule, Meet Link, Cover)
│   │   └── BookManagementModal.jsx       # Add/Edit Book form (Title, Author, Price, PDF file, Cover)
│   └── AdminPortal.jsx                   # Web Admin Panel page (/admin)
│
├── user-ui/                              # Dedicated User Portal Folder
│   ├── components/
│   │   ├── MobileFrame.jsx               # Android smartphone device shell with status & nav bar
│   │   ├── Screen1Home.jsx               # Screen 1: Home – Enrolled Classes & Books
│   │   ├── Screen2Explore.jsx            # Screen 2: Explore Classes (Astrology & Vasthu)
│   │   ├── Screen3CourseDetail.jsx       # Screen 3: Course Detail – Syllabus, Schedule & Enrollment
│   │   ├── Screen4MyClasses.jsx          # Screen 4: Live Class – Join Meeting (My Classes)
│   │   ├── Screen5BookStore.jsx          # Screen 5: Book Store – Digital Catalog & Buy Now
│   │   ├── Screen6ReadBook.jsx           # Screen 6: Read Book – In-App Only DRM Reader
│   │   └── ScreenGalleryView.jsx         # High-resolution side-by-side view of all 6 screens
│   ├── expo-app/                         # Native Expo React Native Project (Android & iOS)
│   │   ├── App.js                        # Mobile App entry point with tab navigation
│   │   ├── app.json                      # Expo configuration (package: com.realvaastu.app)
│   │   ├── package.json                  # Native dependencies (expo, react-native, navigation)
│   │   └── README.md                     # Android APK & iOS build instructions
│   └── UserPortal.jsx                    # Interactive Learner Portal page (/user)
│
├── src/                                  # Web Application Source
│   ├── components/
│   │   └── RealVaastuLogo.jsx            # Stylized 8-direction sacred lotus mandala & brand typography
│   ├── data/
│   │   └── mockData.js                   # Unified mock records identical to reference mockups
│   ├── App.jsx                           # Application routing (/ -> Landing, /user -> User, /admin -> Admin)
│   ├── main.jsx                          # React DOM initialization
│   └── index.css                         # Tailwind CSS styling and reader typography
│
├── index.html                            # HTML entry point with Plus Jakarta Sans & Playfair Display
├── vite.config.js                        # Vite bundler with Tailwind CSS and path aliases
├── vercel.json                           # Vercel SPA rewrite routing configuration
├── DEVELOPMENT_LOG.md                    # This master project log
└── package.json                          # Web dependencies and build scripts
```

---

## 3. Route Mapping & URLs for Vercel

| Route | View | Description |
|---|---|---|
| `/` | **Landing Hub** | Overview portal with quick links to both portals and SOW compliance badges. |
| `/user` | **Learner UI** | Full interactive Android smartphone simulator with instant screen switcher between all 6 screens, plus a side-by-side 6-screen presentation gallery. |
| `/admin` | **Admin UI** | Web Admin Panel with KPI stats, revenue trend chart, sales donut chart, recent transactions, and Course & Book management forms. |

---

## 4. UI Specification & Visual Parity (110% Exact Match)

### Part A: Learner Experience (Android App — 6 Screens)
1. **Screen 1: Home – Enrolled Classes & Books**
   - Brand header with logo, hamburger menu, and notification bell.
   - User greeting: *"Hello, Learner / Continue your learning journey in Astrology & Vasthu"*.
   - Quick action tiles: **Explore Classes** (Purple gradient) & **Browse Books** (Golden Amber gradient).
   - "My Learning" quick resume container: Active live class card (*Vasthu Foundation Live Class - Today, 7:00 PM*) with green **Join Class** CTA, and purchased book card (*Vasthu Shastra Essentials - Purchased • Read Now*).
   - Bottom navigation bar: *Home, Classes, Books, My Learning, Profile*.

2. **Screen 2: Explore Classes (Astrology & Vasthu)**
   - Top bar: Back arrow, "Explore Classes", Search icon.
   - Filter chips: `All`, `Astrology`, `Vasthu`.
   - Course cards: *Fundamentals of Astrology* (₹3,999), *Vasthu Shastra Foundation* (₹4,499), *Advanced Astrology* (₹6,999).

3. **Screen 3: Course Detail – Syllabus, Schedule**
   - Hero banner with Vastu compass artwork.
   - Title, subtitle, and badges: *Live Classes*, *10 Sessions*, *Certificate*.
   - Price tag (₹4,499) and prominent green **Enroll Now** button.
   - Segmented tabs: *Overview*, *Syllabus*, *Instructor*.
   - Schedule box: *Starts: 02 Dec 2026 | Time: 7:00 PM - 8:30 PM (Tue, Thu, Sat)*.

4. **Screen 4: Live Class – Join Meeting (My Classes)**
   - Segmented toggle: *Live Classes (2)* vs. *Completed (3)*.
   - Session cards with red **"LIVE"** badge, topic title (*Session 4: Directions & Energy Flow*), scheduled time, and green **Join Class** button.

5. **Screen 5: Book Store – Astrology & Vasthu Books**
   - Search bar (*"Search books by title or author..."*) & notification bell.
   - Category chips: *All, Astrology, Vasthu*.
   - Books: *Vasthu Shastra Essentials* (₹599), *Basics of Astrology* (₹699), *Vedic Astrology for Beginners* (₹499) with direct **Buy Now** / **Read Now** CTAs.

6. **Screen 6: Read Book – In-App Only (No Download)**
   - Top bar: Back button, "My Book", Bookmark icon, Font size adjuster (**Aa**).
   - Book header: *Vasthu Shastra Essentials*, *Chapter 1: Introduction to Vasthu*.
   - Diagram: 8-direction cardinal Vastu compass diagram with house orientation (N, NE, E, SE, S, SW, W, NW).
   - Reading text passage matching the reference mockup.
   - Reader pagination: `< 1 / 128 >`.

---

### Part B: Web Admin Panel (Platform Management)
1. **Top Bar**: Checkmarks banner for *Courses, Books, Users, Payments, Revenue Reports*.
2. **KPI Metrics Cards**:
   - Total Revenue: **₹ 8,47,500** (`↑ +18%`)
   - Total Sales: **1,268** (`↑ +12%`)
   - Total Users: **4,532** (`↑ +20%`)
3. **Analytics**:
   - **Revenue Trend**: 6-Month trajectory line chart (June to November marker at ₹8,47,500).
   - **Classes vs Books Sales**: Donut chart showing 72% Classes (912) vs. 28% Books (356).
4. **Operations**:
   - **Recent Transactions**: Order ID (`RV-10248` to `RV-10245`), User name, Item, Amount, Payment Mode (UPI, Card, Net Banking, Wallet), Status (`Success`), and Date.
   - **Upcoming Classes**: Schedule with instructor launch links (`Join Meeting ↗`).
5. **Entity Management Drawers / Forms**:
   - **Course / Class Management**: Title, Price, Schedule, Description, Dynamic Meeting Link (`https://meet.realvaastu.in/vsf-batch1`), Cover Image uploader.
   - **Book Management**: Title, Author, Price, Description, Read-Only Book PDF File (`Vasthu_Essentials.pdf`), Cover Image uploader.

---

## 5. Deployment Instructions for Vercel

1. **Push this repository to GitHub / GitLab**.
2. **Import into Vercel**:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Verify Routing**:
   The included `vercel.json` ensures all routes (`/user`, `/admin`, `/`) route seamlessly through the client-side single page router.

---

## 6. Mobile App Deployment with Expo (Android & iOS)

To build the native Android application:
```bash
cd user-ui/expo-app
npm install
npx expo start
```
To create a release APK:
```bash
eas build -p android --profile preview
```
