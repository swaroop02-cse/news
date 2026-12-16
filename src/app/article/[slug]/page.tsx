import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ChevronRight,
  Clock,
  User,
  BookOpen,
  CheckCircle2,
  MapPin,
  FileText,
  Quote,
  History,
} from "lucide-react";
import {
  getAdjacentArticles,
  getArticleBySlug,
  getRelatedArticles,
  getTrendingArticles,
} from "@/lib/articles";
import { BRAND, CATEGORY_FALLBACK_IMAGES } from "@/lib/constants";
import { formatFullDateTime, getCategoryName } from "@/lib/format";
import { extractFullArticleFromUrl } from "@/lib/article-extractor";
import { buildStructuredTollyleafArticle } from "@/lib/article-pipeline";
import { ensureInitialNewsSync } from "@/lib/news-sync";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { Lock } from "lucide-react";
import { ArticleActions } from "@/components/ArticleActions";
import { ArticleCard } from "@/components/ArticleCard";
import { ArticleHeroImage } from "@/components/ArticleHeroImage";

export const dynamic = "force-dynamic";

function safeJsonParse<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "Article Not Found" };
  }
  const canonical = `${BRAND.siteUrl}/article/${article.slug}`;
  const image =
    article.image_url ||
    CATEGORY_FALLBACK_IMAGES[article.category_slug] ||
    CATEGORY_FALLBACK_IMAGES.latest;

  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical },
    openGraph: {
      title: article.title,
      description: article.summary,
      type: "article",
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
      url: canonical,
      images: [{ url: image, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.summary,
      images: [image],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let article = getArticleBySlug(slug);
  if (!article) {
    await ensureInitialNewsSync();
    article = getArticleBySlug(slug);
  }
  if (!article) {
    notFound();
  }

  const currentUser = await getCurrentUser();
  const isAuthenticated = Boolean(currentUser);

  const categoryName = getCategoryName(article.category_slug);
  const related = getRelatedArticles(article.category_slug, article.id, 4);
  const adjacent = getAdjacentArticles(article.id, article.category_slug);
  const trending = getTrendingArticles(5);
  const featuredImage =
    article.image_url ||
    CATEGORY_FALLBACK_IMAGES[article.category_slug] ||
    CATEGORY_FALLBACK_IMAGES.latest;

  const relatedImages = safeJsonParse<string[]>(article.related_images, []);

  let blocks = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(
      (p) =>
        Boolean(p) &&
        !/Use the verified source link below/i.test(p) &&
        !/automated newsroom syndication desk/i.test(p)
    );

  // If article hasn't been structured with subheadings yet, enrich & structure on-demand
  const hasSubheadings = blocks.some((b) => b.startsWith("## "));
  let keyFacts = safeJsonParse<string[]>(article.key_facts, []);
  let timeline = safeJsonParse<Array<{ time: string; event: string }>>(article.timeline, []);
  let officialStatements = safeJsonParse<Array<{ speaker: string; statement: string }>>(
    article.official_statements,
    []
  );
  let sourceReferences = safeJsonParse<Array<{ name: string; url: string; published_at: string }>>(
    article.source_references,
    []
  );
  const correctionHistory = safeJsonParse<Array<{ date: string; note: string }>>(
    article.correction_history,
    []
  );
  const updateHistory = safeJsonParse<Array<{ date: string; note: string }>>(
    article.update_history,
    []
  );

  let subtitle = article.subtitle;
  let stateName = article.state || "";
  let districtName = article.district || "";
  let verificationStatus = article.verification_status || "verified";

  if (!hasSubheadings || blocks.length <= 2) {
    let extractedParas = blocks;
    if (
      blocks.length <= 2 &&
      article.source_url &&
      !article.source_url.includes("news.google.com/rss/articles/")
    ) {
      const extracted = await extractFullArticleFromUrl(article.source_url);
      if (extracted.paragraphs.length > extractedParas.length) {
        extractedParas = extracted.paragraphs;
      }
    }

    const structured = buildStructuredTollyleafArticle({
      title: article.title,
      summary: article.summary,
      extractedParagraphs: extractedParas,
      categorySlug: article.category_slug,
      sourceName: article.source_name,
      sourceUrl: article.source_url,
      publishedAt: article.published_at,
    });

    blocks = structured.content.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    if (!subtitle) subtitle = structured.subtitle;
    if (keyFacts.length === 0) keyFacts = structured.keyFacts;
    if (timeline.length === 0) timeline = structured.timeline;
    if (officialStatements.length === 0) officialStatements = structured.officialStatements;
    if (sourceReferences.length === 0) sourceReferences = structured.sourceReferences;
    if (!stateName) stateName = structured.state;
    if (!districtName) districtName = structured.district;
    verificationStatus = structured.verificationStatus;

    const db = getDb();
    db.prepare(
      `UPDATE articles
       SET subtitle = ?, content = ?, key_facts = ?, background = ?, timeline = ?,
           official_statements = ?, source_references = ?, country = ?, state = ?,
           district = ?, verification_status = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      subtitle,
      structured.content,
      JSON.stringify(keyFacts),
      structured.background,
      JSON.stringify(timeline),
      JSON.stringify(officialStatements),
      JSON.stringify(sourceReferences),
      structured.country,
      stateName,
      districtName,
      verificationStatus,
      new Date().toISOString(),
      article.id
    );
  }

  if (sourceReferences.length === 0) {
    sourceReferences = [
      {
        name: article.source_name || "TOLLYLEAF News Desk",
        url: article.source_url || "",
        published_at: article.published_at,
      },
    ];
  }

  const wordCount = blocks.join(" ").split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const geoBadge = [districtName, stateName].filter(Boolean).join(", ");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary,
    image: [featuredImage],
    datePublished: article.published_at,
    dateModified: article.updated_at,
    author: {
      "@type": "Person",
      name: article.author_name,
    },
    publisher: {
      "@type": "Organization",
      name: BRAND.name,
      logo: {
        "@type": "ImageObject",
        url: `${BRAND.siteUrl}${BRAND.logoPath}`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${BRAND.siteUrl}/article/${article.slug}`,
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted mb-5">
        <Link href="/" className="hover:text-brand font-medium">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/category/${article.category_slug}`}
          className="hover:text-brand font-semibold text-brand"
        >
          {categoryName}
        </Link>
        {geoBadge && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-medium text-foreground/80">{geoBadge}</span>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="truncate max-w-xs sm:max-w-md text-foreground/80">
          {article.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Full-Length Article Column */}
        <article className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Link
              href={`/category/${article.category_slug}`}
              className="px-2.5 py-0.5 rounded-xs bg-[#258A35] text-white text-[11px] font-bold uppercase tracking-wider"
            >
              {categoryName}
            </Link>
            {geoBadge && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xs bg-surface border border-border text-[11px] font-semibold text-foreground">
                <MapPin className="w-3 h-3 text-brand" />
                {geoBadge}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xs bg-[#14532D]/10 text-[#14532D] dark:text-[#62B82F] text-[11px] font-bold uppercase tracking-wider">
              <CheckCircle2 className="w-3 h-3" />
              {verificationStatus === "developing" ? "Developing Story" : "Verified Report"}
            </span>
            {article.is_breaking === 1 && (
              <span className="px-2.5 py-0.5 rounded-xs bg-[#b91c1c] text-white text-[11px] font-bold uppercase tracking-wider">
                Breaking
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-foreground leading-[1.15] tracking-tight">
            {article.title}
          </h1>

          {subtitle && (
            <p className="mt-3 text-base sm:text-lg text-muted leading-snug font-medium">
              {subtitle}
            </p>
          )}

          {/* Author & Timestamps */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <User className="w-3.5 h-3.5 text-brand" />
              {article.author_name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-brand" />
              Published: {formatFullDateTime(article.published_at)}
            </span>
            {article.updated_at !== article.published_at && (
              <span>Last Updated: {formatFullDateTime(article.updated_at)}</span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-brand" />
              {readMinutes} min read
            </span>
          </div>

          <ArticleActions
            articleId={article.id}
            title={article.title}
            slug={article.slug}
          />

          {/* Featured Media */}
          <figure className="mb-6">
            <div className="aspect-16/9 w-full overflow-hidden rounded-xs bg-surface border border-border">
              <ArticleHeroImage
                src={featuredImage}
                fallback={`/api/placeholder/${article.category_slug}?v=${article.id}&t=${encodeURIComponent(article.title.slice(0, 65))}`}
                alt={article.title}
              />
            </div>
            <figcaption className="mt-2 text-xs text-muted">
              {article.title} • Credit: {article.image_credit || article.source_name}
            </figcaption>
          </figure>

          {/* Video Embed if available */}
          {article.video_url && (
            <div className="mb-6 aspect-16/9 w-full overflow-hidden rounded-xs border border-border bg-black">
              <iframe
                src={article.video_url}
                title={article.title}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          )}

          {/* Story Brief / Introduction */}
          {article.summary && (
            <div className="mb-6 p-4 rounded-xs bg-surface border-l-4 border-[#258A35]">
              <div className="text-[11px] font-black uppercase tracking-wider text-brand mb-1">
                Story Brief
              </div>
              <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
                {article.summary}
              </p>
            </div>
          )}

          {/* Important Facts Box (Authenticated Customers Only) */}
          {isAuthenticated && keyFacts.length > 0 && (
            <div className="mb-7 p-4 sm:p-5 rounded-xs bg-surface border border-border">
              <h2 className="text-xs font-black uppercase tracking-wider text-foreground mb-2.5 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-brand" />
                Key Facts at a Glance
              </h2>
              <ul className="space-y-1.5 text-xs sm:text-sm text-foreground/90 list-disc pl-5">
                {keyFacts.map((fact, idx) => (
                  <li key={idx}>{fact}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Full Detailed Article Body (Server-side gated for guests -> preview only) */}
          <div className="space-y-5 text-[17px] sm:text-[18px] leading-[1.78] text-foreground/95 font-sans">
            {(isAuthenticated ? blocks : blocks.slice(0, 2)).map((block, index) => {
              if (block.startsWith("## ")) {
                const subheadingCount = blocks
                  .slice(0, index + 1)
                  .filter((b) => b.startsWith("## ")).length;
                const supportingImg =
                  isAuthenticated && subheadingCount === 2 && relatedImages.length > 0
                    ? relatedImages[0]
                    : null;
                return (
                  <React.Fragment key={index}>
                    <h2 className="font-serif text-[22px] sm:text-[26px] font-bold text-foreground pt-5 border-t border-border/70 tracking-tight">
                      {block.replace(/^##\s+/, "")}
                    </h2>
                    {supportingImg && (
                      <figure className="my-4">
                        <div className="aspect-16/9 overflow-hidden rounded-xs border border-border bg-surface">
                          <img
                            src={supportingImg}
                            alt={`${article.title} supporting visual`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-[center_20%]"
                          />
                        </div>
                        <figcaption className="mt-1.5 text-xs text-muted">
                          Supporting visual • Credit: {article.image_credit || article.source_name}
                        </figcaption>
                      </figure>
                    )}
                  </React.Fragment>
                );
              }
              return <p key={index}>{block}</p>;
            })}
          </div>

          {!isAuthenticated && (
            <section
              aria-label="Member Access Required"
              className="mt-8 p-6 sm:p-8 rounded-xs bg-[#0B1F24] text-white border-t-4 border-[#62B82F] space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-white/10 text-[#62B82F] text-[11px] font-black uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5" />
                Free Reader Account
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-white">
                Continue Reading on TOLLYLEAF
              </h2>
              <p className="text-sm text-white/85 leading-relaxed max-w-2xl">
                Enjoying this story? Sign in to Tollyleaf to read the complete article and access detailed reporting, exclusive insights, and the latest developments.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/login?next=${encodeURIComponent(`/news/${article.slug}`)}`}
                  className="px-5 py-2.5 rounded-xs bg-[#258A35] hover:bg-[#62B82F] hover:text-[#111111] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href={`/login?mode=register&next=${encodeURIComponent(`/news/${article.slug}`)}`}
                  className="px-5 py-2.5 rounded-xs bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Create Free Account
                </Link>
              </div>
            </section>
          )}

          {/* Official Statements (Authenticated Only) */}
          {isAuthenticated && officialStatements.length > 0 && (
            <section className="mt-8 p-5 rounded-xs bg-surface border border-border space-y-3">
              <h2 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <Quote className="w-4 h-4 text-brand" />
                Key Statements & Quotes
              </h2>
              {officialStatements.map((st, idx) => (
                <blockquote
                  key={idx}
                  className="pl-3 border-l-2 border-brand text-sm italic text-foreground/90"
                >
                  &ldquo;{st.statement}&rdquo;
                  <footer className="mt-1 text-xs not-italic font-semibold text-muted">
                    — {st.speaker}
                  </footer>
                </blockquote>
              ))}
            </section>
          )}

          {/* Timeline of Developments (Authenticated Only) */}
          {isAuthenticated && timeline.length > 0 && (
            <section className="mt-8 p-5 rounded-xs bg-surface border border-border">
              <h2 className="text-xs font-black uppercase tracking-wider text-foreground mb-3 flex items-center gap-1.5">
                <History className="w-4 h-4 text-brand" />
                Timeline of Developments
              </h2>
              <ol className="space-y-2.5 border-l-2 border-[#258A35]/40 pl-4">
                {timeline.map((t, idx) => (
                  <li key={idx} className="text-xs sm:text-sm">
                    <div className="font-bold text-brand">{t.time}</div>
                    <div className="text-foreground/90">{t.event}</div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Developing Story Updates & Corrections (Authenticated Only) */}
          {isAuthenticated && (updateHistory.length > 0 || correctionHistory.length > 0) && (
            <section className="mt-6 p-4 rounded-xs bg-surface border border-border space-y-2 text-xs">
              <h2 className="font-black uppercase tracking-wider text-foreground">
                Updates & Revision Log
              </h2>
              {updateHistory.map((u, i) => (
                <div key={`u-${i}`} className="text-muted">
                  <strong className="text-foreground">{formatFullDateTime(u.date)}:</strong> {u.note}
                </div>
              ))}
              {correctionHistory.map((c, i) => (
                <div key={`c-${i}`} className="text-muted">
                  <strong className="text-foreground">Correction ({formatFullDateTime(c.date)}):</strong>{" "}
                  {c.note}
                </div>
              ))}
            </section>
          )}

          {/* Related Images (Authenticated Only) */}
          {isAuthenticated && relatedImages.length > 0 && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedImages.map((img, i) => (
                <div key={i} className="aspect-16/9 overflow-hidden rounded-xs border border-border">
                  <img src={img} alt={`${article.title} ${i + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}

          {/* Separated Sources & References Section (Authenticated Only) */}
          {isAuthenticated && (
          <section className="mt-8 p-5 rounded-xs bg-surface border border-border space-y-2">
            <h2 className="text-xs font-black uppercase tracking-wider text-foreground">
              Sources & References
            </h2>
            <p className="text-xs text-muted">
              This report is published for direct reading on TOLLYLEAF ({categoryName} Desk).
            </p>
            <ul className="space-y-1.5 text-xs text-foreground/85 pt-1">
              {sourceReferences.map((ref, idx) => (
                <li key={idx} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    • <strong>{ref.name}</strong> ({formatFullDateTime(ref.published_at)})
                  </span>
                  {ref.url && (
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-muted hover:text-brand underline"
                    >
                      Reference Link
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
          )}

          {/* Previous / Next Story Navigation */}
          {(adjacent.previous || adjacent.next) && (
            <nav
              aria-label="Previous and Next Articles"
              className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-border"
            >
              {adjacent.previous ? (
                <Link
                  href={`/news/${adjacent.previous.slug}`}
                  className="p-3.5 rounded-xs bg-surface border border-border hover:border-brand transition-colors"
                >
                  <div className="text-[10px] font-black uppercase tracking-wider text-muted">
                    ← Previous in {categoryName}
                  </div>
                  <div className="mt-1 font-serif text-sm font-semibold text-foreground line-clamp-2">
                    {adjacent.previous.title}
                  </div>
                </Link>
              ) : (
                <div />
              )}
              {adjacent.next && (
                <Link
                  href={`/news/${adjacent.next.slug}`}
                  className="p-3.5 rounded-xs bg-surface border border-border hover:border-brand transition-colors text-right"
                >
                  <div className="text-[10px] font-black uppercase tracking-wider text-muted">
                    Next in {categoryName} →
                  </div>
                  <div className="mt-1 font-serif text-sm font-semibold text-foreground line-clamp-2">
                    {adjacent.next.title}
                  </div>
                </Link>
              )}
            </nav>
          )}

          {/* Related Stories */}
          {related.length > 0 && (
            <section className="mt-12 pt-8 border-t border-border">
              <h2 className="text-lg font-black uppercase tracking-wider text-foreground mb-4">
                Related Stories in {categoryName}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {related.map((item) => (
                  <ArticleCard key={item.id} article={item} variant="standard" />
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-surface border border-border rounded-xs p-5">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground pb-2.5 border-b border-border mb-2">
              Most Read on Tollyleaf
            </h2>
            <div>
              {trending.map((item, idx) => (
                <ArticleCard key={item.id} article={item} variant="list" rank={idx + 1} />
              ))}
            </div>
          </div>

          <div className="bg-[#14532D] text-white rounded-xs p-5">
            <h3 className="text-sm font-black uppercase tracking-wider text-[#62B82F]">
              Tollyleaf Daily Briefing
            </h3>
            <p className="mt-2 text-xs text-white/80 leading-relaxed">
              Get verified headlines from Andhra Pradesh, Telangana, India, and Tollywood straight to your inbox.
            </p>
            <Link
              href="/subscribe"
              className="mt-4 inline-block px-4 py-2 rounded-xs bg-[#62B82F] text-[#111111] text-xs font-bold hover:bg-white transition-colors"
            >
              Subscribe Free →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
