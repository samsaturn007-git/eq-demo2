"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_PROMPTS = [
  "Find the top 3 underperforming campaigns this week.",
  "Draft a 7-day recovery plan for low-margin creators.",
  "Suggest which automation to build next for retention.",
  "Analyze creator ROI across all active campaigns.",
  "Identify payout anomalies and flag suspicious activity."
];

export function AICommandBar() {
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!goal.trim()) {
      setMessage("Enter a strategy prompt first.");
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch("/api/ai/strategy/plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt: goal })
      });

      const payload = (await response.json().catch(() => null)) as
        | { plan?: Array<{ title?: string }>; error?: string }
        | null;

      if (!response.ok) {
        setMessage(payload?.error ?? "AI plan request failed.");
        setLoading(false);
        return;
      }

      setMessage(payload?.plan?.[0]?.title ?? "AI plan created.");
    } catch {
      setMessage("Unable to reach AI endpoint.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-100 bg-white/95 px-3 py-3 backdrop-blur-xl dark:border-white/5 dark:bg-[#09090f]/95 md:left-[17rem] md:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-2 hidden flex-wrap gap-1.5 md:flex">
          {QUICK_PROMPTS.map((quickPrompt) => (
            <button
              key={quickPrompt}
              type="button"
              className="rounded-md border border-slate-150 bg-white px-2.5 py-1 text-[11px] text-slate-500 transition-colors hover:border-magenta/20 hover:text-magenta dark:border-white/5 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-magenta/20 dark:hover:text-magenta-400"
              onClick={() => setGoal(quickPrompt)}
            >
              {quickPrompt}
            </button>
          ))}
        </div>
        <form className="flex items-center gap-2" onSubmit={onSubmit}>
          <Input
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            placeholder="Ask Equator AI for strategy, forecasting, and workflow ideas..."
          />
          <Button type="submit" disabled={loading} className="min-w-24 shrink-0">
            {loading ? "Thinking..." : "Ask AI"}
          </Button>
        </form>
        {message ? (
          <p className="mt-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-white/5 dark:bg-white/[0.03] dark:text-slate-400">{message}</p>
        ) : null}
      </div>
    </div>
  );
}
