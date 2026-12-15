import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, ExternalLink, Clock, User } from "lucide-react";
import {
  getArticleBySlug,
  getRelatedArticles,
  getTrendingArticles,
} from "@/lib/articles";
import { BRAND, CATEGORY_FALLBACK_IMAGES } from "@/lib/constants";
import { formatFullDateTime, getCategoryName } from "@/lib/format";
import { ArticleActions } from "@/components/ArticleActions";
import { ArticleCard } from "@/components/ArticleCard";
import { ArticleHeroImage } from "@/components/ArticleHeroImage";

export const dynamic = "force-dynamic";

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
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const categoryName = getCategoryName(article.category_slug);
  const related = getRelatedArticles(article.category_slug, article.id, 4);
  const trending = getTrendingArticles(5);
  const featuredImage =
    article.image_url ||
    CATEGORY_FALLBACK_IMAGES[article.category_slug] ||
    CATEGORY_FALLBACK_IMAGES.latest;

  let relatedImages: string[] = [];
  try {
    relatedImages = JSON.parse(article.related_images || "[]");
  } catch {
    relatedImages = [];
  }

  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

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
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="truncate max-w-xs sm:max-w-md text-foreground/80">
          {article.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Article Column */}
        <article className="lg:col-span-8">
          <div className="flex items-center gap-2 mb-3">
            <Link
              href={`/category/${article.category_slug}`}
              className="px-2.5 py-0.5 rounded-xs bg-[#258A35] text-white text-[11px] font-bold uppercase tracking-wider"
            >
              {categoryName}
            </Link>
            {article.is_breaking === 1 && (
              <span className="px-2.5 py-0.5 rounded-xs bg-[#b91c1c] text-white text-[11px] font-bold uppercase tracking-wider">
                Breaking
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-foreground leading-[1.15] tracking-tight">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="mt-3 text-lg sm:text-xl text-muted leading-snug font-medium">
              {article.subtitle}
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
              <span>Updated: {formatFullDateTime(article.updated_at)}</span>
            )}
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
              Source: {article.source_name}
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

          {/* Article Body */}
          <div className="space-y-5 text-base sm:text-[18px] leading-[1.75] text-foreground/95 font-serif">
            {paragraphs.map((para, index) => (
              <p key={index}>{para}</p>
            ))}
          </div>

          {/* Related Images */}
          {relatedImages.length > 0 && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedImages.map((img, i) => (
                <div key={i} className="aspect-16/9 overflow-hidden rounded-xs border border-border">
                  <img src={img} alt={`${article.title} ${i + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}

          {/* Source Attribution Box */}
          <div className="mt-8 p-4 rounded-xs bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-muted">
              <span className="font-bold text-foreground uppercase tracking-wider">
                Source Attribution:
              </span>{" "}
              {article.source_name}
            </div>
            {article.source_url && (
              <a
                href={article.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xs bg-[#258A35] text-white text-xs font-bold hover:bg-[#14532D] transition-colors shrink-0"
              >
                <span>Read Original Report on {article.source_name}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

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
