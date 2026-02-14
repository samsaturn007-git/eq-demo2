"use client";

import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Card } from "@/components/ui/card";

type NumericFormat = "currency" | "number" | "compact" | "percent";

type InsightCardProps = {
  title: string;
  value?: string;
  hint?: string;
  trend?: string;
  valueNumber?: number;
  valueFormat?: NumericFormat;
  valueFractionDigits?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  trendDelta?: number;
  emphasize?: boolean;
};

function trendTone(delta: number | undefined) {
  if (typeof delta !== "number") return "text-emerald-600 dark:text-emerald-400";
  if (delta < 0) return "text-rose-600 dark:text-rose-400";
  if (delta > 0) return "text-emerald-600 dark:text-emerald-400";
  return "text-slate-500 dark:text-slate-400";
}

function formatDelta(delta: number) {
  const abs = Math.abs(delta * 100);
  return `${abs.toFixed(abs >= 10 ? 0 : 1)}%`;
}

export function InsightCard({
  title,
  value,
  hint,
  trend,
  valueNumber,
  valueFormat = "number",
  valueFractionDigits = 0,
  valuePrefix,
  valueSuffix,
  trendDelta,
  emphasize = false
}: InsightCardProps) {
  const deltaText = typeof trendDelta === "number" ? `${trendDelta >= 0 ? "UP" : "DOWN"} ${formatDelta(trendDelta)} ${trend ?? "vs last period"}` : trend;

  return (
    <Card className={`relative overflow-hidden space-y-1.5 ${emphasize ? "bg-gradient-to-br from-magenta/[0.12] via-white to-white dark:from-magenta/10 dark:via-[#0f1018] dark:to-[#0f1018]" : ""}`}>
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-magenta/60 via-magenta/20 to-transparent" />
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">{title}</p>

      {typeof valueNumber === "number" ? (
        <AnimatedNumber
          value={valueNumber}
          format={valueFormat}
          fractionDigits={valueFractionDigits}
          prefix={valuePrefix}
          suffix={valueSuffix}
          className="text-2xl font-semibold tracking-tight text-ink"
        />
      ) : (
        <p className="text-2xl font-semibold tracking-tight text-ink">{value ?? "-"}</p>
      )}

      {hint ? <p className="text-[13px] text-slate-500 dark:text-slate-400">{hint}</p> : null}
      {deltaText ? <p className={`text-xs font-medium ${trendTone(trendDelta)}`}>{deltaText}</p> : null}
    </Card>
  );
}
