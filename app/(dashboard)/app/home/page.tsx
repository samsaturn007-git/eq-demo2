import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { getDemoTimeline } from "@/lib/demo-data";
import { formatCompactNumber, formatCurrency, formatPercent } from "@/lib/formatting";
import { requireBusinessContextForPage } from "@/lib/page-context";
import { apiGet } from "@/lib/server-api";
import type { Automation, Campaign, Order, Payout, Thread } from "@/lib/types";

export default async function HomePage() {
  const { businessId } = await requireBusinessContextForPage();

  const [campaignResult, orderResult, payoutResult, threadResult, automationResult] = await Promise.all([
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns"),
    apiGet<{ orders: Order[] }>("/api/orders"),
    apiGet<{ payouts: Payout[] }>("/api/payouts"),
    apiGet<{ threads: Thread[] }>("/api/inbox/threads"),
    apiGet<{ automations: Automation[] }>("/api/automations")
  ]);

  const campaigns = campaignResult.data?.campaigns ?? [];
  const orders = orderResult.data?.orders ?? [];
  const payouts = payoutResult.data?.payouts ?? [];
  const threads = threadResult.data?.threads ?? [];
  const automations = automationResult.data?.automations ?? [];
  const timeline = getDemoTimeline(businessId);

  const liveCampaigns = campaigns.filter((campaign) => campaign.status === "live").length;
  const activeAutomations = automations.filter((automation) => automation.status === "active").length;
  const openThreads = threads.filter((thread) => thread.status !== "closed").length;
  const pendingPayouts = payouts.filter((payout) => payout.status === "pending").length;
  const revenue = orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const margin = orders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const marginRate = revenue > 0 ? margin / revenue : 0;

  const campaignRevenueMap = new Map<string, number>();
  for (const order of orders) {
    const key = order.campaign_id ?? "unknown";
    campaignRevenueMap.set(key, (campaignRevenueMap.get(key) ?? 0) + Number(order.total ?? 0));
  }

  const campaignHealth = campaigns
    .map((campaign) => {
      const attributedRevenue = campaignRevenueMap.get(campaign.id) ?? 0;
      const budget = Number(campaign.budget ?? 0);
      const utilization = budget > 0 ? Math.min((attributedRevenue / budget) * 100, 100) : 0;
      return {
        id: campaign.id,
        name: campaign.name ?? "Untitled campaign",
        status: campaign.status,
        revenue: attributedRevenue,
        utilization
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Revenue Command Dashboard</h2>
          <p className="mt-1 text-sm text-slate-600">Unified performance view across creators, campaigns, ops, and finance.</p>
        </div>
        <Badge variant="info">Demo Ready</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard
          title="Attributed Revenue"
          value={formatCurrency(revenue)}
          hint="Latest order-linked revenue across campaigns."
          trend="+12.4% vs last period"
        />
        <InsightCard
          title="Net Margin"
          value={formatCurrency(margin)}
          hint={`Margin rate: ${formatPercent(marginRate, 1)}`}
          trend="+3.1 pts"
        />
        <InsightCard
          title="Live Campaigns"
          value={String(liveCampaigns)}
          hint={`${campaigns.length} total campaigns loaded.`}
        />
        <InsightCard
          title="Automation Coverage"
          value={`${activeAutomations}/${automations.length || 1}`}
          hint={`${openThreads} open inbox threads | ${pendingPayouts} pending payouts`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-ink">Campaign Health</h3>
            <p className="text-xs text-slate-500">Revenue vs budget utilization</p>
          </div>
          {campaignHealth.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-slate-800">{item.name}</p>
                <div className="flex items-center gap-2">
                  <Badge variant={item.status === "live" ? "success" : item.status === "paused" ? "warning" : "neutral"}>
                    {item.status}
                  </Badge>
                  <p className="text-xs font-semibold text-slate-600">{formatCurrency(item.revenue)}</p>
                </div>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-ocean to-mint"
                  style={{ width: `${Math.max(item.utilization, 4)}%` }}
                />
              </div>
            </div>
          ))}
          {campaignHealth.length === 0 ? <p className="text-sm text-slate-600">No campaigns available yet.</p> : null}
        </Card>

        <Card className="space-y-3">
          <h3 className="text-lg font-semibold text-ink">Operator Timeline</h3>
          {timeline.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200/80 bg-white p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <Badge variant="neutral">{item.module}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.08em] text-slate-400">{new Date(item.ts).toLocaleString()}</p>
            </div>
          ))}
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Audience Reach</p>
          <p className="text-xs text-slate-600">Creator network currently covers approximately {formatCompactNumber(8_600_000)} monthly impressions.</p>
        </div>
        <Badge variant="success">Healthy Growth Signal</Badge>
      </Card>
    </section>
  );
}
