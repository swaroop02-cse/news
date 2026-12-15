import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Radio, Clock } from "lucide-react";
import { getBreakingHeadlines, getLatestArticles } from "@/lib/articles";
import { formatFullDateTime, formatRelativeTime, getCategoryName } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live Coverage & Chronological Updates",
  description: "Real-time chronological news updates across Andhra Pradesh, Telangana, India, and World.",
};

export default function LiveCoveragePage() {
  const breaking = getBreakingHeadlines(8);
  const latest = getLatestArticles(24, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b-2 border-[#b91c1c] pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-[#b91c1c] text-white text-xs font-black uppercase tracking-wider mb-2">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Live Coverage Desk
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Live News & Chronological Updates
          </h1>
          <p className="mt-1 text-sm text-muted">
            Verified dispatches ordered chronologically with source attribution and timestamps.
          </p>
        </div>
      </div>

      {breaking.length > 0 && (
        <section className="bg-surface border border-border rounded-xs p-5 space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#b91c1c]">
            Priority Breaking Bulletins
          </h2>
          <div className="space-y-2.5">
            {breaking.map((b) => (
              <Link
                key={b.id}
                href={b.href}
                className="block p-3 rounded-xs bg-background border border-border hover:border-brand transition-colors"
              >
                <div className="text-[11px] text-muted mb-1">
                  {b.source_name} • {formatFullDateTime(b.published_at)}
                </div>
                <div className="font-serif text-base font-semibold text-foreground hover:text-brand">
                  {b.headline}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-black uppercase tracking-wider text-foreground mb-4">
          Chronological Newsroom Timeline
        </h2>
        <ol className="space-y-5 border-l-2 border-[#258A35]/40 pl-5">
          {latest.map((a) => (
            <li key={a.id} className="relative">
              <span className="w-2.5 h-2.5 rounded-full bg-[#258A35] absolute -left-[26px] top-1.5" />
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted mb-1">
                <span className="inline-flex items-center gap-1 font-semibold text-brand">
                  <Clock className="w-3 h-3" />
                  {formatRelativeTime(a.published_at)}
                </span>
                <span>•</span>
                <span className="uppercase font-bold text-[11px]">{getCategoryName(a.category_slug)}</span>
                <span>•</span>
                <span>{a.source_name}</span>
              </div>
              <Link href={`/news/${a.slug}`} className="group block">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-foreground group-hover:text-brand transition-colors">
                  {a.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-muted line-clamp-2">{a.summary}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
