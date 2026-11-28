import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/password-forms";
import { Card } from "@/components/ui/card";
import { hasSupabaseCredentials } from "@/lib/config/env";

export const metadata: Metadata = {
  title: "Reset your password",
};

export default function ForgotPasswordPage() {
  return (
    <>
      <div className="mb-7 text-center">
        <h1 className="font-display text-[30px] leading-tight tracking-tight">
          Forgot your password?
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {hasSupabaseCredentials()
            ? "Enter your email and we will send you a reset link."
            : "Enter your account email to request a reset code in the backend CMD on this PC."}
        </p>
      </div>

      <Card className="p-6">
        <ForgotPasswordForm />
      </Card>
    </>
  );
}
