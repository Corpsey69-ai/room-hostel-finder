"use client";

import { useId, useRef } from "react";
import { Search, X } from "lucide-react";
import { Input, Label } from "@/components/ui/field";

export function CitySearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label="Search accommodation" aria-controls={id}
        className="inline-flex h-9 items-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-muted lg:border lg:px-3"
        onClick={() => { dialog.current?.showModal(); input.current?.focus(); }}>
        <Search size={17} aria-hidden="true" /><span className="hidden lg:inline">Search</span>
      </button>
      <dialog id={id} aria-labelledby={id + "-title"} ref={dialog}
        className="fixed inset-0 m-auto w-[min(92vw,30rem)] rounded-lg border bg-background p-6 text-foreground shadow-xl backdrop:bg-black/45">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id={id + "-title"} className="font-display text-3xl">Find a hostel in Pakistan</h2>
          <button type="button" aria-label="Close search" className="rounded-md p-2 hover:bg-muted" onClick={() => dialog.current?.close()}><X size={18} /></button>
        </div>
        <form action="/properties" method="get" role="search">
          <Label htmlFor={id + "-city"}>City or town</Label>
          <Input id={id + "-city"} ref={input} name="city" type="search" placeholder="e.g. Quetta" required maxLength={80} />
          <button className="mt-4 rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground" type="submit">Search hostels</button>
        </form>
      </dialog>
    </>
  );
}
