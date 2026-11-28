import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasSupabaseCredentials } from "@/lib/config/env";
import { LOCAL_SESSION_COOKIE, localProfile } from "@/lib/auth/local-api";
import type { UserRole } from "@/types/database";

/**
 * PROXY (formerly middleware) — Layer 1 of authorization.
 *
 * Two jobs:
 *  1. Refresh the Supabase session cookie so Server Components always see a
 *     valid JWT (RLS therefore knows who is calling).
 *  2. Optimistic redirects for protected route groups.
 *
 * IMPORTANT: this is NOT the security boundary. It cannot be trusted — every
 * Server Action and protected Route Handler re-checks with lib/auth/guards,
 * and Row Level Security refuses unauthorized SQL regardless.
 */
export async function proxy(request: NextRequest) {
  if (!hasSupabaseCredentials()) {
    const path = request.nextUrl.pathname;
    const token = request.cookies.get(LOCAL_SESSION_COOKIE)?.value;
    if (roleForPath(path) && !token) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", path + request.nextUrl.search);
      return NextResponse.redirect(url);
    }
    if (token && request.method === "GET" && (path === "/login" || path === "/register")) {
      const profile = await localProfile(token);
      if (profile) return NextResponse.redirect(new URL(homeForRole(profile.role), request.url));
    }
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Refreshes the auth token when expired; never throws for anon visitors.
  await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  const routeRole = roleForPath(path);

  if (routeRole) {
    const { data } = await supabase.auth.getUser();
    const user = data.user;

    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = `?next=${encodeURIComponent(path)}`;
      return NextResponse.redirect(url);
    }

    // Suspended and role mismatches are caught authoritatively in guards;
    // here we only short-circuit the obvious cases.
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_suspended")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || profile.is_suspended || !routeRole.includes(profile.role)) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  // Keep signed-in users off the auth pages.
  if (path === "/login" || path === "/register") {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      const url = request.nextUrl.clone();
      url.pathname = homeForRole(profile?.role);
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

function roleForPath(path: string): UserRole[] | null {
  if (path === "/admin" || path.startsWith("/admin/")) return ["admin"];
  if (path === "/owner" || path.startsWith("/owner/")) return ["owner", "admin"];
  if (path === "/dashboard" || path.startsWith("/dashboard/"))
    return ["seeker", "owner", "admin"];
  return null;
}

function homeForRole(role?: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "owner":
      return "/owner";
    default:
      return "/dashboard";
  }
}

export const config = {
  matcher: [
    /*
     * Run on everything except static assets and image files.
     * `/api/*` is intentionally included so session refresh works there too.
     */
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|woff2?)$).*)",
  ],
};
