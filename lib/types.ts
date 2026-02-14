export type CampaignStatus = "draft" | "recruiting" | "live" | "completed" | "paused";

export type Campaign = {
  id: string;
  business_id: string;
  name: string | null;
  objective: string | null;
  budget: number | null;
  commission_rate: number | null;
  status: CampaignStatus;
  start_at: string | null;
  end_at: string | null;
  brief: string | null;
  created_at: string;
  updated_at: string;
};

export type Creator = {
  id: string;
  handle: string | null;
  platform: string | null;
  followers: number | null;
  engagement_rate: number | null;
  location: string | null;
  languages: string[];
  fraud_risk_score: number;
  verified: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type ThreadChannel = "whatsapp" | "instagram" | "email";
export type ThreadStatus = "open" | "closed" | "needs_handoff";

export type Thread = {
  id: string;
  business_id: string;
  channel: ThreadChannel | null;
  customer_id: string | null;
  status: ThreadStatus;
  last_message_at: string | null;
  created_at: string;
  updated_at: string;
};

export type CampaignMatch = {
  id: string;
  business_id: string;
  campaign_id: string;
  creator_id: string;
  fit_score: number | null;
  rationale: string | null;
  predicted_roi: number | null;
  status: string;
  created_at: string;
  updated_at: string;
  creator?: Pick<Creator, "id" | "handle" | "platform" | "followers" | "engagement_rate" | "verified"> | null;
};

export type AutomationStatus = "active" | "paused";

export type Automation = {
  id: string;
  business_id: string;
  name: string | null;
  trigger: Record<string, unknown>;
  conditions: Record<string, unknown>;
  actions: Record<string, unknown>;
  status: AutomationStatus;
  last_run_at: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderStatus = "placed" | "shipped" | "delivered" | "returned" | "cancelled";

export type Order = {
  id: string;
  business_id: string;
  external_order_id: string | null;
  customer_id: string | null;
  total: number | null;
  status: OrderStatus;
  attributed_creator_id: string | null;
  campaign_id: string | null;
  margin_estimate: number | null;
  created_at: string;
  updated_at: string;
};

export type PayoutStatus = "pending" | "approved" | "paid" | "failed" | "held";

export type Payout = {
  id: string;
  business_id: string;
  creator_id: string | null;
  campaign_id: string | null;
  amount: number | null;
  status: PayoutStatus;
  razorpay_ref: string | null;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
};
