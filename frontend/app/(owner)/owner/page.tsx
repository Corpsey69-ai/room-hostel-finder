import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata = { title: "Overview" };

export default function Page() {
  return (
    <ModulePlaceholder
      title="Overview"
      module="Module 5 — Owner dashboard"
      description="Listings, active listings, pending/accepted inquiries and total property views."
    />
  );
}
