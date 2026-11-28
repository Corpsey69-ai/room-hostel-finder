import type { UserRole } from "@/types/database";

export function homePathForRole(role?: UserRole | null): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "owner":
      return "/owner";
    case "seeker":
      return "/dashboard";
    default:
      return "/login";
  }
}

export interface NavItem {
  href: string;
  label: string;
  icon?: string;
  badge?: "inquiries" | "reports";
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const ABOUT_LINK = { href: "/about", label: "About" };
export const INFORMATION_NAV: NavSection = {
  title: "Information",
  items: [
    ABOUT_LINK,
    { href: "/contact", label: "Contact" },
    { href: "/services", label: "Services" },
  ],
};

/** Seeker dashboard navigation (Module 6). */
export const SEEKER_NAV: NavSection[] = [
  {
    title: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/dashboard/inquiries", label: "My inquiries", badge: "inquiries" },
    ],
  },
  {
    title: "Saved",
    items: [
      { href: "/dashboard/favorites", label: "Saved properties" },
      { href: "/dashboard/recent", label: "Recently viewed" },
      { href: "/compare", label: "Compare" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/dashboard/profile", label: "My profile" },
      { href: "/dashboard/settings", label: "Account settings" },
    ],
  },
];

/** Owner dashboard navigation (Module 5). */
export const OWNER_NAV: NavSection[] = [
  {
    title: "Overview",
    items: [{ href: "/owner", label: "Dashboard" }],
  },
  {
    title: "Listings",
    items: [
      { href: "/owner/properties", label: "My properties" },
      { href: "/owner/properties/new", label: "Add property" },
      { href: "/owner/availability", label: "Availability" },
      { href: "/owner/performance", label: "Performance" },
    ],
  },
  {
    title: "Requests",
    items: [{ href: "/owner/inquiries", label: "Booking inquiries", badge: "inquiries" }],
  },
  {
    title: "Account",
    items: [
      { href: "/owner/settings", label: "Profile settings" },
    ],
  },
];

/** Admin dashboard navigation (Module 9). */
export const ADMIN_NAV: NavSection[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Statistics" }],
  },
  {
    title: "Manage",
    items: [
      { href: "/admin/properties", label: "Properties" },
      { href: "/admin/users", label: "Users" },
      { href: "/admin/owners", label: "Owner verification" },
      { href: "/admin/reports", label: "Reported listings", badge: "reports" },
      { href: "/admin/inquiries", label: "Booking inquiries" },
      { href: "/admin/categories", label: "Categories" },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/admin/featured", label: "Featured listings" },
      { href: "/admin/logs", label: "Activity logs" },
    ],
  },
];
