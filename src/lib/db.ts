import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NAV_CATEGORIES } from "./constants";

const isServerlessReadOnly = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = isServerlessReadOnly
  ? path.join(os.tmpdir(), "tollyleaf-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "tollyleaf.db");

let dbInstance: DatabaseSync | null = null;
let initialized = false;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (isServerlessReadOnly && !fs.existsSync(DB_PATH)) {
      const bundledSeed = path.join(process.cwd(), "data", "tollyleaf.db");
      if (fs.existsSync(bundledSeed)) {
        fs.copyFileSync(bundledSeed, DB_PATH);
      }
    }
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec("PRAGMA journal_mode = WAL;");
    dbInstance.exec("PRAGMA foreign_keys = ON;");
  }

  if (!initialized) {
    initializeSchema(dbInstance);
    seedDefaults(dbInstance);
    initialized = true;
  }

  return dbInstance;
}

function initializeSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'subscriber' CHECK(role IN ('admin', 'editor', 'reporter', 'subscriber')),
      avatar_url TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      is_nav INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT DEFAULT '',
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      image_url TEXT DEFAULT '',
      related_images TEXT DEFAULT '[]',
      video_url TEXT DEFAULT '',
      category_slug TEXT NOT NULL,
      sub_category TEXT DEFAULT '',
      author_id INTEGER,
      author_name TEXT NOT NULL DEFAULT 'Tollyleaf News Desk',
      source_name TEXT NOT NULL DEFAULT 'TOLLYLEAF',
      source_url TEXT DEFAULT '',
      is_external INTEGER NOT NULL DEFAULT 0,
      external_guid TEXT UNIQUE,
      title_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('draft', 'pending', 'scheduled', 'published', 'archived')),
      is_breaking INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_editors_pick INTEGER NOT NULL DEFAULT 0,
      views INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL,
      scheduled_at TEXT,
      updated_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_articles_status_pub ON articles(status, published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_slug, published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_title_hash ON articles(title_hash);
    CREATE INDEX IF NOT EXISTS idx_articles_views ON articles(views DESC);

    CREATE TABLE IF NOT EXISTS breaking_banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      headline TEXT NOT NULL,
      article_slug TEXT DEFAULT '',
      url TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      priority INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rss_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      category_slug TEXT NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'rss',
      is_active INTEGER NOT NULL DEFAULT 1,
      sync_interval_minutes INTEGER NOT NULL DEFAULT 15,
      last_synced_at TEXT,
      last_status TEXT DEFAULT 'pending',
      last_error TEXT DEFAULT '',
      articles_imported INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sync_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id INTEGER,
      source_name TEXT NOT NULL,
      status TEXT NOT NULL,
      imported_count INTEGER NOT NULL DEFAULT 0,
      skipped_count INTEGER NOT NULL DEFAULT 0,
      message TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      article_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, article_id)
    );

    CREATE TABLE IF NOT EXISTS reading_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      article_id INTEGER NOT NULL,
      read_at TEXT NOT NULL,
      UNIQUE(user_id, article_id)
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      categories TEXT DEFAULT '["all"]',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  // Safe column migrations for full-length editorial publishing
  const existingCols = new Set(
    (db.prepare("PRAGMA table_info(articles)").all() as Array<{ name: string }>).map((c) => c.name)
  );
  const newCols: Array<[string, string]> = [
    ["country", "TEXT DEFAULT 'India'"],
    ["state", "TEXT DEFAULT ''"],
    ["district", "TEXT DEFAULT ''"],
    ["region", "TEXT DEFAULT ''"],
    ["image_id", "TEXT DEFAULT ''"],
    ["image_description", "TEXT DEFAULT ''"],
    ["image_caption", "TEXT DEFAULT ''"],
    ["image_credit", "TEXT DEFAULT ''"],
    ["photographer", "TEXT DEFAULT ''"],
    ["copyright_holder", "TEXT DEFAULT ''"],
    ["license_info", "TEXT DEFAULT ''"],
    ["article_type", "TEXT DEFAULT 'reporting'"],
    ["tags", "TEXT DEFAULT '[]'"],
    ["related_article_ids", "TEXT DEFAULT '[]'"],
    ["key_facts", "TEXT DEFAULT '[]'"],
    ["background", "TEXT DEFAULT ''"],
    ["timeline", "TEXT DEFAULT '[]'"],
    ["official_statements", "TEXT DEFAULT '[]'"],
    ["source_references", "TEXT DEFAULT '[]'"],
    ["verification_status", "TEXT DEFAULT 'verified'"],
    ["content_rights", "TEXT DEFAULT 'original'"],
    ["correction_history", "TEXT DEFAULT '[]'"],
    ["update_history", "TEXT DEFAULT '[]'"],
  ];
  for (const [col, def] of newCols) {
    if (!existingCols.has(col)) {
      db.exec(`ALTER TABLE articles ADD COLUMN ${col} ${def};`);
    }
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS article_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_id TEXT NOT NULL UNIQUE,
      image_url TEXT NOT NULL UNIQUE,
      article_id INTEGER,
      description TEXT DEFAULT '',
      caption TEXT DEFAULT '',
      photographer TEXT DEFAULT '',
      copyright_holder TEXT DEFAULT '',
      attribution TEXT DEFAULT '',
      license_info TEXT DEFAULT '',
      verification_status TEXT DEFAULT 'verified',
      created_at TEXT NOT NULL
    );
  `);
}

function seedDefaults(db: DatabaseSync) {
  const now = new Date().toISOString();

  // Seed categories
  const insertCat = db.prepare(`
    INSERT OR IGNORE INTO categories (name, slug, description, display_order, is_nav)
    VALUES (?, ?, ?, ?, 1)
  `);
  NAV_CATEGORIES.forEach((cat, idx) => {
    if (cat.slug !== "home") {
      insertCat.run(cat.name, cat.slug, cat.description, idx);
    }
  });

  // Seed default staff users if users table is empty
  const userCount = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
  if (userCount.cnt === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, bio, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertUser.run(
      "Tollyleaf Chief Editor",
      "admin@tollyleaf.com",
      hashPassword("Tollyleaf@2026"),
      "admin",
      "Managing Editor overseeing Tollyleaf Newsroom operations, Andhra Pradesh, Telangana, and National desks.",
      now
    );
    insertUser.run(
      "Senior Desk Editor",
      "editor@tollyleaf.com",
      hashPassword("Editor@2026"),
      "editor",
      "Senior News Editor responsible for editorial verification and breaking news curation.",
      now
    );
    insertUser.run(
      "Regional Correspondent",
      "reporter@tollyleaf.com",
      hashPassword("Reporter@2026"),
      "reporter",
      "Correspondent covering Hyderabad, Amaravati, and Tollywood.",
      now
    );
  }

  // Fix broken The Hindu Telangana URL and ensure all 20+ categories have active RSS feeds
  db.prepare(
    "UPDATE rss_sources SET url = 'https://www.thehindu.com/news/national/telangana/feeder/default.rss', last_error = '' WHERE name = 'The Hindu - Telangana' AND last_status = 'error'"
  ).run();

  const insertRss = db.prepare(`
    INSERT OR IGNORE INTO rss_sources (name, url, category_slug, source_type, is_active, sync_interval_minutes)
    VALUES (?, ?, ?, 'rss', 1, ?)
  `);

  const defaultFeeds: Array<[string, string, string, number]> = [
    ["Google News - India Breaking", "https://news.google.com/rss/headlines/section/TOPIC/NATION?hl=en-IN&gl=IN&ceid=IN:en", "india", 5],
    ["Google News - Andhra Pradesh", "https://news.google.com/rss/search?q=Andhra+Pradesh+OR+Amaravati+OR+Visakhapatnam+when:2d&hl=en-IN&gl=IN&ceid=IN:en", "andhra-pradesh", 10],
    ["The Hindu - Andhra Pradesh", "https://www.thehindu.com/news/states/andhra-pradesh/feeder/default.rss", "andhra-pradesh", 15],
    ["Google News - Telangana & Hyderabad", "https://news.google.com/rss/search?q=Telangana+OR+Hyderabad+when:2d&hl=en-IN&gl=IN&ceid=IN:en", "telangana", 10],
    ["The Hindu - Telangana", "https://www.thehindu.com/news/national/telangana/feeder/default.rss", "telangana", 15],
    ["The Hindu - National", "https://www.thehindu.com/news/national/feeder/default.rss", "india", 15],
    ["BBC News - World", "https://feeds.bbci.co.uk/news/world/rss.xml", "world", 15],
    ["Google News - Indian Politics", "https://news.google.com/rss/search?q=India+Politics+Parliament+Cabinet+when:2d&hl=en-IN&gl=IN&ceid=IN:en", "politics", 15],
    ["BBC News - Business", "https://feeds.bbci.co.uk/news/business/rss.xml", "business", 15],
    ["Google News - India Business & Markets", "https://news.google.com/rss/search?q=Sensex+Nifty+RBI+India+startups+when:2d&hl=en-IN&gl=IN&ceid=IN:en", "business", 15],
    ["BBC News - Technology", "https://feeds.bbci.co.uk/news/technology/rss.xml", "technology", 15],
    ["Google News - AI & Tech", "https://news.google.com/rss/search?q=Artificial+Intelligence+technology+launch+when:2d&hl=en-IN&gl=IN&ceid=IN:en", "technology", 20],
    ["BBC News - Science & Environment", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml", "science", 20],
    ["The Hindu - Science", "https://www.thehindu.com/sci-tech/science/feeder/default.rss", "science", 20],
    ["Google News - Tollywood & Telugu Cinema", "https://news.google.com/rss/search?q=Tollywood+OR+Telugu+cinema+OR+Telugu+movie+when:3d&hl=en-IN&gl=IN&ceid=IN:en", "tollywood", 15],
    ["The Hindu - Entertainment", "https://www.thehindu.com/entertainment/feeder/default.rss", "entertainment", 20],
    ["The Hindu - Sport", "https://www.thehindu.com/sport/feeder/default.rss", "sports", 15],
    ["BBC Sport", "https://feeds.bbci.co.uk/sport/rss.xml", "sports", 15],
    ["Google News - Cricket India", "https://news.google.com/rss/search?q=Cricket+India+BCCI+IPL+Test+match+when:3d&hl=en-IN&gl=IN&ceid=IN:en", "cricket", 15],
    ["The Hindu - Education", "https://www.thehindu.com/education/feeder/default.rss", "education", 30],
    ["Google News - Jobs & Exams India", "https://news.google.com/rss/search?q=APPSC+OR+TSPSC+OR+UPSC+OR+exam+results+notification+when:3d&hl=en-IN&gl=IN&ceid=IN:en", "education", 20],
    ["BBC News - Health", "https://feeds.bbci.co.uk/news/health/rss.xml", "health", 30],
    ["Google News - Environment & Climate India", "https://news.google.com/rss/search?q=climate+environment+wildlife+monsoon+India+when:4d&hl=en-IN&gl=IN&ceid=IN:en", "environment", 30],
    ["The Hindu - Life & Style", "https://www.thehindu.com/life-and-style/feeder/default.rss", "lifestyle", 30],
    ["Google News - Travel & Tourism India", "https://news.google.com/rss/search?q=India+tourism+travel+heritage+when:5d&hl=en-IN&gl=IN&ceid=IN:en", "travel", 30],
    ["Google News - Automobile & EV India", "https://news.google.com/rss/search?q=India+automobile+electric+vehicle+car+launch+when:4d&hl=en-IN&gl=IN&ceid=IN:en", "automobile", 30],
    ["The Hindu - Opinion", "https://www.thehindu.com/opinion/feeder/default.rss", "opinion", 30],
    ["Google News - India Explainers", "https://news.google.com/rss/search?q=explained+explainer+India+policy+when:4d&hl=en-IN&gl=IN&ceid=IN:en", "explainers", 30],
    ["Google News - In-Depth Analysis India", "https://news.google.com/rss/search?q=analysis+investigation+special+report+India+when:4d&hl=en-IN&gl=IN&ceid=IN:en", "in-depth", 30],
  ];

  for (const [name, url, category, interval] of defaultFeeds) {
    insertRss.run(name, url, category, interval);
  }
}
