import { NextResponse } from "next/server";
import { requireApiBusinessContext } from "@/lib/api-helpers";

const DEFAULT_RESPONSES = [
  {
    id: "resp-1",
    title: "Shipping Delay",
    body: "Thanks for checking in. Your order is in transit and we are tracking an updated ETA. We will share the tracking update within 12 hours.",
    category: "logistics"
  },
  {
    id: "resp-2",
    title: "Refund Escalation",
    body: "Thanks for flagging this. I am escalating your request to our specialist queue and you will receive a direct resolution shortly.",
    category: "refund"
  },
  {
    id: "resp-3",
    title: "Product Recommendation",
    body: "Happy to help. Share your size and style preference and we will send personalized picks from the current collection.",
    category: "support"
  }
];

export async function GET() {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const { data, error } = await auth.context.supabase
    .from("canned_responses")
    .select("id,business_id,title,body,category,created_by,created_at,updated_at")
    .eq("business_id", auth.context.businessId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ responses: DEFAULT_RESPONSES, source: "demo", warning: error.message });
  }

  const rows = data ?? [];

  return NextResponse.json({
    responses: rows.length > 0 ? rows : DEFAULT_RESPONSES,
    source: rows.length > 0 ? "live" : "demo"
  });
}
