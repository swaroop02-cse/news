import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { ArticleRecord, BreakingBannerRecord } from "@/lib/articles";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/login");
  }

  const db = getDb();
  const plain = <T,>(rows: T[]): T[] => rows.map((r) => ({ ...r }));
  const articles = plain(
    db
      .prepare("SELECT * FROM articles ORDER BY updated_at DESC LIMIT 60")
      .all() as ArticleRecord[]
  );
  const banners = plain(
    db
      .prepare("SELECT * FROM breaking_banners ORDER BY priority DESC, id DESC")
      .all() as BreakingBannerRecord[]
  );
  const sources = plain(db.prepare("SELECT * FROM rss_sources ORDER BY id DESC").all() as Record<string, unknown>[]) as never[];
  const logs = plain(db.prepare("SELECT * FROM sync_logs ORDER BY id DESC LIMIT 30").all() as Record<string, unknown>[]) as never[];
  const categories = plain(
    db
      .prepare("SELECT * FROM categories ORDER BY display_order ASC, id ASC")
      .all() as Record<string, unknown>[]
  ) as never[];
  const users =
    user.role === "admin"
      ? (plain(
          db
            .prepare("SELECT id, name, email, role, is_active, created_at FROM users ORDER BY id ASC")
            .all() as Record<string, unknown>[]
        ) as never[])
      : [];

  return (
    <AdminDashboard
      currentUser={user}
      initialArticles={articles}
      initialBanners={banners}
      initialSources={sources}
      initialLogs={logs}
      initialUsers={users}
      initialCategories={categories}
    />
  );
}
