"use client";

import React, { useEffect, useState } from "react";
import { Bookmark, Check, Copy, Share2 } from "lucide-react";

interface ArticleActionsProps {
  articleId: number;
  title: string;
  slug: string;
  initialBookmarked?: boolean;
}

export function ArticleActions({
  articleId,
  title,
  slug,
  initialBookmarked = false,
}: ArticleActionsProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Record article view & reading history
    fetch(`/api/articles/${articleId}/view`, { method: "POST" }).catch(() => {});

    // Check localStorage bookmark fallback for guests
    try {
      const saved = JSON.parse(localStorage.getItem("tollyleaf_bookmarks") || "[]") as number[];
      if (saved.includes(articleId)) {
        setBookmarked(true);
      }
    } catch {
      // ignore
    }
  }, [articleId]);

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/article/${slug}`;
    }
    return `/article/${slug}`;
  };

  const handleBookmark = async () => {
    const next = !bookmarked;
    setBookmarked(next);

    try {
      const saved = JSON.parse(localStorage.getItem("tollyleaf_bookmarks") || "[]") as number[];
      const updated = next
        ? Array.from(new Set([...saved, articleId]))
        : saved.filter((id) => id !== articleId);
      localStorage.setItem("tollyleaf_bookmarks", JSON.stringify(updated));
    } catch {
      // ignore
    }

    // Sync to server if logged in
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ articleId }),
    }).catch(() => {});
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const shareTo = (platform: "whatsapp" | "facebook" | "x") => {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(title);
    const targets = {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      x: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
    };
    window.open(targets[platform], "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-wrap items-center gap-2 py-3 border-y border-border my-5">
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted mr-1">
        <Share2 className="w-3.5 h-3.5" />
        Share:
      </span>

      <button
        type="button"
        onClick={() => shareTo("whatsapp")}
        className="px-3 py-1.5 rounded-xs text-xs font-semibold bg-[#25D366]/15 text-[#14532D] dark:text-[#62B82F] hover:bg-[#25D366]/25 transition-colors"
      >
        WhatsApp
      </button>

      <button
        type="button"
        onClick={() => shareTo("facebook")}
        className="px-3 py-1.5 rounded-xs text-xs font-semibold bg-surface border border-border text-foreground hover:border-brand transition-colors"
      >
        Facebook
      </button>

      <button
        type="button"
        onClick={() => shareTo("x")}
        className="px-3 py-1.5 rounded-xs text-xs font-semibold bg-surface border border-border text-foreground hover:border-brand transition-colors"
      >
        X / Twitter
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-semibold bg-surface border border-border text-foreground hover:border-brand transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-brand" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? "Copied" : "Copy Link"}
      </button>

      <button
        type="button"
        onClick={handleBookmark}
        className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-bold border transition-colors ${
          bookmarked
            ? "bg-[#258A35] text-white border-[#258A35]"
            : "bg-surface text-foreground border-border hover:border-brand"
        }`}
      >
        <Bookmark className="w-3.5 h-3.5" />
        {bookmarked ? "Saved" : "Save"}
      </button>
    </div>
  );
}
