"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { FilterBar } from "@/components/ui/FilterBar";
import { SlideOver } from "@/components/ui/SlideOver";
import { useToast } from "@/components/ui/ToastProvider";
import { formatCurrency, formatDate } from "@/lib/formatting";
import type { Campaign, Creator, Order, OrderStatus } from "@/lib/types";

type OrdersWorkspaceProps = {
  initialOrders: Order[];
  campaigns: Campaign[];
  creators: Creator[];
};

function estimateFraudRisk(order: Order) {
  let score = 0.04;

  if (Number(order.total ?? 0) > 5000) score += 0.16;
  if (Number(order.total ?? 0) > 3000) score += 0.08;
  if (order.status === "returned") score += 0.18;
  if (order.status === "cancelled") score += 0.22;
  if (!order.attributed_creator_id) score += 0.05;

  return Math.min(0.94, Number(score.toFixed(2)));
}

function downloadOrdersCsv(rows: Order[]) {
  const headers = ["order_id", "customer_id", "status", "total", "campaign_id", "creator_id", "margin_estimate", "created_at"];
  const csv = [
    headers.join(","),
    ...rows.map((order) => [
      order.external_order_id ?? order.id,
      order.customer_id ?? "",
      order.status,
      Number(order.total ?? 0),
      order.campaign_id ?? "",
      order.attributed_creator_id ?? "",
      Number(order.margin_estimate ?? 0),
      order.created_at
    ].join(","))
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function OrdersWorkspace({ initialOrders, campaigns, creators }: OrdersWorkspaceProps) {
  const { notify } = useToast();
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilters, setStatusFilters] = useState<OrderStatus[]>([]);
  const [campaignFilters, setCampaignFilters] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);

  const campaignMap = useMemo(() => new Map(campaigns.map((campaign) => [campaign.id, campaign])), [campaigns]);
  const creatorMap = useMemo(() => new Map(creators.map((creator) => [creator.id, creator])), [creators]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const inSearch = `${order.external_order_id ?? ""} ${order.customer_id ?? ""}`.toLowerCase().includes(search.toLowerCase());
      const inStatus = statusFilters.length === 0 || statusFilters.includes(order.status);
      const inCampaign = campaignFilters.length === 0 || campaignFilters.includes(order.campaign_id ?? "");
      return inSearch && inStatus && inCampaign;
    });
  }, [campaignFilters, orders, search, statusFilters]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const detailOrder = detailId ? orders.find((order) => order.id === detailId) ?? null : null;

  function toggleStatus(status: OrderStatus) {
    setStatusFilters((prev) => (prev.includes(status) ? prev.filter((item) => item !== status) : [...prev, status]));
  }

  function toggleCampaign(campaignId: string) {
    setCampaignFilters((prev) => (prev.includes(campaignId) ? prev.filter((item) => item !== campaignId) : [...prev, campaignId]));
  }

  function applyBulk(nextStatus: OrderStatus) {
    setOrders((prev) => prev.map((order) => (selectedSet.has(order.id) ? { ...order, status: nextStatus } : order)));
    notify({
      tone: "success",
      title: `${selectedSet.size} orders updated`,
      description: `Status changed to ${nextStatus}.`
    });
    setSelectedIds([]);
  }

  return (
    <div className="space-y-4">
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by order or customer ID"
        chips={[
          { id: "placed", label: "Placed", active: statusFilters.includes("placed") },
          { id: "shipped", label: "Shipped", active: statusFilters.includes("shipped") },
          { id: "delivered", label: "Delivered", active: statusFilters.includes("delivered") },
          { id: "returned", label: "Returned", active: statusFilters.includes("returned") },
          { id: "cancelled", label: "Cancelled", active: statusFilters.includes("cancelled") }
        ]}
        onChipToggle={(id) => toggleStatus(id as OrderStatus)}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              downloadOrdersCsv(filteredOrders);
              notify({
                tone: "info",
                title: "Orders CSV exported",
                description: `${filteredOrders.length} rows downloaded.`
              });
            }}
            className="rounded-md bg-magenta px-3 py-2 text-xs font-medium text-white"
          >
            Export CSV
          </button>
        }
        bottomSlot={
          <div className="flex flex-wrap gap-1.5">
            {campaigns.slice(0, 6).map((campaign) => (
              <button
                key={campaign.id}
                type="button"
                onClick={() => toggleCampaign(campaign.id)}
                className={`rounded-full border px-2 py-0.5 text-xs ${campaignFilters.includes(campaign.id) ? "border-magenta text-magenta" : "border-slate-200 text-slate-500"}`}
              >
                {campaign.name ?? campaign.id.slice(0, 6)}
              </button>
            ))}
          </div>
        }
      />

      {selectedIds.length > 0 ? (
        <div className="sticky top-16 z-10 flex items-center justify-between rounded-xl border border-magenta/20 bg-magenta/8 px-3 py-2 dark:bg-magenta/10">
          <p className="text-sm text-slate-700 dark:text-slate-200">{selectedIds.length} selected</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => applyBulk("shipped")} className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">Mark Shipped</button>
            <button type="button" onClick={() => applyBulk("delivered")} className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">Mark Delivered</button>
          </div>
        </div>
      ) : null}

      <div className="eq-surface overflow-x-auto rounded-2xl p-0">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-white/10">
              <th className="px-4 py-3" />
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Order</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Campaign</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Customer</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Total</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Risk</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Status</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => {
              const fraudRisk = estimateFraudRisk(order);
              const highValue = Number(order.total ?? 0) >= 5000;

              return (
                <tr key={order.id} className={`cursor-pointer border-t border-slate-100/70 hover:bg-slate-50/60 dark:border-white/5 dark:hover:bg-white/[0.03] ${highValue ? "bg-amber-50/25 dark:bg-amber-500/5" : ""}`} onClick={() => setDetailId(order.id)}>
                  <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                    <input type="checkbox" checked={selectedSet.has(order.id)} onChange={() => setSelectedIds((prev) => prev.includes(order.id) ? prev.filter((id) => id !== order.id) : [...prev, order.id])} />
                  </td>
                  <td className="px-4 py-3 font-medium">{order.external_order_id ?? order.id.slice(0, 8)}</td>
                  <td className="px-4 py-3">
                    {order.campaign_id ? (
                      <Link href={`/app/campaigns/${order.campaign_id}`} onClick={(event) => event.stopPropagation()} className="text-magenta hover:underline">
                        {campaignMap.get(order.campaign_id)?.name ?? order.campaign_id.slice(0, 8)}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {order.customer_id ? (
                      <div className="flex items-center gap-2">
                        <Avatar label={order.customer_id} size="sm" />
                        <Link href="/app/inbox" onClick={(event) => event.stopPropagation()} className="text-magenta hover:underline">
                          {order.customer_id}
                        </Link>
                      </div>
                    ) : "-"}
                  </td>
                  <td className="px-4 py-3 font-medium">{formatCurrency(Number(order.total ?? 0))}</td>
                  <td className="px-4 py-3">
                    <Badge variant={fraudRisk > 0.4 ? "danger" : fraudRisk > 0.2 ? "warning" : "success"}>
                      {(fraudRisk * 100).toFixed(0)}%
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={order.status === "delivered" ? "success" : order.status === "returned" || order.status === "cancelled" ? "danger" : "info"}>{order.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDate(order.created_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <SlideOver
        open={Boolean(detailOrder)}
        onClose={() => setDetailId(null)}
        title={detailOrder ? `Order ${detailOrder.external_order_id ?? detailOrder.id.slice(0, 8)}` : "Order Detail"}
        subtitle="Attribution, margin, and fulfillment timeline"
      >
        {detailOrder ? (
          <div className="space-y-4">
            {(() => {
              const fraudRisk = estimateFraudRisk(detailOrder);
              return (
                <div className="rounded-xl border border-slate-100 p-3 dark:border-white/10">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Risk Profile</p>
                  <div className="mt-1 flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink dark:text-slate-100">Fraud score {(fraudRisk * 100).toFixed(0)}%</p>
                    <Badge variant={fraudRisk > 0.4 ? "danger" : fraudRisk > 0.2 ? "warning" : "success"}>
                      {fraudRisk > 0.4 ? "Review" : fraudRisk > 0.2 ? "Monitor" : "Low risk"}
                    </Badge>
                  </div>
                </div>
              );
            })()}

            <div className="rounded-xl border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs uppercase tracking-wider text-slate-400">Customer</p>
              <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{detailOrder.customer_id ?? "Unknown"}</p>
              <p className="mt-1 text-xs text-slate-500">Total: {formatCurrency(Number(detailOrder.total ?? 0))} • Margin {formatCurrency(Number(detailOrder.margin_estimate ?? 0))}</p>
            </div>

            <div className="rounded-xl border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs uppercase tracking-wider text-slate-400">Attribution</p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                Campaign: {detailOrder.campaign_id ? campaignMap.get(detailOrder.campaign_id)?.name ?? detailOrder.campaign_id : "Unattributed"}
              </p>
              <div className="mt-1 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <Avatar label={creatorMap.get(detailOrder.attributed_creator_id ?? "")?.handle ?? "Unknown"} size="sm" />
                <p>
                  Creator: {detailOrder.attributed_creator_id ? creatorMap.get(detailOrder.attributed_creator_id)?.handle ?? detailOrder.attributed_creator_id : "Unknown"}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs uppercase tracking-wider text-slate-400">Status Timeline</p>
              <div className="mt-2 space-y-2">
                {[
                  { label: "Placed", active: true },
                  { label: "Shipped", active: ["shipped", "delivered", "returned"].includes(detailOrder.status) },
                  { label: "Delivered", active: ["delivered", "returned"].includes(detailOrder.status) }
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.active ? "bg-magenta" : "bg-slate-300"}`} />
                    <p className={`text-xs ${item.active ? "text-slate-700 dark:text-slate-200" : "text-slate-400"}`}>{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 p-3 dark:border-white/10">
              <p className="text-xs uppercase tracking-wider text-slate-400">Customer Journey</p>
              <p className="mt-1 text-xs text-slate-500">Referred by creator → land on campaign page → checkout conversion → repeat order probability: medium</p>
            </div>
          </div>
        ) : null}
      </SlideOver>
    </div>
  );
}
