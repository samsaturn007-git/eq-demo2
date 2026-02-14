export type CampaignTemplate = {
  id: string;
  name: string;
  objective: string;
  budget: number;
  commissionRate: number;
  brief: string;
};

export const CAMPAIGN_TEMPLATES: CampaignTemplate[] = [
  {
    id: "product-launch",
    name: "Product Launch",
    objective: "Launch a new collection with high-impact creator storytelling and first-week conversion velocity.",
    budget: 120000,
    commissionRate: 0.16,
    brief:
      "Coordinate teaser, launch day, and post-launch UGC assets across Instagram + TikTok with whitelisting for top creatives."
  },
  {
    id: "ugc-pipeline",
    name: "UGC Pipeline",
    objective: "Generate high-volume creative assets for paid social and PDP content at controlled CAC.",
    budget: 65000,
    commissionRate: 0.12,
    brief:
      "Prioritize creators with strong hooks, product demos, and on-camera trust. Batch production and weekly creative review."
  },
  {
    id: "brand-awareness",
    name: "Brand Awareness",
    objective: "Expand top-of-funnel reach with value-aligned creators and repeat exposure over 6 weeks.",
    budget: 90000,
    commissionRate: 0.14,
    brief:
      "Focus on lifestyle-led creative narratives, strong visual identity adherence, and frequency-based audience recall."
  },
  {
    id: "seasonal-sale",
    name: "Seasonal Sale",
    objective: "Drive time-bound revenue spike during sale windows while preserving margin targets.",
    budget: 48000,
    commissionRate: 0.1,
    brief:
      "Use countdown mechanics, limited offers, and creator-exclusive codes. Daily pacing and budget reallocation on ROAS trend."
  },
  {
    id: "ambassador-program",
    name: "Ambassador Program",
    objective: "Build long-term creator partnerships for consistent monthly content and referral lift.",
    budget: 110000,
    commissionRate: 0.2,
    brief:
      "Quarterly contracts with performance incentives, quality guardrails, and retention-focused customer narratives."
  },
  {
    id: "market-expansion",
    name: "Market Expansion",
    objective: "Enter a new geographic segment with local creators and channel-tailored conversion playbooks.",
    budget: 80000,
    commissionRate: 0.15,
    brief:
      "Localize messaging, prioritize regional cultural fit, and build onboarding kits for creators entering the new market."
  }
];
