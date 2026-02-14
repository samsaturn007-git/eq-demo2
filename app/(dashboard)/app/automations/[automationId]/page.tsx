import { notFound } from "next/navigation";
import { InsightCard } from "@/components/ai/InsightCard";
import { AutomationStatusToggle } from "@/components/automations/AutomationStatusToggle";
import { AutomationWorkflow } from "@/components/automations/AutomationWorkflow";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Automation, AutomationRun } from "@/lib/types";

type AutomationDetailPageProps = {
  params: {
    automationId: string;
  };
};

function statusVariant(status: string) {
  if (status === "active") return "success" as const;
  if (status === "paused") return "warning" as const;
  return "neutral" as const;
}

export default async function AutomationDetailPage({ params }: AutomationDetailPageProps) {
  const [automationResult, runResult] = await Promise.all([
    apiGet<{ automation: Automation }>(`/api/automations/${params.automationId}`),
    apiGet<{ runs: AutomationRun[] }>(`/api/automation-runs?automationId=${params.automationId}`)
  ]);

  const automation = automationResult.data?.automation ?? null;

  if (!automation) {
    notFound();
  }

  const runs = runResult.data?.runs ?? [];

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Automation Detail</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">{automation.name ?? "Automation Detail"}</h2>
        <p className="mt-1 text-[13px] text-slate-500">Visual workflow builder with run history, analytics, and dry-run simulation.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Automation ID" value={params.automationId.slice(0, 8)} hint={automationResult.error ? `Fallback active: ${automationResult.error}` : "Live API data"} />
        <InsightCard title="Last Run" value={formatDateTime(automation.last_run_at)} hint="Most recent execution checkpoint." />
        <InsightCard title="Updated" value={formatDateTime(automation.updated_at)} hint="Latest rule edit timestamp." />
      </div>

      <Card className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Status & Controls</p>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={statusVariant(automation.status)}>{automation.status}</Badge>
          <AutomationStatusToggle automationId={automation.id} currentStatus={automation.status} />
        </div>
      </Card>

      <AutomationWorkflow automation={automation} initialRuns={runs} />
    </section>
  );
}
