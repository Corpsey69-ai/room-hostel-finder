import Link from "next/link";
import { Construction, ArrowRight } from "lucide-react";

/**
 * Honest placeholder for modules that are scheduled but not built yet.
 * No fake data, no fake buttons — the page states exactly where it stands.
 */
export function ModulePlaceholder({
  title,
  module,
  description,
}: {
  title: string;
  module: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-2xl py-20 text-center">
      <div className="mx-auto mb-6 grid size-12 place-items-center rounded-md border border-border bg-muted text-muted-foreground">
        <Construction className="size-5" />
      </div>
      <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {module}
      </p>
      <h1 className="font-display text-[34px] leading-tight tracking-tight">
        {title}
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary-hover"
        >
          Back home <ArrowRight className="size-4" />
        </Link>
        <Link
          href="/properties"
          className="inline-flex h-10 items-center rounded-md border border-border px-4 text-sm font-medium transition-colors duration-150 hover:bg-muted"
        >
          Browse properties
        </Link>
      </div>
    </div>
  );
}
