import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireBusinessContext } from "@/lib/business-context";
import { jsonError } from "@/lib/api-helpers";
import { getDemoThreads } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerClient();
  const cookieStore = await cookies();
  const context = await requireBusinessContext(supabase, cookieStore);

  if (context.kind === "unauthenticated") {
    return jsonError("Authentication required", 401);
  }

  if (context.kind === "needs_onboarding") {
    return jsonError("Business context required", 409);
  }

  const businessId = context.businessId;

  if (!businessId) {
    return jsonError("Business context required", 409);
  }

  const demoThreads = getDemoThreads(businessId);

  const { data: threads, error } = await supabase
    .from("conversation_threads")
    .select("id,business_id,channel,customer_id,status,last_message_at,created_at,updated_at")
    .eq("business_id", businessId)
    .order("last_message_at", { ascending: false, nullsFirst: false });

  if (error) {
    return NextResponse.json({
      threads: demoThreads,
      source: "demo",
      warning: error.message
    });
  }

  const liveThreads = threads ?? [];

  return NextResponse.json({
    threads: liveThreads.length > 0 ? liveThreads : demoThreads,
    source: liveThreads.length > 0 ? "live" : "demo"
  });
}
