import Link from "next/link";
import { loadResults } from "@/features/hostels/load-directory";
import { PakistanMap } from "@/features/hostels/pakistan-map";
import { browsePath, categoryLabel, cityParam, detailPath, directions, first, fullAddress, type Query } from "@/features/hostels/directory";
import { DirectoryUnavailable, Filters, GoogleRating, pageTitle, secondaryLink } from "@/features/hostels/components";

export const metadata = { title: "Pakistan hostel map" };
export const instant = false;
export default async function MapPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const category = first(query.category);
  const result = await loadResults(cityParam(query.city), category);
  if (!result) return <DirectoryUnavailable/>;
  const { hostels: matches, city } = result;
  const slug = first(query.hostel);
  const selected = matches.find(h => h.slug === slug);
  return <div className="container-x py-10 sm:py-14">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><h1 className={pageTitle}>Pakistan hostel map</h1><Link className={secondaryLink} href={browsePath("/properties",city,category)}>List view</Link></div>
    <Filters action="/map" list={matches} city={city} category={category}/>
    {result.unavailable && <p className="mt-4" role="status">Live map listings are temporarily unavailable.</p>}
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section>
        <PakistanMap key={[city, category, slug].join(":")} matches={matches} city={city} category={category} selected={selected}/>
        {selected ? <div className="mt-4"><h2 className="font-display text-3xl">{selected.name}</h2>
          <GoogleRating hostel={selected} />
          <p>{fullAddress(selected)}</p><p className="mt-1 text-sm text-muted-foreground">{selected.pin ? "Pin from the published listing." : "Map search uses the published address. Confirm the entrance with the hostel."}</p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm underline"><Link href={detailPath(selected)}>Hostel details</Link><a href={directions(selected)} target="_blank" rel="noreferrer">Get directions</a><Link href={browsePath("/map",city,category)}>Back to overview</Link></div></div> :
          <p className="mt-3 text-sm text-muted-foreground">{slug ? "This hostel is outside the current results. " : ""}{city ? "Select a hostel to see its address." : "Select a city on the map or choose a hostel from the list."}</p>}
      </section>
      <nav aria-label="Hostels on the map"><h2 className="mb-3 font-display text-3xl">Hostels{city && " in " + city}</h2>
        {matches.length ? matches.map(h => <Link key={h.slug} scroll={false} aria-current={selected?.slug === h.slug ? "location" : undefined} className="block border-t px-2 py-3 hover:bg-muted aria-[current=location]:bg-muted" href={browsePath("/map",city,category,h.slug)}>
          <span className="block font-medium">{h.name}</span><span className="text-sm text-muted-foreground">{h.area} · {h.city} · {categoryLabel(h.category)}</span>
        </Link>) : <p>No hostels match. <Link href="/map" className="underline">Clear filters</Link></p>}
      </nav>
    </div>
  </div>;
}
