"use client";

import { LogOut } from "lucide-react";
import { signOutAction } from "@/features/auth/actions";

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-sm text-foreground transition-colors duration-150 hover:bg-muted"
      >
        <LogOut className="size-4" />
        Sign out
      </button>
    </form>
  );
}
