"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { InsightCard } from "@/components/ai/InsightCard";
import { Sparkline, TrendAreaChart } from "@/components/analytics/ChartPrimitives";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { Tabs } from "@/components/ui/Tabs";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import type { Campaign, Creator, Order } from "@/lib/types";

type AnalyticsHubProps = {
  campaigns: Campaign[];
  creators: Creator[];
  orders: Order[];
};

type RangeBounds = {
  from: Date;
  to: Date;
};

function normalizeDate(value: string | null, fallback: Date) {
  if (!value) return fallback;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function listDayKeys(from: Date, to: Date) {
  const current = new Date(from);
  const keys: string[] = [];

  while (current <= to) {
    keys.push(toDateKey(current));
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return keys;
}

function buildDefaultRange() {
  const to = new Date();
  to.setUTCHours(23, 59, 59, 999);

  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - 29);
  from.setUTCHours(0, 0, 0, 0);

  return { from, to };
}

function compactRangeLabel(range: RangeBounds) {
  const formatter = new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric" });
  return `${formatter.format(range.from)} - ${formatter.format(range.to)}`;
}

export function AnalyticsHub({ campaigns, creators, orders }: AnalyticsHubProps) {
  const [tab, setTab] = useState("overview");
  const [customSections, setCustomSections] = useState<string[]>(["Revenue", "ROAS", "Creator ROI"]);
  const searchParams = useSearchParams();

  const range = useMemo<RangeBounds>(() => {
    const fallback = buildDefaultRange();
    const from = normalizeDate(searchParams.get("analytics_from"), fallback.from);
    const to = normalizeDate(searchParams.get("analytics_to"), fallback.to);

    const normalizedTo = new Date(to);
    normalizedTo.setUTCHours(23, 59, 59, 999);

    return from <= normalizedTo
      ? { from, to: normalizedTo }
      : fallback;
  }, [searchParams]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const createdAt = new Date(order.created_at);
      return createdAt >= range.from && createdAt <= range.to;
    });
  }, [orders, range]);

  const totalRevenue = filteredOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const totalProfit = filteredOrders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const estimatedSpend = Math.max(totalRevenue - totalProfit, 0);
  const roas = estimatedSpend > 0 ? totalRevenue / estimatedSpend : 0;

  const trendPoints = useMemo(() => {
    const dayKeys = listDayKeys(range.from, range.to);

    return dayKeys.map((dayKey) => {
      const dayOrders = filteredOrders.filter((order) => order.created_at.startsWith(dayKey));
      const revenue = dayOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
      const spend = Math.round(revenue * 0.44);
      const date = new Date(`${dayKey}T00:00:00.000Z`);
      const label = new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric" }).format(date);

      return {
        label,
        value: revenue,
        secondary: spend
      };
    });
  }, [filteredOrders, range]);

  const campaignPerformance = useMemo(() => {
    const sparkEnd = new Date(range.to);
    const sparkStart = new Date(range.to);
    sparkStart.setUTCDate(sparkEnd.getUTCDate() - 9);
    const sparkDays = listDayKeys(sparkStart, sparkEnd);

    return campaigns.map((campaign, index) => {
      const campaignOrders = filteredOrders.filter((order) => order.campaign_id === campaign.id);
      const revenue = campaignOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
      const spend = Math.max(1, Number(campaign.budget ?? 0) * 0.48);
      const roi = spend > 0 ? (revenue - spend) / spend : 0;

      const spark = sparkDays.map((dayKey) => {
        return campaignOrders
          .filter((order) => order.created_at.startsWith(dayKey))
          .reduce((sum, order) => sum + Number(order.total ?? 0), 0);
      });

      const hasSignal = spark.some((point) => point > 0);

      return {
        id: campaign.id,
        name: campaign.name ?? `Campaign ${index + 1}`,
        revenue,
        spend,
        roi,
        spark: hasSignal
          ? spark
          : Array.from({ length: 10 }).map((_, sparkIndex) =>
              Math.round(revenue * (0.36 + sparkIndex * 0.07) * (0.9 + (sparkIndex % 3) * 0.05))
            )
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [campaigns, filteredOrders, range.to]);

  const creatorRoi = useMemo(() => {
    return creators
      .slice(0, 12)
      .map((creator, index) => {
        const creatorOrders = filteredOrders.filter((order) => order.attributed_creator_id === creator.id);
        const revenue = creatorOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
        const cost = 800 + index * 120;

        return {
          id: creator.id,
          name: creator.handle ?? `Creator ${index + 1}`,
          revenue,
          cost,
          roi: cost > 0 ? (revenue - cost) / cost : 0
        };
      })
      .sort((a, b) => b.roi - a.roi);
  }, [creators, filteredOrders]);

  const deliveredRatio = filteredOrders.length > 0
    ? filteredOrders.filter((order) => order.status === "delivered").length / filteredOrders.length
    : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DateRangePicker fromKey="analytics_from" toKey="analytics_to" defaultDays={30} />
        <Button size="sm">Generate Report</Button>
      </div>

      <Tabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "campaign", label: "Campaign Performance" },
          { id: "creator", label: "Creator ROI" },
          { id: "financial", label: "Financial Summary" },
          { id: "custom", label: "Custom" }
        ]}
      />

      {tab === "overview" ? (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <InsightCard title="Revenue" value={formatCurrency(totalRevenue)} hint={`Selected range: ${compactRangeLabel(range)}`} />
            <InsightCard title="Profit" value={formatCurrency(totalProfit)} hint="Estimated net contribution" />
            <InsightCard title="ROAS" value={roas > 0 ? `${roas.toFixed(1)}x` : "-"} hint="Revenue over spend" />
            <InsightCard title="Creators" value={String(creators.length)} hint="Active partner network" />
            <InsightCard title="Campaigns" value={String(campaigns.length)} hint="Total tracked campaigns" />
            <InsightCard title="Conversion" value={`${Math.round(deliveredRatio * 100)}%`} hint="Delivered order ratio" />
          </div>

          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink dark:text-slate-100">Revenue vs Spend Trend</p>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-magenta" />
                  Revenue
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <span className="h-0.5 w-2.5 bg-blue-500" />
                  Spend
                </span>
              </div>
            </div>
            <TrendAreaChart
              points={trendPoints}
              valueFormatter={formatCurrency}
              className="rounded-xl border border-slate-100/90 bg-white/65 p-2 dark:border-white/10 dark:bg-white/[0.02]"
            />
          </Card>

          <Card className="space-y-3">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">Revenue Attribution Mix</p>
            <div className="space-y-2">
              {campaignPerformance.slice(0, 5).map((item, index) => {
                const ratio = totalRevenue > 0 ? (item.revenue / totalRevenue) * 100 : 0;
                const color = index === 0 ? "bg-magenta" : index === 1 ? "bg-blue-500" : "bg-emerald-500";

                return (
                  <div key={item.id} className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">{item.name}</p>
                      <p className="text-xs font-medium text-slate-500">{ratio.toFixed(1)}%</p>
                    </div>
                    <p className="mt-1 text-base font-semibold text-ink dark:text-slate-100">{formatCurrency(item.revenue)}</p>
                    <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-white/10">
                      <div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.max(6, Math.min(ratio, 100))}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "campaign" ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-white/10">
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Campaign</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Revenue</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Spend</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">ROI</th>
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Trend</th>
              </tr>
            </thead>
            <tbody>
              {campaignPerformance.map((item) => (
                <tr key={item.id} className="border-t border-slate-100/70 dark:border-white/5">
                  <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{item.name}</td>
                  <td className="px-4 py-3">{formatCurrency(item.revenue)}</td>
                  <td className="px-4 py-3">{formatCurrency(item.spend)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={item.roi >= 0.5 ? "success" : item.roi >= 0 ? "warning" : "danger"}>{formatPercent(item.roi, 0)}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Sparkline values={item.spark} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : null}

      {tab === "creator" ? (
        <Card className="space-y-2">
          {creatorRoi.slice(0, 10).map((item) => {
            const maxValue = Math.max(item.revenue, item.cost, 1);
            const revenueWidth = Math.max(4, (item.revenue / maxValue) * 100);
            const costWidth = Math.max(4, (item.cost / maxValue) * 100);

            return (
              <div key={item.id} className="rounded-lg border border-slate-100 p-2.5 text-sm dark:border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-slate-700 dark:text-slate-200">{item.name}</p>
                  <Badge variant={item.roi >= 0.5 ? "success" : item.roi >= 0 ? "warning" : "danger"}>
                    ROI {formatPercent(item.roi, 0)}
                  </Badge>
                </div>

                <div className="mt-2 grid gap-1 text-xs text-slate-500 md:grid-cols-2">
                  <span>Revenue {formatCurrency(item.revenue)}</span>
                  <span>Cost {formatCurrency(item.cost)}</span>
                </div>

                <div className="mt-2 space-y-1.5">
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10px] text-slate-400">
                      <span>Revenue</span>
                      <span>{formatCurrency(item.revenue)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10">
                      <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${Math.min(revenueWidth, 100)}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10px] text-slate-400">
                      <span>Cost</span>
                      <span>{formatCurrency(item.cost)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10">
                      <div className="h-1.5 rounded-full bg-amber-500" style={{ width: `${Math.min(costWidth, 100)}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      ) : null}

      {tab === "financial" ? (
        <Card className="space-y-3">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Financial Summary</p>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs text-slate-400">Cash In</p>
              <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs text-slate-400">Cash Out</p>
              <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(estimatedSpend)}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs text-slate-400">Forecast (30d)</p>
              <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(totalRevenue * 1.18)}</p>
            </div>
          </div>
          <TrendAreaChart
            points={trendPoints}
            valueFormatter={formatCurrency}
            className="rounded-xl border border-slate-100/90 bg-white/65 p-2 dark:border-white/10 dark:bg-white/[0.02]"
          />
        </Card>
      ) : null}

      {tab === "custom" ? (
        <Card className="space-y-3">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Custom Report Builder</p>
          <p className="text-xs text-slate-500">Choose sections to save as a reusable template.</p>
          <div className="flex flex-wrap gap-1.5">
            {["Revenue", "Profit", "ROAS", "Campaigns", "Creator ROI", "Support SLA"].map((section) => (
              <button
                key={section}
                type="button"
                onClick={() =>
                  setCustomSections((prev) =>
                    prev.includes(section) ? prev.filter((item) => item !== section) : [...prev, section]
                  )
                }
                className={`rounded-full border px-3 py-1 text-xs ${customSections.includes(section) ? "border-magenta text-magenta" : "border-slate-200 text-slate-500"}`}
              >
                {section}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
            <p className="text-xs text-slate-500">Template preview</p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">Sections: {customSections.join(", ")}</p>
            <Button size="sm" className="mt-2">Save Template</Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
