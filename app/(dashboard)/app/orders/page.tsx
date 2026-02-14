import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { formatCurrency, formatDate, formatNumber } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Order } from "@/lib/types";

function statusVariant(status: string) {
  if (status === "delivered") return "success" as const;
  if (status === "placed" || status === "shipped") return "info" as const;
  if (status === "returned" || status === "cancelled") return "danger" as const;
  return "neutral" as const;
}

export default async function OrdersPage() {
  const result = await apiGet<{ orders: Order[] }>("/api/orders");
  const orders = result.data?.orders ?? [];
  const revenue = orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const margin = orders.reduce((sum, order) => sum + Number(order.margin_estimate ?? 0), 0);
  const deliveredCount = orders.filter((order) => order.status === "delivered").length;

  const rows = orders.map((order) => ({
    order: order.external_order_id || order.id.slice(0, 8),
    campaign: order.campaign_id ? order.campaign_id.slice(0, 8) : "-",
    customer: order.customer_id || "-",
    total: formatCurrency(Number(order.total ?? 0)),
    margin: formatCurrency(Number(order.margin_estimate ?? 0)),
    status: <Badge variant={statusVariant(order.status)}>{order.status}</Badge>,
    created: formatDate(order.created_at)
  }));

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Orders & Attribution</h2>
        <p className="mt-1 text-sm text-slate-600">Order funnel performance with creator-linked revenue visibility.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Orders Loaded" value={formatNumber(orders.length)} hint={result.error ? `Fallback active: ${result.error}` : "Live API data"} />
        <InsightCard title="Revenue" value={formatCurrency(revenue)} hint={`${deliveredCount} delivered orders`} />
        <InsightCard title="Estimated Margin" value={formatCurrency(margin)} hint="Margin estimate from order records." />
      </div>

      <Table
        columns={[
          { key: "order", label: "Order" },
          { key: "campaign", label: "Campaign" },
          { key: "customer", label: "Customer" },
          { key: "total", label: "Total" },
          { key: "margin", label: "Margin" },
          { key: "status", label: "Status" },
          { key: "created", label: "Created" }
        ]}
        rows={rows}
        emptyMessage="No orders available."
      />
    </section>
  );
}
