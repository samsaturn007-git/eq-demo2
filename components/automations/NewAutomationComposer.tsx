"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const TEMPLATES = [
  {
    label: "Low ROAS Alert",
    trigger: { event: "campaign_metrics_refreshed", cadence: "hourly" },
    conditions: { roasBelow: 1.8, spendAbove: 1500 },
    actions: { type: "notify_slack", channel: "growth-war-room" }
  },
  {
    label: "Inbox Escalation",
    trigger: { event: "ai_reply_generated" },
    conditions: { handoffRecommended: true },
    actions: { type: "create_task", queue: "support_lead" }
  }
];

export function NewAutomationComposer() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [trigger, setTrigger] = useState<Record<string, unknown>>(TEMPLATES[0].trigger);
  const [conditions, setConditions] = useState<Record<string, unknown>>(TEMPLATES[0].conditions);
  const [actions, setActions] = useState<Record<string, unknown>>(TEMPLATES[0].actions);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const response = await fetch("/api/automations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        trigger,
        conditions,
        actions
      })
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          error?: string;
          persisted?: boolean;
          warning?: string;
          automation?: { id: string };
        }
      | null;

    if (!response.ok || !payload?.automation?.id) {
      setError(payload?.error ?? "Unable to create automation.");
      setLoading(false);
      return;
    }

    setMessage(payload.persisted ? "Automation created." : `Automation created in demo mode. ${payload.warning ?? ""}`.trim());
    setName("");
    setLoading(false);

    if (payload.persisted) {
      router.refresh();
    }
  }

  return (
    <Card className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Create Automation</p>
      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((template) => (
          <button
            key={template.label}
            type="button"
            className="rounded-md border border-slate-200 bg-white px-3 py-1 text-[12px] text-slate-600 transition-colors hover:border-magenta/20 hover:text-magenta dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:border-magenta/30 dark:hover:text-magenta"
            onClick={() => {
              setName(template.label);
              setTrigger(template.trigger);
              setConditions(template.conditions);
              setActions(template.actions);
            }}
          >
            {template.label}
          </button>
        ))}
      </div>

      <form className="space-y-3" onSubmit={onSubmit}>
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-slate-600 dark:text-slate-400">Automation Name</label>
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Low ROAS Alert" required />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create"}
        </Button>
      </form>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p> : null}
      {message ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[13px] text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">{message}</p> : null}
    </Card>
  );
}
