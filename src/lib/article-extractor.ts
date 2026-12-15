const BOILERPLATE_PATTERNS = [
  /all rights reserved/i,
  /subscribe to/i,
  /sign in/i,
  /log in/i,
  /cookie/i,
  /privacy policy/i,
  /terms of use/i,
  /follow us on/i,
  /download the app/i,
  /published\s*:/i,
  /updated\s*:/i,
  /copyright\s*©/i,
  /advertisement/i,
  /read more:/i,
];

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

export function stripHtmlTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  );
}

export async function extractFullArticleFromUrl(url: string): Promise<{
  paragraphs: string[];
  imageUrl: string | null;
  description: string | null;
}> {
  if (!url || url.includes("news.google.com/rss/articles/")) {
    return { paragraphs: [], imageUrl: null, description: null };
  }

  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(6500),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (!res.ok) {
      return { paragraphs: [], imageUrl: null, description: null };
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) {
      return { paragraphs: [], imageUrl: null, description: null };
    }

    const html = await res.text();

    // Extract og:image
    const ogImgMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    const imageUrl = ogImgMatch?.[1]?.startsWith("http") ? ogImgMatch[1] : null;

    // Extract meta description
    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
    const description = descMatch?.[1] ? decodeEntities(descMatch[1]) : null;

    // Prefer <article> or <main> block
    const articleMatch =
      html.match(/<article[\s\S]*?<\/article>/i) ||
      html.match(/<main[\s\S]*?<\/main>/i);
    const scope = articleMatch ? articleMatch[0] : html;

    const pMatches = Array.from(scope.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi));
    const paragraphs: string[] = [];
    const seen = new Set<string>();

    for (const m of pMatches) {
      const clean = stripHtmlTags(m[1]);
      if (clean.length < 45) continue;
      if (BOILERPLATE_PATTERNS.some((pat) => pat.test(clean))) continue;
      if (seen.has(clean)) continue;
      seen.add(clean);
      paragraphs.push(clean);
      if (paragraphs.length >= 18) break;
    }

    return { paragraphs, imageUrl, description };
  } catch {
    return { paragraphs: [], imageUrl: null, description: null };
  }
}
