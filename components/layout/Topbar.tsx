"use client";

import { Buildings, Command, SignOut } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Input } from "@/components/ui/input";

type TopbarProps = {
  businessId: string;
};

export function Topbar({ businessId }: TopbarProps) {
  const [today, setToday] = useState("");

  useEffect(() => {
    const formatted = new Intl.DateTimeFormat("en-IN", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(new Date());

    setToday(formatted);
  }, []);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 overflow-x-clip border-b border-slate-100 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-white/5 dark:bg-[#0e0e16]/80 md:px-7">
      <div className="min-w-0">
        <h1 className="font-[var(--font-display)] text-lg font-semibold text-ink">Equator</h1>
        <p className="text-[11px] text-slate-400">{today || " "}</p>
      </div>

      <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-2 md:w-auto md:flex-nowrap">
        <Input className="hidden w-72 md:block" placeholder="Search campaigns, creators, orders..." />
        <button
          type="button"
          className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-500 transition hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.dispatchEvent(new Event("eq-open-command-palette"));
            }
          }}
        >
          <Command size={12} weight="bold" className="mr-1.5" />
          <span className="hidden sm:inline">Command</span>
          <span className="sm:hidden">Cmd</span>
          <span className="ml-1 rounded border border-slate-200 px-1 py-0.5 text-[10px] dark:border-white/10">⌘K</span>
        </button>
        <ThemeToggle compact />
        <div className="hidden items-center rounded-lg border border-slate-100 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-500 dark:border-white/5 dark:bg-white/[0.03] dark:text-slate-400 sm:inline-flex">
          <Buildings size={12} weight="regular" className="mr-1.5" />
          {businessId.slice(0, 8)}
        </div>
        <Link
          href="/logout"
          className="inline-flex items-center rounded-lg border border-slate-100 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-500 transition-colors hover:text-slate-700 dark:border-white/5 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:text-slate-200"
        >
          <SignOut size={12} weight="regular" className="mr-1.5" />
          Logout
        </Link>
      </div>
    </header>
  );
}
