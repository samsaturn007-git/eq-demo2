"use client";

import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export function Modal({ open, onClose, title, children, footer, className }: ModalProps) {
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
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-slate-950/30 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("eq-surface relative z-10 w-full max-w-xl rounded-2xl p-5", className)}>
        <div className="mb-3 flex items-start justify-between gap-3">
          {title ? <h3 className="font-[var(--font-display)] text-lg font-semibold text-ink dark:text-slate-100">{title}</h3> : <span />}
          <button
            type="button"
            className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-500 transition hover:text-slate-700 dark:border-white/10 dark:text-slate-300"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div>{children}</div>
        {footer ? <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">{footer}</div> : null}
      </div>
    </div>
  );
}
