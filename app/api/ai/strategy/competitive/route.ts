import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJson, requireApiBusinessContext } from "@/lib/api-helpers";

const CompetitiveSchema = z.object({
  competitor: z.string().min(2).max(120),
  url: z.string().url().optional()
});

export async function POST(request: Request) {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const parsed = await parseJson(request, CompetitiveSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const seed = parsed.data.competitor.length;
  const overlap = Math.min(82, 35 + (seed % 33));
  const competitorVolume = 120 + seed * 3;
  const yourVolume = Math.max(44, 95 - (seed % 22));

  const differentiationAngles = [
    "Lean into craftsmanship and quality proof content instead of trend-first messaging.",
    "Increase creator-led product education to improve conversion on high-consideration SKUs.",
    "Build a distinct recurring content series around customer transformations.",
    "Use margin-protected bundles with creator-specific landing pages."
  ];

  const payload = {
    competitor: parsed.data.competitor,
    url: parsed.data.url ?? null,
    creatorOverlapPercent: overlap,
    contentVolume: {
      competitor: competitorVolume,
      yourBrand: yourVolume
    },
    differentiationAngles
  };

  await auth.context.supabase.from("ai_audit_logs").insert({
    business_id: auth.context.businessId,
    user_id: auth.context.userId,
    agent_type: "strategy_competitive_stub",
    prompt_version: "v1",
    input: parsed.data,
    output: payload,
    confidence: 0.72
  });

  return NextResponse.json(payload);
}
