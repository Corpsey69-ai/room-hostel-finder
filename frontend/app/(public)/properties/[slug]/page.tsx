import Link from "next/link";
import { HostelPhoto } from "@/features/hostels/hostel-photo";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPinned, Navigation } from "lucide-react";
import { loadHostel } from "@/features/hostels/load-directory";
import { HostelReviews } from "@/features/hostels/reviews";
import { browsePath, categoryLabel, directions, fullAddress, phoneLink } from "@/features/hostels/directory";
import { DirectoryUnavailable, pageTitle, primaryLink, secondaryLink } from "@/features/hostels/components";

export const instant = false;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const hostel = await loadHostel(slug);
  return { title: hostel ? hostel.name + " · " + hostel.city : "Hostel details" };
}
export default async function HostelDetails({ params, searchParams }: Props & { searchParams: Promise<{ review?: string }> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const h = await loadHostel(slug);
  if (h === null) return <DirectoryUnavailable/>;
  if (!h) notFound();
  return (
    <article className="container-x py-10 sm:py-16">
      <Link href={browsePath("/properties", h.city)} className="inline-flex items-center gap-2 text-sm hover:underline"><ArrowLeft size={16}/> Hostels in {h.city}</Link>
      <p className="mb-2 mt-9 text-sm text-muted-foreground">{categoryLabel(h.category)} · {h.city}, Pakistan</p>
      <h1 className={pageTitle}>{h.name}</h1>
      <HostelPhoto name={h.name} photo={h.photo} />
      {h.gallery && <p className="mt-5 text-sm"><a className="underline" href={h.gallery}>View the operator’s photo gallery</a> · The gallery does not label photos by branch.</p>}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border p-6"><h2 className="font-display text-3xl">Location</h2><p className="my-4">{fullAddress(h)}</p><p className="text-muted-foreground">{h.description}</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href={browsePath("/map", "", "", h.slug)} className={primaryLink}><MapPinned size={16}/> Show on map</Link><a href={directions(h)} className={secondaryLink} target="_blank" rel="noreferrer"><Navigation size={16}/> Directions</a></div>
        </section>
        <section className="rounded-lg border bg-subtle p-6"><h2 className="font-display text-3xl">Contact</h2><p className="my-3 text-sm text-muted-foreground">{h.contact}</p>
          <p>{h.phone ? <a className="underline" href={phoneLink(h)}>{h.phone}{h.extension && " ext. " + h.extension}</a> : "Phone not listed"}</p>
          {h.whatsapp && <p className="mt-2"><a className="underline" href={"https://wa.me/" + h.whatsapp.replace(/\D/g, "")}>WhatsApp hostel</a></p>}
          <p className="mt-2 break-words">{h.email ? <a className="underline" href={"mailto:" + h.email}>{h.email}</a> : "Email not published on the contact page."}</p>
          <p className="mt-5 text-sm">Confirm rent, availability and visiting hours with the hostel.</p>
          <a className="mt-3 inline-block text-sm underline" href={h.source} target="_blank" rel="noreferrer">{h.listedBy || "Official hostel website"}</a>
        </section>
      </div>
      <Link className="mt-6 inline-block underline" href={"/compare?hostel=" + h.slug}>Compare this hostel</Link>
      <HostelReviews key={slug} hostel={h} submissionFailed={query.review === "error"} />
    </article>
  );
}
