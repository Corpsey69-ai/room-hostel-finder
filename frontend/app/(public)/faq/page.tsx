import Link from "next/link";
import { pageTitle, secondaryLink } from "@/features/hostels/components";

export const metadata = { title: "Frequently asked questions" };
export default function Page() {
  return <article className="container-x py-12 sm:py-16"><div className="max-w-2xl"><h1 className={pageTitle}>Frequently asked questions</h1>
    <section className="mt-8"><h2 className="font-display text-3xl">Can I browse without an account?</h2><p className="mt-2 leading-relaxed text-muted-foreground">Yes. The directory, contacts, comparison and map are public.</p></section>
    <section className="mt-8"><h2 className="font-display text-3xl">How do I book a room?</h2><p className="mt-2 leading-relaxed text-muted-foreground">Use the published contact details to ask the hostel about rent, availability and how to apply. Each listing includes a link to its source.</p></section>
    <section className="mt-8"><h2 className="font-display text-3xl">Why is an email sometimes missing?</h2><p className="mt-2 leading-relaxed text-muted-foreground">We display an email when the hostel publishes one. You can call the number on the listing.</p></section>
    <nav className="mt-8 flex flex-wrap gap-3"><Link className={secondaryLink} href="/properties">Find a hostel</Link><Link className={secondaryLink} href="/compare">Compare options</Link></nav>
  </div></article>;
}
