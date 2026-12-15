import { NextResponse } from "next/server";
import { canPublishRole, getCurrentUser, isStaffRole } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const articleId = Number(id);
  if (!Number.isFinite(articleId)) {
    return NextResponse.json({ error: "Invalid article ID" }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM articles WHERE id = ?").get(articleId) as
    | { id: number; author_id: number | null; status: string }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  if (!canPublishRole(user.role) && existing.author_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const updates: string[] = [];
  const values: Array<string | number | null> = [];

  const allowedFields = [
    "title",
    "subtitle",
    "summary",
    "content",
    "image_url",
    "video_url",
    "category_slug",
    "sub_category",
    "author_name",
    "scheduled_at",
    "country",
    "state",
    "district",
    "image_credit",
    "verification_status",
    "content_rights",
  ];
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates.push(`${field} = ?`);
      values.push(body[field] === null ? null : String(body[field]));
    }
  }

  for (const boolField of ["is_breaking", "is_featured", "is_editors_pick"]) {
    if (body[boolField] !== undefined) {
      updates.push(`${boolField} = ?`);
      values.push(body[boolField] ? 1 : 0);
    }
  }

  if (body.status !== undefined) {
    const nextStatus = String(body.status);
    if (!canPublishRole(user.role) && nextStatus === "published") {
      return NextResponse.json({ error: "Only editors or admins can publish." }, { status: 403 });
    }
    updates.push("status = ?");
    values.push(nextStatus);
    if (nextStatus === "published" && existing.status !== "published") {
      updates.push("published_at = ?");
      values.push(new Date().toISOString());
    }
  }

  updates.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(articleId);

  db.prepare(`UPDATE articles SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !canPublishRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const articleId = Number(id);
  const db = getDb();
  db.prepare("DELETE FROM articles WHERE id = ?").run(articleId);
  return NextResponse.json({ ok: true });
}
