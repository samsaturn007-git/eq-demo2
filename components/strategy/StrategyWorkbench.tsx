"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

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
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          error?: string;
          confidence?: number;
          plan?: PlanRow[];
        }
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
      <div className="flex flex-wrap gap-2">
        {DEFAULT_PROMPTS.map((item, index) => (
          <button
            key={item}
            type="button"
            onClick={() => setPrompt(item)}
            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
          >
            Template {index + 1}
          </button>
        ))}
      </div>

      <form className="space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Strategy Goal
          <textarea
            className="mt-1 min-h-28 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-800 focus:border-ocean focus:outline-none focus:ring-4 focus:ring-ocean/20"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            required
          />
        </label>
        <Button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate Strategy Plan"}
        </Button>
      </form>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
      {confidence !== null ? <p className="text-xs text-slate-500">Model confidence: {(confidence * 100).toFixed(0)}%</p> : null}

      {plan.length > 0 ? (
        <div className="space-y-2">
          {plan.map((item, index) => (
            <div key={`${item.title}-${index}`} className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-sm font-semibold text-slate-900">{item.title ?? `Plan Step ${index + 1}`}</p>
              <p className="mt-1 text-sm text-slate-600">{item.rationale ?? "No rationale provided."}</p>
              {item.actionLabel ? <p className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-ocean">{item.actionLabel}</p> : null}
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
