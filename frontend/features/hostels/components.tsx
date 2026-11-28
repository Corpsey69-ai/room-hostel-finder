import Link from "next/link";
import { HostelPhoto } from "./hostel-photo";
import { ArrowUpRight, MapPin, Phone, Star } from "lucide-react";
import { Input, Select, Label } from "@/components/ui/field";
import { categoryLabel, cityCentres, detailPath, fullAddress, phoneLink, type Hostel } from "./directory";

export const primaryLink = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover";
export const secondaryLink = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-muted";
export const pageTitle = "font-display text-5xl leading-tight sm:text-6xl";

const ratingDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export function GoogleRating({ hostel, showDate = false }: { hostel: Hostel; showDate?: boolean }) {
  const rating = hostel.googleRating;
  if (!rating) return <p className="text-sm text-muted-foreground">Google Maps rating unavailable</p>;
  const checked = ratingDate.format(new Date(rating.checkedOn));
  return (
    <div className="text-sm">
      <a href={`https://www.google.com/maps?cid=${rating.cid}`} target="_blank" rel="noreferrer"
        title={`Google Maps rating for ${hostel.name}, checked ${checked}`}
        className="inline-flex flex-wrap items-center gap-x-1.5 hover:underline">
        <Star size={15} fill="currentColor" aria-hidden="true" />
        <strong>{rating.score.toFixed(1)}/5</strong>
        <span>Google Maps · {rating.count.toLocaleString("en-GB")} {rating.count === 1 ? "review" : "reviews"}</span>
      </a>
      {showDate && <p className="mt-1 text-xs text-muted-foreground">Checked <time dateTime={rating.checkedOn}>{checked}</time></p>}
    </div>
  );
}

export function DirectoryUnavailable() {
  return <section className="container-x py-16" role="status"><h1 className={pageTitle}>Directory unavailable</h1><p className="mt-4">Start the local backend and refresh this page to load the hostel directory.</p></section>;
}
export function Filters({ action, list, city, category }: { action: string; list: Hostel[]; city: string; category: string }) {
  const cities = [...new Set([...Object.keys(cityCentres), ...list.map(h => h.city)])].sort();
  return (
    <form action={action} method="get" className="flex flex-wrap items-end gap-3 rounded-lg border bg-subtle p-4">
      <div className="min-w-40 flex-1"><Label htmlFor="city">City</Label>
        <Input id="city" name="city" type="search" defaultValue={city} key={city} list="pakistan-cities" maxLength={80} placeholder="Enter any city or town" />
        <datalist id="pakistan-cities">{cities.map(c => <option key={c} value={c} />)}</datalist></div>
      <div className="min-w-40 flex-1"><Label htmlFor="category">Hostel type</Label>
        <Select id="category" name="category" defaultValue={category} key={category}><option value="">Boys and girls</option>
          <option value="boys-hostel">Boys hostels</option><option value="girls-hostel">Girls hostels</option>
          {category && !["boys-hostel", "girls-hostel"].includes(category) && <option value={category}>{category}</option>}
        </Select></div>
      <button className={primaryLink}>Apply filters</button>
      {(city || category) && <Link href={action} className={secondaryLink}>Clear</Link>}
    </form>
  );
}
export function HostelCard({ hostel: h }: { hostel: Hostel }) {
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      <HostelPhoto name={h.name} photo={h.photo} href={detailPath(h)} />
      <p className="text-xs font-medium tracking-wide text-muted-foreground">{h.city} · {categoryLabel(h.category)}</p>
      <h2 className="font-display text-3xl leading-tight"><Link className="hover:underline" href={detailPath(h)}>{h.name}</Link></h2>
      <GoogleRating hostel={h} />
      <p className="flex flex-1 items-start gap-2 text-sm text-muted-foreground"><MapPin size={16} className="mt-0.5 shrink-0" />{fullAddress(h)}</p>
      <div className="space-y-1 break-words text-sm">
        {h.email ? <a className="underline" href={"mailto:" + h.email}>{h.email}</a> : <p className="text-muted-foreground">Email not listed</p>}
        {h.whatsapp && <p><a className="underline" href={"https://wa.me/" + h.whatsapp.replace(/\D/g, "")}>WhatsApp hostel</a></p>}
        {h.listedBy && <p><a className="text-muted-foreground underline" href={h.source}>{h.listedBy}</a></p>}
      </div>
      <Link className="w-fit text-sm underline" href={detailPath(h) + "#reviews"}>Hostel reviews</Link>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
        {h.phone ? <a href={phoneLink(h)} className="flex items-center gap-2 hover:underline"><Phone size={15}/>{h.phone}{h.extension && " ext. " + h.extension}</a> : <span>Phone not listed</span>}
        <Link className="inline-flex items-center gap-1 font-medium hover:underline" href={detailPath(h)}>Details <ArrowUpRight size={15}/></Link>
      </div>
    </article>
  );
}
