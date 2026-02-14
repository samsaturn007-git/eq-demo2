"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export function NewAutomationForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const response = await fetch("/api/automations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        description
      })
    });

    const payload = (await response.json().catch(() => null)) as
      | { automation?: { id: string }; error?: string }
      | null;

    if (!response.ok || !payload?.automation?.id) {
      setError(payload?.error ?? "Could not create automation.");
      setLoading(false);
      return;
    }

    router.push(`/app/automations/${payload.automation.id}`);
    router.refresh();
  }

  return (
    <Card>
      <form className="grid gap-3 md:grid-cols-[1.3fr_2fr_auto] md:items-end" onSubmit={handleCreate}>
        <label className="text-sm font-medium text-slate-700">
          Name
          <Input className="mt-1" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Description
          <Input
            className="mt-1"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Send weekly KPI recap to owner"
          />
        </label>

        <Button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Add"}
        </Button>
      </form>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </Card>
  );
}
