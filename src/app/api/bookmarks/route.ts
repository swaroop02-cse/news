import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ bookmarks: [] });
  }
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.* FROM bookmarks b
       JOIN articles a ON a.id = b.article_id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`
    )
    .all(user.id);
  return NextResponse.json({ bookmarks: rows });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to sync bookmarks across devices." }, { status: 401 });
  }
  const body = await request.json();
  const articleId = Number(body.articleId);
  if (!Number.isFinite(articleId)) {
    return NextResponse.json({ error: "Invalid articleId" }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM bookmarks WHERE user_id = ? AND article_id = ?")
    .get(user.id, articleId) as { id: number } | undefined;

  if (existing) {
    db.prepare("DELETE FROM bookmarks WHERE id = ?").run(existing.id);
    return NextResponse.json({ bookmarked: false });
  }

  db.prepare("INSERT INTO bookmarks (user_id, article_id, created_at) VALUES (?, ?, ?)").run(
    user.id,
    articleId,
    new Date().toISOString()
  );
  return NextResponse.json({ bookmarked: true });
}
