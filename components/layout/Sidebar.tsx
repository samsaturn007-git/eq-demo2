"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { EquatorLogo } from "@/components/branding/EquatorLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/app/home", label: "Home", short: "HM" },
  { href: "/app/strategy", label: "Strategy", short: "ST" },
  { href: "/app/campaigns", label: "Campaigns", short: "CP" },
  { href: "/app/creators", label: "Creators", short: "CR" },
  { href: "/app/inbox", label: "Inbox", short: "IN" },
  { href: "/app/automations", label: "Automations", short: "AU" },
  { href: "/app/profit", label: "Profit", short: "PF" },
  { href: "/app/orders", label: "Orders", short: "OR" },
  { href: "/app/payouts", label: "Payouts", short: "PO" },
  { href: "/app/brand", label: "Brand", short: "BR" },
  { href: "/app/agency", label: "Agency", short: "AG" },
  { href: "/app/settings", label: "Settings", short: "SE" }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/80 md:h-screen md:w-72 md:border-b-0 md:border-r">
      <div className="border-b border-slate-200/70 px-5 py-5 dark:border-slate-700/70">
        <div className="flex items-center justify-between gap-3">
          <EquatorLogo showName size="md" />
          <ThemeToggle compact className="hidden md:inline-flex" />
        </div>
        <p className="mt-3 font-[var(--font-display)] text-xs uppercase tracking-[0.2em] text-ocean dark:text-sky-300">Equator SaaS</p>
        <h2 className="mt-2 text-lg font-semibold text-ink dark:text-slate-100">Command Center</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Demo workspace with live + mock intelligence.</p>
      </div>
      <nav className="flex gap-2 overflow-x-auto px-3 py-4 md:grid md:gap-1 md:overflow-visible md:px-4">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition",
                active
                  ? "bg-ocean text-white shadow-[0_8px_20px_rgba(11,74,200,0.28)]"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
              )}
            >
              <span
                className={cn(
                  "inline-flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-semibold",
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-200 text-slate-700 group-hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:group-hover:bg-slate-600"
                )}
              >
                {item.short}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="hidden px-4 pb-5 md:block">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/75">
          <p className="text-xs uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">Demo Mode</p>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">Fallback mock data auto-fills all modules when live data is empty.</p>
        </div>
      </div>
    </aside>
  );
}
