"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type AuthFormState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldHint } from "@/components/ui/field";
import { Callout } from "@/components/ui/empty-state";

const initialState: AuthFormState = { ok: false };

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}

      {state.error && <Callout tone="danger">{state.error}</Callout>}

      <div>
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@university.edu"
          required
          error={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
        />
        {state.fieldErrors?.email && (
          <FieldHint id="email-error" error>
            {state.fieldErrors.email}
          </FieldHint>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <Label htmlFor="password" className="mb-0">
            Password
          </Label>
          <Link
            href="/forgot-password"
            className="text-[13px] text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          required
          error={Boolean(state.fieldErrors?.password)}
        />
        {state.fieldErrors?.password && (
          <FieldHint error>{state.fieldErrors.password}</FieldHint>
        )}
      </div>

      <Button type="submit" loading={pending} className="w-full" size="lg">
        {pending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-[13px] text-muted-foreground">
        New here?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline underline-offset-2"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
