import Link from "next/link";
import { Label, Select } from "@/components/ui/field";
import { pageTitle, primaryLink, secondaryLink } from "@/features/hostels/components";
import { browsePath, detailPath, first, fullAddress, phoneLink, type Query } from "@/features/hostels/directory";
import { loadDirectory } from "@/features/hostels/load-directory";

export const metadata = { title: "Contact a hostel" };
export const instant = false;

export default async function ContactPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [hostels, query] = await Promise.all([loadDirectory(), searchParams]);
  const slug = first(query.hostel);
  const selected = hostels?.find(hostel => hostel.slug === slug);
  const cities = [...new Set(hostels?.map(hostel => hostel.city))].sort();

  return (
    <article className="container-x py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className={pageTitle}>Contact a hostel</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          Choose a branch to reach its operator or university residential office directly.
        </p>

        {hostels?.length ? (
          <form action="/contact" method="get" className="mt-6 flex flex-wrap items-end gap-3">
            <div className="min-w-0 basis-full sm:flex-1">
              <Label htmlFor="hostel">Hostel branch</Label>
              <Select id="hostel" name="hostel" defaultValue={selected?.slug ?? ""} required>
                <option value="" disabled>Choose a hostel</option>
                {cities.map(city => (
                  <optgroup key={city} label={city}>
                    {hostels.filter(hostel => hostel.city === city).map(hostel => (
                      <option key={hostel.slug} value={hostel.slug}>{hostel.name}</option>
                    ))}
                  </optgroup>
                ))}
              </Select>
            </div>
            <button type="submit" className={primaryLink}>Show contact details</button>
          </form>
        ) : (
          <p className="mt-6 text-muted-foreground" role="status">
            {hostels ? "There are no hostel contacts listed yet." : "Hostel contacts could not be loaded. Refresh this page to try again."}
          </p>
        )}

        {Boolean(hostels?.length) && slug && !selected && (
          <p className="mt-4 text-sm" role="status">This branch is no longer listed. Choose another hostel above.</p>
        )}
        {selected && (
          <section className="mt-8 rounded-lg border bg-card p-6">
            <h2 className="font-display text-3xl">{selected.name}</h2>
            <p className="mt-2 text-muted-foreground">{fullAddress(selected)}</p>
            <h3 className="mb-2 mt-5 font-medium">{selected.contact}</h3>
            <p>
              {selected.phone ? <a href={phoneLink(selected)} className="underline">
                {selected.phone}{selected.extension && " ext. " + selected.extension}
              </a> : "Phone not listed"}
            </p>
            <p className="mt-2 break-words">
              {selected.email
                ? <a className="underline" href={"mailto:" + selected.email}>{selected.email}</a>
                : "Email not listed."}
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm">
              <Link className="underline" href={detailPath(selected)}>Photos and reviews</Link>
              <Link className="underline" href={browsePath("/map", "", "", selected.slug)}>Find this branch on the map</Link>
              <a className="underline" href={selected.source}>{selected.listedBy || "Official hostel website"}</a>
            </div>
          </section>
        )}

        <section className="mt-8">
          <h2 className="font-display text-3xl">Before you visit</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Give the office your move-in date and say whether you need a single or shared room.
            Ask about the monthly rent, deposit and any admission documents. Confirm the branch entrance
            and visiting hours before you travel.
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
