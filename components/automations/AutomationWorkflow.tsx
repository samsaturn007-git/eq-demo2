"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { SlideOver } from "@/components/ui/SlideOver";
import { Tabs } from "@/components/ui/Tabs";
import { formatDateTime } from "@/lib/formatting";
import type { Automation, AutomationRun } from "@/lib/types";

type AutomationWorkflowProps = {
  automation: Automation;
  initialRuns: AutomationRun[];
};

const TEMPLATE_LIBRARY = [
  { name: "Campaign Monitoring", trigger: { event: "campaign_metrics_refreshed" }, conditions: { roasBelow: 1.8 }, actions: { type: "notify_slack" } },
  { name: "Creator Management", trigger: { event: "creator_reply_received" }, conditions: { sentiment: "positive" }, actions: { type: "assign_owner" } },
  { name: "Finance & Risk", trigger: { event: "payout_created" }, conditions: { amountAbove: 2000 }, actions: { type: "hold_for_review" } },
  { name: "Support Escalation", trigger: { event: "ai_reply_generated" }, conditions: { handoffRecommended: true }, actions: { type: "create_task" } },
  { name: "Digest Reporting", trigger: { event: "daily_9am" }, conditions: { includeAnomalies: true }, actions: { type: "email_digest" } },
  { name: "Budget Guardrail", trigger: { event: "campaign_spend_updated" }, conditions: { utilizationAbove: 0.9 }, actions: { type: "pause_campaign" } }
];

function pretty(value: Record<string, unknown>) {
  return JSON.stringify(value, null, 2);
}

export function AutomationWorkflow({ automation, initialRuns }: AutomationWorkflowProps) {
  const [tab, setTab] = useState("builder");
  const [localAutomation, setLocalAutomation] = useState(automation);
  const [editingNode, setEditingNode] = useState<"trigger" | "conditions" | "actions" | null>(null);
  const [editorValue, setEditorValue] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [runs, setRuns] = useState(initialRuns);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [testing, setTesting] = useState(false);

  const analytics = useMemo(() => {
    const total = runs.length;
    const success = runs.filter((run) => run.status === "success").length;
    const avgResponse = runs.length > 0
      ? runs.reduce((sum, run) => sum + Number(run.response_time_ms ?? 0), 0) / runs.length
      : 0;

    return {
      total,
      successRate: total > 0 ? success / total : 0,
      avgResponse
    };
  }, [runs]);

  async function persistUpdate(patch: Partial<Automation>) {
    const response = await fetch(`/api/automations/${localAutomation.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });

    const payload = (await response.json().catch(() => null)) as { warning?: string } | null;

    if (!response.ok) {
      setSaveMessage("Unable to update automation.");
      return;
    }

    setLocalAutomation((prev) => ({ ...prev, ...patch, updated_at: new Date().toISOString() }));
    setSaveMessage(payload?.warning ? `Updated in demo mode. ${payload.warning}` : "Automation updated.");
  }

  function openEditor(node: "trigger" | "conditions" | "actions") {
    setEditingNode(node);
    setEditorValue(pretty(localAutomation[node] as Record<string, unknown>));
  }

  async function saveNode() {
    if (!editingNode) return;

    try {
      const parsed = JSON.parse(editorValue) as Record<string, unknown>;
      await persistUpdate({ [editingNode]: parsed } as Partial<Automation>);
      setEditingNode(null);
    } catch {
      setSaveMessage("Invalid JSON payload.");
    }
  }

  function applyTemplate(index: number) {
    const template = TEMPLATE_LIBRARY[index];
    setLocalAutomation((prev) => ({
      ...prev,
      name: `${template.name} - ${prev.name ?? "Automation"}`,
      trigger: template.trigger,
      conditions: template.conditions,
      actions: template.actions
    }));
    setTemplateOpen(false);
    setSaveMessage("Template applied locally. Save node edits to persist.");
  }

  async function runTest() {
    setTesting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));

    const simulatedRun: AutomationRun = {
      id: `sim-${Date.now()}`,
      business_id: localAutomation.business_id,
      automation_id: localAutomation.id,
      trigger_event: "test_run",
      conditions_met: true,
      action_taken: String((localAutomation.actions as Record<string, unknown>).type ?? "notify"),
      status: "success",
      response_time_ms: 220,
      executed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setRuns((prev) => [simulatedRun, ...prev].slice(0, 20));
    setSaveMessage("Dry run completed. No real actions executed.");
    setTesting(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          value={tab}
          onValueChange={setTab}
          tabs={[
            { id: "builder", label: "Workflow Builder" },
            { id: "runs", label: "Run History", count: runs.length },
            { id: "analytics", label: "Analytics" }
          ]}
        />

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setTemplateOpen(true)}>Browse Templates</Button>
          <Button size="sm" onClick={runTest} disabled={testing}>{testing ? "Testing..." : "Test Run"}</Button>
        </div>
      </div>

      {tab === "builder" ? (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openEditor("trigger")}
              className="flex-1 rounded-xl border border-magenta/30 bg-magenta/8 p-3 text-left transition hover:border-magenta/50"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-magenta">Trigger</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-200">{String((localAutomation.trigger as Record<string, unknown>).event ?? "event")}</p>
            </button>

            <span className="text-sm text-slate-400">→</span>

            <button
              type="button"
              onClick={() => openEditor("conditions")}
              className="flex-1 rounded-xl border border-amber-400/40 bg-amber-50 p-3 text-left transition hover:border-amber-500/60 dark:bg-amber-500/10"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-amber-700 dark:text-amber-300">Condition</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-200">{Object.keys(localAutomation.conditions ?? {}).length} checks configured</p>
            </button>

            <span className="text-sm text-slate-400">→</span>

            <button
              type="button"
              onClick={() => openEditor("actions")}
              className="flex-1 rounded-xl border border-emerald-400/40 bg-emerald-50 p-3 text-left transition hover:border-emerald-500/60 dark:bg-emerald-500/10"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Action</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-200">{String((localAutomation.actions as Record<string, unknown>).type ?? "action")}</p>
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Status</p>
              <Badge variant={localAutomation.status === "active" ? "success" : "warning"} className="mt-1">{localAutomation.status}</Badge>
            </div>
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Last Run</p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{formatDateTime(localAutomation.last_run_at)}</p>
            </div>
            <div className="rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Updated</p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{formatDateTime(localAutomation.updated_at)}</p>
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "runs" ? (
        <Card className="overflow-x-auto p-0">
          {runs.length === 0 ? (
            <div className="p-4">
              <EmptyState title="No run history" description="Run this automation or wait for trigger events." />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-white/10">
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Timestamp</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Trigger Event</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Conditions</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Action</th>
                  <th className="px-4 py-3 text-[11px] uppercase tracking-wider text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id} className="border-t border-slate-100/70 dark:border-white/5">
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(run.executed_at)}</td>
                    <td className="px-4 py-3">{run.trigger_event}</td>
                    <td className="px-4 py-3">{run.conditions_met ? "Met" : "Skipped"}</td>
                    <td className="px-4 py-3">{run.action_taken}</td>
                    <td className="px-4 py-3">
                      <Badge variant={run.status === "success" ? "success" : run.status === "failed" ? "danger" : "warning"}>
                        {run.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      ) : null}

      {tab === "analytics" ? (
        <div className="grid gap-3 md:grid-cols-3">
          <Card className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Total Runs (30d)</p>
            <p className="text-xl font-semibold text-ink dark:text-slate-100">{analytics.total}</p>
          </Card>
          <Card className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Success Rate</p>
            <p className="text-xl font-semibold text-ink dark:text-slate-100">{(analytics.successRate * 100).toFixed(0)}%</p>
          </Card>
          <Card className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Avg Response Time</p>
            <p className="text-xl font-semibold text-ink dark:text-slate-100">{analytics.avgResponse.toFixed(0)}ms</p>
          </Card>
        </div>
      ) : null}

      {saveMessage ? <p className="text-xs text-slate-500">{saveMessage}</p> : null}

      <SlideOver
        open={Boolean(editingNode)}
        onClose={() => setEditingNode(null)}
        title={editingNode ? `Edit ${editingNode}` : "Edit node"}
        subtitle="JSON payload editor"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditingNode(null)}>Cancel</Button>
            <Button onClick={saveNode}>Save Node</Button>
          </div>
        }
      >
        <textarea
          value={editorValue}
          onChange={(event) => setEditorValue(event.target.value)}
          className="min-h-[340px] w-full rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
        />
      </SlideOver>

      <Modal
        open={templateOpen}
        onClose={() => setTemplateOpen(false)}
        title="Automation Templates"
      >
        <div className="grid gap-2">
          {TEMPLATE_LIBRARY.map((template, index) => (
            <button
              key={template.name}
              type="button"
              onClick={() => applyTemplate(index)}
              className="rounded-lg border border-slate-100 p-3 text-left transition hover:border-magenta/20 hover:bg-magenta/5 dark:border-white/10"
            >
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{template.name}</p>
              <p className="mt-1 text-xs text-slate-500">{String(template.trigger.event)} → {String(template.actions.type)}</p>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
