import crypto from "node:crypto";
import type { getDb } from "./db";

export function normalizeImageBase(url: string): string {
  return url.split("?")[0].split("&sig=")[0].trim();
}

export function computeImageId(url: string): string {
  return crypto.createHash("sha256").update(normalizeImageBase(url)).digest("hex").slice(0, 24);
}

export function isImageAlreadyUsed(db: ReturnType<typeof getDb>, url: string): boolean {
  const imageId = computeImageId(url);
  const inRegistry = db
    .prepare("SELECT id FROM article_images WHERE image_id = ? OR image_url = ? LIMIT 1")
    .get(imageId, url);
  if (inRegistry) return true;
  const inArticles = db
    .prepare("SELECT id FROM articles WHERE image_id = ? OR image_url = ? LIMIT 1")
    .get(imageId, url);
  return Boolean(inArticles);
}

export function registerArticleImage(
  db: ReturnType<typeof getDb>,
  params: {
    url: string;
    articleId: number;
    description: string;
    attribution: string;
  }
) {
  if (!params.url || params.url.startsWith("/api/placeholder/")) return;
  const imageId = computeImageId(params.url);
  db.prepare(
    `INSERT OR IGNORE INTO article_images (image_id, image_url, article_id, description, attribution, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    imageId,
    params.url,
    params.articleId,
    params.description,
    params.attribution,
    new Date().toISOString()
  );
}

const GENERIC_ENTITIES = new Set([
  "India", "World", "Andhra", "Telangana", "News", "Live", "Latest", "Video",
  "Today", "Watch", "Update", "Updates", "Report", "Breaking", "Exclusive",
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  "January", "February", "March", "April", "May", "June", "July", "August",
  "September", "October", "November", "December", "The", "How", "Why", "What",
  "When", "Where", "Who", "After", "Amid", "Over", "Under", "With", "From",
]);

export function extractNamedEntities(title: string): string[] {
  const entities: string[] = [];
  // Match multi-word capitalized phrases (e.g. "Chandrababu Naidu", "Supreme Court", "Kiran Abbavaram")
  const multiWord = title.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\b/g) || [];
  for (const m of multiWord) {
    if (!GENERIC_ENTITIES.has(m)) {
      entities.push(m);
    }
  }
  // Also match well-known acronyms or single-word entities (e.g. "ISRO", "Visakhapatnam", "Hyderabad")
  const singles = title.match(/\b([A-Z]{3,8}|[A-Z][a-z]{4,})\b/g) || [];
  for (const s of singles) {
    if (!GENERIC_ENTITIES.has(s) && !entities.some((e) => e.includes(s))) {
      entities.push(s);
    }
  }
  return entities.slice(0, 4);
}

export async function findStrictEntityImage(
  title: string,
  db: ReturnType<typeof getDb>
): Promise<{
  imageUrl: string;
  imageId: string;
  description: string;
  attribution: string;
} | null> {
  const entities = extractNamedEntities(title);
  if (entities.length === 0) return null;

  for (const entity of entities) {
    try {
      const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
        entity
      )}&prop=pageimages|description&pithumbsize=900&redirects=1&format=json`;
      const res = await fetch(apiUrl, {
        signal: AbortSignal.timeout(4000),
        headers: { "User-Agent": "TollyleafNewsroomBot/1.0 (+https://tollyleaf.com)" },
      });
      if (!res.ok) continue;

      const data = (await res.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              missing?: string;
              title?: string;
              description?: string;
              thumbnail?: { source?: string };
            }
          >;
        };
      };

      const pages = Object.values(data.query?.pages || {});
      for (const page of pages) {
        if (page.missing !== undefined) continue;
        const src = page.thumbnail?.source;
        if (!src) continue;
        const base = src.split("?")[0];
        if (/\.(svg|tif|tiff)$/i.test(base)) continue;
        if (isImageAlreadyUsed(db, src)) continue;

        return {
          imageUrl: src,
          imageId: computeImageId(src),
          description: page.description
            ? `${page.title || entity} — ${page.description}`
            : page.title || entity,
          attribution: "Wikimedia Commons / Editorial Reference",
        };
      }
    } catch {
      // ignore timeout
    }
  }

  return null;
}
