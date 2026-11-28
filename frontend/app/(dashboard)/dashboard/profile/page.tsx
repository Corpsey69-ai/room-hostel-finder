import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata = { title: "My profile" };

export default function Page() {
  return (
    <ModulePlaceholder
      title="My profile"
      module="Module 6 — Profile"
      description="Name, contact details, avatar and bio."
    />
  );
}
