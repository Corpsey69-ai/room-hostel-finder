import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/login-form";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/loading";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Room & Hostel Finder to manage your inquiries and listings.",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <>
      <div className="mb-7 text-center">
        <h1 className="font-display text-[30px] leading-tight tracking-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to continue to your dashboard.
        </p>
      </div>

      {/* `searchParams` is a request-time read (Cache Components): it streams
          in behind the boundary while the shell above renders immediately. */}
      <Suspense
        fallback={
          <Card className="space-y-4 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-11 w-full" />
          </Card>
        }
      >
        <SearchParamsForm searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SearchParamsForm({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <Card className="p-6">
      <LoginForm next={next} />
    </Card>
  );
}
