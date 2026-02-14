import Link from "next/link";
import { EquatorLogo } from "@/components/branding/EquatorLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Input } from "@/components/ui/input";

type TopbarProps = {
  businessId: string;
};

export function Topbar({ businessId }: TopbarProps) {
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date());

  return (
    <header className="eq-grid-bg flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/75 px-4 py-4 backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/55 md:px-7">
      <div className="flex items-center gap-3">
        <EquatorLogo size="md" />
        <div>
          <h1 className="font-[var(--font-display)] text-xl font-semibold text-ink dark:text-slate-100">Equator Revenue OS</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{today}</p>
        </div>
      </div>

      <div className="flex w-full items-center gap-2 md:w-auto">
        <Input className="hidden w-72 bg-white md:block dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" placeholder="Search campaigns, creators, orders..." />
        <ThemeToggle compact />
        <button
          type="button"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          title="Business switcher stub"
        >
          Business: {businessId.slice(0, 8)}...
        </button>
        <Link
          href="/logout"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Logout
        </Link>
      </div>
    </header>
  );
}
