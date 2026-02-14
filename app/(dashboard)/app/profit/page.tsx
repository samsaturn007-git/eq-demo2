import { InsightCard } from "@/components/ai/InsightCard";
import { ProfitWorkspace } from "@/components/profit/ProfitWorkspace";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign } from "@/lib/types";

type ProfitByCampaign = { campaignId: string; revenue: number; profit: number };
type ProfitPayload = { revenueAttributed: number; creatorCosts: number; netProfit: number; byCampaign: ProfitByCampaign[] };

export default async function ProfitPage() {
  const [profitResult, campaignResult] = await Promise.all([
    apiGet<ProfitPayload>("/api/analytics/profit"),
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns")
  ]);

  const revenueAttributed = profitResult.data?.revenueAttributed ?? 0;
  const creatorCosts = profitResult.data?.creatorCosts ?? 0;
  const netProfit = profitResult.data?.netProfit ?? 0;
  const byCampaign = profitResult.data?.byCampaign ?? [];
  const campaigns = campaignResult.data?.campaigns ?? [];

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
        <InsightCard title="Revenue Attributed" value={formatCurrency(revenueAttributed)} hint={profitResult.error ? `Fallback: ${profitResult.error}` : "Orders total attributed to campaigns"} />
        <InsightCard title="Creator Costs" value={formatCurrency(creatorCosts)} hint={`Cost ratio: ${formatPercent(costRatio, 1)}`} />
        <InsightCard title="Net Profit" value={formatCurrency(netProfit)} hint={`Margin rate: ${formatPercent(marginRate, 1)}`} trend={marginRate > 0.3 ? "Healthy margin" : undefined} />
        <InsightCard title="Campaigns" value={String(byCampaign.length)} hint="Contributing campaigns with attributed revenue." />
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
