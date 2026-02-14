import { InsightCard } from "@/components/ai/InsightCard";
import { InboxWorkspace } from "@/components/inbox/InboxWorkspace";
import { apiGet } from "@/lib/server-api";
import type { CannedResponse, TeamMember, Thread } from "@/lib/types";

export default async function InboxPage() {
  const [threadResult, cannedResult, teamResult] = await Promise.all([
    apiGet<{ threads: Thread[] }>("/api/inbox/threads"),
    apiGet<{ responses: CannedResponse[] }>("/api/canned-responses"),
    apiGet<{ members: TeamMember[] }>("/api/team-members")
  ]);

  const threads = threadResult.data?.threads ?? [];
  const cannedResponses = cannedResult.data?.responses ?? [];
  const teamMembers = teamResult.data?.members ?? [];

  const openCount = threads.filter((thread) => thread.status === "open").length;
  const handoffCount = threads.filter((thread) => thread.status === "needs_handoff").length;
  const closedCount = threads.filter((thread) => thread.status === "closed").length;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-magenta">Operations</p>
        <h2 className="mt-1 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-ink">Support Hub</h2>
        <p className="mt-1 text-[13px] text-slate-500">SLA-aware conversation handling with assignment, canned responses, and customer context.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InsightCard title="Total Threads" valueNumber={threads.length} valueFormat="number" hint={threadResult.error ? `Fallback: ${threadResult.error}` : "Live inbox feed"} />
        <InsightCard title="Open" valueNumber={openCount} valueFormat="number" hint="Active customer conversations" />
        <InsightCard title="Handoff Needed" valueNumber={handoffCount} valueFormat="number" hint="Escalate to specialist queue" />
        <InsightCard title="Resolved" valueNumber={closedCount} valueFormat="number" hint="Threads closed this cycle" />
      </div>

      <InboxWorkspace threads={threads} cannedResponses={cannedResponses} teamMembers={teamMembers} />
    </section>
  );
}
