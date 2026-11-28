"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  requestPasswordResetAction,
  updatePasswordAction,
  type AuthFormState,
} from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldHint } from "@/components/ui/field";
import { Callout } from "@/components/ui/empty-state";

const initialState: AuthFormState = { ok: false };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordResetAction,
    initialState,
  );

  if (state.ok) {
    if (state.localRecovery) {
      return (
        <Callout tone="success" title="Check the backend CMD">
          If the account exists, a one-time code is shown on this PC in the backend
          window. It expires in 10 minutes.{" "}
          <Link href="/reset-password" className="underline">Enter the code and choose a new password</Link>
        </Callout>
      );
    }
    return (
      <Callout tone="success" title="Check your inbox">
        If an account exists for that address, a password reset link has been
        sent. The link expires shortly — check your spam folder if you do not
        see it.
      </Callout>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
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
        />
        {state.fieldErrors?.email && (
          <FieldHint error>{state.fieldErrors.email}</FieldHint>
        )}
      </div>

      <Button type="submit" loading={pending} className="w-full" size="lg">
        {pending ? "Sending…" : "Send reset link"}
      </Button>

      <p className="text-center text-[13px] text-muted-foreground">
        Remembered it?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline underline-offset-2"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function UpdatePasswordForm({ localRecovery }: { localRecovery: boolean }) {
  const [state, formAction, pending] = useActionState(
    updatePasswordAction,
    initialState,
  );

  if (state.ok) {
    return (
      <Callout tone="success" title="Password updated">
        Your password has been changed. You can close this page and sign in
        with your new password.
      </Callout>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error && <Callout tone="danger">{state.error}</Callout>}

      {localRecovery && (
        <div>
          <Label htmlFor="code">Reset code from the backend CMD</Label>
          <Input id="code" name="code" autoComplete="one-time-code" required />
        </div>
      )}
      <div>
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          required
          error={Boolean(state.fieldErrors?.password)}
        />
        {state.fieldErrors?.password && (
          <FieldHint error>{state.fieldErrors.password}</FieldHint>
        )}
      </div>

      <div>
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat password"
          required
          error={Boolean(state.fieldErrors?.confirmPassword)}
        />
        {state.fieldErrors?.confirmPassword && (
          <FieldHint error>{state.fieldErrors.confirmPassword}</FieldHint>
        )}
      </div>

      <Button type="submit" loading={pending} className="w-full" size="lg">
        {pending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
