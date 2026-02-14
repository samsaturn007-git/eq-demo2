import { NextResponse, type NextRequest } from "next/server";
import { createMiddlewareClient } from "@/lib/supabase/middleware";
import { getBusinessIdFromCookie, requireBusinessContext, setBusinessIdCookie } from "@/lib/business-context";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const { supabase, getResponse } = createMiddlewareClient(request);
  const context = await requireBusinessContext(supabase, request.cookies);

  if (context.kind === "unauthenticated" && (pathname.startsWith("/app") || pathname === "/onboarding")) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/onboarding") {
      loginUrl.searchParams.set("next", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (context.kind !== "unauthenticated" && (pathname === "/login" || pathname === "/signup")) {
    if (context.kind === "needs_onboarding") {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }

    return setBusinessIdCookie(NextResponse.redirect(new URL("/app/home", request.url)), context.businessId);
  }

  if (pathname === "/onboarding") {
    if (context.kind === "ok") {
      return setBusinessIdCookie(NextResponse.redirect(new URL("/app/home", request.url)), context.businessId);
    }

    return getResponse();
  }

  if (pathname.startsWith("/app")) {
    if (context.kind === "needs_onboarding") {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }

    if (context.kind === "ok") {
      const response = getResponse();
      const currentBusinessId = getBusinessIdFromCookie(request.cookies);

      if (currentBusinessId !== context.businessId) {
        return setBusinessIdCookie(response, context.businessId);
      }

      return response;
    }
  }

  return getResponse();
}

export const config = {
  matcher: ["/app/:path*", "/login", "/signup", "/onboarding"]
};
