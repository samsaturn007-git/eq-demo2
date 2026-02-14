import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { formatCompactNumber, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Creator } from "@/lib/types";

type CreatorDetailPageProps = {
  params: {
    creatorId: string;
  };
};

export default async function CreatorDetailPage({ params }: CreatorDetailPageProps) {
  const result = await apiGet<{ creator: Creator }>(`/api/creators/${params.creatorId}`);
  const creator = result.data?.creator ?? null;
  const metadataRows = Object.entries(creator?.metadata ?? {});
  const fraudScore = Number(creator?.fraud_risk_score ?? 0);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Creator Profile</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">{creator?.handle ?? "Creator Profile"}</h2>
        <p className="mt-1 text-[13px] text-slate-500">Detailed profile snapshot for recruitment and campaign fit decisions.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Followers" value={formatCompactNumber(creator?.followers ?? 0)} hint={creator?.platform ?? "Unknown platform"} />
        <InsightCard title="Engagement" value={formatPercent(Number(creator?.engagement_rate ?? 0), 1)} hint={`Location: ${creator?.location ?? "-"}`} />
        <InsightCard
          title="Fraud Risk"
          value={`${(fraudScore * 100).toFixed(0)} / 100`}
          hint={result.error ? `Fallback active: ${result.error}` : fraudScore < 0.2 ? "Low risk" : fraudScore < 0.5 ? "Moderate risk" : "High risk"}
        />
        <InsightCard title="Languages" value={String(creator?.languages?.length ?? 1)} hint={creator?.languages?.join(", ") || "en"} />
      </div>

      <Card className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Profile Status</p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={creator?.verified ? "success" : "warning"}>{creator?.verified ? "Verified" : "Needs Review"}</Badge>
          <Badge variant="neutral">{creator?.platform ?? "-"}</Badge>
          <Badge variant="info">{creator?.languages?.join(", ") || "en"}</Badge>
          {fraudScore < 0.2 ? (
            <Badge variant="success">Low Fraud Risk</Badge>
          ) : fraudScore < 0.5 ? (
            <Badge variant="warning">Moderate Risk</Badge>
          ) : (
            <Badge variant="danger">High Risk</Badge>
          )}
        </div>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="text-center space-y-1">
          <p className="text-lg font-semibold text-ink dark:text-slate-100">{formatCompactNumber(creator?.followers ?? 0)}</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Followers</p>
        </Card>
        <Card className="text-center space-y-1">
          <p className="text-lg font-semibold text-ink dark:text-slate-100">{formatPercent(Number(creator?.engagement_rate ?? 0), 1)}</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Engagement Rate</p>
        </Card>
        <Card className="text-center space-y-1">
          <p className="text-lg font-semibold text-ink dark:text-slate-100">{creator?.location ?? "-"}</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Location</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Metadata</p>
        {metadataRows.length > 0 ? (
          metadataRows.map(([key, value]) => (
            <div key={key} className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2 first:border-t-0 first:pt-0 dark:border-white/5">
              <p className="text-[13px] text-slate-500">{key}</p>
              <p className="text-[13px] font-medium text-ink dark:text-slate-300">{typeof value === "string" ? value : JSON.stringify(value)}</p>
            </div>
          ))
        ) : (
          <p className="text-[13px] text-slate-500">No metadata available for this creator yet.</p>
        )}
      </Card>

      <Card>
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Creator ID</p>
        <p className="mt-1 font-mono text-[13px] text-slate-600 dark:text-slate-400">{params.creatorId}</p>
      </Card>
    </section>
  );
}
