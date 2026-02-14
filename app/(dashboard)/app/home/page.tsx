import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { GoalTracker } from "@/components/home/GoalTracker";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { formatCompactNumber, formatCurrency, formatPercent } from "@/lib/formatting";
import { requireBusinessContextForPage } from "@/lib/page-context";
import { apiGet } from "@/lib/server-api";
import type { Automation, Campaign, Creator, Order, Payout, Thread } from "@/lib/types";

type HomePageProps = {
  searchParams?: {
    from?: string;
    to?: string;
  };
};

type TrendPoint = {
  day: string;
  revenue: number;
  spend: number;
};

function normalizeDateInput(input: string | undefined, fallback: Date) {
  if (!input) return fallback;
  const parsed = new Date(`${input}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed;
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function listDays(from: Date, to: Date) {
  const points: string[] = [];
  const current = new Date(from);

  while (current <= to) {
    points.push(dateKey(current));
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return points;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  await requireBusinessContextForPage();

  const defaultTo = new Date();
  const defaultFrom = new Date();
  defaultFrom.setUTCDate(defaultTo.getUTCDate() - 29);

  const fromDate = normalizeDateInput(searchParams?.from, defaultFrom);
  const toDate = normalizeDateInput(searchParams?.to, defaultTo);

  const [campaignResult, orderResult, payoutResult, threadResult, automationResult, creatorResult, goalResult] = await Promise.all([
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns"),
    apiGet<{ orders: Order[] }>("/api/orders"),
    apiGet<{ payouts: Payout[] }>("/api/payouts"),
    apiGet<{ threads: Thread[] }>("/api/inbox/threads"),
    apiGet<{ automations: Automation[] }>("/api/automations"),
    apiGet<{ creators: Creator[] }>("/api/creators"),
    apiGet<{ goal: { target_value: number; period_start: string; period_end: string } }>("/api/business-goals")
  ]);

  const campaigns = campaignResult.data?.campaigns ?? [];
  const orders = orderResult.data?.orders ?? [];
  const payouts = payoutResult.data?.payouts ?? [];
  const threads = threadResult.data?.threads ?? [];
  const automations = automationResult.data?.automations ?? [];
  const creators = creatorResult.data?.creators ?? [];

  const filteredOrders = orders.filter((order) => {
    const createdAt = new Date(order.created_at);
    return createdAt >= fromDate && createdAt <= toDate;
  });

  const liveCampaigns = campaigns.filter((campaign) => campaign.status === "live").length;
  const activeAutomations = automations.filter((automation) => automation.status === "active").length;
  const openThreads = threads.filter((thread) => thread.status !== "closed").length;
  const pendingPayouts = payouts.filter((payout) => payout.status === "pending").length;

  const revenue = filteredOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const margin = filteredOrders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const marginRate = revenue > 0 ? margin / revenue : 0;

  const verifiedCreators = creators.filter((creator) => creator.verified).length;
  const totalFollowers = creators.reduce((sum, creator) => sum + (creator.followers ?? 0), 0);
  const totalBudget = campaigns.reduce((sum, campaign) => sum + Number(campaign.budget ?? 0), 0);

  const revenueByCampaign = new Map<string, number>();
  for (const order of filteredOrders) {
    if (!order.campaign_id) continue;
    revenueByCampaign.set(order.campaign_id, (revenueByCampaign.get(order.campaign_id) ?? 0) + Number(order.total ?? 0));
  }

  const campaignHealth = campaigns
    .map((campaign) => {
      const attributedRevenue = revenueByCampaign.get(campaign.id) ?? 0;
      const budget = Number(campaign.budget ?? 0);
      const utilization = budget > 0 ? Math.min((attributedRevenue / budget) * 100, 100) : 0;

      return {
        id: campaign.id,
        name: campaign.name ?? "Untitled",
        status: campaign.status,
        revenue: attributedRevenue,
        utilization
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const rangeDays = listDays(fromDate, toDate);
  const revenueTrend: TrendPoint[] = rangeDays.map((day) => {
    const dayOrders = filteredOrders.filter((order) => order.created_at.startsWith(day));
    const dayRevenue = dayOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
    return {
      day,
      revenue: dayRevenue,
      spend: Math.round(dayRevenue * 0.44)
    };
  });

  const maxRevenue = Math.max(...revenueTrend.map((point) => point.revenue), 1);
  const nearCapCampaigns = campaignHealth.filter((campaign) => campaign.utilization >= 85 && campaign.status === "live");

  const notifications = [
    pendingPayouts > 0
      ? {
          id: "pending-payouts",
          title: `${pendingPayouts} payouts need approval`,
          detail: "Review pending disbursements to avoid creator payment delays.",
          severity: "warning" as const,
          href: "/app/payouts"
        }
      : null,
    openThreads > 0
      ? {
          id: "open-threads",
          title: `${openThreads} threads currently open`,
          detail: "Some conversations are nearing SLA thresholds.",
          severity: "info" as const,
          href: "/app/inbox"
        }
      : null,
    nearCapCampaigns.length > 0
      ? {
          id: "campaign-near-cap",
          title: `${nearCapCampaigns.length} campaigns nearing budget cap`,
          detail: "Pacing is above 85% of planned utilization.",
          severity: "danger" as const,
          href: "/app/campaigns"
        }
      : null,
    {
      id: "automation-events",
      title: `${activeAutomations} active automations executed this window`,
      detail: "Automation workflows are monitoring campaign and inbox events.",
      severity: "success" as const,
      href: "/app/automations"
    }
  ].filter(Boolean) as Array<{ id: string; title: string; detail: string; severity: "warning" | "info" | "danger" | "success"; href: string }>;

  const goal = goalResult.data?.goal;
  const goalTarget = Number(goal?.target_value ?? 180000);
  const goalPeriodStart = goal?.period_start ?? dateKey(new Date(Date.UTC(defaultTo.getUTCFullYear(), defaultTo.getUTCMonth(), 1)));
  const goalPeriodEnd = goal?.period_end ?? dateKey(new Date(Date.UTC(defaultTo.getUTCFullYear(), defaultTo.getUTCMonth() + 1, 0)));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Dashboard</p>
          <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Revenue Command Center</h2>
          <p className="mt-1 text-[13px] text-slate-500">Unified performance view across creators, campaigns, support, and finance.</p>
        </div>
        <DateRangePicker className="shrink-0" fromKey="from" toKey="to" defaultDays={30} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/app/campaigns/new" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-300">New Campaign</Link>
        <Link href="/app/creators" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-300">Find Creators</Link>
        <Link href="/app/payouts" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-300">Approve Payouts ({pendingPayouts})</Link>
        <Link href="/app/inbox" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-300">Open Threads ({openThreads})</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Link href="/app/profit" className="transition hover:scale-[1.01] hover:drop-shadow-sm">
          <InsightCard title="Attributed Revenue" value={formatCurrency(revenue)} hint={`${filteredOrders.length} orders in range`} trend="Open Profit" />
        </Link>
        <Link href="/app/profit" className="transition hover:scale-[1.01] hover:drop-shadow-sm">
          <InsightCard title="Net Margin" value={formatCurrency(margin)} hint={`Margin rate: ${formatPercent(marginRate, 1)}`} trend="Review P&L" />
        </Link>
        <Link href="/app/campaigns" className="transition hover:scale-[1.01] hover:drop-shadow-sm">
          <InsightCard title="Live Campaigns" value={String(liveCampaigns)} hint={`${campaigns.length} total | ${formatCurrency(totalBudget)} allocated`} trend="Open Campaigns" />
        </Link>
        <Link href="/app/automations" className="transition hover:scale-[1.01] hover:drop-shadow-sm">
          <InsightCard title="Automation Coverage" value={`${activeAutomations}/${automations.length}`} hint={`${openThreads} open threads | ${pendingPayouts} pending payouts`} trend="Control Tower" />
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-ink">Revenue Trend</h3>
              <p className="text-[12px] text-slate-400">Daily revenue and estimated spend in selected range</p>
            </div>
            <Badge variant="magenta">Interactive</Badge>
          </div>

          <div className="flex items-end gap-1.5" style={{ height: 140 }}>
            {revenueTrend.map((point) => {
              const height = Math.max((point.revenue / maxRevenue) * 100, 4);

              return (
                <div key={point.day} className="group relative flex-1">
                  <div
                    className="w-full rounded-sm bg-magenta/15 transition-colors group-hover:bg-magenta/30 dark:bg-magenta/10 dark:group-hover:bg-magenta/20"
                    style={{ height: `${height}%` }}
                  />
                  <div className="pointer-events-none absolute bottom-[calc(100%+0.35rem)] left-1/2 w-36 -translate-x-1/2 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] text-slate-600 opacity-0 shadow-lg transition group-hover:opacity-100 dark:border-white/10 dark:bg-[#121320] dark:text-slate-200">
                    <p className="font-medium">{point.day}</p>
                    <p>Revenue: {formatCurrency(point.revenue)}</p>
                    <p>Spend: {formatCurrency(point.spend)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between text-[10px] text-slate-400">
            <span>{dateKey(fromDate)}</span>
            <span>{dateKey(toDate)}</span>
          </div>
        </Card>

        <GoalTracker
          currentRevenue={revenue}
          initialTarget={goalTarget}
          periodStart={goalPeriodStart}
          periodEnd={goalPeriodEnd}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">Campaign Health</h3>
            <p className="text-[11px] text-slate-400">Click a campaign for detail</p>
          </div>

          {campaignHealth.length > 0 ? (
            campaignHealth.map((item) => (
              <Link
                key={item.id}
                href={`/app/campaigns/${item.id}`}
                className="block rounded-lg border border-transparent p-1.5 transition hover:border-magenta/20 hover:bg-magenta/5"
              >
                <div className="space-y-1.5">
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
                      className="h-1.5 rounded-full bg-gradient-to-r from-magenta/85 to-magenta/40"
                      style={{ width: `${Math.max(item.utilization, 4)}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-[13px] text-slate-400">No campaigns available yet.</p>
          )}
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">Notification Feed</h3>
            <Badge variant="info">Live</Badge>
          </div>

          {notifications.map((item) => (
            <Link key={item.id} href={item.href} className="block rounded-lg border border-slate-100 p-3 transition hover:border-magenta/20 hover:bg-magenta/5 dark:border-white/10">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200">{item.title}</p>
                <Badge variant={item.severity}>{item.severity}</Badge>
              </div>
              <p className="mt-1 text-[12px] text-slate-500">{item.detail}</p>
            </Link>
          ))}
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Creator Network</p>
          <p className="text-lg font-semibold text-ink">{creators.length} creators</p>
          <p className="text-[12px] text-slate-500">{verifiedCreators} verified | {formatCompactNumber(totalFollowers)} total reach</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Payout Queue</p>
          <p className="text-lg font-semibold text-ink">{pendingPayouts} pending</p>
          <p className="text-[12px] text-slate-500">Finance operations queue health</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Support Health</p>
          <p className="text-lg font-semibold text-ink">{threads.length} threads</p>
          <p className="text-[12px] text-slate-500">{openThreads} open | {threads.filter((thread) => thread.status === "needs_handoff").length} handoff</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Automation Status</p>
          <p className="text-lg font-semibold text-ink">{activeAutomations} active</p>
          <p className="text-[12px] text-slate-500">{automations.length - activeAutomations} paused workflows</p>
        </Card>
      </div>
    </section>
  );
}
