import { InsightCard } from "@/components/ai/InsightCard";
import { Table } from "@/components/ui/Table";
import { formatCurrency } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";

type ProfitByCampaign = {
  campaignId: string;
  revenue: number;
  profit: number;
};

type ProfitPayload = {
  revenueAttributed: number;
  creatorCosts: number;
  netProfit: number;
  byCampaign: ProfitByCampaign[];
};

export default async function ProfitPage() {
  const result = await apiGet<ProfitPayload>("/api/analytics/profit");

  const revenueAttributed = result.data?.revenueAttributed ?? 0;
  const creatorCosts = result.data?.creatorCosts ?? 0;
  const netProfit = result.data?.netProfit ?? 0;
  const byCampaign = result.data?.byCampaign ?? [];
  const marginRate = revenueAttributed > 0 ? netProfit / revenueAttributed : 0;

  const rows = byCampaign.map((row) => ({
    campaign: row.campaignId === "unattributed" ? "Unattributed" : row.campaignId,
    revenue: formatCurrency(row.revenue),
    profit: formatCurrency(row.profit)
  }));

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Profit Intelligence</h2>
        <p className="mt-1 text-sm text-slate-600">Financial health across attributed revenue, creator costs, and campaign contribution.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard
          title="Revenue Attributed"
          value={formatCurrency(revenueAttributed)}
          hint={result.error ? `Fallback active: ${result.error}` : "Orders total attributed to campaigns"}
        />
        <InsightCard title="Creator Costs" value={formatCurrency(creatorCosts)} hint="Estimated partner payouts and incentives." />
        <InsightCard title="Net Profit" value={formatCurrency(netProfit)} hint={`Margin rate ${(marginRate * 100).toFixed(1)}%`} />
      </div>

      <h3 className="text-lg font-semibold text-ink">Profit by Campaign</h3>
      <Table
        columns={[
          { key: "campaign", label: "Campaign" },
          { key: "revenue", label: "Revenue" },
          { key: "profit", label: "Profit" }
        ]}
        rows={rows}
        emptyMessage="No order data yet."
      />
    </section>
  );
}
