"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";

type ApprovePayoutButtonProps = {
  payoutId: string;
  status: string;
};

export function ApprovePayoutButton({ payoutId, status }: ApprovePayoutButtonProps) {
  const router = useRouter();
  const [localStatus, setLocalStatus] = useState(status);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onApprove() {
    setLoading(true);
    setError(null);

    const response = await fetch("/api/payouts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ payoutId })
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          payout?: { status?: string };
          persisted?: boolean;
          error?: string;
        }
      | null;

    if (!response.ok) {
      setError(payload?.error ?? "Unable to approve payout.");
      setLoading(false);
      return;
    }

    setLocalStatus(payload?.payout?.status ?? "approved");

    setLoading(false);

    if (payload?.persisted) {
      router.refresh();
    }
  }

  if (localStatus !== "pending") {
    return (
      <div className="space-y-1">
        <Badge variant={localStatus === "approved" || localStatus === "paid" ? "success" : "neutral"}>
          {localStatus}
        </Badge>
        {error ? <p className="text-xs text-rose-600">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <Button type="button" variant="secondary" className="px-3 py-1 text-xs" onClick={onApprove} disabled={loading}>
        {loading ? "Approving..." : "Approve"}
      </Button>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
