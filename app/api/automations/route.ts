import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireBusinessContext } from "@/lib/business-context";
import { jsonError, parseJson } from "@/lib/api-helpers";
import { getDemoAutomations } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

const JsonRecord = z.record(z.unknown());

const CreateAutomationSchema = z.object({
  name: z.string().trim().min(2).max(160),
  trigger: JsonRecord.default({}),
  conditions: JsonRecord.default({}),
  actions: JsonRecord.default({})
});

export async function GET() {
  const supabase = await createServerClient();
  const context = await requireBusinessContext(supabase, await cookies());

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const demoAutomations = getDemoAutomations(context.businessId);

  const { data: automations, error } = await supabase
    .from("automations")
    .select("id,business_id,name,trigger,conditions,actions,status,last_run_at,created_at,updated_at")
    .eq("business_id", context.businessId)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({
      automations: demoAutomations,
      source: "demo",
      warning: error.message
    });
  }

  const liveAutomations = automations ?? [];

  return NextResponse.json({
    automations: liveAutomations.length > 0 ? liveAutomations : demoAutomations,
    source: liveAutomations.length > 0 ? "live" : "demo"
  });
}

export async function POST(request: Request) {
  const supabase = await createServerClient();
  const context = await requireBusinessContext(supabase, await cookies());

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const parsed = await parseJson(request, CreateAutomationSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const { data: automation, error } = await supabase
    .from("automations")
    .insert({
      business_id: context.businessId,
      name: parsed.data.name,
      trigger: parsed.data.trigger,
      conditions: parsed.data.conditions,
      actions: parsed.data.actions
    })
    .select("id,business_id,name,trigger,conditions,actions,status,last_run_at,created_at,updated_at")
    .single();

  if (error || !automation) {
    const now = new Date().toISOString();
    return NextResponse.json(
      {
        automation: {
          id: crypto.randomUUID(),
          business_id: context.businessId,
          name: parsed.data.name,
          trigger: parsed.data.trigger,
          conditions: parsed.data.conditions,
          actions: parsed.data.actions,
          status: "paused" as const,
          last_run_at: null,
          created_at: now,
          updated_at: now
        },
        persisted: false,
        source: "demo",
        warning: error?.message ?? "Database insert failed."
      },
      { status: 201 }
    );
  }

  return NextResponse.json({ automation, persisted: true, source: "live" }, { status: 201 });
}
