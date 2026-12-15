"use client";

import React, { useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { NAV_CATEGORIES } from "@/lib/constants";

export default function SubscribePage() {
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<string[]>([
    "andhra-pradesh",
    "telangana",
    "india",
    "tollywood",
  ]);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleCat = (slug: string) => {
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, categories: selected }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to subscribe.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-surface border border-border rounded-xs p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#258A35] text-white flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-foreground">
              TOLLYLEAF Daily Briefing
            </h1>
            <p className="text-xs text-muted">
              Verified journalism delivered to your inbox every morning.
            </p>
          </div>
        </div>

        {done ? (
          <div className="p-6 rounded-xs bg-[#258A35]/10 border border-[#258A35]/30 flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-brand shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-foreground">Subscription Confirmed</h2>
              <p className="text-xs text-muted mt-1">
                You are now subscribed to the TOLLYLEAF Daily Briefing for your selected desks.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 mt-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-foreground mb-2">
                Select Your News Desks
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {NAV_CATEGORIES.filter((c) => c.slug !== "home" && c.slug !== "latest").map((cat) => {
                  const active = selected.includes(cat.slug);
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => toggleCat(cat.slug)}
                      className={`px-3 py-2 rounded-xs text-xs font-semibold border text-left transition-colors ${
                        active
                          ? "bg-[#258A35] text-white border-[#258A35]"
                          : "bg-background text-foreground border-border hover:border-brand"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-foreground mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reader@example.com"
                className="w-full px-3.5 py-2.5 rounded-xs bg-background border border-border text-sm focus:outline-none focus:border-brand"
              />
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xs bg-[#258A35] hover:bg-[#14532D] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
            >
              {loading ? "Subscribing..." : "Subscribe Free"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
