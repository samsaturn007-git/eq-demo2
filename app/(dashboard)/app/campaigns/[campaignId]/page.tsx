import { notFound } from "next/navigation";
import { InsightCard } from "@/components/ai/InsightCard";
import { AIMarketingGenerator } from "@/components/campaigns/AIMarketingGenerator";
import { AIInfluencerMatcher } from "@/components/campaigns/AIInfluencerMatcher";
import { CampaignDetailWorkspace } from "@/components/campaigns/CampaignDetailWorkspace";
import { apiGet } from "@/lib/server-api";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import type { Campaign, CampaignMatch, Order } from "@/lib/types";

type CampaignDetailPageProps = {
  params: {
    campaignId: string;
  };
};

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const [campaignResult, ordersResult] = await Promise.all([
    apiGet<{ campaign: Campaign; matches: CampaignMatch[] }>(`/api/campaigns/${params.campaignId}`),
    apiGet<{ orders: Order[] }>("/api/orders")
  ]);

  const campaign = campaignResult.data?.campaign ?? null;

  if (!campaign) {
    notFound();
  }

  const matches = campaignResult.data?.matches ?? [];
  const orders = ordersResult.data?.orders ?? [];

  const averageFit = matches.length > 0
    ? matches.reduce((sum, match) => sum + Number(match.fit_score ?? 0), 0) / matches.length
    : 0;

  const averagePredictedRoi = matches.length > 0
    ? matches.reduce((sum, match) => sum + Number(match.predicted_roi ?? 0), 0) / matches.length
    : 0;

  const approvedCount = matches.filter((match) => ["approved", "accepted", "posted"].includes(match.status)).length;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Campaign Detail</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">
          {campaign.name ?? "Campaign Detail"}
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">Execution and performance view with status transitions, content flow, and pacing control.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Budget" value={formatCurrency(Number(campaign.budget ?? 0))} hint="Planned spend allocation" />
        <InsightCard title="Avg Match Fit" value={formatPercent(averageFit, 0)} hint={`${matches.length} creator matches evaluated`} />
        <InsightCard title="Predicted ROI" value={`${averagePredictedRoi.toFixed(1)}x`} hint="Model-assisted estimate" />
        <InsightCard title="Approved Creators" value={String(approvedCount)} hint="Ready or posted" />
      </div>

      <CampaignDetailWorkspace campaign={campaign} matches={matches} orders={orders} />

      <div className="grid gap-6 xl:grid-cols-2">
        <AIInfluencerMatcher
          campaignId={params.campaignId}
          campaignName={campaign.name ?? "this campaign"}
          campaignObjective={campaign.objective ?? ""}
        />
        <AIMarketingGenerator campaignName={campaign.name ?? "this campaign"} />
      </div>
    </section>
  );
}
