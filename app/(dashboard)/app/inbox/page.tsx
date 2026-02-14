import { InsightCard } from "@/components/ai/InsightCard";
import { ThreadReplyComposer } from "@/components/inbox/ThreadReplyComposer";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/card";
import { formatDateTime, formatNumber } from "@/lib/formatting";
import { apiGet } from "@/lib/server-api";
import type { Thread } from "@/lib/types";

export default async function InboxPage() {
  const result = await apiGet<{ threads: Thread[] }>("/api/inbox/threads");
  const threads = result.data?.threads ?? [];
  const openCount = threads.filter((thread) => thread.status === "open").length;
  const handoffCount = threads.filter((thread) => thread.status === "needs_handoff").length;
  const selectedThread = threads[0]?.id ?? "thread-demo";

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-[var(--font-display)] text-3xl font-semibold text-ink">Support Inbox</h2>
        <p className="mt-1 text-sm text-slate-600">Monitor active threads and draft AI-assisted customer responses.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard title="Threads Loaded" value={formatNumber(threads.length)} hint={result.error ? `Fallback active: ${result.error}` : "Live API data"} />
        <InsightCard title="Open Threads" value={formatNumber(openCount)} hint="Requires immediate SLA tracking." />
        <InsightCard title="Handoff Needed" value={formatNumber(handoffCount)} hint="Escalate to support lead." />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card className="space-y-3">
          {threads.slice(0, 8).map((thread) => (
            <div key={thread.id} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-slate-900">Thread {thread.id.slice(0, 8)}...</p>
                <Badge variant={thread.status === "needs_handoff" ? "warning" : thread.status === "open" ? "info" : "neutral"}>
                  {thread.status}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-slate-600">Channel: {thread.channel ?? "-"} | Customer: {thread.customer_id ?? "-"}</p>
              <p className="mt-1 text-xs text-slate-500">Last message: {formatDateTime(thread.last_message_at)}</p>
            </div>
          ))}
          {threads.length === 0 ? <p className="text-sm text-slate-600">No threads available.</p> : null}
        </Card>

        <div className="space-y-4">
          <ThreadReplyComposer threadId={selectedThread} />
          <Card>
            <p className="text-xs uppercase tracking-[0.1em] text-slate-500">Selected Thread</p>
            <p className="mt-1 font-mono text-sm text-slate-700">{selectedThread}</p>
          </Card>
        </div>
      </div>
    </section>
  );
}

