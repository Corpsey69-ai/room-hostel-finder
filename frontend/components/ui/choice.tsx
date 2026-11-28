"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({
  label,
  className,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: React.ReactNode;
  error?: boolean;
}) {
  return (
    <label
      className={cn(
        "group flex cursor-pointer select-none items-start gap-2.5 text-[13px] leading-relaxed",
        className,
      )}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        aria-invalid={error || undefined}
        {...props}
      />
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-xs border transition-colors duration-150",
          "border-input bg-background peer-checked:border-foreground peer-checked:bg-foreground peer-checked:[&_svg]:opacity-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
          error && "border-danger",
        )}
      >
        <Check className="size-3 text-background opacity-0 transition-opacity duration-150" />
      </span>
      <span className="text-muted-foreground peer-checked:text-foreground">
        {label}
      </span>
    </label>
  );
}

/** Segmented card radio (used for account type selection). */
export function RadioCards<T extends string>({
  name,
  value,
  onChange,
  options,
  error,
}: {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; description: string }>;
  error?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-invalid={error || undefined}
      className="grid gap-2 sm:grid-cols-2"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <label
            key={option.value}
            className={cn(
              "cursor-pointer rounded-md border p-3 transition-[border-color,background-color] duration-150",
              active
                ? "border-foreground bg-muted"
                : "border-border hover:border-input",
              error && !active && "border-danger",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={active}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className="block text-sm font-medium">{option.label}</span>
            <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">
              {option.description}
            </span>
          </label>
        );
      })}
    </div>
  );
}
