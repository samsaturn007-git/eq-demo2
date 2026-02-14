"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

type ActivitySeverity = "success" | "info" | "warning" | "danger";

export type ActivityEvent = {
  id: string;
  title: string;
  detail: string;
  severity: ActivitySeverity;
  href: string;
  actionLabel?: string;
  createdAt?: string;
};

type LiveActivityFeedProps = {
  initialEvents: ActivityEvent[];
};

function relativeTime(value: string | undefined) {
  if (!value) return "Live";
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

const severityAccent: Record<ActivitySeverity, string> = {
  success: "bg-emerald-500/80",
  info: "bg-blue-500/80",
  warning: "bg-amber-500/90",
  danger: "bg-rose-500/85"
};

export function LiveActivityFeed({ initialEvents }: LiveActivityFeedProps) {
  const [events, setEvents] = useState<ActivityEvent[]>(() => initialEvents.slice(0, 8));

  useEffect(() => {
    if (initialEvents.length === 0) return;

    const templates = [
      {
        title: "New order attributed",
        detail: "Creator link conversion captured in the last minute.",
        severity: "success" as const,
        href: "/app/orders",
        actionLabel: "Open Orders"
      },
      {
        title: "Automation checkpoint",
        detail: "Budget pacing rule executed successfully.",
        severity: "info" as const,
        href: "/app/automations",
        actionLabel: "View Runs"
      },
      {
        title: "Support SLA nearing",
        detail: "A thread has under 30 minutes before breach.",
        severity: "warning" as const,
        href: "/app/inbox",
        actionLabel: "Assign Thread"
      }
    ];

    const timer = window.setInterval(() => {
      const template = templates[Math.floor(Math.random() * templates.length)];

      setEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          title: template.title,
          detail: template.detail,
          severity: template.severity,
          href: template.href,
          actionLabel: template.actionLabel,
          createdAt: new Date().toISOString()
        },
        ...prev
      ].slice(0, 8));
    }, 14_000);

    return () => window.clearInterval(timer);
  }, [initialEvents.length]);

  const totalCritical = useMemo(() => events.filter((event) => event.severity === "danger" || event.severity === "warning").length, [events]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Live Activity Feed</h3>
        <Badge variant={totalCritical > 0 ? "warning" : "info"}>{totalCritical > 0 ? `${totalCritical} attention` : "Streaming"}</Badge>
      </div>

      <div className="space-y-2">
        {events.map((event) => (
          <Link
            key={event.id}
            href={event.href}
            className="group block rounded-lg border border-slate-100 p-3 transition hover:border-magenta/20 hover:bg-magenta/5 dark:border-white/10"
          >
            <div className="flex items-start gap-2.5">
              <span className={cn("eq-status-dot mt-1", severityAccent[event.severity])} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200">{event.title}</p>
                  <Badge variant={event.severity}>{event.severity}</Badge>
                </div>
                <p className="mt-1 text-[12px] text-slate-500">{event.detail}</p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{relativeTime(event.createdAt)}</span>
                  <span className="font-medium text-magenta/90">{event.actionLabel ?? "View details"}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
