import { InsightCard } from "@/components/ai/InsightCard";
import { BrandWorkspace } from "@/components/brand/BrandWorkspace";
import { getDemoBrandAssets } from "@/lib/demo-data";

export default function BrandPage() {
  const assets = getDemoBrandAssets();
  const approvedCount = assets.filter((asset) => asset.status === "approved").length;

  const assetsByType = assets.reduce((acc, asset) => {
    acc[asset.type] = (acc[asset.type] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Workspace</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Brand System</h2>
        <p className="mt-1 text-[13px] text-slate-500">Asset gallery, approvals, uploads, sharing, and AI-generated brand guidance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Assets" valueNumber={assets.length} valueFormat="number" hint="Logos, palettes, templates, and voice packs." />
        <InsightCard title="Approved" valueNumber={approvedCount} valueFormat="number" hint="Ready for creator-facing briefs." />
        <InsightCard title="Drafting" valueNumber={assets.length - approvedCount} valueFormat="number" hint="Pending creative review." />
        <InsightCard title="Asset Types" valueNumber={Object.keys(assetsByType).length} valueFormat="number" hint={Object.entries(assetsByType).map(([key, value]) => `${value} ${key}`).join(", ")} />
      </div>

      <BrandWorkspace initialAssets={assets} />
    </section>
  );
}
