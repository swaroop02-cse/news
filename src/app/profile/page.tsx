import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bookmark, History, ShieldCheck, User } from "lucide-react";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { ArticleRecord } from "@/lib/articles";
import { ArticleCard } from "@/components/ArticleCard";
import { SignOutButton } from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const db = getDb();
  const bookmarks = (
    db
      .prepare(
        `SELECT a.* FROM bookmarks b
       JOIN articles a ON a.id = b.article_id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC
       LIMIT 20`
      )
      .all(user.id) as ArticleRecord[]
  ).map((r) => ({ ...r }));

  const history = (
    db
      .prepare(
        `SELECT a.* FROM reading_history h
       JOIN articles a ON a.id = h.article_id
       WHERE h.user_id = ?
       ORDER BY h.read_at DESC
       LIMIT 12`
      )
      .all(user.id) as ArticleRecord[]
  ).map((r) => ({ ...r }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="bg-surface border border-border rounded-xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#258A35] text-white flex items-center justify-center">
            <User className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground">{user.name}</h1>
            <p className="text-xs text-muted">{user.email}</p>
            <span className="mt-1 inline-block px-2 py-0.5 rounded-xs bg-[#14532D] text-white text-[10px] font-bold uppercase tracking-wider">
              {user.role}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isStaffRole(user.role) && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-[#258A35] text-white text-xs font-bold hover:bg-[#14532D] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Open Admin CMS
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>

      {/* Bookmarks */}
      <section>
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
          <Bookmark className="w-5 h-5 text-brand" />
          <h2 className="text-lg font-black uppercase tracking-wider text-foreground">
            Saved Bookmarks ({bookmarks.length})
          </h2>
        </div>
        {bookmarks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bookmarks.map((a) => (
              <ArticleCard key={a.id} article={a} variant="standard" />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            You have no saved bookmarks yet. Click &quot;Save&quot; on any article to bookmark it here.
          </p>
        )}
      </section>

      {/* Reading History */}
      <section>
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
          <History className="w-5 h-5 text-brand" />
          <h2 className="text-lg font-black uppercase tracking-wider text-foreground">
            Reading History ({history.length})
          </h2>
        </div>
        {history.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {history.map((a) => (
              <ArticleCard key={a.id} article={a} variant="standard" />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Stories you read while signed in will appear here.
          </p>
        )}
      </section>
    </div>
  );
}
