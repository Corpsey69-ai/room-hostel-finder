import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata = { title: "My properties" };

export default function Page() {
  return (
    <ModulePlaceholder
      title="My properties"
      module="Module 5 — Property management"
      description="Create, edit and delete listings; upload photos; submit for admin approval."
    />
  );
}
