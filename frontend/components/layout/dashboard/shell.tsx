"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  Home,
  LayoutDashboard,
  Heart,
  Search,
  Bell,
  User,
  Settings,
  Building,
  CirclePlus,
  CalendarCheck,
  ChartColumn,
  Inbox,
  Users,
  BadgeCheck,
  Flag,
  ListChecks,
  Shapes,
  Star,
  Activity,
  LogOut,
  Info,
  Mail,
  Compass,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { INFORMATION_NAV, type NavSection } from "@/lib/config/navigation";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/features/auth/actions";

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  properties: Building,
  add: CirclePlus,
  availability: CalendarCheck,
  performance: ChartColumn,
  inquiries: Inbox,
  favorites: Heart,
  recent: Search,
  compare: ListChecks,
  profile: User,
  settings: Settings,
  users: Users,
  verification: BadgeCheck,
  reports: Flag,
  categories: Shapes,
  featured: Star,
  logs: Activity,
  statistics: LayoutDashboard,
  home: Home,
  notifications: Bell,
  about: Info,
  contact: Mail,
  services: Compass,
};

function iconFor(label: string): LucideIcon {
  const key = label.toLowerCase();
  const found = Object.entries(ICONS).find(([k]) => key.includes(k));
  return found ? found[1] : Home;
}

export interface ShellUser {
  name: string;
  email: string;
  avatarUrl: string | null;
}

/**
 * Shared dashboard chrome for all three roles:
 * sticky sidebar on ≥ lg, slide-over drawer below it.
 */
export function DashboardShell({
  user,
  sections,
  children,
}: {
  user: ShellUser;
  sections: NavSection[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-border px-5">
        <Logo compact />
        <span className="ml-2 text-[13px] font-medium text-muted-foreground">
          Dashboard
        </span>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Dashboard">
        {[...sections, INFORMATION_NAV].map((section) => (
          <div key={section.title}>
            <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {section.title}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active =
                  item.href === pathname ||
                  (item.href !== (sections[0]?.items[0]?.href ?? "") &&
                    pathname.startsWith(`${item.href}/`));
                const Icon = iconFor(item.label);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                        active
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:bg-ghost-hover hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{user.name}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {user.email}
            </p>
          </div>
          <ThemeToggle className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-ghost-hover hover:text-foreground" />
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="mt-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-ghost-hover hover:text-foreground"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:block">
        {nav}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
            className="grid size-9 place-items-center rounded-md transition-colors duration-150 hover:bg-ghost-hover"
          >
            <Menu className="size-5" />
          </button>
          <Logo compact />
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-black/45 lg:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: -16, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -16, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border bg-card lg:hidden"
            >
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setOpen(false)}
                className="absolute -right-11 top-3 grid size-9 place-items-center rounded-md text-white/90 transition-colors hover:text-white"
              >
                <X className="size-5" />
              </button>
              {nav}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}

/** Standard dashboard page header. */
export function DashboardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
