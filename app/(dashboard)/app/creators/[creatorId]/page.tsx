import { notFound } from "next/navigation";
import { InsightCard } from "@/components/ai/InsightCard";
import { CreatorDetailWorkspace } from "@/components/creators/CreatorDetailWorkspace";
import { formatCompactNumber, formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign, Creator, Order } from "@/lib/types";

type CreatorDetailPageProps = {
  params: {
    creatorId: string;
  };
};

export default async function CreatorDetailPage({ params }: CreatorDetailPageProps) {
  const [creatorResult, campaignsResult, ordersResult] = await Promise.all([
    apiGet<{ creator: Creator }>(`/api/creators/${params.creatorId}`),
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns"),
    apiGet<{ orders: Order[] }>("/api/orders")
  ]);

  const creator = creatorResult.data?.creator ?? null;

  if (!creator) {
    notFound();
  }

  const campaigns = campaignsResult.data?.campaigns ?? [];
  const orders = ordersResult.data?.orders ?? [];
  const fraudScore = Number(creator.fraud_risk_score ?? 0);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Creator Profile</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">
          {creator.handle ?? "Creator Profile"}
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">Creator intelligence hub with campaign history, outreach workflow, and portfolio quality context.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Followers" value={formatCompactNumber(creator.followers ?? 0)} hint={creator.platform ?? "Unknown platform"} />
        <InsightCard title="Engagement" value={formatPercent(Number(creator.engagement_rate ?? 0), 1)} hint={`Location: ${creator.location ?? "-"}`} />
        <InsightCard title="Fraud Risk" value={`${(fraudScore * 100).toFixed(0)} / 100`} hint={fraudScore < 0.2 ? "Low risk" : fraudScore < 0.5 ? "Moderate risk" : "High risk"} />
        <InsightCard title="Languages" value={String(creator.languages?.length ?? 1)} hint={creator.languages?.join(", ") || "en"} />
      </div>

      <CreatorDetailWorkspace creator={creator} campaigns={campaigns} orders={orders} />
    </section>
  );
}
