import React from "react";
import Link from "next/link";

interface SectionHeaderProps {
  title: string;
  href?: string;
  subtitle?: string;
  accentColor?: string;
}

export function SectionHeader({
  title,
  href,
  subtitle,
  accentColor = "#258A35",
}: SectionHeaderProps) {
  return (
    <div className="flex items-end justify-between gap-4 border-b-2 border-foreground/15 pb-2.5 mb-5">
      <div className="flex items-center gap-2.5">
        <span
          className="w-1.5 h-6 rounded-xs shrink-0"
          style={{ backgroundColor: accentColor }}
        />
        <div>
          <h2 className="font-serif text-[22px] sm:text-[26px] font-bold tracking-tight text-foreground leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-muted mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {href && (
        <Link
          href={href}
          className="text-xs font-bold text-brand hover:underline whitespace-nowrap shrink-0"
        >
          View All →
        </Link>
      )}
    </div>
  );
}
