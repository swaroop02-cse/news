import { NextResponse } from "next/server";
import { BRAND } from "@/lib/constants";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const db = getDb();
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  const articles = db
    .prepare(
      `SELECT slug, title, published_at, category_slug
       FROM articles
       WHERE status = 'published' AND published_at >= ?
       ORDER BY published_at DESC
       LIMIT 200`
    )
    .all(since) as Array<{
    slug: string;
    title: string;
    published_at: string;
    category_slug: string;
  }>;

  const itemsXml = articles
    .map(
      (a) => `  <url>
    <loc>${escapeXml(`${BRAND.siteUrl}/article/${a.slug}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(BRAND.name)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(new Date(a.published_at).toISOString())}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
    </news:news>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${itemsXml}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
