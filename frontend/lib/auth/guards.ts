import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession, type SessionContext } from "@/lib/auth/session";
import { getServerClient } from "@/lib/db/supabase/server";
import { homePathForRole } from "@/lib/config/navigation";
import { AppError, MESSAGES } from "@/lib/utils/result";
import type { UserRole } from "@/types/database";

/**
 * GUARD LAYER — every Server Action and protected Route Handler starts here.
 *
 * Layer 1: proxy.ts        → optimistic redirects only (never grants access)
 * Layer 2: these guards     → authoritative per-request check
 * Layer 3: Row Level Security → refuses unauthorized SQL even if 1 and 2 fail
 *
 * Client-supplied roles/owner ids are never trusted: identity comes from the
 * signed session, authorization from the database.
 */

/** Returns the signed-in user context or throws UNAUTHENTICATED. */
export async function requireUser(): Promise<SessionContext> {
  const session = await getSession();
  if (!session) throw new AppError(MESSAGES.unauthenticated, "UNAUTHENTICATED");
  return session;
}

/** Returns the context only when the account holds one of `roles`. */
export async function requireRole(
  ...roles: UserRole[]
): Promise<SessionContext> {
  const session = await requireUser();
  if (!roles.includes(session.profile.role)) {
    throw new AppError(MESSAGES.forbidden, "FORBIDDEN");
  }
  return session;
}

/** Convenience: admin-only context. */
export const requireAdmin = () => requireRole("admin");

/**
 * Verifies the current user owns `propertyId`.
 * Relies on RLS: a row the user may not read appears as "not found".
 */
export async function requirePropertyOwner(
  propertyId: string,
): Promise<SessionContext> {
  const session = await requireUser();
  const supabase = await getServerClient();

  const { data } = await supabase
    .from("properties")
    .select("id, owner_id")
    .eq("id", propertyId)
    .maybeSingle();

  if (!data) throw new AppError(MESSAGES.notFound, "NOT_FOUND");
  if (data.owner_id !== session.userId && session.profile.role !== "admin") {
    throw new AppError(MESSAGES.forbidden, "FORBIDDEN");
  }

  return session;
}

/* ------------------------------------------------------------------
   Layout-level guards: redirect instead of throwing, for page flows.
   ------------------------------------------------------------------ */

export async function requireUserPage(
  fallback = "/login",
): Promise<SessionContext> {
  const session = await getSession();
  if (!session) {
    const next = await requestedPath();
    const query = next ? `?next=${encodeURIComponent(next)}` : "";
    redirect(`${fallback}${query}`);
  }
  return session;
}

export async function requireRolePage(
  roles: UserRole[],
  fallback = "/login",
): Promise<SessionContext> {
  const session = await requireUserPage(fallback);
  if (!roles.includes(session.profile.role)) {
    // Wrong dashboard → send them to their own home instead of dead-ending.
    redirect(homePathForRole(session.profile.role));
  }
  return session;
}

export async function redirectIfAuthenticated(homeByRole: Record<string, string>) {
  const session = await getSession();
  if (session) redirect(homeByRole[session.profile.role] ?? "/");
}

/**
 * Best-effort "where the user was heading" for post-login return.
 * Taken from the Referer header when it is same-origin; otherwise empty.
 */
async function requestedPath(): Promise<string> {
  try {
    const header = await headers();
    const referer = header.get("referer");
    if (!referer) return "";

    const base = new URL(
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    );
    const url = new URL(referer);
    if (url.origin !== base.origin) return "";
    return `${url.pathname}${url.search}`;
  } catch {
    return "";
  }
}
