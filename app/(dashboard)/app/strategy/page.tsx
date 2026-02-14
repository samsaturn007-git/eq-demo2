import { InsightCard } from "@/components/ai/InsightCard";
import { StrategyWorkbench } from "@/components/strategy/StrategyWorkbench";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";

export default function StrategyPage() {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Intelligence</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">AI Strategy Workbench</h2>
        <p className="mt-1 text-[13px] text-slate-500">Turn growth goals into executable campaign and automation plans.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Planning Mode" value="Guided AI" hint="Goal-driven recommendations with action hints." />
        <InsightCard title="Coverage" value="Campaign + Ops + Finance" hint="Cross-functional planning context." />
        <InsightCard title="Output" value="Step-by-step Playbook" hint="Use results directly in daily standups." />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <StrategyWorkbench />
        <div className="space-y-4">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">Strategic Checklist</p>
              <Badge variant="magenta">Framework</Badge>
            </div>
            <div className="space-y-2.5">
              {[
                { step: "1", text: "Define primary KPI and time horizon", desc: "Choose between revenue, margin, or engagement as your north star." },
                { step: "2", text: "Confirm spend guardrails", desc: "Set maximum daily and total budget thresholds before testing." },
                { step: "3", text: "Assign one owner per action", desc: "Prevent duplicate work with clear responsibility assignment." },
                { step: "4", text: "Trigger automations for follow-up", desc: "Connect strategy outputs to your automation control tower." }
              ].map((item) => (
                <div key={item.step} className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
                  <div className="flex items-start gap-2.5">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-magenta/10 text-[10px] font-semibold text-magenta">{item.step}</span>
                    <div>
                      <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{item.text}</p>
                      <p className="mt-0.5 text-[12px] text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">How it works</p>
            <p className="text-[12px] leading-relaxed text-slate-500">
              Equator AI analyzes your campaign data, creator performance, and financial metrics to generate actionable strategy plans.
              Each recommendation is scored by confidence level and includes specific next steps you can execute immediately.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}
