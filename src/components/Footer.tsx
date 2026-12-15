"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BRAND, NAV_CATEGORIES } from "@/lib/constants";

export function Footer() {
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatusMsg("Subscribed! Welcome to Tollyleaf Daily Briefing.");
        setEmail("");
      } else {
        setStatusMsg(data.error || "Unable to subscribe.");
      }
    } catch {
      setStatusMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#111111] text-white border-t-4 border-[#258A35] mt-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/15">
          {/* Brand Column */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-white/20 bg-white">
                <img
                  src={BRAND.logoPath}
                  alt="TOLLYLEAF Logo"
                  className="w-full h-full object-cover scale-105"
                />
              </div>
              <div>
                <div className="text-xl font-black tracking-tight">{BRAND.name}</div>
                <div className="text-[10px] font-bold tracking-[0.16em] text-[#62B82F] uppercase">
                  {BRAND.tagline}
                </div>
              </div>
            </Link>
            <p className="mt-4 text-xs text-white/70 leading-relaxed">
              {BRAND.description}
            </p>
            <div className="mt-4 flex items-center gap-3 text-xs font-semibold">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-[#258A35] transition-colors"
              >
                X / Twitter
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-[#258A35] transition-colors"
              >
                Facebook
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-[#258A35] transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* News Sections */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#62B82F] mb-3">
              News Desks
            </h3>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-white/80">
              {NAV_CATEGORIES.slice(1, 13).map((cat) => (
                <Link key={cat.slug} href={cat.href} className="hover:text-[#62B82F] transition-colors">
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Editorial & Legal */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#62B82F] mb-3">
              Newsroom & Standards
            </h3>
            <ul className="space-y-2 text-xs text-white/80">
              <li>
                <Link href="/about" className="hover:text-[#62B82F] transition-colors">
                  About Tollyleaf
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#62B82F] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy" className="hover:text-[#62B82F] transition-colors">
                  Editorial Policy
                </Link>
              </li>
              <li>
                <Link href="/corrections-policy" className="hover:text-[#62B82F] transition-colors">
                  Corrections Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#62B82F] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#62B82F] transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/advertise" className="hover:text-[#62B82F] transition-colors">
                  Advertise With Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#62B82F] mb-3">
              Daily Morning Briefing
            </h3>
            <p className="text-xs text-white/70 leading-relaxed mb-3">
              Receive verified Andhra Pradesh, Telangana, National, and Tollywood headlines every morning.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 rounded bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-[#62B82F]"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 rounded bg-[#258A35] hover:bg-[#62B82F] hover:text-[#111111] text-white text-xs font-bold transition-colors disabled:opacity-60"
              >
                {loading ? "Subscribing..." : "Subscribe Free"}
              </button>
              {statusMsg && <p className="text-[11px] text-[#62B82F]">{statusMsg}</p>}
            </form>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/60">
          <p>© {new Date().getFullYear()} TOLLYLEAF Digital Media. All rights reserved.</p>
          <p>
            Independent Digital Journalism • Andhra Pradesh • Telangana • India • World
          </p>
        </div>
      </div>
    </footer>
  );
}
