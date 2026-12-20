# Website to Mobile App Feature Mapping

| Website Page | Mobile App Native Screen | Shared Backend Endpoint |
|---|---|---|
| `/` (`HomePage`) | `HomeScreen` (Tab: Home) | `GET /api/courses`, `GET /api/books`, `GET /api/learner/state`, `GET /api/notifications` |
| `/classes` (`ExploreClassesPage`) | `ClassesScreen` (Tab: Classes) | `GET /api/courses` |
| `/classes/:id` (`CourseDetailPage`) | `CourseDetailScreen` (Stack) | `GET /api/courses/:id`, `POST /api/payments/create-order`, `POST /api/learner/purchase` |
| `/books` (`BookStorePage`) | `BooksScreen` (Tab: Books) | `GET /api/books` |
| `/books/:id` (`BookDetailPage`) | `BookDetailScreen` (Stack) | `GET /api/books/:id`, `POST /api/learner/purchase` |
| `/reader/:id` (`BookReaderPage`) | `BookReaderScreen` (Stack) | `PUT /api/learner/bookmarks`, `PUT /api/learner/reading-progress` |
| `/my-classes` (`MyClassesPage`) | `MyLearningScreen` (Tab: My Learning) | `GET /api/learner/state` |
| `/consultation` (`ConsultationPage`) | `ConsultationScreen` (Tab: Consultation) | `GET /api/consultants`, `POST /api/consultations/book` |
| `/profile` (`ProfilePage`) | `ProfileScreen` (Header Avatar / Stack) | `GET /api/learner/state`, `PUT /api/learner/profile` |
| `/login`, `/register`, `/forgot-password` | `LoginScreen`, `RegisterScreen`, `ForgotPasswordScreen` | `POST /api/auth/learner/*` |
| Header Bell Popover | `NotificationsScreen` (Stack + In-App Centre) | `GET /api/notifications`, `PUT /api/notifications/read-all`, `POST /api/notifications/push-token` |
