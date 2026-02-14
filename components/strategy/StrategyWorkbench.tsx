"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";

type PlanRow = {
  title?: string;
  rationale?: string;
  actionLabel?: string;
};

const DEFAULT_PROMPTS = [
  "Scale creator-attributed revenue by 20% over the next 30 days while protecting margin.",
  "Recover two underperforming campaigns and reduce payout risk in one week.",
  "Increase retention through automation and creator reactivation."
];

export function StrategyWorkbench() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<PlanRow[]>([]);
  const [confidence, setConfidence] = useState<number | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/ai/strategy/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    const payload = (await response.json().catch(() => null)) as
      | { error?: string; confidence?: number; plan?: PlanRow[] }
      | null;

    if (!response.ok) {
      setError(payload?.error ?? "Unable to generate strategy plan.");
      setLoading(false);
      return;
    }

    setPlan(payload?.plan ?? []);
    setConfidence(typeof payload?.confidence === "number" ? payload.confidence : null);
    setLoading(false);
  }

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-ink">Strategy Goal</p>
        <p className="mt-0.5 text-[12px] text-slate-500">Select a template or write your own growth objective.</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DEFAULT_PROMPTS.map((item, index) => (
          <button
            key={item}
            type="button"
            onClick={() => setPrompt(item)}
            className="rounded-md border border-slate-100 bg-white px-2.5 py-1 text-[11px] text-slate-500 transition-colors hover:border-magenta/20 hover:text-magenta dark:border-white/5 dark:bg-white/[0.03] dark:text-slate-400"
          >
            Template {index + 1}
          </button>
        ))}
      </div>

      <form className="space-y-3" onSubmit={onSubmit}>
        <textarea
          className="min-h-28 w-full rounded-lg border border-slate-200 bg-white p-3 text-[13px] text-slate-700 placeholder:text-slate-400 focus:border-magenta/40 focus:outline-none focus:ring-2 focus:ring-magenta/10 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          required
        />
        <Button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate Strategy Plan"}
        </Button>
      </form>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p> : null}
      {confidence !== null ? (
        <div className="flex items-center gap-2">
          <p className="text-[11px] text-slate-400">Model confidence:</p>
          <Badge variant={confidence > 0.7 ? "success" : "warning"}>{(confidence * 100).toFixed(0)}%</Badge>
        </div>
      ) : null}

      {plan.length > 0 ? (
        <div className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Generated Plan</p>
          {plan.map((item, index) => (
            <div key={`${item.title}-${index}`} className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
              <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{item.title ?? `Step ${index + 1}`}</p>
              <p className="mt-1 text-[12px] text-slate-500">{item.rationale ?? "No rationale provided."}</p>
              {item.actionLabel ? (
                <p className="mt-2 text-[11px] font-medium uppercase tracking-wider text-magenta">{item.actionLabel}</p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
