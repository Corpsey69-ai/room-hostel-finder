"use client";

import { Toaster as SonnerToaster } from "sonner";

/**
 * Toast notifications (sonner, MIT).
 * Kept as a single client boundary so the rest of the tree stays server-rendered.
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      richColors
      closeButton
      offset={16}
      toastOptions={{
        classNames: {
          toast:
            "rounded-md border border-border bg-popover text-foreground text-sm shadow-lg",
        },
      }}
    />
  );
}
