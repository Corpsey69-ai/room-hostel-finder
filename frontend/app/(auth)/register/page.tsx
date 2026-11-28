import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/register-form";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a free Room & Hostel Finder account as a seeker or property owner.",
};

export const instant = false;

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  return (
    <>
      <div className="mb-7 text-center">
        <h1 className="font-display text-[30px] leading-tight tracking-tight">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Free forever for students and property owners.
        </p>
      </div>

      <Card className="p-6">
        <RegisterForm initialRole={role === "owner" ? "owner" : "seeker"} />
      </Card>
    </>
  );
}
