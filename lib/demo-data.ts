import type { Automation, Campaign, CampaignMatch, Creator, Order, Payout, Thread } from "@/lib/types";

const DEMO_NOW = new Date("2026-02-14T16:00:00.000Z");
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const HOUR_IN_MS = 60 * 60 * 1000;

function isoDaysAgo(daysAgo: number, hourUtc = 15) {
  const date = new Date(DEMO_NOW.getTime() - daysAgo * DAY_IN_MS);
  date.setUTCHours(hourUtc, 0, 0, 0);
  return date.toISOString();
}

function isoDaysFromNow(daysAhead: number, hourUtc = 15) {
  const date = new Date(DEMO_NOW.getTime() + daysAhead * DAY_IN_MS);
  date.setUTCHours(hourUtc, 0, 0, 0);
  return date.toISOString();
}

function isoHoursAgo(hoursAgo: number) {
  return new Date(DEMO_NOW.getTime() - hoursAgo * HOUR_IN_MS).toISOString();
}

function generatedUuid(prefix: string, index: number) {
  return `${prefix}${index.toString(16).padStart(12, "0")}`;
}

type CreatorSeed = {
  id: string;
  handle: string;
  platform: string;
  followers: number;
  engagement_rate: number;
  location: string;
  languages: string[];
  fraud_risk_score: number;
  verified: boolean;
  metadata: Record<string, unknown>;
  createdDaysAgo: number;
};

const CREATOR_SEEDS: CreatorSeed[] = [
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0101",
    handle: "@elevatestyle.maya",
    platform: "instagram",
    followers: 287000,
    engagement_rate: 0.068,
    location: "New York, NY",
    languages: ["en"],
    fraud_risk_score: 0.05,
    verified: true,
    metadata: { niche: "fashion", audienceAge: "25-34", avgStoryViews: 94000, style: "luxury-minimal" },
    createdDaysAgo: 120
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0102",
    handle: "@chicstreet.sophie",
    platform: "instagram",
    followers: 156000,
    engagement_rate: 0.074,
    location: "Los Angeles, CA",
    languages: ["en", "es"],
    fraud_risk_score: 0.04,
    verified: true,
    metadata: { niche: "fashion", avgReelsViews: 210000, style: "streetwear-chic" },
    createdDaysAgo: 90
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0103",
    handle: "@luxe.lifewithjess",
    platform: "youtube",
    followers: 423000,
    engagement_rate: 0.052,
    location: "Miami, FL",
    languages: ["en"],
    fraud_risk_score: 0.06,
    verified: true,
    metadata: { niche: "fashion", avgVideoViews: 285000, style: "luxury-lifestyle" },
    createdDaysAgo: 180
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0104",
    handle: "@trendsetterella",
    platform: "tiktok",
    followers: 612000,
    engagement_rate: 0.089,
    location: "Chicago, IL",
    languages: ["en"],
    fraud_risk_score: 0.07,
    verified: true,
    metadata: { niche: "fashion", avgVideoViews: 540000, style: "trend-forward" },
    createdDaysAgo: 140
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0105",
    handle: "@minimal.wardrobe.liv",
    platform: "instagram",
    followers: 198000,
    engagement_rate: 0.081,
    location: "Portland, OR",
    languages: ["en"],
    fraud_risk_score: 0.03,
    verified: true,
    metadata: { niche: "fashion", avgComments: 840, style: "minimalist-capsule" },
    createdDaysAgo: 60
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0106",
    handle: "@vintage.vogue.aria",
    platform: "youtube",
    followers: 234000,
    engagement_rate: 0.046,
    location: "Austin, TX",
    languages: ["en"],
    fraud_risk_score: 0.08,
    verified: true,
    metadata: { niche: "fashion", avgWatchTime: "7m 15s", style: "vintage-romantic" },
    createdDaysAgo: 150
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0107",
    handle: "@bossbabe.fashion",
    platform: "tiktok",
    followers: 389000,
    engagement_rate: 0.094,
    location: "San Francisco, CA",
    languages: ["en"],
    fraud_risk_score: 0.05,
    verified: true,
    metadata: { niche: "fashion", avgClicksPerVideo: 3400, style: "corporate-chic" },
    createdDaysAgo: 100
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0108",
    handle: "@boho.dreams.nina",
    platform: "instagram",
    followers: 167000,
    engagement_rate: 0.071,
    location: "Santa Barbara, CA",
    languages: ["en"],
    fraud_risk_score: 0.04,
    verified: true,
    metadata: { niche: "fashion", avgSaves: 2100, style: "bohemian-beach" },
    createdDaysAgo: 30
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0109",
    handle: "@haute.couture.mila",
    platform: "youtube",
    followers: 356000,
    engagement_rate: 0.058,
    location: "Paris (US-based)",
    languages: ["en", "fr"],
    fraud_risk_score: 0.06,
    verified: true,
    metadata: { niche: "fashion", avgCTR: 0.092, style: "high-fashion" },
    createdDaysAgo: 75
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0110",
    handle: "@edgy.elegance.zoe",
    platform: "tiktok",
    followers: 478000,
    engagement_rate: 0.102,
    location: "Brooklyn, NY",
    languages: ["en"],
    fraud_risk_score: 0.05,
    verified: true,
    metadata: { niche: "fashion", avgShares: 4200, style: "edgy-modern" },
    createdDaysAgo: 95
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0111",
    handle: "@sustainable.style.jade",
    platform: "instagram",
    followers: 143000,
    engagement_rate: 0.076,
    location: "Seattle, WA",
    languages: ["en"],
    fraud_risk_score: 0.03,
    verified: true,
    metadata: { niche: "fashion", avgStoryViews: 62000, style: "eco-conscious" },
    createdDaysAgo: 65
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0112",
    handle: "@glam.goddess.ruby",
    platform: "youtube",
    followers: 298000,
    engagement_rate: 0.064,
    location: "Atlanta, GA",
    languages: ["en"],
    fraud_risk_score: 0.07,
    verified: true,
    metadata: { niche: "fashion", avgVideoViews: 195000, style: "glamorous-bold" },
    createdDaysAgo: 110
  }
];

type CampaignSeed = {
  id: string;
  name: string;
  objective: string;
  budget: number;
  commission_rate: number;
  status: Campaign["status"];
  startDaysAgo: number;
  endDaysFromNow: number;
  brief: string;
  createdDaysAgo: number;
  updatedDaysAgo: number;
};

const CAMPAIGN_SEEDS: CampaignSeed[] = [
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81001",
    name: "Spring Collection Launch 2026",
    objective: "Drive 25% increase in brand awareness and 18% lift in DTC sales for new Spring collection through influencer storytelling.",
    budget: 95000,
    commission_rate: 0.18,
    status: "live",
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
    status: "recruiting",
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
    status: "draft",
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
    status: "live",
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
    status: "paused",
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
    status: "completed",
    startDaysAgo: 102,
    endDaysFromNow: -20,
    brief: "Educational content about sustainable fashion practices, our ethical manufacturing process, and environmental impact. Partner with eco-conscious fashion influencers.",
    createdDaysAgo: 125,
    updatedDaysAgo: 20
  }
];

type MatchSeed = {
  id: string;
  campaignId: string;
  creatorId: string;
  fit_score: number;
  rationale: string;
  predicted_roi: number;
  status: string;
  createdDaysAgo: number;
  updatedDaysAgo: number;
};

const MATCH_SEEDS: MatchSeed[] = [
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c101",
    campaignId: CAMPAIGN_SEEDS[0].id,
    creatorId: CREATOR_SEEDS[0].id,
    fit_score: 0.94,
    rationale: "Perfect alignment with luxury minimalist aesthetic. Audience demographic (women 25-34) matches target market. High engagement on sustainable fashion content shows strong brand value alignment.",
    predicted_roi: 4.2,
    status: "accepted",
    createdDaysAgo: 18,
    updatedDaysAgo: 2
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c102",
    campaignId: CAMPAIGN_SEEDS[0].id,
    creatorId: CREATOR_SEEDS[4].id,
    fit_score: 0.91,
    rationale: "Minimalist capsule wardrobe content perfectly showcases Spring collection's versatility. Excellent save rate indicates high purchase intent from audience.",
    predicted_roi: 3.8,
    status: "posted",
    createdDaysAgo: 15,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c103",
    campaignId: CAMPAIGN_SEEDS[1].id,
    creatorId: CREATOR_SEEDS[1].id,
    fit_score: 0.89,
    rationale: "Strong UGC content creation skills with authentic styling approach. Previous brand partnerships show excellent deliverable quality and on-time completion.",
    predicted_roi: 3.5,
    status: "invited",
    createdDaysAgo: 6,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c104",
    campaignId: CAMPAIGN_SEEDS[1].id,
    creatorId: CREATOR_SEEDS[7].id,
    fit_score: 0.86,
    rationale: "Bohemian aesthetic provides fresh styling angle for product diversity. High save rate and Instagram shopping engagement indicates audience ready to purchase.",
    predicted_roi: 3.2,
    status: "suggested",
    createdDaysAgo: 4,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c105",
    campaignId: CAMPAIGN_SEEDS[3].id,
    creatorId: CREATOR_SEEDS[6].id,
    fit_score: 0.92,
    rationale: "Corporate chic aesthetic aligns with brand ambassador program. Professional audience has high purchasing power and values quality investment pieces.",
    predicted_roi: 4.5,
    status: "accepted",
    createdDaysAgo: 50,
    updatedDaysAgo: 2
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c106",
    campaignId: CAMPAIGN_SEEDS[5].id,
    creatorId: CREATOR_SEEDS[10].id,
    fit_score: 0.95,
    rationale: "Dedicated sustainable fashion advocate with highly engaged eco-conscious audience. Perfect alignment for sustainability-focused campaign messaging.",
    predicted_roi: 4.1,
    status: "posted",
    createdDaysAgo: 85,
    updatedDaysAgo: 20
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c107",
    campaignId: CAMPAIGN_SEEDS[3].id,
    creatorId: CREATOR_SEEDS[2].id,
    fit_score: 0.88,
    rationale: "Luxury lifestyle content creator with affluent audience. YouTube long-form allows detailed brand storytelling and has strong affiliate link performance.",
    predicted_roi: 3.9,
    status: "posted",
    createdDaysAgo: 44,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c108",
    campaignId: CAMPAIGN_SEEDS[0].id,
    creatorId: CREATOR_SEEDS[9].id,
    fit_score: 0.87,
    rationale: "High fashion editorial aesthetic elevates brand positioning. Bilingual content expands reach to French-speaking luxury fashion audience.",
    predicted_roi: 3.6,
    status: "accepted",
    createdDaysAgo: 19,
    updatedDaysAgo: 2
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c109",
    campaignId: CAMPAIGN_SEEDS[1].id,
    creatorId: CREATOR_SEEDS[11].id,
    fit_score: 0.85,
    rationale: "Bold glamorous style provides striking contrast for portfolio diversity. High engagement rate and video views translate to excellent content visibility.",
    predicted_roi: 3.3,
    status: "invited",
    createdDaysAgo: 7,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c110",
    campaignId: CAMPAIGN_SEEDS[4].id,
    creatorId: CREATOR_SEEDS[5].id,
    fit_score: 0.83,
    rationale: "Vintage romantic aesthetic showcases timeless quality of pieces. Loyal audience values investment pieces over fast fashion trends.",
    predicted_roi: 3.1,
    status: "suggested",
    createdDaysAgo: 28,
    updatedDaysAgo: 5
  }
];

type AutomationSeed = {
  id: string;
  name: string;
  trigger: Record<string, unknown>;
  conditions: Record<string, unknown>;
  actions: Record<string, unknown>;
  status: Automation["status"];
  last_run_at: string | null;
  createdDaysAgo: number;
  updatedDaysAgo: number;
};

const AUTOMATION_SEEDS: AutomationSeed[] = [
  {
    id: "99ec29a4-f4f5-428e-8bd9-f4c42a6b7001",
    name: "Low ROAS Campaign Alert",
    trigger: { event: "campaign_metrics_refreshed", cadence: "hourly" },
    conditions: { roasBelow: 1.8, spendAbove: 1500 },
    actions: { type: "notify_slack", channel: "growth-war-room", include: ["campaign_owner", "finance"] },
    status: "active",
    last_run_at: isoHoursAgo(2),
    createdDaysAgo: 75,
    updatedDaysAgo: 1
  },
  {
    id: "99ec29a4-f4f5-428e-8bd9-f4c42a6b7002",
    name: "Creator Follow-Up Sequence",
    trigger: { event: "match_status_changed", to: "invited" },
    conditions: { noReplyHours: 48 },
    actions: { type: "send_template", template: "nudge_v2", channel: "email" },
    status: "active",
    last_run_at: isoHoursAgo(10),
    createdDaysAgo: 54,
    updatedDaysAgo: 3
  },
  {
    id: "99ec29a4-f4f5-428e-8bd9-f4c42a6b7003",
    name: "Weekly Profit Digest",
    trigger: { event: "schedule", cron: "Mon 09:00" },
    conditions: { includeCampaigns: "all" },
    actions: { type: "email_report", recipients: ["owner", "finance"], format: "summary+anomalies" },
    status: "active",
    last_run_at: isoDaysAgo(5, 13),
    createdDaysAgo: 102,
    updatedDaysAgo: 5
  },
  {
    id: "99ec29a4-f4f5-428e-8bd9-f4c42a6b7004",
    name: "Auto-Hold Suspicious Payouts",
    trigger: { event: "payout_created" },
    conditions: { creatorRiskScoreAbove: 0.3, amountAbove: 2500 },
    actions: { type: "set_payout_status", status: "held" },
    status: "paused",
    last_run_at: isoDaysAgo(14, 12),
    createdDaysAgo: 140,
    updatedDaysAgo: 14
  },
  {
    id: "99ec29a4-f4f5-428e-8bd9-f4c42a6b7005",
    name: "Inbox Handoff Escalation",
    trigger: { event: "ai_reply_generated", channel: "support" },
    conditions: { handoffRecommended: true },
    actions: { type: "create_task", queue: "support_lead", priority: "high" },
    status: "active",
    last_run_at: isoHoursAgo(3),
    createdDaysAgo: 21,
    updatedDaysAgo: 0
  }
];

const THREAD_CHANNELS: Thread["channel"][] = ["whatsapp", "instagram", "email"];
const THREAD_STATUSES: Thread["status"][] = ["open", "open", "needs_handoff", "closed"];

type DemoRevenuePoint = {
  day: string;
  revenue: number;
  spend: number;
};

export type DemoTimelineItem = {
  id: string;
  title: string;
  detail: string;
  module: "campaigns" | "inbox" | "finance" | "automations";
  ts: string;
};

export type DemoBrandAsset = {
  id: string;
  type: "logo" | "palette" | "voice" | "template";
  name: string;
  updated_at: string;
  status: "approved" | "draft";
};

export type DemoAgencyClient = {
  id: string;
  name: string;
  vertical: string;
  mrr: number;
  health: "strong" | "watch" | "risk";
  campaignsLive: number;
  lastSyncAt: string;
};

export function getDemoCreators(): Creator[] {
  return CREATOR_SEEDS.map((seed) => ({
    id: seed.id,
    handle: seed.handle,
    platform: seed.platform,
    followers: seed.followers,
    engagement_rate: seed.engagement_rate,
    location: seed.location,
    languages: seed.languages,
    fraud_risk_score: seed.fraud_risk_score,
    verified: seed.verified,
    metadata: seed.metadata,
    created_at: isoDaysAgo(seed.createdDaysAgo, 14),
    updated_at: isoDaysAgo(Math.max(seed.createdDaysAgo - 8, 1), 17)
  })).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getDemoCreatorById(creatorId: string): Creator | null {
  return getDemoCreators().find((creator) => creator.id === creatorId) ?? null;
}

export function getDemoCampaigns(businessId: string): Campaign[] {
  return CAMPAIGN_SEEDS.map((seed) => ({
    id: seed.id,
    business_id: businessId,
    name: seed.name,
    objective: seed.objective,
    budget: seed.budget,
    commission_rate: seed.commission_rate,
    status: seed.status,
    start_at: isoDaysAgo(seed.startDaysAgo, 13),
    end_at: isoDaysFromNow(seed.endDaysFromNow, 20),
    brief: seed.brief,
    created_at: isoDaysAgo(seed.createdDaysAgo, 14),
    updated_at: isoDaysAgo(seed.updatedDaysAgo, 18)
  })).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export function getDemoCampaignById(businessId: string, campaignId: string): Campaign | null {
  return getDemoCampaigns(businessId).find((campaign) => campaign.id === campaignId) ?? null;
}

export function getDemoMatches(businessId: string): CampaignMatch[] {
  const creators = getDemoCreators();
  const campaigns = getDemoCampaigns(businessId);
  const creatorById = new Map(creators.map((creator) => [creator.id, creator]));
  const campaignById = new Map(campaigns.map((campaign) => [campaign.id, campaign]));
  const rows: CampaignMatch[] = [];

  for (const seed of MATCH_SEEDS) {
    const creator = creatorById.get(seed.creatorId);
    const campaign = campaignById.get(seed.campaignId);

    if (!creator || !campaign) {
      continue;
    }

    rows.push({
      id: seed.id,
      business_id: businessId,
      campaign_id: campaign.id,
      creator_id: creator.id,
      fit_score: seed.fit_score,
      rationale: seed.rationale,
      predicted_roi: seed.predicted_roi,
      status: seed.status,
      created_at: isoDaysAgo(seed.createdDaysAgo, 15),
      updated_at: isoDaysAgo(seed.updatedDaysAgo, 17),
      creator: {
        id: creator.id,
        handle: creator.handle,
        platform: creator.platform,
        followers: creator.followers,
        engagement_rate: creator.engagement_rate,
        verified: creator.verified
      }
    });
  }

  return rows.sort((a, b) => Number(b.fit_score ?? 0) - Number(a.fit_score ?? 0));
}

export function getDemoMatchesForCampaign(businessId: string, campaignId: string): CampaignMatch[] {
  return getDemoMatches(businessId).filter((match) => match.campaign_id === campaignId);
}

export function getDemoOrders(businessId: string): Order[] {
  const campaigns = getDemoCampaigns(businessId);
  const creators = getDemoCreators();
  const campaignCycle = campaigns.filter((campaign) => campaign.status !== "draft");
  const totals = [149, 189, 209, 259, 99, 179, 239, 129, 299, 159, 219, 269];
  const statuses: Order["status"][] = [
    "delivered",
    "delivered",
    "shipped",
    "placed",
    "returned",
    "cancelled",
    "delivered",
    "shipped"
  ];

  const rows: Order[] = [];

  for (let index = 0; index < 36; index += 1) {
    const campaign = campaignCycle[index % campaignCycle.length];
    const creator = creators[index % creators.length];
    const total = totals[index % totals.length];
    const status = statuses[index % statuses.length];
    const marginBase = [0.42, 0.34, 0.38, 0.31][index % 4];
    const marginEstimate =
      status === "returned"
        ? -Math.round(total * 0.4)
        : status === "cancelled"
          ? -Math.round(total * 0.2)
          : Math.round(total * marginBase);

    rows.push({
      id: generatedUuid("703df83a-8f2d-4ca0-a8bc-", index + 1),
      business_id: businessId,
      external_order_id: `EQ-2026-${(4200 + index).toString().padStart(5, "0")}`,
      customer_id: `cust_${(9000 + index).toString(16)}`,
      total,
      status,
      attributed_creator_id: status === "cancelled" ? null : creator.id,
      campaign_id: campaign.id,
      margin_estimate: marginEstimate,
      created_at: isoDaysAgo(35 - index, 16),
      updated_at: isoDaysAgo(35 - index, 18)
    });
  }

  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getDemoPayouts(businessId: string): Payout[] {
  const creators = getDemoCreators();
  const campaigns = getDemoCampaigns(businessId);
  const payoutAmounts = [1250, 980, 1560, 730, 2140, 890, 640, 1325, 1180, 1760];
  const statuses: Payout["status"][] = ["pending", "approved", "paid", "held", "failed", "pending", "paid"];

  return creators.slice(0, 10).map((creator, index) => ({
    id: generatedUuid("218b32e8-7b74-4565-8d89-", index + 1),
    business_id: businessId,
    creator_id: creator.id,
    campaign_id: campaigns[index % campaigns.length]?.id ?? null,
    amount: payoutAmounts[index],
    status: statuses[index % statuses.length],
    razorpay_ref: index % 3 === 0 ? `rzp_demo_${1400 + index}` : null,
    approved_by: index % 4 === 0 ? "8dfe4697-f5cc-4ae4-9af9-76c98d9da4a1" : null,
    created_at: isoDaysAgo(20 - index, 11),
    updated_at: isoDaysAgo(19 - index, 15)
  })).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getDemoPayoutById(businessId: string, payoutId: string): Payout | null {
  return getDemoPayouts(businessId).find((payout) => payout.id === payoutId) ?? null;
}

export function getDemoAutomations(businessId: string): Automation[] {
  return AUTOMATION_SEEDS.map((seed) => ({
    id: seed.id,
    business_id: businessId,
    name: seed.name,
    trigger: seed.trigger,
    conditions: seed.conditions,
    actions: seed.actions,
    status: seed.status,
    last_run_at: seed.last_run_at,
    created_at: isoDaysAgo(seed.createdDaysAgo, 13),
    updated_at: isoDaysAgo(seed.updatedDaysAgo, 16)
  })).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export function getDemoAutomationById(businessId: string, automationId: string): Automation | null {
  return getDemoAutomations(businessId).find((automation) => automation.id === automationId) ?? null;
}

export function getDemoThreads(businessId: string): Thread[] {
  return Array.from({ length: 10 }).map((_, index) => {
    const status = THREAD_STATUSES[index % THREAD_STATUSES.length];
    const channel = THREAD_CHANNELS[index % THREAD_CHANNELS.length];

    return {
      id: generatedUuid("0a404ef6-6e19-41fd-a6d7-", index + 1),
      business_id: businessId,
      channel,
      customer_id: `lead_${680 + index}`,
      status,
      last_message_at: isoHoursAgo((index + 1) * 4),
      created_at: isoDaysAgo(12 - Math.floor(index / 2), 14),
      updated_at: isoHoursAgo((index + 1) * 3)
    };
  }).sort((a, b) => (b.last_message_at ?? "").localeCompare(a.last_message_at ?? ""));
}

export function getDemoRevenueTrend(businessId: string): DemoRevenuePoint[] {
  const orders = getDemoOrders(businessId);
  const points: DemoRevenuePoint[] = [];

  for (let index = 13; index >= 0; index -= 1) {
    const date = new Date(DEMO_NOW.getTime() - index * DAY_IN_MS);
    const dayKey = date.toISOString().slice(0, 10);
    const dayOrders = orders.filter((order) => order.created_at.startsWith(dayKey));
    const revenue = dayOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
    const spend = Math.round(revenue * 0.44);

    points.push({
      day: dayKey,
      revenue,
      spend
    });
  }

  return points;
}

export function getDemoProfitAnalytics(businessId: string) {
  const orders = getDemoOrders(businessId);
  const revenueAttributed = orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const netProfit = orders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const byCampaignMap = new Map<string, { campaignId: string; revenue: number; profit: number }>();

  for (const order of orders) {
    const campaignId = order.campaign_id ?? "unattributed";
    const current = byCampaignMap.get(campaignId) ?? { campaignId, revenue: 0, profit: 0 };
    current.revenue += Number(order.total ?? 0);
    current.profit += Number(order.margin_estimate ?? 0);
    byCampaignMap.set(campaignId, current);
  }

  const byCampaign = Array.from(byCampaignMap.values()).sort((a, b) => b.revenue - a.revenue);
  const creatorCosts = Math.max(revenueAttributed - netProfit, 0);

  return {
    revenueAttributed,
    creatorCosts,
    netProfit,
    byCampaign
  };
}

export function getDemoTimeline(businessId: string): DemoTimelineItem[] {
  const campaigns = getDemoCampaigns(businessId);
  const automations = getDemoAutomations(businessId);
  const payouts = getDemoPayouts(businessId);
  const threads = getDemoThreads(businessId);

  return [
    {
      id: "timeline-1",
      title: "Spring Conversion Sprint crossed 2.8 ROAS",
      detail: "Budget pacing remains healthy for the next 9 days.",
      module: "campaigns",
      ts: campaigns[0]?.updated_at ?? isoHoursAgo(6)
    },
    {
      id: "timeline-2",
      title: "2 payouts are pending approval",
      detail: `Largest pending amount is ${payouts.find((item) => item.status === "pending")?.amount ?? 0}.`,
      module: "finance",
      ts: payouts[0]?.updated_at ?? isoHoursAgo(8)
    },
    {
      id: "timeline-3",
      title: "Inbox handoff requested on high-priority thread",
      detail: "AI detected complaint sentiment and flagged support lead.",
      module: "inbox",
      ts: threads[0]?.updated_at ?? isoHoursAgo(10)
    },
    {
      id: "timeline-4",
      title: "Low ROAS alert automation executed",
      detail: automations[0]?.name ?? "Automation executed successfully.",
      module: "automations",
      ts: automations[0]?.last_run_at ?? isoHoursAgo(12)
    }
  ];
}

export function getDemoBrandAssets(): DemoBrandAsset[] {
  return [
    {
      id: "brand-asset-01",
      type: "logo",
      name: "Primary Lockup (SVG)",
      updated_at: isoDaysAgo(3, 17),
      status: "approved"
    },
    {
      id: "brand-asset-02",
      type: "palette",
      name: "Conversion Palette v4",
      updated_at: isoDaysAgo(5, 16),
      status: "approved"
    },
    {
      id: "brand-asset-03",
      type: "voice",
      name: "Brand Voice Prompt Pack",
      updated_at: isoDaysAgo(1, 18),
      status: "draft"
    },
    {
      id: "brand-asset-04",
      type: "template",
      name: "UGC Brief Template",
      updated_at: isoDaysAgo(2, 15),
      status: "approved"
    }
  ];
}

export function getDemoAgencyClients(): DemoAgencyClient[] {
  return [
    {
      id: "client-101",
      name: "Northline Naturals",
      vertical: "Wellness",
      mrr: 12400,
      health: "strong",
      campaignsLive: 4,
      lastSyncAt: isoHoursAgo(3)
    },
    {
      id: "client-102",
      name: "Harbor Home",
      vertical: "Home Goods",
      mrr: 9800,
      health: "watch",
      campaignsLive: 3,
      lastSyncAt: isoHoursAgo(9)
    },
    {
      id: "client-103",
      name: "Atlas Fuel",
      vertical: "Sports Nutrition",
      mrr: 16700,
      health: "strong",
      campaignsLive: 5,
      lastSyncAt: isoHoursAgo(2)
    },
    {
      id: "client-104",
      name: "Kite & Oak",
      vertical: "Fashion",
      mrr: 7200,
      health: "risk",
      campaignsLive: 2,
      lastSyncAt: isoHoursAgo(18)
    }
  ];
}

export function getDemoBusinessSummary(businessId: string) {
  const campaigns = getDemoCampaigns(businessId);
  const orders = getDemoOrders(businessId);
  const payouts = getDemoPayouts(businessId);
  const automations = getDemoAutomations(businessId);
  const threads = getDemoThreads(businessId);
  const creators = getDemoCreators();

  const revenue = orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const margin = orders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const pendingPayouts = payouts.filter((payout) => payout.status === "pending").length;
  const liveCampaigns = campaigns.filter((campaign) => campaign.status === "live").length;
  const openThreads = threads.filter((thread) => thread.status !== "closed").length;
  const activeAutomations = automations.filter((automation) => automation.status === "active").length;

  return {
    revenue,
    margin,
    liveCampaigns,
    pendingPayouts,
    openThreads,
    activeAutomations,
    creators: creators.length
  };
}
