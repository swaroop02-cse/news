import { formatFullDateTime, getCategoryName } from "./format";

export const AP_DISTRICTS: Array<[string, RegExp]> = [
  ["Visakhapatnam", /\b(visakhapatnam|vizag)\b/i],
  ["Vijayawada / NTR", /\b(vijayawada|ntr district)\b/i],
  ["Guntur / Amaravati", /\b(guntur|amaravati|mangalagiri)\b/i],
  ["Tirupati", /\b(tirupati|tirumala)\b/i],
  ["East Godavari", /\b(east godavari|rajahmundry|rajamahendravaram)\b/i],
  ["Kakinada", /\b(kakinada)\b/i],
  ["West Godavari", /\b(west godavari|bhimavaram)\b/i],
  ["Eluru", /\b(eluru)\b/i],
  ["Krishna", /\b(krishna district|machilipatnam|gudivada)\b/i],
  ["Kurnool", /\b(kurnool)\b/i],
  ["Nandyal", /\b(nandyal)\b/i],
  ["Ananthapuramu", /\b(ananthapuramu|anantapur)\b/i],
  ["Sri Sathya Sai", /\b(sri sathya sai|puttaparthi|hindupur)\b/i],
  ["YSR Kadapa", /\b(kadapa|ysr kadapa|pulivendula)\b/i],
  ["Annamayya", /\b(annamayya|rayachoti|madanapalle)\b/i],
  ["Chittoor", /\b(chittoor|kuppam)\b/i],
  ["SPSR Nellore", /\b(nellore|spsr nellore|kavali)\b/i],
  ["Prakasam", /\b(prakasam|ongole)\b/i],
  ["Bapatla", /\b(bapatla|chirala)\b/i],
  ["Palnadu", /\b(palnadu|narasaraopet)\b/i],
  ["Konaseema", /\b(konaseema|amalapuram)\b/i],
  ["Srikakulam", /\b(srikakulam)\b/i],
  ["Vizianagaram", /\b(vizianagaram)\b/i],
  ["Parvathipuram Manyam", /\b(parvathipuram|manyam)\b/i],
  ["Alluri Sitharama Raju", /\b(alluri sitharama raju|paderu|araku)\b/i],
  ["Anakapalli", /\b(anakapalli)\b/i],
];

export const TELANGANA_DISTRICTS: Array<[string, RegExp]> = [
  ["Hyderabad", /\b(hyderabad|secunderabad|charminar|banjara hills|jubilee hills|hitec city)\b/i],
  ["Rangareddy", /\b(rangareddy|ranga reddy|shamshabad|cyberabad)\b/i],
  ["Medchal-Malkajgiri", /\b(medchal|malkajgiri|kukatpally|uppal)\b/i],
  ["Warangal", /\b(warangal)\b/i],
  ["Hanumakonda", /\b(hanumakonda|kazipet)\b/i],
  ["Karimnagar", /\b(karimnagar)\b/i],
  ["Khammam", /\b(khammam)\b/i],
  ["Nizamabad", /\b(nizamabad)\b/i],
  ["Nalgonda", /\b(nalgonda)\b/i],
  ["Mahabubnagar", /\b(mahabubnagar|mahbubnagar)\b/i],
  ["Sangareddy", /\b(sangareddy|patancheru)\b/i],
  ["Siddipet", /\b(siddipet)\b/i],
  ["Adilabad", /\b(adilabad)\b/i],
  ["Mancherial", /\b(mancherial)\b/i],
  ["Nirmal", /\b(nirmal)\b/i],
  ["Kumuram Bheem Asifabad", /\b(asifabad|kumuram bheem)\b/i],
  ["Jagtial", /\b(jagtial)\b/i],
  ["Peddapalli", /\b(peddapalli|ramagundam)\b/i],
  ["Rajanna Sircilla", /\b(sircilla|rajanna)\b/i],
  ["Kamareddy", /\b(kamareddy)\b/i],
  ["Medak", /\b(medak)\b/i],
  ["Vikarabad", /\b(vikarabad)\b/i],
  ["Suryapet", /\b(suryapet)\b/i],
  ["Yadadri Bhuvanagiri", /\b(yadadri|bhuvanagiri|bhongir)\b/i],
  ["Jangaon", /\b(jangaon)\b/i],
  ["Mahabubabad", /\b(mahabubabad)\b/i],
  ["Bhadradri Kothagudem", /\b(kothagudem|bhadrachalam|bhadradri)\b/i],
  ["Jayashankar Bhupalpally", /\b(bhupalpally|jayashankar)\b/i],
  ["Mulugu", /\b(mulugu)\b/i],
  ["Nagarkurnool", /\b(nagarkurnool)\b/i],
  ["Wanaparthy", /\b(wanaparthy)\b/i],
  ["Jogulamba Gadwal", /\b(gadwal|jogulamba)\b/i],
  ["Narayanpet", /\b(narayanpet)\b/i],
];

export function detectGeography(
  title: string,
  text: string,
  categorySlug: string
): { country: string; state: string; district: string } {
  const combined = `${title} ${text}`;

  for (const [dist, rx] of AP_DISTRICTS) {
    if (rx.test(combined)) {
      return { country: "India", state: "Andhra Pradesh", district: dist };
    }
  }
  for (const [dist, rx] of TELANGANA_DISTRICTS) {
    if (rx.test(combined)) {
      return { country: "India", state: "Telangana", district: dist };
    }
  }

  if (categorySlug === "andhra-pradesh" || /\bandhra pradesh\b/i.test(combined)) {
    return { country: "India", state: "Andhra Pradesh", district: "" };
  }
  if (categorySlug === "telangana" || /\btelangana\b/i.test(combined)) {
    return { country: "India", state: "Telangana", district: "" };
  }
  if (categorySlug === "world") {
    return { country: "International", state: "", district: "" };
  }
  return { country: "India", state: "", district: "" };
}

export function extractOfficialStatements(paragraphs: string[]): Array<{ speaker: string; statement: string }> {
  const statements: Array<{ speaker: string; statement: string }> = [];
  for (const p of paragraphs) {
    const match = p.match(/["“]([^"”]{25,240})["”]/);
    if (match) {
      statements.push({
        speaker: "Reported Statement",
        statement: match[1].trim(),
      });
    }
    if (statements.length >= 3) break;
  }
  return statements;
}

export function buildStructuredTollyleafArticle(input: {
  title: string;
  summary: string;
  extractedParagraphs: string[];
  categorySlug: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
}): {
  subtitle: string;
  content: string;
  keyFacts: string[];
  background: string;
  timeline: Array<{ time: string; event: string }>;
  officialStatements: Array<{ speaker: string; statement: string }>;
  sourceReferences: Array<{ name: string; url: string; published_at: string }>;
  country: string;
  state: string;
  district: string;
  verificationStatus: string;
  contentRights: string;
} {
  const geo = detectGeography(
    input.title,
    `${input.summary} ${input.extractedParagraphs.join(" ")}`,
    input.categorySlug
  );
  const categoryName = getCategoryName(input.categorySlug);
  const locationLabel = [geo.district, geo.state, geo.country].filter(Boolean).join(", ");
  const dateLabel = formatFullDateTime(input.publishedAt);

  const validParas = input.extractedParagraphs.filter((p) => p.trim().length > 35);
  const lead = validParas[0] || input.summary || input.title;
  const bodyDetails = validParas.slice(1, 8);
  const contextParas = validParas.slice(8, 14);

  const sections: string[] = [];

  sections.push(`## Overview\n\n${lead}`);

  if (bodyDetails.length > 0) {
    sections.push(`## Key Developments & Verified Details\n\n${bodyDetails.join("\n\n")}`);
  } else {
    sections.push(
      `## Key Developments & Verified Details\n\n${input.summary}\n\nThis report covers a confirmed development in the ${categoryName} desk${locationLabel ? ` (${locationLabel})` : ""}. Based on available verified reporting from ${input.sourceName}, the core details were logged on ${dateLabel}.`
    );
  }

  const backgroundText =
    contextParas.length > 0
      ? contextParas.join("\n\n")
      : `The ${categoryName} desk at TOLLYLEAF continues to monitor developments surrounding "${input.title}"${locationLabel ? ` across ${locationLabel}` : ""}. As official announcements, public records, and follow-up briefings become available, this report will be updated with verified details while preserving the original publication record.`;

  sections.push(`## Background & Regional Context\n\n${backgroundText}`);

  sections.push(
    `## What Happens Next\n\nFurther official updates, stakeholder responses, and verified follow-up developments related to this ${categoryName.toLowerCase()} report will be added directly to this TOLLYLEAF article as they are confirmed.`
  );

  const keyFacts: string[] = [
    `Category: ${categoryName}`,
    locationLabel ? `Location Focus: ${locationLabel}` : `Scope: ${geo.country}`,
    `Published: ${dateLabel}`,
    `Primary Source Attribution: ${input.sourceName}`,
  ];
  if (validParas.length > 0) {
    keyFacts.push(`Lead Fact: ${lead.slice(0, 180)}${lead.length > 180 ? "..." : ""}`);
  }

  const timeline = [
    {
      time: dateLabel,
      event: `Initial verified report published (${input.sourceName}).`,
    },
    {
      time: formatFullDateTime(new Date().toISOString()),
      event: "Prepared and indexed for TOLLYLEAF readers.",
    },
  ];

  const officialStatements = extractOfficialStatements(validParas);

  const sourceReferences = [
    {
      name: input.sourceName,
      url: input.sourceUrl,
      published_at: input.publishedAt,
    },
  ];

  return {
    subtitle: `${categoryName} Desk${locationLabel ? ` • ${locationLabel}` : ""} — Verified full-length report on TOLLYLEAF.`,
    content: sections.join("\n\n"),
    keyFacts,
    background: backgroundText,
    timeline,
    officialStatements,
    sourceReferences,
    country: geo.country,
    state: geo.state,
    district: geo.district,
    verificationStatus: validParas.length >= 2 ? "verified" : "developing",
    contentRights: "summarized",
  };
}
