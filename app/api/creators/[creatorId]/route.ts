import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError } from "@/lib/api-helpers";
import { getDemoCreatorById } from "@/lib/demo-data";
import { createServerClient } from "@/lib/supabase/server";

const ParamsSchema = z.object({
  creatorId: z.string().uuid()
});

type RouteParams = {
  params: {
    creatorId: string;
  };
};

export async function GET(_: Request, { params }: RouteParams) {
  const paramsResult = ParamsSchema.safeParse(params);

  if (!paramsResult.success) {
    return jsonError("Invalid creatorId", 400, paramsResult.error.flatten());
  }

  const demoCreator = getDemoCreatorById(paramsResult.data.creatorId);

  const supabase = await createServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return jsonError("Authentication required", 401);
  }

  const { data: creator, error } = await supabase
    .from("creators")
    .select("id,handle,platform,followers,engagement_rate,location,languages,fraud_risk_score,verified,metadata,created_at,updated_at")
    .eq("id", paramsResult.data.creatorId)
    .maybeSingle();

  if (error) {
    if (demoCreator) {
      return NextResponse.json({
        creator: demoCreator,
        source: "demo",
        warning: error.message
      });
    }

    return jsonError("Failed to load creator", 400, error.message);
  }

  if (!creator) {
    if (demoCreator) {
      return NextResponse.json({ creator: demoCreator, source: "demo" });
    }

    return jsonError("Creator not found", 404);
  }

  return NextResponse.json({ creator, source: "live" });
}
