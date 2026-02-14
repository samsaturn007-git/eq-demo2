import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { CampaignPortfolio } from "@/components/campaigns/CampaignPortfolio";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign } from "@/lib/types";

export default async function CampaignsPage() {
  const result = await apiGet<{ campaigns: Campaign[] }>("/api/campaigns");
  const campaigns = result.data?.campaigns ?? [];
  const liveCount = campaigns.filter((campaign) => campaign.status === "live").length;
  const recruitingCount = campaigns.filter((campaign) => campaign.status === "recruiting").length;
  const draftCount = campaigns.filter((campaign) => campaign.status === "draft").length;
  const totalBudget = campaigns.reduce((sum, campaign) => sum + Number(campaign.budget ?? 0), 0);
  const avgCommission = campaigns.length > 0
    ? campaigns.reduce((sum, campaign) => sum + Number(campaign.commission_rate ?? 0), 0) / campaigns.length
    : 0;

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
          <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Campaign Portfolio</h2>
          <p className="mt-1 text-[13px] text-slate-500">Manage launch stages, budget pacing, and creator execution by workflow view.</p>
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

      <CampaignPortfolio initialCampaigns={campaigns} />
    </section>
  );
}
