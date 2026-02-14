"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/app/home", label: "Home" },
  { href: "/app/strategy", label: "Strategy" },
  { href: "/app/campaigns", label: "Campaigns" },
  { href: "/app/creators", label: "Creators" },
  { href: "/app/inbox", label: "Inbox" },
  { href: "/app/automations", label: "Automations" },
  { href: "/app/profit", label: "Profit" },
  { href: "/app/brand", label: "Brand" },
  { href: "/app/orders", label: "Orders" },
  { href: "/app/payouts", label: "Payouts" },
  { href: "/app/settings", label: "Settings" },
  { href: "/app/agency", label: "Agency" }
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 h-screen border-r border-slate-200 bg-white/90 p-4 backdrop-blur">
      <div className="mb-6">
        <p className="font-[var(--font-display)] text-xs uppercase tracking-[0.2em] text-ocean">Equator</p>
        <h2 className="text-lg font-semibold">Operator Console</h2>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block rounded-lg px-3 py-2 text-sm transition",
                isActive ? "bg-ocean text-white" : "text-slate-700 hover:bg-slate-100"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
