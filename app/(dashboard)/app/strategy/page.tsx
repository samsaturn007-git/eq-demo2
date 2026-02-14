import { InsightCard } from "@/components/ai/InsightCard";
import { StrategyWorkbench } from "@/components/strategy/StrategyWorkbench";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";

type StrategyPageProps = {
  searchParams?: {
    prompt?: string;
  };
};

export default function StrategyPage({ searchParams }: StrategyPageProps) {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Intelligence</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">AI Workbench</h2>
        <p className="mt-1 text-[13px] text-slate-500">Generate, save, compare, and convert growth strategies into execution-ready operations.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Planning Mode" value="Guided AI" hint="Goal-driven strategy generation with confidence scoring." />
        <InsightCard title="Coverage" value="Campaign + Ops + Finance" hint="Cross-functional recommendations from one prompt." />
        <InsightCard title="Output" value="Actionable Steps" hint="Every step can spawn campaign or automation records." />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <StrategyWorkbench initialPrompt={searchParams?.prompt} />

        <div className="space-y-4">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">Strategy Pipeline</p>
              <Badge variant="magenta">Ops Ready</Badge>
            </div>
            <div className="space-y-2.5">
              {[
                { step: "1", text: "Define KPI + horizon", desc: "Set the target metric and timeline before generating recommendations." },
                { step: "2", text: "Generate + validate", desc: "Use confidence and rationale to pressure-test action quality." },
                { step: "3", text: "Convert key steps", desc: "Turn high-value steps directly into campaigns and automations." },
                { step: "4", text: "Save + compare", desc: "Store strategy variants and reload them for planning reviews." }
              ].map((item) => (
                <div key={item.step} className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
                  <div className="flex items-start gap-2.5">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-magenta/10 text-[10px] font-semibold text-magenta">
                      {item.step}
                    </span>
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
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Execution note</p>
            <p className="text-[12px] leading-relaxed text-slate-500">
              Strategy outputs are connected to Campaigns and Automations pages through prefilled creation flows,
              so planning translates into immediate execution rather than static documents.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}
