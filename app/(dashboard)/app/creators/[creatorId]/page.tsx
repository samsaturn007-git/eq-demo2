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

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">{creator?.handle ?? "Creator Profile"}</h2>
        <p className="mt-1 text-sm text-slate-600">Detailed profile snapshot for recruitment and campaign fit decisions.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Followers" value={formatCompactNumber(creator?.followers ?? 0)} hint={creator?.platform ?? "Unknown platform"} />
        <InsightCard title="Engagement" value={formatPercent(Number(creator?.engagement_rate ?? 0), 1)} hint={`Location: ${creator?.location ?? "-"}`} />
        <InsightCard
          title="Fraud Risk"
          value={`${(Number(creator?.fraud_risk_score ?? 0) * 100).toFixed(0)} / 100`}
          hint={result.error ? `Fallback active: ${result.error}` : "Model score"}
        />
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={creator?.verified ? "success" : "warning"}>{creator?.verified ? "Verified" : "Needs Review"}</Badge>
          <Badge variant="neutral">{creator?.platform ?? "-"}</Badge>
          <Badge variant="info">{creator?.languages?.join(", ") || "en"}</Badge>
        </div>
        <p className="text-sm text-slate-700">Creator ID: <span className="font-mono">{params.creatorId}</span></p>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-semibold text-slate-900">Metadata</p>
        {metadataRows.length > 0 ? (
          metadataRows.map(([key, value]) => (
            <div key={key} className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2 first:border-t-0 first:pt-0">
              <p className="text-sm text-slate-500">{key}</p>
              <p className="text-sm font-medium text-slate-800">{typeof value === "string" ? value : JSON.stringify(value)}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-600">No metadata available for this creator yet.</p>
        )}
      </Card>
    </section>
  );
}
