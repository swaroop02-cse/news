import React from "react";
import Link from "next/link";
import { BRAND } from "@/lib/constants";

interface EditorialInfoPageProps {
  title: string;
  subtitle: string;
  sections: Array<{ heading: string; body: string }>;
}

export function EditorialInfoPage({ title, subtitle, sections }: EditorialInfoPageProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b-2 border-[#258A35] pb-4">
        <div className="text-xs font-bold uppercase tracking-widest text-brand mb-1">
          {BRAND.name} • {BRAND.tagline}
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted">{subtitle}</p>
      </div>

      <div className="space-y-6">
        {sections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="text-lg font-bold text-foreground">{sec.heading}</h2>
            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="pt-6 border-t border-border text-xs text-muted">
        <Link href="/" className="font-bold text-brand hover:underline">
          ← Return to TOLLYLEAF Front Page
        </Link>
      </div>
    </div>
  );
}
