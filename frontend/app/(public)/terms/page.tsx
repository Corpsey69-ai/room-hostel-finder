import Link from "next/link";
import { pageTitle, secondaryLink } from "@/features/hostels/components";

export const metadata = { title: "Using the directory" };
export default function Page() {
  return <article className="container-x py-12 sm:py-16"><div className="max-w-2xl"><h1 className={pageTitle}>Using the directory</h1>
    <section className="mt-8"><h2 className="font-display text-3xl">Hostel information</h2><p className="mt-2 leading-relaxed text-muted-foreground">Listings are based on operator-published details. Confirm fees, admission requirements, availability and visiting arrangements directly with the hostel.</p></section>
    <section className="mt-8"><h2 className="font-display text-3xl">Reservations</h2><p className="mt-2 leading-relaxed text-muted-foreground">Calls, emails and directions take you to the hostel or an external service. A room is reserved only through your arrangements with the operator.</p></section>
    <nav className="mt-8 flex flex-wrap gap-3"><Link className={secondaryLink} href="/contact">Find a hostel contact</Link></nav>
  </div></article>;
}
