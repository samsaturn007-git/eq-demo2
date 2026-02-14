import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireBusinessContext } from "@/lib/business-context";
import { jsonError, parseJson } from "@/lib/api-helpers";
import { getDemoCampaigns } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

const CreateCampaignSchema = z.object({
  name: z.string().trim().min(2).max(160),
  objective: z.string().trim().max(600).optional(),
  budget: z.coerce.number().nonnegative().optional(),
  commission_rate: z.coerce.number().nonnegative().optional()
});

export async function GET() {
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

  const demoCampaigns = getDemoCampaigns(businessId);

  const { data: campaigns, error } = await supabase
    .from("campaigns")
    .select("id,business_id,name,objective,budget,commission_rate,status,start_at,end_at,brief,created_at,updated_at")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({
      campaigns: demoCampaigns,
      source: "demo",
      warning: error.message
    });
  }

  const liveCampaigns = campaigns ?? [];
  return NextResponse.json({
    campaigns: liveCampaigns.length > 0 ? liveCampaigns : demoCampaigns,
    source: liveCampaigns.length > 0 ? "live" : "demo"
  });
}

export async function POST(request: Request) {
  const supabase = await createServerClient();
  const cookieStore = await cookies();
  const context = await requireBusinessContext(supabase, cookieStore);

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const parsed = await parseJson(request, CreateCampaignSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const businessId = context.businessId;

  if (!businessId) {
    return jsonError("Business context required", 409);
  }

  const { data: campaign, error } = await supabase
    .from("campaigns")
    .insert({
      business_id: businessId,
      name: parsed.data.name,
      objective: parsed.data.objective ?? null,
      budget: parsed.data.budget ?? null,
      commission_rate: parsed.data.commission_rate ?? null
    })
    .select("id,business_id,name,objective,budget,commission_rate,status,start_at,end_at,brief,created_at,updated_at")
    .single();

  if (error || !campaign) {
    const now = new Date().toISOString();
    const demoCampaign = {
      id: crypto.randomUUID(),
      business_id: businessId,
      name: parsed.data.name,
      objective: parsed.data.objective ?? null,
      budget: parsed.data.budget ?? null,
      commission_rate: parsed.data.commission_rate ?? null,
      status: "draft" as const,
      start_at: null,
      end_at: null,
      brief: "Created in demo mode. Persisting to Supabase was skipped.",
      created_at: now,
      updated_at: now
    };

    return NextResponse.json(
      {
        campaign: demoCampaign,
        persisted: false,
        source: "demo",
        warning: error?.message ?? "Database insert failed."
      },
      { status: 201 }
    );
  }

  return NextResponse.json({ campaign, persisted: true, source: "live" }, { status: 201 });
}
