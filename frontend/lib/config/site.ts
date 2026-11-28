import { absoluteUrl } from "@/lib/utils";
import { ABOUT_LINK } from "./navigation";

export const SITE = {
  name: "Room & Hostel Finder",
  shortName: "RHF",
  tagline: "Find your next room, hostel or apartment — near campus.",
  description:
    "Find boys and girls hostels in Pakistan. Browse by city, check the map and contact the hostel directly.",
  url: absoluteUrl("/"),
  locale: "en_PK",
  keywords: [
    "rooms for rent",
    "hostels near university",
    "student accommodation",
    "boys hostel",
    "girls hostel",
    "shared rooms",
    "apartments for rent",
  ],
} as const;

export const EXPLORE_LINKS = [
  { href: "/properties", label: "Find hostels" },
  { href: "/map", label: "Hostel map" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/for-owners", label: "For owners" },
] as const;

export const NAV_LINKS = [...EXPLORE_LINKS, ABOUT_LINK];

export const FOOTER_LINKS = [
  {
    title: "Explore",
    links: [
      { href: "/properties", label: "Search accommodation" },
      { href: "/properties?category=boys-hostel", label: "Boys hostels" },
      { href: "/properties?category=girls-hostel", label: "Girls hostels" },
      { href: "/map", label: "Pakistan hostel map" },
      { href: "/compare", label: "Compare properties" },
    ],
  },
  {
    title: "For owners",
    links: [
      { href: "/for-owners", label: "Owner information" },
      { href: "/register?role=owner", label: "Create owner account" },
      { href: "/owner", label: "Owner dashboard" },
      { href: "/login", label: "Owner sign in" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/faq", label: "FAQ" },
      { href: "/terms", label: "Terms of service" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
] as const;

/** Pagination defaults used across search and dashboards. */
export const PAGE_SIZE = 12;
export const DASHBOARD_PAGE_SIZE = 10;

/** Upload policy — enforced client-side for feedback and server-side for truth. */
export const UPLOAD_RULES = {
  maxImagesPerProperty: 6,
  maxFileSizeBytes: 1_048_576, // 1 MB after client-side compression
  maxOriginalSizeBytes: 8_388_608, // 8 MB before compression
  acceptedTypes: ["image/jpeg", "image/png", "image/webp"] as const,
} as const;
