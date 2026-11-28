import * as React from "react";
import { cn } from "@/lib/utils";

/** Loading placeholder. Usage: `<Skeleton className="h-40 w-full" />` */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("skeleton rounded-md", className)} {...props} />;
}

export function Spinner({
  className,
  label = "Loading",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "inline-block size-4 animate-spin rounded-full border-2 border-border border-t-foreground",
        className,
      )}
    />
  );
}

/** Centered page-level loading state (used inside Suspense). */
export function PageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-muted-foreground">
      <Spinner /> {label}
    </div>
  );
}
