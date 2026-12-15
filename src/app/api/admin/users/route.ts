import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const db = getDb();
  const users = db
    .prepare("SELECT id, name, email, role, is_active, created_at FROM users ORDER BY id ASC")
    .all();
  return NextResponse.json({ users });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await request.json();
  const targetId = Number(body.id);
  if (targetId === user.id && body.role && body.role !== "admin") {
    return NextResponse.json({ error: "Cannot demote yourself." }, { status: 400 });
  }

  const db = getDb();
  if (body.role && ["admin", "editor", "reporter", "subscriber"].includes(body.role)) {
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(body.role, targetId);
  }
  if (body.is_active !== undefined) {
    db.prepare("UPDATE users SET is_active = ? WHERE id = ?").run(body.is_active ? 1 : 0, targetId);
  }
  return NextResponse.json({ ok: true });
}
