import { InsightCard } from "@/components/ai/InsightCard";
import { OrdersWorkspace } from "@/components/orders/OrdersWorkspace";
import { formatPercent } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign, Creator, Order } from "@/lib/types";

export default async function OrdersPage() {
  const [orderResult, campaignResult, creatorResult] = await Promise.all([
    apiGet<{ orders: Order[] }>("/api/orders"),
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns"),
    apiGet<{ creators: Creator[] }>("/api/creators")
  ]);

  const orders = orderResult.data?.orders ?? [];
  const campaigns = campaignResult.data?.campaigns ?? [];
  const creators = creatorResult.data?.creators ?? [];

  const revenue = orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const margin = orders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const deliveredCount = orders.filter((order) => order.status === "delivered").length;
  const marginRate = revenue > 0 ? margin / revenue : 0;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Finance</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Attribution Tracking</h2>
        <p className="mt-1 text-[13px] text-slate-500">Operational order view with attribution links, timelines, and customer journey context.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Orders" valueNumber={orders.length} valueFormat="number" hint={orderResult.error ? `Fallback: ${orderResult.error}` : "Live API data"} />
        <InsightCard title="Revenue" valueNumber={revenue} valueFormat="currency" hint={`${deliveredCount} delivered orders`} />
        <InsightCard title="Estimated Margin" valueNumber={margin} valueFormat="currency" hint={`Margin rate: ${formatPercent(marginRate, 1)}`} />
        <InsightCard title="Conversion" value={`${deliveredCount}/${orders.length}`} hint="Delivered / total orders ratio" />
      </div>

      <OrdersWorkspace initialOrders={orders} campaigns={campaigns} creators={creators} />
    </section>
  );
}
