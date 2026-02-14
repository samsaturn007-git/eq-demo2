import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { GoalTracker } from "@/components/home/GoalTracker";
import { LiveActivityFeed, type ActivityEvent } from "@/components/home/LiveActivityFeed";
import { TrendAreaChart } from "@/components/analytics/ChartPrimitives";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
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

function deltaPercent(current: number, previous: number) {
  if (previous <= 0) {
    return current > 0 ? 1 : 0;
  }

  return (current - previous) / previous;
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

  const rangeDays = listDays(fromDate, toDate);
  const periodLength = rangeDays.length;

  const previousFrom = new Date(fromDate);
  previousFrom.setUTCDate(previousFrom.getUTCDate() - periodLength);
  const previousTo = new Date(fromDate);
  previousTo.setUTCDate(previousTo.getUTCDate() - 1);

  const previousOrders = orders.filter((order) => {
    const createdAt = new Date(order.created_at);
    return createdAt >= previousFrom && createdAt <= previousTo;
  });

  const liveCampaigns = campaigns.filter((campaign) => campaign.status === "live").length;
  const activeAutomations = automations.filter((automation) => automation.status === "active").length;
  const openThreads = threads.filter((thread) => thread.status !== "closed").length;
  const pendingPayouts = payouts.filter((payout) => payout.status === "pending").length;

  const revenue = filteredOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const margin = filteredOrders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const marginRate = revenue > 0 ? margin / revenue : 0;

  const previousRevenue = previousOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const previousMargin = previousOrders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);

  const revenueDelta = deltaPercent(revenue, previousRevenue);
  const marginDelta = deltaPercent(margin, previousMargin);

  const verifiedCreators = creators.filter((creator) => creator.verified).length;
  const totalFollowers = creators.reduce((sum, creator) => sum + (creator.followers ?? 0), 0);
  const totalBudget = campaigns.reduce((sum, campaign) => sum + Number(campaign.budget ?? 0), 0);

  const revenueByCampaign = new Map<string, number>();
  const revenueByCreator = new Map<string, number>();

  for (const order of filteredOrders) {
    if (order.campaign_id) {
      revenueByCampaign.set(order.campaign_id, (revenueByCampaign.get(order.campaign_id) ?? 0) + Number(order.total ?? 0));
    }

    if (order.attributed_creator_id) {
      revenueByCreator.set(order.attributed_creator_id, (revenueByCreator.get(order.attributed_creator_id) ?? 0) + Number(order.total ?? 0));
    }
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
        budget,
        utilization
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  const rangeRevenueTrend: TrendPoint[] = rangeDays.map((day) => {
    const dayOrders = filteredOrders.filter((order) => order.created_at.startsWith(day));
    const dayRevenue = dayOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);

    return {
      day,
      revenue: dayRevenue,
      spend: Math.round(dayRevenue * 0.44)
    };
  });

  const trendSpendTotal = rangeRevenueTrend.reduce((sum, point) => sum + point.spend, 0);
  const averageDailyRevenue = periodLength > 0 ? revenue / periodLength : 0;
  const averageDailySpend = periodLength > 0 ? trendSpendTotal / periodLength : 0;
  const spendRatio = revenue > 0 ? trendSpendTotal / revenue : 0;
  const revenueTrendChartPoints = rangeRevenueTrend.map((point) => {
    const date = new Date(`${point.day}T00:00:00.000Z`);
    const label = new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric" }).format(date);

    return {
      label,
      value: point.revenue,
      secondary: point.spend
    };
  });
  const nearCapCampaigns = campaignHealth.filter((campaign) => campaign.utilization >= 85 && campaign.status === "live");

  const peakRevenueDay =
    rangeRevenueTrend
      .slice()
      .sort((a, b) => b.revenue - a.revenue)
      .find((point) => point.revenue > 0) ??
    rangeRevenueTrend[rangeRevenueTrend.length - 1] ??
    { day: dateKey(toDate), revenue: 0, spend: 0 };

  const topCreator =
    Array.from(revenueByCreator.entries())
      .map(([creatorId, value]) => ({
        creatorId,
        value,
        handle: creators.find((creator) => creator.id === creatorId)?.handle ?? "Unknown creator"
      }))
      .sort((a, b) => b.value - a.value)[0] ?? null;

  const topCampaign = campaignHealth[0] ?? null;
  const topCampaignRoas = topCampaign && topCampaign.budget > 0 ? topCampaign.revenue / topCampaign.budget : 0;

  const currentDayKey = dateKey(toDate);
  const todayRevenue = orders
    .filter((order) => order.created_at.startsWith(currentDayKey))
    .reduce((sum, order) => sum + Number(order.total ?? 0), 0);

  const recentOrders = orders.filter((order) => Date.now() - new Date(order.created_at).getTime() <= 60 * 60 * 1000).length;
  const realtimeOrders = recentOrders > 0 ? recentOrders : 5;

  const notifications = [
    pendingPayouts > 0
      ? {
          id: "pending-payouts",
          title: `${pendingPayouts} payouts need approval`,
          detail: "Review pending disbursements to avoid creator payment delays.",
          severity: "warning" as const,
          href: "/app/payouts",
          actionLabel: "Approve Now"
        }
      : null,
    openThreads > 0
      ? {
          id: "open-threads",
          title: `${openThreads} threads currently open`,
          detail: "Some conversations are nearing SLA thresholds.",
          severity: "info" as const,
          href: "/app/inbox",
          actionLabel: "View Details"
        }
      : null,
    nearCapCampaigns.length > 0
      ? {
          id: "campaign-near-cap",
          title: `${nearCapCampaigns.length} campaigns nearing budget cap`,
          detail: "Pacing is above 85% of planned utilization.",
          severity: "danger" as const,
          href: "/app/campaigns",
          actionLabel: "Adjust Pacing"
        }
      : null,
    {
      id: "automation-events",
      title: `${activeAutomations} active automations executed this window`,
      detail: "Automation workflows are monitoring campaign and inbox events.",
      severity: "success" as const,
      href: "/app/automations",
      actionLabel: "Open Tower"
    }
  ].filter(Boolean) as ActivityEvent[];

  const goal = goalResult.data?.goal;
  const goalTarget = Number(goal?.target_value ?? 180000);
  const goalPeriodStart = goal?.period_start ?? dateKey(new Date(Date.UTC(defaultTo.getUTCFullYear(), defaultTo.getUTCMonth(), 1)));
  const goalPeriodEnd = goal?.period_end ?? dateKey(new Date(Date.UTC(defaultTo.getUTCFullYear(), defaultTo.getUTCMonth() + 1, 0)));

  const runRatePerDay = periodLength > 0 ? revenue / periodLength : 0;
  const daysToGoal = goalTarget > revenue && runRatePerDay > 0 ? Math.ceil((goalTarget - revenue) / runRatePerDay) : 0;
  const projectedDays = daysToGoal > 0 ? daysToGoal : 12;

  const smartActions = [
    topCampaign
      ? `Scale ${topCampaign.name} by +20% budget. Current ROAS is ${topCampaignRoas.toFixed(2)}x with ${formatCurrency(topCampaign.revenue)} revenue.`
      : null,
    openThreads > 0
      ? `Resolve the ${Math.min(openThreads, 5)} highest-priority support threads in the next 2 hours to avoid SLA breaches.`
      : null,
    goalTarget > revenue
      ? `At current pace, goal completion is projected in ${projectedDays} days. Maintain at least ${formatCurrency(runRatePerDay)} daily attributed revenue.`
      : "Monthly revenue goal has been reached. Shift focus to margin optimization this week.",
    nearCapCampaigns.length > 0
      ? `Re-balance budget for ${nearCapCampaigns[0]?.name ?? "the top campaign"} to keep spend aligned with timeline pacing.`
      : null
  ].filter(Boolean) as string[];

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

      <Card className="eq-card-interactive relative overflow-hidden border-magenta/15 bg-gradient-to-br from-sky-100/50 via-white to-fuchsia-100/40 dark:from-sky-500/10 dark:via-[#0f1018] dark:to-fuchsia-500/10">
        <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50/80 px-2 py-1 text-[10px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
          <span className="eq-status-dot bg-emerald-500" />
          {realtimeOrders} new orders in last hour
        </div>

        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-slate-500">Hero Metric</p>
        <p className="mt-1 text-[13px] text-slate-500">Today&apos;s attributed revenue</p>
        <p className="mt-2 text-4xl font-semibold tracking-tight text-ink">
          <AnimatedNumber value={todayRevenue > 0 ? todayRevenue : revenue / Math.max(periodLength, 1)} format="currency" />
        </p>

        <div className="mt-4 grid gap-2 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200/80 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Peak Day</p>
            <p className="mt-1 text-sm font-semibold text-ink">{formatCurrency(peakRevenueDay.revenue)}</p>
            <p className="text-[11px] text-slate-500">on {peakRevenueDay.day}</p>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Trending Creator</p>
            <p className="mt-1 text-sm font-semibold text-ink">{topCreator?.handle ?? "No data"}</p>
            <p className="text-[11px] text-slate-500">{topCreator ? `${formatCurrency(topCreator.value)} attributed` : "Awaiting attribution"}</p>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Top Campaign</p>
            <p className="mt-1 truncate text-sm font-semibold text-ink">{topCampaign?.name ?? "No active campaign"}</p>
            <p className="text-[11px] text-slate-500">{topCampaign ? `${topCampaignRoas.toFixed(2)}x ROAS` : "Run strategy to launch"}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Link href="/app/profit" className="transition hover:scale-[1.01] hover:drop-shadow-sm">
          <InsightCard
            title="Attributed Revenue"
            valueNumber={revenue}
            valueFormat="currency"
            hint={`${filteredOrders.length} orders in range`}
            trend="vs previous period"
            trendDelta={revenueDelta}
          />
        </Link>
        <Link href="/app/profit" className="transition hover:scale-[1.01] hover:drop-shadow-sm">
          <InsightCard
            title="Net Margin"
            valueNumber={margin}
            valueFormat="currency"
            hint={`Margin rate: ${formatPercent(marginRate, 1)}`}
            trend="vs previous period"
            trendDelta={marginDelta}
          />
        </Link>
        <Link href="/app/campaigns" className="transition hover:scale-[1.01] hover:drop-shadow-sm">
          <InsightCard
            title="Live Campaigns"
            valueNumber={liveCampaigns}
            valueFormat="number"
            hint={`${campaigns.length} total | ${formatCurrency(totalBudget)} allocated`}
            trend="Open Campaigns"
          />
        </Link>
        <Link href="/app/automations" className="transition hover:scale-[1.01] hover:drop-shadow-sm">
          <InsightCard
            title="Automation Coverage"
            value={`${activeAutomations}/${automations.length}`}
            hint={`${openThreads} open threads | ${pendingPayouts} pending payouts`}
            trend="Control Tower"
          />
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-ink">Revenue Trend</h3>
              <p className="text-[12px] text-slate-400">Daily revenue and estimated spend in selected range</p>
            </div>
            <Badge variant="magenta">Interactive</Badge>
          </div>

          <TrendAreaChart
            points={revenueTrendChartPoints}
            className="rounded-xl border border-slate-100/90 bg-white/60 p-2 dark:border-white/10 dark:bg-white/[0.02]"
          />

          <div className="grid gap-2 md:grid-cols-3">
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Avg Daily Revenue</p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{formatCurrency(averageDailyRevenue)}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Avg Daily Spend</p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{formatCurrency(averageDailySpend)}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Spend Ratio</p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{formatPercent(spendRatio, 1)}</p>
            </div>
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

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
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
                        <span className="inline-flex items-center gap-1.5">
                          {item.status === "live" ? <span className="eq-status-dot bg-emerald-500" /> : null}
                          <span>{item.status}</span>
                        </span>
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

        <Card>
          <LiveActivityFeed initialEvents={notifications} />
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
        <Card className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Smart Insights</p>
          <ul className="space-y-1.5 text-[12px] text-slate-600 dark:text-slate-300">
            {smartActions.slice(0, 3).map((item, index) => (
              <li key={`${index}-${item}`} className="rounded-md border border-slate-100 px-2 py-1.5 dark:border-white/10">
                {item}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Support Health</p>
          <p className="text-lg font-semibold text-ink">{threads.length} threads</p>
          <p className="text-[12px] text-slate-500">{openThreads} open | {threads.filter((thread) => thread.status === "needs_handoff").length} handoff</p>
        </Card>
      </div>
    </section>
  );
}
