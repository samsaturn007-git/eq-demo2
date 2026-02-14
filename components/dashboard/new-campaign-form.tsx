"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export function NewCampaignForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");
  const [budgetCents, setBudgetCents] = useState<number>(250000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/campaigns", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        objective,
        budgetCents
      })
    });

    const payload = (await response.json().catch(() => null)) as
      | { campaign?: { id: string }; error?: string }
      | null;

    if (!response.ok || !payload?.campaign?.id) {
      setError(payload?.error ?? "Failed to create campaign.");
      setLoading(false);
      return;
    }

    router.push(`/app/campaigns/${payload.campaign.id}`);
    router.refresh();
  }

  return (
    <Card>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Campaign name
          <Input className="mt-1" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Objective
          <Input
            className="mt-1"
            value={objective}
            onChange={(event) => setObjective(event.target.value)}
            placeholder="Increase qualified leads in Q2"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Budget (cents)
          <Input
            className="mt-1"
            type="number"
            min={0}
            value={budgetCents}
            onChange={(event) => setBudgetCents(Number(event.target.value))}
            required
          />
        </label>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create campaign"}
        </Button>
      </form>
    </Card>
  );
}
