import { Card } from "@/components/ui/card";

type InsightCardProps = {
  title: string;
  value: string;
  hint?: string;
  trend?: string;
};

export function InsightCard({ title, value, hint, trend }: InsightCardProps) {
  return (
    <Card className="relative overflow-hidden space-y-1.5">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-magenta/60 via-magenta/20 to-transparent" />
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">{title}</p>
      <p className="text-2xl font-semibold tracking-tight text-ink">{value}</p>
      {hint ? <p className="text-[13px] text-slate-500 dark:text-slate-400">{hint}</p> : null}
      {trend ? <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{trend}</p> : null}
    </Card>
  );
}
