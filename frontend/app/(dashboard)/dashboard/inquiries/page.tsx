import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata = { title: "My inquiries" };

export default function Page() {
  return (
    <ModulePlaceholder
      title="My inquiries"
      module="Module 7 — Booking inquiries"
      description="Every booking request with its live status, owner responses and cancellation controls."
    />
  );
}
