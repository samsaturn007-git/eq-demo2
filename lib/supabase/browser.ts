import { createBrowserClient as createSupabaseBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/env";

export function createBrowserClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createSupabaseBrowserClient(url, anonKey);
}

// Backward-compatible alias for existing imports in the repo.
export const createBrowserSupabaseClient = createBrowserClient;
