import Link from "next/link";
import { InsightCard } from "@/components/ai/InsightCard";
import { NewAutomationComposer } from "@/components/automations/NewAutomationComposer";
import { Badge } from "@/components/ui/Badge";
import { Table } from "@/components/ui/Table";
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
  const activeCount = automations.filter((automation) => automation.status === "active").length;
  const pausedCount = automations.filter((automation) => automation.status === "paused").length;

  const rows = automations.map((automation) => ({
    name: (
      <Link href={`/app/automations/${automation.id}`} className="font-medium text-ocean hover:underline">
        {automation.name || "Untitled automation"}
      </Link>
    ),
    status: <Badge variant={statusVariant(automation.status)}>{automation.status}</Badge>,
    lastRun: formatDateTime(automation.last_run_at),
    updated: formatDateTime(automation.updated_at)
  }));

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Automation Control Tower</h2>
        <p className="mt-1 text-sm text-slate-600">Build and monitor rules that keep campaign and support workflows moving.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Automations Loaded" value={formatNumber(automations.length)} hint={result.error ? `Fallback active: ${result.error}` : "Live API data"} />
        <InsightCard title="Active" value={String(activeCount)} hint="Running automation rules." />
        <InsightCard title="Paused" value={String(pausedCount)} hint="Available to reactivate when needed." />
      </div>

      <Table
        columns={[
          { key: "name", label: "Automation" },
          { key: "status", label: "Status" },
          { key: "lastRun", label: "Last Run" },
          { key: "updated", label: "Updated" }
        ]}
        rows={rows}
        emptyMessage="No automations yet. Use POST /api/automations to create one."
      />

      <NewAutomationComposer />
    </section>
  );
}
