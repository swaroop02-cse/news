import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { NAV_CATEGORIES, TRENDING_SEARCHES } from "@/lib/constants";
import { searchArticles } from "@/lib/articles";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search News",
  description: "Search headlines, Andhra Pradesh, Telangana, Tollywood, Education, and World news on TOLLYLEAF.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; region?: string; dateRange?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q || "").trim();
  const category = params.category || "all";
  const region = params.region || "all";
  const dateRange = params.dateRange || "all";

  const { articles, total } = searchArticles({
    query,
    category,
    region,
    dateRange,
    limit: 24,
    offset: 0,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="bg-surface border border-border rounded-xs p-5">
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground mb-4">
          Search Tollyleaf Archives
        </h1>

        <form action="/search" method="GET" className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search headlines, keywords, districts..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xs bg-background border border-border text-sm text-foreground focus:outline-none focus:border-brand"
            />
          </div>

          <div className="md:col-span-2">
            <select
              name="category"
              defaultValue={category}
              className="w-full px-3 py-2.5 rounded-xs bg-background border border-border text-sm text-foreground focus:outline-none focus:border-brand"
            >
              <option value="all">All Categories</option>
              {NAV_CATEGORIES.filter((c) => c.slug !== "home" && c.slug !== "latest").map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              name="region"
              defaultValue={region}
              className="w-full px-3 py-2.5 rounded-xs bg-background border border-border text-sm text-foreground focus:outline-none focus:border-brand"
            >
              <option value="all">All Regions</option>
              <option value="andhra-pradesh">Andhra Pradesh</option>
              <option value="telangana">Telangana</option>
              <option value="india">India</option>
              <option value="international">World / International</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              name="dateRange"
              defaultValue={dateRange}
              className="w-full px-3 py-2.5 rounded-xs bg-background border border-border text-sm text-foreground focus:outline-none focus:border-brand"
            >
              <option value="all">Any Time</option>
              <option value="today">Past 24 Hours</option>
              <option value="week">Past 7 Days</option>
              <option value="month">Past 30 Days</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xs bg-[#258A35] hover:bg-[#14532D] text-white text-sm font-bold transition-colors"
            >
              Go
            </button>
          </div>
        </form>

        {/* Trending Searches */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">
            Trending:
          </span>
          {TRENDING_SEARCHES.map((term) => (
            <Link
              key={term}
              href={`/search?q=${encodeURIComponent(term)}`}
              className="px-2.5 py-1 rounded-xs bg-background border border-border text-xs font-medium text-foreground hover:border-brand hover:text-brand transition-colors"
            >
              {term}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted border-b border-border pb-2">
        <span>
          Showing <strong className="text-foreground">{articles.length}</strong> of{" "}
          <strong className="text-foreground">{total}</strong> matching stories
          {query ? ` for "${query}"` : ""}
        </span>
      </div>

      {articles.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="standard" />
          ))}
        </div>
      ) : (
        <div className="p-10 text-center border border-border rounded-xs bg-surface">
          <p className="text-sm font-semibold text-foreground">No matching stories found.</p>
          <p className="text-xs text-muted mt-1">
            Try broadening your keywords or resetting the category/date filter.
          </p>
        </div>
      )}
    </div>
  );
}
