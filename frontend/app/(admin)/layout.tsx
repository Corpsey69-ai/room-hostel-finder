import { requireRolePage } from "@/lib/auth/guards";
import { ADMIN_NAV } from "@/lib/config/navigation";
import { DashboardShell } from "@/components/layout/dashboard/shell";

// Session-reading route → renders at request time, not part of the static shell.
export const instant = false;

/**
 * Administrator dashboard shell.
 * Guard is admin-only; RLS policies separately restrict every admin table.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRolePage(["admin"]);

  return (
    <DashboardShell
      user={{
        name: session.profile.full_name,
        email: session.profile.email,
        avatarUrl: session.profile.avatar_url,
      }}
      sections={ADMIN_NAV}
    >
      {children}
    </DashboardShell>
  );
}
