"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

/** Match the mobile browser bar to the active page background after a manual switch. */
export function BrowserThemeColor() {
  const { resolvedTheme } = useTheme();
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const background = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
      if (background) {
        document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach(meta => {
          meta.content = background;
        });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme]);
  return null;
}

const subscribeToHydration = () => () => {};
let colorFadeTimer: number | undefined;

/** Light / dark toggle. Persists to localStorage + sets `class="dark"` on <html>. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";

  function switchTheme() {
    const root = document.documentElement;
    const swap = () => setTheme(root.classList.contains("dark") ? "light" : "dark");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      swap();
      return;
    }

    if (typeof document.startViewTransition === "function") {
      // Commit the new palette before the browser captures the second frame.
      const fade = document.startViewTransition(() => flushSync(swap));
      fade.types?.add("theme-switch");
      // A second tap can skip the first fade while both theme updates still run.
      void fade.ready.catch(() => {});
      return;
    }

    root.classList.add("theme-color-fade");
    window.clearTimeout(colorFadeTimer);
    flushSync(swap);
    colorFadeTimer = window.setTimeout(() => root.classList.remove("theme-color-fade"), 300);
  }

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={switchTheme}
      className={
        className ??
        "grid size-9 place-items-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-ghost-hover hover:text-foreground"
      }
    >
      {/* avoid a mismatched icon before hydration */}
      {mounted ? (
        isDark ? (
          <Sun className="size-4" />
        ) : (
          <Moon className="size-4" />
        )
      ) : (
        <span className="size-4" />
      )}
    </button>
  );
}
