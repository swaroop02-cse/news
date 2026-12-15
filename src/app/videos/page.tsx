import React from "react";
import type { Metadata } from "next";
import { PlayCircle } from "lucide-react";
import { getArticlesByCategory, getLatestArticles } from "@/lib/articles";
import { SectionHeader } from "@/components/SectionHeader";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Video News & Bulletins",
  description: "Watch TOLLYLEAF video reports, regional bulletins, and Tollywood interviews.",
};

export default async function VideosPage() {
  const videoArticles = getArticlesByCategory("videos", 12, 0);
  const fallback = videoArticles.length > 0 ? videoArticles : getLatestArticles(8, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      <div className="border-b border-border pb-4 flex items-center gap-3">
        <PlayCircle className="w-8 h-8 text-brand shrink-0" />
        <div>
          <h1 className="font-serif text-3xl font-extrabold text-foreground">
            Tollyleaf Video Newsroom
          </h1>
          <p className="text-sm text-muted">
            Ground reports, studio explainers, and Tollywood video dispatches.
          </p>
        </div>
      </div>

      {videoArticles.length === 0 && (
        <div className="p-4 rounded-xs bg-surface border border-border text-xs text-muted">
          Add video embed URLs (YouTube/Vimeo) to any article in the Admin CMS to feature them in the dedicated video player. Showing latest visual dispatches below.
        </div>
      )}

      <SectionHeader title="Video Dispatches & Visual Stories" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {fallback.map((article) => (
          <ArticleCard key={article.id} article={article} variant="standard" />
        ))}
      </div>
    </div>
  );
}
