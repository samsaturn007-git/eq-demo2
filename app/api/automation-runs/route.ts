import { NextResponse } from "next/server";
import { requireApiBusinessContext } from "@/lib/api-helpers";
import { getDemoAutomations } from "@/lib/demo-data";

export async function GET(request: Request) {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const url = new URL(request.url);
  const automationId = url.searchParams.get("automationId");

  const demoRuns = getDemoAutomations(auth.context.businessId)
    .slice(0, 8)
    .map((automation, index) => ({
      id: `run-${index + 1}`,
      business_id: auth.context.businessId,
      automation_id: automation.id,
      trigger_event: `event_${index + 1}`,
      conditions_met: index % 4 !== 0,
      action_taken: typeof automation.actions?.type === "string" ? automation.actions.type : "notify",
      status: index % 5 === 0 ? "failed" : index % 3 === 0 ? "skipped" : "success",
      response_time_ms: 120 + index * 45,
      executed_at: automation.last_run_at ?? new Date().toISOString(),
      created_at: automation.updated_at,
      updated_at: automation.updated_at
    }))
    .filter((run) => !automationId || run.automation_id === automationId);

  let query = auth.context.supabase
    .from("automation_runs")
    .select("id,business_id,automation_id,trigger_event,conditions_met,action_taken,status,response_time_ms,executed_at,created_at,updated_at")
    .eq("business_id", auth.context.businessId)
    .order("executed_at", { ascending: false })
    .limit(50);

  if (automationId) {
    query = query.eq("automation_id", automationId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ runs: demoRuns, source: "demo", warning: error.message });
  }

  const rows = data ?? [];

  return NextResponse.json({
    runs: rows.length > 0 ? rows : demoRuns,
    source: rows.length > 0 ? "live" : "demo"
  });
}
