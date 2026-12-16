import React from "react";
import type { Metadata } from "next";
import { Camera } from "lucide-react";
import { getDb } from "@/lib/db";
import type { ArticleRecord } from "@/lib/articles";
import { PhotoGalleryClient } from "@/components/PhotoGalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Photo Gallery & Visual Journalism",
  description:
    "Editorial photography across India, Andhra Pradesh, Telangana, World, Sports, and Technology.",
};

export default function PhotoStoriesPage() {
  const db = getDb();
  const articles = (
    db
      .prepare(
        `SELECT * FROM articles
         WHERE status = 'published' AND image_url LIKE 'http%'
         ORDER BY published_at DESC
         LIMIT 60`
      )
      .all() as ArticleRecord[]
  ).map((r) => ({ ...r }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="bg-[#0B1F24] text-white rounded-xs p-6 flex items-center gap-4 border-b-4 border-[#62B82F]">
        <Camera className="w-9 h-9 text-[#62B82F] shrink-0" />
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
            TOLLYLEAF Photo Gallery
          </h1>
          <p className="text-sm text-white/80 mt-1">
            Verified editorial photographs with captions, photographer credits, and full-screen viewing.
          </p>
        </div>
      </div>

      <PhotoGalleryClient initialPhotos={articles} />
    </div>
  );
}
