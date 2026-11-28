"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { registerAction, type AuthFormState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldHint } from "@/components/ui/field";
import { Callout } from "@/components/ui/empty-state";
import { Checkbox, RadioCards } from "@/components/ui/choice";

const initialState: AuthFormState = { ok: false };

type RoleOption = "seeker" | "owner";

export function RegisterForm({ initialRole = "seeker" }: { initialRole?: RoleOption }) {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialState,
  );
  const [role, setRole] = React.useState<RoleOption>(initialRole);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.error && <Callout tone="danger">{state.error}</Callout>}

      <div>
        <Label>I want to</Label>
        <RadioCards<RoleOption>
          name="role"
          value={role}
          onChange={setRole}
          options={[
            {
              value: "seeker",
              label: "Find accommodation",
              description: "Search, save and send booking inquiries",
            },
            {
              value: "owner",
              label: "List my property",
              description: "Manage listings and respond to inquiries",
            },
          ]}
          error={Boolean(state.fieldErrors?.role)}
        />
        {state.fieldErrors?.role && (
          <FieldHint error>{state.fieldErrors.role}</FieldHint>
        )}
      </div>

      <div>
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          autoComplete="name"
          placeholder="Ayesha Khan"
          required
          error={Boolean(state.fieldErrors?.fullName)}
        />
        {state.fieldErrors?.fullName && (
          <FieldHint error>{state.fieldErrors.fullName}</FieldHint>
        )}
      </div>

      <div>
        <Label htmlFor="reg-email">Email address</Label>
        <Input
          id="reg-email"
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

      <div>
        <Label htmlFor="phone">Phone (optional)</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+92 300 0000000"
          error={Boolean(state.fieldErrors?.phone)}
        />
        {state.fieldErrors?.phone && (
          <FieldHint error>{state.fieldErrors.phone}</FieldHint>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="reg-password">Password</Label>
          <Input
            id="reg-password"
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
          <Label htmlFor="confirmPassword">Confirm password</Label>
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
      </div>

      <div>
        <Checkbox
          name="acceptTerms"
          value="true"
          defaultChecked
          error={Boolean(state.fieldErrors?.acceptTerms)}
          label={
            <>
              I agree to the{" "}
              <Link
                href="/terms"
                className="text-foreground underline underline-offset-2"
              >
                terms of service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-foreground underline underline-offset-2"
              >
                privacy policy
              </Link>
              .
            </>
          }
        />
        {state.fieldErrors?.acceptTerms && (
          <FieldHint error>{state.fieldErrors.acceptTerms}</FieldHint>
        )}
      </div>

      <Button type="submit" loading={pending} className="w-full" size="lg">
        {pending ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-[13px] text-muted-foreground">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline underline-offset-2"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
