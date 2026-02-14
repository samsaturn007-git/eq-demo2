import type { Campaign } from "@/lib/types";

// FASHION-SPECIFIC CAMPAIGN SEEDS FOR LUXE ATELIER DEMO

export const FASHION_CAMPAIGN_SEEDS = [
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81001",
    name: "Spring Collection Launch 2026",
    objective: "Drive 25% increase in brand awareness and 18% lift in DTC sales for new Spring collection through influencer storytelling.",
    budget: 95000,
    commission_rate: 0.18,
    status: "live" as const,
    startDaysAgo: 21,
    endDaysFromNow: 24,
    brief: "Luxury minimalist aesthetic. Creators showcase capsule wardrobe styling with our new Spring pieces. Focus on sustainable fashion narrative and timeless elegance.",
    createdDaysAgo: 40,
    updatedDaysAgo: 1
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81002",
    name: "UGC Content Pipeline - Q2",
    objective: "Generate 200+ high-quality UGC assets for social ads, email campaigns, and product pages featuring real customers in our designs.",
    budget: 62000,
    commission_rate: 0.12,
    status: "recruiting" as const,
    startDaysAgo: 5,
    endDaysFromNow: 60,
    brief: "Authentic try-on content, styling reels, and customer testimonials. Mix of micro and mid-tier fashion creators with strong content creation skills.",
    createdDaysAgo: 18,
    updatedDaysAgo: 2
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81003",
    name: "Fall 2026 Waitlist Campaign",
    objective: "Build pre-launch hype for Fall collection with 50K+ waitlist sign-ups from high-intent fashion enthusiasts.",
    budget: 135000,
    commission_rate: 0.15,
    status: "draft" as const,
    startDaysAgo: -12,
    endDaysFromNow: 90,
    brief: "Exclusive preview access for influencers. Teaser content with unique referral codes. Focus on creating FOMO and exclusivity around limited edition pieces.",
    createdDaysAgo: 7,
    updatedDaysAgo: 1
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81004",
    name: "Evergreen Brand Ambassadors",
    objective: "Establish long-term partnerships with 15-20 fashion creators for consistent monthly content and authentic brand advocacy.",
    budget: 88000,
    commission_rate: 0.22,
    status: "live" as const,
    startDaysAgo: 63,
    endDaysFromNow: 150,
    brief: "Quarterly product seeding, monthly content requirements, exclusive ambassador discount codes. Focus on creators who align with our brand values of sustainability and timeless style.",
    createdDaysAgo: 90,
    updatedDaysAgo: 0
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81005",
    name: "Customer Loyalty Storytelling",
    objective: "Increase repeat purchase rate by 30% through authentic customer journey content featuring brand advocates.",
    budget: 45000,
    commission_rate: 0.10,
    status: "paused" as const,
    startDaysAgo: 33,
    endDaysFromNow: 28,
    brief: "Real customer stories showcasing how LUXE ATELIER pieces integrate into their daily wardrobes. Focus on versatility and quality over trends.",
    createdDaysAgo: 55,
    updatedDaysAgo: 5
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81006",
    name: "Sustainable Fashion Movement",
    objective: "Position LUXE ATELIER as a leader in sustainable luxury fashion through eco-conscious creator partnerships.",
    budget: 72000,
    commission_rate: 0.16,
    status: "completed" as const,
    startDaysAgo: 102,
    endDaysFromNow: -20,
    brief: "Educational content about sustainable fashion practices, our ethical manufacturing process, and environmental impact. Partner with eco-conscious fashion influencers.",
    createdDaysAgo: 125,
    updatedDaysAgo: 20
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81007",
    name: "Valentine's Day Romance Collection",
    objective: "Drive $450K in revenue during Valentine's season with romantic styling content.",
    budget: 58000,
    commission_rate: 0.19,
    status: "completed" as const,
    startDaysAgo: 45,
    endDaysFromNow: -5,
    brief: "Date night looks, romantic getaway styling, gift guides. Focus on elegant, feminine pieces from our collection.",
    createdDaysAgo: 65,
    updatedDaysAgo: 5
  }
];

// AI-Generated Marketing Materials Templates
export const MARKETING_MATERIAL_TEMPLATES = {
  socialPost: {
    instagram: [
      {
        id: "template-ig-1",
        name: "New Collection Announcement",
        tone: "Elegant & Aspirational",
        structure: "Hook + Story + CTA",
        example: "Discover timeless elegance ✨\n\nOur Spring 2026 collection is here, featuring sustainable luxury pieces that transcend trends. Each design tells a story of craftsmanship and conscious fashion.\n\nShop the collection now. Link in bio."
      },
      {
        id: "template-ig-2",
        name: "Styling Tips Carousel",
        tone: "Educational & Friendly",
        structure: "Problem + Solution + Examples",
        example: "5 ways to style one dress 👗\n\nSwipe to see how our signature midi dress transforms from office to evening.\n\n1️⃣ Corporate chic with blazer\n2️⃣ Casual weekend with denim jacket\n3️⃣ Date night with statement jewelry\n4️⃣ Brunch ready with sandals\n5️⃣ Evening glam with heels\n\nVersatility is luxury."
      }
    ],
    tiktok: [
      {
        id: "template-tt-1",
        name: "Trend-Jacking Format",
        tone: "Playful & On-Trend",
        structure: "Trend Hook + Brand Integration",
        example: "POV: You invested in quality pieces instead of fast fashion trends\n\n*Shows versatile wardrobe with LUXE ATELIER staples*\n\n#SustainableFashion #TimelessStyle #CapusleWardrobe"
      }
    ]
  },
  emailCampaign: [
    {
      id: "email-welcome",
      name: "Welcome Series Email 1",
      subject: "Welcome to LUXE ATELIER - Here's Your Exclusive Gift",
      preview: "Start your journey with timeless elegance",
      tone: "Warm & Premium"
    },
    {
      id: "email-campaign",
      name: "New Collection Launch",
      subject: "Introducing: Spring Awakening Collection",
      preview: "Sustainable luxury meets modern femininity",
      tone: "Aspirational & Exclusive"
    }
  ],
  adCopy: [
    {
      id: "ad-conversion",
      platform: "Meta",
      objective: "Conversion",
      headline: "Invest in pieces that last beyond seasons",
      primary: "LUXE ATELIER | Sustainable luxury fashion for the modern woman",
      description: "Shop our curated collection of timeless essentials"
    }
  ]
};
