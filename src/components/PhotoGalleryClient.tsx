"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import type { ArticleRecord } from "@/lib/articles";
import { formatRelativeTime, getCategoryName } from "@/lib/format";

interface PhotoGalleryClientProps {
  initialPhotos: ArticleRecord[];
}

const FILTER_CATS = [
  { slug: "all", label: "All Photos" },
  { slug: "india", label: "India" },
  { slug: "andhra-pradesh", label: "Andhra Pradesh" },
  { slug: "telangana", label: "Telangana" },
  { slug: "world", label: "World" },
  { slug: "politics", label: "Politics" },
  { slug: "sports", label: "Sports" },
  { slug: "technology", label: "Technology" },
  { slug: "entertainment", label: "Entertainment" },
  { slug: "science", label: "Science" },
];

export function PhotoGalleryClient({ initialPhotos }: PhotoGalleryClientProps) {
  const [selectedCat, setSelectedCat] = useState("all");
  const [visibleCount, setVisibleCount] = useState(12);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered =
    selectedCat === "all"
      ? initialPhotos
      : initialPhotos.filter((p) => p.category_slug === selectedCat);

  const visible = filtered.slice(0, visibleCount);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % visible.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visible.length) % visible.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, visible.length]);

  const activePhoto = activeIndex !== null ? visible[activeIndex] : null;

  return (
    <div className="space-y-6">
      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTER_CATS.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => {
              setSelectedCat(cat.slug);
              setVisibleCount(12);
              setActiveIndex(null);
            }}
            className={`px-3 py-1.5 rounded-xs text-xs font-bold border transition-colors ${
              selectedCat === cat.slug
                ? "bg-[#14532D] text-white border-[#14532D]"
                : "bg-surface text-foreground border-border hover:border-brand"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="p-8 border border-border rounded-xs bg-surface text-sm text-muted">
          No verified editorial photographs in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((item, idx) => (
            <figure
              key={item.id}
              className="group bg-background border border-border rounded-xs overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="relative aspect-16/9 w-full overflow-hidden bg-surface text-left cursor-zoom-in"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_20%] group-hover:scale-103 transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-xs bg-[#0B1F24]/85 text-white text-[10px] font-bold uppercase tracking-wider">
                  {getCategoryName(item.category_slug)}
                </span>
              </button>
              <figcaption className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <Link href={`/news/${item.slug}`}>
                    <h3 className="font-serif text-base font-semibold text-foreground group-hover:text-brand line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                  </Link>
                  <p className="mt-1.5 text-xs text-muted line-clamp-2">
                    {item.image_description || item.summary}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[11px] text-muted">
                  <span className="truncate max-w-44">
                    Credit: {item.image_credit || item.source_name}
                  </span>
                  <span suppressHydrationWarning>{formatRelativeTime(item.published_at)}</span>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {visible.length < filtered.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 12)}
            className="px-6 py-2.5 rounded-xs border border-[#258A35] text-brand text-xs font-bold uppercase tracking-wider hover:bg-[#258A35] hover:text-white transition-colors"
          >
            Load More Photos ({filtered.length - visible.length} remaining)
          </button>
        </div>
      )}

      {/* Full-Screen Lightbox Viewer */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-black/92 flex flex-col justify-between p-4 sm:p-6"
        >
          <div className="flex items-center justify-between text-white">
            <span className="text-xs font-bold uppercase tracking-wider text-[#62B82F]">
              {getCategoryName(activePhoto.category_slug)} • {activeIndex! + 1} / {visible.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              aria-label="Close photo viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) =>
                  prev === null ? null : (prev - 1 + visible.length) % visible.length
                )
              }
              className="absolute left-2 sm:left-4 p-2.5 rounded-full bg-black/60 hover:bg-black text-white border border-white/20"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <img
              src={activePhoto.image_url}
              alt={activePhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] max-w-full object-contain rounded-xs"
            />

            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) =>
                  prev === null ? null : (prev + 1) % visible.length
                )
              }
              className="absolute right-2 sm:right-4 p-2.5 rounded-full bg-black/60 hover:bg-black text-white border border-white/20"
              aria-label="Next photo"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="max-w-4xl mx-auto w-full bg-black/60 border border-white/15 rounded-xs p-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-serif text-base sm:text-lg font-semibold">
                {activePhoto.title}
              </h4>
              <p className="text-xs text-white/75 mt-1">
                Credit: {activePhoto.image_credit || activePhoto.source_name}
              </p>
            </div>
            <Link
              href={`/news/${activePhoto.slug}`}
              onClick={() => setActiveIndex(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-[#258A35] hover:bg-[#62B82F] hover:text-black text-white text-xs font-bold shrink-0"
            >
              <span>Read Full Story</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
