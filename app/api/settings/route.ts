import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJson, requireApiBusinessContext } from "@/lib/api-helpers";
import type { WorkspaceSettings } from "@/lib/types";

const DEFAULT_SETTINGS: WorkspaceSettings = {
  aiInboxAssist: true,
  payoutDoubleApproval: false,
  strategyAi: true,
  automationSuggestions: true,
  emailNotifications: true,
  slackNotifications: false,
  digestEmails: true
};

const UpdateSettingsSchema = z
  .object({
    aiInboxAssist: z.boolean().optional(),
    payoutDoubleApproval: z.boolean().optional(),
    strategyAi: z.boolean().optional(),
    automationSuggestions: z.boolean().optional(),
    emailNotifications: z.boolean().optional(),
    slackNotifications: z.boolean().optional(),
    digestEmails: z.boolean().optional()
  })
  .refine((payload) => Object.keys(payload).length > 0, {
    message: "At least one setting must be provided"
  });

export async function GET() {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const { data, error } = await auth.context.supabase
    .from("workspace_settings")
    .select("settings")
    .eq("business_id", auth.context.businessId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({
      settings: DEFAULT_SETTINGS,
      source: "demo",
      warning: error.message
    });
  }

  return NextResponse.json({
    settings: {
      ...DEFAULT_SETTINGS,
      ...(data?.settings ?? {})
    },
    source: data ? "live" : "demo"
  });
}

export async function PATCH(request: Request) {
  const auth = await requireApiBusinessContext();

  if (!auth.ok) {
    return auth.error;
  }

  const parsed = await parseJson(request, UpdateSettingsSchema);

  if (!parsed.ok) {
    return parsed.error;
  }

  const { data: existing } = await auth.context.supabase
    .from("workspace_settings")
    .select("settings")
    .eq("business_id", auth.context.businessId)
    .maybeSingle();

  const merged = {
    ...DEFAULT_SETTINGS,
    ...(existing?.settings ?? {}),
    ...parsed.data
  };

  const { data, error } = await auth.context.supabase
    .from("workspace_settings")
    .upsert({
      business_id: auth.context.businessId,
      settings: merged
    }, { onConflict: "business_id" })
    .select("settings")
    .maybeSingle();

  if (error) {
    return NextResponse.json({
      settings: merged,
      source: "demo",
      persisted: false,
      warning: error.message
    });
  }

  return NextResponse.json({
    settings: {
      ...DEFAULT_SETTINGS,
      ...(data?.settings ?? merged)
    },
    source: "live",
    persisted: true
  });
}
