import Link from "next/link";
import { Select, Label } from "@/components/ui/field";
import { loadDirectory } from "@/features/hostels/load-directory";
import { categoryLabel, detailPath, fullAddress, phoneLink, type Query } from "@/features/hostels/directory";
import { DirectoryUnavailable, GoogleRating, pageTitle, primaryLink } from "@/features/hostels/components";

export const metadata = { title: "Compare hostels" };
export const instant = false;
export default async function Compare({ searchParams }: { searchParams: Promise<Query> }) {
  const [list, query] = await Promise.all([loadDirectory(), searchParams]);
  if (!list) return <DirectoryUnavailable/>;
  const requested = Array.isArray(query.hostel) ? query.hostel : [query.hostel ?? ""];
  const selected = [...new Set(requested)].map(value => list.find(h => h.slug === value)).filter(h => h !== undefined).slice(0, 3);
  return <div className="container-x py-12"><h1 className={pageTitle}>Compare hostels</h1><p className="mt-3 text-muted-foreground">Choose up to three hostels to compare ratings, locations and contacts.</p>
    <form action="/compare" className="my-7 flex flex-wrap items-end gap-4">
      {[0,1,2].map(i => <div key={i} className="min-w-48 flex-1"><Label htmlFor={"hostel-"+i}>Hostel {i+1}</Label><Select id={"hostel-"+i} name="hostel" defaultValue={selected[i]?.slug ?? ""}><option value="">Choose a hostel</option>{list.map(h => <option key={h.slug} value={h.slug}>{h.name} · {h.city}</option>)}</Select></div>)}
      <button className={primaryLink}>Compare</button></form>
    <div className="grid gap-4 md:grid-cols-3">{selected.map(h => <article key={h.slug} className="rounded-lg border p-5">
      <h2 className="font-display text-2xl"><Link className="underline" href={detailPath(h)}>{h.name}</Link></h2>
      <p className="my-3 text-sm text-muted-foreground">{categoryLabel(h.category)} · {h.city}</p>
      <GoogleRating hostel={h} />
      <p>{fullAddress(h)}</p><p className="my-3 text-sm">{h.description}</p>
      <p>{h.phone ? <a className="underline" href={phoneLink(h)}>{h.phone}{h.extension && " ext. " + h.extension}</a> : "Phone not listed"}</p>
      <p className="break-words">{h.email ? <a className="underline" href={"mailto:"+h.email}>{h.email}</a> : "Email not published"}</p>
    </article>)}</div></div>;
}
