"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type ThreadReplyComposerProps = {
  threadId: string;
};

export function ThreadReplyComposer({ threadId }: ThreadReplyComposerProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError(null);
    setReply(null);

    const response = await fetch("/api/ai/conversation/reply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        threadId,
        userMessage: text
      })
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          replyText?: string;
          error?: string;
          handoffRecommended?: boolean;
        }
      | null;

    if (!response.ok) {
      setError(payload?.error ?? "Unable to generate reply.");
      setLoading(false);
      return;
    }

    setReply(
      `${payload?.replyText ?? "Draft generated."}${payload?.handoffRecommended ? " Handoff recommended for a human agent." : ""}`
    );
    setLoading(false);
  }

  return (
    <Card className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">AI Reply Draft</p>
      <form className="space-y-3" onSubmit={onSubmit}>
        <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Customer message..." />
        <Button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate Reply"}
        </Button>
      </form>
      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p> : null}
      {reply ? <p className="rounded-lg bg-slate-50 px-3 py-2 text-[13px] text-slate-700 dark:bg-white/5 dark:text-slate-300">{reply}</p> : null}
    </Card>
  );
}
