import { NextResponse } from "next/server";
import { canPublishRole, getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  const categories = db.prepare("SELECT * FROM categories ORDER BY display_order ASC, id ASC").all();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !canPublishRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const name = String(body.name || "").trim();
  const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-")).trim();
  const description = String(body.description || "").trim();

  if (!name || !slug) {
    return NextResponse.json({ error: "Name and slug are required." }, { status: 400 });
  }
  const db = getDb();
  db.prepare(
    "INSERT OR IGNORE INTO categories (name, slug, description, display_order, is_nav) VALUES (?, ?, ?, 99, 1)"
  ).run(name, slug, description);
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  const db = getDb();
  db.prepare("DELETE FROM categories WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
