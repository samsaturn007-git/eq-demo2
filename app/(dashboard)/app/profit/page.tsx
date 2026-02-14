import { InsightCard } from "@/components/ai/InsightCard";
import { ProfitWorkspace } from "@/components/profit/ProfitWorkspace";
import { formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign, Order } from "@/lib/types";

type ProfitByCampaign = { campaignId: string; revenue: number; profit: number };

type ProfitPageProps = {
  searchParams?: {
    from?: string;
    to?: string;
  };
};

function normalizeDateInput(input: string | undefined, fallback: Date) {
  if (!input) return fallback;
  const parsed = new Date(`${input}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed;
}

export default async function ProfitPage({ searchParams }: ProfitPageProps) {
  const defaultTo = new Date();
  defaultTo.setUTCHours(23, 59, 59, 999);
  const defaultFrom = new Date(defaultTo);
  defaultFrom.setUTCDate(defaultTo.getUTCDate() - 29);
  defaultFrom.setUTCHours(0, 0, 0, 0);

  const fromDate = normalizeDateInput(searchParams?.from, defaultFrom);
  const toDate = normalizeDateInput(searchParams?.to, defaultTo);
  toDate.setUTCHours(23, 59, 59, 999);

  const [orderResult, campaignResult] = await Promise.all([
    apiGet<{ orders: Order[] }>("/api/orders"),
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns")
  ]);

  const orders = orderResult.data?.orders ?? [];
  const campaigns = campaignResult.data?.campaigns ?? [];

  const filteredOrders = orders.filter((order) => {
    const createdAt = new Date(order.created_at);
    return createdAt >= fromDate && createdAt <= toDate;
  });

  const revenueAttributed = filteredOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const netProfit = filteredOrders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const creatorCosts = Math.max(revenueAttributed - netProfit, 0);

  const byCampaignMap = new Map<string, { revenue: number; profit: number }>();

  for (const order of filteredOrders) {
    const campaignId = order.campaign_id ?? "unattributed";
    const existing = byCampaignMap.get(campaignId) ?? { revenue: 0, profit: 0 };
    existing.revenue += Number(order.total ?? 0);
    existing.profit += Number(order.margin_estimate ?? 0);
    byCampaignMap.set(campaignId, existing);
  }

  const byCampaign: ProfitByCampaign[] = Array.from(byCampaignMap.entries())
    .map(([campaignId, totals]) => ({
      campaignId,
      revenue: totals.revenue,
      profit: totals.profit
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const marginRate = revenueAttributed > 0 ? netProfit / revenueAttributed : 0;
  const costRatio = revenueAttributed > 0 ? creatorCosts / revenueAttributed : 0;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Finance</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Financial Intelligence</h2>
        <p className="mt-1 text-[13px] text-slate-500">Forecasting, budget pacing, and P&L visibility across campaign performance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Revenue Attributed" valueNumber={revenueAttributed} valueFormat="currency" hint={`${filteredOrders.length} orders in selected range`} />
        <InsightCard title="Creator Costs" valueNumber={creatorCosts} valueFormat="currency" hint={`Cost ratio: ${formatPercent(costRatio, 1)}`} />
        <InsightCard title="Net Profit" valueNumber={netProfit} valueFormat="currency" hint={`Margin rate: ${formatPercent(marginRate, 1)}`} trend={marginRate > 0.3 ? "Healthy margin" : undefined} />
        <InsightCard title="Campaigns" valueNumber={byCampaign.length} valueFormat="number" hint="Contributing campaigns with attributed revenue." />
      </div>

      <ProfitWorkspace
        revenueAttributed={revenueAttributed}
        creatorCosts={creatorCosts}
        netProfit={netProfit}
        byCampaign={byCampaign}
        campaigns={campaigns}
      />
    </section>
  );
}
