import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJson, requireApiBusinessContext } from "@/lib/api-helpers";

const ConversationReplySchema = z.object({
  threadId: z.string().min(1),
  userMessage: z.string().min(1).max(2000)
});

export async function POST(request: Request) {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const parsed = await parseJson(request, ConversationReplySchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const userMessage = parsed.data.userMessage.trim();
  const asksForRefund = /refund|chargeback|money back|cancel/i.test(userMessage);
  const highEmotion = /angry|furious|upset|disappointed|complaint|worst/i.test(userMessage);
  const legalRisk = /legal|lawyer|sue|court/i.test(userMessage);
  const handoffRecommended = asksForRefund || legalRisk || highEmotion;
  const confidence = handoffRecommended ? 0.66 : 0.79;

  const replyText = handoffRecommended
    ? "Thanks for flagging this. I’m escalating your case to a specialist right now and we’ll follow up with a direct resolution shortly."
    : "Thanks for your message. We’ve reviewed your request and can help right away. Could you confirm your order email so we can finalize the next step?";

  const output = {
    replyText,
    confidence,
    handoffRecommended
  };

  // Lightweight AI audit logging; failures should not block API response.
  await auth.context.supabase.from("ai_audit_logs").insert({
    business_id: auth.context.businessId,
    user_id: auth.context.userId,
    agent_type: "conversation_reply_stub",
    prompt_version: "v1",
    input: parsed.data,
    output,
    confidence
  });

  return NextResponse.json(output);
}
