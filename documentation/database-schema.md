# Shared Database Schema (SQLite `server/data/realvaastu.db`)

1. `users`: `id, name, initials, email, password_hash, role, phone, city, preferred_language, live_reminders, email_updates, status, email_verified, created_at`
2. `categories`: `id, name, slug, published, created_at`
3. `courses`: `id, title, subtitle, category, sessions, type, price, rating, enrolled_count, badge, image, banner_image, schedule, meeting_link, overview, syllabus_json, instructor_json, published, created_at, updated_at`
4. `books`: `id, title, author, category, price, pages, file_size, file_name, file_url, description, cover, published, created_at, updated_at`
5. `enrollments`: `id, user_id, course_id, progress, created_at`
6. `book_purchases`: `id, user_id, book_id, reading_page, bookmarks_json, created_at`
7. `transactions`: `id, user_id, user_name, item, item_type, item_id, amount, mode, status, date_label, created_at`
8. `upcoming_classes`: `id, date_label, time_label, course, session, meeting_link, status, created_at`
9. `media_assets`: `id, s3_key, url, original_name, mime_type, size_bytes, folder, created_at`
10. `site_settings`: `key, value`
11. `otp_codes`: `email, otp, purpose, expires_at`
12. `password_resets`: `token, email, expires_at`
13. `push_tokens`: `id, user_id, expo_push_token, platform, updated_at`
14. `notifications`: `id, user_id, title, body, screen, params_json, is_read, delivery_status, created_at`
15. `consultants`: `id, name, designation, category, experience, qualifications, specializations_json, biography, consultation_description, options_json, price_per_hour, rating, reviews_count, bookings_count, whatsapp_number, call_number, image, active, online, created_at`
