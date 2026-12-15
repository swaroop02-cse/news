export const BRAND = {
  name: "TOLLYLEAF",
  tagline: "NEWS. TRUTH. PERSPECTIVE.",
  description:
    "TOLLYLEAF is a digital newsroom delivering verified reporting across Andhra Pradesh, Telangana, India, Tollywood, and global affairs.",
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

export const NAV_CATEGORIES: NavCategory[] = [
  {
    name: "Home",
    slug: "home",
    href: "/",
    description: "Top headlines, breaking stories, and curated newsroom editions.",
  },
  {
    name: "Latest",
    slug: "latest",
    href: "/category/latest",
    description: "Chronological live feed of the latest verified reports.",
  },
  {
    name: "India",
    slug: "india",
    href: "/category/india",
    description: "National politics, governance, economy, and public affairs.",
    subtopics: [
      { label: "National Politics", href: "/search?q=India+politics" },
      { label: "Government Policy", href: "/search?q=Government+policy" },
      { label: "Parliament & Law", href: "/search?q=Parliament+Supreme+Court" },
    ],
  },
  {
    name: "Andhra Pradesh",
    slug: "andhra-pradesh",
    href: "/category/andhra-pradesh",
    description: "AP government, Amaravati, Visakhapatnam, districts, infrastructure, and jobs.",
    subtopics: [
      { label: "Amaravati & Governance", href: "/search?q=Amaravati" },
      { label: "Visakhapatnam", href: "/search?q=Visakhapatnam" },
      { label: "AP Districts", href: "/search?q=Andhra+Pradesh+district" },
      { label: "AP Jobs & Education", href: "/search?q=APPSC+Andhra+Pradesh" },
    ],
  },
  {
    name: "Telangana",
    slug: "telangana",
    href: "/category/telangana",
    description: "Telangana governance, Hyderabad developments, economy, and district updates.",
    subtopics: [
      { label: "Hyderabad Metro & Tech", href: "/search?q=Hyderabad" },
      { label: "State Government", href: "/search?q=Telangana+government" },
      { label: "TSPSC & Education", href: "/search?q=Telangana+education" },
    ],
  },
  {
    name: "World",
    slug: "world",
    href: "/category/world",
    description: "International affairs, diplomacy, and major global developments.",
    subtopics: [
      { label: "Asia & Indo-Pacific", href: "/search?q=Asia+diplomacy" },
      { label: "US & Europe", href: "/search?q=US+Europe+world" },
      { label: "Global Diplomacy", href: "/search?q=UN+global+diplomacy" },
    ],
  },
  {
    name: "Politics",
    slug: "politics",
    href: "/category/politics",
    description: "Elections, legislative debates, policy shifts, and political analysis.",
  },
  {
    name: "Business",
    slug: "business",
    href: "/category/business",
    description: "Markets, Sensex & Nifty, startups, corporate news, and macroeconomics.",
    subtopics: [
      { label: "Stock Market", href: "/search?q=Sensex+Nifty+market" },
      { label: "Startups & Funding", href: "/search?q=India+startups" },
      { label: "Economy & RBI", href: "/search?q=RBI+economy" },
    ],
  },
  {
    name: "Technology",
    slug: "technology",
    href: "/category/technology",
    description: "Artificial Intelligence, software, gadgets, cybersecurity, and digital innovation.",
    subtopics: [
      { label: "Artificial Intelligence", href: "/search?q=Artificial+Intelligence" },
      { label: "Product Launches", href: "/search?q=tech+launch" },
      { label: "Digital Innovation", href: "/search?q=digital+innovation" },
    ],
  },
  {
    name: "Entertainment",
    slug: "entertainment",
    href: "/category/entertainment",
    description: "Indian and global cinema, OTT releases, music, and cultural spotlights.",
  },
  {
    name: "Tollywood",
    slug: "tollywood",
    href: "/category/tollywood",
    description: "Telugu cinema, movie releases, box office, reviews, and celebrity interviews.",
    subtopics: [
      { label: "Movie Releases", href: "/search?q=Telugu+movie+release" },
      { label: "Reviews & Box Office", href: "/search?q=Tollywood+box+office" },
      { label: "Celebrity Interviews", href: "/search?q=Tollywood+interview" },
    ],
  },
  {
    name: "Sports",
    slug: "sports",
    href: "/category/sports",
    description: "Cricket, football, badminton, tennis, and major tournaments.",
    subtopics: [
      { label: "Cricket", href: "/search?q=Cricket+India" },
      { label: "Badminton & Tennis", href: "/search?q=Badminton+Tennis" },
      { label: "Football", href: "/search?q=Football" },
    ],
  },
  {
    name: "Education",
    slug: "education",
    href: "/category/education",
    description: "Government job notifications, competitive exams, results, and university updates.",
    subtopics: [
      { label: "Govt Job Notifications", href: "/search?q=notification+recruitment" },
      { label: "Exam Results", href: "/search?q=exam+results" },
      { label: "Scholarships & Universities", href: "/search?q=university+scholarship" },
    ],
  },
  {
    name: "Lifestyle",
    slug: "lifestyle",
    href: "/category/lifestyle",
    description: "Culture, travel, food, architecture, and modern living.",
  },
  {
    name: "Health",
    slug: "health",
    href: "/category/health",
    description: "Public health, medical research, wellness, and healthcare policy.",
  },
  {
    name: "Videos",
    slug: "videos",
    href: "/videos",
    description: "Video bulletins, ground reports, explainers, and interviews.",
  },
];

export const TRENDING_SEARCHES = [
  "Andhra Pradesh",
  "Telangana",
  "Hyderabad",
  "Amaravati",
  "Tollywood",
  "Artificial Intelligence",
  "Cricket",
  "APPSC",
  "Stock Market",
  "World News",
];

export const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  "andhra-pradesh": "/api/placeholder/andhra-pradesh",
  telangana: "/api/placeholder/telangana",
  india: "/api/placeholder/india",
  world: "/api/placeholder/world",
  politics: "/api/placeholder/politics",
  business: "/api/placeholder/business",
  technology: "/api/placeholder/technology",
  entertainment: "/api/placeholder/entertainment",
  tollywood: "/api/placeholder/tollywood",
  sports: "/api/placeholder/sports",
  education: "/api/placeholder/education",
  lifestyle: "/api/placeholder/lifestyle",
  health: "/api/placeholder/health",
  videos: "/api/placeholder/videos",
  latest: "/api/placeholder/latest",
};

export const CATEGORY_IMAGE_POOLS: Record<string, string[]> = {
  "andhra-pradesh": [
    "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1000&q=80",
  ],
  telangana: [
    "https://images.unsplash.com/photo-1600100397608-f010e423b971?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1000&q=80",
  ],
  india: [
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1000&q=80",
  ],
  world: [
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1444723121867-7a241cacace9?auto=format&fit=crop&w=1000&q=80",
  ],
  politics: [
    "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1575320181282-9afab399332c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1000&q=80",
  ],
  business: [
    "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80",
  ],
  technology: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=80",
  ],
  tollywood: [
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1000&q=80",
  ],
  entertainment: [
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=1000&q=80",
  ],
  sports: [
    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=80",
  ],
  education: [
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1000&q=80",
  ],
  lifestyle: [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80",
  ],
  health: [
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1000&q=80",
  ],
  videos: [
    "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1000&q=80",
  ],
  latest: [
    "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1000&q=80",
  ],
};
