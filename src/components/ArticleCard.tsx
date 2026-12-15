"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, PlayCircle } from "lucide-react";
import type { ArticleRecord } from "@/lib/articles";
import { formatRelativeTime, getCategoryName } from "@/lib/format";

interface ArticleCardProps {
  article: ArticleRecord;
  variant?: "hero" | "standard" | "compact" | "list";
  rank?: number;
}

export function ArticleCard({ article, variant = "standard", rank }: ArticleCardProps) {
  const fallback = `/api/placeholder/${article.category_slug}?v=${article.id}&t=${encodeURIComponent(article.title.slice(0, 65))}`;
  const [imgSrc, setImgSrc] = useState(article.image_url || fallback);

  const categoryLabel = getCategoryName(article.category_slug);
  const timeLabel = formatRelativeTime(article.published_at);

  if (variant === "list") {
    return (
      <article className="group py-3 border-b border-border last:border-b-0 flex items-start gap-3">
        {typeof rank === "number" && (
          <span className="text-2xl font-black text-[#258A35]/80 dark:text-[#62B82F] leading-none w-6 shrink-0 font-serif">
            {rank}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <Link href={`/news/${article.slug}`} className="block">
            <h3 className="text-sm font-bold text-foreground group-hover:text-brand transition-colors leading-snug line-clamp-2">
              {article.title}
            </h3>
          </Link>
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted">
            <span className="font-semibold text-brand-deep dark:text-brand-leaf uppercase">
              {categoryLabel}
            </span>
            <span>•</span>
            <span suppressHydrationWarning>{timeLabel}</span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group flex gap-3 py-3 border-b border-border last:border-b-0">
        <Link
          href={`/news/${article.slug}`}
          className="relative w-24 h-18 sm:w-28 sm:h-20 shrink-0 overflow-hidden bg-surface rounded-xs"
        >
          <img
            src={imgSrc}
            alt={article.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => {
              if (imgSrc !== fallback) setImgSrc(fallback);
            }}
            className="w-full h-full object-cover object-[center_20%] group-hover:scale-103 transition-transform duration-300"
          />
          {article.video_url && (
            <PlayCircle className="w-5 h-5 text-white absolute bottom-1 right-1 drop-shadow" />
          )}
        </Link>
        <div className="min-w-0 flex-1 flex flex-col justify-between">
          <div>
            <Link
              href={`/category/${article.category_slug}`}
              className="text-[10px] font-bold uppercase tracking-wider text-brand hover:underline"
            >
              {categoryLabel}
            </Link>
            <Link href={`/news/${article.slug}`} className="block mt-0.5">
              <h3 className="text-sm font-bold text-foreground group-hover:text-brand transition-colors leading-snug line-clamp-2">
                {article.title}
              </h3>
            </Link>
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-muted">
            <Clock className="w-3 h-3" />
            <span suppressHydrationWarning>{timeLabel}</span>
            {article.source_name && (
              <>
                <span>•</span>
                <span className="truncate">{article.source_name}</span>
              </>
            )}
          </div>
        </div>
      </article>
    );
  }

  if (variant === "hero") {
    return (
      <article className="group flex flex-col bg-background border border-border rounded-xs overflow-hidden">
        <Link
          href={`/news/${article.slug}`}
          className="relative aspect-16/9 w-full overflow-hidden bg-surface"
        >
          <img
            src={imgSrc}
            alt={article.title}
            referrerPolicy="no-referrer"
            onError={() => {
              if (imgSrc !== fallback) setImgSrc(fallback);
            }}
            className="w-full h-full object-cover object-[center_20%] group-hover:scale-102 transition-transform duration-500"
          />
          {article.is_breaking === 1 && (
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#b91c1c] text-white text-[11px] font-black uppercase tracking-wider rounded-xs">
              Breaking
            </span>
          )}
          {article.video_url && (
            <PlayCircle className="w-10 h-10 text-white absolute bottom-3 right-3 drop-shadow-md" />
          )}
        </Link>
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand mb-2">
              <Link href={`/category/${article.category_slug}`} className="hover:underline">
                {categoryLabel}
              </Link>
              <span className="text-muted">•</span>
              <span suppressHydrationWarning className="text-muted font-medium normal-case">
                {timeLabel}
              </span>
            </div>
            <Link href={`/news/${article.slug}`}>
              <h2 className="font-serif text-[30px] sm:text-[38px] lg:text-[42px] font-semibold text-foreground group-hover:text-brand transition-colors leading-[1.15]">
                {article.title}
              </h2>
            </Link>
            <p className="mt-2.5 text-sm sm:text-base text-muted leading-relaxed line-clamp-3">
              {article.summary}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-muted">
            <span className="font-medium text-foreground/80">
              {article.author_name} • {article.source_name}
            </span>
            <Link
              href={`/news/${article.slug}`}
              className="font-bold text-brand hover:underline"
            >
              Read Full Story →
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col bg-background border border-border rounded-xs overflow-hidden h-full">
      <Link
        href={`/news/${article.slug}`}
        className="relative aspect-16/9 w-full overflow-hidden bg-surface"
      >
        <img
          src={imgSrc}
          alt={article.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgSrc !== fallback) setImgSrc(fallback);
          }}
          className="w-full h-full object-cover object-[center_20%] group-hover:scale-103 transition-transform duration-300"
        />
        {article.video_url && (
          <PlayCircle className="w-8 h-8 text-white absolute bottom-2 right-2 drop-shadow" />
        )}
      </Link>
      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand mb-1.5">
            <Link href={`/category/${article.category_slug}`} className="hover:underline">
              {categoryLabel}
            </Link>
          </div>
          <Link href={`/news/${article.slug}`}>
            <h3 className="font-serif text-[17px] sm:text-[19px] font-semibold text-foreground group-hover:text-brand transition-colors leading-snug line-clamp-2">
              {article.title}
            </h3>
          </Link>
          <p className="mt-1.5 text-xs text-muted leading-relaxed line-clamp-2">
            {article.summary}
          </p>
        </div>
        <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[11px] text-muted">
          <span suppressHydrationWarning className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {timeLabel}
          </span>
          <span className="truncate max-w-32">{article.source_name}</span>
        </div>
      </div>
    </article>
  );
}
