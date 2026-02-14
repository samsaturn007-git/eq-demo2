import { redirect } from "next/navigation";
import { resolveBusinessContext, type BusinessContext } from "@/lib/business-context";

type PageBusinessContext = Extract<BusinessContext, { kind: "ok" }>;

export async function requireBusinessContextForPage(): Promise<PageBusinessContext> {
  const context = await resolveBusinessContext();

  if (context.kind === "ok") {
    return context;
  }

  if (context.kind === "unauthenticated") {
    redirect("/login");
  }

  redirect("/onboarding");
  throw new Error("Unreachable");
}
