"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_PROMPTS = [
  "Find the top 3 underperforming campaigns this week.",
  "Draft a 7-day recovery plan for low-margin creators.",
  "Suggest which automation to build next for retention."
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
    <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/92 px-3 py-3 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/92 md:left-72 md:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-2 hidden flex-wrap gap-2 md:flex">
          {QUICK_PROMPTS.map((quickPrompt) => (
            <button
              key={quickPrompt}
              type="button"
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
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
            placeholder="Ask AI for strategy, forecasting, and workflow ideas..."
          />
          <Button type="submit" disabled={loading} className="min-w-24">
            {loading ? "Thinking..." : "Ask AI"}
          </Button>
        </form>
        {message ? (
          <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">{message}</p>
        ) : null}
      </div>
    </div>
  );
}
