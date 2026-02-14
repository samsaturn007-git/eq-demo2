import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { formatCompactNumber, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Creator } from "@/lib/types";

export default async function CreatorsPage() {
  const result = await apiGet<{ creators: Creator[] }>("/api/creators");
  const creators = result.data?.creators ?? [];
  const verifiedCount = creators.filter((creator) => creator.verified).length;
  const avgEngagement =
    creators.length > 0 ? creators.reduce((sum, creator) => sum + Number(creator.engagement_rate ?? 0), 0) / creators.length : 0;
  const lowRiskCount = creators.filter((creator) => Number(creator.fraud_risk_score ?? 0) <= 0.1).length;

  const rows = creators.map((creator) => ({
    creator: (
      <Link href={`/app/creators/${creator.id}`} className="font-semibold text-ocean hover:underline">
        {creator.handle ?? "Unnamed creator"}
      </Link>
    ),
    platform: creator.platform ?? "-",
    followers: formatCompactNumber(creator.followers ?? 0),
    engagement: formatPercent(Number(creator.engagement_rate ?? 0), 1),
    quality: (
      <Badge variant={Number(creator.fraud_risk_score ?? 0) <= 0.1 ? "success" : Number(creator.fraud_risk_score ?? 0) <= 0.2 ? "warning" : "danger"}>
        Risk {(Number(creator.fraud_risk_score ?? 0) * 100).toFixed(0)}
      </Badge>
    ),
    verified: <Badge variant={creator.verified ? "success" : "neutral"}>{creator.verified ? "Verified" : "Pending"}</Badge>
  }));

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Creator Network</h2>
        <p className="mt-1 text-sm text-slate-600">Track creator quality, reach, and channel mix in one place.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Creators Loaded" value={String(creators.length)} hint={result.error ? `Fallback active: ${result.error}` : "Live API data"} />
        <InsightCard title="Verified Profiles" value={String(verifiedCount)} hint="Ready for premium briefs and paid amplification." />
        <InsightCard title="Avg Engagement" value={formatPercent(avgEngagement, 1)} hint={`${lowRiskCount} low-risk creators`} />
      </div>

      <Table
        columns={[
          { key: "creator", label: "Creator" },
          { key: "platform", label: "Platform" },
          { key: "followers", label: "Followers" },
          { key: "engagement", label: "Engagement" },
          { key: "quality", label: "Quality" },
          { key: "verified", label: "Verification" }
        ]}
        rows={rows}
        emptyMessage="No creators found."
      />
    </section>
  );
}
