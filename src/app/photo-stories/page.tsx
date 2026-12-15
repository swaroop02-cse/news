import React from "react";
import type { Metadata } from "next";
import { Camera } from "lucide-react";
import { getDb } from "@/lib/db";
import type { ArticleRecord } from "@/lib/articles";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Photo Stories & Visual Journalism",
  description: "Editorial photography and visual dispatches across India, Andhra Pradesh, Telangana, and the World.",
};

export default function PhotoStoriesPage() {
  const db = getDb();
  const articles = (
    db
      .prepare(
        `SELECT * FROM articles
         WHERE status = 'published' AND image_url LIKE 'http%'
         ORDER BY published_at DESC
         LIMIT 24`
      )
      .all() as ArticleRecord[]
  ).map((r) => ({ ...r }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="border-b border-border pb-4 flex items-center gap-3">
        <Camera className="w-8 h-8 text-brand shrink-0" />
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Photo Stories & Visual Journalism
          </h1>
          <p className="text-sm text-muted">
            Verified editorial photographs with story context and source credits.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} variant="standard" />
        ))}
      </div>
    </div>
  );
}
