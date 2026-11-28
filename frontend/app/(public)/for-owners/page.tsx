import Link from "next/link";
import { pageTitle, secondaryLink } from "@/features/hostels/components";

export const metadata = { title: "For hostel owners" };
export default function Page() {
  return <article className="container-x py-12 sm:py-16"><div className="max-w-2xl"><h1 className={pageTitle}>For hostel owners</h1>
    <section className="mt-8"><h2 className="font-display text-3xl">Owner accounts</h2><p className="mt-2 leading-relaxed text-muted-foreground">Choose the owner account type when registering. Sign in to open your owner dashboard.</p></section>
    <section className="mt-8"><h2 className="font-display text-3xl">Directory listings</h2><p className="mt-2 leading-relaxed text-muted-foreground">The public directory currently uses information from hostel operators’ websites. Creating an account does not automatically publish a listing.</p></section>
    <nav className="mt-8 flex flex-wrap gap-3"><Link className={secondaryLink} href="/register?role=owner">Create owner account</Link><Link className={secondaryLink} href="/owner">Owner dashboard</Link></nav>
  </div></article>;
}
