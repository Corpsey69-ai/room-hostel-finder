import Link from "next/link";
import { pageTitle, secondaryLink } from "@/features/hostels/components";

export const metadata = { title: "Privacy" };
export default function Page() {
  return <article className="container-x py-12 sm:py-16"><div className="max-w-2xl"><h1 className={pageTitle}>Privacy</h1>
    <section className="mt-8"><h2 className="font-display text-3xl">Browsing and maps</h2><p className="mt-2 leading-relaxed text-muted-foreground">You can read the directory without signing in. OpenFreeMap provides the interactive map using OpenStreetMap data. Google Maps provides address searches, directions and a backup map when the interactive map cannot load. These services receive requests from your browser when you use them.</p></section>
    <section className="mt-8"><h2 className="font-display text-3xl">Local accounts</h2><p className="mt-2 leading-relaxed text-muted-foreground">In local mode the Node.js backend stores account details and password hashes in SQLite on this PC. Signing in sets a session cookie. A local password reset code appears in the backend CMD.</p></section>
    <nav className="mt-8 flex flex-wrap gap-3"><Link className={secondaryLink} href="/properties">Return to the directory</Link></nav>
  </div></article>;
}
