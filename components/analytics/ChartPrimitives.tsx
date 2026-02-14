"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

type TrendSeriesPoint = {
  label: string;
  value: number;
  secondary?: number | null;
};

type TrendAreaChartProps = {
  points: TrendSeriesPoint[];
  className?: string;
  height?: number;
  minWidth?: number;
  valueFormatter?: (value: number) => string;
  primaryStroke?: string;
  primaryFill?: string;
  secondaryStroke?: string;
};

type SparklineProps = {
  values: number[];
  className?: string;
  stroke?: string;
  fill?: string;
};

type TimelineBarPoint = {
  label: string;
  target: number;
  actual: number;
  tone?: "success" | "warning" | "danger" | "neutral";
};

type DualBarTimelineChartProps = {
  points: TimelineBarPoint[];
  className?: string;
  height?: number;
  minWidth?: number;
  valueFormatter?: (value: number) => string;
};

function defaultCompactFormatter(value: number) {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);
}

function linePath(coords: Array<{ x: number; y: number }>) {
  return coords
    .map((coord, index) => `${index === 0 ? "M" : "L"} ${coord.x.toFixed(2)} ${coord.y.toFixed(2)}`)
    .join(" ");
}

function toNumber(input: number | null | undefined) {
  if (typeof input !== "number" || Number.isNaN(input)) {
    return 0;
  }

  return input;
}

function labelInterval(length: number) {
  if (length <= 8) return 1;
  if (length <= 16) return 2;
  return Math.ceil(length / 6);
}

export function TrendAreaChart({
  points,
  className,
  height = 248,
  minWidth = 560,
  valueFormatter = defaultCompactFormatter,
  primaryStroke = "#F020A7",
  primaryFill = "rgba(240, 32, 167, 0.18)",
  secondaryStroke = "#0b4ac8"
}: TrendAreaChartProps) {
  const gradientIdRaw = useId();
  const gradientId = gradientIdRaw.replace(/:/g, "");

  const safePoints =
    points.length > 0
      ? points
      : [
          {
            label: "No data",
            value: 0,
            secondary: 0
          }
        ];

  const padding = { top: 16, right: 12, bottom: 34, left: 56 };
  const width = Math.max(minWidth, safePoints.length * 42);
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const step = safePoints.length > 1 ? plotWidth / (safePoints.length - 1) : 0;

  const domainValues = safePoints.flatMap((point) => [
    toNumber(point.value),
    typeof point.secondary === "number" ? toNumber(point.secondary) : null
  ]).filter((value): value is number => typeof value === "number");

  const maxValue = Math.max(...domainValues, 0);
  const minValue = Math.min(...domainValues, 0);
  const range = Math.max(maxValue - minValue, 1);

  const primaryCoords = safePoints.map((point, index) => ({
    x: padding.left + index * step,
    y: padding.top + ((maxValue - toNumber(point.value)) / range) * plotHeight
  }));

  const secondaryCoords = safePoints
    .map((point, index) =>
      typeof point.secondary === "number"
        ? {
            x: padding.left + index * step,
            y: padding.top + ((maxValue - toNumber(point.secondary)) / range) * plotHeight
          }
        : null
    )
    .filter((coord): coord is { x: number; y: number } => Boolean(coord));

  const hasSecondary = secondaryCoords.length === safePoints.length;
  const primaryLine = linePath(primaryCoords);
  const secondaryLine = hasSecondary ? linePath(secondaryCoords) : "";
  const areaPath = `${primaryLine} L ${primaryCoords[primaryCoords.length - 1]?.x.toFixed(2)} ${(padding.top + plotHeight).toFixed(2)} L ${primaryCoords[0]?.x.toFixed(2)} ${(padding.top + plotHeight).toFixed(2)} Z`;
  const ticks = Array.from({ length: 5 }).map((_, index) => {
    const value = maxValue - (range / 4) * index;
    const y = padding.top + (plotHeight / 4) * index;
    return { value, y };
  });
  const every = labelInterval(safePoints.length);

  return (
    <div className={cn("overflow-x-auto", className)}>
      <svg width={width} height={height} className="block">
        <defs>
          <linearGradient id={`${gradientId}-primary`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryFill} />
            <stop offset="100%" stopColor="rgba(240, 32, 167, 0.03)" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => (
          <g key={`tick-${tick.y}`}>
            <line
              x1={padding.left}
              y1={tick.y}
              x2={width - padding.right}
              y2={tick.y}
              stroke="rgba(148, 163, 184, 0.24)"
              strokeWidth={1}
            />
            <text
              x={padding.left - 8}
              y={tick.y + 4}
              textAnchor="end"
              fontSize={10}
              fill="#94a3b8"
            >
              {valueFormatter(tick.value)}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={`url(#${gradientId}-primary)`} />
        <path d={primaryLine} fill="none" stroke={primaryStroke} strokeWidth={2.5} strokeLinecap="round" />

        {hasSecondary ? (
          <path
            d={secondaryLine}
            fill="none"
            stroke={secondaryStroke}
            strokeWidth={2}
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        ) : null}

        {safePoints.length <= 20
          ? primaryCoords.map((coord, index) => (
              <circle key={`dot-${safePoints[index]?.label}-${index}`} cx={coord.x} cy={coord.y} r={2.8} fill={primaryStroke} />
            ))
          : null}

        {safePoints.map((point, index) => {
          if (index % every !== 0 && index !== safePoints.length - 1) return null;
          return (
            <text
              key={`x-${point.label}-${index}`}
              x={padding.left + index * step}
              y={height - 12}
              textAnchor="middle"
              fontSize={10}
              fill="#94a3b8"
            >
              {point.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export function Sparkline({
  values,
  className,
  stroke = "#F020A7",
  fill = "rgba(240, 32, 167, 0.14)"
}: SparklineProps) {
  if (values.length === 0) {
    return <div className={cn("h-8 w-[120px] rounded bg-slate-100/70 dark:bg-white/5", className)} />;
  }

  const width = 120;
  const height = 34;
  const padding = 3;
  const plotWidth = width - padding * 2;
  const plotHeight = height - padding * 2;
  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const range = Math.max(maxValue - minValue, 1);
  const step = values.length > 1 ? plotWidth / (values.length - 1) : 0;

  const coords = values.map((value, index) => ({
    x: padding + index * step,
    y: padding + ((maxValue - value) / range) * plotHeight
  }));

  const sparkPath = linePath(coords);
  const area = `${sparkPath} L ${coords[coords.length - 1]?.x.toFixed(2)} ${(height - padding).toFixed(2)} L ${coords[0]?.x.toFixed(2)} ${(height - padding).toFixed(2)} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn("h-8 w-[120px]", className)}>
      <path d={area} fill={fill} />
      <path d={sparkPath} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

const toneToColor: Record<NonNullable<TimelineBarPoint["tone"]>, string> = {
  success: "#16a34a",
  warning: "#d97706",
  danger: "#dc2626",
  neutral: "#F020A7"
};

export function DualBarTimelineChart({
  points,
  className,
  height = 228,
  minWidth = 560,
  valueFormatter = defaultCompactFormatter
}: DualBarTimelineChartProps) {
  const safePoints =
    points.length > 0
      ? points
      : [
          {
            label: "N/A",
            target: 0,
            actual: 0,
            tone: "neutral" as const
          }
        ];

  const padding = { top: 16, right: 12, bottom: 40, left: 56 };
  const width = Math.max(minWidth, safePoints.length * 56);
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const step = safePoints.length > 1 ? plotWidth / (safePoints.length - 1) : 0;
  const maxValue = Math.max(
    ...safePoints.flatMap((point) => [toNumber(point.target), toNumber(point.actual)]),
    1
  );
  const ticks = Array.from({ length: 5 }).map((_, index) => ({
    value: maxValue - (maxValue / 4) * index,
    y: padding.top + (plotHeight / 4) * index
  }));
  const every = labelInterval(safePoints.length);

  return (
    <div className={cn("overflow-x-auto", className)}>
      <svg width={width} height={height} className="block">
        {ticks.map((tick) => (
          <g key={`bar-tick-${tick.y}`}>
            <line
              x1={padding.left}
              y1={tick.y}
              x2={width - padding.right}
              y2={tick.y}
              stroke="rgba(148, 163, 184, 0.24)"
              strokeWidth={1}
            />
            <text
              x={padding.left - 8}
              y={tick.y + 4}
              textAnchor="end"
              fontSize={10}
              fill="#94a3b8"
            >
              {valueFormatter(tick.value)}
            </text>
          </g>
        ))}

        {safePoints.map((point, index) => {
          const centerX = padding.left + index * step;
          const targetHeight = Math.max((toNumber(point.target) / maxValue) * plotHeight, point.target > 0 ? 4 : 0);
          const actualHeight = Math.max((toNumber(point.actual) / maxValue) * plotHeight, point.actual > 0 ? 4 : 0);
          const barColor = toneToColor[point.tone ?? "neutral"];

          return (
            <g key={`bar-${point.label}-${index}`}>
              <rect
                x={centerX - 7}
                y={padding.top + plotHeight - targetHeight}
                width={14}
                height={targetHeight}
                rx={2}
                fill="rgba(148, 163, 184, 0.38)"
              />
              <rect
                x={centerX - 4}
                y={padding.top + plotHeight - actualHeight}
                width={8}
                height={actualHeight}
                rx={2}
                fill={barColor}
              />

              {index % every === 0 || index === safePoints.length - 1 ? (
                <text x={centerX} y={height - 12} textAnchor="middle" fontSize={10} fill="#94a3b8">
                  {point.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
