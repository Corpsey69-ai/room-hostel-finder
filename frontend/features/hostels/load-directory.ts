import "server-only";
import { cache } from "react";
import { filterHostels, type Hostel } from "./directory";

export const loadDirectory = cache(async (): Promise<Hostel[] | null> => {
  try {
    const origin = process.env.LOCAL_API_URL || "http://127.0.0.1:4000";
    const response = await fetch(new URL("/api/hostels", origin), { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const data = await response.json();
    return Array.isArray(data.hostels) ? data.hostels : null;
  } catch {
    return null;
  }
});

export async function loadResults(city: string, category: string) {
  if (!city) {
    const list = await loadDirectory();
    return list && { city, hostels: filterHostels(list, city, category), unavailable: false, invalid: false };
  }
  const origin = process.env.LOCAL_API_URL || "http://127.0.0.1:4000";
  const url = new URL("/api/hostels/search", origin);
  url.search = new URLSearchParams({ city, category }).toString();
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(27000) });
    if (response.status === 400) return { city, hostels: [] as Hostel[], unavailable: false, invalid: true };
    if (!response.ok) return null;
    const data: { city: string; hostels: Hostel[]; unavailable: boolean } = await response.json();
    return { ...data, invalid: false };
  } catch { return null; }
}

// A missing listing (undefined) and an unavailable API (null) have different pages.
export const loadHostel = cache(async (slug: string): Promise<Hostel | undefined | null> => {
  if (!/^[a-z0-9-]+$/.test(slug)) return undefined;
  const origin = process.env.LOCAL_API_URL || "http://127.0.0.1:4000";
  try {
    const response = await fetch(new URL("/api/hostels/" + slug, origin), { cache: "no-store", signal: AbortSignal.timeout(6500) });
    if (response.status === 404) return undefined;
    if (!response.ok) return null;
    return (await response.json()).hostel;
  } catch { return null; }
});
