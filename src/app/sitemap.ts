import type { MetadataRoute } from "next";
import { BRAND, NAV_CATEGORIES } from "@/lib/constants";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const db = getDb();
  const articles = db
    .prepare(
      "SELECT slug, updated_at FROM articles WHERE status = 'published' ORDER BY published_at DESC LIMIT 500"
    )
    .all() as Array<{ slug: string; updated_at: string }>;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BRAND.siteUrl, lastModified: new Date(), changeFrequency: "always", priority: 1 },
    ...NAV_CATEGORIES.filter((c) => c.slug !== "home").map((c) => ({
      url: `${BRAND.siteUrl}${c.href}`,
      lastModified: new Date(),
      changeFrequency: "hourly" as const,
      priority: 0.85,
    })),
    { url: `${BRAND.siteUrl}/about`, lastModified: new Date(), priority: 0.4 },
    { url: `${BRAND.siteUrl}/contact`, lastModified: new Date(), priority: 0.4 },
    { url: `${BRAND.siteUrl}/editorial-policy`, lastModified: new Date(), priority: 0.4 },
    { url: `${BRAND.siteUrl}/privacy-policy`, lastModified: new Date(), priority: 0.3 },
    { url: `${BRAND.siteUrl}/terms`, lastModified: new Date(), priority: 0.3 },
  ];

  const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${BRAND.siteUrl}/article/${a.slug}`,
    lastModified: new Date(a.updated_at),
    changeFrequency: "daily",
    priority: 0.75,
  }));

  return [...staticRoutes, ...articleRoutes];
}
