import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/config/env";
import type { Database } from "@/types/database";

let client: SupabaseClient<Database> | undefined;

/**
 * Browser-side Supabase client (anon key only — RLS is the security layer).
 * Cached on `globalThis` so HMR and repeated imports never create extra clients.
 */
export function getBrowserClient(): SupabaseClient<Database> {
  if (client) return client;

  client = createBrowserClient<Database>(
    env.supabaseUrl,
    env.supabaseAnonKey,
  );

  return client;
}
