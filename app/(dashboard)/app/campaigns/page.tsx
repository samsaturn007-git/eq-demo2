import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign } from "@/lib/types";

export default async function CampaignsPage() {
  const result = await apiGet<{ campaigns: Campaign[] }>("/api/campaigns");
  const campaigns = result.data?.campaigns ?? [];
  const liveCount = campaigns.filter((c) => c.status === "live").length;
  const recruitingCount = campaigns.filter((c) => c.status === "recruiting").length;
  const draftCount = campaigns.filter((c) => c.status === "draft").length;
  const totalBudget = campaigns.reduce((sum, c) => sum + Number(c.budget ?? 0), 0);
  const avgCommission = campaigns.length > 0 ? campaigns.reduce((sum, c) => sum + Number(c.commission_rate ?? 0), 0) / campaigns.length : 0;

  const rows = campaigns.map((campaign) => ({
    campaign: (
      <Link href={`/app/campaigns/${campaign.id}`} className="font-medium text-magenta hover:underline">
        {campaign.name ?? "Untitled campaign"}
      </Link>
    ),
    status: (
      <Badge variant={campaign.status === "live" ? "success" : campaign.status === "recruiting" ? "info" : campaign.status === "paused" ? "warning" : "neutral"}>
        {campaign.status}
      </Badge>
    ),
    objective: <p className="max-w-md text-[13px] text-slate-600 dark:text-slate-400">{campaign.objective ?? "-"}</p>,
    budget: <span className="font-medium">{formatCurrency(Number(campaign.budget ?? 0))}</span>,
    commission: formatPercent(Number(campaign.commission_rate ?? 0), 0),
    timeline: <span className="text-[12px] text-slate-500">{formatDate(campaign.start_at)} - {formatDate(campaign.end_at)}</span>
  }));

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
          <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Campaign Portfolio</h2>
          <p className="mt-1 text-[13px] text-slate-500">Manage launch stages, creator matching, and budget pacing.</p>
        </div>
        <Link href="/app/campaigns/new">
          <Button>New Campaign</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Campaigns" value={String(campaigns.length)} hint="Across all lifecycle stages." />
        <InsightCard title="Live / Recruiting" value={`${liveCount} / ${recruitingCount}`} hint={`${draftCount} in draft`} />
        <InsightCard title="Allocated Budget" value={formatCurrency(totalBudget)} hint={result.error ? `Fallback: ${result.error}` : "Live API data"} />
        <InsightCard title="Avg Commission" value={formatPercent(avgCommission, 1)} hint="Blended rate across portfolio." />
      </div>

      {/* Campaign Status Breakdown */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Live", count: liveCount, variant: "success" as const },
          { label: "Recruiting", count: recruitingCount, variant: "info" as const },
          { label: "Paused", count: campaigns.filter((c) => c.status === "paused").length, variant: "warning" as const },
          { label: "Completed", count: campaigns.filter((c) => c.status === "completed").length, variant: "neutral" as const }
        ].map((item) => (
          <Card key={item.label} className="flex items-center justify-between">
            <div>
              <p className="text-[12px] text-slate-500">{item.label}</p>
              <p className="text-xl font-semibold text-ink">{item.count}</p>
            </div>
            <Badge variant={item.variant}>{item.label}</Badge>
          </Card>
        ))}
      </div>

      <Table
        columns={[
          { key: "campaign", label: "Campaign" },
          { key: "status", label: "Status" },
          { key: "objective", label: "Objective" },
          { key: "budget", label: "Budget" },
          { key: "commission", label: "Commission" },
          { key: "timeline", label: "Timeline" }
        ]}
        rows={rows}
        emptyMessage="No campaigns found yet."
      />
    </section>
  );
}
