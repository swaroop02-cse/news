export const BRAND = {
  name: "TOLLYLEAF",
  tagline: "NEWS. TRUTH. PERSPECTIVE.",
  description:
    "TOLLYLEAF is an independent digital newsroom delivering verified reporting across Andhra Pradesh, Telangana, India, and global affairs.",
  logoPath: "/images/tollyleaf-logo.jpg",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  colors: {
    primaryGreen: "#258A35",
    deepGreen: "#14532D",
    leafGreen: "#62B82F",
    black: "#111111",
    white: "#FFFFFF",
    lightBackground: "#F5F7F5",
    secondaryText: "#68736A",
  },
} as const;

export interface NavCategory {
  name: string;
  slug: string;
  href: string;
  description: string;
  subtopics?: { label: string; href: string }[];
}

// Primary 11 navigation items + "More" dropdown (total 12 slots on desktop)
export const PRIMARY_NAV_CATEGORIES: NavCategory[] = [
  {
    name: "Home",
    slug: "home",
    href: "/",
    description: "Top stories, breaking news, and curated newsroom editions.",
  },
  {
    name: "News",
    slug: "latest",
    href: "/latest-news",
    description: "Chronological live feed of the latest verified reports.",
    subtopics: [
      { label: "Latest News", href: "/latest-news" },
      { label: "Live Coverage", href: "/live" },
      { label: "Politics", href: "/politics" },
      { label: "In-Depth Reporting", href: "/in-depth" },
      { label: "Explainers", href: "/explainers" },
    ],
  },
  {
    name: "India",
    slug: "india",
    href: "/india",
    description: "National politics, governance, economy, and public affairs.",
    subtopics: [
      { label: "All India News", href: "/india" },
      { label: "National Politics", href: "/politics" },
      { label: "Government Policy", href: "/search?q=Government+policy&category=india" },
      { label: "Parliament & Law", href: "/search?q=Supreme+Court+Parliament&category=india" },
    ],
  },
  {
    name: "Andhra Pradesh",
    slug: "andhra-pradesh",
    href: "/andhra-pradesh",
    description: "Amaravati, Visakhapatnam, districts, governance, infrastructure, and jobs.",
    subtopics: [
      { label: "All Andhra Pradesh", href: "/andhra-pradesh" },
      { label: "Amaravati", href: "/search?q=Amaravati&category=andhra-pradesh" },
      { label: "Visakhapatnam", href: "/search?q=Visakhapatnam&category=andhra-pradesh" },
      { label: "Vijayawada", href: "/search?q=Vijayawada&category=andhra-pradesh" },
      { label: "Guntur", href: "/search?q=Guntur&category=andhra-pradesh" },
      { label: "Tirupati", href: "/search?q=Tirupati&category=andhra-pradesh" },
      { label: "Nellore", href: "/search?q=Nellore&category=andhra-pradesh" },
      { label: "Kurnool & Kadapa", href: "/search?q=Kurnool+Kadapa&category=andhra-pradesh" },
    ],
  },
  {
    name: "Telangana",
    slug: "telangana",
    href: "/telangana",
    description: "Hyderabad developments, state government, economy, and districts.",
    subtopics: [
      { label: "All Telangana", href: "/telangana" },
      { label: "Hyderabad", href: "/search?q=Hyderabad&category=telangana" },
      { label: "Warangal", href: "/search?q=Warangal&category=telangana" },
      { label: "Karimnagar", href: "/search?q=Karimnagar&category=telangana" },
      { label: "Nizamabad", href: "/search?q=Nizamabad&category=telangana" },
      { label: "Khammam & Nalgonda", href: "/search?q=Khammam+Nalgonda&category=telangana" },
    ],
  },
  {
    name: "World",
    slug: "world",
    href: "/world",
    description: "International affairs, diplomacy, and major global developments.",
    subtopics: [
      { label: "All World News", href: "/world" },
      { label: "Asia & Indo-Pacific", href: "/search?q=Asia+diplomacy&category=world" },
      { label: "US & Europe", href: "/search?q=US+Europe&category=world" },
      { label: "Global Diplomacy", href: "/search?q=UN+summit+diplomacy&category=world" },
    ],
  },
  {
    name: "Business",
    slug: "business",
    href: "/business",
    description: "Markets, Sensex & Nifty, startups, corporate news, and macroeconomics.",
    subtopics: [
      { label: "All Business", href: "/business" },
      { label: "Stock Market", href: "/search?q=Sensex+Nifty+market&category=business" },
      { label: "Startups & Economy", href: "/search?q=RBI+economy+startup&category=business" },
    ],
  },
  {
    name: "Technology",
    slug: "technology",
    href: "/technology",
    description: "Artificial Intelligence, software, gadgets, cybersecurity, and innovation.",
  },
  {
    name: "Sports",
    slug: "sports",
    href: "/sports",
    description: "Cricket, football, badminton, tennis, and major tournaments.",
    subtopics: [
      { label: "All Sports", href: "/sports" },
      { label: "Cricket", href: "/cricket" },
      { label: "Badminton & Tennis", href: "/search?q=Badminton+Tennis&category=sports" },
      { label: "Football", href: "/search?q=Football&category=sports" },
    ],
  },
  {
    name: "Entertainment",
    slug: "entertainment",
    href: "/entertainment",
    description: "Tollywood, Indian & global cinema, OTT releases, and cultural spotlights.",
    subtopics: [
      { label: "All Entertainment", href: "/entertainment" },
      { label: "Tollywood", href: "/tollywood" },
      { label: "OTT & Reviews", href: "/search?q=OTT+movie+review" },
    ],
  },
  {
    name: "Science",
    slug: "science",
    href: "/science",
    description: "Space missions, ISRO, scientific research, and climate science.",
  },
];

export const MORE_NAV_CATEGORIES: NavCategory[] = [
  { name: "Tollywood", slug: "tollywood", href: "/tollywood", description: "Telugu cinema, releases, reviews & interviews." },
  { name: "Cricket", slug: "cricket", href: "/cricket", description: "India cricket, IPL, Test & international matches." },
  { name: "Politics", slug: "politics", href: "/politics", description: "Elections, parliament, cabinet & policy." },
  { name: "Education", slug: "education", href: "/education", description: "APPSC, TSPSC, UPSC, exam results & universities." },
  { name: "Health", slug: "health", href: "/health", description: "Public health, medicine & wellness." },
  { name: "Environment", slug: "environment", href: "/environment", description: "Climate, monsoon, conservation & energy." },
  { name: "Lifestyle", slug: "lifestyle", href: "/lifestyle", description: "Culture, food, architecture & modern living." },
  { name: "Travel", slug: "travel", href: "/travel", description: "Destinations, heritage & tourism." },
  { name: "Automobile", slug: "automobile", href: "/automobile", description: "EVs, cars, bikes, mobility & industry launches." },
  { name: "Opinion", slug: "opinion", href: "/opinion", description: "Editorial columns, commentary & perspectives." },
  { name: "Explainers", slug: "explainers", href: "/explainers", description: "Clear context on complex policy & global events." },
  { name: "In-Depth", slug: "in-depth", href: "/in-depth", description: "Long-form investigations and special reports." },
  { name: "Live Coverage", slug: "live", href: "/live", description: "Real-time chronological newsroom updates." },
  { name: "Videos", slug: "videos", href: "/videos", description: "Video bulletins, ground reports & interviews." },
  { name: "Photo Stories", slug: "photo-stories", href: "/photo-stories", description: "Visual journalism & photo essays." },
];

export const NAV_CATEGORIES: NavCategory[] = [
  ...PRIMARY_NAV_CATEGORIES,
  ...MORE_NAV_CATEGORIES,
];

export const AP_REGIONAL_HUBS = [
  "Amaravati",
  "Visakhapatnam",
  "Vijayawada",
  "Guntur",
  "Tirupati",
  "Nellore",
  "Kurnool",
  "Kadapa",
  "Prakasam",
  "Anantapur",
];

export const TELANGANA_REGIONAL_HUBS = [
  "Hyderabad",
  "Warangal",
  "Karimnagar",
  "Nizamabad",
  "Khammam",
  "Nalgonda",
];

export const TRENDING_SEARCHES = [
  "Andhra Pradesh",
  "Telangana",
  "Hyderabad",
  "Amaravati",
  "Tollywood",
  "Cricket",
  "Artificial Intelligence",
  "ISRO",
  "APPSC",
  "Stock Market",
];

export const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  "andhra-pradesh": "/api/placeholder/andhra-pradesh",
  telangana: "/api/placeholder/telangana",
  india: "/api/placeholder/india",
  world: "/api/placeholder/world",
  politics: "/api/placeholder/politics",
  business: "/api/placeholder/business",
  technology: "/api/placeholder/technology",
  science: "/api/placeholder/science",
  entertainment: "/api/placeholder/entertainment",
  tollywood: "/api/placeholder/tollywood",
  sports: "/api/placeholder/sports",
  cricket: "/api/placeholder/cricket",
  education: "/api/placeholder/education",
  health: "/api/placeholder/health",
  environment: "/api/placeholder/environment",
  lifestyle: "/api/placeholder/lifestyle",
  travel: "/api/placeholder/travel",
  opinion: "/api/placeholder/opinion",
  explainers: "/api/placeholder/explainers",
  "in-depth": "/api/placeholder/in-depth",
  videos: "/api/placeholder/videos",
  latest: "/api/placeholder/latest",
};
