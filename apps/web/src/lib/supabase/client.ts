import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@kitchen/shared";
import { getSupabasePublicEnv } from "@/lib/env";

export function createClient() {
  const { url, anonKey } = getSupabasePublicEnv();
  return createBrowserClient<Database>(url, anonKey);
}
