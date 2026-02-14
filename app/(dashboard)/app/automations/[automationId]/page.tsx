import { InsightCard } from "@/components/ai/InsightCard";
import { AutomationStatusToggle } from "@/components/automations/AutomationStatusToggle";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { JsonPreview } from "@/components/ui/JsonPreview";
import { formatDateTime } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Automation } from "@/lib/types";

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
  const result = await apiGet<{ automation: Automation }>(`/api/automations/${params.automationId}`);
  const automation = result.data?.automation ?? null;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Automation Detail</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink dark:text-slate-100">{automation?.name ?? "Automation Detail"}</h2>
        <p className="mt-1 text-[13px] text-slate-500">Inspect rule payloads and activate or pause execution.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Automation ID" value={params.automationId.slice(0, 8)} hint={result.error ? `Fallback active: ${result.error}` : "Live API data"} />
        <InsightCard title="Last Run" value={formatDateTime(automation?.last_run_at)} hint="Most recent execution checkpoint." />
        <InsightCard title="Updated" value={formatDateTime(automation?.updated_at)} hint="Latest rule edit timestamp." />
      </div>

      <Card className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Status & Controls</p>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={statusVariant(automation?.status ?? "neutral")}>{automation?.status ?? "unknown"}</Badge>
          {automation ? (
            <AutomationStatusToggle automationId={automation.id} currentStatus={automation.status} />
          ) : null}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <JsonPreview title="Trigger" value={automation?.trigger ?? {}} />
        <JsonPreview title="Conditions" value={automation?.conditions ?? {}} />
        <JsonPreview title="Actions" value={automation?.actions ?? {}} />
      </div>

      <Card>
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">Raw Configuration</p>
        <textarea
          className="min-h-44 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          readOnly
          value={JSON.stringify(
            {
              trigger: automation?.trigger ?? {},
              conditions: automation?.conditions ?? {},
              actions: automation?.actions ?? {}
            },
            null,
            2
          )}
        />
      </Card>
    </section>
  );
}
