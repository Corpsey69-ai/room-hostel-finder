import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageTitle } from "@/features/hostels/components";

export const metadata = { title: "Services" };

const services = [
  {
    href: "/properties",
    title: "Find a hostel",
    description: "Enter a Pakistani city or town and filter for boys or girls hostels. Search results include addresses and published contact details.",
  },
  {
    href: "/map",
    title: "Plan your visit",
    description: "Choose a hostel on the map to get directions. The map uses the operator’s pin when available and looks up the published address for other branches.",
  },
  {
    href: "/compare",
    title: "Compare hostels",
    description: "Put up to three hostels side by side. Compare their addresses, who they accommodate and which office to call before choosing where to visit.",
  },
  {
    href: "/contact",
    title: "Ask about a room",
    description: "Call the branch or use its published email to ask about a bed for your move-in date. Confirm the monthly rent, deposit and whether meals are included.",
  },
];

export default function ServicesPage() {
  return (
    <section className="container-x py-12 sm:py-16">
      <h1 className={pageTitle}>Services</h1>
      <ul className="mt-8 grid max-w-4xl gap-4 sm:grid-cols-2">
        {services.map(service => (
          <li key={service.href}>
            <Link href={service.href} className="group block h-full rounded-lg border bg-card p-6 hover:bg-subtle">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl group-hover:underline">{service.title}</h2>
                <ArrowRight size={18} aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
