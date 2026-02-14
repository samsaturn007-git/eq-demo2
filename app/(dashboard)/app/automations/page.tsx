import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { NewAutomationComposer } from "@/components/automations/NewAutomationComposer";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { Table } from "@/components/ui/Table";
import { formatDateTime } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Automation, AutomationRun } from "@/lib/types";

function statusVariant(status: string) {
  if (status === "active") return "success" as const;
  if (status === "paused") return "warning" as const;
  return "neutral" as const;
}

export default async function AutomationsPage() {
  const [automationResult, runsResult] = await Promise.all([
    apiGet<{ automations: Automation[] }>("/api/automations"),
    apiGet<{ runs: AutomationRun[] }>("/api/automation-runs")
  ]);

  const automations = automationResult.data?.automations ?? [];
  const runs = runsResult.data?.runs ?? [];

  const activeCount = automations.filter((automation) => automation.status === "active").length;
  const pausedCount = automations.filter((automation) => automation.status === "paused").length;

  const successCount = runs.filter((run) => run.status === "success").length;
  const avgResponse = runs.length > 0 ? runs.reduce((sum, run) => sum + Number(run.response_time_ms ?? 0), 0) / runs.length : 0;

  const rows = automations.map((automation) => ({
    name: (
      <Link href={`/app/automations/${automation.id}`} className="font-medium text-magenta hover:underline">
        {automation.name || "Untitled automation"}
      </Link>
    ),
    status: <Badge variant={statusVariant(automation.status)}>{automation.status}</Badge>,
    lastRun: <span className="text-[12px] text-slate-500">{formatDateTime(automation.last_run_at)}</span>,
    updated: <span className="text-[12px] text-slate-500">{formatDateTime(automation.updated_at)}</span>
  }));

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Automation Control Tower</h2>
        <p className="mt-1 text-[13px] text-slate-500">Template-driven automation governance with run monitoring and performance analytics.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <InsightCard title="Total" valueNumber={automations.length} valueFormat="number" hint={automationResult.error ? `Fallback: ${automationResult.error}` : "Live API data"} />
        <InsightCard title="Active" valueNumber={activeCount} valueFormat="number" hint="Running automation rules" />
        <InsightCard title="Paused" valueNumber={pausedCount} valueFormat="number" hint="Available to reactivate" />
        <InsightCard title="Runs (30d)" valueNumber={runs.length} valueFormat="number" hint="Execution volume" />
        <InsightCard title="Success Rate" valueNumber={runs.length > 0 ? successCount / runs.length : 0} valueFormat="percent" hint="Successful executions" />
        <InsightCard title="Avg Response" value={`${avgResponse.toFixed(0)}ms`} hint="Workflow latency" />
      </div>

      <Card className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Coverage Summary</p>
        <div className="space-y-1.5">
          {[
            { label: "Campaign monitoring", active: automations.some((automation) => automation.name?.toLowerCase().includes("campaign") || automation.name?.toLowerCase().includes("roas")) },
            { label: "Creator lifecycle", active: automations.some((automation) => automation.name?.toLowerCase().includes("creator")) },
            { label: "Finance & risk", active: automations.some((automation) => automation.name?.toLowerCase().includes("payout") || automation.name?.toLowerCase().includes("risk")) },
            { label: "Support escalation", active: automations.some((automation) => automation.name?.toLowerCase().includes("inbox") || automation.name?.toLowerCase().includes("handoff")) }
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 dark:border-white/10">
              <p className="text-[13px] text-slate-600 dark:text-slate-400">{item.label}</p>
              <Badge variant={item.active ? "success" : "neutral"}>{item.active ? "Active" : "Not set"}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Table
        columns={[
          { key: "name", label: "Automation" },
          { key: "status", label: "Status" },
          { key: "lastRun", label: "Last Run" },
          { key: "updated", label: "Updated" }
        ]}
        rows={rows}
        emptyMessage="No automations yet."
      />

      <NewAutomationComposer />
    </section>
  );
}
