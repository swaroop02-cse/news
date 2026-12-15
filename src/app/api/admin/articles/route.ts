import { NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "all";
  const sourceType = searchParams.get("sourceType") || "all";
  const limit = Math.min(Number(searchParams.get("limit") || 50), 100);

  const conditions: string[] = [];
  const values: Array<string | number> = [];

  if (status !== "all") {
    conditions.push("status = ?");
    values.push(status);
  }
  if (sourceType === "original") {
    conditions.push("is_external = 0");
  } else if (sourceType === "imported") {
    conditions.push("is_external = 1");
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const db = getDb();
  const articles = db
    .prepare(`SELECT * FROM articles ${where} ORDER BY updated_at DESC LIMIT ?`)
    .all(...values, limit);

  return NextResponse.json({ articles });
}
