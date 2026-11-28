import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/features/auth/password-forms";
import { Card } from "@/components/ui/card";
import { hasSupabaseCredentials } from "@/lib/config/env";

export const metadata: Metadata = {
  title: "Choose a new password",
};

export default function ResetPasswordPage() {
  return (
    <>
      <div className="mb-7 text-center">
        <h1 className="font-display text-[30px] leading-tight tracking-tight">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your new password must be at least 8 characters.
        </p>
      </div>

      <Card className="p-6">
        <UpdatePasswordForm localRecovery={!hasSupabaseCredentials()} />
      </Card>
    </>
  );
}
