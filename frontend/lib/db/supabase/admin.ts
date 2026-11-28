import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/config/env";
import type { Database } from "@/types/database";

let admin: ReturnType<typeof createClient<Database>> | undefined;

/**
 * Service-role client — BYPASSES Row Level Security.
 *
 * Allowed uses (server code only):
 *  - admin operations that act across other users' rows
 *  - background jobs / seeds / cleanup
 * Never call this with data the client controls without an explicit
 * authorization check first.
 */
export function getAdminClient() {
  if (admin) return admin;

  admin = createClient<Database>(
    env.supabaseUrl,
    env.supabaseServiceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );

  return admin;
}
