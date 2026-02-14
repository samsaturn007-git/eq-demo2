import { InsightCard } from "@/components/ai/InsightCard";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate, formatNumber, formatPercent } from "@/lib/formatting";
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
  const revenue = orders.reduce((sum, o) => sum + Number(o.total ?? 0), 0);
  const margin = orders.reduce((sum, o) => sum + Number(o.margin_estimate ?? 0), 0);
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;
  const marginRate = revenue > 0 ? margin / revenue : 0;

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const rows = orders.map((order) => ({
    order: <span className="font-medium">{order.external_order_id || order.id.slice(0, 8)}</span>,
    campaign: <span className="text-[12px] text-slate-500">{order.campaign_id ? order.campaign_id.slice(0, 12) : "-"}</span>,
    customer: order.customer_id || "-",
    total: <span className="font-medium">{formatCurrency(Number(order.total ?? 0))}</span>,
    margin: <span className={Number(order.margin_estimate ?? 0) < 0 ? "text-rose-600" : ""}>{formatCurrency(Number(order.margin_estimate ?? 0))}</span>,
    status: <Badge variant={statusVariant(order.status)}>{order.status}</Badge>,
    created: <span className="text-[12px] text-slate-500">{formatDate(order.created_at)}</span>
  }));

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Finance</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Orders & Attribution</h2>
        <p className="mt-1 text-[13px] text-slate-500">Order funnel performance with creator-linked revenue visibility.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Orders" value={formatNumber(orders.length)} hint={result.error ? `Fallback: ${result.error}` : "Live API data"} />
        <InsightCard title="Revenue" value={formatCurrency(revenue)} hint={`${deliveredCount} delivered orders`} />
        <InsightCard title="Estimated Margin" value={formatCurrency(margin)} hint={`Margin rate: ${formatPercent(marginRate, 1)}`} />
        <InsightCard title="Conversion" value={`${deliveredCount}/${orders.length}`} hint="Delivered / total orders ratio." />
      </div>

      {/* Order Status Distribution */}
      <div className="grid gap-4 md:grid-cols-5">
        {["placed", "shipped", "delivered", "returned", "cancelled"].map((status) => (
          <Card key={status} className="text-center">
            <p className="text-xl font-semibold text-ink">{statusCounts[status] ?? 0}</p>
            <Badge variant={statusVariant(status)} className="mt-1">{status}</Badge>
          </Card>
        ))}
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
