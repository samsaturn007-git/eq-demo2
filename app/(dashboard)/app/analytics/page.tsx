import { AnalyticsHub } from "@/components/analytics/AnalyticsHub";
import { apiGet } from "@/lib/server-api";
import type { Campaign, Creator, Order } from "@/lib/types";

export default async function AnalyticsPage() {
  const [campaignResult, creatorResult, orderResult] = await Promise.all([
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns"),
    apiGet<{ creators: Creator[] }>("/api/creators"),
    apiGet<{ orders: Order[] }>("/api/orders")
  ]);

  const campaigns = campaignResult.data?.campaigns ?? [];
  const creators = creatorResult.data?.creators ?? [];
  const orders = orderResult.data?.orders ?? [];

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Overview</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Analytics & Reporting Hub</h2>
        <p className="mt-1 text-[13px] text-slate-500">Unified analytics workspace spanning campaign performance, creator ROI, and financial reporting.</p>
      </div>

      <AnalyticsHub campaigns={campaigns} creators={creators} orders={orders} />
    </section>
  );
}
