import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { getDemoBrandAssets } from "@/lib/demo-data";
import { formatDateTime } from "@/lib/formatting";

export default function BrandPage() {
  const assets = getDemoBrandAssets();
  const approvedCount = assets.filter((asset) => asset.status === "approved").length;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Brand System</h2>
        <p className="mt-1 text-sm text-slate-600">Centralize assets and voice guidance for campaign consistency.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Assets" value={String(assets.length)} hint="Logos, palettes, templates, voice packs." />
        <InsightCard title="Approved" value={String(approvedCount)} hint="Ready for creator-facing briefs." />
        <InsightCard title="Drafting" value={String(assets.length - approvedCount)} hint="Pending creative review." />
      </div>

      <Card className="space-y-3">
        {assets.map((asset) => (
          <div key={asset.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-medium text-slate-900">{asset.name}</p>
              <Badge variant={asset.status === "approved" ? "success" : "warning"}>{asset.status}</Badge>
            </div>
            <p className="mt-1 text-xs uppercase tracking-[0.08em] text-slate-500">{asset.type}</p>
            <p className="mt-1 text-xs text-slate-500">Updated {formatDateTime(asset.updated_at)}</p>
          </div>
        ))}
      </Card>
    </section>
  );
}
