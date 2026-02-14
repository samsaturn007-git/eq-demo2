"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/Modal";
import { Stepper } from "@/components/ui/Stepper";
import { CAMPAIGN_TEMPLATES, type CampaignTemplate } from "@/lib/campaign-templates";
import { formatCurrency, formatPercent } from "@/lib/formatting";

const STEPS = [
  { id: "brief", label: "Brief" },
  { id: "budget", label: "Budget" },
  { id: "review", label: "Review" }
];

export default function NewCampaignPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [showTemplates, setShowTemplates] = useState(false);

  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");
  const [brief, setBrief] = useState("");
  const [budget, setBudget] = useState("50000");
  const [commissionRate, setCommissionRate] = useState("0.15");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const canContinue = useMemo(() => {
    if (step === 0) {
      return name.trim().length >= 2 && objective.trim().length >= 4;
    }

    if (step === 1) {
      return Number(budget) > 0 && Number(commissionRate) >= 0;
    }

    return true;
  }, [budget, commissionRate, name, objective, step]);

  function applyTemplate(template: CampaignTemplate) {
    setName(template.name);
    setObjective(template.objective);
    setBrief(template.brief);
    setBudget(String(template.budget));
    setCommissionRate(String(template.commissionRate));
    setShowTemplates(false);
  }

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
      if (brief || startDate || endDate) {
        await fetch(`/api/campaigns/${payload.campaign.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brief: brief || undefined,
            start_at: startDate ? new Date(`${startDate}T00:00:00.000Z`).toISOString() : undefined,
            end_at: endDate ? new Date(`${endDate}T00:00:00.000Z`).toISOString() : undefined
          })
        }).catch(() => null);
      }

      router.push(`/app/campaigns/${payload.campaign.id}`);
      router.refresh();
      return;
    }

    setMessage(`Campaign drafted in demo mode. ${payload.warning ?? "Persistence is disabled in fallback mode."}`);
    setLoading(false);
  }

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
          <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">Launch New Campaign</h2>
          <p className="mt-1 text-[13px] text-slate-500">Multi-step campaign setup with templates and review before launch.</p>
        </div>
        <Button variant="secondary" onClick={() => setShowTemplates(true)}>Start From Template</Button>
      </div>

      <Stepper steps={STEPS} currentStep={step} />

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Card>
          <form className="space-y-4" onSubmit={onSubmit}>
            {step === 0 ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Campaign Name</label>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Summer Beauty Launch"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Objective</label>
                  <input
                    value={objective}
                    onChange={(event) => setObjective(event.target.value)}
                    placeholder="Drive awareness and conversions for Q3"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Brief</label>
                  <textarea
                    value={brief}
                    onChange={(event) => setBrief(event.target.value)}
                    placeholder="Creative direction, deliverables, and messaging guardrails"
                    className="min-h-32 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                  />
                </div>
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Budget (INR)</label>
                    <input
                      type="number"
                      min={1000}
                      value={budget}
                      onChange={(event) => setBudget(event.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Commission Rate</label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      max={1}
                      value={commissionRate}
                      onChange={(event) => setCommissionRate(event.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">End Date</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-3 rounded-xl border border-slate-100 p-3 dark:border-white/10">
                <p className="text-sm font-semibold text-ink dark:text-slate-100">Review & Launch</p>
                <div className="grid gap-2 md:grid-cols-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">Name</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">Objective</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{objective || "-"}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">Budget</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{formatCurrency(Number(budget || 0))}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">Commission</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{formatPercent(Number(commissionRate || 0), 0)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Brief</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{brief || "No brief provided"}</p>
                </div>
              </div>
            ) : null}

            {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p> : null}
            {message ? <p className="rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">{message}</p> : null}

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" disabled={step === 0} onClick={() => setStep((prev) => Math.max(prev - 1, 0))}>
                  Back
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button type="button" disabled={!canContinue} onClick={() => setStep((prev) => Math.min(prev + 1, STEPS.length - 1))}>
                    Continue
                  </Button>
                ) : (
                  <Button type="submit" disabled={loading || !canContinue}>
                    {loading ? "Creating..." : "Review & Launch"}
                  </Button>
                )}
              </div>

              <Link href="/app/campaigns">
                <Button variant="ghost">Back to campaigns</Button>
              </Link>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Live Preview</p>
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

      <Modal
        open={showTemplates}
        onClose={() => setShowTemplates(false)}
        title="Campaign Templates"
      >
        <div className="grid gap-2">
          {CAMPAIGN_TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => applyTemplate(template)}
              className="rounded-lg border border-slate-100 p-3 text-left transition hover:border-magenta/20 hover:bg-magenta/5 dark:border-white/10"
            >
              <p className="text-sm font-medium text-ink dark:text-slate-100">{template.name}</p>
              <p className="mt-0.5 text-xs text-slate-500">{template.objective}</p>
            </button>
          ))}
        </div>
      </Modal>
    </section>
  );
}
