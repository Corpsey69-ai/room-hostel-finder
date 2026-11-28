import "server-only";
import { getServerClient } from "@/lib/db/supabase/server";
import { hasSupabaseCredentials } from "@/lib/config/env";
import { AppError } from "@/lib/utils/result";
import { cookies } from "next/headers";
import { LOCAL_SESSION_COOKIE, localProfile } from "./local-api";
import type { Profile } from "@/types/database";

export interface SessionContext {
  userId: string;
  profile: Profile;
}

/**
 * Resolves the current request's user + profile in one call.
 * Returns null for anonymous visitors; never throws for missing sessions.
 */
export async function getSession(): Promise<SessionContext | null> {
  if (!hasSupabaseCredentials()) {
    const token = (await cookies()).get(LOCAL_SESSION_COOKIE)?.value;
    const profile = token ? await localProfile(token) : null;
    return profile ? { userId: profile.id, profile } : null;
  }

  const supabase = await getServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) return null;

  if (profile.is_suspended) {
    throw new AppError(
      "Your account has been suspended. Contact support for assistance.",
      "FORBIDDEN",
    );
  }

  return { userId: user.id, profile };
}
