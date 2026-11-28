/**
 * Environment access with fail-fast, human-readable errors.
 *
 * Secrets live here and nowhere else. Client bundles may only ever touch
 * NEXT_PUBLIC_* values — `server-only` importers guard the rest.
 */

export const env = {
  get supabaseUrl() {
    return required("NEXT_PUBLIC_SUPABASE_URL");
  },
  get supabaseAnonKey() {
    return required("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  },
  get supabaseServiceRoleKey() {
    return required("SUPABASE_SERVICE_ROLE_KEY");
  },
  get appUrl() {
    return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  },
  get resendApiKey() {
    return required("RESEND_API_KEY");
  },
};

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable "${name}". Create a .env.local file in the project root — see .env.example for the full template and docs/SETUP.md for instructions.`,
    );
  }
  return value;
}

/** True once a Supabase project has been linked (see .env.example). */
export function hasSupabaseCredentials(): boolean {
  if (process.env.RHF_AUTH_PROVIDER === "local") return false;
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
