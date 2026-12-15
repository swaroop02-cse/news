import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AP_REGIONAL_HUBS,
  BRAND,
  NAV_CATEGORIES,
  TELANGANA_REGIONAL_HUBS,
} from "@/lib/constants";
import { getArticlesByCategory, getTrendingArticles } from "@/lib/articles";
import { getCategoryName } from "@/lib/format";
import { ensureInitialNewsSync } from "@/lib/news-sync";
import { SectionHeader } from "@/components/SectionHeader";
import { LatestNewsFeed } from "@/components/LatestNewsFeed";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = NAV_CATEGORIES.find((c) => c.slug === slug);
  const title = cat ? `${cat.name} News` : `${getCategoryName(slug)} News`;
  const description = cat?.description || `Latest ${title} on ${BRAND.name}.`;
  return {
    title,
    description,
    alternates: { canonical: `${BRAND.siteUrl}/category/${slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureInitialNewsSync();
  const { slug } = await params;
  const cat = NAV_CATEGORIES.find((c) => c.slug === slug);
  const name = cat?.name || getCategoryName(slug);
  const description = cat?.description || `Latest verified reporting in ${name}.`;

  const articles = getArticlesByCategory(slug, 12, 0);
  const trending = getTrendingArticles(5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      <div className="border-b border-border pb-4">
        <div className="text-xs text-muted mb-1">
          <Link href="/" className="hover:text-brand">
            Home
          </Link>{" "}
          / <span className="text-brand font-semibold">{name}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {name}
        </h1>
        <p className="mt-1.5 text-sm text-muted max-w-2xl">{description}</p>
        {(slug === "andhra-pradesh" || slug === "telangana") && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(slug === "andhra-pradesh" ? AP_REGIONAL_HUBS : TELANGANA_REGIONAL_HUBS).map((hub) => (
              <Link
                key={hub}
                href={`/search?q=${encodeURIComponent(hub)}&category=${slug}`}
                className="px-2.5 py-1 rounded-xs bg-surface border border-border text-xs font-semibold text-foreground hover:border-brand hover:text-brand transition-colors"
              >
                {hub}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-9">
          <SectionHeader title={`Latest in ${name}`} />
          <LatestNewsFeed initialArticles={articles} categorySlug={slug} pageSize={12} />
        </div>

        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-surface border border-border rounded-xs p-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-foreground pb-2 border-b border-border mb-2">
              Most Read
            </h2>
            {trending.map((item, idx) => (
              <ArticleCard key={item.id} article={item} variant="list" rank={idx + 1} />
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
