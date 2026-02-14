"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { FilterBar } from "@/components/ui/FilterBar";
import { Modal } from "@/components/ui/Modal";
import { SlideOver } from "@/components/ui/SlideOver";
import { useToast } from "@/components/ui/ToastProvider";
import { formatCurrency, formatDate } from "@/lib/formatting";
import type { Campaign, Creator, Payout, PayoutStatus } from "@/lib/types";

type PayoutsWorkspaceProps = {
  initialPayouts: Payout[];
  creators: Creator[];
  campaigns: Campaign[];
};

export function PayoutsWorkspace({ initialPayouts, creators, campaigns }: PayoutsWorkspaceProps) {
  const { notify } = useToast();
  const [payouts, setPayouts] = useState(initialPayouts);
  const [search, setSearch] = useState("");
  const [statusFilters, setStatusFilters] = useState<PayoutStatus[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [scheduleMode, setScheduleMode] = useState("now");
  const [scheduleDate, setScheduleDate] = useState("");

  const creatorMap = useMemo(() => new Map(creators.map((creator) => [creator.id, creator])), [creators]);
  const campaignMap = useMemo(() => new Map(campaigns.map((campaign) => [campaign.id, campaign])), [campaigns]);

  const filteredPayouts = useMemo(() => {
    return payouts.filter((payout) => {
      const creatorHandle = payout.creator_id ? creatorMap.get(payout.creator_id)?.handle ?? payout.creator_id : "";
      const inSearch = `${payout.id} ${creatorHandle}`.toLowerCase().includes(search.toLowerCase());
      const inStatus = statusFilters.length === 0 || statusFilters.includes(payout.status);
      return inSearch && inStatus;
    });
  }, [creatorMap, payouts, search, statusFilters]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const invoicePayout = invoiceId ? payouts.find((payout) => payout.id === invoiceId) ?? null : null;

  async function approvePayout(payoutId: string, silent = false) {
    const response = await fetch("/api/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payoutId })
    });

    if (!response.ok) {
      if (!silent) {
        notify({
          tone: "error",
          title: "Payout approval failed",
          description: "The payout could not be approved."
        });
      }
      return;
    }

    setPayouts((prev) => prev.map((payout) => (payout.id === payoutId ? { ...payout, status: "approved" } : payout)));
    if (!silent) {
      notify({
        tone: "success",
        title: "Payout approved",
        description: `Payout ${payoutId.slice(0, 8)} moved to approved.`
      });
    }
  }

  async function approveSelected() {
    await Promise.all(selectedIds.map((id) => approvePayout(id, true)));
    notify({
      tone: "success",
      title: `${selectedIds.length} payouts processed`,
      description: "Batch approval completed."
    });
    setSelectedIds([]);
  }

  const heldCount = payouts.filter((payout) => payout.status === "held").length;
  const highRiskCount = payouts.filter((payout) => payout.status === "held" || payout.status === "failed").length;

  return (
    <div className="space-y-4">
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by payout ID or creator"
        chips={[
          { id: "pending", label: "Pending", active: statusFilters.includes("pending") },
          { id: "approved", label: "Approved", active: statusFilters.includes("approved") },
          { id: "paid", label: "Paid", active: statusFilters.includes("paid") },
          { id: "held", label: "Held", active: statusFilters.includes("held") },
          { id: "failed", label: "Failed", active: statusFilters.includes("failed") }
        ]}
        onChipToggle={(id) =>
          setStatusFilters((prev) => (prev.includes(id as PayoutStatus) ? prev.filter((item) => item !== id) : [...prev, id as PayoutStatus]))
        }
        rightSlot={<button type="button" onClick={() => setScheduleOpen(true)} className="rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">Schedule Payouts</button>}
      />

      <div className="grid gap-3 md:grid-cols-3">
        <div className="eq-surface rounded-xl p-3">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Held Payouts</p>
          <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{heldCount}</p>
        </div>
        <div className="eq-surface rounded-xl p-3">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Fraud Risk Distribution</p>
          <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{highRiskCount} high risk</p>
        </div>
        <div className="eq-surface rounded-xl p-3">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Pending Volume</p>
          <p className="mt-1 text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(filteredPayouts.filter((payout) => payout.status === "pending").reduce((sum, payout) => sum + Number(payout.amount ?? 0), 0))}</p>
        </div>
      </div>

      {selectedIds.length > 0 ? (
        <div className="sticky top-16 z-10 flex items-center justify-between rounded-xl border border-magenta/20 bg-magenta/8 px-3 py-2 dark:bg-magenta/10">
          <p className="text-sm text-slate-700 dark:text-slate-200">{selectedIds.length} selected</p>
          <button
            type="button"
            onClick={approveSelected}
            className="rounded-md bg-magenta px-3 py-1.5 text-xs font-medium text-white"
          >
            Approve Selected ({selectedIds.length})
          </button>
        </div>
      ) : null}

      <div className="eq-surface overflow-x-auto rounded-2xl p-0">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-white/10">
              <th className="px-4 py-3" />
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Payout</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Creator</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Campaign</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Amount</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Status</th>
              <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayouts.map((payout) => (
              <tr key={payout.id} className="border-t border-slate-100/70 dark:border-white/5">
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedSet.has(payout.id)}
                    onChange={() => setSelectedIds((prev) => prev.includes(payout.id) ? prev.filter((id) => id !== payout.id) : [...prev, payout.id])}
                  />
                </td>
                <td className="px-4 py-3 font-medium">{payout.id.slice(0, 8)}</td>
                <td className="px-4 py-3">
                  {payout.creator_id ? (
                    <div className="flex items-center gap-2">
                      <Avatar label={creatorMap.get(payout.creator_id)?.handle ?? payout.creator_id.slice(0, 8)} size="sm" accent />
                      <Link href={`/app/creators/${payout.creator_id}`} className="text-magenta hover:underline">
                        {creatorMap.get(payout.creator_id)?.handle ?? payout.creator_id.slice(0, 8)}
                      </Link>
                    </div>
                  ) : "-"}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{payout.campaign_id ? campaignMap.get(payout.campaign_id)?.name ?? payout.campaign_id.slice(0, 8) : "-"}</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(Number(payout.amount ?? 0))}</td>
                <td className="px-4 py-3">
                  <Badge variant={payout.status === "paid" || payout.status === "approved" ? "success" : payout.status === "failed" ? "danger" : "warning"}>
                    <span className="inline-flex items-center gap-1.5 capitalize">
                      {payout.status === "pending" ? <span className="eq-status-dot bg-amber-500" /> : null}
                      <span>{payout.status}</span>
                    </span>
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {payout.status === "pending" ? (
                      <button type="button" onClick={() => approvePayout(payout.id)} className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">Approve</button>
                    ) : null}
                    <button type="button" onClick={() => setInvoiceId(payout.id)} className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">Invoice</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Payout Scheduling"
        footer={<button
          type="button"
          onClick={() => {
            setScheduleOpen(false);
            notify({
              tone: "success",
              title: "Schedule updated",
              description: scheduleMode === "date" ? `Next payout run on ${scheduleDate || "selected date"}.` : "Automated payout cadence updated."
            });
          }}
          className="rounded-md bg-magenta px-3 py-1.5 text-xs font-medium text-white"
        >Apply Schedule</button>}
      >
        <div className="space-y-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="radio" name="scheduleMode" value="now" checked={scheduleMode === "now"} onChange={(event) => setScheduleMode(event.target.value)} />
            Pay Now
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="scheduleMode" value="date" checked={scheduleMode === "date"} onChange={(event) => setScheduleMode(event.target.value)} />
            Schedule for date
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="scheduleMode" value="semi-monthly" checked={scheduleMode === "semi-monthly"} onChange={(event) => setScheduleMode(event.target.value)} />
            Pay on 1st/15th
          </label>
          {scheduleMode === "date" ? (
            <input
              type="date"
              value={scheduleDate}
              onChange={(event) => setScheduleDate(event.target.value)}
              className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm"
            />
          ) : null}
        </div>
      </Modal>

      <SlideOver
        open={Boolean(invoicePayout)}
        onClose={() => setInvoiceId(null)}
        title={invoicePayout ? `Invoice #${invoicePayout.id.slice(0, 8)}` : "Invoice"}
        subtitle="Preview and export"
      >
        {invoicePayout ? (
          <div className="space-y-3 rounded-xl border border-slate-100 p-3 dark:border-white/10">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">Creator Invoice</p>
            <p className="text-xs text-slate-500">Creator: {invoicePayout.creator_id ? creatorMap.get(invoicePayout.creator_id)?.handle ?? invoicePayout.creator_id : "Unknown"}</p>
            <p className="text-xs text-slate-500">Campaign: {invoicePayout.campaign_id ? campaignMap.get(invoicePayout.campaign_id)?.name ?? invoicePayout.campaign_id : "-"}</p>
            <p className="text-xs text-slate-500">Amount: {formatCurrency(Number(invoicePayout.amount ?? 0))}</p>
            <p className="text-xs text-slate-500">Date: {formatDate(invoicePayout.created_at)}</p>
            <button
              type="button"
              onClick={() =>
                notify({
                  tone: "info",
                  title: "Invoice generated",
                  description: "Demo PDF export queued."
                })
              }
              className="rounded-md bg-magenta px-3 py-1.5 text-xs font-medium text-white"
            >
              Download PDF
            </button>
          </div>
        ) : null}
      </SlideOver>
    </div>
  );
}
