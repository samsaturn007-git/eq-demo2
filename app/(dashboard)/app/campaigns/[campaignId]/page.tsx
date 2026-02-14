import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { Table } from "@/components/ui/Table";
import { formatCompactNumber, formatCurrency, formatDate, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign, CampaignMatch } from "@/lib/types";

type CampaignDetailPageProps = {
  params: {
    campaignId: string;
  };
};

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const result = await apiGet<{ campaign: Campaign; matches: CampaignMatch[] }>(
    `/api/campaigns/${params.campaignId}`
  );

  const campaign = result.data?.campaign ?? null;
  const matches = result.data?.matches ?? [];
  const averageFit = matches.length > 0 ? matches.reduce((sum, match) => sum + Number(match.fit_score ?? 0), 0) / matches.length : 0;
  const averagePredictedRoi =
    matches.length > 0 ? matches.reduce((sum, match) => sum + Number(match.predicted_roi ?? 0), 0) / matches.length : 0;

  const rows = matches.map((match) => ({
    creator: match.creator?.handle ?? match.creator_id,
    platform: match.creator?.platform ?? "-",
    followers: formatCompactNumber(match.creator?.followers ?? 0),
    fit: formatPercent(match.fit_score ?? 0, 0),
    roi: `${Number(match.predicted_roi ?? 0).toFixed(1)}x`,
    status: <Badge variant="info">{match.status}</Badge>
  }));

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">{campaign?.name ?? "Campaign Detail"}</h2>
        <p className="mt-1 text-sm text-slate-600">Performance overview, creator match quality, and execution timeline.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Budget" value={formatCurrency(Number(campaign?.budget ?? 0))} hint="Current planned spend." />
        <InsightCard title="Avg Match Fit" value={formatPercent(averageFit, 0)} hint={`${matches.length} creator matches`} />
        <InsightCard
          title="Predicted ROI"
          value={`${averagePredictedRoi.toFixed(1)}x`}
          hint={result.error ? `Fallback active: ${result.error}` : "Model-assisted estimate"}
        />
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={
              campaign?.status === "live"
                ? "success"
                : campaign?.status === "recruiting"
                  ? "info"
                  : campaign?.status === "paused"
                    ? "warning"
                    : "neutral"
            }
          >
            {campaign?.status ?? "unknown"}
          </Badge>
          <p className="text-xs text-slate-500">
            {formatDate(campaign?.start_at)} - {formatDate(campaign?.end_at)}
          </p>
        </div>
        <p className="text-sm font-medium text-slate-900">{campaign?.objective ?? "No objective provided."}</p>
        <p className="text-sm text-slate-600">{campaign?.brief ?? "No campaign brief yet."}</p>
      </Card>

      <Table
        columns={[
          { key: "creator", label: "Creator" },
          { key: "platform", label: "Platform" },
          { key: "followers", label: "Followers" },
          { key: "fit", label: "Fit Score" },
          { key: "roi", label: "Pred. ROI" },
          { key: "status", label: "Status" }
        ]}
        rows={rows}
        emptyMessage="No matched creators for this campaign yet."
      />

      <Card>
        <p className="text-xs uppercase tracking-[0.1em] text-slate-500">Campaign ID</p>
        <p className="mt-1 font-mono text-sm text-slate-800">{params.campaignId}</p>
      </Card>
    </section>
  );
}
