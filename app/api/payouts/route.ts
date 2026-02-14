import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireBusinessContext } from "@/lib/business-context";
import { jsonError, parseJson } from "@/lib/api-helpers";
import { getDemoPayoutById, getDemoPayouts } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

const ApprovePayoutSchema = z.object({
  payoutId: z.string().uuid()
});

export async function GET() {
  const supabase = await createServerClient();
  const context = await requireBusinessContext(supabase, await cookies());

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const demoPayouts = getDemoPayouts(context.businessId);

  const { data: payouts, error } = await supabase
    .from("payouts")
    .select("id,business_id,creator_id,campaign_id,amount,status,razorpay_ref,approved_by,created_at,updated_at")
    .eq("business_id", context.businessId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({
      payouts: demoPayouts,
      source: "demo",
      warning: error.message
    });
  }

  const livePayouts = payouts ?? [];
  return NextResponse.json({
    payouts: livePayouts.length > 0 ? livePayouts : demoPayouts,
    source: livePayouts.length > 0 ? "live" : "demo"
  });
}

export async function POST(request: Request) {
  const supabase = await createServerClient();
  const context = await requireBusinessContext(supabase, await cookies());

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const parsed = await parseJson(request, ApprovePayoutSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const demoPayout = getDemoPayoutById(context.businessId, parsed.data.payoutId);

  const { data: payout, error } = await supabase
    .from("payouts")
    .update({
      status: "approved",
      approved_by: context.userId
    })
    .eq("id", parsed.data.payoutId)
    .eq("business_id", context.businessId)
    .select("id,status,approved_by")
    .maybeSingle();

  if (error) {
    if (demoPayout) {
      return NextResponse.json({
        payout: {
          id: demoPayout.id,
          status: "approved",
          approved_by: context.userId
        },
        persisted: false,
        source: "demo",
        warning: error.message
      });
    }

    return jsonError("Failed to approve payout", 400, error.message);
  }

  if (!payout) {
    if (demoPayout) {
      return NextResponse.json({
        payout: {
          id: demoPayout.id,
          status: "approved",
          approved_by: context.userId
        },
        persisted: false,
        source: "demo"
      });
    }

    return jsonError("Payout not found", 404);
  }

  return NextResponse.json({ payout, persisted: true, source: "live" });
}
