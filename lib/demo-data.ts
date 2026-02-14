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
    handle: "@fitwithriya",
    platform: "instagram",
    followers: 124000,
    engagement_rate: 0.043,
    location: "Austin, TX",
    languages: ["en", "es"],
    fraud_risk_score: 0.08,
    verified: true,
    metadata: { niche: "fitness", audienceAge: "22-35", avgStoryViews: 43000 },
    createdDaysAgo: 120
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0102",
    handle: "@brooklyn.bites",
    platform: "instagram",
    followers: 88000,
    engagement_rate: 0.057,
    location: "Brooklyn, NY",
    languages: ["en"],
    fraud_risk_score: 0.06,
    verified: true,
    metadata: { niche: "food", avgReelsViews: 92000 },
    createdDaysAgo: 90
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0103",
    handle: "@finance.by.noah",
    platform: "youtube",
    followers: 216000,
    engagement_rate: 0.038,
    location: "Chicago, IL",
    languages: ["en"],
    fraud_risk_score: 0.12,
    verified: true,
    metadata: { niche: "finance", avgVideoViews: 145000 },
    createdDaysAgo: 180
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0104",
    handle: "@cozy.home.lab",
    platform: "tiktok",
    followers: 345000,
    engagement_rate: 0.061,
    location: "Portland, OR",
    languages: ["en"],
    fraud_risk_score: 0.11,
    verified: true,
    metadata: { niche: "home", avgVideoViews: 270000 },
    createdDaysAgo: 140
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0105",
    handle: "@wellness.jules",
    platform: "instagram",
    followers: 76000,
    engagement_rate: 0.049,
    location: "San Diego, CA",
    languages: ["en"],
    fraud_risk_score: 0.07,
    verified: false,
    metadata: { niche: "wellness", avgComments: 180 },
    createdDaysAgo: 60
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0106",
    handle: "@trailmode",
    platform: "youtube",
    followers: 132000,
    engagement_rate: 0.029,
    location: "Denver, CO",
    languages: ["en"],
    fraud_risk_score: 0.13,
    verified: false,
    metadata: { niche: "outdoor", avgWatchTime: "5m 20s" },
    createdDaysAgo: 150
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0107",
    handle: "@stylewithamy",
    platform: "tiktok",
    followers: 201000,
    engagement_rate: 0.054,
    location: "Los Angeles, CA",
    languages: ["en", "ko"],
    fraud_risk_score: 0.09,
    verified: true,
    metadata: { niche: "fashion", avgClicksPerVideo: 1400 },
    createdDaysAgo: 100
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0108",
    handle: "@dailydadhacks",
    platform: "instagram",
    followers: 53000,
    engagement_rate: 0.046,
    location: "Tampa, FL",
    languages: ["en"],
    fraud_risk_score: 0.05,
    verified: false,
    metadata: { niche: "parenting", avgSaves: 1100 },
    createdDaysAgo: 30
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0109",
    handle: "@latina.tech.tips",
    platform: "youtube",
    followers: 94000,
    engagement_rate: 0.033,
    location: "Miami, FL",
    languages: ["en", "es"],
    fraud_risk_score: 0.1,
    verified: true,
    metadata: { niche: "tech", avgCTR: 0.072 },
    createdDaysAgo: 75
  },
  {
    id: "2db0d372-441e-4f04-95f2-80e5a53f0110",
    handle: "@minimal.money",
    platform: "tiktok",
    followers: 147000,
    engagement_rate: 0.041,
    location: "Seattle, WA",
    languages: ["en"],
    fraud_risk_score: 0.14,
    verified: false,
    metadata: { niche: "personal_finance", avgShares: 820 },
    createdDaysAgo: 95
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
    name: "Spring Conversion Sprint",
    objective: "Lift paid-social assisted revenue from creator touchpoints by 18%.",
    budget: 86000,
    commission_rate: 0.16,
    status: "live",
    startDaysAgo: 21,
    endDaysFromNow: 10,
    brief: "Fast-turn content with creator whitelisting and paid amplification.",
    createdDaysAgo: 40,
    updatedDaysAgo: 1
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81002",
    name: "Creator UGC Pipeline Q2",
    objective: "Generate 140 reusable UGC assets for PDP and lifecycle campaigns.",
    budget: 54000,
    commission_rate: 0.11,
    status: "recruiting",
    startDaysAgo: 5,
    endDaysFromNow: 45,
    brief: "Brief-in-box workflow to source product-centric clips every week.",
    createdDaysAgo: 18,
    updatedDaysAgo: 2
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81003",
    name: "Holiday Waitlist Engine",
    objective: "Acquire high-intent waitlist subscribers before product drop.",
    budget: 120000,
    commission_rate: 0.14,
    status: "draft",
    startDaysAgo: -8,
    endDaysFromNow: 78,
    brief: "Incentivized creator referrals with segmented landing pages.",
    createdDaysAgo: 7,
    updatedDaysAgo: 1
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81004",
    name: "Evergreen Affiliate Core",
    objective: "Stabilize weekly attribution through always-on affiliates.",
    budget: 70000,
    commission_rate: 0.2,
    status: "live",
    startDaysAgo: 63,
    endDaysFromNow: 120,
    brief: "Mix of macro creators and long-tail partners with tiered rewards.",
    createdDaysAgo: 90,
    updatedDaysAgo: 0
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81005",
    name: "Retention Storytelling Series",
    objective: "Raise repeat purchase rate through customer journey narratives.",
    budget: 39000,
    commission_rate: 0.09,
    status: "paused",
    startDaysAgo: 33,
    endDaysFromNow: 22,
    brief: "Audience warmup sequence with creator-led product rituals.",
    createdDaysAgo: 55,
    updatedDaysAgo: 5
  },
  {
    id: "fd49c5dc-ebf3-46f6-90e5-8b2132c81006",
    name: "New Market Test - Southwest",
    objective: "Validate CAC in AZ, NV, and NM with localized creators.",
    budget: 44000,
    commission_rate: 0.13,
    status: "completed",
    startDaysAgo: 102,
    endDaysFromNow: -20,
    brief: "Two-wave localized creator test using geo-targeted discount codes.",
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
    fit_score: 0.93,
    rationale: "Consistent conversion-focused fitness storytelling and high save rate.",
    predicted_roi: 3.8,
    status: "accepted",
    createdDaysAgo: 18,
    updatedDaysAgo: 2
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c102",
    campaignId: CAMPAIGN_SEEDS[0].id,
    creatorId: CREATOR_SEEDS[6].id,
    fit_score: 0.84,
    rationale: "Fashion audience overlap with product aesthetic and female demo.",
    predicted_roi: 2.9,
    status: "posted",
    createdDaysAgo: 15,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c103",
    campaignId: CAMPAIGN_SEEDS[1].id,
    creatorId: CREATOR_SEEDS[4].id,
    fit_score: 0.9,
    rationale: "Strong UGC cadence and repeat collaboration history.",
    predicted_roi: 3.2,
    status: "invited",
    createdDaysAgo: 6,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c104",
    campaignId: CAMPAIGN_SEEDS[1].id,
    creatorId: CREATOR_SEEDS[7].id,
    fit_score: 0.78,
    rationale: "Growing parenting community with high trust and reply volume.",
    predicted_roi: 2.1,
    status: "suggested",
    createdDaysAgo: 4,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c105",
    campaignId: CAMPAIGN_SEEDS[4].id,
    creatorId: CREATOR_SEEDS[9].id,
    fit_score: 0.74,
    rationale: "Personal finance framing matches retention push messaging.",
    predicted_roi: 1.9,
    status: "submitted",
    createdDaysAgo: 28,
    updatedDaysAgo: 7
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c106",
    campaignId: CAMPAIGN_SEEDS[5].id,
    creatorId: CREATOR_SEEDS[5].id,
    fit_score: 0.81,
    rationale: "Regional fit and strong completion rates in long-form content.",
    predicted_roi: 2.4,
    status: "approved",
    createdDaysAgo: 85,
    updatedDaysAgo: 24
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c107",
    campaignId: CAMPAIGN_SEEDS[3].id,
    creatorId: CREATOR_SEEDS[2].id,
    fit_score: 0.88,
    rationale: "High-intent finance audience with mature affiliate behavior.",
    predicted_roi: 4.1,
    status: "posted",
    createdDaysAgo: 44,
    updatedDaysAgo: 1
  },
  {
    id: "6ff1e60d-72d7-4f34-b6f9-e8d08312c108",
    campaignId: CAMPAIGN_SEEDS[3].id,
    creatorId: CREATOR_SEEDS[8].id,
    fit_score: 0.79,
    rationale: "Bilingual audience unlocks regional test segments.",
    predicted_roi: 2.6,
    status: "accepted",
    createdDaysAgo: 35,
    updatedDaysAgo: 2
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
