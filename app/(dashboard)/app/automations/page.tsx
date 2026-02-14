import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { NewAutomationComposer } from "@/components/automations/NewAutomationComposer";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
import { Card } from "@/components/ui/card";
import { formatDateTime, formatNumber } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Automation } from "@/lib/types";

function statusVariant(status: string) {
  if (status === "active") return "success" as const;
  if (status === "paused") return "warning" as const;
  return "neutral" as const;
}

export default async function AutomationsPage() {
  const result = await apiGet<{ automations: Automation[] }>("/api/automations");
  const automations = result.data?.automations ?? [];
  const activeCount = automations.filter((a) => a.status === "active").length;
  const pausedCount = automations.filter((a) => a.status === "paused").length;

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
        <p className="mt-1 text-[13px] text-slate-500">Build and monitor rules that keep campaign and support workflows moving.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Total Automations" value={formatNumber(automations.length)} hint={result.error ? `Fallback: ${result.error}` : "Live API data"} />
        <InsightCard title="Active" value={String(activeCount)} hint="Running automation rules." />
        <InsightCard title="Paused" value={String(pausedCount)} hint="Available to reactivate when needed." />
      </div>

      {/* Automation Health */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Coverage Summary</p>
          <div className="space-y-1.5">
            {[
              { label: "Campaign monitoring", active: automations.some((a) => a.name?.toLowerCase().includes("roas") || a.name?.toLowerCase().includes("campaign")) },
              { label: "Creator follow-up", active: automations.some((a) => a.name?.toLowerCase().includes("creator") || a.name?.toLowerCase().includes("follow")) },
              { label: "Payout risk detection", active: automations.some((a) => a.name?.toLowerCase().includes("payout") || a.name?.toLowerCase().includes("suspicious")) },
              { label: "Inbox escalation", active: automations.some((a) => a.name?.toLowerCase().includes("inbox") || a.name?.toLowerCase().includes("handoff") || a.name?.toLowerCase().includes("escalation")) },
              { label: "Scheduled reports", active: automations.some((a) => a.name?.toLowerCase().includes("digest") || a.name?.toLowerCase().includes("report") || a.name?.toLowerCase().includes("weekly")) }
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 dark:border-white/5">
                <p className="text-[13px] text-slate-600 dark:text-slate-400">{item.label}</p>
                <Badge variant={item.active ? "success" : "neutral"}>{item.active ? "Active" : "Not set"}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">How automations work</p>
          <p className="text-[12px] leading-relaxed text-slate-500">
            Automations run on a trigger + condition + action model. When an event occurs (e.g., campaign metrics refreshed),
            conditions are evaluated (e.g., ROAS below threshold), and actions execute automatically (e.g., Slack notification).
          </p>
          <p className="text-[12px] leading-relaxed text-slate-500">
            Use the composer below to create new automations from templates or build custom rules for your workflow.
          </p>
        </Card>
      </div>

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
