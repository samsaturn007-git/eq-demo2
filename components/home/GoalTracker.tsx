"use client";

import { useMemo, useState } from "react";
import { formatCurrency } from "@/lib/formatting";

type GoalTrackerProps = {
  currentRevenue: number;
  initialTarget: number;
  periodStart: string;
  periodEnd: string;
};

function daysBetween(start: Date, end: Date) {
  const diffMs = end.getTime() - start.getTime();
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function GoalTracker({ currentRevenue, initialTarget, periodStart, periodEnd }: GoalTrackerProps) {
  const [target, setTarget] = useState(initialTarget);
  const [draft, setDraft] = useState(String(initialTarget));
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const now = new Date();
  const startDate = new Date(`${periodStart}T00:00:00.000Z`);
  const endDate = new Date(`${periodEnd}T23:59:59.999Z`);

  const totalDays = daysBetween(startDate, endDate);
  const elapsedDays = daysBetween(startDate, now > endDate ? endDate : now);
  const daysRemaining = Math.max(0, daysBetween(now, endDate));

  const progress = Math.min(100, (currentRevenue / Math.max(target, 1)) * 100);
  const currentAvg = elapsedDays > 0 ? currentRevenue / elapsedDays : currentRevenue;
  const runRateNeeded = daysRemaining > 0 ? Math.max(target - currentRevenue, 0) / daysRemaining : 0;

  const ringStyle = useMemo(
    () => ({
      background: `conic-gradient(#F020A7 ${progress}%, rgba(240, 32, 167, 0.12) ${progress}% 100%)`
    }),
    [progress]
  );

  async function saveGoal() {
    const nextTarget = Number(draft);

    if (!Number.isFinite(nextTarget) || nextTarget <= 0) {
      setMessage("Enter a valid goal amount.");
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/business-goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_value: nextTarget, period_start: periodStart, period_end: periodEnd })
      });

      const payload = (await response.json().catch(() => null)) as { warning?: string } | null;

      if (!response.ok) {
        setMessage("Unable to update goal.");
        return;
      }

      setTarget(nextTarget);
      setEditing(false);
      setMessage(payload?.warning ? `Saved in demo mode. ${payload.warning}` : "Goal updated.");
    } catch {
      setMessage("Unable to save goal right now.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="eq-surface rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">Goal Tracker</p>
          <p className="text-sm font-semibold text-ink dark:text-slate-100">Monthly Revenue Goal</p>
        </div>
        <button
          type="button"
          className="rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-600 transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-300"
          onClick={() => setEditing((prev) => !prev)}
        >
          {editing ? "Cancel" : "Edit"}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-4">
        <div className="grid h-20 w-20 place-items-center rounded-full p-[5px]" style={ringStyle}>
          <div className="grid h-full w-full place-items-center rounded-full bg-white text-sm font-semibold text-ink dark:bg-[#0f1018] dark:text-slate-100">
            {progress.toFixed(0)}%
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-500">Current</p>
          <p className="text-lg font-semibold text-ink dark:text-slate-100">{formatCurrency(currentRevenue)}</p>
          <p className="text-xs text-slate-500">Target {formatCurrency(target)}</p>
        </div>
      </div>

      {editing ? (
        <div className="mt-3 flex items-center gap-2">
          <input
            type="number"
            min={1000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
          />
          <button
            type="button"
            onClick={saveGoal}
            disabled={saving}
            className="rounded-md bg-magenta px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
          >
            {saving ? "Saving" : "Save"}
          </button>
        </div>
      ) : null}

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-slate-100 p-2 dark:border-white/10">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Days Remaining</p>
          <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{daysRemaining}</p>
        </div>
        <div className="rounded-lg border border-slate-100 p-2 dark:border-white/10">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Run Rate Needed</p>
          <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{formatCurrency(runRateNeeded)}</p>
        </div>
        <div className="rounded-lg border border-slate-100 p-2 dark:border-white/10">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Current Avg</p>
          <p className="mt-1 text-sm font-semibold text-ink dark:text-slate-100">{formatCurrency(currentAvg)}</p>
        </div>
      </div>

      <p className="mt-2 text-[11px] text-slate-400">{elapsedDays} of {totalDays} days completed</p>
      {message ? <p className="mt-1 text-xs text-slate-500">{message}</p> : null}
    </div>
  );
}
