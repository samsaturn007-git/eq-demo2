import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJson, requireApiBusinessContext } from "@/lib/api-helpers";

const StrategyPlanSchema = z.object({
  prompt: z.string().min(4).max(500)
});

export async function POST(request: Request) {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const parsed = await parseJson(request, StrategyPlanSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const prompt = parsed.data.prompt.trim();
  const lowerPrompt = prompt.toLowerCase();
  const mentionsRetention = /retention|repeat|lifecycle/.test(lowerPrompt);
  const mentionsMargin = /margin|profit|cost|cac/.test(lowerPrompt);
  const mentionsScale = /scale|grow|increase|expand/.test(lowerPrompt);
  const confidence = mentionsMargin || mentionsRetention ? 0.74 : 0.68;

  const plan = [
    {
      title: mentionsScale ? "Scale Best-Performing Campaign Pair" : "Stabilize Core Campaign Performance",
      rationale: `Primary goal interpreted from prompt: "${prompt}". Prioritize one campaign-owner pod and one support pod for the first sprint.`,
      actionLabel: "Review Campaign Portfolio",
      actionType: "navigate_campaigns"
    },
    {
      title: mentionsMargin ? "Protect Margin With Payout Guardrails" : "Improve Creator Conversion Quality",
      rationale: mentionsMargin
        ? "Set automated checks for low-margin orders and high-risk payout requests before budget expansion."
        : "Split creators into high-engagement and high-conversion cohorts and run parallel creative tests.",
      actionLabel: "Open Payout Operations",
      actionType: "navigate_payouts"
    },
    {
      title: mentionsRetention ? "Launch Retention Workflow" : "Run 14-Day Optimization Loop",
      rationale: mentionsRetention
        ? "Use creator reminder content and post-purchase inbox follow-up to improve repeat purchases."
        : "Lock weekly review cadence for ROAS, margin, and reply SLA metrics.",
      actionLabel: "Configure Automations",
      actionType: "create_automation"
    },
    {
      title: "Assign Owners and Checkpoints",
      rationale: "Attach one owner, one KPI, and one review date to each action before execution.",
      actionLabel: "Open Settings",
      actionType: "navigate_settings"
    }
  ];

  const output = { plan, confidence };

  // Lightweight AI audit logging; failures should not block API response.
  await auth.context.supabase.from("ai_audit_logs").insert({
    business_id: auth.context.businessId,
    user_id: auth.context.userId,
    agent_type: "strategy_plan_stub",
    prompt_version: "v1",
    input: parsed.data,
    output,
    confidence
  });

  return NextResponse.json(output);
}
