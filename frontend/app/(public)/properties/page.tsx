import Link from "next/link";
import { MapPinned } from "lucide-react";
import { loadResults } from "@/features/hostels/load-directory";
import { browsePath, cityParam, first, type Query } from "@/features/hostels/directory";
import { DirectoryUnavailable, Filters, HostelCard, pageTitle, secondaryLink } from "@/features/hostels/components";

export const metadata = { title: "Hostels in Pakistan" };
export const instant = false;

export default async function HostelDirectory({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const category = first(query.category);
  const result = await loadResults(cityParam(query.city), category);
  if (!result) return <DirectoryUnavailable/>;
  const { city } = result;
  const matches = [...result.hostels].sort((a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)));
  return (
    <div className="container-x py-10 sm:py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><h1 className={pageTitle}>Hostels in Pakistan</h1><Link href={browsePath("/map", city, category)} className={secondaryLink}><MapPinned size={16}/> Map view</Link></div>
      <Filters action="/properties" list={matches} city={city} category={category}/>
      <p className="my-5 text-sm text-muted-foreground">{matches.length === 25 && city ? "Showing 25 hostels" : matches.length + (matches.length === 1 ? " hostel" : " hostels")}{city && " in " + city}</p>
      {result.unavailable && <p role="status" className="mb-5">Some listing sources are temporarily unavailable.{matches.length > 0 ? " Showing the contacts available." : " Please try this city again."}</p>}
      {matches.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{matches.map(h => <HostelCard key={h.slug} hostel={h}/>)}</div> :
        !result.unavailable && <p>{result.invalid ? "Enter a valid Pakistani city and hostel type." : "No matching listings were found. Try another spelling or a nearby city."}</p>}
    </div>
  );
}
