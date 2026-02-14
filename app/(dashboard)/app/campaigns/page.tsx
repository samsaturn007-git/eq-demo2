import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { formatCurrency, formatDate, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign } from "@/lib/types";

export default async function CampaignsPage() {
  const result = await apiGet<{ campaigns: Campaign[] }>("/api/campaigns");
  const campaigns = result.data?.campaigns ?? [];
  const liveCount = campaigns.filter((campaign) => campaign.status === "live").length;
  const recruitingCount = campaigns.filter((campaign) => campaign.status === "recruiting").length;
  const totalBudget = campaigns.reduce((sum, campaign) => sum + Number(campaign.budget ?? 0), 0);

  const rows = campaigns.map((campaign) => ({
    campaign: (
      <Link href={`/app/campaigns/${campaign.id}`} className="font-semibold text-ocean hover:underline">
        {campaign.name ?? "Untitled campaign"}
      </Link>
    ),
    status: (
      <Badge
        variant={
          campaign.status === "live"
            ? "success"
            : campaign.status === "recruiting"
              ? "info"
              : campaign.status === "paused"
                ? "warning"
                : "neutral"
        }
      >
        {campaign.status}
      </Badge>
    ),
    objective: <p className="max-w-md text-slate-700">{campaign.objective ?? "-"}</p>,
    budget: formatCurrency(Number(campaign.budget ?? 0)),
    commission: formatPercent(Number(campaign.commission_rate ?? 0), 0),
    timeline: `${formatDate(campaign.start_at)} - ${formatDate(campaign.end_at)}`
  }));

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Campaign Portfolio</h2>
          <p className="mt-1 text-sm text-slate-600">Manage launch stages, creator matching, and budget pacing.</p>
        </div>
        <Link href="/app/campaigns/new">
          <Button>Create New</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Total Campaigns" value={String(campaigns.length)} hint="Across all lifecycle stages." />
        <InsightCard title="Live / Recruiting" value={`${liveCount} / ${recruitingCount}`} hint="Current launch pressure." />
        <InsightCard
          title="Allocated Budget"
          value={formatCurrency(totalBudget)}
          hint={result.error ? `Fallback active: ${result.error}` : "Live API data available."}
        />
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
