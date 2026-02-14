"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

type ToggleSwitchProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  className?: string;
};

export function ToggleSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  label,
  description,
  className
}: ToggleSwitchProps) {
  const isControlled = useMemo(() => typeof checked === "boolean", [checked]);
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const active = isControlled ? Boolean(checked) : internalChecked;

  function toggle() {
    if (disabled) return;
    const next = !active;
    if (!isControlled) {
      setInternalChecked(next);
    }
    onCheckedChange?.(next);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      disabled={disabled}
      onClick={toggle}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2 text-left transition hover:border-magenta/20 dark:border-white/10",
        disabled && "cursor-not-allowed opacity-60",
        className
      )}
    >
      <span>
        {label ? <span className="block text-sm font-medium text-ink dark:text-slate-100">{label}</span> : null}
        {description ? <span className="block text-xs text-slate-500">{description}</span> : null}
      </span>
      <span
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition",
          active ? "bg-magenta" : "bg-slate-300 dark:bg-slate-600"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 transform rounded-full bg-white transition",
            active ? "translate-x-4" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  );
}
