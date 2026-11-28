import Link from "next/link";
import { pageTitle, secondaryLink } from "@/features/hostels/components";

export const metadata = { title: "About the directory" };
export default function AboutPage() {
  return (
    <article className="container-x py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className={pageTitle}>About the directory</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          Room &amp; Hostel Finder is a university capstone project for students moving to a new city in Pakistan
          and families helping them find a place to stay. You can look for a hostel near your campus and
          speak directly with the people who run it before arranging a visit.
        </p>

        <section className="mt-8">
          <h2 className="font-display text-3xl">Who can stay?</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            You can search Pakistani cities and towns for boys and girls hostels. Some private hostels
            also welcome working residents. University residences have their own admission rules. For example,
            IBA hostels in Karachi serve full-time, regular IBA students from outside the city.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-3xl">Where listing details come from</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Each listing links to its source, including hostel operators, universities, MyHostel.pk and OpenStreetMap.
            Once you find a suitable location, call the branch or residential office to confirm who can apply,
            the current rent and whether a room is available for your move-in date.
          </p>
        </section>

        <nav className="mt-8 flex flex-wrap gap-3">
          <Link className={secondaryLink} href="/properties">Browse hostels</Link>
          <Link className={secondaryLink} href="/map">Explore the map</Link>
        </nav>
      </div>
    </article>
  );
}
