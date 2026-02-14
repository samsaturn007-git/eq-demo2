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
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Launch New Campaign</h2>
        <p className="mt-1 text-sm text-slate-600">Create a campaign brief with budget and commission structure.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <form className="space-y-4" onSubmit={onSubmit}>
            <label className="block text-sm font-medium text-slate-700">
              Campaign Name
              <Input className="mt-1" value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Objective
              <Input className="mt-1" value={objective} onChange={(event) => setObjective(event.target.value)} required />
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Budget (USD)
                <Input className="mt-1" type="number" min={1000} value={budget} onChange={(event) => setBudget(event.target.value)} required />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Commission Rate
                <Input
                  className="mt-1"
                  type="number"
                  step="0.01"
                  min={0}
                  max={1}
                  value={commissionRate}
                  onChange={(event) => setCommissionRate(event.target.value)}
                  required
                />
              </label>
            </div>

            {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
            {message ? <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">{message}</p> : null}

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

        <Card className="space-y-3">
          <p className="text-xs uppercase tracking-[0.1em] text-slate-500">Brief Preview</p>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-sm font-semibold text-slate-900">{name || "Campaign Name"}</p>
            <p className="mt-1 text-sm text-slate-600">{objective || "A clear objective keeps creator outputs aligned with revenue goals."}</p>
          </div>
          <p className="text-sm text-slate-700">Budget: {formatCurrency(Number(budget || 0))}</p>
          <p className="text-sm text-slate-700">Commission: {formatPercent(Number(commissionRate || 0), 0)}</p>
          <p className="text-xs text-slate-500">Tip: Keep the first test wave under 14 days and iterate on brief quality quickly.</p>
        </Card>
      </div>
    </section>
  );
}

