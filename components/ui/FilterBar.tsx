"use client";

import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type FilterChip = {
  id: string;
  label: string;
  active: boolean;
};

export type SortOption = {
  value: string;
  label: string;
};

type FilterBarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  chips?: FilterChip[];
  onChipToggle?: (chipId: string) => void;
  sort?: string;
  sortOptions?: SortOption[];
  onSortChange?: (value: string) => void;
  rightSlot?: ReactNode;
  bottomSlot?: ReactNode;
  className?: string;
};

export function FilterBar({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  chips,
  onChipToggle,
  sort,
  sortOptions,
  onSortChange,
  rightSlot,
  bottomSlot,
  className
}: FilterBarProps) {
  return (
    <div className={cn("eq-surface rounded-2xl p-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          className="min-w-0 flex-1 sm:min-w-[220px]"
        />

        {sortOptions && sort && onSortChange ? (
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : null}

        {rightSlot}
      </div>

      {(chips && chips.length > 0) || bottomSlot ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {chips?.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => onChipToggle?.(chip.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition",
                chip.active
                  ? "border-magenta bg-magenta/10 text-magenta"
                  : "border-slate-200 bg-white text-slate-500 hover:border-magenta/20 hover:text-magenta dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
              )}
            >
              {chip.label}
            </button>
          ))}
          {bottomSlot}
        </div>
      ) : null}
    </div>
  );
}
