"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Menu,
  X,
  Sun,
  Moon,
  User,
  ChevronDown,
  ShieldCheck,
  Bell,
} from "lucide-react";
import { BRAND, NAV_CATEGORIES } from "@/lib/constants";
import { useTheme } from "./ThemeProvider";
import type { SessionUser } from "@/lib/auth";

interface NavbarProps {
  user: SessionUser | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { dark, toggleDark } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [nowText, setNowText] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowText(
        now.toLocaleString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const isCategoryActive = (href: string, slug: string) => {
    if (slug === "home") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isStaff = user && (user.role === "admin" || user.role === "editor" || user.role === "reporter");

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border shadow-xs">
      {/* Top Editorial Utility Bar */}
      <div className="border-b border-border bg-surface/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Tollyleaf Logo & Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 -ml-2 rounded-md text-foreground hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-[#14532D]/30 bg-white shrink-0">
                <img
                  src={BRAND.logoPath}
                  alt="TOLLYLEAF Official Logo"
                  className="w-full h-full object-cover scale-105"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-foreground group-hover:text-brand transition-colors">
                  {BRAND.name}
                </span>
                <span className="text-[10px] font-bold tracking-[0.16em] text-brand-deep dark:text-brand-leaf uppercase mt-0.5">
                  {BRAND.tagline}
                </span>
              </div>
            </Link>

            {/* Date & Time */}
            <div className="hidden xl:flex items-center pl-4 ml-2 border-l border-border text-xs text-muted font-medium whitespace-nowrap">
              {nowText || "Live Edition"}
            </div>
          </div>

          {/* Right: Search, Dark Mode, Auth, Subscribe */}
          <div className="flex items-center gap-2 sm:gap-3">
            <form
              onSubmit={handleSearch}
              className="hidden md:flex items-center bg-background border border-border rounded-md px-2.5 py-1.5 w-56 lg:w-64 focus-within:border-brand transition-colors"
            >
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AP, Telangana, Tollywood..."
                className="ml-2 w-full bg-transparent text-xs text-foreground placeholder:text-muted focus:outline-none"
                aria-label="Search news"
              />
            </form>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-md text-foreground hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={toggleDark}
              className="p-2 rounded-md border border-border text-foreground hover:bg-surface transition-colors"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Light Mode" : "Dark Mode"}
            >
              {dark ? <Sun className="w-4 h-4 text-brand-leaf" /> : <Moon className="w-4 h-4" />}
            </button>

            {isStaff && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#14532D] text-white hover:bg-[#258A35] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                CMS
              </Link>
            )}

            {user ? (
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-xs font-semibold text-foreground hover:border-brand transition-colors"
              >
                <User className="w-3.5 h-3.5 text-brand" />
                <span className="hidden sm:inline max-w-24 truncate">{user.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-xs font-semibold text-foreground hover:border-brand transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}

            <Link
              href="/subscribe"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold bg-[#258A35] text-white hover:bg-[#14532D] transition-colors"
            >
              <Bell className="w-3.5 h-3.5" />
              Subscribe
            </Link>
          </div>
        </div>

        {/* Mobile Expandable Search */}
        {searchOpen && (
          <div className="md:hidden px-4 pb-3">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search headlines, AP, Telangana, Tollywood..."
                className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:border-brand"
                autoFocus
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-[#258A35] text-white rounded-md"
              >
                Go
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Main 16-Category Navigation Bar */}
      <nav
        aria-label="Primary News Categories"
        className="hidden lg:block bg-background border-b border-border/60"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <ul className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {NAV_CATEGORIES.map((cat) => {
              const active = isCategoryActive(cat.href, cat.slug);
              const hasDropdown = Boolean(cat.subtopics && cat.subtopics.length > 0);
              return (
                <li
                  key={cat.slug}
                  className="relative shrink-0"
                  onMouseEnter={() => hasDropdown && setOpenDropdown(cat.slug)}
                  onMouseLeave={() => hasDropdown && setOpenDropdown(null)}
                >
                  <Link
                    href={cat.href}
                    className={`inline-flex items-center gap-1 px-2.5 py-2.5 text-[13px] font-semibold whitespace-nowrap border-b-2 transition-colors ${
                      active
                        ? "border-[#258A35] text-[#258A35] dark:text-[#62B82F]"
                        : "border-transparent text-foreground/85 hover:text-[#258A35] hover:border-[#62B82F]/60"
                    }`}
                  >
                    <span>{cat.name}</span>
                    {hasDropdown && <ChevronDown className="w-3 h-3 opacity-60" />}
                  </Link>

                  {hasDropdown && openDropdown === cat.slug && (
                    <div className="absolute left-0 top-full w-56 bg-background border border-border shadow-lg rounded-b-md py-1.5 z-50">
                      <Link
                        href={cat.href}
                        className="block px-3.5 py-2 text-xs font-bold text-brand hover:bg-surface"
                      >
                        All {cat.name} News
                      </Link>
                      <div className="my-1 border-t border-border" />
                      {cat.subtopics?.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block px-3.5 py-1.5 text-xs text-foreground/85 hover:bg-surface hover:text-brand"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile & Tablet Hamburger Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-background border-b border-border max-h-[80vh] overflow-y-auto">
          <div className="px-4 py-3 space-y-3">
            <div className="text-xs text-muted font-medium">{nowText}</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {NAV_CATEGORIES.map((cat) => {
                const active = isCategoryActive(cat.href, cat.slug);
                return (
                  <Link
                    key={cat.slug}
                    href={cat.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2 rounded-md text-xs font-semibold border transition-colors ${
                      active
                        ? "bg-[#258A35] text-white border-[#258A35]"
                        : "bg-surface text-foreground border-border hover:border-brand"
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </div>
            <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
              <Link
                href="/subscribe"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-md text-xs font-bold bg-[#258A35] text-white"
              >
                Subscribe to Daily Briefing
              </Link>
              {isStaff && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 rounded-md text-xs font-bold bg-[#14532D] text-white"
                >
                  Admin CMS
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
