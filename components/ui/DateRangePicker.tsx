"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

export type DateRangeValue = {
  from: string;
  to: string;
  label?: string;
};

type DateRangePickerProps = {
  className?: string;
  fromKey?: string;
  toKey?: string;
  defaultDays?: number;
  value?: DateRangeValue;
  onChange?: (value: DateRangeValue) => void;
  useQueryParams?: boolean;
  align?: "left" | "right";
};

type PresetDays = 7 | 14 | 30 | 90;

const PRESETS: PresetDays[] = [7, 14, 30, 90];

function toDateInputValue(date: Date) {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value: string | null) {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function buildRange(days: number): DateRangeValue {
  const to = new Date();
  const from = new Date();
  from.setUTCDate(to.getUTCDate() - (days - 1));

  return {
    from: toDateInputValue(from),
    to: toDateInputValue(to),
    label: `${days}d`
  };
}

function getLabel(range: DateRangeValue) {
  if (range.label) return range.label;
  return `${range.from} to ${range.to}`;
}

export function DateRangePicker({
  className,
  fromKey = "from",
  toKey = "to",
  defaultDays = 30,
  value,
  onChange,
  useQueryParams = true,
  align = "right"
}: DateRangePickerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const queryRange = useMemo<DateRangeValue>(() => {
    const from = searchParams.get(fromKey);
    const to = searchParams.get(toKey);

    if (!from || !to || !parseDate(from) || !parseDate(to)) {
      return buildRange(defaultDays);
    }

    return { from, to };
  }, [defaultDays, fromKey, searchParams, toKey]);

  const effectiveRange = value ?? queryRange;
  const [open, setOpen] = useState(false);
  const [draftRange, setDraftRange] = useState<DateRangeValue>(effectiveRange);

  useEffect(() => {
    setDraftRange(effectiveRange);
  }, [effectiveRange]);

  useEffect(() => {
    if (!open) return;

    function onDocumentClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", onDocumentClick);
    document.addEventListener("keydown", onEscape);

    return () => {
      document.removeEventListener("mousedown", onDocumentClick);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  function emit(next: DateRangeValue) {
    onChange?.(next);

    if (!useQueryParams) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set(fromKey, next.from);
    params.set(toKey, next.to);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function applyPreset(days: PresetDays) {
    const next = buildRange(days);
    setDraftRange(next);
    emit(next);
    setOpen(false);
  }

  function applyCustomRange() {
    if (!draftRange.from || !draftRange.to) return;
    const from = parseDate(draftRange.from);
    const to = parseDate(draftRange.to);
    if (!from || !to) return;

    const next = {
      from: draftRange.from,
      to: draftRange.to,
      label: undefined
    };

    emit(next);
    setOpen(false);
  }

  return (
    <div className={cn("relative", className)} ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
      >
        <span className="text-[11px] uppercase tracking-[0.12em] text-slate-400">Range</span>
        <span>{getLabel(effectiveRange)}</span>
      </button>

      {open ? (
        <div
          className={cn(
            "eq-surface absolute top-[calc(100%+0.5rem)] z-40 w-[320px] rounded-xl p-3",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">Quick presets</p>
          <div className="grid grid-cols-4 gap-1.5">
            {PRESETS.map((days) => (
              <button
                key={days}
                type="button"
                className="rounded-md border border-slate-200 px-2 py-1.5 text-[11px] font-medium text-slate-600 transition-colors hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-300"
                onClick={() => applyPreset(days)}
              >
                {days}d
              </button>
            ))}
          </div>

          <div className="mt-3 rounded-lg border border-slate-100 p-2.5 dark:border-white/10">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">Custom</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-500">From</span>
                <input
                  type="date"
                  value={draftRange.from}
                  onChange={(event) => setDraftRange((prev) => ({ ...prev, from: event.target.value }))}
                  className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-500">To</span>
                <input
                  type="date"
                  value={draftRange.to}
                  onChange={(event) => setDraftRange((prev) => ({ ...prev, to: event.target.value }))}
                  className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200"
                />
              </label>
            </div>
            <button
              type="button"
              className="mt-2.5 w-full rounded-md bg-magenta px-2.5 py-2 text-xs font-medium text-white transition hover:bg-magenta-600"
              onClick={applyCustomRange}
            >
              Apply custom range
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
