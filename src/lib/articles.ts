import { getDb } from "./db";

function toPlain<T>(rows: T[]): T[] {
  return rows.map((r) => ({ ...r }));
}

function toPlainOne<T>(row: T | undefined): T | null {
  return row ? { ...row } : null;
}

export interface ArticleRecord {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  content: string;
  image_url: string;
  related_images: string;
  video_url: string;
  category_slug: string;
  sub_category: string;
  author_id: number | null;
  author_name: string;
  source_name: string;
  source_url: string;
  is_external: number;
  external_guid: string | null;
  status: "draft" | "pending" | "scheduled" | "published" | "archived";
  is_breaking: number;
  is_featured: number;
  is_editors_pick: number;
  views: number;
  published_at: string;
  scheduled_at: string | null;
  updated_at: string;
  created_at: string;
  country?: string;
  state?: string;
  district?: string;
  region?: string;
  image_id?: string;
  image_description?: string;
  image_credit?: string;
  tags?: string;
  related_article_ids?: string;
  key_facts?: string;
  background?: string;
  timeline?: string;
  official_statements?: string;
  source_references?: string;
  verification_status?: string;
  content_rights?: string;
  correction_history?: string;
  update_history?: string;
}

export interface BreakingBannerRecord {
  id: number;
  headline: string;
  article_slug: string;
  url: string;
  is_active: number;
  priority: number;
  created_at: string;
}

export function getBreakingHeadlines(limit = 10): Array<{
  id: number;
  headline: string;
  href: string;
  published_at: string;
  source_name: string;
}> {
  const db = getDb();
  const banners = db
    .prepare(
      `SELECT id, headline, article_slug, url, created_at
       FROM breaking_banners
       WHERE is_active = 1
       ORDER BY priority DESC, id DESC
       LIMIT ?`
    )
    .all(limit) as Array<BreakingBannerRecord>;

  const mappedBanners = banners.map((b) => ({
    id: b.id,
    headline: b.headline,
    href: b.article_slug ? `/article/${b.article_slug}` : b.url || "/category/latest",
    published_at: b.created_at,
    source_name: "TOLLYLEAF",
  }));

  if (mappedBanners.length >= 4) {
    return mappedBanners;
  }

  const breakingArticles = db
    .prepare(
      `SELECT id, slug, title, published_at, source_name
       FROM articles
       WHERE status = 'published' AND is_breaking = 1
       ORDER BY published_at DESC
       LIMIT ?`
    )
    .all(limit) as Array<{ id: number; slug: string; title: string; published_at: string; source_name: string }>;

  const fallbackLatest =
    breakingArticles.length > 0
      ? breakingArticles
      : (db
          .prepare(
            `SELECT id, slug, title, published_at, source_name
             FROM articles
             WHERE status = 'published'
             ORDER BY published_at DESC
             LIMIT ?`
          )
          .all(Math.min(limit, 6)) as Array<{
          id: number;
          slug: string;
          title: string;
          published_at: string;
          source_name: string;
        }>);

  return [
    ...mappedBanners,
    ...fallbackLatest.map((a) => ({
      id: a.id,
      headline: a.title,
      href: `/article/${a.slug}`,
      published_at: a.published_at,
      source_name: a.source_name,
    })),
  ].slice(0, limit);
}

export function getTopHeadlines(limit = 5): ArticleRecord[] {
  const db = getDb();
  return toPlain(
    db
      .prepare(
        `SELECT * FROM articles
       WHERE status = 'published'
       ORDER BY is_featured DESC, is_breaking DESC, published_at DESC
       LIMIT ?`
      )
      .all(limit) as ArticleRecord[]
  );
}

export function getLatestArticles(limit = 12, offset = 0, excludeIds: number[] = []): ArticleRecord[] {
  const db = getDb();
  if (excludeIds.length > 0) {
    const placeholders = excludeIds.map(() => "?").join(",");
    return toPlain(
      db
        .prepare(
          `SELECT * FROM articles
         WHERE status = 'published' AND id NOT IN (${placeholders})
         ORDER BY published_at DESC
         LIMIT ? OFFSET ?`
        )
        .all(...excludeIds, limit, offset) as ArticleRecord[]
    );
  }
  return toPlain(
    db
      .prepare(
        `SELECT * FROM articles
       WHERE status = 'published'
       ORDER BY published_at DESC
       LIMIT ? OFFSET ?`
      )
      .all(limit, offset) as ArticleRecord[]
  );
}

export function getArticlesByCategory(categorySlug: string, limit = 12, offset = 0): ArticleRecord[] {
  const db = getDb();
  if (categorySlug === "latest") {
    return getLatestArticles(limit, offset);
  }
  if (categorySlug === "videos") {
    return toPlain(
      db
        .prepare(
          `SELECT * FROM articles
         WHERE status = 'published' AND (video_url != '' OR category_slug = 'videos')
         ORDER BY published_at DESC
         LIMIT ? OFFSET ?`
        )
        .all(limit, offset) as ArticleRecord[]
    );
  }
  return toPlain(
    db
      .prepare(
        `SELECT * FROM articles
       WHERE status = 'published' AND category_slug = ?
       ORDER BY published_at DESC
       LIMIT ? OFFSET ?`
      )
      .all(categorySlug, limit, offset) as ArticleRecord[]
  );
}

export function getArticlesByCategories(categorySlugs: string[], limit = 8): ArticleRecord[] {
  const db = getDb();
  const placeholders = categorySlugs.map(() => "?").join(",");
  return toPlain(
    db
      .prepare(
        `SELECT * FROM articles
       WHERE status = 'published' AND category_slug IN (${placeholders})
       ORDER BY published_at DESC
       LIMIT ?`
      )
      .all(...categorySlugs, limit) as ArticleRecord[]
  );
}

export function getTrendingArticles(limit = 6): ArticleRecord[] {
  const db = getDb();
  return toPlain(
    db
      .prepare(
        `SELECT * FROM articles
       WHERE status = 'published'
       ORDER BY views DESC, is_editors_pick DESC, published_at DESC
       LIMIT ?`
      )
      .all(limit) as ArticleRecord[]
  );
}

export function getEditorsPicks(limit = 4): ArticleRecord[] {
  const db = getDb();
  return toPlain(
    db
      .prepare(
        `SELECT * FROM articles
       WHERE status = 'published'
       ORDER BY is_editors_pick DESC, is_featured DESC, published_at DESC
       LIMIT ?`
      )
      .all(limit) as ArticleRecord[]
  );
}

export function getArticleBySlug(slug: string): ArticleRecord | null {
  const db = getDb();
  const exact = db.prepare("SELECT * FROM articles WHERE slug = ?").get(slug) as
    | ArticleRecord
    | undefined;
  if (exact) return toPlainOne(exact);

  const prefix = slug.replace(/-[a-f0-9]{6}$/, "");
  if (prefix && prefix.length >= 6) {
    const byPrefix = db
      .prepare("SELECT * FROM articles WHERE slug LIKE ? ORDER BY published_at DESC LIMIT 1")
      .get(`${prefix}%`) as ArticleRecord | undefined;
    if (byPrefix) return toPlainOne(byPrefix);
  }
  return null;
}

export function getRelatedArticles(categorySlug: string, excludeId: number, limit = 4): ArticleRecord[] {
  const db = getDb();
  return toPlain(
    db
      .prepare(
        `SELECT * FROM articles
       WHERE status = 'published' AND category_slug = ? AND id != ?
       ORDER BY published_at DESC
       LIMIT ?`
      )
      .all(categorySlug, excludeId, limit) as ArticleRecord[]
  );
}

export function getAdjacentArticles(
  articleId: number,
  categorySlug: string
): { previous: { slug: string; title: string } | null; next: { slug: string; title: string } | null } {
  const db = getDb();
  const prev = db
    .prepare(
      `SELECT slug, title FROM articles
       WHERE status = 'published' AND category_slug = ? AND id < ?
       ORDER BY id DESC LIMIT 1`
    )
    .get(categorySlug, articleId) as { slug: string; title: string } | undefined;
  const next = db
    .prepare(
      `SELECT slug, title FROM articles
       WHERE status = 'published' AND category_slug = ? AND id > ?
       ORDER BY id ASC LIMIT 1`
    )
    .get(categorySlug, articleId) as { slug: string; title: string } | undefined;

  return {
    previous: prev ? { ...prev } : null,
    next: next ? { ...next } : null,
  };
}

export function searchArticles(params: {
  query?: string;
  category?: string;
  region?: string;
  dateRange?: string;
  limit?: number;
  offset?: number;
}): { articles: ArticleRecord[]; total: number } {
  const db = getDb();
  const conditions: string[] = ["status = 'published'"];
  const values: Array<string | number> = [];

  if (params.query && params.query.trim()) {
    const q = `%${params.query.trim()}%`;
    conditions.push("(title LIKE ? OR subtitle LIKE ? OR summary LIKE ? OR content LIKE ? OR category_slug LIKE ? OR district LIKE ? OR state LIKE ?)");
    values.push(q, q, q, q, q, q, q);
  }

  if (params.category && params.category !== "all") {
    conditions.push("category_slug = ?");
    values.push(params.category);
  }

  if (params.region && params.region !== "all") {
    if (params.region === "andhra-pradesh") {
      conditions.push("(state = 'Andhra Pradesh' OR category_slug = 'andhra-pradesh')");
    } else if (params.region === "telangana") {
      conditions.push("(state = 'Telangana' OR category_slug = 'telangana')");
    } else if (params.region === "india") {
      conditions.push("(country = 'India' OR category_slug = 'india')");
    } else if (params.region === "international") {
      conditions.push("(country = 'International' OR category_slug = 'world')");
    }
  }

  if (params.dateRange === "today") {
    const d = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    conditions.push("published_at >= ?");
    values.push(d);
  } else if (params.dateRange === "week") {
    const d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    conditions.push("published_at >= ?");
    values.push(d);
  } else if (params.dateRange === "month") {
    const d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    conditions.push("published_at >= ?");
    values.push(d);
  }

  const whereClause = conditions.join(" AND ");
  const totalRow = db
    .prepare(`SELECT COUNT(*) as cnt FROM articles WHERE ${whereClause}`)
    .get(...values) as { cnt: number };

  const limit = params.limit ?? 20;
  const offset = params.offset ?? 0;

  const articles = toPlain(
    db
      .prepare(
        `SELECT * FROM articles WHERE ${whereClause} ORDER BY published_at DESC LIMIT ? OFFSET ?`
      )
      .all(...values, limit, offset) as ArticleRecord[]
  );

  return { articles, total: totalRow.cnt };
}

export function getLastSyncStatus(): {
  lastSyncedAt: string | null;
  totalPublished: number;
  activeSources: number;
} {
  const db = getDb();
  const lastRow = db
    .prepare("SELECT MAX(last_synced_at) as lastSyncedAt FROM rss_sources WHERE last_status = 'success'")
    .get() as { lastSyncedAt: string | null };
  const pubRow = db
    .prepare("SELECT COUNT(*) as cnt FROM articles WHERE status = 'published'")
    .get() as { cnt: number };
  const srcRow = db
    .prepare("SELECT COUNT(*) as cnt FROM rss_sources WHERE is_active = 1")
    .get() as { cnt: number };

  return {
    lastSyncedAt: lastRow?.lastSyncedAt || null,
    totalPublished: pubRow.cnt,
    activeSources: srcRow.cnt,
  };
}
