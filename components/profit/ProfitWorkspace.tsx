"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import type { Campaign } from "@/lib/types";

type ProfitByCampaign = {
  campaignId: string;
  revenue: number;
  profit: number;
};

type ProfitWorkspaceProps = {
  revenueAttributed: number;
  creatorCosts: number;
  netProfit: number;
  byCampaign: ProfitByCampaign[];
  campaigns: Campaign[];
};

function downloadCsv(rows: Array<{ campaign: string; revenue: number; profit: number; budget: number }>) {
  const headers = ["campaign", "revenue", "profit", "budget"];
  const csv = [
    headers.join(","),
    ...rows.map((row) => [row.campaign, row.revenue, row.profit, row.budget].join(","))
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `profit-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function ProfitWorkspace({ revenueAttributed, creatorCosts, netProfit, byCampaign, campaigns }: ProfitWorkspaceProps) {
  const campaignMap = useMemo(() => new Map(campaigns.map((campaign) => [campaign.id, campaign])), [campaigns]);

  const forecastPoints = useMemo(() => {
    const actual = Array.from({ length: 12 }).map((_, index) => {
      const value = revenueAttributed * (0.45 + (index / 11) * 0.55) * (0.9 + (index % 3) * 0.05);
      return { label: `W${index + 1}`, actual: value, projected: value * (1.06 + index * 0.01) };
    });

    return actual;
  }, [revenueAttributed]);

  const maxForecast = Math.max(...forecastPoints.map((point) => Math.max(point.actual, point.projected)), 1);

  const rows = byCampaign.map((row) => {
    const campaign = campaignMap.get(row.campaignId);
    return {
      id: row.campaignId,
      name: campaign?.name ?? (row.campaignId === "unattributed" ? "Unattributed" : row.campaignId.slice(0, 8)),
      budget: Number(campaign?.budget ?? 0),
      revenue: row.revenue,
      profit: row.profit
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DateRangePicker defaultDays={30} fromKey="from" toKey="to" />
        <button
          type="button"
          onClick={() => downloadCsv(rows.map((row) => ({ campaign: row.name, revenue: row.revenue, profit: row.profit, budget: row.budget })))}
          className="rounded-lg bg-magenta px-3 py-2 text-xs font-medium text-white"
        >
          Export CSV
        </button>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Revenue Forecasting</p>
          <Badge variant="info">30d projection</Badge>
        </div>

        <div className="grid grid-cols-12 gap-2">
          {forecastPoints.map((point) => {
            const actualHeight = Math.max((point.actual / maxForecast) * 100, 6);
            const projectedHeight = Math.max((point.projected / maxForecast) * 100, 8);

            return (
              <div key={point.label} className="text-center">
                <div className="relative mx-auto h-28 w-6">
                  <div
                    className="absolute bottom-0 left-1/2 w-4 -translate-x-1/2 rounded-sm bg-magenta/25"
                    style={{ height: `${projectedHeight}%` }}
                  />
                  <div
                    className="absolute bottom-0 left-1/2 w-2 -translate-x-1/2 rounded-sm bg-magenta"
                    style={{ height: `${actualHeight}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-slate-400">{point.label}</p>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-semibold text-ink dark:text-slate-100">Budget vs Actual</p>
        <div className="space-y-3">
          {rows.map((row) => {
            const ratio = row.budget > 0 ? row.revenue / row.budget : 0;
            const variant = ratio > 1 ? "danger" : ratio > 0.85 ? "warning" : "success";
            const width = Math.min(100, ratio * 100);

            return (
              <div key={row.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <Link href={row.id === "unattributed" ? "/app/orders" : `/app/campaigns/${row.id}`} className="text-sm font-medium text-magenta hover:underline">
                    {row.name}
                  </Link>
                  <Badge variant={variant}>{formatCurrency(row.revenue)} / {formatCurrency(row.budget)}</Badge>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10">
                  <div className={`h-2 rounded-full ${variant === "danger" ? "bg-rose-500" : variant === "warning" ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.max(width, 4)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-white/10">
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">P&L Statement</th>
              <th className="px-4 py-3 text-right text-[11px] uppercase tracking-wider text-slate-400">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-slate-100/70 dark:border-white/5">
              <td className="px-4 py-3">Attributed Revenue</td>
              <td className="px-4 py-3 text-right font-medium">{formatCurrency(revenueAttributed)}</td>
            </tr>
            <tr className="border-t border-slate-100/70 dark:border-white/5">
              <td className="px-4 py-3">Creator Costs</td>
              <td className="px-4 py-3 text-right font-medium">{formatCurrency(creatorCosts)}</td>
            </tr>
            <tr className="border-t border-slate-100/70 dark:border-white/5">
              <td className="px-4 py-3">Gross Profit</td>
              <td className="px-4 py-3 text-right font-medium">{formatCurrency(netProfit)}</td>
            </tr>
            <tr className="border-t border-slate-100/70 bg-slate-50/70 dark:border-white/5 dark:bg-white/[0.03]">
              <td className="px-4 py-3 font-semibold">Net Margin</td>
              <td className="px-4 py-3 text-right font-semibold">{formatPercent(revenueAttributed > 0 ? netProfit / revenueAttributed : 0, 1)}</td>
            </tr>
          </tbody>
        </table>
      </Card>
    </div>
  );
}
