"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs } from "@/components/ui/Tabs";
import { formatCompactNumber, formatCurrency, formatDate, formatPercent } from "@/lib/formatting";
import type { Campaign, CampaignMatch, CampaignStatus, Order } from "@/lib/types";

type CampaignDetailWorkspaceProps = {
  campaign: Campaign;
  matches: CampaignMatch[];
  orders: Order[];
};

export function CampaignDetailWorkspace({ campaign, matches, orders }: CampaignDetailWorkspaceProps) {
  const [tab, setTab] = useState("overview");
  const [status, setStatus] = useState<CampaignStatus>(campaign.status);
  const [message, setMessage] = useState<string | null>(null);

  const campaignOrders = useMemo(() => orders.filter((order) => order.campaign_id === campaign.id), [campaign.id, orders]);
  const attributedRevenue = campaignOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const attributedSpend = Math.round(attributedRevenue * 0.44);

  const averageFit = matches.length > 0
    ? matches.reduce((sum, match) => sum + Number(match.fit_score ?? 0), 0) / matches.length
    : 0;

  const averagePredictedRoi = matches.length > 0
    ? matches.reduce((sum, match) => sum + Number(match.predicted_roi ?? 0), 0) / matches.length
    : 0;

  const approvedCount = matches.filter((match) => ["approved", "posted", "accepted"].includes(match.status)).length;

  const pacingData = useMemo(() => {
    const budget = Number(campaign.budget ?? 0);
    const points = Array.from({ length: 8 }).map((_, index) => {
      const ratio = (index + 1) / 8;
      const pace = budget * ratio;
      const actual = attributedSpend * ratio * (0.82 + (index % 3) * 0.08);
      return {
        label: `W${index + 1}`,
        pace,
        actual
      };
    });

    return points;
  }, [attributedSpend, campaign.budget]);

  const maxPacing = Math.max(...pacingData.map((point) => Math.max(point.actual, point.pace)), 1);

  async function changeStatus(nextStatus: CampaignStatus) {
    setStatus(nextStatus);
    setMessage(null);

    const response = await fetch(`/api/campaigns/${campaign.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus })
    });

    const payload = (await response.json().catch(() => null)) as { warning?: string } | null;

    if (!response.ok) {
      setMessage("Unable to update status.");
      return;
    }

    setMessage(payload?.warning ? `Updated in demo mode. ${payload.warning}` : "Status updated.");
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={status === "live" ? "success" : status === "paused" ? "warning" : "neutral"}>{status}</Badge>
            <span className="text-[12px] text-slate-400">{formatDate(campaign.start_at)} - {formatDate(campaign.end_at)}</span>
          </div>
          <DropdownMenu
            label="Change Status"
            items={[
              { id: "draft", label: "Set Draft", onSelect: () => changeStatus("draft") },
              { id: "recruiting", label: "Set Recruiting", onSelect: () => changeStatus("recruiting") },
              { id: "live", label: "Set Live", onSelect: () => changeStatus("live") },
              { id: "paused", label: "Pause", onSelect: () => changeStatus("paused") },
              { id: "completed", label: "Complete", onSelect: () => changeStatus("completed") }
            ]}
          />
        </div>
        <p className="text-[13px] font-medium text-ink dark:text-slate-200">{campaign.objective ?? "No objective provided."}</p>
        <p className="text-[13px] text-slate-500">{campaign.brief ?? "No campaign brief yet."}</p>
        {message ? <p className="text-xs text-slate-500">{message}</p> : null}
      </Card>

      <Tabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "creators", label: "Creators", count: matches.length },
          { id: "content", label: "Content" },
          { id: "analytics", label: "Analytics" }
        ]}
      />

      {tab === "overview" ? (
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Budget</p>
            <p className="text-xl font-semibold text-ink dark:text-slate-100">{formatCurrency(Number(campaign.budget ?? 0))}</p>
          </Card>
          <Card className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Attributed Revenue</p>
            <p className="text-xl font-semibold text-ink dark:text-slate-100">{formatCurrency(attributedRevenue)}</p>
          </Card>
          <Card className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Avg Fit</p>
            <p className="text-xl font-semibold text-ink dark:text-slate-100">{formatPercent(averageFit, 0)}</p>
          </Card>
          <Card className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Predicted ROI</p>
            <p className="text-xl font-semibold text-ink dark:text-slate-100">{averagePredictedRoi.toFixed(1)}x</p>
          </Card>
        </div>
      ) : null}

      {tab === "creators" ? (
        <Card className="overflow-x-auto p-0">
          {matches.length === 0 ? (
            <div className="p-4">
              <EmptyState title="No creator matches" description="Run creator matching to populate this campaign pipeline." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-white/10">
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Creator</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Platform</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Followers</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Fit</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">ROI</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((match) => (
                  <tr key={match.id} className="border-t border-slate-100/70 dark:border-white/5">
                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{match.creator?.handle ?? match.creator_id}</td>
                    <td className="px-4 py-3"><Badge variant="neutral">{match.creator?.platform ?? "-"}</Badge></td>
                    <td className="px-4 py-3">{formatCompactNumber(match.creator?.followers ?? 0)}</td>
                    <td className="px-4 py-3">{formatPercent(match.fit_score ?? 0, 0)}</td>
                    <td className="px-4 py-3">{Number(match.predicted_roi ?? 0).toFixed(1)}x</td>
                    <td className="px-4 py-3"><Badge variant="info">{match.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      ) : null}

      {tab === "content" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {matches.length === 0 ? (
            <div className="md:col-span-2">
              <EmptyState title="No content yet" description="Creator submissions and approvals will appear here." />
            </div>
          ) : (
            matches.slice(0, 6).map((match, index) => (
              <Card key={match.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink dark:text-slate-100">Asset #{index + 1}</p>
                  <Badge variant={index % 3 === 0 ? "warning" : "success"}>{index % 3 === 0 ? "Review" : "Approved"}</Badge>
                </div>
                <p className="text-xs text-slate-500">Creator {match.creator?.handle ?? "Unknown"}</p>
                <div className="h-28 rounded-lg bg-gradient-to-br from-slate-100 to-slate-50 dark:from-white/5 dark:to-white/[0.02]" />
                <p className="text-xs text-slate-500">Performance prediction: {Number(match.predicted_roi ?? 0).toFixed(1)}x ROI</p>
              </Card>
            ))
          )}
        </div>
      ) : null}

      {tab === "analytics" ? (
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">Budget Pacing</p>
            <Badge variant={attributedSpend > Number(campaign.budget ?? 0) ? "danger" : "success"}>
              {attributedSpend > Number(campaign.budget ?? 0) ? "Over pace" : "On pace"}
            </Badge>
          </div>

          <div className="grid grid-cols-8 gap-2">
            {pacingData.map((point) => {
              const actualHeight = Math.max((point.actual / maxPacing) * 100, 6);
              const paceHeight = Math.max((point.pace / maxPacing) * 100, 6);
              const overPace = point.actual > point.pace;

              return (
                <div key={point.label} className="space-y-1 text-center">
                  <div className="relative mx-auto h-28 w-6">
                    <div className="absolute bottom-0 left-0 right-0 rounded-sm bg-slate-200/80 dark:bg-white/10" style={{ height: `${paceHeight}%` }} />
                    <div className={`absolute bottom-0 left-1/2 w-3 -translate-x-1/2 rounded-sm ${overPace ? "bg-amber-500" : "bg-emerald-500"}`} style={{ height: `${actualHeight}%` }} />
                  </div>
                  <p className="text-[10px] text-slate-400">{point.label}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-2 md:grid-cols-3">
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Approved Creators</p>
              <p className="text-lg font-semibold text-ink dark:text-slate-100">{approvedCount}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Spend Estimate</p>
              <p className="text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(attributedSpend)}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Revenue</p>
              <p className="text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(attributedRevenue)}</p>
            </div>
          </div>
        </Card>
      ) : null}

      <div className="flex gap-2">
        <Button variant="secondary">Invite More Creators</Button>
        <Button variant="secondary">Export Summary</Button>
      </div>
    </div>
  );
}
