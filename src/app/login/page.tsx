"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      const role = data.user?.role;
      if (role === "admin" || role === "editor" || role === "reporter") {
        router.push("/admin");
      } else {
        router.push("/profile");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-surface border border-border rounded-xs p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#14532D]/30 bg-white">
            <img src={BRAND.logoPath} alt="TOLLYLEAF" className="w-full h-full object-cover scale-105" />
          </div>
          <div>
            <h1 className="text-xl font-black text-foreground">
              {mode === "login" ? "Sign In to TOLLYLEAF" : "Create Reader Account"}
            </h1>
            <p className="text-xs text-muted">{BRAND.tagline}</p>
          </div>
        </div>

        <div className="flex border-b border-border mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
              mode === "login"
                ? "border-[#258A35] text-brand"
                : "border-transparent text-muted"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
              mode === "register"
                ? "border-[#258A35] text-brand"
                : "border-transparent text-muted"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm focus:outline-none focus:border-brand"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-foreground mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm focus:outline-none focus:border-brand"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-foreground mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm focus:outline-none focus:border-brand"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xs bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xs bg-[#258A35] hover:bg-[#14532D] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
