import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { getDemoBrandAssets } from "@/lib/demo-data";
import { formatDateTime } from "@/lib/formatting";

export default function BrandPage() {
  const assets = getDemoBrandAssets();
  const approvedCount = assets.filter((a) => a.status === "approved").length;

  const assetsByType = assets.reduce((acc, a) => {
    acc[a.type] = (acc[a.type] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Workspace</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Brand System</h2>
        <p className="mt-1 text-[13px] text-slate-500">Centralize assets and voice guidance for campaign consistency.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Assets" value={String(assets.length)} hint="Logos, palettes, templates, voice packs." />
        <InsightCard title="Approved" value={String(approvedCount)} hint="Ready for creator-facing briefs." />
        <InsightCard title="Drafting" value={String(assets.length - approvedCount)} hint="Pending creative review." />
        <InsightCard title="Asset Types" value={String(Object.keys(assetsByType).length)} hint={Object.entries(assetsByType).map(([k, v]) => `${v} ${k}`).join(", ")} />
      </div>

      {/* Asset Type Distribution */}
      <div className="grid gap-4 md:grid-cols-4">
        {Object.entries(assetsByType).map(([type, count]) => (
          <Card key={type} className="flex items-center justify-between">
            <div>
              <p className="text-[12px] text-slate-500 capitalize">{type}</p>
              <p className="text-lg font-semibold text-ink">{count}</p>
            </div>
            <Badge variant="neutral">{type}</Badge>
          </Card>
        ))}
      </div>

      <Card className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink">Asset Library</p>
          <p className="text-[11px] text-slate-400">{assets.length} assets</p>
        </div>
        {assets.map((asset) => (
          <div key={asset.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-white/5">
            <div>
              <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{asset.name}</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">{asset.type}</span>
                <span className="text-[10px] text-slate-400">Updated {formatDateTime(asset.updated_at)}</span>
              </div>
            </div>
            <Badge variant={asset.status === "approved" ? "success" : "warning"}>{asset.status}</Badge>
          </div>
        ))}
      </Card>

      <Card className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Brand Guidelines</p>
        <p className="text-[12px] leading-relaxed text-slate-500">
          Maintain consistency across all creator-facing content by using approved assets. Voice packs ensure brand tone is preserved
          in AI-generated replies and campaign briefs. All assets undergo creative review before being marked as approved.
        </p>
      </Card>
    </section>
  );
}
