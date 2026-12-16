import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { getDb, hashPassword } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const now = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, created_at)
         VALUES (?, ?, ?, 'subscriber', ?)`
      )
      .run(name, email, hashPassword(password), now);

    const userId = Number(result.lastInsertRowid);
    await setSessionCookie(userId, "subscriber", name, email);

    return NextResponse.json(
      { ok: true, user: { id: userId, name, email, role: "subscriber" } },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed" },
      { status: 500 }
    );
  }
}
