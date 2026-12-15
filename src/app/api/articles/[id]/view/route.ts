import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const articleId = Number(id);
  if (!Number.isFinite(articleId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("UPDATE articles SET views = views + 1 WHERE id = ?").run(articleId);

  const user = await getCurrentUser();
  if (user) {
    db.prepare(
      `INSERT INTO reading_history (user_id, article_id, read_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id, article_id) DO UPDATE SET read_at = excluded.read_at`
    ).run(user.id, articleId, new Date().toISOString());
  }

  return NextResponse.json({ ok: true });
}
