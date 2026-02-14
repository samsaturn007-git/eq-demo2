"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type ToastTone = "success" | "error" | "warning" | "info";

type ToastPayload = {
  title: string;
  description?: string;
  tone?: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
};

type ToastRecord = ToastPayload & {
  id: string;
};

type ToastContextValue = {
  notify: (toast: ToastPayload) => void;
};

const toneStyles: Record<ToastTone, string> = {
  success: "border-emerald-200/80 bg-emerald-50/95 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-100",
  error: "border-rose-200/80 bg-rose-50/95 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-100",
  warning: "border-amber-200/80 bg-amber-50/95 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-100",
  info: "border-blue-200/80 bg-blue-50/95 text-blue-900 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-100"
};

const toneIcon: Record<ToastTone, string> = {
  success: "S",
  error: "E",
  warning: "W",
  info: "I"
};

const ToastContext = createContext<ToastContextValue | null>(null);

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((toast: ToastPayload) => {
    const id = makeId();
    const record: ToastRecord = {
      id,
      tone: "info",
      ...toast
    };

    setToasts((prev) => [record, ...prev].slice(0, 6));

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5000);
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-full max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6">
        {toasts.map((toast) => {
          const tone = toast.tone ?? "info";

          return (
            <div
              key={toast.id}
              className={cn(
                "pointer-events-auto animate-[slide-up-fade_220ms_ease-out] rounded-xl border p-3 shadow-lg backdrop-blur",
                toneStyles[tone]
              )}
              role="status"
              aria-live="polite"
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-current/20 text-[11px] font-semibold">
                  {toneIcon[tone]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight">{toast.title}</p>
                  {toast.description ? <p className="mt-1 text-xs opacity-90">{toast.description}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  className="rounded p-0.5 text-[11px] opacity-70 transition hover:opacity-100"
                  aria-label="Dismiss notification"
                >
                  x
                </button>
              </div>
              {toast.actionLabel ? (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    dismiss(toast.id);
                  }}
                  className="mt-2 rounded-md border border-current/25 px-2 py-1 text-[11px] font-medium"
                >
                  {toast.actionLabel}
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
}
