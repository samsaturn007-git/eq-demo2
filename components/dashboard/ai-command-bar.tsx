"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AICommandBar() {
  const [prompt, setPrompt] = useState("");
  const [responseText, setResponseText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!prompt.trim()) {
      return;
    }

    setLoading(true);
    setResponseText(null);

    const response = await fetch("/api/ai/conversation/reply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ threadId: "stub-thread", userMessage: prompt })
    });

    const payload = (await response.json().catch(() => null)) as
      | { replyText?: string; error?: string }
      | null;

    if (!response.ok) {
      setResponseText(payload?.error ?? "Unable to process AI command.");
      setLoading(false);
      return;
    }

    setResponseText(payload?.replyText ?? "Command processed.");
    setLoading(false);
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:left-64">
      <form className="mx-auto flex max-w-4xl items-center gap-2" onSubmit={handleSubmit}>
        <Input
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Ask AI: summarize campaign health, draft replies, generate next steps..."
        />
        <Button type="submit" disabled={loading}>
          {loading ? "Running..." : "Run"}
        </Button>
      </form>
      {responseText ? <p className="mx-auto mt-2 max-w-4xl text-xs text-slate-600">{responseText}</p> : null}
    </div>
  );
}
