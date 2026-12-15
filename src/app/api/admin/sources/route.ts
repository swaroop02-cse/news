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
  const sources = db.prepare("SELECT * FROM rss_sources ORDER BY id DESC").all();
  const logs = db.prepare("SELECT * FROM sync_logs ORDER BY id DESC LIMIT 30").all();
  return NextResponse.json({ sources, logs });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !canPublishRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const name = String(body.name || "").trim();
  const url = String(body.url || "").trim();
  const categorySlug = String(body.category_slug || "india").trim();
  const interval = Math.max(Number(body.sync_interval_minutes || 15), 1);

  if (!name || !url) {
    return NextResponse.json({ error: "Name and URL are required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO rss_sources (name, url, category_slug, source_type, is_active, sync_interval_minutes)
     VALUES (?, ?, ?, 'rss', 1, ?)`
  ).run(name, url, categorySlug, interval);

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || !canPublishRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const id = Number(body.id);
  const db = getDb();
  if (body.is_active !== undefined) {
    db.prepare("UPDATE rss_sources SET is_active = ? WHERE id = ?").run(body.is_active ? 1 : 0, id);
  }
  if (body.sync_interval_minutes !== undefined) {
    db.prepare("UPDATE rss_sources SET sync_interval_minutes = ? WHERE id = ?").run(
      Math.max(Number(body.sync_interval_minutes), 1),
      id
    );
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM rss_sources WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
