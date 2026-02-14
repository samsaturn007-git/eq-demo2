import { createServerClient } from "@/lib/supabase/server";

type SupabaseClient = Awaited<ReturnType<typeof createServerClient>>;

export async function getSafeCount(
  supabase: SupabaseClient,
  table: string,
  businessId: string
): Promise<number | null> {
  try {
    const query = supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("business_id", businessId);

    const { count, error } = await query;

    if (error) {
      return null;
    }

    return count ?? 0;
  } catch {
    return null;
  }
}
