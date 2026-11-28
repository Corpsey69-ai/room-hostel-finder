import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Empty state — required by the spec for "no search results",
 * "no inquiries yet", "no favorites" and similar conditions.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-md border border-dashed border-border px-6 py-14 text-center",
        className,
      )}
    >
      {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
      <h3 className="text-[15px] font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Inline callout used for form-level errors and informational notes. */
export function Callout({
  tone = "danger",
  title,
  children,
  className,
}: {
  tone?: "danger" | "warning" | "success" | "info";
  title?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const styles = {
    danger: "border-danger-border bg-danger-bg text-danger",
    warning: "border-warning-border bg-warning-bg text-warning",
    success: "border-success-border bg-success-bg text-success",
    info: "border-info-border bg-info-bg text-info",
  }[tone];

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex flex-col gap-1 rounded-md border px-3.5 py-3 text-sm",
        styles,
        className,
      )}
    >
      {title && <p className="font-medium">{title}</p>}
      {children && <p className="text-[13px] leading-relaxed">{children}</p>}
    </div>
  );
}
