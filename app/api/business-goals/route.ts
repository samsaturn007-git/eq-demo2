import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJson, requireApiBusinessContext } from "@/lib/api-helpers";

const UpsertGoalSchema = z.object({
  target_value: z.number().positive(),
  period_start: z.string().optional(),
  period_end: z.string().optional()
});

function defaultPeriod() {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));
  return {
    period_start: start.toISOString().slice(0, 10),
    period_end: end.toISOString().slice(0, 10)
  };
}

export async function GET() {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const fallback = {
    id: "goal-demo",
    business_id: auth.context.businessId,
    goal_type: "monthly_revenue",
    target_value: 180000,
    ...defaultPeriod(),
    created_by: auth.context.userId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const { data, error } = await auth.context.supabase
    .from("business_goals")
    .select("id,business_id,goal_type,target_value,period_start,period_end,created_by,created_at,updated_at")
    .eq("business_id", auth.context.businessId)
    .eq("goal_type", "monthly_revenue")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ goal: fallback, source: "demo", warning: error.message });
  }

  return NextResponse.json({ goal: data ?? fallback, source: data ? "live" : "demo" });
}

export async function POST(request: Request) {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const parsed = await parseJson(request, UpsertGoalSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const period = defaultPeriod();
  const payload = {
    business_id: auth.context.businessId,
    goal_type: "monthly_revenue",
    target_value: parsed.data.target_value,
    period_start: parsed.data.period_start ?? period.period_start,
    period_end: parsed.data.period_end ?? period.period_end,
    created_by: auth.context.userId
  };

  const { data, error } = await auth.context.supabase
    .from("business_goals")
    .insert(payload)
    .select("id,business_id,goal_type,target_value,period_start,period_end,created_by,created_at,updated_at")
    .maybeSingle();

  if (error || !data) {
    const now = new Date().toISOString();
    return NextResponse.json(
      {
        goal: {
          id: crypto.randomUUID(),
          ...payload,
          created_at: now,
          updated_at: now
        },
        source: "demo",
        persisted: false,
        warning: error?.message ?? "Unable to persist goal"
      },
      { status: 201 }
    );
  }

  return NextResponse.json({ goal: data, source: "live", persisted: true }, { status: 201 });
}
