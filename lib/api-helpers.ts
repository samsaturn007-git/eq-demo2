import { NextResponse } from "next/server";
import { z, type ZodTypeAny } from "zod";
import { resolveBusinessContext } from "@/lib/business-context";

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export async function parseJson<T extends ZodTypeAny>(request: Request, schema: T) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return {
      ok: false as const,
      error: jsonError("Invalid JSON body", 400)
    };
  }

  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: jsonError("Request validation failed", 400, parsed.error.flatten())
    };
  }

  return {
    ok: true as const,
    data: parsed.data
  };
}

export async function requireApiBusinessContext() {
  const context = await resolveBusinessContext();

  if (context.kind === "unauthenticated") {
    return {
      ok: false as const,
      error: jsonError("Authentication required", 401)
    };
  }

  if (context.kind === "needs_onboarding") {
    return {
      ok: false as const,
      error: jsonError("Complete onboarding first", 409)
    };
  }

  return {
    ok: true as const,
    context
  };
}

export const UUIDSchema = z.string().uuid();
