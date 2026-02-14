import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";

type ProfitByCampaign = { campaignId: string; revenue: number; profit: number };
type ProfitPayload = { revenueAttributed: number; creatorCosts: number; netProfit: number; byCampaign: ProfitByCampaign[] };

export default async function ProfitPage() {
  const result = await apiGet<ProfitPayload>("/api/analytics/profit");
  const revenueAttributed = result.data?.revenueAttributed ?? 0;
  const creatorCosts = result.data?.creatorCosts ?? 0;
  const netProfit = result.data?.netProfit ?? 0;
  const byCampaign = result.data?.byCampaign ?? [];
  const marginRate = revenueAttributed > 0 ? netProfit / revenueAttributed : 0;
  const costRatio = revenueAttributed > 0 ? creatorCosts / revenueAttributed : 0;

  const rows = byCampaign.map((row) => ({
    campaign: row.campaignId === "unattributed" ? "Unattributed" : row.campaignId.slice(0, 12),
    revenue: <span className="font-medium">{formatCurrency(row.revenue)}</span>,
    profit: <span className={`font-medium ${row.profit < 0 ? "text-rose-600" : "text-emerald-600"}`}>{formatCurrency(row.profit)}</span>,
    margin: formatPercent(row.revenue > 0 ? row.profit / row.revenue : 0, 1)
  }));

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Finance</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Profit Intelligence</h2>
        <p className="mt-1 text-[13px] text-slate-500">Financial health across attributed revenue, creator costs, and campaign contribution.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Revenue Attributed" value={formatCurrency(revenueAttributed)} hint={result.error ? `Fallback: ${result.error}` : "Orders total attributed to campaigns"} />
        <InsightCard title="Creator Costs" value={formatCurrency(creatorCosts)} hint={`Cost ratio: ${formatPercent(costRatio, 1)}`} />
        <InsightCard title="Net Profit" value={formatCurrency(netProfit)} hint={`Margin rate: ${formatPercent(marginRate, 1)}`} trend={marginRate > 0.3 ? "Healthy margin" : undefined} />
        <InsightCard title="Campaigns" value={String(byCampaign.length)} hint="Contributing campaigns with attributed revenue." />
      </div>

      {/* Profit Breakdown Visual */}
      <Card className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Financial Breakdown</p>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
            <p className="text-[12px] text-slate-500">Gross Revenue</p>
            <p className="text-xl font-semibold text-ink">{formatCurrency(revenueAttributed)}</p>
            <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-white/5">
              <div className="h-1.5 rounded-full bg-blue-500/60" style={{ width: "100%" }} />
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
            <p className="text-[12px] text-slate-500">Creator Costs</p>
            <p className="text-xl font-semibold text-ink">{formatCurrency(creatorCosts)}</p>
            <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-white/5">
              <div className="h-1.5 rounded-full bg-amber-500/60" style={{ width: `${Math.min(costRatio * 100, 100)}%` }} />
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
            <p className="text-[12px] text-slate-500">Net Profit</p>
            <p className={`text-xl font-semibold ${netProfit >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{formatCurrency(netProfit)}</p>
            <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-white/5">
              <div className="h-1.5 rounded-full bg-emerald-500/60" style={{ width: `${Math.min(marginRate * 100, 100)}%` }} />
            </div>
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Profit by Campaign</h3>
        <Badge variant="neutral">{byCampaign.length} campaigns</Badge>
      </div>
      <Table
        columns={[
          { key: "campaign", label: "Campaign" },
          { key: "revenue", label: "Revenue" },
          { key: "profit", label: "Profit" },
          { key: "margin", label: "Margin" }
        ]}
        rows={rows}
        emptyMessage="No order data yet."
      />
    </section>
  );
}
