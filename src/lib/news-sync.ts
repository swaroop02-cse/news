import crypto from "node:crypto";
import Parser from "rss-parser";
import { getDb } from "./db";
import { CATEGORY_FALLBACK_IMAGES } from "./constants";
import { extractFullArticleFromUrl } from "./article-extractor";
import { buildStructuredTollyleafArticle } from "./article-pipeline";
import {
  computeImageId,
  findStrictEntityImage,
  isImageAlreadyUsed,
  registerArticleImage,
} from "./image-registry";

interface CustomRssItem {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  isoDate?: string;
  creator?: string;
  author?: string;
  content?: string;
  contentSnippet?: string;
  summary?: string;
  "content:encoded"?: string;
  "media:content"?: { $?: { url?: string } } | Array<{ $?: { url?: string } }>;
  "media:thumbnail"?: { $?: { url?: string } } | Array<{ $?: { url?: string } }>;
  enclosure?: { url?: string; type?: string };
  source?: { _?: string; $?: { url?: string } } | string;
}

const parser = new Parser<Record<string, unknown>, CustomRssItem>({
  timeout: 10000,
  headers: {
    "User-Agent": "TollyleafNewsroomBot/1.0 (+https://tollyleaf.com)",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
  },
  customFields: {
    item: [
      ["media:content", "media:content"],
      ["media:thumbnail", "media:thumbnail"],
      ["content:encoded", "content:encoded"],
      ["source", "source"],
    ],
  },
});

let syncInProgress: Promise<SyncSummary> | null = null;
let lastAutoSyncAttempt = 0;

export interface SyncSummary {
  totalSources: number;
  syncedSources: number;
  imported: number;
  skipped: number;
  errors: string[];
  completedAt: string;
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function createSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72);
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base || "news-story"}-${suffix}`;
}

export function computeTitleHash(title: string): string {
  const normalized = title
    .toLowerCase()
    .replace(/\s+-\s+[^-]+$/, "") // remove trailing "- Source Name" from Google News titles
    .replace(/[^a-z0-9]/g, "");
  return crypto.createHash("sha256").update(normalized).digest("hex").slice(0, 24);
}

const TOPIC_PHOTO_RULES: Array<[RegExp, string[]]> = [
  [
    /\b(police|crime|fired|shooting|arrest|court|supreme court|high court|fir|jail|murder|gang)\b/i,
    [
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1453945619913-79ec89a82c51?auto=format&fit=crop&w=1000&q=80",
    ],
  ],
  [
    /\b(cricket|ipl|bcci|kohli|rohit|bumrah|match|wicket|stadium)\b/i,
    [
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1000&q=80",
    ],
  ],
  [
    /\b(flight|aviation|airport|plane|airline|train|railway|metro|highway|bridge|port)\b/i,
    [
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1000&q=80",
    ],
  ],
  [
    /\b(mine|coal|explosion|fire|disaster|rescue|flood|cyclone|rain|weather)\b/i,
    [
      "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1527482797697-8795b05a13fe?auto=format&fit=crop&w=1000&q=80",
    ],
  ],
  [
    /\b(trump|g20|summit|minister|parliament|cabinet|election|president|diplomacy|defence|pact|treaty)\b/i,
    [
      "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1575320181282-9afab399332c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1000&q=80",
    ],
  ],
  [
    /\b(movie|film|cinema|tollywood|actor|actress|trailer|box office|music|song|hero)\b/i,
    [
      "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1000&q=80",
    ],
  ],
  [
    /\b(ai|artificial intelligence|tech|software|cyber|google|apple|microsoft|startup|chip|space|isro)\b/i,
    [
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=80",
    ],
  ],
  [
    /\b(stock|market|sensex|nifty|rbi|bank|rupee|crore|billion|economy|ipo|gdp|energy|solar)\b/i,
    [
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80",
    ],
  ],
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "into", "over", "after",
  "amid", "under", "about", "amidst", "will", "says", "said", "have", "been",
  "more", "than", "what", "when", "where", "which", "while", "how", "why",
  "who", "new", "live", "updates", "latest", "news", "report", "video", "watch",
  "india", "shows", "finds", "out", "off", "are", "was", "were", "has", "had",
]);

function extractSearchTerms(title: string, category: string): string {
  const words = title
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w.toLowerCase()));
  const topWords = words.slice(0, 4).join(" ");
  return topWords || category.replace(/-/g, " ");
}

async function fetchUniqueWikiImage(
  title: string,
  category: string,
  usedBaseUrls: Set<string>
): Promise<string | null> {
  const queries = [
    extractSearchTerms(title, category),
    `${category.replace(/-/g, " ")} ${extractSearchTerms(title, category).split(" ")[0] || ""}`.trim(),
  ];

  for (const q of queries) {
    if (!q) continue;
    try {
      const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        q
      )}&gsrlimit=12&prop=pageimages&pithumbsize=900&format=json`;
      const res = await fetch(apiUrl, {
        signal: AbortSignal.timeout(4500),
        headers: { "User-Agent": "TollyleafNewsroomBot/1.0 (+https://tollyleaf.com)" },
      });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
      };
      const pages = Object.values(data.query?.pages || {});
      for (const page of pages) {
        const src = page.thumbnail?.source;
        if (!src) continue;
        if (/\.(svg|tif|tiff)$/i.test(src.split("?")[0])) continue;
        const base = src.split("?")[0];
        if (!usedBaseUrls.has(base)) {
          usedBaseUrls.add(base);
          return src;
        }
      }
    } catch {
      // ignore timeout/network errors
    }
  }
  return null;
}

function pickLeastUsedImage(
  _db: ReturnType<typeof getDb>,
  category: string,
  title: string,
  seed: string
): string {
  return `/api/placeholder/${category}?v=${encodeURIComponent(seed)}&t=${encodeURIComponent(title.slice(0, 65))}`;
}

function extractRssImage(item: CustomRssItem): string | null {
  if (item.enclosure?.url && (!item.enclosure.type || item.enclosure.type.startsWith("image"))) {
    return item.enclosure.url;
  }

  const mediaContent = item["media:content"];
  if (Array.isArray(mediaContent) && mediaContent[0]?.$?.url) {
    return mediaContent[0].$.url;
  } else if (!Array.isArray(mediaContent) && mediaContent?.$?.url) {
    return mediaContent.$.url;
  }

  const mediaThumb = item["media:thumbnail"];
  if (Array.isArray(mediaThumb) && mediaThumb[0]?.$?.url) {
    return mediaThumb[0].$.url;
  } else if (!Array.isArray(mediaThumb) && mediaThumb?.$?.url) {
    return mediaThumb.$.url;
  }

  const html = item["content:encoded"] || item.content || item.summary || "";
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch && imgMatch[1] && !imgMatch[1].includes("googleusercontent.com/news")) {
    return imgMatch[1];
  }

  return null;
}

export function classifyCategory(title: string, summary: string, defaultCategory: string): string {
  if (["opinion", "explainers", "in-depth", "travel", "cricket", "science", "environment", "entertainment"].includes(defaultCategory)) {
    return defaultCategory;
  }

  const text = `${title} ${summary}`.toLowerCase();

  if (/\b(tollywood|telugu cinema|telugu film|mahesh babu|prabhas|allu arjun|jr ntr|ram charan|rajamouli|chiranjeevi|pawan kalyan|nani)\b/.test(text)) {
    return "tollywood";
  }
  if (/\b(andhra pradesh|amaravati|visakhapatnam|vizag|vijayawada|tirupati|guntur|kurnool|nellore|rajahmundry|chandrababu|jagan|appsc|prakasam|anantapur|kadapa)\b/.test(text)) {
    return "andhra-pradesh";
  }
  if (/\b(telangana|hyderabad|secunderabad|warangal|karimnagar|nizamabad|khammam|nalgonda|revanth reddy|ktr|tspsc|charminar|hitec city)\b/.test(text)) {
    return "telangana";
  }
  if (/\b(appsc|tspsc|upsc|ssc|neet|jee|eamcet|eapcet|scholarship|university|exam result|hall ticket|recruitment notification)\b/.test(text)) {
    return "education";
  }
  if (/\b(cricket|ipl|bcci|kohli|rohit|bumrah|test match|odi|t20|wicket)\b/.test(text)) {
    return "cricket";
  }
  if (/\b(badminton|pv sindhu|tennis|football|fifa|olympics|athletics|hockey)\b/.test(text)) {
    return "sports";
  }
  if (/\b(climate change|global warming|wildlife|monsoon|deforestation|renewable energy|carbon emissions|pollution)\b/.test(text)) {
    return "environment";
  }
  if (/\b(isro|nasa|space mission|astronomy|quantum|physics|biology|scientific research|telescope)\b/.test(text)) {
    return "science";
  }
  if (/\b(artificial intelligence|openai|gemini|chatgpt|cybersecurity|software|semiconductor|apple|google|microsoft|startup)\b/.test(text)) {
    return "technology";
  }
  if (/\b(sensex|nifty|rbi|reserve bank|stock market|ipo|gdp|inflation|rupee|mutual fund|quarterly results)\b/.test(text)) {
    return "business";
  }

  return defaultCategory;
}

function cleanGoogleNewsTitle(rawTitle: string): { title: string; extractedSource: string } {
  const idx = rawTitle.lastIndexOf(" - ");
  if (idx > 20) {
    return {
      title: rawTitle.slice(0, idx).trim(),
      extractedSource: rawTitle.slice(idx + 3).trim(),
    };
  }
  return { title: rawTitle.trim(), extractedSource: "" };
}

export function publishScheduledArticles(): number {
  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `UPDATE articles
       SET status = 'published', published_at = COALESCE(scheduled_at, ?), updated_at = ?
       WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ?`
    )
    .run(now, now, now);
  return Number(result.changes || 0);
}

export async function syncAllNews(options?: {
  force?: boolean;
  sourceId?: number;
  fast?: boolean;
}): Promise<SyncSummary> {
  const force = options?.force ?? false;
  const fast = options?.fast ?? false;
  const nowMs = Date.now();

  if (!force && syncInProgress) {
    return syncInProgress;
  }

  // Throttle automatic background syncs to at most once every 3 minutes unless forced
  if (!force && nowMs - lastAutoSyncAttempt < 3 * 60 * 1000) {
    return {
      totalSources: 0,
      syncedSources: 0,
      imported: 0,
      skipped: 0,
      errors: [],
      completedAt: new Date().toISOString(),
    };
  }

  lastAutoSyncAttempt = nowMs;

  const runner = (async (): Promise<SyncSummary> => {
    const db = getDb();
    publishScheduledArticles();

    const sources = options?.sourceId
      ? (db.prepare("SELECT * FROM rss_sources WHERE id = ?").all(options.sourceId) as Array<{
          id: number;
          name: string;
          url: string;
          category_slug: string;
          source_type: string;
          sync_interval_minutes: number;
          last_synced_at: string | null;
        }>)
      : (db.prepare("SELECT * FROM rss_sources WHERE is_active = 1").all() as Array<{
          id: number;
          name: string;
          url: string;
          category_slug: string;
          source_type: string;
          sync_interval_minutes: number;
          last_synced_at: string | null;
        }>);

    let syncedSources = 0;
    let totalImported = 0;
    let totalSkipped = 0;
    const errors: string[] = [];

    const checkGuidStmt = db.prepare("SELECT id FROM articles WHERE external_guid = ?");
    const checkHashStmt = db.prepare(
      "SELECT id, source_references, update_history FROM articles WHERE title_hash = ?"
    );
    const updateExistingStmt = db.prepare(`
      UPDATE articles
      SET source_references = ?, update_history = ?, updated_at = ?
      WHERE id = ?
    `);
    const insertArticleStmt = db.prepare(`
      INSERT INTO articles (
        slug, title, subtitle, summary, content, image_url, related_images, video_url,
        category_slug, sub_category, author_id, author_name, source_name, source_url,
        is_external, external_guid, title_hash, status, is_breaking, is_featured,
        is_editors_pick, views, published_at, updated_at, created_at,
        country, state, district, image_id, image_description, image_credit, key_facts, background,
        timeline, official_statements, source_references, verification_status, content_rights
      ) VALUES (
        ?, ?, ?, ?, ?, ?, '[]', '',
        ?, '', NULL, ?, ?, ?,
        1, ?, ?, 'published', ?, 0,
        0, 0, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?
      )
    `);
    const updateSourceStmt = db.prepare(`
      UPDATE rss_sources
      SET last_synced_at = ?, last_status = ?, last_error = ?, articles_imported = articles_imported + ?
      WHERE id = ?
    `);
    const insertLogStmt = db.prepare(`
      INSERT INTO sync_logs (source_id, source_name, status, imported_count, skipped_count, message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const syncOne = async (source: (typeof sources)[number]) => {
      if (!force && source.last_synced_at) {
        const elapsedMin = (Date.now() - new Date(source.last_synced_at).getTime()) / 60000;
        if (elapsedMin < source.sync_interval_minutes) {
          return;
        }
      }

      const syncTime = new Date().toISOString();
      let imported = 0;
      let skipped = 0;

      try {
        let feed;
        try {
          feed = await parser.parseURL(source.url);
        } catch {
          // Retry once on transient network error
          await new Promise((r) => setTimeout(r, 800));
          feed = await parser.parseURL(source.url);
        }
        const items = (feed.items || []).slice(0, fast ? 4 : 12);

        for (const item of items) {
          const rawTitle = item.title?.trim();
          const link = item.link?.trim() || "";
          if (!rawTitle || !link) {
            skipped++;
            continue;
          }

          const { title, extractedSource } = cleanGoogleNewsTitle(rawTitle);
          const guid = item.guid?.trim() || link;
          const titleHash = computeTitleHash(title);

          if (checkGuidStmt.get(guid)) {
            skipped++;
            continue;
          }

          const existingByHash = checkHashStmt.get(titleHash) as
            | { id: number; source_references: string; update_history: string }
            | undefined;

          if (existingByHash) {
            const sourceLabelExisting =
              (typeof item.source === "object" ? item.source?._ : item.source) ||
              extractedSource ||
              source.name;
            try {
              const refs = JSON.parse(existingByHash.source_references || "[]") as Array<{
                name: string;
                url: string;
                published_at: string;
              }>;
              if (!refs.some((r) => r.name === sourceLabelExisting || r.url === link)) {
                refs.push({ name: sourceLabelExisting, url: link, published_at: syncTime });
                const updates = JSON.parse(existingByHash.update_history || "[]") as Array<{
                  date: string;
                  note: string;
                }>;
                updates.push({
                  date: syncTime,
                  note: `Corroborated by additional reporting from ${sourceLabelExisting}.`,
                });
                updateExistingStmt.run(
                  JSON.stringify(refs),
                  JSON.stringify(updates),
                  syncTime,
                  existingByHash.id
                );
              }
            } catch {
              // ignore malformed JSON
            }
            skipped++;
            continue;
          }

          const rawSummary = stripHtml(
            item.contentSnippet || item.summary || item.content || item["content:encoded"] || ""
          );
          const extracted = fast
            ? { paragraphs: [], imageUrl: null, description: null }
            : await extractFullArticleFromUrl(link);

          const summarySource =
            extracted.description && extracted.description.length > rawSummary.length
              ? extracted.description
              : rawSummary;

          const summary =
            summarySource.length > 260
              ? `${summarySource.slice(0, 257).trim()}...`
              : summarySource || title;

          const categorySlug = classifyCategory(title, summary, source.category_slug);

          const sourceLabel =
            (typeof item.source === "object" ? item.source?._ : item.source) ||
            extractedSource ||
            feed.title?.replace(/\s*-\s*Google News$/i, "").trim() ||
            source.name;

          let imageUrl = "";
          let imageId = "";
          let imageDescription = title;
          let imageCredit = sourceLabel;

          const rssImg = extractRssImage(item);
          if (rssImg && !isImageAlreadyUsed(db, rssImg)) {
            imageUrl = rssImg;
            imageId = computeImageId(rssImg);
          } else if (extracted.imageUrl && !isImageAlreadyUsed(db, extracted.imageUrl)) {
            imageUrl = extracted.imageUrl;
            imageId = computeImageId(extracted.imageUrl);
          } else {
            const entityImg = fast ? null : await findStrictEntityImage(title, db);
            if (entityImg) {
              imageUrl = entityImg.imageUrl;
              imageId = entityImg.imageId;
              imageDescription = entityImg.description;
              imageCredit = entityImg.attribution;
            } else {
              imageUrl = `/api/placeholder/${categorySlug}?v=${encodeURIComponent(titleHash)}&t=${encodeURIComponent(title.slice(0, 65))}`;
              imageCredit = "TOLLYLEAF Editorial Desk";
            }
          }

          const pubDate = item.isoDate || item.pubDate;
          const publishedAt = pubDate && !Number.isNaN(Date.parse(pubDate))
            ? new Date(pubDate).toISOString()
            : syncTime;

          // Only mark very recent (< 3 hours) breaking-feed items as breaking if desired, never fabricate
          const ageHours = (Date.now() - new Date(publishedAt).getTime()) / 3600000;
          const isBreaking = source.sync_interval_minutes <= 5 && ageHours <= 3 ? 1 : 0;

          const structured = buildStructuredTollyleafArticle({
            title,
            summary,
            extractedParagraphs: extracted.paragraphs,
            categorySlug,
            sourceName: sourceLabel,
            sourceUrl: link,
            publishedAt,
          });

          const insertRes = insertArticleStmt.run(
            createSlug(title),
            title,
            structured.subtitle,
            summary,
            structured.content,
            imageUrl,
            categorySlug,
            item.creator || item.author || `TOLLYLEAF ${categorySlug.replace(/-/g, " ").toUpperCase()} Desk`,
            sourceLabel,
            link,
            guid,
            titleHash,
            isBreaking,
            publishedAt,
            syncTime,
            syncTime,
            structured.country,
            structured.state,
            structured.district,
            imageId,
            imageDescription,
            imageCredit,
            JSON.stringify(structured.keyFacts),
            structured.background,
            JSON.stringify(structured.timeline),
            JSON.stringify(structured.officialStatements),
            JSON.stringify(structured.sourceReferences),
            structured.verificationStatus,
            structured.contentRights
          );
          if (imageId) {
            registerArticleImage(db, {
              url: imageUrl,
              articleId: Number(insertRes.lastInsertRowid),
              description: imageDescription,
              attribution: imageCredit,
            });
          }
          imported++;
        }

        syncedSources++;
        totalImported += imported;
        totalSkipped += skipped;
        updateSourceStmt.run(syncTime, "success", "", imported, source.id);
        insertLogStmt.run(
          source.id,
          source.name,
          "success",
          imported,
          skipped,
          `Imported ${imported} new stories, skipped ${skipped} duplicates.`,
          syncTime
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to fetch RSS feed";
        errors.push(`${source.name}: ${message}`);
        updateSourceStmt.run(syncTime, "error", message.slice(0, 300), 0, source.id);
        insertLogStmt.run(source.id, source.name, "error", 0, 0, message.slice(0, 300), syncTime);
      }
    };

    // Process feeds in batches of 5 for fast, respectful concurrency
    for (let i = 0; i < sources.length; i += 5) {
      await Promise.all(sources.slice(i, i + 5).map(syncOne));
    }

    // Optional NewsData.io integration if server-side API key is configured
    if (process.env.NEWSDATA_API_KEY && !options?.sourceId) {
      try {
        const res = await fetch(
          `https://newsdata.io/api/1/latest?apikey=${encodeURIComponent(process.env.NEWSDATA_API_KEY)}&country=in&language=en`,
          { signal: AbortSignal.timeout(8000) }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            results?: Array<{
              article_id?: string;
              title?: string;
              link?: string;
              description?: string;
              image_url?: string;
              pubDate?: string;
              source_name?: string;
              creator?: string[];
              category?: string[];
            }>;
          };
          let apiImported = 0;
          const nowIso = new Date().toISOString();
          for (const item of data.results || []) {
            if (!item.title || !item.link) continue;
            const guid = item.article_id || item.link;
            const titleHash = computeTitleHash(item.title);
            if (checkGuidStmt.get(guid) || checkHashStmt.get(titleHash)) continue;
            const cat = classifyCategory(item.title, item.description || "", "india");
            const summary = (item.description || item.title).slice(0, 260);
            const pub = item.pubDate && !Number.isNaN(Date.parse(item.pubDate))
              ? new Date(item.pubDate).toISOString()
              : nowIso;
            const structured = buildStructuredTollyleafArticle({
              title: item.title,
              summary,
              extractedParagraphs: [summary],
              categorySlug: cat,
              sourceName: item.source_name || "NewsData",
              sourceUrl: item.link,
              publishedAt: pub,
            });
            const imgUrl =
              item.image_url && !isImageAlreadyUsed(db, item.image_url)
                ? item.image_url
                : `/api/placeholder/${cat}?v=${encodeURIComponent(titleHash)}&t=${encodeURIComponent(item.title.slice(0, 65))}`;
            const imgId = imgUrl.startsWith("http") ? computeImageId(imgUrl) : "";
            insertArticleStmt.run(
              createSlug(item.title),
              item.title,
              structured.subtitle,
              summary,
              structured.content,
              imgUrl,
              cat,
              item.creator?.[0] || item.source_name || "TOLLYLEAF News Desk",
              item.source_name || "NewsData",
              item.link,
              guid,
              titleHash,
              0,
              pub,
              nowIso,
              nowIso,
              structured.country,
              structured.state,
              structured.district,
              imgId,
              item.title,
              item.source_name || "NewsData",
              JSON.stringify(structured.keyFacts),
              structured.background,
              JSON.stringify(structured.timeline),
              JSON.stringify(structured.officialStatements),
              JSON.stringify(structured.sourceReferences),
              structured.verificationStatus,
              structured.contentRights
            );
            apiImported++;
          }
          totalImported += apiImported;
          insertLogStmt.run(null, "NewsData.io API", "success", apiImported, 0, `Imported ${apiImported} stories.`, nowIso);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "NewsData API error";
        errors.push(`NewsData.io: ${msg}`);
      }
    }

    return {
      totalSources: sources.length,
      syncedSources,
      imported: totalImported,
      skipped: totalSkipped,
      errors,
      completedAt: new Date().toISOString(),
    };
  })();

  if (!force) {
    syncInProgress = runner;
  }

  try {
    return await runner;
  } finally {
    if (syncInProgress === runner) {
      syncInProgress = null;
    }
  }
}

export async function ensureInitialNewsSync(): Promise<void> {
  const db = getDb();
  const count = db.prepare("SELECT COUNT(*) as cnt FROM articles WHERE status = 'published'").get() as {
    cnt: number;
  };
  if (count.cnt === 0) {
    if (process.env.VERCEL) {
      // Fast cold-start sync on Vercel: sync 1 representative feed per core homepage category
      const coreCategories = [
        "india",
        "andhra-pradesh",
        "telangana",
        "world",
        "business",
        "technology",
        "sports",
        "cricket",
        "tollywood",
        "entertainment",
        "education",
        "health",
        "lifestyle",
      ];
      const placeholders = coreCategories.map(() => "?").join(",");
      const coreSources = db
        .prepare(
          `SELECT MIN(id) as id FROM rss_sources
           WHERE is_active = 1 AND category_slug IN (${placeholders})
           GROUP BY category_slug`
        )
        .all(...coreCategories) as Array<{ id: number }>;
      await Promise.race([
        Promise.all(coreSources.map((s) => syncAllNews({ force: true, sourceId: s.id, fast: true }))),
        new Promise((resolve) => setTimeout(resolve, 6500)),
      ]);
    } else {
      await syncAllNews({ force: true });
    }
  } else {
    // Non-blocking background refresh if stale
    void syncAllNews({ force: false });
  }
}
