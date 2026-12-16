import React from "react";
import Link from "next/link";
import { Radio, TrendingUp, Award, Clock, Camera, PlayCircle } from "lucide-react";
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
  type ArticleRecord,
} from "@/lib/articles";
import { AP_REGIONAL_HUBS, TELANGANA_REGIONAL_HUBS } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/format";
import { SectionHeader } from "@/components/SectionHeader";
import { ArticleCard } from "@/components/ArticleCard";
import { LatestNewsFeed } from "@/components/LatestNewsFeed";

export const dynamic = "force-dynamic";

function takeUnique(pool: ArticleRecord[], count: number, usedIds: Set<number>): ArticleRecord[] {
  const result: ArticleRecord[] = [];
  for (const item of pool) {
    if (!usedIds.has(item.id)) {
      usedIds.add(item.id);
      result.push(item);
      if (result.length >= count) break;
    }
  }
  return result;
}

export default async function HomePage() {
  await ensureInitialNewsSync();

  const usedIds = new Set<number>();
  const breaking = getBreakingHeadlines(5);
  const topHeadlines = takeUnique(getTopHeadlines(8), 5, usedIds);
  const leadStory = topHeadlines[0];
  const supportingStories = topHeadlines.slice(1, 5);

  const latestFeed = takeUnique(getLatestArticles(20, 0), 6, usedIds);
  const apNews = takeUnique(getArticlesByCategory("andhra-pradesh", 12), 5, usedIds);
  const telanganaNews = takeUnique(getArticlesByCategory("telangana", 12), 5, usedIds);
  const indiaNews = takeUnique(getArticlesByCategory("india", 12), 3, usedIds);
  const politicsNews = takeUnique(getArticlesByCategory("politics", 10), 3, usedIds);
  const worldNews = takeUnique(getArticlesByCategory("world", 10), 4, usedIds);
  const businessNews = takeUnique(getArticlesByCategory("business", 10), 3, usedIds);
  const techNews = takeUnique(getArticlesByCategory("technology", 10), 3, usedIds);
  const sportsCricketNews = takeUnique(getArticlesByCategories(["cricket", "sports"], 12), 4, usedIds);
  const entertainmentNews = takeUnique(getArticlesByCategories(["tollywood", "entertainment"], 12), 6, usedIds);
  const scienceEnvNews = takeUnique(getArticlesByCategories(["science", "environment"], 12), 4, usedIds);
  const educationNews = takeUnique(getArticlesByCategory("education", 10), 4, usedIds);
  const healthLifestyleNews = takeUnique(getArticlesByCategories(["health", "lifestyle"], 10), 4, usedIds);
  const indepthExplainers = takeUnique(getArticlesByCategories(["in-depth", "explainers", "opinion"], 12), 4, usedIds);

  const trendingNews = getTrendingArticles(6);
  const editorsPicks = getEditorsPicks(4);
  const syncStatus = getLastSyncStatus();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-12">
      {/* Section 1: Breaking News & Live Coverage Strip */}
      <section aria-label="Breaking News" className="bg-surface border border-border rounded-xs p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-[#b91c1c] text-white text-xs font-black uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5" />
              Breaking News Desk
            </span>
            <Link
              href="/live"
              className="text-xs font-bold text-[#b91c1c] hover:underline"
            >
              Open Live Coverage →
            </Link>
            <span className="hidden sm:inline text-xs text-muted">
              • {syncStatus.activeSources} verified sources
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Clock className="w-3.5 h-3.5 text-brand" />
            <span>
              Last updated:{" "}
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
                href={item.href.replace(/^\/article\//, "/news/")}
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
            No active breaking alerts at this moment. Visit <Link href="/live" className="text-brand font-semibold hover:underline">Live Coverage</Link> for chronological updates.
          </p>
        )}
      </section>

      {/* Section 2: Top Stories (1 Main Featured + 4 Supporting) */}
      <section aria-label="Top Stories">
        <SectionHeader
          title="Top Stories"
          href="/latest-news"
          subtitle="Lead reporting selected by the Tollyleaf editorial desk"
        />
        {leadStory ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <ArticleCard article={leadStory} variant="hero" />
            </div>
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {supportingStories.map((story) => (
                <ArticleCard key={story.id} article={story} variant="compact" />
              ))}
            </div>
          </div>
        ) : (
          <div className="p-8 border border-border rounded-xs bg-surface text-center text-sm text-muted">
            Newsroom database is ready. Click Refresh in the ticker bar to synchronize live feeds.
          </div>
        )}
      </section>

      {/* Section 3: Latest News Feed */}
      <section aria-label="Latest News">
        <SectionHeader
          title="Latest News"
          href="/latest-news"
          subtitle="Chronological stream of newly published & verified dispatches"
        />
        <LatestNewsFeed initialArticles={latestFeed} categorySlug="latest" pageSize={6} />
      </section>

      {/* Sections 4 & 5: Andhra Pradesh & Telangana Regional Priority */}
      <section aria-label="Andhra Pradesh and Telangana News" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <SectionHeader
            title="Andhra Pradesh"
            href="/andhra-pradesh"
            subtitle="Amaravati, Visakhapatnam, governance, districts & infrastructure"
          />
          <div className="flex flex-wrap gap-1.5 mb-4">
            {AP_REGIONAL_HUBS.map((city) => (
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
            {TELANGANA_REGIONAL_HUBS.map((city) => (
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

      {/* Sections 6 & 7: India & Politics */}
      <section aria-label="India and Politics" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <SectionHeader
            title="India"
            href="/india"
            subtitle="National governance, Supreme Court, economy & public affairs"
          />
          <div className="space-y-3">
            {indiaNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </div>
        <div>
          <SectionHeader
            title="Politics"
            href="/politics"
            subtitle="Parliament, elections, cabinet decisions & policy analysis"
            accentColor="#14532D"
          />
          <div className="space-y-3">
            {politicsNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: World News */}
      <section aria-label="World News">
        <SectionHeader
          title="World News"
          href="/world"
          subtitle="International affairs, diplomacy, and major global developments"
          accentColor="#14532D"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {worldNews.map((a) => (
            <ArticleCard key={a.id} article={a} variant="standard" />
          ))}
        </div>
      </section>

      {/* Sections 9 & 10: Business & Economy + Technology & Innovation */}
      <section aria-label="Business and Technology" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <SectionHeader
            title="Business & Economy"
            href="/business"
            subtitle="Markets, RBI, startups, corporate & macroeconomics"
          />
          <div className="space-y-3">
            {businessNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </div>
        <div>
          <SectionHeader
            title="Technology & Innovation"
            href="/technology"
            subtitle="Artificial Intelligence, software, cybersecurity & launches"
          />
          <div className="space-y-3">
            {techNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </div>
      </section>

      {/* Section 11: Sports & Cricket */}
      <section aria-label="Sports and Cricket">
        <SectionHeader
          title="Sports & Cricket"
          href="/sports"
          subtitle="Indian cricket, IPL, badminton, tennis & global tournaments"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {sportsCricketNews.map((a) => (
            <ArticleCard key={a.id} article={a} variant="standard" />
          ))}
        </div>
      </section>

      {/* Section 12: Entertainment & Tollywood */}
      <section aria-label="Entertainment and Tollywood" className="bg-surface border border-border rounded-xs p-5 sm:p-6">
        <SectionHeader
          title="Entertainment & Tollywood"
          href="/entertainment"
          subtitle="Telugu cinema, movie releases, reviews, and industry dispatches"
          accentColor="#62B82F"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {entertainmentNews.map((a) => (
            <ArticleCard key={a.id} article={a} variant="standard" />
          ))}
        </div>
      </section>

      {/* Section 13: Science & Environment */}
      {scienceEnvNews.length > 0 && (
        <section aria-label="Science and Environment">
          <SectionHeader
            title="Science & Environment"
            href="/science"
            subtitle="ISRO, space missions, climate, wildlife & medical research"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {scienceEnvNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="standard" />
            ))}
          </div>
        </section>
      )}

      {/* Section 14: Education + Health & Lifestyle */}
      <section aria-label="Education and Health" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <SectionHeader
            title="Education & Careers"
            href="/education"
            subtitle="APPSC, TSPSC, UPSC, exam results & university announcements"
          />
          <div className="space-y-3">
            {educationNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </div>
        <div>
          <SectionHeader
            title="Health & Lifestyle"
            href="/health"
            subtitle="Public health, wellness, culture & modern living"
          />
          <div className="space-y-3">
            {healthLifestyleNews.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </div>
      </section>

      {/* Section 15: In-Depth, Explainers & Visual Journalism (Dark Cinematic Teal Feature Band) */}
      <section
        aria-label="In-Depth and Visual Journalism"
        className="bg-[#0B1F24] text-white rounded-xs p-5 sm:p-6 space-y-6 border-t-4 border-[#62B82F]"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-3">
          <div>
            <h2 className="font-serif text-[22px] sm:text-[26px] font-bold tracking-tight text-white">
              In-Depth, Explainers & Visual Journalism
            </h2>
            <p className="text-xs text-white/75 mt-0.5">
              Special reports, verified explainers, photo stories, and video dispatches
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold">
            <Link href="/photo-stories" className="inline-flex items-center gap-1 text-[#62B82F] hover:underline">
              <Camera className="w-3.5 h-3.5" />
              Photo Gallery
            </Link>
            <Link href="/videos" className="inline-flex items-center gap-1 text-[#62B82F] hover:underline">
              <PlayCircle className="w-3.5 h-3.5" />
              Video News
            </Link>
          </div>
        </div>
        {indepthExplainers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-foreground">
            {indepthExplainers.map((a) => (
              <ArticleCard key={a.id} article={a} variant="standard" />
            ))}
          </div>
        )}
      </section>

      {/* Section 16: Trending, Most Read & Editor's Picks */}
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
