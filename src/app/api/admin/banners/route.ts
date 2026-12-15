import { NextResponse } from "next/server";
import { canPublishRole, getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !canPublishRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = getDb();
  const banners = db.prepare("SELECT * FROM breaking_banners ORDER BY priority DESC, id DESC").all();
  return NextResponse.json({ banners });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !canPublishRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const headline = String(body.headline || "").trim();
  const articleSlug = String(body.article_slug || "").trim();
  const url = String(body.url || "").trim();
  const priority = Number(body.priority || 10);

  if (!headline) {
    return NextResponse.json({ error: "Headline is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO breaking_banners (headline, article_slug, url, is_active, priority, created_at)
     VALUES (?, ?, ?, 1, ?, ?)`
  ).run(headline, articleSlug, url, priority, new Date().toISOString());

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || !canPublishRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const db = getDb();
  db.prepare("UPDATE breaking_banners SET is_active = ? WHERE id = ?").run(
    body.is_active ? 1 : 0,
    Number(body.id)
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user || !canPublishRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM breaking_banners WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
