import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireBusinessContext } from "@/lib/business-context";
import { jsonError, parseJson } from "@/lib/api-helpers";
import { getDemoCampaignById, getDemoMatchesForCampaign } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

const ParamsSchema = z.object({
  campaignId: z.string().uuid()
});

type RouteParams = {
  params: {
    campaignId: string;
  };
};

export async function GET(_: Request, { params }: RouteParams) {
  const paramsResult = ParamsSchema.safeParse(params);

  if (!paramsResult.success) {
    return jsonError("Invalid campaignId", 400, paramsResult.error.flatten());
  }

  const supabase = await createServerClient();
  const cookieStore = await cookies();
  const context = await requireBusinessContext(supabase, cookieStore);

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const businessId = context.businessId;

  if (!businessId) {
    return jsonError("Business context required", 409);
  }

  const demoCampaign = getDemoCampaignById(businessId, paramsResult.data.campaignId);
  const demoMatches = getDemoMatchesForCampaign(businessId, paramsResult.data.campaignId);

  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .select("id,business_id,name,objective,budget,commission_rate,status,start_at,end_at,brief,created_at,updated_at")
    .eq("id", paramsResult.data.campaignId)
    .eq("business_id", businessId)
    .maybeSingle();

  if (campaignError) {
    if (demoCampaign) {
      return NextResponse.json({
        campaign: demoCampaign,
        matches: demoMatches,
        source: "demo",
        warning: campaignError.message
      });
    }

    return jsonError("Failed to load campaign", 400, campaignError.message);
  }

  if (!campaign) {
    if (demoCampaign) {
      return NextResponse.json({
        campaign: demoCampaign,
        matches: demoMatches,
        source: "demo"
      });
    }

    return jsonError("Campaign not found", 404);
  }

  const { data: matches, error: matchesError } = await supabase
    .from("matches")
    .select(
      "id,business_id,campaign_id,creator_id,fit_score,rationale,predicted_roi,status,created_at,updated_at,creator:creators(id,handle,platform,followers,engagement_rate,verified)"
    )
    .eq("business_id", businessId)
    .eq("campaign_id", campaign.id)
    .order("created_at", { ascending: false });

  if (matchesError) {
    return NextResponse.json({
      campaign,
      matches: demoMatches,
      source: "demo",
      warning: matchesError.message
    });
  }

  const liveMatches = matches ?? [];

  return NextResponse.json({
    campaign,
    matches: liveMatches.length > 0 ? liveMatches : demoMatches,
    source: liveMatches.length > 0 ? "live" : "demo"
  });
}

const UpdateCampaignSchema = z
  .object({
    status: z.enum(["draft", "recruiting", "live", "paused", "completed"]).optional(),
    name: z.string().trim().min(2).max(160).optional(),
    objective: z.string().trim().max(600).optional(),
    budget: z.number().nonnegative().optional(),
    commission_rate: z.number().nonnegative().optional(),
    start_at: z.string().datetime().nullable().optional(),
    end_at: z.string().datetime().nullable().optional(),
    brief: z.string().optional()
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: "At least one field must be updated"
  });

export async function PATCH(request: Request, { params }: RouteParams) {
  const paramsResult = ParamsSchema.safeParse(params);

  if (!paramsResult.success) {
    return jsonError("Invalid campaignId", 400, paramsResult.error.flatten());
  }

  const supabase = await createServerClient();
  const cookieStore = await cookies();
  const context = await requireBusinessContext(supabase, cookieStore);

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const parsed = await parseJson(request, UpdateCampaignSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const businessId = context.businessId;
  const demoCampaign = getDemoCampaignById(businessId, paramsResult.data.campaignId);

  const { data, error } = await supabase
    .from("campaigns")
    .update(parsed.data)
    .eq("id", paramsResult.data.campaignId)
    .eq("business_id", businessId)
    .select("id,business_id,name,objective,budget,commission_rate,status,start_at,end_at,brief,created_at,updated_at")
    .maybeSingle();

  if (error || !data) {
    if (demoCampaign) {
      return NextResponse.json({
        campaign: {
          ...demoCampaign,
          ...parsed.data,
          updated_at: new Date().toISOString()
        },
        source: "demo",
        persisted: false,
        warning: error?.message ?? "Campaign update unavailable"
      });
    }

    return jsonError("Failed to update campaign", 400, error?.message ?? "Update failed");
  }

  return NextResponse.json({
    campaign: data,
    source: "live",
    persisted: true
  });
}
