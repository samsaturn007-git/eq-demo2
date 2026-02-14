import { InsightCard } from "@/components/ai/InsightCard";
import { AIInfluencerMatcher } from "@/components/campaigns/AIInfluencerMatcher";
import { AIMarketingGenerator } from "@/components/campaigns/AIMarketingGenerator";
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
  const approvedCount = matches.filter((m) => m.status === "approved").length;
  const pendingCount = matches.filter((m) => m.status === "pending" || m.status === "shortlisted").length;

  const rows = matches.map((match) => ({
    creator: <span className="font-medium">{match.creator?.handle ?? match.creator_id}</span>,
    platform: <Badge variant="neutral">{match.creator?.platform ?? "-"}</Badge>,
    followers: formatCompactNumber(match.creator?.followers ?? 0),
    fit: <span className={Number(match.fit_score ?? 0) >= 0.8 ? "font-medium text-emerald-600" : ""}>{formatPercent(match.fit_score ?? 0, 0)}</span>,
    roi: <span className="font-medium">{`${Number(match.predicted_roi ?? 0).toFixed(1)}x`}</span>,
    status: <Badge variant="info">{match.status}</Badge>
  }));

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Campaign Detail</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">{campaign?.name ?? "Campaign Detail"}</h2>
        <p className="mt-1 text-[13px] text-slate-500">Performance overview, creator match quality, and execution timeline.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Budget" value={formatCurrency(Number(campaign?.budget ?? 0))} hint="Current planned spend allocation." />
        <InsightCard title="Avg Match Fit" value={formatPercent(averageFit, 0)} hint={`${matches.length} creator matches evaluated`} />
        <InsightCard
          title="Predicted ROI"
          value={`${averagePredictedRoi.toFixed(1)}x`}
          hint={result.error ? `Fallback active: ${result.error}` : "Model-assisted estimate"}
        />
        <InsightCard title="Match Pipeline" value={`${approvedCount} / ${matches.length}`} hint={`${pendingCount} pending review`} />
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
          <span className="text-[12px] text-slate-400">
            {formatDate(campaign?.start_at)} &mdash; {formatDate(campaign?.end_at)}
          </span>
        </div>
        <p className="text-[13px] font-medium text-ink dark:text-slate-200">{campaign?.objective ?? "No objective provided."}</p>
        <p className="text-[13px] text-slate-500">{campaign?.brief ?? "No campaign brief yet."}</p>
      </Card>

      {/* Match Quality Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="text-center space-y-1">
          <p className="text-lg font-semibold text-ink dark:text-slate-100">{approvedCount}</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Approved</p>
        </Card>
        <Card className="text-center space-y-1">
          <p className="text-lg font-semibold text-ink dark:text-slate-100">{pendingCount}</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Pending</p>
        </Card>
        <Card className="text-center space-y-1">
          <p className="text-lg font-semibold text-ink dark:text-slate-100">{formatPercent(averageFit, 0)}</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Avg Fit Score</p>
        </Card>
      </div>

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

      {/* AI Tools Section */}
      <div className="grid gap-6 xl:grid-cols-2">
        <AIInfluencerMatcher
          campaignId={params.campaignId}
          campaignName={campaign?.name ?? "this campaign"}
          campaignObjective={campaign?.objective ?? ""}
        />
        <AIMarketingGenerator campaignName={campaign?.name ?? "this campaign"} />
      </div>

      <Card>
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Campaign ID</p>
        <p className="mt-1 font-mono text-[13px] text-slate-600 dark:text-slate-400">{params.campaignId}</p>
      </Card>
    </section>
  );
}
