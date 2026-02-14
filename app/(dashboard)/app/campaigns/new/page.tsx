"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatPercent } from "@/lib/formatting";

export default function NewCampaignPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");
  const [budget, setBudget] = useState("50000");
  const [commissionRate, setCommissionRate] = useState("0.15");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const response = await fetch("/api/campaigns", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        objective,
        budget: Number(budget),
        commission_rate: Number(commissionRate)
      })
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          campaign?: { id: string };
          persisted?: boolean;
          warning?: string;
          error?: string;
        }
      | null;

    if (!response.ok || !payload?.campaign?.id) {
      setError(payload?.error ?? "Unable to create campaign.");
      setLoading(false);
      return;
    }

    if (payload.persisted) {
      router.push(`/app/campaigns/${payload.campaign.id}`);
      router.refresh();
      return;
    }

    setMessage(`Campaign drafted in demo mode. ${payload.warning ?? "Persistence is disabled in fallback mode."}`);
    setLoading(false);
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">Launch New Campaign</h2>
        <p className="mt-1 text-[13px] text-slate-500">Create a campaign brief with budget and commission structure.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Campaign Name</label>
              <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Summer Beauty Launch" required />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Objective</label>
              <Input value={objective} onChange={(event) => setObjective(event.target.value)} placeholder="Drive awareness and conversions for Q3" required />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Budget (USD)</label>
                <Input type="number" min={1000} value={budget} onChange={(event) => setBudget(event.target.value)} required />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Commission Rate</label>
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  max={1}
                  value={commissionRate}
                  onChange={(event) => setCommissionRate(event.target.value)}
                  required
                />
              </div>
            </div>

            {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p> : null}
            {message ? <p className="rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">{message}</p> : null}

            <div className="flex items-center gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Campaign"}
              </Button>
              <Link href="/app/campaigns">
                <Button variant="ghost">Back to campaigns</Button>
              </Link>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Brief Preview</p>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
              <p className="text-[13px] font-medium text-ink dark:text-slate-200">{name || "Campaign Name"}</p>
              <p className="mt-1 text-[13px] text-slate-500">{objective || "A clear objective keeps creator outputs aligned with revenue goals."}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Budget</p>
                <p className="text-[13px] font-medium text-ink dark:text-slate-200">{formatCurrency(Number(budget || 0))}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Commission</p>
                <p className="text-[13px] font-medium text-ink dark:text-slate-200">{formatPercent(Number(commissionRate || 0), 0)}</p>
              </div>
            </div>
          </Card>

          <Card className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Tips</p>
            <ul className="space-y-1.5 text-[13px] text-slate-500">
              <li>Keep the first test wave under 14 days</li>
              <li>Iterate on brief quality before scaling spend</li>
              <li>Target 3-5 creators per wave for reliable signal</li>
            </ul>
          </Card>
        </div>
      </div>
    </section>
  );
}
