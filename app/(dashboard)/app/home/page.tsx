import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { getDemoTimeline, getDemoRevenueTrend } from "@/lib/demo-data";
import { formatCompactNumber, formatCurrency, formatPercent } from "@/lib/formatting";
import { requireBusinessContextForPage } from "@/lib/page-context";
import { apiGet } from "@/lib/server-api";
import type { Automation, Campaign, Creator, Order, Payout, Thread } from "@/lib/types";

export default async function HomePage() {
  const { businessId } = await requireBusinessContextForPage();

  const [campaignResult, orderResult, payoutResult, threadResult, automationResult, creatorResult] = await Promise.all([
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns"),
    apiGet<{ orders: Order[] }>("/api/orders"),
    apiGet<{ payouts: Payout[] }>("/api/payouts"),
    apiGet<{ threads: Thread[] }>("/api/inbox/threads"),
    apiGet<{ automations: Automation[] }>("/api/automations"),
    apiGet<{ creators: Creator[] }>("/api/creators")
  ]);

  const campaigns = campaignResult.data?.campaigns ?? [];
  const orders = orderResult.data?.orders ?? [];
  const payouts = payoutResult.data?.payouts ?? [];
  const threads = threadResult.data?.threads ?? [];
  const automations = automationResult.data?.automations ?? [];
  const creators = creatorResult.data?.creators ?? [];
  const timeline = getDemoTimeline(businessId);
  const revenueTrend = getDemoRevenueTrend(businessId);

  const liveCampaigns = campaigns.filter((c) => c.status === "live").length;
  const activeAutomations = automations.filter((a) => a.status === "active").length;
  const openThreads = threads.filter((t) => t.status !== "closed").length;
  const pendingPayouts = payouts.filter((p) => p.status === "pending").length;
  const revenue = orders.reduce((sum, o) => sum + Number(o.total ?? 0), 0);
  const margin = orders.reduce((sum, o) => sum + Number(o.margin_estimate ?? 0), 0);
  const marginRate = revenue > 0 ? margin / revenue : 0;
  const verifiedCreators = creators.filter((c) => c.verified).length;
  const totalFollowers = creators.reduce((sum, c) => sum + (c.followers ?? 0), 0);
  const totalBudget = campaigns.reduce((sum, c) => sum + Number(c.budget ?? 0), 0);
  const paidAmount = payouts.filter((p) => p.status === "paid").reduce((sum, p) => sum + Number(p.amount ?? 0), 0);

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
      return { id: campaign.id, name: campaign.name ?? "Untitled", status: campaign.status, revenue: attributedRevenue, utilization };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const maxRevenue = Math.max(...revenueTrend.map((p) => p.revenue), 1);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Dashboard</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Revenue Command Center</h2>
        <p className="mt-1 text-[13px] text-slate-500">Unified performance view across creators, campaigns, ops, and finance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Attributed Revenue" value={formatCurrency(revenue)} hint={`${orders.length} orders tracked`} trend="+12.4% vs last period" />
        <InsightCard title="Net Margin" value={formatCurrency(margin)} hint={`Margin rate: ${formatPercent(marginRate, 1)}`} trend="+3.1 pts" />
        <InsightCard title="Live Campaigns" value={String(liveCampaigns)} hint={`${campaigns.length} total | ${formatCurrency(totalBudget)} allocated`} />
        <InsightCard title="Automation Coverage" value={`${activeAutomations}/${automations.length}`} hint={`${openThreads} open threads | ${pendingPayouts} pending payouts`} />
      </div>

      {/* Revenue Trend */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-ink">Revenue Trend</h3>
            <p className="text-[12px] text-slate-400">Last 14 days attributed revenue</p>
          </div>
          <Badge variant="magenta">14-day view</Badge>
        </div>
        <div className="flex items-end gap-1.5" style={{ height: 120 }}>
          {revenueTrend.map((point) => {
            const height = Math.max((point.revenue / maxRevenue) * 100, 4);
            return (
              <div key={point.day} className="group relative flex-1">
                <div
                  className="w-full rounded-sm bg-magenta/15 transition-colors group-hover:bg-magenta/25 dark:bg-magenta/10 dark:group-hover:bg-magenta/20"
                  style={{ height: `${height}%` }}
                  title={`${point.day}: ${formatCurrency(point.revenue)}`}
                />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>{revenueTrend[0]?.day.slice(5)}</span>
          <span>{revenueTrend[revenueTrend.length - 1]?.day.slice(5)}</span>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        {/* Campaign Health */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">Campaign Health</h3>
            <p className="text-[11px] text-slate-400">Revenue vs budget utilization</p>
          </div>
          {campaignHealth.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[13px] font-medium text-slate-700 dark:text-slate-300">{item.name}</p>
                <div className="flex items-center gap-2">
                  <Badge variant={item.status === "live" ? "success" : item.status === "paused" ? "warning" : "neutral"}>
                    {item.status}
                  </Badge>
                  <p className="text-[12px] font-medium text-slate-600 dark:text-slate-400">{formatCurrency(item.revenue)}</p>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/5">
                <div
                  className="h-1.5 rounded-full bg-gradient-to-r from-magenta/80 to-magenta/40"
                  style={{ width: `${Math.max(item.utilization, 4)}%` }}
                />
              </div>
            </div>
          ))}
          {campaignHealth.length === 0 ? <p className="text-[13px] text-slate-400">No campaigns available yet.</p> : null}
        </Card>

        {/* Operator Timeline */}
        <Card className="space-y-3">
          <h3 className="text-sm font-semibold text-ink">Operator Timeline</h3>
          {timeline.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{item.title}</p>
                <Badge variant="neutral">{item.module}</Badge>
              </div>
              <p className="mt-1 text-[12px] text-slate-500">{item.detail}</p>
              <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">{new Date(item.ts).toLocaleString()}</p>
            </div>
          ))}
        </Card>
      </div>

      {/* Network & Finance Summary */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Creator Network</p>
          <p className="text-lg font-semibold text-ink">{creators.length} creators</p>
          <p className="text-[12px] text-slate-500">{verifiedCreators} verified | {formatCompactNumber(totalFollowers)} total reach</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Audience Reach</p>
          <p className="text-lg font-semibold text-ink">{formatCompactNumber(8_600_000)}</p>
          <p className="text-[12px] text-slate-500">Monthly impressions across network</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Payouts Settled</p>
          <p className="text-lg font-semibold text-ink">{formatCurrency(paidAmount)}</p>
          <p className="text-[12px] text-slate-500">{payouts.filter((p) => p.status === "paid").length} completed payouts</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Support Health</p>
          <p className="text-lg font-semibold text-ink">{threads.length} threads</p>
          <p className="text-[12px] text-slate-500">{openThreads} open | {threads.filter((t) => t.status === "needs_handoff").length} need handoff</p>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">Quick Status</p>
          <p className="text-[12px] text-slate-500">All systems operational. Next payout batch scheduled for tomorrow.</p>
        </div>
        <Badge variant="success">Healthy</Badge>
      </Card>
    </section>
  );
}
