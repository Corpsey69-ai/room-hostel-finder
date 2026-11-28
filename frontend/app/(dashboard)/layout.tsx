import { requireRolePage } from "@/lib/auth/guards";
import { SEEKER_NAV } from "@/lib/config/navigation";
import { DashboardShell } from "@/components/layout/dashboard/shell";

// Protected routes read the session, so they render at request time
// (blocking) instead of being part of the prerendered static shell.
export const instant = false;

/** Seeker dashboard shell — protected by proxy (Layer 1) + this guard (Layer 2) + RLS (Layer 3). */
export default async function SeekerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRolePage(["seeker", "owner", "admin"]);

  return (
    <DashboardShell
      user={{
        name: session.profile.full_name,
        email: session.profile.email,
        avatarUrl: session.profile.avatar_url,
      }}
      sections={SEEKER_NAV}
    >
      {children}
    </DashboardShell>
  );
}
