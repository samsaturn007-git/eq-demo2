import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireBusinessContext } from "@/lib/business-context";
import { jsonError } from "@/lib/api-helpers";
import { getDemoOrders } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerClient();
  const context = await requireBusinessContext(supabase, await cookies());

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const demoOrders = getDemoOrders(context.businessId);

  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      "id,business_id,external_order_id,customer_id,total,status,attributed_creator_id,campaign_id,margin_estimate,created_at,updated_at"
    )
    .eq("business_id", context.businessId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({
      orders: demoOrders,
      source: "demo",
      warning: error.message
    });
  }

  const liveOrders = orders ?? [];

  return NextResponse.json({
    orders: liveOrders.length > 0 ? liveOrders : demoOrders,
    source: liveOrders.length > 0 ? "live" : "demo"
  });
}
