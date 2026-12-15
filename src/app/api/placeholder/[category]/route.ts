import { NextResponse } from "next/server";
import { getCategoryName } from "@/lib/format";

export async function GET(
  _request: Request,
  context: { params: Promise<{ category: string }> }
) {
  const { category } = await context.params;
  const label = getCategoryName(category || "latest").toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#111111"/>
      <stop offset="55%" stop-color="#14532D"/>
      <stop offset="100%" stop-color="#258A35"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <rect width="1200" height="675" fill="url(#grid)"/>
  <rect x="0" y="655" width="1200" height="20" fill="#62B82F"/>
  <g transform="translate(600, 290)" text-anchor="middle">
    <path d="M0,-85 C38,-48 52,-10 42,28 C34,58 14,76 0,84 C-14,76 -34,58 -42,28 C-52,-10 -38,-48 0,-85 Z" fill="#62B82F" fill-opacity="0.22" stroke="#62B82F" stroke-width="3"/>
    <line x1="0" y1="-68" x2="0" y2="75" stroke="#62B82F" stroke-width="2.5"/>
    <text y="135" fill="#FFFFFF" font-family="Georgia, Times New Roman, serif" font-size="44" font-weight="700" letter-spacing="6">${label}</text>
    <text y="182" fill="#A7F3D0" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="8">TOLLYLEAF • NEWS. TRUTH. PERSPECTIVE.</text>
  </g>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
