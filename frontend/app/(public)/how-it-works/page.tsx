import Link from "next/link";
import { pageTitle, secondaryLink } from "@/features/hostels/components";

export const metadata = { title: "How it works" };
export default function Page() {
  return <article className="container-x py-12 sm:py-16"><div className="max-w-2xl"><h1 className={pageTitle}>How it works</h1>
    <section className="mt-8"><h2 className="font-display text-3xl">Find a hostel</h2><p className="mt-2 leading-relaxed text-muted-foreground">Choose a city and a boys or girls hostel. Use the map to explore an area or compare up to three hostels side by side.</p></section>
    <section className="mt-8"><h2 className="font-display text-3xl">Contact the operator</h2><p className="mt-2 leading-relaxed text-muted-foreground">Open a hostel’s details for its address, phone and published email. Ask the operator about room availability, rent and a visit before deciding.</p></section>
    <nav className="mt-8 flex flex-wrap gap-3"><Link className={secondaryLink} href="/properties">Find hostels</Link><Link className={secondaryLink} href="/map">Open the map</Link><Link className={secondaryLink} href="/compare">Compare hostels</Link></nav>
  </div></article>;
}
