"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterBar } from "@/components/ui/FilterBar";
import { SlideOver } from "@/components/ui/SlideOver";
import { useToast } from "@/components/ui/ToastProvider";
import { formatCurrency, formatDateTime } from "@/lib/formatting";
import type { CannedResponse, TeamMember, Thread } from "@/lib/types";
import { getAvatarImageUrl } from "@/lib/visual-assets";

type InboxWorkspaceProps = {
  threads: Thread[];
  cannedResponses: CannedResponse[];
  teamMembers: TeamMember[];
};

type LocalThread = Thread & {
  assignee?: string | null;
};

type Message = {
  id: string;
  sender: "customer" | "agent";
  text: string;
  ts: string;
};

function buildThreadMessages(thread: Thread): Message[] {
  return [
    {
      id: `${thread.id}-1`,
      sender: "customer",
      text: "Hi team, I need an update on my order and campaign attribution details.",
      ts: new Date(new Date(thread.created_at).getTime() + 1000 * 60 * 20).toISOString()
    },
    {
      id: `${thread.id}-2`,
      sender: "agent",
      text: "Thanks for reaching out. I am checking your order history and will update you shortly.",
      ts: new Date(new Date(thread.created_at).getTime() + 1000 * 60 * 35).toISOString()
    },
    {
      id: `${thread.id}-3`,
      sender: "customer",
      text: "Appreciate it. Also confirm if my referral code was tracked correctly.",
      ts: thread.last_message_at ?? new Date().toISOString()
    }
  ];
}

function computeSla(thread: Thread) {
  const now = new Date();
  const last = new Date(thread.last_message_at ?? thread.created_at);
  const limitHours = thread.status === "needs_handoff" ? 2 : 4;
  const elapsedMs = now.getTime() - last.getTime();
  const totalMs = limitHours * 60 * 60 * 1000;
  const remainingMs = totalMs - elapsedMs;
  const ratio = remainingMs / totalMs;

  if (remainingMs <= 0) {
    return { label: "Breached", variant: "danger" as const, ratio: 0 };
  }

  if (ratio < 0.5) {
    return { label: `${Math.ceil(remainingMs / 60000)}m left`, variant: "warning" as const, ratio };
  }

  return { label: `${Math.ceil(remainingMs / 60000)}m left`, variant: "success" as const, ratio };
}

const QUICK_REPLIES = [
  "Thanks for the update. I am checking this now and will share details in under 15 minutes.",
  "I confirmed your referral attribution and everything is tracking correctly.",
  "I can escalate this to our specialist queue right away if you want priority handling."
];

export function InboxWorkspace({ threads, cannedResponses, teamMembers }: InboxWorkspaceProps) {
  const { notify } = useToast();
  const [rows, setRows] = useState<LocalThread[]>(threads.map((thread) => ({ ...thread, assignee: null })));
  const [selectedThreadId, setSelectedThreadId] = useState<string>(threads[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [messageDraft, setMessageDraft] = useState("");
  const [profileOpen, setProfileOpen] = useState(true);
  const [cannedOpen, setCannedOpen] = useState(false);

  const selectedThread = useMemo(
    () => rows.find((thread) => thread.id === selectedThreadId) ?? rows[0] ?? null,
    [rows, selectedThreadId]
  );

  const filteredRows = useMemo(() => {
    return rows.filter((thread) => {
      const inSearch = `${thread.customer_id ?? ""} ${thread.id}`.toLowerCase().includes(search.toLowerCase());
      const inStatus = statusFilter.length === 0 || statusFilter.includes(thread.status);
      return inSearch && inStatus;
    });
  }, [rows, search, statusFilter]);

  const messages = selectedThread ? buildThreadMessages(selectedThread) : [];

  function updateThread(threadId: string, patch: Partial<LocalThread>, notice?: string) {
    setRows((prev) => prev.map((thread) => (thread.id === threadId ? { ...thread, ...patch, updated_at: new Date().toISOString() } : thread)));

    if (notice) {
      notify({
        tone: "info",
        title: "Thread updated",
        description: notice
      });
    }
  }

  function applyCanned(text: string) {
    setMessageDraft(text);
    setCannedOpen(false);
  }

  function sendReply() {
    if (!messageDraft.trim()) {
      notify({
        tone: "warning",
        title: "Reply is empty",
        description: "Draft a message before sending."
      });
      return;
    }

    setMessageDraft("");
    notify({
      tone: "success",
      title: "Reply sent",
      description: "Conversation updated and SLA timer reset."
    });
  }

  const atRiskCount = filteredRows.filter((thread) => computeSla(thread).variant === "warning" || computeSla(thread).variant === "danger").length;

  return (
    <div className="space-y-4">
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by thread or customer"
        chips={[
          { id: "open", label: "Open", active: statusFilter.includes("open") },
          { id: "needs_handoff", label: "Needs Handoff", active: statusFilter.includes("needs_handoff") },
          { id: "closed", label: "Resolved", active: statusFilter.includes("closed") }
        ]}
        onChipToggle={(id) =>
          setStatusFilter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
        }
      />

      {atRiskCount > 0 ? (
        <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {atRiskCount} threads are nearing SLA breach. Assign or escalate to avoid misses.
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[40%_60%]">
        <Card className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink dark:text-slate-100">Threads</p>
            <Badge variant="info">{filteredRows.length}</Badge>
          </div>

          {filteredRows.length === 0 ? (
            <EmptyState title="No matching threads" description="Adjust filters to view other conversations." />
          ) : (
            <div className="space-y-2">
              {filteredRows.map((thread) => {
                const sla = computeSla(thread);
                const active = selectedThread?.id === thread.id;
                const unread = thread.status !== "closed" && Date.now() - new Date(thread.last_message_at ?? thread.created_at).getTime() < 4 * 60 * 60 * 1000;

                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setSelectedThreadId(thread.id)}
                    className={`w-full rounded-lg border p-3 text-left transition ${active ? "border-magenta/40 bg-magenta/5" : "border-slate-100 hover:border-magenta/20 dark:border-white/10"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Avatar label={thread.customer_id ?? thread.id.slice(0, 8)} size="sm" />
                        <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200">{thread.customer_id ?? thread.id.slice(0, 8)}</p>
                        {unread ? <span className="eq-status-dot bg-blue-500" /> : null}
                      </div>
                      <DropdownMenu
                        label="..."
                        items={[
                          { id: "assign", label: "Assign to me", onSelect: () => updateThread(thread.id, { assignee: "me" }, "Assigned to you.") },
                          { id: "resolve", label: "Mark resolved", onSelect: () => updateThread(thread.id, { status: "closed" }, "Thread moved to resolved.") },
                          { id: "escalate", label: "Escalate", onSelect: () => updateThread(thread.id, { status: "needs_handoff" }, "Escalated to handoff queue.") },
                          { id: "snooze", label: "Snooze 2h", onSelect: () => updateThread(thread.id, { last_message_at: new Date(Date.now() - 1000 * 60 * 60).toISOString() }, "Reminder scheduled in 2 hours.") }
                        ]}
                      />
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant={thread.status === "needs_handoff" ? "warning" : thread.status === "closed" ? "neutral" : "info"}>{thread.status}</Badge>
                      <Badge variant={sla.variant}>{sla.label}</Badge>
                    </div>

                    <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(thread.last_message_at)}</p>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="space-y-3">
          {!selectedThread ? (
            <EmptyState title="Select a thread" description="Choose a thread to open conversation details." />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Avatar label={selectedThread.customer_id ?? selectedThread.id.slice(0, 8)} size="sm" />
                    <p className="text-sm font-semibold text-ink dark:text-slate-100">Conversation: {selectedThread.customer_id ?? selectedThread.id.slice(0, 8)}</p>
                  </div>
                  <p className="text-xs text-slate-500">{selectedThread.channel ?? "channel"} • {formatDateTime(selectedThread.last_message_at)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedThread.assignee ?? ""}
                    onChange={(event) => updateThread(selectedThread.id, { assignee: event.target.value || null })}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200"
                  >
                    <option value="">Unassigned</option>
                    {teamMembers.map((member) => (
                      <option key={member.id} value={member.name}>{member.name}</option>
                    ))}
                  </select>
                  <Button variant="secondary" size="sm" onClick={() => setProfileOpen((prev) => !prev)}>
                    {profileOpen ? "Hide Profile" : "Show Profile"}
                  </Button>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/50 p-3 dark:border-white/10 dark:bg-white/[0.02]">
                {messages.map((message) => (
                  <div key={message.id} className={`flex ${message.sender === "customer" ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${message.sender === "customer" ? "bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-200" : "bg-magenta/15 text-magenta-900 dark:bg-magenta/20 dark:text-magenta-200"}`}>
                      <p>{message.text}</p>
                      <p className="mt-1 text-[10px] opacity-70">{formatDateTime(message.ts)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 rounded-lg border border-slate-100 p-3 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Reply Composer</p>
                  <Button variant="ghost" size="sm" onClick={() => setCannedOpen(true)}>Canned Responses</Button>
                </div>
                <textarea
                  value={messageDraft}
                  onChange={(event) => setMessageDraft(event.target.value)}
                  placeholder="Draft a response..."
                  className="min-h-28 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-magenta/40 focus:outline-none dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100"
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map((reply, index) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => setMessageDraft(reply)}
                      className="rounded-full border border-slate-200 px-2 py-0.5 text-[11px] text-slate-500 hover:border-magenta/30 hover:text-magenta dark:border-white/10 dark:text-slate-300"
                    >
                      Reply {index + 1}
                    </button>
                  ))}
                </div>
                <div className="flex justify-end">
                  <Button size="sm" onClick={sendReply}>Send Reply</Button>
                </div>
              </div>

              {profileOpen ? (
                <div className="rounded-lg border border-slate-100 p-3 dark:border-white/10">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Customer Profile</p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <Image
                      src={getAvatarImageUrl(selectedThread.customer_id ?? selectedThread.id)}
                      alt={`${selectedThread.customer_id ?? "Customer"} profile`}
                      width={40}
                      height={40}
                      sizes="40px"
                      className="h-10 w-10 rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{selectedThread.customer_id ?? "Unknown customer"}</p>
                      <p className="text-xs text-slate-500">Priority profile with commerce and support context.</p>
                    </div>
                  </div>
                  <div className="mt-2 grid gap-2 text-xs md:grid-cols-2">
                    <p>Name: {selectedThread.customer_id ?? "Unknown"}</p>
                    <p>Total orders: {Math.max(1, Math.floor(Math.random() * 9) + 1)}</p>
                    <p>Lifetime value: {formatCurrency(Math.floor(Math.random() * 120000 + 18000))}</p>
                    <p>Recent order: #{selectedThread.id.slice(0, 6)}</p>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </Card>
      </div>

      <SlideOver
        open={cannedOpen}
        onClose={() => setCannedOpen(false)}
        title="Canned Responses"
        subtitle="Insert and customize quick templates"
      >
        <div className="space-y-2">
          {cannedResponses.map((response) => (
            <button
              key={response.id}
              type="button"
              onClick={() => applyCanned(response.body)}
              className="w-full rounded-lg border border-slate-100 p-3 text-left transition hover:border-magenta/20 hover:bg-magenta/5 dark:border-white/10"
            >
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{response.title}</p>
              <p className="mt-1 text-xs text-slate-500">{response.body}</p>
            </button>
          ))}
        </div>
      </SlideOver>
    </div>
  );
}
