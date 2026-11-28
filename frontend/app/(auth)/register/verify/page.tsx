import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/loading";

export const metadata: Metadata = {
  title: "Confirm your email",
};

export default function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <Card className="space-y-4 p-6">
          <Skeleton className="mx-auto size-12" />
          <Skeleton className="mx-auto h-6 w-48" />
          <Skeleton className="h-4 w-full" />
        </Card>
      }
    >
      <VerifyContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyContent({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;

  return (
    <Card className="p-6 text-center">
      <div className="mx-auto mb-5 grid size-12 place-items-center rounded-md border border-border bg-muted text-muted-foreground">
        <MailCheck className="size-5" />
      </div>
      <h1 className="text-xl font-semibold tracking-tight">
        Confirm your email
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Your account has been created{email ? ` for ${email}` : ""}. Open the
        confirmation link we sent you to activate the account, then sign in.
        The link may take a minute to arrive — check your spam folder.
      </p>

      <div className="mt-6 flex flex-col gap-2">
        <Link href="/login">
          <Button className="w-full" size="lg">
            Go to sign in
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline" className="w-full" size="lg">
            Back to home
          </Button>
        </Link>
      </div>
    </Card>
  );
}
