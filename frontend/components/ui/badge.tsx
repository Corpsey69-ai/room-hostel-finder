import * as React from "react";
import { cn } from "@/lib/utils";
import type { InquiryStatus, PropertyStatus, UserRole } from "@/types/database";

/**
 * Status badges — the ONLY place colour encodes meaning in the UI.
 * Neutral information uses the monochrome palette instead.
 */
type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const tones: Record<Tone, string> = {
  neutral: "border-border bg-muted text-muted-foreground",
  success: "border-success-border bg-success-bg text-success",
  warning: "border-warning-border bg-warning-bg text-warning",
  danger: "border-danger-border bg-danger-bg text-danger",
  info: "border-info-border bg-info-bg text-info",
};

export function Badge({
  children,
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-wide",
        tones[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export const inquiryStatusTone: Record<InquiryStatus, Tone> = {
  pending: "warning",
  accepted: "success",
  rejected: "danger",
  cancelled: "neutral",
  completed: "info",
};

export const propertyStatusTone: Record<PropertyStatus, Tone> = {
  draft: "neutral",
  pending: "warning",
  approved: "success",
  rejected: "danger",
  archived: "neutral",
};

export const roleTone: Record<UserRole, Tone> = {
  seeker: "neutral",
  owner: "info",
  admin: "danger",
};

export function StatusBadge({
  status,
  kind = "inquiry",
}: {
  status: string;
  kind?: "inquiry" | "property" | "report";
}) {
  const tone: Tone =
    kind === "inquiry"
      ? inquiryStatusTone[status as InquiryStatus] ?? "neutral"
      : kind === "property"
        ? propertyStatusTone[status as PropertyStatus] ?? "neutral"
        : status === "open"
          ? "danger"
          : status === "resolved"
            ? "success"
            : "warning";

  return <Badge tone={tone}>{capitalize(status)}</Badge>;
}

export function capitalize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
