"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { LOCAL_SESSION_COOKIE, localAuth, type LocalLogin } from "@/lib/auth/local-api";
import { getServerClient } from "@/lib/db/supabase/server";
import { hasSupabaseCredentials } from "@/lib/config/env";
import { homePathForRole } from "@/lib/config/navigation";
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updatePasswordSchema,
  toFieldErrors,
} from "@/validations/auth";

export type AuthFormState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  localRecovery?: boolean;
};

async function enterLocalAccount(endpoint: "login" | "register", data: object, next = ""): Promise<AuthFormState> {
  const result = await localAuth<LocalLogin>(endpoint, data);
  if (!result.ok) return { ok: false, error: result.error };
  (await cookies()).set(LOCAL_SESSION_COOKIE, result.token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: result.maxAge,
    secure: process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://") ?? false,
  });
  redirect(next || homePathForRole(result.profile.role));
}

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  // Only allow same-origin relative paths — prevents open-redirect attacks.
  if (!next.startsWith("/") || next.startsWith("//") || /[\\\x00-\x1f]/.test(next)) return "";
  return next;
}

/* ------------------------------------------------------------------ Login */

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, fieldErrors: toFieldErrors(parsed.error) };
  }

  const next = safeNext(formData.get("next"));
  if (!hasSupabaseCredentials()) return enterLocalAccount("login", parsed.data, next);

  const supabase = await getServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      ok: false,
      error:
        error.code === "invalid_credentials"
          ? "Incorrect email or password."
          : error.message,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_suspended")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profile?.is_suspended) {
    await supabase.auth.signOut();
    return { ok: false, error: "This account has been suspended." };
  }

  redirect(next || homePathForRole(profile?.role));
}

/* --------------------------------------------------------------- Register */

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, fieldErrors: toFieldErrors(parsed.error) };
  }

  if (!hasSupabaseCredentials()) {
    const { fullName, role, phone, email, password, acceptTerms } = parsed.data;
    return enterLocalAccount("register", { fullName, role, phone, email, password, acceptTerms });
  }

  const supabase = await getServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        role: parsed.data.role,
        phone: parsed.data.phone ?? null,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/login`,
    },
  });

  if (error) {
    if (error.code === "user_already_exists") {
      return {
        ok: false,
        fieldErrors: { email: "An account with this email already exists." },
      };
    }
    return { ok: false, error: error.message };
  }

  // Email confirmation enabled → no session yet; explain instead of failing.
  if (!data.session) {
    redirect("/register/verify?email=" + encodeURIComponent(parsed.data.email));
  }

  if (!data.user) {
    return { ok: false, error: "Account created but the session could not start. Please sign in." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  redirect(homePathForRole(profile?.role ?? parsed.data.role));
}

/* ------------------------------------------------------------- Reset flow */

export async function requestPasswordResetAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, fieldErrors: toFieldErrors(parsed.error) };
  }

  if (!hasSupabaseCredentials()) {
    const result = await localAuth("forgot-password", parsed.data);
    return result.ok ? { ok: true, localRecovery: true } : { ok: false, error: result.error };
  }

  const supabase = await getServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/reset-password`,
    },
  );

  if (error) return { ok: false, error: error.message };

  return { ok: true };
}

export async function updatePasswordAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = updatePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error) };
  const { password } = parsed.data;
  if (!hasSupabaseCredentials()) {
    const result = await localAuth("reset-password", { code: formData.get("code"), password });
    if (!result.ok) return { ok: false, error: result.error };
    (await cookies()).delete(LOCAL_SESSION_COOKIE);
    return { ok: true };
  }

  const supabase = await getServerClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: error.message };

  return { ok: true };
}

/* ------------------------------------------------------------------- Sign out */

export async function signOutAction(): Promise<void> {
  if (!hasSupabaseCredentials()) {
    const store = await cookies();
    const token = store.get(LOCAL_SESSION_COOKIE)?.value;
    if (token) {
      const result = await localAuth("logout", {}, token);
      if (!result.ok) throw new Error(result.error);
    }
    store.delete(LOCAL_SESSION_COOKIE);
    redirect("/");
  }
  const supabase = await getServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
