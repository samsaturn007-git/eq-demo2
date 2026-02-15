"use client";

import type { Icon } from "@phosphor-icons/react";
import {
  Buildings,
  ChartLineUp,
  ChatCenteredText,
  CompassTool,
  CurrencyCircleDollar,
  FileText,
  FlowArrow,
  GearSix,
  HandCoins,
  House,
  MegaphoneSimple,
  Palette,
  ShoppingBagOpen,
  UsersThree
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EquatorLogo } from "@/components/branding/EquatorLogo";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: Icon;
};

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { href: "/app/home", label: "Home", icon: House },
      { href: "/app/strategy", label: "Strategy", icon: CompassTool },
      { href: "/app/analytics", label: "Analytics", icon: ChartLineUp }
    ]
  },
  {
    label: "Operations",
    items: [
      { href: "/app/campaigns", label: "Campaigns", icon: MegaphoneSimple },
      { href: "/app/creators", label: "Creators", icon: UsersThree },
      { href: "/app/content", label: "Content", icon: FileText },
      { href: "/app/inbox", label: "Inbox", icon: ChatCenteredText },
      { href: "/app/automations", label: "Automations", icon: FlowArrow }
    ]
  },
  {
    label: "Finance",
    items: [
      { href: "/app/profit", label: "Profit", icon: CurrencyCircleDollar },
      { href: "/app/orders", label: "Orders", icon: ShoppingBagOpen },
      { href: "/app/payouts", label: "Payouts", icon: HandCoins }
    ]
  },
  {
    label: "Workspace",
    items: [
      { href: "/app/brand", label: "Brand", icon: Palette },
      { href: "/app/agency", label: "Agency", icon: Buildings },
      { href: "/app/settings", label: "Settings", icon: GearSix }
    ]
  }
] satisfies Array<{ label: string; items: NavItem[] }>;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="z-40 border-b border-slate-100/80 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#0e0e16]/90 md:fixed md:inset-y-0 md:left-0 md:w-[17rem] md:border-b-0 md:bg-transparent md:p-3">
      <div className="eq-liquid-sidebar relative rounded-none md:h-full md:rounded-[1.4rem]">
        <div className="pointer-events-none absolute -left-8 top-20 h-36 w-36 rounded-full bg-fuchsia-300/18 blur-3xl dark:bg-fuchsia-500/10" />
        <div className="pointer-events-none absolute -right-6 top-28 h-28 w-28 rounded-full bg-cyan-300/14 blur-3xl dark:bg-cyan-500/8" />

        <div className="relative z-10 md:flex md:h-full md:flex-col">
          <div className="px-5 py-5">
            <EquatorLogo size="lg" />
          </div>

          <nav className="eq-sidebar-scroll flex gap-1 overflow-x-auto px-3 pb-3 md:mt-1 md:block md:flex-1 md:space-y-5 md:overflow-y-auto md:overflow-x-hidden md:px-3 md:pb-4">
            {NAV_SECTIONS.map((section) => (
              <div key={section.label}>
                <p className="mb-1 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 md:block">
                  {section.label}
                </p>
                <div className="flex gap-1 md:flex-col">
                  {section.items.map((item) => {
                    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    const IconComponent = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "eq-liquid-nav group relative flex items-center gap-2.5 rounded-xl border px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all duration-200",
                          active
                            ? "eq-liquid-nav-active border-magenta/18 bg-white/42 text-magenta shadow-[0_8px_18px_rgba(15,23,42,0.08)] dark:border-white/20 dark:bg-white/[0.08] dark:text-slate-100"
                            : "border-transparent text-slate-600 hover:-translate-y-px hover:border-slate-200/90 hover:bg-white/70 hover:text-slate-800 dark:text-slate-300 dark:hover:border-white/15 dark:hover:bg-white/10 dark:hover:text-slate-100"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-200 group-hover:scale-105",
                            active
                              ? "bg-white/75 text-magenta dark:bg-white/15 dark:text-slate-100"
                              : "bg-slate-100/90 text-slate-500 group-hover:bg-slate-200/80 dark:bg-white/10 dark:text-slate-400 dark:group-hover:bg-white/20 dark:group-hover:text-slate-200"
                          )}
                        >
                          <IconComponent size={15} weight={active ? "fill" : "regular"} />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </div>
    </aside>
  );
}
