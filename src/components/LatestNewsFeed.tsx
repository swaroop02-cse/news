"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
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
  const [syncing, setSyncing] = useState(false);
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

  const retrySync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }),
      });
      const res = await fetch(
        `/api/articles?category=${encodeURIComponent(categorySlug)}&limit=${pageSize}&offset=0`
      );
      if (res.ok) {
        const data = await res.json();
        setArticles(data.articles || []);
        setHasMore((data.articles || []).length >= pageSize);
      }
    } finally {
      setSyncing(false);
    }
  };

  if (articles.length === 0) {
    return (
      <div className="p-6 border border-border rounded-xs bg-surface space-y-3">
        <h3 className="text-base font-bold text-foreground">
          No verified stories in this desk yet
        </h3>
        <p className="text-sm text-muted">
          Tollyleaf only publishes verified reporting from active feeds and editorial desks. Click Retry Sync to fetch the latest dispatches, or explore other active sections below.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={retrySync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-[#258A35] text-white text-xs font-bold hover:bg-[#14532D] transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing Feeds..." : "Retry News Sync"}
          </button>
          <Link href="/latest-news" className="text-xs font-bold text-brand hover:underline">
            View Latest News →
          </Link>
          <Link href="/india" className="text-xs font-bold text-brand hover:underline">
            India Desk →
          </Link>
          <Link href="/andhra-pradesh" className="text-xs font-bold text-brand hover:underline">
            Andhra Pradesh →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
