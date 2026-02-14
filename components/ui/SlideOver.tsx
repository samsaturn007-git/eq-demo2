"use client";

import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type SlideOverProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export function SlideOver({ open, onClose, title, subtitle, children, footer, className }: SlideOverProps) {
  useEffect(() => {
    if (!open) return;

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close panel"
        className="absolute inset-0 bg-slate-950/25 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className={cn("relative z-10 flex h-full w-full max-w-[480px] flex-col border-l border-white/10 bg-white/92 p-4 shadow-2xl backdrop-blur-xl dark:bg-[#0f1017]/92", className)}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title ? <h3 className="font-[var(--font-display)] text-lg font-semibold text-ink dark:text-slate-100">{title}</h3> : null}
            {subtitle ? <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-500 transition hover:text-slate-700 dark:border-white/10 dark:text-slate-300"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>

        {footer ? <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">{footer}</div> : null}
      </aside>
    </div>
  );
}
