import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { Card } from "@/components/ui/card";
import { formatCompactNumber, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Creator } from "@/lib/types";

export default async function CreatorsPage() {
  const result = await apiGet<{ creators: Creator[] }>("/api/creators");
  const creators = result.data?.creators ?? [];
  const verifiedCount = creators.filter((c) => c.verified).length;
  const avgEngagement = creators.length > 0 ? creators.reduce((sum, c) => sum + Number(c.engagement_rate ?? 0), 0) / creators.length : 0;
  const lowRiskCount = creators.filter((c) => Number(c.fraud_risk_score ?? 0) <= 0.1).length;
  const totalFollowers = creators.reduce((sum, c) => sum + (c.followers ?? 0), 0);

  const platformCounts = creators.reduce((acc, c) => {
    const p = c.platform ?? "unknown";
    acc[p] = (acc[p] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const rows = creators.map((creator) => ({
    creator: (
      <Link href={`/app/creators/${creator.id}`} className="font-medium text-magenta hover:underline">
        {creator.handle ?? "Unnamed"}
      </Link>
    ),
    platform: <Badge variant="neutral">{creator.platform ?? "-"}</Badge>,
    followers: <span className="font-medium">{formatCompactNumber(creator.followers ?? 0)}</span>,
    engagement: formatPercent(Number(creator.engagement_rate ?? 0), 1),
    quality: (
      <Badge variant={Number(creator.fraud_risk_score ?? 0) <= 0.1 ? "success" : Number(creator.fraud_risk_score ?? 0) <= 0.2 ? "warning" : "danger"}>
        Risk {(Number(creator.fraud_risk_score ?? 0) * 100).toFixed(0)}%
      </Badge>
    ),
    verified: <Badge variant={creator.verified ? "success" : "neutral"}>{creator.verified ? "Verified" : "Pending"}</Badge>
  }));

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Creator Network</h2>
        <p className="mt-1 text-[13px] text-slate-500">Track creator quality, reach, and channel mix in one place.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Creators" value={String(creators.length)} hint={result.error ? `Fallback: ${result.error}` : "Live API data"} />
        <InsightCard title="Verified" value={String(verifiedCount)} hint="Ready for premium briefs and paid amplification." />
        <InsightCard title="Avg Engagement" value={formatPercent(avgEngagement, 1)} hint={`${lowRiskCount} low-risk creators`} />
        <InsightCard title="Total Reach" value={formatCompactNumber(totalFollowers)} hint="Combined follower count across all creators." />
      </div>

      {/* Platform Distribution */}
      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(platformCounts).map(([platform, count]) => (
          <Card key={platform} className="flex items-center justify-between">
            <div>
              <p className="text-[12px] text-slate-500 capitalize">{platform}</p>
              <p className="text-lg font-semibold text-ink">{count} creators</p>
            </div>
            <Badge variant="neutral">{((count / creators.length) * 100).toFixed(0)}%</Badge>
          </Card>
        ))}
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
