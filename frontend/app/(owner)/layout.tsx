import { requireRolePage } from "@/lib/auth/guards";
import { OWNER_NAV } from "@/lib/config/navigation";
import { DashboardShell } from "@/components/layout/dashboard/shell";

// Session-reading route → renders at request time, not part of the static shell.
export const instant = false;

/** Property owner dashboard shell. */
export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRolePage(["owner", "admin"]);

  return (
    <DashboardShell
      user={{
        name: session.profile.full_name,
        email: session.profile.email,
        avatarUrl: session.profile.avatar_url,
      }}
      sections={OWNER_NAV}
    >
      {children}
    </DashboardShell>
  );
}
