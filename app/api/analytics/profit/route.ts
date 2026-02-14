import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireBusinessContext } from "@/lib/business-context";
import { jsonError } from "@/lib/api-helpers";
import { getDemoProfitAnalytics } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

type ProfitByCampaign = {
  campaignId: string;
  revenue: number;
  profit: number;
};

export async function GET() {
  const supabase = await createServerClient();
  const context = await requireBusinessContext(supabase, await cookies());

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const demoProfit = getDemoProfitAnalytics(context.businessId);

  const { data: orders, error } = await supabase
    .from("orders")
    .select("campaign_id,total,margin_estimate")
    .eq("business_id", context.businessId);

  if (error) {
    return NextResponse.json({
      ...demoProfit,
      source: "demo",
      warning: error.message
    });
  }

  const rows = orders ?? [];
  if (rows.length === 0) {
    return NextResponse.json({
      ...demoProfit,
      source: "demo"
    });
  }

  const revenueAttributed = rows.reduce((sum, row) => sum + Number(row.total ?? 0), 0);
  const netProfit = rows.reduce((sum, row) => sum + Number(row.margin_estimate ?? 0), 0);

  const byCampaignMap = new Map<string, ProfitByCampaign>();

  for (const row of rows) {
    const campaignId = row.campaign_id ?? "unattributed";
    const current = byCampaignMap.get(campaignId) ?? {
      campaignId,
      revenue: 0,
      profit: 0
    };

    current.revenue += Number(row.total ?? 0);
    current.profit += Number(row.margin_estimate ?? 0);

    byCampaignMap.set(campaignId, current);
  }

  const byCampaign = Array.from(byCampaignMap.values()).sort((a, b) => b.revenue - a.revenue);
  const creatorCosts = Math.max(revenueAttributed - netProfit, 0);

  return NextResponse.json({
    revenueAttributed,
    creatorCosts,
    netProfit,
    byCampaign,
    source: "live"
  });
}
