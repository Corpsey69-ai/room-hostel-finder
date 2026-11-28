import "server-only";
import type { Profile } from "@/types/database";

export const LOCAL_SESSION_COOKIE = "rhf_local_session";
export type LocalLogin = { token: string; maxAge: number; profile: Profile };
type ApiReply<T> = ({ ok: true; message: string } & T) | { ok: false; error: string; status: number };

export async function localApi<T = object>(
  endpoint: string,
  body?: object,
  token?: string,
): Promise<ApiReply<T>> {
  const origin = process.env.LOCAL_API_URL || "http://127.0.0.1:4000";
  try {
    const response = await fetch(new URL("/api/" + endpoint, origin), {
      method: body ? "POST" : "GET",
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: "Bearer " + token }),
      },
      body: body && JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json();
    if (response.ok && result.ok) return result;
    return { ok: false, status: response.status, error: result.error || "The local API could not process this request." };
  } catch {
    return { ok: false, status: 503, error: "Local backend unavailable. Start node start-local.js from the project folder." };
  }
}

export function localAuth<T = object>(endpoint: string, body?: object, token?: string) {
  return localApi<T>("auth/" + endpoint, body, token);
}

export async function localProfile(token: string) {
  const result = await localAuth<{ profile: Profile }>("session", undefined, token);
  if (result.ok) return result.profile;
  if (result.status === 401) return null;
  throw new Error(result.error);
}
