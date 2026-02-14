import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

type CookieStoreLike = {
  get: (name: string) => { value: string } | undefined;
};

type SupabaseLike = Awaited<ReturnType<typeof createServerClient>>;

type OkContext = {
  kind: "ok";
  supabase: SupabaseLike;
  userId: string;
  businessId: string;
};

type MissingAuthContext = {
  kind: "unauthenticated";
};

type NeedsOnboardingContext = {
  kind: "needs_onboarding";
  supabase: SupabaseLike;
  userId: string;
};

export type BusinessContext = OkContext | MissingAuthContext | NeedsOnboardingContext;

type RequiredBusinessContext =
  | { kind: "ok"; userId: string; businessId: string }
  | { kind: "needs_onboarding"; userId: string }
  | { kind: "unauthenticated" };

export function getBusinessIdFromCookie(cookieStore: CookieStoreLike): string | null {
  return cookieStore.get("eq_business_id")?.value ?? null;
}

export function setBusinessIdCookie(response: NextResponse, businessId: string): NextResponse {
  response.cookies.set("eq_business_id", businessId, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365
  });

  return response;
}

export async function getDefaultBusinessIdForUser(supabase: SupabaseLike, userId: string): Promise<string | null> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("default_business_id")
    .eq("user_id", userId)
    .maybeSingle();

  return profile?.default_business_id ?? null;
}

async function userHasMembership(supabase: SupabaseLike, userId: string, businessId: string): Promise<boolean> {
  const { data: membership } = await supabase
    .from("memberships")
    .select("business_id")
    .eq("user_id", userId)
    .eq("business_id", businessId)
    .maybeSingle();

  return Boolean(membership?.business_id);
}

export async function requireBusinessContext(
  supabase: SupabaseLike,
  cookieStore: CookieStoreLike
): Promise<RequiredBusinessContext> {
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return { kind: "unauthenticated" };
  }

  const cookieBusinessId = getBusinessIdFromCookie(cookieStore);

  if (cookieBusinessId && (await userHasMembership(supabase, user.id, cookieBusinessId))) {
    return {
      kind: "ok",
      userId: user.id,
      businessId: cookieBusinessId
    };
  }

  const defaultBusinessId = await getDefaultBusinessIdForUser(supabase, user.id);

  if (defaultBusinessId && (await userHasMembership(supabase, user.id, defaultBusinessId))) {
    return {
      kind: "ok",
      userId: user.id,
      businessId: defaultBusinessId
    };
  }

  return {
    kind: "needs_onboarding",
    userId: user.id
  };
}

export async function resolveBusinessContext(): Promise<BusinessContext> {
  const supabase = await createServerClient();
  const cookieStore = await cookies();
  const context = await requireBusinessContext(supabase, cookieStore);

  if (context.kind === "unauthenticated") {
    return { kind: "unauthenticated" };
  }

  if (context.kind === "needs_onboarding") {
    return {
      kind: "needs_onboarding",
      supabase,
      userId: context.userId
    };
  }

  return {
    kind: "ok",
    supabase,
    userId: context.userId,
    businessId: context.businessId
  };
}
