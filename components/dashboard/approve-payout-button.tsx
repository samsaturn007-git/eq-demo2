"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type ApprovePayoutButtonProps = {
  payoutId: string;
  status: string;
};

export function ApprovePayoutButton({ payoutId, status }: ApprovePayoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleApprove() {
    setLoading(true);

    await fetch("/api/payouts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ payoutId, action: "approve" })
    });

    router.refresh();
  }

  if (status !== "pending") {
    return <span className="text-xs text-slate-500">No action</span>;
  }

  return (
    <Button type="button" variant="secondary" className="px-3 py-1 text-xs" onClick={handleApprove} disabled={loading}>
      {loading ? "Approving..." : "Approve"}
    </Button>
  );
}
