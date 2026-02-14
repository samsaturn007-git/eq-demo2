import { Card } from "@/components/ui/card";

type InsightCardProps = {
  title: string;
  value: string;
  hint?: string;
  trend?: string;
};

export function InsightCard({ title, value, hint, trend }: InsightCardProps) {
  return (
    <Card className="relative overflow-hidden space-y-2">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ocean/80 via-mint/90 to-amber/80" />
      <p className="text-xs uppercase tracking-[0.12em] text-slate-500">{title}</p>
      <p className="text-2xl font-semibold text-ink">{value}</p>
      {hint ? <p className="text-sm text-slate-600">{hint}</p> : null}
      {trend ? <p className="text-xs font-semibold text-mint">{trend}</p> : null}
    </Card>
  );
}
