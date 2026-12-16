import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getArticlesByCategory, getLatestArticles, searchArticles } from "@/lib/articles";
import { canPublishRole, getCurrentUser, isStaffRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { computeTitleHash } from "@/lib/news-sync";
import { detectGeography } from "@/lib/article-pipeline";

export const dynamic = "force-dynamic";

function redactForGuest(articles: ReturnType<typeof getLatestArticles>, isAuthed: boolean) {
  if (isAuthed) return articles;
  return articles.map((a) => ({
    ...a,
    content: "",
    key_facts: "[]",
    background: "",
    timeline: "[]",
    official_statements: "[]",
  }));
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  const isAuthed = Boolean(user);
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q");
  const dateRange = searchParams.get("dateRange") || "all";
  const limit = Math.min(Math.max(Number(searchParams.get("limit") || 12), 1), 50);
  const offset = Math.max(Number(searchParams.get("offset") || 0), 0);

  if (q) {
    const res = searchArticles({
      query: q,
      category: category || "all",
      dateRange,
      limit,
      offset,
    });
    return NextResponse.json({
      articles: redactForGuest(res.articles, isAuthed),
      total: res.total,
    });
  }

  if (category && category !== "all" && category !== "home") {
    const articles = getArticlesByCategory(category, limit, offset);
    return NextResponse.json({
      articles: redactForGuest(articles, isAuthed),
      total: articles.length,
    });
  }

  const articles = getLatestArticles(limit, offset);
  return NextResponse.json({
    articles: redactForGuest(articles, isAuthed),
    total: articles.length,
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const subtitle = String(body.subtitle || "").trim();
    const summary = String(body.summary || "").trim();
    const content = String(body.content || "").trim();
    const imageUrl = String(body.image_url || "").trim();
    const videoUrl = String(body.video_url || "").trim();
    const categorySlug = String(body.category_slug || "india").trim();
    const subCategory = String(body.sub_category || "").trim();
    const isBreaking = body.is_breaking ? 1 : 0;
    const isFeatured = body.is_featured ? 1 : 0;
    const isEditorsPick = body.is_editors_pick ? 1 : 0;
    const requestedStatus = String(body.status || "published");
    const scheduledAt = body.scheduled_at ? String(body.scheduled_at) : null;

    if (!title || !summary || !content) {
      return NextResponse.json({ error: "Title, summary, and content are required." }, { status: 400 });
    }

    // Reporters submit as pending unless they are admin/editor
    const status =
      !canPublishRole(user.role) && requestedStatus === "published"
        ? "pending"
        : ["draft", "pending", "scheduled", "published", "archived"].includes(requestedStatus)
          ? requestedStatus
          : "draft";

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 72);
    const slug = `${slugBase || "story"}-${crypto.randomBytes(3).toString("hex")}`;
    const now = new Date().toISOString();
    const publishedAt = status === "scheduled" && scheduledAt ? scheduledAt : now;

    const geo = detectGeography(title, `${summary} ${content}`, categorySlug);
    const country = String(body.country || geo.country).trim();
    const state = String(body.state || geo.state).trim();
    const district = String(body.district || geo.district).trim();
    const imageCredit = String(body.image_credit || "TOLLYLEAF Editorial").trim();
    const verificationStatus = String(body.verification_status || "verified").trim();
    const contentRights = String(body.content_rights || "original").trim();

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO articles (
          slug, title, subtitle, summary, content, image_url, related_images, video_url,
          category_slug, sub_category, author_id, author_name, source_name, source_url,
          is_external, external_guid, title_hash, status, is_breaking, is_featured,
          is_editors_pick, views, published_at, scheduled_at, updated_at, created_at,
          country, state, district, image_credit, verification_status, content_rights
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'TOLLYLEAF', '', 0, NULL, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        title,
        subtitle,
        summary,
        content,
        imageUrl,
        JSON.stringify(Array.isArray(body.related_images) ? body.related_images : []),
        videoUrl,
        categorySlug,
        subCategory,
        user.id,
        body.author_name ? String(body.author_name) : user.name,
        computeTitleHash(title),
        status,
        isBreaking,
        isFeatured,
        isEditorsPick,
        publishedAt,
        scheduledAt,
        now,
        now,
        country,
        state,
        district,
        imageCredit,
        verificationStatus,
        contentRights
      );

    return NextResponse.json({ ok: true, id: result.lastInsertRowid, slug, status }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create article" },
      { status: 500 }
    );
  }
}
