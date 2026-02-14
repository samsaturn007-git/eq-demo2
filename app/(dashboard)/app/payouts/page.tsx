import { InsightCard } from "@/components/ai/InsightCard";
import { ApprovePayoutButton } from "@/components/payouts/ApprovePayoutButton";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Payout } from "@/lib/types";

function statusVariant(status: string) {
  if (status === "approved" || status === "paid") return "success" as const;
  if (status === "pending" || status === "held") return "warning" as const;
  if (status === "failed") return "danger" as const;
  return "neutral" as const;
}

export default async function PayoutsPage() {
  const result = await apiGet<{ payouts: Payout[] }>("/api/payouts");
  const payouts = result.data?.payouts ?? [];
  const pending = payouts.filter((p) => p.status === "pending");
  const pendingAmount = pending.reduce((sum, p) => sum + Number(p.amount ?? 0), 0);
  const paidAmount = payouts.filter((p) => p.status === "paid").reduce((sum, p) => sum + Number(p.amount ?? 0), 0);
  const totalAmount = payouts.reduce((sum, p) => sum + Number(p.amount ?? 0), 0);
  const heldCount = payouts.filter((p) => p.status === "held").length;

  const rows = payouts.map((payout) => ({
    payout: <span className="font-medium">{payout.id.slice(0, 8)}</span>,
    creator: <span className="text-[12px] text-slate-500">{payout.creator_id ? payout.creator_id.slice(0, 12) : "-"}</span>,
    amount: <span className="font-medium">{formatCurrency(Number(payout.amount ?? 0))}</span>,
    status: <Badge variant={statusVariant(payout.status)}>{payout.status}</Badge>,
    action: <ApprovePayoutButton payoutId={payout.id} status={payout.status} />
  }));

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Finance</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Payout Operations</h2>
        <p className="mt-1 text-[13px] text-slate-500">Approve creator payouts, monitor risk holds, and track payment velocity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Payouts" value={formatNumber(payouts.length)} hint={result.error ? `Fallback: ${result.error}` : `${formatCurrency(totalAmount)} total value`} />
        <InsightCard title="Pending Approval" value={String(pending.length)} hint={formatCurrency(pendingAmount)} />
        <InsightCard title="Paid Out" value={formatCurrency(paidAmount)} hint="Settled payouts this period." />
        <InsightCard title="Risk Holds" value={String(heldCount)} hint="Flagged by fraud detection or manual review." />
      </div>

      {/* Payout Status Summary */}
      <div className="grid gap-4 md:grid-cols-5">
        {(["pending", "approved", "paid", "held", "failed"] as const).map((status) => {
          const count = payouts.filter((p) => p.status === status).length;
          const amount = payouts.filter((p) => p.status === status).reduce((sum, p) => sum + Number(p.amount ?? 0), 0);
          return (
            <Card key={status} className="text-center space-y-1">
              <p className="text-lg font-semibold text-ink">{count}</p>
              <Badge variant={statusVariant(status)}>{status}</Badge>
              <p className="text-[11px] text-slate-400">{formatCurrency(amount)}</p>
            </Card>
          );
        })}
      </div>

      <Table
        columns={[
          { key: "payout", label: "Payout" },
          { key: "creator", label: "Creator" },
          { key: "amount", label: "Amount" },
          { key: "status", label: "Status" },
          { key: "action", label: "Action" }
        ]}
        rows={rows}
        emptyMessage="No payouts available."
      />
    </section>
  );
}
