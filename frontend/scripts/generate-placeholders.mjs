import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();

const pages = [
  // ---- public ----
  { file: "app/(public)/page.tsx", title: "Home", module: "Module 1 — Public landing", desc: "The public landing page is being built in Phase 4 (Module 1): hero search, featured and recent properties, popular locations, how it works, benefits and calls to action." },
  { file: "app/(public)/properties/page.tsx", title: "Search accommodation", module: "Module 2 — Advanced property search", desc: "Multi-filter search across city, category, rent, occupancy, furnishing, gender preference and amenities, with sorting and pagination. Built in Phase 4 (Module 2)." },
  { file: "app/(public)/properties/[slug]/page.tsx", title: "Property details", module: "Module 4 — Property details", desc: "Gallery, rent and room details, facilities, rules, owner profile, location map, booking inquiry, similar properties, reporting and SEO metadata. Built in Phase 4 (Module 4)." },
  { file: "app/(public)/compare/page.tsx", title: "Compare properties", module: "Additional feature — Comparison", desc: "Compare up to three properties side by side on rent, facilities, location and room capacity. Built in Phase 4." },
  { file: "app/(public)/how-it-works/page.tsx", title: "How it works", module: "Content page", desc: "How search, inquiries and owner verification work on the platform." },
  { file: "app/(public)/for-owners/page.tsx", title: "List your property", module: "Content page", desc: "Owner value proposition and the listing/verification workflow." },
  { file: "app/(public)/about/page.tsx", title: "About us", module: "Content page", desc: "About the platform and the project." },
  { file: "app/(public)/contact/page.tsx", title: "Contact", module: "Content page", desc: "Contact and support information." },
  { file: "app/(public)/faq/page.tsx", title: "FAQ", module: "Content page", desc: "Frequently asked questions." },
  { file: "app/(public)/terms/page.tsx", title: "Terms of service", module: "Content page", desc: "Terms of service." },
  { file: "app/(public)/privacy/page.tsx", title: "Privacy policy", module: "Content page", desc: "Privacy policy." },

  // ---- seeker dashboard ----
  { file: "app/(dashboard)/dashboard/page.tsx", title: "Overview", module: "Module 6 — Seeker dashboard", desc: "Account summary, inquiry status counts, saved properties and recently viewed listings." },
  { file: "app/(dashboard)/dashboard/favorites/page.tsx", title: "Saved properties", module: "Module 8 — Favorites", desc: "Saved listings persisted in the database, with quick open and compare actions." },
  { file: "app/(dashboard)/dashboard/recent/page.tsx", title: "Recently viewed", module: "Additional feature — Recently viewed", desc: "The last 20 properties you opened, newest first." },
  { file: "app/(dashboard)/dashboard/inquiries/page.tsx", title: "My inquiries", module: "Module 7 — Booking inquiries", desc: "Every booking request with its live status, owner responses and cancellation controls." },
  { file: "app/(dashboard)/dashboard/profile/page.tsx", title: "My profile", module: "Module 6 — Profile", desc: "Name, contact details, avatar and bio." },
  { file: "app/(dashboard)/dashboard/settings/page.tsx", title: "Account settings", module: "Module 6 — Settings", desc: "Password changes and account preferences." },

  // ---- owner dashboard ----
  { file: "app/(owner)/owner/page.tsx", title: "Overview", module: "Module 5 — Owner dashboard", desc: "Listings, active listings, pending/accepted inquiries and total property views." },
  { file: "app/(owner)/owner/properties/page.tsx", title: "My properties", module: "Module 5 — Property management", desc: "Create, edit and delete listings; upload photos; submit for admin approval." },
  { file: "app/(owner)/owner/properties/new/page.tsx", title: "Add property", module: "Module 5 — Property creation", desc: "Multi-section listing form with validation, image upload and amenity selection." },
  { file: "app/(owner)/owner/inquiries/page.tsx", title: "Booking inquiries", module: "Module 7 — Owner inquiry workflow", desc: "Accept, reject and respond to seeker booking requests." },
  { file: "app/(owner)/owner/availability/page.tsx", title: "Availability", module: "Additional feature — Availability management", desc: "Update available rooms and occupancy across your listings." },
  { file: "app/(owner)/owner/performance/page.tsx", title: "Property performance", module: "Module 5 — Statistics", desc: "Views, inquiries and conversion figures per listing." },
  { file: "app/(owner)/owner/settings/page.tsx", title: "Profile settings", module: "Module 5 — Owner profile", desc: "Business name, contact details and verification status." },

  // ---- admin ----
  { file: "app/(admin)/admin/page.tsx", title: "Platform statistics", module: "Module 9 — Admin dashboard", desc: "Users, owners, listings, pending approvals, reports and inquiry statistics." },
  { file: "app/(admin)/admin/properties/page.tsx", title: "Properties", module: "Module 9 — Listing moderation", desc: "Approve, reject, feature and remove listings with search, filters and pagination." },
  { file: "app/(admin)/admin/users/page.tsx", title: "Users", module: "Module 9 — User management", desc: "Search accounts, suspend and reactivate users, inspect activity." },
  { file: "app/(admin)/admin/owners/page.tsx", title: "Owner verification", module: "Module 9 — Verification", desc: "Review owner details and grant verification badges." },
  { file: "app/(admin)/admin/reports/page.tsx", title: "Reported listings", module: "Module 9 — Reports", desc: "Triage reported listings and record resolution outcomes." },
  { file: "app/(admin)/admin/inquiries/page.tsx", title: "Booking inquiries", module: "Module 9 — Monitoring", desc: "Platform-wide inquiry monitoring." },
  { file: "app/(admin)/admin/categories/page.tsx", title: "Categories", module: "Module 9 — Taxonomy", desc: "Manage property categories and amenities." },
  { file: "app/(admin)/admin/featured/page.tsx", title: "Featured listings", module: "Module 9 — Merchandising", desc: "Control which approved listings appear as featured." },
  { file: "app/(admin)/admin/logs/page.tsx", title: "Activity logs", module: "Module 9 — Audit trail", desc: "Every administrative action, actor and timestamp." },
];

let written = 0;
let skipped = 0;

for (const page of pages) {
  const fullPath = join(root, page.file);
  if (existsSync(fullPath)) {
    skipped++;
    continue;
  }
  const isDynamic = page.file.includes("[slug]");
  const params = isDynamic
    ? `\nexport async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {\n  void (await params);\n  return { title: "${page.title}" };\n}\n`
    : `\nexport const metadata = { title: "${page.title}" };\n`;

  const props = isDynamic
    ? "export default function Page({ params }: { params: Promise<{ slug: string }> }) {\n  void params;\n"
    : "export default function Page() {\n";

  const content = `import { ModulePlaceholder } from "@/components/shared/module-placeholder";
${params}
${props}  return (
    <ModulePlaceholder
      title="${page.title}"
      module="${page.module}"
      description="${page.desc}"
    />
  );
}
`;
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, content, "utf8");
  written++;
}

console.log(`placeholders written: ${written}, already present: ${skipped}`);
