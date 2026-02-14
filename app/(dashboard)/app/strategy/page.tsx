import { InsightCard } from "@/components/ai/InsightCard";
import { StrategyWorkbench } from "@/components/strategy/StrategyWorkbench";
import { Card } from "@/components/ui/card";

export default function StrategyPage() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">AI Strategy Workbench</h2>
        <p className="mt-1 text-sm text-slate-600">Turn growth goals into executable campaign and automation plans.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Planning Mode" value="Guided AI" hint="Goal-driven recommendations with action hints." />
        <InsightCard title="Coverage" value="Campaign + Ops + Finance" hint="Cross-functional planning context." />
        <InsightCard title="Output" value="Step-by-step Playbook" hint="Use results directly in daily standups." />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <StrategyWorkbench />
        <Card className="space-y-3">
          <p className="text-sm font-semibold text-slate-900">Strategic Checklist</p>
          <p className="text-sm text-slate-600">1. Define primary KPI and time horizon.</p>
          <p className="text-sm text-slate-600">2. Confirm spend guardrails before testing.</p>
          <p className="text-sm text-slate-600">3. Assign one owner per major action.</p>
          <p className="text-sm text-slate-600">4. Trigger automations for repetitive follow-up.</p>
        </Card>
      </div>
    </section>
  );
}
