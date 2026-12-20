import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'realvaastu.db');

let db = null;

export async function initDatabase() {
  if (db) return db;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  createSchema();
  await seedIfEmpty();
  persistDb();
  return db;
}

export function persistDb() {
  if (!db) return;
  const data = db.export();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, Buffer.from(data));
  fs.renameSync(tmpPath, DB_PATH);
}

export function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function runSql(sql, params = [], persist = true) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();
  if (persist) {
    persistDb();
  }
}

function createSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      initials TEXT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'learner',
      phone TEXT DEFAULT '',
      city TEXT DEFAULT '',
      preferred_language TEXT DEFAULT 'English',
      live_reminders INTEGER DEFAULT 1,
      email_updates INTEGER DEFAULT 1,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      published INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Vasthu',
      sessions TEXT DEFAULT '8 Sessions',
      type TEXT DEFAULT 'Live Classes',
      price REAL NOT NULL DEFAULT 0,
      rating REAL DEFAULT 4.9,
      enrolled_count INTEGER DEFAULT 0,
      badge TEXT DEFAULT '',
      image TEXT DEFAULT '',
      banner_image TEXT DEFAULT '',
      schedule TEXT DEFAULT '',
      meeting_link TEXT DEFAULT '',
      overview TEXT DEFAULT '',
      syllabus_json TEXT DEFAULT '[]',
      instructor_json TEXT DEFAULT '{}',
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS books (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Vasthu',
      price REAL NOT NULL DEFAULT 0,
      pages INTEGER DEFAULT 120,
      file_size TEXT DEFAULT '',
      file_name TEXT DEFAULT '',
      file_url TEXT DEFAULT '',
      description TEXT DEFAULT '',
      cover TEXT DEFAULT '',
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      progress INTEGER DEFAULT 10,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(user_id, course_id)
    );

    CREATE TABLE IF NOT EXISTS book_purchases (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      book_id TEXT NOT NULL,
      reading_page INTEGER DEFAULT 1,
      bookmarks_json TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(user_id, book_id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      user_name TEXT NOT NULL,
      item TEXT NOT NULL,
      item_type TEXT DEFAULT 'course',
      item_id TEXT DEFAULT '',
      amount REAL NOT NULL DEFAULT 0,
      mode TEXT DEFAULT 'UPI',
      status TEXT DEFAULT 'Success',
      date_label TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS upcoming_classes (
      id TEXT PRIMARY KEY,
      date_label TEXT NOT NULL,
      time_label TEXT NOT NULL,
      course TEXT NOT NULL,
      session TEXT NOT NULL,
      meeting_link TEXT DEFAULT '',
      status TEXT DEFAULT 'Upcoming',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      s3_key TEXT UNIQUE NOT NULL,
      url TEXT NOT NULL,
      original_name TEXT DEFAULT '',
      mime_type TEXT DEFAULT '',
      size_bytes INTEGER DEFAULT 0,
      folder TEXT DEFAULT 'media',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      email TEXT PRIMARY KEY,
      otp TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'verify',
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      token TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS push_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expo_push_token TEXT UNIQUE NOT NULL,
      platform TEXT DEFAULT 'android',
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      screen TEXT DEFAULT 'Home',
      params_json TEXT DEFAULT '{}',
      is_read INTEGER DEFAULT 0,
      delivery_status TEXT DEFAULT 'delivered',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS consultants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      designation TEXT DEFAULT '',
      category TEXT DEFAULT 'Vaastu',
      experience TEXT DEFAULT '',
      qualifications TEXT DEFAULT '',
      specializations_json TEXT DEFAULT '[]',
      biography TEXT DEFAULT '',
      consultation_description TEXT DEFAULT '',
      options_json TEXT DEFAULT '["Video Consultation","Audio Consultation","Chat Consultation"]',
      price_per_hour REAL DEFAULT 1500,
      rating REAL DEFAULT 4.9,
      reviews_count INTEGER DEFAULT 120,
      bookings_count INTEGER DEFAULT 0,
      whatsapp_number TEXT DEFAULT '',
      call_number TEXT DEFAULT '',
      image TEXT DEFAULT '',
      active INTEGER DEFAULT 1,
      online INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  try {
    db.run('ALTER TABLE users ADD COLUMN email_verified INTEGER DEFAULT 1');
  } catch {
    // Column already exists
  }
}

async function seedIfEmpty() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@realvaastu.in';
  const adminPassword = process.env.ADMIN_PASSWORD || 'RealVaastu@2026';

  const existingAdmin = queryOne('SELECT id FROM users WHERE role = ?', ['admin']);
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash(adminPassword, 10);
    runSql(
      `INSERT INTO users (id, name, initials, email, password_hash, role, phone, city, status)
       VALUES (?, ?, ?, ?, ?, 'admin', ?, ?, 'Active')`,
      ['admin-1', 'Ganesh N', 'GN', adminEmail, adminHash, '+91 98450 00000', 'Hyderabad, India'],
      false
    );
  }

  const existingLearner = queryOne('SELECT id FROM users WHERE id = ?', ['u1']);
  if (!existingLearner) {
    const learnerHash = await bcrypt.hash('Learner@2026', 10);
    runSql(
      `INSERT INTO users (id, name, initials, email, password_hash, role, phone, city, preferred_language, live_reminders, email_updates, status)
       VALUES (?, ?, ?, ?, ?, 'learner', ?, ?, 'English', 1, 1, 'Active')`,
      ['u1', 'Rajesh Kumar', 'RK', 'rajesh.learner@realvaastu.in', learnerHash, '+91 98450 12345', 'Bengaluru, India'],
      false
    );
    const extraLearners = [
      ['u2', 'Priya M.', 'PM', 'priya.m@yahoo.com', '+91 97412 89012', 'Chennai, India'],
      ['u3', 'Anil S.', 'AS', 'anil.s@outlook.com', '+91 99880 34567', 'Mumbai, India'],
      ['u4', 'Sunitha R.', 'SR', 'sunitha.r@gmail.com', '+91 94480 67890', 'Hyderabad, India'],
    ];
    for (const [id, name, initials, email, phone, city] of extraLearners) {
      runSql(
        `INSERT OR IGNORE INTO users (id, name, initials, email, password_hash, role, phone, city, status)
         VALUES (?, ?, ?, ?, ?, 'learner', ?, ?, 'Active')`,
        [id, name, initials, email, learnerHash, phone, city],
        false
      );
    }
  }

  const catCount = queryOne('SELECT COUNT(*) as cnt FROM categories');
  if (!catCount || catCount.cnt === 0) {
    runSql(`INSERT INTO categories (id, name, slug, published) VALUES ('cat-1', 'Vasthu', 'vasthu', 1)`, [], false);
    runSql(`INSERT INTO categories (id, name, slug, published) VALUES ('cat-2', 'Astrology', 'astrology', 1)`, [], false);
  }

  const courseCount = queryOne('SELECT COUNT(*) as cnt FROM courses');
  if (!courseCount || courseCount.cnt === 0) {
    const seedCourses = [
      {
        id: 'c1',
        title: 'Fundamentals of Astrology',
        subtitle: 'Planets, houses, signs and predictive chart basics',
        category: 'Astrology',
        sessions: '8 Sessions',
        type: 'Live Classes',
        price: 3999,
        rating: 4.9,
        enrolled_count: 384,
        badge: 'Popular',
        image: '/assets/generated/course-astrology-fundamentals.jpg',
        banner_image: '/assets/generated/banner-live-astrology.jpg',
        schedule: 'Starts: 28 Nov 2026 | Time: 7:00 PM - 8:30 PM (Wed, Fri)',
        meeting_link: 'https://meet.realvaastu.in/foa-batch3',
        overview: 'A foundational journey into Vedic astrology covering planetary influences, zodiac signs, bhavas, and birth chart calculations.',
        syllabus: [
          { session: 'Session 1', topic: 'Introduction to Vedic Astrology & The Zodiac' },
          { session: 'Session 2', topic: 'Planets & Their Influence in Daily Life' },
          { session: 'Session 3', topic: 'Houses (Bhavas) & Chart Layouts' },
          { session: 'Session 4', topic: 'Predictive Techniques & Dasha Basics' },
        ],
        instructor: {
          name: 'Prof. K. Narayan',
          designation: 'Senior Vedic Astrologer (22+ Yrs Exp)',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        },
      },
      {
        id: 'c2',
        title: 'Vasthu Shastra Foundation',
        subtitle: 'Learn core Vasthu principles for home, office & business spaces',
        category: 'Vasthu',
        sessions: '10 Sessions',
        type: 'Live Classes',
        price: 4499,
        rating: 5.0,
        enrolled_count: 912,
        badge: 'Best Seller',
        image: '/assets/generated/course-vasthu-foundation.jpg',
        banner_image: '/assets/generated/banner-live-vasthu.jpg',
        schedule: 'Starts: 02 Dec 2026 | Time: 7:00 PM - 8:30 PM (Tue, Thu, Sat)',
        meeting_link: 'https://meet.realvaastu.in/vsf-batch1',
        overview: 'A comprehensive live course on Vasthu Shastra covering core concepts, directions, space planning and practical applications.',
        syllabus: [
          { session: 'Session 1', topic: 'Genesis of Vasthu & The 5 Cosmic Elements' },
          { session: 'Session 2', topic: 'The 8 Cardinal & Intercardinal Directions' },
          { session: 'Session 3', topic: 'Vasthu Purusha Mandala & Grid Systems' },
          { session: 'Session 4', topic: 'Directions & Energy Flow in Residential Plots' },
          { session: 'Session 5', topic: 'Kitchen, Bedroom & Pooja Room Orientations' },
        ],
        instructor: {
          name: 'Dr. S. Raman',
          designation: 'Vasthu Master & Traditional Architect',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
        },
      },
      {
        id: 'c3',
        title: 'Advanced Astrology (Chart Analysis)',
        subtitle: 'Predictive techniques, divisional charts & transit analysis',
        category: 'Astrology',
        sessions: '12 Sessions',
        type: 'Live Classes',
        price: 6999,
        rating: 4.95,
        enrolled_count: 220,
        badge: 'Advanced',
        image: '/assets/generated/course-astrology-advanced.jpg',
        banner_image: '/assets/generated/course-astrology-advanced.jpg',
        schedule: 'Starts: 10 Dec 2026 | Time: 8:00 PM - 9:30 PM (Mon, Wed, Fri)',
        meeting_link: 'https://meet.realvaastu.in/adv-astro-batch2',
        overview: 'Deep dive into divisional charts (D9 Navamsha, D10 Dashamsha), planetary transits (Gochara), and real case study interpretations.',
        syllabus: [
          { session: 'Session 1', topic: 'Predictive Techniques & Planetary Dignities' },
          { session: 'Session 2', topic: 'D9 Navamsha Chart Mastery' },
          { session: 'Session 3', topic: 'Timing of Career, Wealth & Marriage Events' },
        ],
        instructor: {
          name: 'Dr. S. Raman & A. Venkatesh',
          designation: 'Jyotish Acharyas',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        },
      },
      {
        id: 'c4',
        title: 'Advanced Vaastu (Complete Course)',
        subtitle: 'Commercial layouts, energy balancing, remedies & architectural audits',
        category: 'Vasthu',
        sessions: '15 Sessions',
        type: 'Live Classes',
        price: 7999,
        rating: 4.98,
        enrolled_count: 185,
        badge: 'Mastery',
        image: '/assets/home-compass-square.jpg',
        banner_image: '/assets/generated/banner-live-vasthu.jpg',
        schedule: 'Starts: 15 Dec 2026 | Time: 7:30 PM - 9:00 PM (Tue, Thu, Sat)',
        meeting_link: 'https://meet.realvaastu.in/adv-vaastu-batch1',
        overview: 'Complete mastery of residential, commercial, and industrial Vaastu audits, non-structural remedies, directional energy mapping, and live blueprint critiques.',
        syllabus: [
          { session: 'Session 1', topic: 'Commercial & Industrial Plot Selection' },
          { session: 'Session 2', topic: 'Subtle Energy Grids & Marma Sthanas' },
          { session: 'Session 3', topic: 'Non-Demolition Vaastu Corrections & Remedies' },
          { session: 'Session 4', topic: 'Live Blueprint Review & Client Consultation' },
        ],
        instructor: {
          name: 'Dr. S. Raman',
          designation: 'Vasthu Master & Traditional Architect',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
        },
      },
    ];

    for (const c of seedCourses) {
      runSql(
        `INSERT INTO courses (id, title, subtitle, category, sessions, type, price, rating, enrolled_count, badge, image, banner_image, schedule, meeting_link, overview, syllabus_json, instructor_json, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          c.id, c.title, c.subtitle, c.category, c.sessions, c.type, c.price,
          c.rating, c.enrolled_count, c.badge, c.image, c.banner_image,
          c.schedule, c.meeting_link, c.overview,
          JSON.stringify(c.syllabus), JSON.stringify(c.instructor),
        ],
        false
      );
    }

    runSql(`INSERT OR IGNORE INTO enrollments (id, user_id, course_id, progress) VALUES ('e1', 'u1', 'c2', 60)`, [], false);
    runSql(`INSERT OR IGNORE INTO enrollments (id, user_id, course_id, progress) VALUES ('e2', 'u1', 'c1', 25)`, [], false);
    runSql(`INSERT OR IGNORE INTO enrollments (id, user_id, course_id, progress) VALUES ('e3', 'u3', 'c1', 40)`, [], false);
  }

  const bookCount = queryOne('SELECT COUNT(*) as cnt FROM books');
  if (!bookCount || bookCount.cnt === 0) {
    const seedBooks = [
      {
        id: 'b1',
        title: 'Vasthu Shastra Essentials',
        author: 'Dr. S. Raman',
        category: 'Vasthu',
        price: 599,
        pages: 128,
        file_size: '48 MB',
        file_name: 'Vasthu_Essentials.pdf',
        description: 'A practical guide to Vasthu Shastra for homes, offices and business spaces.',
        cover: '/assets/generated/book-vasthu-essentials.jpg',
      },
      {
        id: 'b2',
        title: 'Basics of Astrology',
        author: 'Prof. K. Narayan',
        category: 'Astrology',
        price: 699,
        pages: 184,
        file_size: '62 MB',
        file_name: 'Basics_Of_Astrology.pdf',
        description: 'A complete handbook on understanding the 12 signs, 9 planets and twelve astrological houses.',
        cover: '/assets/generated/book-basics-astrology.jpg',
      },
      {
        id: 'b3',
        title: 'Vedic Astrology for Beginners',
        author: 'A. Venkatesh',
        category: 'Astrology',
        price: 499,
        pages: 110,
        file_size: '36 MB',
        file_name: 'Vedic_Astro_Beginners.pdf',
        description: 'Step-by-step introduction for beginners to read birth charts and understand planetary combinations.',
        cover: '/assets/generated/book-vedic-beginners.jpg',
      },
      {
        id: 'b4',
        title: 'Vedic Astrology for Beginners (Vol II)',
        author: 'Prof. K. Narayan',
        category: 'Astrology',
        price: 499,
        pages: 112,
        file_size: '38 MB',
        file_name: 'Vedic_Astro_Beginners_II.pdf',
        description: 'A second volume covering advanced techniques in Vedic birth chart reading and predictions.',
        cover: '/assets/generated/book-vedic-beginners.jpg',
      },
    ];

    for (const b of seedBooks) {
      runSql(
        `INSERT INTO books (id, title, author, category, price, pages, file_size, file_name, file_url, description, cover, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, 1)`,
        [b.id, b.title, b.author, b.category, b.price, b.pages, b.file_size, b.file_name, b.description, b.cover],
        false
      );
    }

    runSql(`INSERT OR IGNORE INTO book_purchases (id, user_id, book_id, reading_page, bookmarks_json) VALUES ('bp1', 'u1', 'b1', 1, '[1]')`, [], false);
    runSql(`INSERT OR IGNORE INTO book_purchases (id, user_id, book_id, reading_page, bookmarks_json) VALUES ('bp2', 'u2', 'b2', 1, '[]')`, [], false);
    runSql(`INSERT OR IGNORE INTO book_purchases (id, user_id, book_id, reading_page, bookmarks_json) VALUES ('bp3', 'u4', 'b1', 1, '[]')`, [], false);
  }

  const txCount = queryOne('SELECT COUNT(*) as cnt FROM transactions');
  if (!txCount || txCount.cnt === 0) {
    const seedTx = [
      ['RV-10248', 'u1', 'Rajesh K.', 'Vasthu Shastra Foundation (Class)', 'course', 'c2', 4499, 'UPI', 'Success', '26 Nov 2026'],
      ['RV-10247', 'u2', 'Priya M.', 'Basics of Astrology (Book)', 'book', 'b2', 699, 'Card', 'Success', '26 Nov 2026'],
      ['RV-10246', 'u3', 'Anil S.', 'Fundamentals of Astrology (Class)', 'course', 'c1', 3999, 'Net Banking', 'Success', '25 Nov 2026'],
      ['RV-10245', 'u4', 'Sunitha R.', 'Vasthu Shastra Essentials (Book)', 'book', 'b1', 599, 'Wallet', 'Success', '25 Nov 2026'],
    ];
    for (const row of seedTx) {
      runSql(
        `INSERT INTO transactions (id, user_id, user_name, item, item_type, item_id, amount, mode, status, date_label)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        row,
        false
      );
    }
  }

  const upCount = queryOne('SELECT COUNT(*) as cnt FROM upcoming_classes');
  if (!upCount || upCount.cnt === 0) {
    const seedUpcoming = [
      ['up-1', '10 Dec 2026', '11:00 AM - 12:00 PM', 'Vastuu Basics - Live Class', 'S4: Directions & Energy Flow', 'https://meet.realvaastu.in/vsf-batch1', 'Scheduled'],
      ['up-2', '14 Dec 2026', '04:00 PM - 05:30 PM', 'Space Energy & Balance', 'S3: Houses & Chart', 'https://meet.realvaastu.in/foa-batch3', 'Scheduled'],
      ['up-3', '17 Dec 2026', '06:00 PM - 07:00 PM', 'Home Vastu - Practical Session', 'S1: Predictive Techniques', 'https://meet.realvaastu.in/adv-astro-batch2', 'Scheduled'],
    ];
    for (const row of seedUpcoming) {
      runSql(
        `INSERT INTO upcoming_classes (id, date_label, time_label, course, session, meeting_link, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        row,
        false
      );
    }
  }

  const settingsCount = queryOne('SELECT COUNT(*) as cnt FROM site_settings');
  if (!settingsCount || settingsCount.cnt === 0) {
    const defaults = {
      platformName: 'RealVaastu',
      siteUrl: 'https://realvaastu.com',
      platformLogo: '/logo.png',
      favicon: '/assets/clean/logo_emblem.png',
      tagline: 'Balance Your Space • Enhance Your Life',
      adminEmail: 'admin@realvaastu.in',
      supportEmail: 'support@realvaastu.in',
      contactNumber: '+91 98765 43210',
      timeZone: '(GMT +05:30) India Standard Time',
      defaultCurrency: 'INR (₹)',
      dateFormat: 'DD MMM, YYYY',
      platformLive: 'true',
    };
    for (const [k, v] of Object.entries(defaults)) {
      runSql('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)', [k, String(v)], false);
    }
  }

  const notifCount = queryOne('SELECT COUNT(*) as cnt FROM notifications');
  if (!notifCount || notifCount.cnt === 0) {
    runSql(
      `INSERT INTO notifications (id, user_id, title, body, screen, params_json, is_read, delivery_status)
       VALUES (?, ?, ?, ?, ?, ?, 0, 'delivered')`,
      ['n1', 'u1', 'Live Class Starting Today', 'Vasthu Shastra Foundation • Session 4 begins at 7:00 PM.', 'MyLearning', '{}'],
      false
    );
    runSql(
      `INSERT INTO notifications (id, user_id, title, body, screen, params_json, is_read, delivery_status)
       VALUES (?, ?, ?, ?, ?, ?, 1, 'delivered')`,
      ['n2', 'u1', 'Book Unlocked', 'Vasthu Shastra Essentials is ready in your In-App Reader.', 'BookReader', '{"bookId":"b1"}'],
      false
    );
  }

  const consultantCount = queryOne('SELECT COUNT(*) as cnt FROM consultants');
  if (!consultantCount || consultantCount.cnt === 0) {
    const seedConsultants = [
      ['con-1', 'Muzammil', 'Senior Vaastu & Astrology Consultant', 'Vaastu', '15+ Years Experience', 'Certified Vaastu & Jyotish Acharya', '["Residential Vaastu","Commercial Layouts","Vedic Astrology","Energy Balancing"]', 'Muzammil provides personalized Vaastu and Vedic Astrology consultations for homes, offices, and personal life guidance with practical non-demolition remedies.', '1-on-1 video, audio, or chat consultation covering floor plan audits, birth chart analysis, and actionable remedies.', 1500, 4.9, 1240, 56, '+919845012345', '+919845012345', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80'],
      ['con-2', 'Dr. S. Raman', 'Astrologer & Vaastu Expert', 'Astrology', '25+ Years Experience', 'Ph.D. (Astrology)', '["Vedic Birth Charts","Traditional Vaastu","Muhurta Selection"]', 'Vasthu Master and Traditional Architect guiding families and businesses toward spatial harmony.', 'Comprehensive architectural Vaastu review and predictive Jyotish consultation.', 1500, 4.9, 1240, 56, '+919845012345', '+919845012345', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=240&auto=format&fit=crop&q=80'],
      ['con-3', 'Acharya Kavitha', 'Vaastu Consultant', 'Vaastu', '15+ Years Experience', 'M.Sc. (Vaastu Science)', '["Home Vaastu","Kitchen & Pooja Orientation","Non-Structural Remedies"]', 'Specializes in residential floor plan alignment and peaceful home energy corrections.', 'Detailed home & apartment Vaastu audit with practical placement guidance.', 1200, 4.8, 860, 42, '+919741289012', '+919741289012', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&auto=format&fit=crop&q=80'],
      ['con-4', 'Rohit Varma', 'Numerology Expert', 'Numerology', '10+ Years Experience', 'Certified Numerologist', '["Name Numerology","Business Naming","Life Path Analysis"]', 'Helps individuals and founders align names, dates, and numbers for clarity and growth.', 'Personalized numerology chart reading and name correction session.', 800, 4.8, 530, 36, '+919988034567', '+919988034567', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&auto=format&fit=crop&q=80'],
      ['con-5', 'Dr. Meera Iyer', 'Energy & Spiritual Healer', 'Spirituality', '12+ Years Experience', 'Reiki & Energy Healing', '["Chakra Balancing","Space Clearing","Guided Meditation"]', 'Guides learners in mindfulness, subtle energy healing, and peaceful living.', 'Calming 1-on-1 energy healing and meditation guidance session.', 1000, 4.9, 720, 28, '+919448067890', '+919448067890', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&auto=format&fit=crop&q=80'],
    ];
    for (const row of seedConsultants) {
      runSql(
        `INSERT INTO consultants (id, name, designation, category, experience, qualifications, specializations_json, biography, consultation_description, price_per_hour, rating, reviews_count, bookings_count, whatsapp_number, call_number, image, active, online)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)`,
        row,
        false
      );
    }
  }
}
