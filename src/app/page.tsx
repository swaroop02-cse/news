import React from "react";
import Link from "next/link";
import { Radio, TrendingUp, Award, Clock } from "lucide-react";
import { ensureInitialNewsSync } from "@/lib/news-sync";
import {
  getArticlesByCategories,
  getArticlesByCategory,
  getBreakingHeadlines,
  getEditorsPicks,
  getLastSyncStatus,
  getLatestArticles,
  getTopHeadlines,
  getTrendingArticles,
} from "@/lib/articles";
import { formatRelativeTime } from "@/lib/format";
import { SectionHeader } from "@/components/SectionHeader";
import { ArticleCard } from "@/components/ArticleCard";
import { LatestNewsFeed } from "@/components/LatestNewsFeed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureInitialNewsSync();

  const breaking = getBreakingHeadlines(5);
  const topHeadlines = getTopHeadlines(5);
  const leadStory = topHeadlines[0];
  const supportingStories = topHeadlines.slice(1, 5);
  const topIds = topHeadlines.map((a) => a.id);

  const latestFeed = getLatestArticles(8, 0, topIds);
  const apNews = getArticlesByCategory("andhra-pradesh", 5);
  const telanganaNews = getArticlesByCategory("telangana", 5);
  const nationalNews = getArticlesByCategories(["india", "politics"], 6);
  const worldNews = getArticlesByCategory("world", 4);
  const tollywoodNews = getArticlesByCategories(["tollywood", "entertainment"], 6);
  const bizTechNews = getArticlesByCategories(["business", "technology"], 6);
  const sportsNews = getArticlesByCategory("sports", 4);
  const educationNews = getArticlesByCategory("education", 4);
  const trendingNews = getTrendingArticles(6);
  const editorsPicks = getEditorsPicks(4);
  const syncStatus = getLastSyncStatus();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-12">
      {/* Section 1: Breaking News Strip */}
      <section aria-label="Breaking News" className="bg-surface border border-border rounded-xs p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-[#b91c1c] text-white text-xs font-black uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5" />
              Breaking News Desk
            </span>
            <span className="text-xs text-muted">
              Verified live dispatches • {syncStatus.activeSources} active sources
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Clock className="w-3.5 h-3.5 text-brand" />
            <span>
              Last synchronized:{" "}
              <strong className="text-foreground">
                {syncStatus.lastSyncedAt ? formatRelativeTime(syncStatus.lastSyncedAt) : "Awaiting sync"}
              </strong>
            </span>
          </div>
        </div>

        {breaking.length > 0 ? (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {breaking.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group p-2.5 rounded-xs bg-background border border-border hover:border-brand transition-colors"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#b91c1c] mb-1">
                  {item.source_name} • {formatRelativeTime(item.published_at)}
                </div>
                <h3 className="text-xs font-bold text-foreground group-hover:text-brand line-clamp-2 leading-snug">
                  {item.headline}
                </h3>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-muted">
            No live breaking alerts at this moment. Click Refresh in the ticker bar to fetch the latest feeds.
          </p>
        )}
      </section>

      {/* Section 2: Top Headlines (1 Large Featured + 4 Supporting) */}
      <section aria-label="Top Headlines">
        <SectionHeader
          title="Top Headlines"
          href="/category/latest"
          subtitle="Lead stories selected by the Tollyleaf editorial desk"
        />
        {leadStory ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <ArticleCard article={leadStory} variant="hero" />
            </div>
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {supportingStories.map((story) => (
                <ArticleCard key={story.id} article={story} variant="compact" />
              ))}
            </div>
          </div>
        ) : (
          <div className="p-8 border border-border rounded-xs bg-surface text-center text-sm text-muted">
            Newsroom database is ready. Click Refresh in the breaking ticker or visit Admin CMS to sync feeds.
          </div>
        )}
      </section>

      {/* Section 3: Latest News Feed with Load More */}
      <section aria-label="Latest News">
        <SectionHeader
          title="Latest News"
          href="/category/latest"
          subtitle="Chronological stream of newly published & syndicated stories"
        />
        <LatestNewsFeed initialArticles={latestFeed} categorySlug="latest" pageSize={8} />
      </section>

      {/* Sections 4 & 5: Andhra Pradesh & Telangana News (Side-by-Side Regional Spotlight) */}
      <section aria-label="Telugu States News" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <SectionHeader
            title="Andhra Pradesh"
            href="/andhra-pradesh"
            subtitle="Amaravati, Visakhapatnam, governance, districts & infrastructure"
          />
          <div className="flex flex-wrap gap-1.5 mb-4">
            {["Amaravati", "Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore", "Kurnool", "Kadapa"].map((city) => (
              <Link
                key={city}
                href={`/search?q=${encodeURIComponent(city)}&category=andhra-pradesh`}
                className="px-2 py-0.5 rounded-xs bg-surface border border-border text-[11px] font-semibold text-foreground hover:border-brand hover:text-brand transition-colors"
              >
                {city}
              </Link>
            ))}
          </div>
          {apNews.length > 0 ? (
            <div className="space-y-4">
              <ArticleCard article={apNews[0]} variant="standard" />
              <div className="bg-surface/60 border border-border rounded-xs px-4">
                {apNews.slice(1).map((a) => (
                  <ArticleCard key={a.id} article={a} variant="compact" />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted">No Andhra Pradesh stories synced yet.</p>
          )}
        </div>

        <div>
          <SectionHeader
            title="Telangana"
            href="/telangana"
            subtitle="Hyderabad developments, state policy, economy & districts"
          />
          <div className="flex flex-wrap gap-1.5 mb-4">
            {["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam"].map((city) => (
              <Link
                key={city}
                href={`/search?q=${encodeURIComponent(city)}&category=telangana`}
                className="px-2 py-0.5 rounded-xs bg-surface border border-border text-[11px] font-semibold text-foreground hover:border-brand hover:text-brand transition-colors"
              >
                {city}
              </Link>
            ))}
          </div>
          {telanganaNews.length > 0 ? (
            <div className="space-y-4">
              <ArticleCard article={telanganaNews[0]} variant="standard" />
              <div className="bg-surface/60 border border-border rounded-xs px-4">
                {telanganaNews.slice(1).map((a) => (
                  <ArticleCard key={a.id} article={a} variant="compact" />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted">No Telangana stories synced yet.</p>
          )}
        </div>
      </section>

      {/* Section 6: National News */}
      <section aria-label="National News">
        <SectionHeader
          title="India & Politics"
          href="/category/india"
          subtitle="National governance, parliament, economy, and public affairs"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {nationalNews.map((a) => (
            <ArticleCard key={a.id} article={a} variant="standard" />
          ))}
        </div>
      </section>

      {/* Section 7: World News */}
      <section aria-label="World News">
        <SectionHeader
          title="World News"
          href="/category/world"
          subtitle="International affairs, diplomacy, and major global developments"
          accentColor="#14532D"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {worldNews.map((a) => (
            <ArticleCard key={a.id} article={a} variant="standard" />
          ))}
        </div>
      </section>

      {/* Section 8: Tollywood & Entertainment */}
      <section aria-label="Tollywood and Entertainment" className="bg-surface border border-border rounded-xs p-5 sm:p-6">
        <SectionHeader
          title="Tollywood & Entertainment"
          href="/category/tollywood"
          subtitle="Telugu cinema, movie releases, reviews, and industry dispatches"
          accentColor="#62B82F"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tollywoodNews.map((a) => (
            <ArticleCard key={a.id} article={a} variant="standard" />
          ))}
        </div>
      </section>

      {/* Section 9: Business & Technology */}
      <section aria-label="Business and Technology">
        <SectionHeader
          title="Business & Technology"
          href="/category/business"
          subtitle="Markets, startups, Artificial Intelligence, and digital innovation"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {bizTechNews.map((a) => (
            <ArticleCard key={a.id} article={a} variant="standard" />
          ))}
        </div>
      </section>

      {/* Sections 10 & 11: Sports + Education & Careers */}
      <section aria-label="Sports and Education" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <SectionHeader
            title="Sports"
            href="/category/sports"
            subtitle="Cricket, badminton, tennis, football & tournament updates"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sportsNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="standard" />
            ))}
          </div>
        </div>

        <div>
          <SectionHeader
            title="Education & Careers"
            href="/category/education"
            subtitle="APPSC, TSPSC, UPSC, exam results, scholarships & universities"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {educationNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="standard" />
            ))}
          </div>
        </div>
      </section>

      {/* Section 12: Trending, Most Read & Editor's Picks */}
      <section aria-label="Trending and Most Read" className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-border">
        <div className="lg:col-span-6 bg-surface border border-border rounded-xs p-5">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
            <TrendingUp className="w-5 h-5 text-brand" />
            <h2 className="text-base font-black uppercase tracking-wider text-foreground">
              Trending & Most Read
            </h2>
          </div>
          <div>
            {trendingNews.map((a, idx) => (
              <ArticleCard key={a.id} article={a} variant="list" rank={idx + 1} />
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-surface border border-border rounded-xs p-5">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
            <Award className="w-5 h-5 text-brand" />
            <h2 className="text-base font-black uppercase tracking-wider text-foreground">
              Editor&apos;s Picks
            </h2>
          </div>
          <div className="space-y-1">
            {editorsPicks.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
