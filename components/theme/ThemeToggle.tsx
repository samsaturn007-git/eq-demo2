"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

type ThemeToggleProps = {
  className?: string;
  compact?: boolean;
};

const STORAGE_KEY = "eq-theme";

function getCurrentTheme(): Theme {
  if (typeof window === "undefined") return "light";
  if (document.documentElement.classList.contains("dark")) return "dark";
  return "light";
}

export function ThemeToggle({ className, compact = false }: ThemeToggleProps) {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setTheme(getCurrentTheme());
    setMounted(true);
  }, []);

  function applyTheme(nextTheme: Theme) {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(nextTheme);
    root.style.colorScheme = nextTheme;
    localStorage.setItem(STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
  }

  if (!mounted) {
    return (
      <button
        type="button"
        className={cn(
          "rounded-lg border border-slate-100 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-400 dark:border-white/5 dark:bg-white/[0.03]",
          className
        )}
        disabled
      >
        Theme
      </button>
    );
  }

  return (
    <button
      type="button"
      className={cn(
        "rounded-lg border border-slate-100 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-500 transition-colors hover:text-slate-700 dark:border-white/5 dark:bg-white/[0.03] dark:text-slate-400 dark:hover:text-slate-200",
        className
      )}
      onClick={() => applyTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      {compact ? (theme === "dark" ? "\u2600" : "\u263E") : theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
