"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { EquatorLogo } from "@/components/branding/EquatorLogo";
import { cn } from "@/lib/utils";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { href: "/app/home", label: "Home", icon: "HM" },
      { href: "/app/strategy", label: "Strategy", icon: "ST" },
      { href: "/app/analytics", label: "Analytics", icon: "AN" }
    ]
  },
  {
    label: "Operations",
    items: [
      { href: "/app/campaigns", label: "Campaigns", icon: "CP" },
      { href: "/app/creators", label: "Creators", icon: "CR" },
      { href: "/app/content", label: "Content", icon: "CO" },
      { href: "/app/inbox", label: "Inbox", icon: "IN" },
      { href: "/app/automations", label: "Automations", icon: "AU" }
    ]
  },
  {
    label: "Finance",
    items: [
      { href: "/app/profit", label: "Profit", icon: "PF" },
      { href: "/app/orders", label: "Orders", icon: "OR" },
      { href: "/app/payouts", label: "Payouts", icon: "PO" }
    ]
  },
  {
    label: "Workspace",
    items: [
      { href: "/app/brand", label: "Brand", icon: "BR" },
      { href: "/app/agency", label: "Agency", icon: "AG" },
      { href: "/app/settings", label: "Settings", icon: "SE" }
    ]
  }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="border-b border-slate-100 bg-white dark:border-white/5 dark:bg-[#0e0e16] md:h-screen md:w-[17rem] md:border-b-0 md:border-r">
      <div className="px-5 py-5">
        <EquatorLogo showName size="md" />
        <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Revenue OS</p>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 py-2 md:block md:space-y-5 md:overflow-visible md:px-3 md:py-0">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="mb-1 hidden px-3 text-[10px] font-medium uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 md:block">
              {section.label}
            </p>
            <div className="flex gap-1 md:flex-col">
              {section.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all",
                      active
                        ? "bg-magenta/[0.08] text-magenta dark:bg-magenta/10 dark:text-magenta-400"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-white/[0.03] dark:hover:text-slate-200"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-6 w-6 items-center justify-center rounded-md text-[9px] font-semibold tracking-wide",
                        active
                          ? "bg-magenta/15 text-magenta dark:bg-magenta/20 dark:text-magenta-300"
                          : "bg-slate-100 text-slate-400 dark:bg-white/5 dark:text-slate-500"
                      )}
                    >
                      {item.icon}
                    </span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="hidden px-4 pb-5 pt-4 md:block">
        <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-400">Demo Mode</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">Mock data auto-fills when live data is empty.</p>
        </div>
      </div>
    </aside>
  );
}
