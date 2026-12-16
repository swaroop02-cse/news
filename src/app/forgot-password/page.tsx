"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BRAND } from "@/lib/constants";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
      } else {
        setMessage(data.message);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-surface border border-border rounded-xs p-6 sm:p-8 space-y-5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand">
            {BRAND.name} Reader Account
          </div>
          <h1 className="text-xl font-black text-foreground mt-1">Reset Your Password</h1>
          <p className="text-xs text-muted mt-1">
            Enter your registered reader email and choose a new password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Registered Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">New Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 rounded-xs bg-background border border-border text-sm focus:outline-none focus:border-brand"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xs bg-red-500/10 border border-red-500/30 text-xs text-red-600">
              {error}
            </div>
          )}
          {message && (
            <div className="p-2.5 rounded-xs bg-[#258A35]/10 border border-[#258A35]/30 text-xs text-brand">
              {message}{" "}
              <Link href="/login" className="underline font-bold">
                Sign In →
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xs bg-[#258A35] hover:bg-[#14532D] text-white text-xs font-bold uppercase tracking-wider transition-colors"
          >
            {loading ? "Updating..." : "Reset Password"}
          </button>
        </form>

        <div className="text-xs text-center">
          <Link href="/login" className="text-brand font-semibold hover:underline">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
