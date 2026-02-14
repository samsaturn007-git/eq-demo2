import { InsightCard } from "@/components/ai/InsightCard";
import { ApprovePayoutButton } from "@/components/payouts/ApprovePayoutButton";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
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
  const pending = payouts.filter((payout) => payout.status === "pending");
  const pendingAmount = pending.reduce((sum, payout) => sum + Number(payout.amount ?? 0), 0);
  const paidAmount = payouts
    .filter((payout) => payout.status === "paid")
    .reduce((sum, payout) => sum + Number(payout.amount ?? 0), 0);

  const rows = payouts.map((payout) => ({
    payout: payout.id.slice(0, 8),
    creator: payout.creator_id ? payout.creator_id.slice(0, 8) : "-",
    amount: formatCurrency(Number(payout.amount ?? 0)),
    status: <Badge variant={statusVariant(payout.status)}>{payout.status}</Badge>,
    action: <ApprovePayoutButton payoutId={payout.id} status={payout.status} />
  }));

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Payout Operations</h2>
        <p className="mt-1 text-sm text-slate-600">Approve creator payouts, monitor risk holds, and track payment velocity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Payout Rows" value={formatNumber(payouts.length)} hint={result.error ? `Fallback active: ${result.error}` : "Live API data"} />
        <InsightCard title="Pending Approval" value={`${pending.length}`} hint={formatCurrency(pendingAmount)} />
        <InsightCard title="Paid Out" value={formatCurrency(paidAmount)} hint="Settled payouts this period." />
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
