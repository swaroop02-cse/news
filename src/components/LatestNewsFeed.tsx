"use client";

import React, { useState } from "react";
import type { ArticleRecord } from "@/lib/articles";
import { ArticleCard } from "./ArticleCard";

interface LatestNewsFeedProps {
  initialArticles: ArticleRecord[];
  categorySlug?: string;
  pageSize?: number;
}

export function LatestNewsFeed({
  initialArticles,
  categorySlug = "latest",
  pageSize = 8,
}: LatestNewsFeedProps) {
  const [articles, setArticles] = useState<ArticleRecord[]>(initialArticles);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialArticles.length >= pageSize);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/articles?category=${encodeURIComponent(categorySlug)}&limit=${pageSize}&offset=${articles.length}`
      );
      if (res.ok) {
        const data = await res.json();
        const next: ArticleRecord[] = data.articles || [];
        if (next.length < pageSize) {
          setHasMore(false);
        }
        setArticles((prev) => {
          const seen = new Set(prev.map((a) => a.id));
          return [...prev, ...next.filter((a) => !seen.has(a.id))];
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (articles.length === 0) {
    return (
      <div className="p-6 border border-border rounded-xs bg-surface text-sm text-muted">
        No articles available yet in this section. Use the Refresh button above to synchronize live feeds.
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} variant="standard" />
        ))}
      </div>

      {hasMore && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="px-6 py-2.5 rounded-xs border border-[#258A35] text-[#258A35] dark:text-[#62B82F] dark:border-[#62B82F] text-xs font-bold uppercase tracking-wider hover:bg-[#258A35] hover:text-white transition-colors disabled:opacity-50"
          >
            {loading ? "Loading Stories..." : "Load More News"}
          </button>
        </div>
      )}
    </div>
  );
}
