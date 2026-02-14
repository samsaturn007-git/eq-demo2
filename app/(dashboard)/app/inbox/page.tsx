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
  const openCount = threads.filter((t) => t.status === "open").length;
  const handoffCount = threads.filter((t) => t.status === "needs_handoff").length;
  const closedCount = threads.filter((t) => t.status === "closed").length;
  const selectedThread = threads[0]?.id ?? "thread-demo";

  const channelCounts = threads.reduce((acc, t) => {
    const ch = t.channel ?? "unknown";
    acc[ch] = (acc[ch] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Support Inbox</h2>
        <p className="mt-1 text-[13px] text-slate-500">Monitor active threads and draft AI-assisted customer responses.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Threads" value={formatNumber(threads.length)} hint={result.error ? `Fallback: ${result.error}` : "Live API data"} />
        <InsightCard title="Open" value={formatNumber(openCount)} hint="Requires SLA tracking." />
        <InsightCard title="Handoff Needed" value={formatNumber(handoffCount)} hint="Escalate to support lead." />
        <InsightCard title="Resolved" value={formatNumber(closedCount)} hint="Successfully closed threads." />
      </div>

      {/* Channel breakdown */}
      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(channelCounts).map(([channel, count]) => (
          <Card key={channel} className="flex items-center justify-between">
            <div>
              <p className="text-[12px] text-slate-500 capitalize">{channel}</p>
              <p className="text-lg font-semibold text-ink">{count} threads</p>
            </div>
            <Badge variant="info">{channel}</Badge>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Recent Threads</p>
            <p className="text-[11px] text-slate-400">{threads.length} total</p>
          </div>
          {threads.slice(0, 8).map((thread) => (
            <div key={thread.id} className="rounded-lg border border-slate-100 p-3 dark:border-white/5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">Thread {thread.id.slice(0, 8)}...</p>
                <Badge variant={thread.status === "needs_handoff" ? "warning" : thread.status === "open" ? "info" : "neutral"}>
                  {thread.status}
                </Badge>
              </div>
              <p className="mt-1 text-[12px] text-slate-500">
                <span className="capitalize">{thread.channel ?? "-"}</span> | Customer: {thread.customer_id ?? "-"}
              </p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">{formatDateTime(thread.last_message_at)}</p>
            </div>
          ))}
          {threads.length === 0 ? <p className="text-[13px] text-slate-400">No threads available.</p> : null}
        </Card>

        <div className="space-y-4">
          <ThreadReplyComposer threadId={selectedThread} />
          <Card>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Selected Thread</p>
            <p className="mt-1 font-mono text-[13px] text-slate-600 dark:text-slate-400">{selectedThread}</p>
          </Card>
          <Card className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">AI Assist</p>
            <p className="text-[12px] leading-relaxed text-slate-500">
              Equator AI analyzes thread sentiment, detects complaint patterns, and drafts contextual replies.
              Handoff recommendations are triggered when AI confidence drops below threshold.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}
