# RealVaastu Mobile App (Android & iOS)

This directory contains the native **Expo / React Native** project for the **RealVaastu Customer Mobile App**.

---

### Features Included
- **All 6 Screens** from the design:
  1. `HomeScreen`: Enrolled classes, quick action buttons, active class reminder.
  2. `ExploreScreen`: Browse Astrology & Vasthu live classes with price tags.
  3. `CourseDetailScreen`: Syllabus, sessions, certificate, and enrollment.
  4. `MyClassesScreen`: Upcoming live batches with direct meeting link launch.
  5. `BookStoreScreen`: E-Book library with search & instant purchase.
  6. `BookReaderScreen`: Secure in-app read-only viewer with page navigation and screenshot protection.

---

### How to Run Locally

1. **Navigate to the Expo folder**:
   ```bash
   cd user-ui/expo-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the Expo Development Server**:
   ```bash
   npx expo start
   ```

4. **Run on Device or Emulator**:
   - **Android Emulator**: Press `a` in the terminal.
   - **iOS Simulator** (macOS): Press `i` in the terminal.
   - **Physical Device**: Scan the QR code using the **Expo Go** app from Google Play Store or Apple App Store.

---

### Building Standalone APK / App Bundle (EAS Build)

To build a production `.apk` or `.aab` for the Google Play Store:
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
