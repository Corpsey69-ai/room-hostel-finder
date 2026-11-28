import * as React from "react";
import { cn } from "@/lib/utils";

/** Shared visual treatment for text-entry controls. */
export const fieldClassName = cn(
  "w-full rounded-md border border-input bg-background text-sm text-foreground",
  "placeholder:text-muted-foreground",
  "transition-[border-color,box-shadow] duration-150 ease-out",
  "focus-visible:border-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive",
);

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      aria-invalid={error || undefined}
      className={cn(fieldClassName, "h-10 px-3", className)}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={error || undefined}
      className={cn(fieldClassName, "min-h-28 px-3 py-2", className)}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

/** Native select, styled to match the design system (no heavy dropdown dep). */
export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => (
    <select
      ref={ref}
      aria-invalid={error || undefined}
      className={cn(
        fieldClassName,
        "h-10 cursor-pointer appearance-none px-3 pr-9",
        "bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2371717a%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px_12px] bg-[right_0.75rem_center] bg-no-repeat",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  ),
);
Select.displayName = "Select";

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export function Label({ className, children, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-[13px] font-medium text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </label>
  );
}

/** Small helper / error text under a field. */
export function FieldHint({
  children,
  error,
  className,
  id,
}: {
  children: React.ReactNode;
  error?: boolean;
  className?: string;
  id?: string;
}) {
  return (
    <p
      id={id}
      role={error ? "alert" : undefined}
      className={cn(
        "mt-1.5 text-[12px]",
        error ? "text-danger" : "text-muted-foreground",
        className,
      )}
    >
      {children}
    </p>
  );
}
