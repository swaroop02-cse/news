"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  RefreshCw,
  Trash2,
  CheckCircle,
  Edit3,
  Radio,
  Rss,
  Users,
  FolderTree,
  FileText,
  Upload,
  ExternalLink,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { ArticleRecord, BreakingBannerRecord } from "@/lib/articles";
import { NAV_CATEGORIES } from "@/lib/constants";
import { formatRelativeTime, getCategoryName } from "@/lib/format";

interface RssSourceRecord {
  id: number;
  name: string;
  url: string;
  category_slug: string;
  is_active: number;
  sync_interval_minutes: number;
  last_synced_at: string | null;
  last_status: string;
  last_error: string;
  articles_imported: number;
}

interface SyncLogRecord {
  id: number;
  source_name: string;
  status: string;
  imported_count: number;
  skipped_count: number;
  message: string;
  created_at: string;
}

interface AdminUserRecord {
  id: number;
  name: string;
  email: string;
  role: "admin" | "editor" | "reporter" | "subscriber";
  is_active: number;
  created_at: string;
}

interface CategoryRecord {
  id: number;
  name: string;
  slug: string;
  description: string;
}

interface AdminDashboardProps {
  currentUser: SessionUser;
  initialArticles: ArticleRecord[];
  initialBanners: BreakingBannerRecord[];
  initialSources: RssSourceRecord[];
  initialLogs: SyncLogRecord[];
  initialUsers: AdminUserRecord[];
  initialCategories: CategoryRecord[];
}

type TabKey = "articles" | "banners" | "rss" | "categories" | "users";

export function AdminDashboard({
  currentUser,
  initialArticles,
  initialBanners,
  initialSources,
  initialLogs,
  initialUsers,
  initialCategories,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<TabKey>("articles");
  const [articles, setArticles] = useState<ArticleRecord[]>(initialArticles);
  const [banners, setBanners] = useState<BreakingBannerRecord[]>(initialBanners);
  const [sources, setSources] = useState<RssSourceRecord[]>(initialSources);
  const [logs, setLogs] = useState<SyncLogRecord[]>(initialLogs);
  const [users, setUsers] = useState<AdminUserRecord[]>(initialUsers);
  const [categories, setCategories] = useState<CategoryRecord[]>(initialCategories);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [message, setMessage] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Article Editor State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [categorySlug, setCategorySlug] = useState("andhra-pradesh");
  const [articleStatus, setArticleStatus] = useState("published");
  const [scheduledAt, setScheduledAt] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isEditorsPick, setIsEditorsPick] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [imageCredit, setImageCredit] = useState("");
  const [regionState, setRegionState] = useState("");

  // Banner Form
  const [bannerHeadline, setBannerHeadline] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");

  // RSS Form
  const [rssName, setRssName] = useState("");
  const [rssUrl, setRssUrl] = useState("");
  const [rssCategory, setRssCategory] = useState("andhra-pradesh");
  const [rssInterval, setRssInterval] = useState(15);

  // Category Form
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const canPublish = currentUser.role === "admin" || currentUser.role === "editor";
  const isAdmin = currentUser.role === "admin";

  const refreshArticles = async (status = statusFilter, src = sourceFilter) => {
    const res = await fetch(`/api/admin/articles?status=${status}&sourceType=${src}&limit=60`);
    if (res.ok) {
      const data = await res.json();
      setArticles(data.articles || []);
    }
  };

  const resetArticleForm = () => {
    setEditingId(null);
    setTitle("");
    setSubtitle("");
    setSummary("");
    setContent("");
    setImageUrl("");
    setVideoUrl("");
    setCategorySlug("andhra-pradesh");
    setArticleStatus(canPublish ? "published" : "pending");
    setScheduledAt("");
    setIsBreaking(false);
    setIsFeatured(false);
    setIsEditorsPick(false);
    setImageCredit("");
    setRegionState("");
    setShowPreview(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setImageUrl(data.url);
        setMessage("Image uploaded successfully.");
      } else {
        setMessage(data.error || "Image upload failed.");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const payload = {
      title,
      subtitle,
      summary,
      content,
      image_url: imageUrl,
      image_credit: imageCredit,
      state: regionState,
      video_url: videoUrl,
      category_slug: categorySlug,
      status: articleStatus,
      scheduled_at: articleStatus === "scheduled" && scheduledAt ? scheduledAt : null,
      is_breaking: isBreaking,
      is_featured: isFeatured,
      is_editors_pick: isEditorsPick,
    };

    const res = editingId
      ? await fetch(`/api/articles/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    const data = await res.json();
    if (res.ok) {
      setMessage(editingId ? "Article updated." : "Article saved.");
      resetArticleForm();
      await refreshArticles();
    } else {
      setMessage(data.error || "Failed to save article.");
    }
  };

  const startEditArticle = (a: ArticleRecord) => {
    setEditingId(a.id);
    setTitle(a.title);
    setSubtitle(a.subtitle || "");
    setSummary(a.summary);
    setContent(a.content);
    setImageUrl(a.image_url || "");
    setVideoUrl(a.video_url || "");
    setCategorySlug(a.category_slug);
    setArticleStatus(a.status);
    setScheduledAt(a.scheduled_at || "");
    setIsBreaking(a.is_breaking === 1);
    setIsFeatured(a.is_featured === 1);
    setIsEditorsPick(a.is_editors_pick === 1);
    setImageCredit(a.image_credit || "");
    setRegionState(a.state || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const quickToggleArticle = async (id: number, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/articles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await refreshArticles();
    }
  };

  const deleteArticle = async (id: number) => {
    if (!confirm("Delete this article permanently?")) return;
    const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      await refreshArticles();
    }
  };

  const handleSyncAll = async (sourceId?: number) => {
    setSyncing(true);
    setMessage(null);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true, sourceId }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(
          `Sync complete: imported ${data.summary?.imported || 0} new stories, skipped ${data.summary?.skipped || 0} duplicates.`
        );
        const srcRes = await fetch("/api/admin/sources");
        if (srcRes.ok) {
          const srcData = await srcRes.json();
          setSources(srcData.sources || []);
          setLogs(srcData.logs || []);
        }
        await refreshArticles();
      } else {
        setMessage(data.error || "Sync failed.");
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ headline: bannerHeadline, url: bannerUrl }),
    });
    if (res.ok) {
      setBannerHeadline("");
      setBannerUrl("");
      const bRes = await fetch("/api/admin/banners");
      if (bRes.ok) {
        const bData = await bRes.json();
        setBanners(bData.banners || []);
      }
    }
  };

  const handleToggleBanner = async (id: number, isActive: boolean) => {
    await fetch("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_active: isActive }),
    });
    const bRes = await fetch("/api/admin/banners");
    if (bRes.ok) setBanners((await bRes.json()).banners || []);
  };

  const handleDeleteBanner = async (id: number) => {
    await fetch(`/api/admin/banners?id=${id}`, { method: "DELETE" });
    const bRes = await fetch("/api/admin/banners");
    if (bRes.ok) setBanners((await bRes.json()).banners || []);
  };

  const handleAddRss = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/sources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: rssName,
        url: rssUrl,
        category_slug: rssCategory,
        sync_interval_minutes: rssInterval,
      }),
    });
    if (res.ok) {
      setRssName("");
      setRssUrl("");
      const sRes = await fetch("/api/admin/sources");
      if (sRes.ok) setSources((await sRes.json()).sources || []);
    }
  };

  const handleToggleSource = async (id: number, isActive: boolean) => {
    await fetch("/api/admin/sources", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_active: isActive }),
    });
    const sRes = await fetch("/api/admin/sources");
    if (sRes.ok) setSources((await sRes.json()).sources || []);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName, description: catDesc }),
    });
    if (res.ok) {
      setCatName("");
      setCatDesc("");
      const cRes = await fetch("/api/admin/categories");
      if (cRes.ok) setCategories((await cRes.json()).categories || []);
    }
  };

  const handleUpdateUserRole = async (id: number, role: string) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role }),
    });
    if (res.ok) {
      const uRes = await fetch("/api/admin/users");
      if (uRes.ok) setUsers((await uRes.json()).users || []);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-surface border border-border rounded-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground">TOLLYLEAF Newsroom CMS</h1>
          <p className="text-xs text-muted mt-0.5">
            Signed in as <strong className="text-foreground">{currentUser.name}</strong> ({currentUser.role.toUpperCase()})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSyncAll()}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-[#258A35] hover:bg-[#14532D] text-white text-xs font-bold transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing All Feeds..." : "Sync All RSS Feeds"}
          </button>
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-xs bg-[#258A35]/10 border border-[#258A35]/40 text-xs font-semibold text-foreground flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-brand shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-2">
        <button
          type="button"
          onClick={() => setTab("articles")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xs text-xs font-bold transition-colors ${
            tab === "articles"
              ? "bg-[#258A35] text-white"
              : "bg-surface text-foreground border border-border"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Articles & Desk
        </button>

        {canPublish && (
          <>
            <button
              type="button"
              onClick={() => setTab("banners")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xs text-xs font-bold transition-colors ${
                tab === "banners"
                  ? "bg-[#258A35] text-white"
                  : "bg-surface text-foreground border border-border"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              Breaking Banners
            </button>
            <button
              type="button"
              onClick={() => setTab("rss")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xs text-xs font-bold transition-colors ${
                tab === "rss"
                  ? "bg-[#258A35] text-white"
                  : "bg-surface text-foreground border border-border"
              }`}
            >
              <Rss className="w-3.5 h-3.5" />
              RSS & Sync Monitor
            </button>
            <button
              type="button"
              onClick={() => setTab("categories")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xs text-xs font-bold transition-colors ${
                tab === "categories"
                  ? "bg-[#258A35] text-white"
                  : "bg-surface text-foreground border border-border"
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              Categories
            </button>
          </>
        )}

        {isAdmin && (
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xs text-xs font-bold transition-colors ${
              tab === "users"
                ? "bg-[#258A35] text-white"
                : "bg-surface text-foreground border border-border"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Users & Roles
          </button>
        )}
      </div>

      {/* TAB 1: ARTICLES */}
      {tab === "articles" && (
        <div className="space-y-8">
          <form
            onSubmit={handleSaveArticle}
            className="bg-surface border border-border rounded-xs p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
                {editingId ? `Editing Article #${editingId}` : "Compose New Story"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetArticleForm}
                  className="text-xs font-bold text-brand hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Headline *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter editorial headline"
                  className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Subtitle</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Optional deck / sub-headline"
                  className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Summary *</label>
              <textarea
                required
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Concise 1-2 sentence summary for homepage cards and SEO meta description"
                className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Article Content * (separate paragraphs with blank lines)</label>
              <textarea
                required
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full news report..."
                className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Category</label>
                <select
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm"
                >
                  {NAV_CATEGORIES.filter((c) => c.slug !== "home" && c.slug !== "latest").map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Image URL or Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or /uploads/..."
                    className="flex-1 px-3 py-2 rounded-xs bg-background border border-border text-sm"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xs bg-background border border-border text-xs font-bold cursor-pointer hover:border-brand">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? "..." : "Upload"}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Video Embed URL (optional)</label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/embed/..."
                  className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold mb-1">Status</label>
                <select
                  value={articleStatus}
                  onChange={(e) => setArticleStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="pending">Pending Review</option>
                  {canPublish && <option value="scheduled">Scheduled</option>}
                  {canPublish && <option value="published">Published</option>}
                  {canPublish && <option value="archived">Archived</option>}
                </select>
              </div>

              {articleStatus === "scheduled" && (
                <div>
                  <label className="block text-xs font-bold mb-1">Schedule Date/Time</label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-4">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={isBreaking}
                    onChange={(e) => setIsBreaking(e.target.checked)}
                  />
                  Breaking
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Featured Top Story
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={isEditorsPick}
                    onChange={(e) => setIsEditorsPick(e.target.checked)}
                  />
                  Editor&apos;s Pick
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xs bg-[#258A35] hover:bg-[#14532D] text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <Plus className="w-4 h-4" />
                {editingId ? "Update Story" : "Save Story"}
              </button>
              <button
                type="button"
                onClick={() => setShowPreview((p) => !p)}
                className="px-4 py-2.5 rounded-xs border border-border bg-background text-xs font-bold uppercase tracking-wider hover:border-brand transition-colors"
              >
                {showPreview ? "Hide Preview" : "Preview Before Publishing"}
              </button>
            </div>

            {showPreview && (
              <div className="mt-4 p-5 rounded-xs bg-background border-2 border-[#258A35]/40 space-y-3">
                <div className="text-[10px] font-black uppercase tracking-widest text-brand">
                  Live Editorial Preview • {getCategoryName(categorySlug)}
                  {regionState ? ` • ${regionState}` : ""}
                </div>
                <h3 className="font-serif text-2xl font-bold text-foreground">
                  {title || "Headline preview..."}
                </h3>
                {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
                {imageUrl && (
                  <figure>
                    <img
                      src={imageUrl}
                      alt={title || "Preview"}
                      className="w-full max-h-72 object-cover rounded-xs border border-border"
                    />
                    {imageCredit && (
                      <figcaption className="text-[11px] text-muted mt-1">
                        Credit: {imageCredit}
                      </figcaption>
                    )}
                  </figure>
                )}
                <p className="text-sm font-semibold text-foreground/90 border-l-4 border-[#258A35] pl-3">
                  {summary || "Summary preview..."}
                </p>
                <div className="text-sm text-foreground/85 whitespace-pre-line leading-relaxed">
                  {content || "Full article body preview..."}
                </div>
              </div>
            )}
          </form>

          {/* Article Management Table */}
          <div className="bg-surface border border-border rounded-xs p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
                Newsroom Inventory ({articles.length})
              </h2>
              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    refreshArticles(e.target.value, sourceFilter);
                  }}
                  className="px-2.5 py-1.5 rounded-xs bg-background border border-border text-xs"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="pending">Pending</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
                <select
                  value={sourceFilter}
                  onChange={(e) => {
                    setSourceFilter(e.target.value);
                    refreshArticles(statusFilter, e.target.value);
                  }}
                  className="px-2.5 py-1.5 rounded-xs bg-background border border-border text-xs"
                >
                  <option value="all">All Sources</option>
                  <option value="original">Original Reporting</option>
                  <option value="imported">Imported RSS/API</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted uppercase">
                    <th className="py-2 pr-3">Headline</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Source</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Views</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {articles.map((a) => (
                    <tr key={a.id} className="border-b border-border/60 hover:bg-background/50">
                      <td className="py-2.5 pr-3 max-w-md">
                        <div className="font-bold text-foreground line-clamp-1">{a.title}</div>
                        <div className="text-[11px] text-muted">{formatRelativeTime(a.published_at)}</div>
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-brand">
                        {getCategoryName(a.category_slug)}
                      </td>
                      <td className="py-2.5 pr-3 text-muted">{a.source_name}</td>
                      <td className="py-2.5 pr-3">
                        <span className="px-2 py-0.5 rounded-xs bg-background border border-border font-semibold uppercase text-[10px]">
                          {a.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">{a.views}</td>
                      <td className="py-2.5 text-right whitespace-nowrap space-x-1.5">
                        <Link
                          href={`/article/${a.slug}`}
                          target="_blank"
                          className="inline-flex p-1.5 rounded bg-background border border-border hover:border-brand"
                          title="View"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEditArticle(a)}
                          className="inline-flex p-1.5 rounded bg-background border border-border hover:border-brand"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {canPublish && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                quickToggleArticle(a.id, {
                                  status: a.status === "published" ? "archived" : "published",
                                })
                              }
                              className="px-2 py-1 rounded bg-background border border-border hover:border-brand font-semibold"
                            >
                              {a.status === "published" ? "Unpublish" : "Publish"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                quickToggleArticle(a.id, { is_featured: a.is_featured ? 0 : 1 })
                              }
                              className={`px-2 py-1 rounded border font-semibold ${
                                a.is_featured
                                  ? "bg-[#258A35] text-white border-[#258A35]"
                                  : "bg-background border-border"
                              }`}
                            >
                              {a.is_featured ? "Featured" : "Feature"}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteArticle(a.id)}
                              className="inline-flex p-1.5 rounded bg-background border border-border text-red-600 hover:border-red-500"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BREAKING BANNERS */}
      {tab === "banners" && canPublish && (
        <div className="space-y-6">
          <form onSubmit={handleAddBanner} className="bg-surface border border-border rounded-xs p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider">Add Breaking News Banner</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={bannerHeadline}
                onChange={(e) => setBannerHeadline(e.target.value)}
                placeholder="Breaking headline text..."
                className="px-3 py-2 rounded-xs bg-background border border-border text-sm"
              />
              <input
                type="text"
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                placeholder="Target path or URL (e.g. /category/andhra-pradesh)"
                className="px-3 py-2 rounded-xs bg-background border border-border text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-xs bg-[#b91c1c] text-white text-xs font-bold uppercase tracking-wider"
            >
              Publish Breaking Banner
            </button>
          </form>

          <div className="bg-surface border border-border rounded-xs p-5 space-y-2">
            <h3 className="text-sm font-black uppercase tracking-wider mb-3">Active & Past Banners</h3>
            {banners.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xs bg-background border border-border text-xs"
              >
                <div>
                  <span className="font-bold text-foreground">{b.headline}</span>
                  <div className="text-[11px] text-muted">{b.url || b.article_slug || "Ticker only"}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleBanner(b.id, !b.is_active)}
                    className={`px-2.5 py-1 rounded font-bold ${
                      b.is_active ? "bg-[#258A35] text-white" : "bg-surface border border-border"
                    }`}
                  >
                    {b.is_active ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBanner(b.id)}
                    className="p-1.5 text-red-600 hover:bg-red-500/10 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: RSS & SYNC MONITOR */}
      {tab === "rss" && canPublish && (
        <div className="space-y-6">
          <form onSubmit={handleAddRss} className="bg-surface border border-border rounded-xs p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider">Add Authorized RSS Feed</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={rssName}
                onChange={(e) => setRssName(e.target.value)}
                placeholder="Source Name"
                className="px-3 py-2 rounded-xs bg-background border border-border text-sm"
              />
              <input
                type="url"
                required
                value={rssUrl}
                onChange={(e) => setRssUrl(e.target.value)}
                placeholder="https://.../rss.xml"
                className="md:col-span-2 px-3 py-2 rounded-xs bg-background border border-border text-sm"
              />
              <select
                value={rssCategory}
                onChange={(e) => setRssCategory(e.target.value)}
                className="px-3 py-2 rounded-xs bg-background border border-border text-sm"
              >
                {NAV_CATEGORIES.filter((c) => c.slug !== "home" && c.slug !== "latest").map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-xs font-bold">
                Interval (min):
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={rssInterval}
                  onChange={(e) => setRssInterval(Number(e.target.value))}
                  className="ml-2 w-20 px-2 py-1 rounded-xs bg-background border border-border text-xs"
                />
              </label>
              <button
                type="submit"
                className="px-5 py-2 rounded-xs bg-[#258A35] text-white text-xs font-bold uppercase tracking-wider"
              >
                Add Feed
              </button>
            </div>
          </form>

          <div className="bg-surface border border-border rounded-xs p-5">
            <h2 className="text-sm font-black uppercase tracking-wider mb-3">
              Configured Feeds ({sources.length})
            </h2>
            <div className="space-y-2">
              {sources.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xs bg-background border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-foreground">{s.name}</div>
                    <div className="text-[11px] text-muted truncate">{s.url}</div>
                    <div className="text-[11px] text-muted mt-0.5">
                      Category: <strong className="text-brand">{s.category_slug}</strong> • Imported:{" "}
                      <strong>{s.articles_imported}</strong> • Status:{" "}
                      <strong className={s.last_status === "error" ? "text-red-500" : "text-brand"}>
                        {s.last_status}
                      </strong>{" "}
                      {s.last_synced_at && `• ${formatRelativeTime(s.last_synced_at)}`}
                    </div>
                    {s.last_error && <div className="text-[11px] text-red-500 mt-1">{s.last_error}</div>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSyncAll(s.id)}
                      className="px-2.5 py-1 rounded bg-surface border border-border hover:border-brand font-semibold"
                    >
                      Sync Now
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSource(s.id, !s.is_active)}
                      className={`px-2.5 py-1 rounded font-bold ${
                        s.is_active ? "bg-[#258A35] text-white" : "bg-surface border border-border"
                      }`}
                    >
                      {s.is_active ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xs p-5">
            <h2 className="text-sm font-black uppercase tracking-wider mb-3">Recent Sync Logs</h2>
            <div className="space-y-1.5 text-xs">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-border/60"
                >
                  <div>
                    <span className="font-bold">{log.source_name}</span>:{" "}
                    <span className={log.status === "error" ? "text-red-500" : "text-muted"}>
                      {log.message}
                    </span>
                  </div>
                  <span className="text-[11px] text-muted">{formatRelativeTime(log.created_at)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CATEGORIES */}
      {tab === "categories" && canPublish && (
        <div className="space-y-6">
          <form onSubmit={handleAddCategory} className="bg-surface border border-border rounded-xs p-5 space-y-3">
            <h2 className="text-sm font-black uppercase tracking-wider">Create Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Category Name"
                className="px-3 py-2 rounded-xs bg-background border border-border text-sm"
              />
              <input
                type="text"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Description"
                className="px-3 py-2 rounded-xs bg-background border border-border text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-xs bg-[#258A35] text-white text-xs font-bold uppercase tracking-wider"
            >
              Add Category
            </button>
          </form>

          <div className="bg-surface border border-border rounded-xs p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map((c) => (
              <div key={c.id} className="p-3 rounded-xs bg-background border border-border text-xs">
                <div className="font-bold text-foreground">{c.name}</div>
                <div className="text-[11px] text-brand font-mono">/{c.slug}</div>
                <div className="text-[11px] text-muted mt-1 line-clamp-2">{c.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: USERS & ROLES */}
      {tab === "users" && isAdmin && (
        <div className="bg-surface border border-border rounded-xs p-5">
          <h2 className="text-sm font-black uppercase tracking-wider mb-4">
            User & Permission Management ({users.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted uppercase">
                  <th className="py-2">Name</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border/60">
                    <td className="py-2.5 font-bold">{u.name}</td>
                    <td className="py-2.5 text-muted">{u.email}</td>
                    <td className="py-2.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateUserRole(u.id, e.target.value)}
                        className="px-2 py-1 rounded-xs bg-background border border-border text-xs font-semibold"
                      >
                        <option value="admin">Admin</option>
                        <option value="editor">Editor</option>
                        <option value="reporter">Reporter</option>
                        <option value="subscriber">Subscriber</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
