import { NextResponse } from "next/server";
import { syncAllNews } from "@/lib/news-sync";
import { getLastSyncStatus, getBreakingHeadlines } from "@/lib/articles";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = getLastSyncStatus();
  const breaking = getBreakingHeadlines(8);
  return NextResponse.json({
    ...status,
    breaking,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const force = Boolean(body?.force ?? true);
    const sourceId = typeof body?.sourceId === "number" ? body.sourceId : undefined;
    const summary = await syncAllNews({ force, sourceId });
    const status = getLastSyncStatus();
    const db = getDb();
    const recentLogs = db
      .prepare("SELECT * FROM sync_logs ORDER BY id DESC LIMIT 10")
      .all();

    return NextResponse.json({
      ok: true,
      summary,
      status,
      recentLogs,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Sync failed" },
      { status: 500 }
    );
  }
}
