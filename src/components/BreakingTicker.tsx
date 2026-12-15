"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Radio } from "lucide-react";
import { formatRelativeTime } from "@/lib/format";

interface BreakingItem {
  id: number;
  headline: string;
  href: string;
  published_at: string;
  source_name: string;
}

interface BreakingTickerProps {
  initialItems: BreakingItem[];
  initialLastSyncedAt: string | null;
}

export function BreakingTicker({ initialItems, initialLastSyncedAt }: BreakingTickerProps) {
  const [items, setItems] = useState<BreakingItem[]>(initialItems);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(initialLastSyncedAt);
  const [syncing, setSyncing] = useState(false);

  // Automatic client-side polling every 3 minutes for live breaking news updates
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/sync", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.breaking) && data.breaking.length > 0) {
            setItems(data.breaking);
          }
          if (data.lastSyncedAt) {
            setLastSyncedAt(data.lastSyncedAt);
          }
        }
      } catch {
        // Silent background poll failure
      }
    }, 180000);
    return () => clearInterval(interval);
  }, []);

  const handleManualSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status?.lastSyncedAt) {
          setLastSyncedAt(data.status.lastSyncedAt);
        }
        const statusRes = await fetch("/api/sync", { cache: "no-store" });
        if (statusRes.ok) {
          const statusData = await statusRes.json();
          if (Array.isArray(statusData.breaking) && statusData.breaking.length > 0) {
            setItems(statusData.breaking);
          }
        }
      }
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="bg-[#14532D] text-white border-b border-[#258A35]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-[#b91c1c] text-white text-[11px] font-black uppercase tracking-wider shrink-0">
            <Radio className="w-3 h-3 animate-pulse" />
            Breaking
          </span>

          <div className="overflow-hidden flex-1 relative">
            {items.length > 0 ? (
              <div className="animate-ticker items-center gap-8 text-xs sm:text-sm font-medium whitespace-nowrap">
                {[...items, ...items].map((item, idx) => (
                  <Link
                    key={`${item.id}-${idx}`}
                    href={item.href}
                    className="inline-flex items-center gap-2 hover:text-[#62B82F] transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#62B82F] shrink-0" />
                    <span>{item.headline}</span>
                    <span suppressHydrationWarning className="text-[11px] text-white/70">
                      ({formatRelativeTime(item.published_at)})
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <span className="text-xs text-white/80">
                Awaiting live newsroom synchronization. Click Refresh to fetch latest feeds.
              </span>
            )}
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2.5 shrink-0 text-[11px] text-white/85 pl-3 border-l border-white/20">
          <span suppressHydrationWarning>
            Updated: {lastSyncedAt ? formatRelativeTime(lastSyncedAt) : "Pending"}
          </span>
          <button
            type="button"
            onClick={handleManualSync}
            disabled={syncing}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors disabled:opacity-60"
            title="Refresh live news feeds"
          >
            <RefreshCw className={`w-3 h-3 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "Syncing" : "Refresh"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
