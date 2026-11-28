import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata = { title: "Recently viewed" };

export default function Page() {
  return (
    <ModulePlaceholder
      title="Recently viewed"
      module="Additional feature — Recently viewed"
      description="The last 20 properties you opened, newest first."
    />
  );
}
