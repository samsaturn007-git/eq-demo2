import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { parseJson, jsonError } from "@/lib/api-helpers";
import { setBusinessIdCookie } from "@/lib/business-context";
import { createServerClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/env";

type DbErrorLike = {
  code?: string;
  message?: string;
  details?: string;
  hint?: string;
};

const optionalText = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .transform((value) => {
      const trimmed = value?.trim() ?? "";
      return trimmed.length > 0 ? trimmed : null;
    });

const CompleteOnboardingSchema = z.object({
  name: z.string().min(2).max(120),
  city: optionalText(120),
  category: optionalText(120),
  tone: optionalText(120),
  languages: z.array(z.string().trim().min(1).max(40)).max(12).default([])
});

function formatDbError(error: DbErrorLike | null | undefined) {
  if (!error) {
    return null;
  }

  return {
    code: error.code ?? null,
    message: error.message ?? null,
    details: error.details ?? null,
    hint: error.hint ?? null
  };
}

function isMissingSchemaError(error: DbErrorLike | null | undefined) {
  const message = error?.message ?? "";
  return message.includes("does not exist") || message.includes("relation");
}

function getBearerToken(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.toLowerCase().startsWith("bearer ")) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

async function postgrestWrite({
  url,
  anonKey,
  bearerToken,
  table,
  payload,
  onConflict,
  prefer
}: {
  url: string;
  anonKey: string;
  bearerToken: string;
  table: string;
  payload: Record<string, unknown>;
  onConflict?: string;
  prefer?: string;
}) {
  const endpoint = new URL(`/rest/v1/${table}`, url);

  if (onConflict) {
    endpoint.searchParams.set("on_conflict", onConflict);
  }

  const response = await fetch(endpoint.toString(), {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${bearerToken}`,
      "Content-Type": "application/json",
      Prefer: prefer ?? "return=minimal"
    },
    body: JSON.stringify(payload)
  });

  const bodyText = await response.text();
  const parsed = (() => {
    if (!bodyText) {
      return null;
    }

    try {
      return JSON.parse(bodyText) as unknown;
    } catch {
      return null;
    }
  })();

  if (!response.ok) {
    const parsedError = (parsed ?? {}) as DbErrorLike;
    return {
      code: parsedError.code,
      message: parsedError.message ?? bodyText ?? `PostgREST HTTP ${response.status}`,
      details: parsedError.details,
      hint: parsedError.hint
    } as DbErrorLike;
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const parsed = await parseJson(request, CompleteOnboardingSchema);

    if (!parsed.ok) {
      return parsed.error;
    }

    const bearerToken = getBearerToken(request);
    const { url, anonKey } = getSupabaseEnv();
    const supabase = await createServerClient();
    const userResult = bearerToken
      ? await createClient(url, anonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false
        }
      }).auth.getUser(bearerToken)
      : await supabase.auth.getUser();
    const user = userResult.data.user;

    if (!user) {
      return jsonError("Authentication required", 401, formatDbError(userResult.error));
    }

    const { name, city, category, tone, languages } = parsed.data;
    const businessId = crypto.randomUUID();

    const businessError = bearerToken
      ? await postgrestWrite({
        url,
        anonKey,
        bearerToken,
        table: "businesses",
        payload: {
          id: businessId,
          name,
          city,
          category,
          tone,
          languages
        }
      })
      : await supabase
        .from("businesses")
        .insert({
          id: businessId,
          name,
          city,
          category,
          tone,
          languages
        }).then(({ error }) => error);

    if (businessError) {
      if (isMissingSchemaError(businessError)) {
        return jsonError(
          "Database schema is missing. Run Supabase migrations (supabase db push).",
          500,
          formatDbError(businessError)
        );
      }

      return jsonError("Failed to create business", 400, {
        ...formatDbError(businessError),
        debug: {
          hasBearerToken: Boolean(bearerToken),
          userId: user.id,
          businessId
        }
      });
    }

    const membershipError = bearerToken
      ? await postgrestWrite({
        url,
        anonKey,
        bearerToken,
        table: "memberships",
        payload: {
          business_id: businessId,
          user_id: user.id,
          role: "owner"
        }
      })
      : await supabase.from("memberships").insert({
        business_id: businessId,
        user_id: user.id,
        role: "owner"
      }).then(({ error }) => error);

    if (membershipError) {
      if (isMissingSchemaError(membershipError)) {
        return jsonError(
          "Database schema is missing. Run Supabase migrations (supabase db push).",
          500,
          formatDbError(membershipError)
        );
      }

      return jsonError("Failed to create membership", 400, {
        ...formatDbError(membershipError),
        debug: {
          hasBearerToken: Boolean(bearerToken),
          userId: user.id,
          businessId
        }
      });
    }

    const profileError = bearerToken
      ? await postgrestWrite({
        url,
        anonKey,
        bearerToken,
        table: "profiles",
        payload: {
          user_id: user.id,
          default_business_id: businessId
        },
        onConflict: "user_id",
        prefer: "resolution=merge-duplicates,return=minimal"
      })
      : await supabase.from("profiles").upsert(
        {
          user_id: user.id,
          default_business_id: businessId
        },
        {
          onConflict: "user_id"
        }
      ).then(({ error }) => error);

    if (profileError) {
      if (isMissingSchemaError(profileError)) {
        return jsonError(
          "Database schema is missing. Run Supabase migrations (supabase db push).",
          500,
          formatDbError(profileError)
        );
      }

      return jsonError("Failed to update profile", 400, {
        ...formatDbError(profileError),
        debug: {
          hasBearerToken: Boolean(bearerToken),
          userId: user.id,
          businessId
        }
      });
    }

    const response = NextResponse.json({ businessId }, { status: 201 });
    return setBusinessIdCookie(response, businessId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown onboarding server error";
    return jsonError("Failed to complete onboarding", 500, { message });
  }
}
