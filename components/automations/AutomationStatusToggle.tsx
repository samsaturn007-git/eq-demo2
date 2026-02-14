"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type AutomationStatusToggleProps = {
  automationId: string;
  currentStatus: "active" | "paused";
};

export function AutomationStatusToggle({ automationId, currentStatus }: AutomationStatusToggleProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onToggle() {
    const nextStatus = status === "active" ? "paused" : "active";
    setLoading(true);
    setError(null);

    const response = await fetch(`/api/automations/${automationId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: nextStatus })
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          error?: string;
          persisted?: boolean;
          automation?: { status?: "active" | "paused" };
        }
      | null;

    if (!response.ok) {
      setError(payload?.error ?? "Unable to update status.");
      setLoading(false);
      return;
    }

    setStatus(payload?.automation?.status ?? nextStatus);
    setLoading(false);

    if (payload?.persisted) {
      router.refresh();
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button type="button" variant="secondary" onClick={onToggle} disabled={loading}>
        {loading ? "Updating..." : status === "active" ? "Pause" : "Activate"}
      </Button>
      {error ? <p className="text-[12px] text-rose-600 dark:text-rose-400">{error}</p> : null}
    </div>
  );
}
