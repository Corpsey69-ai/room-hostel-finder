/**
 * Shared formatting helpers.
 * Kept dependency-free (no date-fns) to keep the client bundle small.
 */

/** Currency formatting for rent amounts. Adjust `locale`/`currency` for your market. */
export function formatMoney(amount: number, currency = "PKR"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** "Rs 15,000" style label used on cards. */
export function formatRent(amount: number): string {
  return `${new Intl.NumberFormat("en-US").format(amount)}`;
}

export function formatDate(
  value: string | Date | null | undefined,
  style: "short" | "long" = "short",
): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: style === "short" ? "short" : "long",
    year: "numeric",
  }).format(date);
}

/** "3 days ago" — used for listing dates and notifications. */
export function timeAgo(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const units: Array<[number, string]> = [
    [60, "minute"],
    [60, "hour"],
    [24, "day"],
    [7, "week"],
    [4.345, "month"],
    [12, "year"],
  ];
  let amount = seconds / 60;
  for (const [step, label] of units.slice(1)) {
    if (amount < step) {
      const value = Math.floor(amount);
      return `${value} ${label}${value > 1 ? "s" : ""} ago`;
    }
    amount /= step === 4.345 ? 30 : step === 12 ? 365 : step;
  }
  return "just now";
}

export function pluralize(count: number, singular: string, plural?: string) {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

/** URL-safe slug for SEO-friendly property addresses. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

/** Absolute URL for metadata / sitemaps. */
export function absoluteUrl(path = "/"): string {
  const base =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return new URL(path, base).toString();
}

/** Truncate long descriptions for meta tags and card previews. */
export function truncate(text: string, length = 160): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length - 1).trimEnd()}…`;
}
