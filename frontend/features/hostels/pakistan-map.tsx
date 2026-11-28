"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import "maplibre-gl/dist/maplibre-gl.css";
import { browsePath, cityCentres, detailPath, fullAddress, type Hostel } from "./directory";

const mapStyle = "https://tiles.openfreemap.org/styles/liberty";
type Pin = NonNullable<Hostel["pin"]>;

// Directory pins use latitude first. MapLibre uses longitude first.
function lngLat([latitude, longitude]: Pin): [number, number] {
  return [longitude, latitude];
}

export function PakistanMap({ matches, city, category, selected }: {
  matches: Hostel[]; city: string; category: string; selected?: Hostel;
}) {
  const container = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [mapFailed, setMapFailed] = useState(false);
  const cityCentre = Object.hasOwn(cityCentres, city) ? cityCentres[city] : undefined;
  const showEmbed = mapFailed || (!!selected && !selected.pin)
    || (!!city && !cityCentre && !matches.some(hostel => hostel.pin));

  useEffect(() => {
    const element = container.current;
    if (!element || showEmbed) return;
    let disposed = false;
    let map: import("maplibre-gl").Map | undefined;
    let resize: ResizeObserver | undefined;
    let timeout: number | undefined;
    const showBackupMap = () => { if (!disposed) setMapFailed(true); };

    void import("maplibre-gl").then(({ default: gl }) => {
      if (disposed) return;
      const view = new gl.Map({
        container: element, style: mapStyle, center: [69.3, 30.4], zoom: 4,
        minZoom: 2, maxZoom: 18, scrollZoom: false, dragRotate: false, touchPitch: false,
      });
      map = view;
      view.touchZoomRotate.disableRotation();
      view.addControl(new gl.NavigationControl({ showCompass: false }), "top-left");

      function marker(pin: Pin, label: string, href: string) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "group z-0 grid size-8 cursor-pointer place-items-center hover:z-10 focus-visible:z-10";
        button.title = label;
        button.setAttribute("aria-label", label);
        const dot = document.createElement("span");
        dot.className = "size-[19px] rounded-full border-[3px] border-accent-foreground bg-accent ring-1 ring-accent";
        const caption = document.createElement("span");
        caption.textContent = label;
        caption.className = "pointer-events-none absolute bottom-full left-1/2 w-max max-w-52 -translate-x-1/2 rounded bg-card px-2 py-1 text-center text-xs text-foreground shadow";
        if (!selected) caption.classList.add("invisible", "group-hover:visible", "group-focus-visible:visible");
        button.append(dot, caption);
        button.addEventListener("click", () => router.push(href, { scroll: false }));
        new gl.Marker({ element: button }).setLngLat(lngLat(pin)).addTo(view);
      }

      if (selected?.pin) {
        view.jumpTo({ center: lngLat(selected.pin), zoom: 15 });
        marker(selected.pin, selected.name, detailPath(selected));
      } else if (city) {
        const bounds = new gl.LngLatBounds();
        if (cityCentre) bounds.extend(lngLat(cityCentre));
        for (const hostel of matches) {
          if (!hostel.pin) continue;
          bounds.extend(lngLat(hostel.pin));
          marker(hostel.pin, hostel.name, browsePath("/map", city, category, hostel.slug));
        }
        view.fitBounds(bounds, { padding: 46, maxZoom: 12, duration: 0 });
      } else {
        view.fitBounds([[60.8, 23.8], [77.2, 37.1]], { padding: 12, duration: 0 });
        for (const place of new Set(matches.map(hostel => hostel.city))) {
          const point = Object.hasOwn(cityCentres, place) ? cityCentres[place]
            : matches.find(hostel => hostel.city === place && hostel.pin)?.pin;
          if (point) marker(point, place, browsePath("/map", place, category));
        }
      }

      // A style can load even when its vector tiles are unreachable.
      timeout = window.setTimeout(showBackupMap, 30_000);
      view.on("sourcedata", function onTile(event) {
        if (event.source.type === "vector" && event.tile?.state === "loaded") {
          window.clearTimeout(timeout);
          view.off("sourcedata", onTile);
        }
      });
      view.on("error", () => { if (!view.getStyle()?.sources) showBackupMap(); });
      resize = new ResizeObserver(() => view.resize());
      resize.observe(element);
    }).catch(showBackupMap);

    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      resize?.disconnect();
      map?.remove();
    };
  }, [matches, city, cityCentre, category, selected, showEmbed, router]);

  if (showEmbed) {
    const query = selected
      ? selected.pin?.join(",") ?? selected.name + ", " + fullAddress(selected)
      : [city, "Pakistan"].filter(Boolean).join(", ");
    const params = new URLSearchParams({ q: query, z: selected ? "16" : city ? "12" : "5", output: "embed" });
    return <div>
      <iframe title={"Map search for " + (selected?.name || city || "Pakistan")} className="h-[440px] w-full rounded-lg border sm:h-[560px]" referrerPolicy="strict-origin-when-cross-origin" src={"https://maps.google.com/maps?" + params}/>
      {mapFailed && <p role="status" className="mt-2 text-sm text-muted-foreground">Showing Google Maps. Choose a hostel from the list to see its location.</p>}
    </div>;
  }
  return <div ref={container} aria-label={selected ? selected.name + " map" : "Interactive hostel map of Pakistan"} className="isolate h-[440px] rounded-lg border bg-muted sm:h-[560px]"/>;
}
