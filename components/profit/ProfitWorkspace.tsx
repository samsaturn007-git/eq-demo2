"use client";

import Link from "next/link";
import { useMemo } from "react";
import { DualBarTimelineChart, TrendAreaChart } from "@/components/analytics/ChartPrimitives";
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

type ExportRow = {
  campaign: string;
  revenue: number;
  profit: number;
  budget: number;
};

function downloadCsv(rows: ExportRow[]) {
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

function abbreviate(label: string, max = 12) {
  return label.length <= max ? label : `${label.slice(0, max - 1)}…`;
}

export function ProfitWorkspace({ revenueAttributed, creatorCosts, netProfit, byCampaign, campaigns }: ProfitWorkspaceProps) {
  const campaignMap = useMemo(() => new Map(campaigns.map((campaign) => [campaign.id, campaign])), [campaigns]);

  const rows = useMemo(() => {
    return byCampaign
      .map((row) => {
        const campaign = campaignMap.get(row.campaignId);
        return {
          id: row.campaignId,
          name: campaign?.name ?? (row.campaignId === "unattributed" ? "Unattributed" : row.campaignId.slice(0, 8)),
          budget: Number(campaign?.budget ?? 0),
          revenue: row.revenue,
          profit: row.profit
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  }, [byCampaign, campaignMap]);

  const forecastPoints = useMemo(() => {
    return Array.from({ length: 12 }).map((_, index) => {
      const actual = revenueAttributed * (0.45 + (index / 11) * 0.55) * (0.9 + (index % 3) * 0.05);
      const projected = actual * (1.06 + index * 0.01);
      return {
        label: `W${index + 1}`,
        actual,
        projected
      };
    });
  }, [revenueAttributed]);

  const scenarioForecast = {
    best: revenueAttributed * 1.22,
    expected: revenueAttributed * 1.12,
    worst: revenueAttributed * 0.91
  };

  const scaleMax = Math.max(revenueAttributed, creatorCosts, Math.abs(netProfit), 1);
  const marginRate = revenueAttributed > 0 ? netProfit / revenueAttributed : 0;

  const budgetPoints = rows.slice(0, 10).map((row) => {
    const target = row.budget > 0 ? row.budget : Math.max(row.revenue, 1);
    const ratio = target > 0 ? row.revenue / target : 0;
    const tone: "success" | "warning" | "danger" = ratio > 1 ? "danger" : ratio > 0.85 ? "warning" : "success";

    return {
      label: abbreviate(row.name, 10),
      target,
      actual: row.revenue,
      tone
    };
  });

  const cashflowPoints = [
    { label: "Revenue", target: revenueAttributed, actual: revenueAttributed, tone: "neutral" as const },
    { label: "Costs", target: revenueAttributed, actual: creatorCosts, tone: "danger" as const },
    { label: "Net", target: revenueAttributed, actual: Math.max(netProfit, 0), tone: netProfit >= 0 ? ("success" as const) : ("danger" as const) }
  ];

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
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Revenue Waterfall</p>
          <Badge variant={netProfit >= 0 ? "success" : "danger"}>{netProfit >= 0 ? "Profitable" : "Loss risk"}</Badge>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { label: "Revenue", value: revenueAttributed, tone: "bg-blue-500/85" },
            { label: "Costs", value: creatorCosts, tone: "bg-rose-500/85" },
            { label: "Net Profit", value: netProfit, tone: netProfit >= 0 ? "bg-emerald-500/85" : "bg-rose-500/85" }
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">{item.label}</p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{formatCurrency(item.value)}</p>
              <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-white/10">
                <div className={`h-1.5 rounded-full ${item.tone}`} style={{ width: `${Math.max(8, Math.min((Math.abs(item.value) / scaleMax) * 100, 100))}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-100/90 bg-white/65 p-2 dark:border-white/10 dark:bg-white/[0.02]">
          <p className="mb-2 text-xs text-slate-500">Reference baseline in gray, actual values in color.</p>
          <DualBarTimelineChart points={cashflowPoints} valueFormatter={formatCurrency} minWidth={420} height={220} />
        </div>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Revenue Forecasting</p>
          <Badge variant="info">30d projection</Badge>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Best case</p>
            <p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-300">{formatCurrency(scenarioForecast.best)}</p>
          </div>
          <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Expected</p>
            <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{formatCurrency(scenarioForecast.expected)}</p>
          </div>
          <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Worst case</p>
            <p className="mt-1 text-sm font-semibold text-rose-600 dark:text-rose-300">{formatCurrency(scenarioForecast.worst)}</p>
          </div>
        </div>

        <TrendAreaChart
          points={forecastPoints.map((point) => ({ label: point.label, value: point.actual, secondary: point.projected }))}
          valueFormatter={formatCurrency}
          className="rounded-xl border border-slate-100/90 bg-white/65 p-2 dark:border-white/10 dark:bg-white/[0.02]"
        />
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Budget vs Actual</p>
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-slate-400/60" />
              Budget
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-magenta" />
              Revenue
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100/90 bg-white/65 p-2 dark:border-white/10 dark:bg-white/[0.02]">
          <DualBarTimelineChart points={budgetPoints} valueFormatter={formatCurrency} />
        </div>

        <div className="space-y-3">
          {rows.map((row) => {
            const targetBudget = row.budget > 0 ? row.budget : Math.max(row.revenue, 1);
            const ratio = row.revenue / targetBudget;
            const variant = ratio > 1 ? "danger" : ratio > 0.85 ? "warning" : "success";
            const revenueWidth = Math.min((row.revenue / Math.max(targetBudget, row.revenue, 1)) * 100, 100);
            const budgetWidth = Math.min((targetBudget / Math.max(targetBudget, row.revenue, 1)) * 100, 100);

            return (
              <div key={row.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <Link href={row.id === "unattributed" ? "/app/orders" : `/app/campaigns/${row.id}`} className="text-sm font-medium text-magenta hover:underline">
                    {row.name}
                  </Link>
                  <Badge variant={variant}>{formatCurrency(row.revenue)} / {formatCurrency(row.budget)}</Badge>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Budget</span>
                    <span>{formatCurrency(row.budget)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10">
                    <div className="h-1.5 rounded-full bg-slate-400/70" style={{ width: `${Math.max(6, budgetWidth)}%` }} />
                  </div>

                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Revenue</span>
                    <span>{formatCurrency(row.revenue)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10">
                    <div className="h-1.5 rounded-full bg-magenta" style={{ width: `${Math.max(6, revenueWidth)}%` }} />
                  </div>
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
              <td className="px-4 py-3 text-right font-semibold">{formatPercent(marginRate, 1)}</td>
            </tr>
          </tbody>
        </table>
      </Card>
    </div>
  );
}
