"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type NumberFormat = "currency" | "number" | "compact" | "percent";

type AnimatedNumberProps = {
  value: number;
  format?: NumberFormat;
  currency?: string;
  fractionDigits?: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
};

function clampProgress(value: number) {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function formatValue(value: number, format: NumberFormat, currency: string, fractionDigits: number) {
  if (format === "currency") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: fractionDigits
    }).format(value);
  }

  if (format === "compact") {
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      compactDisplay: "short",
      maximumFractionDigits: fractionDigits
    }).format(value);
  }

  if (format === "percent") {
    return new Intl.NumberFormat("en-IN", {
      style: "percent",
      maximumFractionDigits: fractionDigits
    }).format(value);
  }

  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: fractionDigits
  }).format(value);
}

export function AnimatedNumber({
  value,
  format = "number",
  currency = "INR",
  fractionDigits = 0,
  durationMs = 900,
  prefix,
  suffix,
  className
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const previousValue = useRef(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      previousValue.current = value;
      setDisplayValue(value);
      return;
    }

    let animationFrame = 0;
    const startValue = previousValue.current;
    const delta = value - startValue;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = clampProgress((now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = startValue + delta * eased;
      setDisplayValue(nextValue);

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(tick);
        return;
      }

      previousValue.current = value;
      setDisplayValue(value);
    };

    animationFrame = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(animationFrame);
  }, [durationMs, value]);

  const text = useMemo(() => formatValue(displayValue, format, currency, fractionDigits), [currency, displayValue, format, fractionDigits]);

  return <span className={className}>{prefix}{text}{suffix}</span>;
}
