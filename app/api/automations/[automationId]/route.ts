import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireBusinessContext } from "@/lib/business-context";
import { jsonError, parseJson } from "@/lib/api-helpers";
import { getDemoAutomationById } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

const ParamsSchema = z.object({
  automationId: z.string().uuid()
});

const JsonRecord = z.record(z.unknown());

const UpdateAutomationSchema = z
  .object({
    status: z.enum(["active", "paused"]).optional(),
    trigger: JsonRecord.optional(),
    conditions: JsonRecord.optional(),
    actions: JsonRecord.optional(),
    name: z.string().trim().min(2).max(160).optional()
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: "At least one update field is required"
  });

type RouteParams = {
  params: {
    automationId: string;
  };
};

export async function GET(_: Request, { params }: RouteParams) {
  const paramsResult = ParamsSchema.safeParse(params);

  if (!paramsResult.success) {
    return jsonError("Invalid automationId", 400, paramsResult.error.flatten());
  }

  const supabase = await createServerClient();
  const context = await requireBusinessContext(supabase, await cookies());

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const demoAutomation = getDemoAutomationById(context.businessId, paramsResult.data.automationId);

  const { data: automation, error } = await supabase
    .from("automations")
    .select("id,business_id,name,trigger,conditions,actions,status,last_run_at,created_at,updated_at")
    .eq("id", paramsResult.data.automationId)
    .eq("business_id", context.businessId)
    .maybeSingle();

  if (error) {
    if (demoAutomation) {
      return NextResponse.json({
        automation: demoAutomation,
        source: "demo",
        warning: error.message
      });
    }

    return jsonError("Failed to load automation", 400, error.message);
  }

  if (!automation) {
    if (demoAutomation) {
      return NextResponse.json({
        automation: demoAutomation,
        source: "demo"
      });
    }

    return jsonError("Automation not found", 404);
  }

  return NextResponse.json({ automation, source: "live" });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const paramsResult = ParamsSchema.safeParse(params);

  if (!paramsResult.success) {
    return jsonError("Invalid automationId", 400, paramsResult.error.flatten());
  }

  const supabase = await createServerClient();
  const context = await requireBusinessContext(supabase, await cookies());

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const parsed = await parseJson(request, UpdateAutomationSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const demoAutomation = getDemoAutomationById(context.businessId, paramsResult.data.automationId);
  const updates: Record<string, unknown> = {};

  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.trigger !== undefined) updates.trigger = parsed.data.trigger;
  if (parsed.data.conditions !== undefined) updates.conditions = parsed.data.conditions;
  if (parsed.data.actions !== undefined) updates.actions = parsed.data.actions;
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;

  const { data: automation, error } = await supabase
    .from("automations")
    .update(updates)
    .eq("id", paramsResult.data.automationId)
    .eq("business_id", context.businessId)
    .select("id,business_id,name,trigger,conditions,actions,status,last_run_at,created_at,updated_at")
    .maybeSingle();

  if (error) {
    if (demoAutomation) {
      const fallback = {
        ...demoAutomation,
        ...updates,
        updated_at: new Date().toISOString()
      };
      return NextResponse.json({
        automation: fallback,
        persisted: false,
        source: "demo",
        warning: error.message
      });
    }

    return jsonError("Failed to update automation", 400, error.message);
  }

  if (!automation) {
    if (demoAutomation) {
      const fallback = {
        ...demoAutomation,
        ...updates,
        updated_at: new Date().toISOString()
      };
      return NextResponse.json({
        automation: fallback,
        persisted: false,
        source: "demo"
      });
    }

    return jsonError("Automation not found", 404);
  }

  return NextResponse.json({ automation, persisted: true, source: "live" });
}
