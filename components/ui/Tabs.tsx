"use client";

"use client";

import { cn } from "@/lib/utils";

export type TabItem = {
  id: string;
  label: string;
  count?: number;
  disabled?: boolean;
};

type TabsProps = {
  tabs: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
};

export function Tabs({ tabs, value, onValueChange, className }: TabsProps) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <div className="inline-flex min-w-full items-center gap-1 border-b border-slate-100 dark:border-white/10">
        {tabs.map((tab) => {
          const active = tab.id === value;

          return (
            <button
              key={tab.id}
              type="button"
              disabled={tab.disabled}
              onClick={() => onValueChange(tab.id)}
              className={cn(
                "relative inline-flex items-center gap-2 px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
                active ? "text-magenta" : "text-slate-500 hover:text-slate-700 dark:text-slate-300 dark:hover:text-slate-100"
              )}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" ? (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  {tab.count}
                </span>
              ) : null}
              <span
                className={cn(
                  "pointer-events-none absolute inset-x-2 -bottom-px h-0.5 rounded-full transition",
                  active ? "bg-magenta" : "bg-transparent"
                )}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
