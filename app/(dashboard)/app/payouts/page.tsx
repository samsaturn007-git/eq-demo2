import { InsightCard } from "@/components/ai/InsightCard";
import { PayoutsWorkspace } from "@/components/payouts/PayoutsWorkspace";
import { formatCurrency } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Campaign, Creator, Payout } from "@/lib/types";

export default async function PayoutsPage() {
  const [payoutResult, creatorResult, campaignResult] = await Promise.all([
    apiGet<{ payouts: Payout[] }>("/api/payouts"),
    apiGet<{ creators: Creator[] }>("/api/creators"),
    apiGet<{ campaigns: Campaign[] }>("/api/campaigns")
  ]);

  const payouts = payoutResult.data?.payouts ?? [];
  const creators = creatorResult.data?.creators ?? [];
  const campaigns = campaignResult.data?.campaigns ?? [];

  const pending = payouts.filter((payout) => payout.status === "pending");
  const pendingAmount = pending.reduce((sum, payout) => sum + Number(payout.amount ?? 0), 0);
  const paidAmount = payouts.filter((payout) => payout.status === "paid").reduce((sum, payout) => sum + Number(payout.amount ?? 0), 0);
  const totalAmount = payouts.reduce((sum, payout) => sum + Number(payout.amount ?? 0), 0);
  const heldCount = payouts.filter((payout) => payout.status === "held").length;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Finance</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Payout Operations</h2>
        <p className="mt-1 text-[13px] text-slate-500">Batch approvals, scheduling, invoicing, and risk-aware creator payout workflows.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Payouts" valueNumber={payouts.length} valueFormat="number" hint={payoutResult.error ? `Fallback: ${payoutResult.error}` : `${formatCurrency(totalAmount)} total value`} />
        <InsightCard title="Pending Approval" valueNumber={pending.length} valueFormat="number" hint={formatCurrency(pendingAmount)} />
        <InsightCard title="Paid Out" valueNumber={paidAmount} valueFormat="currency" hint="Settled payouts this period" />
        <InsightCard title="Risk Holds" valueNumber={heldCount} valueFormat="number" hint="Flagged for manual review" />
      </div>

      <PayoutsWorkspace initialPayouts={payouts} creators={creators} campaigns={campaigns} />
    </section>
  );
}
