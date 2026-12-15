import { NextResponse } from "next/server";
import { getCategoryName } from "@/lib/format";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapHeadline(text: string, maxChars = 32): [string, string] {
  const words = text.trim().split(/\s+/);
  let line1 = "";
  let line2 = "";
  for (const w of words) {
    if ((line1 + " " + w).trim().length <= maxChars && line2 === "") {
      line1 = (line1 + " " + w).trim();
    } else if ((line2 + " " + w).trim().length <= maxChars) {
      line2 = (line2 + " " + w).trim();
    } else {
      if (line2) line2 = line2.replace(/[.,;:-]?$/, "...");
      break;
    }
  }
  return [line1, line2];
}

const PALETTES = [
  { c1: "#111111", c2: "#14532D", accent: "#62B82F" },
  { c1: "#0F172A", c2: "#1E3A5F", accent: "#38BDF8" },
  { c1: "#18181B", c2: "#166534", accent: "#4ADE80" },
  { c1: "#1C1917", c2: "#7F1D1D", accent: "#F87171" },
  { c1: "#09090B", c2: "#134E4A", accent: "#2DD4BF" },
  { c1: "#111827", c2: "#365314", accent: "#A3E635" },
  { c1: "#0F172A", c2: "#312E81", accent: "#818CF8" },
  { c1: "#141414", c2: "#1E293B", accent: "#62B82F" },
];

export async function GET(
  request: Request,
  context: { params: Promise<{ category: string }> }
) {
  const { category } = await context.params;
  const { searchParams } = new URL(request.url);
  const vRaw = searchParams.get("v") || "0";
  const titleRaw = searchParams.get("t") || "";

  let seed = 0;
  for (let i = 0; i < vRaw.length; i++) {
    seed = (seed * 31 + vRaw.charCodeAt(i)) >>> 0;
  }

  const palette = PALETTES[seed % PALETTES.length];
  const patternType = seed % 3;
  const label = escapeXml(getCategoryName(category || "latest").toUpperCase());
  const [line1, line2] = titleRaw ? wrapHeadline(titleRaw, 30) : ["", ""];

  const patternSvg =
    patternType === 0
      ? `<pattern id="pat" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M 48 0 L 0 0 0 48" fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1"/></pattern>`
      : patternType === 1
        ? `<pattern id="pat" width="32" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="32" stroke="#ffffff" stroke-opacity="0.06" stroke-width="2"/></pattern>`
        : `<pattern id="pat" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="1.6" fill="#ffffff" fill-opacity="0.1"/></pattern>`;

  const headlineSvg = line1
    ? `
    <text x="80" y="340" fill="#FFFFFF" font-family="Georgia, Times New Roman, serif" font-size="52" font-weight="700">${escapeXml(line1)}</text>
    ${line2 ? `<text x="80" y="408" fill="#E5E7EB" font-family="Georgia, Times New Roman, serif" font-size="52" font-weight="700">${escapeXml(line2)}</text>` : ""}
    <text x="80" y="540" fill="${palette.accent}" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="5">TOLLYLEAF • ${label}</text>
  `
    : `
    <g transform="translate(600, 310)" text-anchor="middle">
      <text y="0" fill="#FFFFFF" font-family="Georgia, Times New Roman, serif" font-size="50" font-weight="700" letter-spacing="6">${label}</text>
      <text y="55" fill="${palette.accent}" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="8">TOLLYLEAF • NEWS. TRUTH. PERSPECTIVE.</text>
    </g>
  `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.c1}"/>
      <stop offset="100%" stop-color="${palette.c2}"/>
    </linearGradient>
    ${patternSvg}
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <rect width="1200" height="675" fill="url(#pat)"/>
  <rect x="0" y="657" width="1200" height="18" fill="${palette.accent}"/>
  <rect x="80" y="90" width="90" height="8" fill="${palette.accent}"/>
  <text x="80" y="145" fill="${palette.accent}" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="800" letter-spacing="4">${label}</text>
  ${headlineSvg}
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
