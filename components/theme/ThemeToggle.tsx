"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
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
      <Button
        type="button"
        variant="secondary"
        className={cn("min-w-28", compact ? "px-2.5 py-1.5 text-xs" : "", className)}
        disabled
      >
        Theme
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="secondary"
      className={cn("min-w-28", compact ? "px-2.5 py-1.5 text-xs" : "", className)}
      onClick={() => applyTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      {theme === "dark" ? "Light mode" : "Dark mode"}
    </Button>
  );
}

