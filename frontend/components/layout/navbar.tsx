import "server-only";
import Link from "next/link";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { NAV_LINKS } from "@/lib/config/site";
import { homePathForRole } from "@/lib/config/navigation";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu, DropdownItem } from "@/components/ui/controls";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SiteMenu } from "@/components/layout/site-menu";
import { CitySearch } from "./city-search";
import styles from "./navbar.module.css";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { Skeleton } from "@/components/ui/loading";
import {
  ChevronDown,
  LayoutDashboard,
  Settings,
  Heart,
} from "lucide-react";

/**
 * Public top navigation — sticky, hairline border, no decorative chrome.
 *
 * The session read happens inside `AuthControls` behind a Suspense boundary
 * (Cache Components requirement): the shell of the page prerenders instantly
 * and the signed-in state streams in on the same request.
 */
export function Navbar() {
  return (
    <header className={`${styles.navbar} sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur-md`}>
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-ghost-hover hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <CitySearch />
          <Suspense fallback={<AuthControlsFallback />}>
            <AuthControls />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function AuthControls() {
  const session = await getSession();
  const profile = session?.profile;
  const home = homePathForRole(profile?.role);

  return (
    <>
      {/* Desktop actions */}
      <div className="hidden items-center gap-1 lg:flex">
        <ThemeToggle />

        {profile ? (
          <DropdownMenu
            trigger={
              <button
                type="button"
                className="ml-1 flex items-center gap-2 rounded-md py-1 pl-1 pr-2 transition-colors duration-150 hover:bg-ghost-hover"
              >
                <Avatar
                  name={profile.full_name}
                  src={profile.avatar_url}
                  size="sm"
                />
                <span className="max-w-28 truncate text-sm font-medium">
                  {profile.full_name.split(" ")[0]}
                </span>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </button>
            }
          >
            <div className="px-2.5 py-1.5">
              <p className="truncate text-sm font-medium">
                {profile.full_name}
              </p>
              <p className="truncate text-[12px] text-muted-foreground">
                {profile.email}
              </p>
            </div>
            <div className="my-1 border-t border-border" />
            <DropdownItem href={home}>
              <LayoutDashboard className="size-4" /> Dashboard
            </DropdownItem>
            <DropdownItem href="/dashboard/favorites">
              <Heart className="size-4" /> Saved properties
            </DropdownItem>
            <DropdownItem href={profile.role === "owner" ? "/owner/settings" : "/dashboard/settings"}>
              <Settings className="size-4" /> Settings
            </DropdownItem>
            <div className="my-1 border-t border-border" />
            <SignOutButton />
          </DropdownMenu>
        ) : (
          <div className="ml-1 flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Create account</Button>
            </Link>
          </div>
        )}
      </div>

      <SiteMenu isAuthed={Boolean(profile)} homePath={home} />
    </>
  );
}

/** Visually equivalent placeholder shown while the session streams in. */
function AuthControlsFallback() {
  return (
    <div className="hidden items-center gap-2 lg:flex" aria-hidden="true">
      <ThemeToggle />
      <Skeleton className="h-8 w-24" />
      <Skeleton className="h-8 w-28" />
    </div>
  );
}
