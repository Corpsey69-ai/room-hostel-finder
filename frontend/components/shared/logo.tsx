import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Wordmark logo — pure code, no asset dependency.
 * A black square glyph (room motif) + the brand name.
 */
export function Logo({
  className,
  href = "/",
  compact = false,
}: {
  className?: string;
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label="Room & Hostel Finder — home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-[4px] bg-foreground">
        {/* negative-space "door" mark */}
        <svg
          viewBox="0 0 24 24"
          className="size-full p-1.5 text-background"
          aria-hidden="true"
        >
          <path
            d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="14.5" cy="12.5" r="1.4" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          Room & Hostel Finder
        </span>
      )}
    </Link>
  );
}
