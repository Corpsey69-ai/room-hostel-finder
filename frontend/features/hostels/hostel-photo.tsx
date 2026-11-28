"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Hostel } from "./directory";

type Props = Pick<Hostel, "name" | "photo"> & { href?: string };

export function HostelPhoto({ name, photo, href }: Props) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!photo || photo.src === failedSrc) {
    return <p className={href ? "text-xs text-muted-foreground" : "mt-6 text-sm text-muted-foreground"}>Hostel photo unavailable</p>;
  }
  const frame = "relative block aspect-[2/1] overflow-hidden rounded-md bg-subtle";
  const picture = (
    <Image key={photo.src} src={photo.src} alt={photo.alt} fill
      sizes={href ? "(min-width: 1280px) 32vw, (min-width: 768px) 50vw, 100vw" : "(max-width: 768px) 100vw, 768px"}
      className="object-contain" onError={() => setFailedSrc(photo.src)} />
  );
  if (href) return (
    <Link href={href} aria-label={"View " + name} className={frame}>
      {picture}
      {photo.caption && <span className="absolute bottom-2 left-2 rounded bg-background px-2 py-1 text-xs text-foreground">{photo.caption}</span>}
    </Link>
  );
  return (
    <figure className="mt-6 max-w-3xl">
      <div className={frame}>{picture}</div>
      <figcaption className="mt-2 text-sm text-muted-foreground">
        {photo.caption && <>{photo.caption} · </>}Photo from <a className="underline" href={photo.source}>{photo.credit}</a>
      </figcaption>
    </figure>
  );
}
