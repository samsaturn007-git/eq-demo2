import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-helpers";
import { getDemoCreators } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonError("Authentication required", 401);
  }

  const demoCreators = getDemoCreators();

  const { data: creators, error } = await supabase
    .from("creators")
    .select("id,handle,platform,followers,engagement_rate,location,languages,fraud_risk_score,verified,metadata,created_at,updated_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({
      creators: demoCreators,
      source: "demo",
      warning: error.message
    });
  }

  const liveCreators = creators ?? [];
  return NextResponse.json({
    creators: liveCreators.length > 0 ? liveCreators : demoCreators,
    source: liveCreators.length > 0 ? "live" : "demo"
  });
}
