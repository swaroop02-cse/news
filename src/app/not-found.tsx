import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-5">
      <div className="inline-block px-3 py-1 rounded-xs bg-[#14532D] text-white text-xs font-black uppercase tracking-widest">
        404 • Story Not Found
      </div>
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
        We couldn&apos;t find that page on TOLLYLEAF
      </h1>
      <p className="text-sm text-muted max-w-xl mx-auto">
        The article or section may have moved, or the URL may be incomplete. Explore our latest verified reporting below.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xs bg-[#258A35] hover:bg-[#14532D] text-white text-xs font-bold uppercase tracking-wider transition-colors"
        >
          Back to Home
        </Link>
        <Link
          href="/latest-news"
          className="px-4 py-2.5 rounded-xs bg-surface border border-border hover:border-brand text-xs font-bold text-foreground transition-colors"
        >
          Latest News
        </Link>
        <Link
          href="/andhra-pradesh"
          className="px-4 py-2.5 rounded-xs bg-surface border border-border hover:border-brand text-xs font-bold text-foreground transition-colors"
        >
          Andhra Pradesh
        </Link>
        <Link
          href="/telangana"
          className="px-4 py-2.5 rounded-xs bg-surface border border-border hover:border-brand text-xs font-bold text-foreground transition-colors"
        >
          Telangana
        </Link>
        <Link
          href="/search"
          className="px-4 py-2.5 rounded-xs bg-surface border border-border hover:border-brand text-xs font-bold text-foreground transition-colors"
        >
          Search Archives
        </Link>
      </div>
    </div>
  );
}
