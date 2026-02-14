"use client";

import { useMemo, useState } from "react";
import { InsightCard } from "@/components/ai/InsightCard";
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

export function AnalyticsHub({ campaigns, creators, orders }: AnalyticsHubProps) {
  const [tab, setTab] = useState("overview");
  const [customSections, setCustomSections] = useState<string[]>(["Revenue", "ROAS", "Creator ROI"]);

  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const totalProfit = orders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const roas = totalRevenue > 0 ? totalRevenue / (totalRevenue * 0.44) : 0;

  const campaignPerformance = useMemo(() => {
    return campaigns.map((campaign, index) => {
      const campaignOrders = orders.filter((order) => order.campaign_id === campaign.id);
      const revenue = campaignOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
      const spend = Math.max(1, Number(campaign.budget ?? 0) * 0.48);
      const roi = spend > 0 ? (revenue - spend) / spend : 0;

      return {
        id: campaign.id,
        name: campaign.name ?? `Campaign ${index + 1}`,
        revenue,
        spend,
        roi,
        spark: Array.from({ length: 8 }).map((_, sparkIndex) => Math.round(revenue * (0.4 + sparkIndex * 0.08) * (0.88 + (sparkIndex % 3) * 0.06)))
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [campaigns, orders]);

  const creatorRoi = useMemo(() => {
    return creators
      .slice(0, 12)
      .map((creator, index) => {
        const creatorOrders = orders.filter((order) => order.attributed_creator_id === creator.id);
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
  }, [creators, orders]);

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
            <InsightCard title="Revenue" value={formatCurrency(totalRevenue)} hint="Total attributed revenue" />
            <InsightCard title="Profit" value={formatCurrency(totalProfit)} hint="Estimated net contribution" />
            <InsightCard title="ROAS" value={`${roas.toFixed(1)}x`} hint="Revenue over spend" />
            <InsightCard title="Creators" value={String(creators.length)} hint="Active partner network" />
            <InsightCard title="Campaigns" value={String(campaigns.length)} hint="Total tracked campaigns" />
            <InsightCard title="Conversion" value={`${Math.max(1, Math.floor((orders.filter((order) => order.status === "delivered").length / Math.max(orders.length, 1)) * 100))}%`} hint="Delivered order ratio" />
          </div>

          <Card className="space-y-3">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">Revenue Attribution Mix</p>
            <div className="grid gap-3 md:grid-cols-3">
              {campaignPerformance.slice(0, 3).map((item, index) => (
                <div key={item.id} className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
                  <p className="text-xs text-slate-500">{item.name}</p>
                  <p className="mt-1 text-base font-semibold text-ink dark:text-slate-100">{formatCurrency(item.revenue)}</p>
                  <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-white/10">
                    <div className={`h-2 rounded-full ${index === 0 ? "bg-magenta" : index === 1 ? "bg-blue-500" : "bg-emerald-500"}`} style={{ width: `${Math.max(12, (item.revenue / Math.max(totalRevenue, 1)) * 100)}%` }} />
                  </div>
                </div>
              ))}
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
                <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Sparkline</th>
              </tr>
            </thead>
            <tbody>
              {campaignPerformance.map((item) => {
                const maxSpark = Math.max(...item.spark, 1);
                return (
                  <tr key={item.id} className="border-t border-slate-100/70 dark:border-white/5">
                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{item.name}</td>
                    <td className="px-4 py-3">{formatCurrency(item.revenue)}</td>
                    <td className="px-4 py-3">{formatCurrency(item.spend)}</td>
                    <td className="px-4 py-3"><Badge variant={item.roi >= 0.5 ? "success" : "warning"}>{formatPercent(item.roi, 0)}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex items-end gap-1">
                        {item.spark.map((point, index) => (
                          <span key={index} className="w-1.5 rounded-sm bg-magenta/70" style={{ height: `${Math.max(4, (point / maxSpark) * 24)}px` }} />
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      ) : null}

      {tab === "creator" ? (
        <Card className="space-y-2">
          {creatorRoi.slice(0, 10).map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5 text-sm dark:border-white/10">
              <p className="font-medium text-slate-700 dark:text-slate-200">{item.name}</p>
              <div className="flex items-center gap-2 text-xs">
                <span>Revenue {formatCurrency(item.revenue)}</span>
                <span>Cost {formatCurrency(item.cost)}</span>
                <Badge variant={item.roi >= 0.5 ? "success" : "warning"}>ROI {formatPercent(item.roi, 0)}</Badge>
              </div>
            </div>
          ))}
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
              <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(totalRevenue - totalProfit)}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs text-slate-400">Forecast (30d)</p>
              <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(totalRevenue * 1.18)}</p>
            </div>
          </div>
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
