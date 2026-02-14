import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJson, requireApiBusinessContext } from "@/lib/api-helpers";

const StrategyStepSchema = z.object({
  title: z.string().min(1),
  rationale: z.string().min(1),
  actionLabel: z.string().optional(),
  actionType: z.string().optional()
});

const SavePlanSchema = z.object({
  prompt: z.string().min(4).max(600),
  confidence: z.number().min(0).max(1).optional(),
  plan: z.array(StrategyStepSchema).min(1)
});

export async function GET() {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const { data, error } = await auth.context.supabase
    .from("strategy_plans")
    .select("id,business_id,user_id,prompt,confidence,plan,created_at,updated_at")
    .eq("business_id", auth.context.businessId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ plans: [], source: "demo", warning: error.message });
  }

  return NextResponse.json({ plans: data ?? [], source: (data ?? []).length > 0 ? "live" : "demo" });
}

export async function POST(request: Request) {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const parsed = await parseJson(request, SavePlanSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const { data, error } = await auth.context.supabase
    .from("strategy_plans")
    .insert({
      business_id: auth.context.businessId,
      user_id: auth.context.userId,
      prompt: parsed.data.prompt,
      confidence: parsed.data.confidence ?? null,
      plan: parsed.data.plan
    })
    .select("id,business_id,user_id,prompt,confidence,plan,created_at,updated_at")
    .maybeSingle();

  if (error || !data) {
    const now = new Date().toISOString();
    return NextResponse.json(
      {
        plan: {
          id: crypto.randomUUID(),
          business_id: auth.context.businessId,
          user_id: auth.context.userId,
          prompt: parsed.data.prompt,
          confidence: parsed.data.confidence ?? null,
          plan: parsed.data.plan,
          created_at: now,
          updated_at: now
        },
        source: "demo",
        persisted: false,
        warning: error?.message ?? "Unable to persist strategy"
      },
      { status: 201 }
    );
  }

  return NextResponse.json({ plan: data, source: "live", persisted: true }, { status: 201 });
}
