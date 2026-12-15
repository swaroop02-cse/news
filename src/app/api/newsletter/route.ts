import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const categories = Array.isArray(body.categories) ? body.categories : ["all"];

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO newsletter_subscribers (email, categories, is_active, created_at)
       VALUES (?, ?, 1, ?)
       ON CONFLICT(email) DO UPDATE SET categories = excluded.categories, is_active = 1`
    ).run(email, JSON.stringify(categories), new Date().toISOString());

    return NextResponse.json({ ok: true, message: "Subscribed to Tollyleaf Daily Briefing." });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Subscription failed" },
      { status: 500 }
    );
  }
}
