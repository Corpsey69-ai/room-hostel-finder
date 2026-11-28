"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Input, Label, Select, Textarea } from "@/components/ui/field";

export function ReviewForm({ slug, submissionId, buttonClass }: { slug: string; submissionId: string; buttonClass: string }) {
  const [id] = useState(submissionId);
  const [state, setState] = useState({ ok: false, message: "" });
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    try {
      const response = await fetch(form.action, {
        method: "POST", headers: { Accept: "application/json" }, body: new FormData(form),
      });
      const result = await response.json();
      if (response.ok && result.ok) {
        setState({ ok: true, message: "Your review has been published." });
        router.refresh();
      } else {
        setState({ ok: false, message: result.error || "Your review could not be published. Please try again." });
      }
    } catch {
      setState({ ok: false, message: "Could not reach the review service. Please try again." });
    } finally {
      setPending(false);
    }
  }

  if (state.ok) return <p role="status" className="mt-6">{state.message}</p>;
  return (
    <form method="post" action={"/api/hostels/" + slug + "/reviews"} onSubmit={submit} className="mt-6 max-w-xl space-y-4">
      <input type="hidden" name="submissionId" value={id} />
      <h3 className="font-display text-2xl">Write a review</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="review-author">Public display name</Label>
          <Input id="review-author" name="author" required maxLength={60} />
        </div>
        <div>
          <Label htmlFor="review-rating">Rating</Label>
          <Select id="review-rating" name="rating" required defaultValue="">
            <option disabled value="">Choose a rating</option>
            {[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} out of 5</option>)}
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="review-comment">How was your experience at this hostel?</Label>
        <Textarea id="review-comment" name="comment" required maxLength={1000} />
      </div>
      {state.message && <p role="alert" className="text-sm">{state.message}</p>}
      <button type="submit" className={buttonClass} disabled={pending}>{pending ? "Publishing…" : "Publish review"}</button>
    </form>
  );
}
