import { InsightCard } from "@/components/ai/InsightCard";
import { CreatorNetwork } from "@/components/creators/CreatorNetwork";
import { apiGet } from "@/lib/server-api";
import type { Creator } from "@/lib/types";

export default async function CreatorsPage() {
  const result = await apiGet<{ creators: Creator[] }>("/api/creators");
  const creators = result.data?.creators ?? [];
  const verifiedCount = creators.filter((creator) => creator.verified).length;
  const avgEngagement = creators.length > 0
    ? creators.reduce((sum, creator) => sum + Number(creator.engagement_rate ?? 0), 0) / creators.length
    : 0;
  const lowRiskCount = creators.filter((creator) => Number(creator.fraud_risk_score ?? 0) <= 0.1).length;
  const totalFollowers = creators.reduce((sum, creator) => sum + (creator.followers ?? 0), 0);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Creator Network</h2>
        <p className="mt-1 text-[13px] text-slate-500">Discovery, filtering, and comparison workspace for creator sourcing and recruitment.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Creators" valueNumber={creators.length} valueFormat="number" hint={result.error ? `Fallback: ${result.error}` : "Live API data"} />
        <InsightCard title="Verified" valueNumber={verifiedCount} valueFormat="number" hint="Ready for premium briefs and paid amplification." />
        <InsightCard title="Avg Engagement" valueNumber={avgEngagement} valueFormat="percent" valueFractionDigits={1} hint={`${lowRiskCount} low-risk creators`} />
        <InsightCard title="Total Reach" valueNumber={totalFollowers} valueFormat="compact" valueFractionDigits={1} hint="Combined follower count across all creators." />
      </div>

      <CreatorNetwork initialCreators={creators} />
    </section>
  );
}
