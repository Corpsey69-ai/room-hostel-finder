import { randomUUID } from "node:crypto";
import { localApi } from "@/lib/auth/local-api";
import { GoogleRating, primaryLink } from "./components";
import type { Hostel } from "./directory";
import { ReviewForm } from "./review-form";

type Review = { id: number; author: string; rating: number; comment: string; created_at: string };
const dates = new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeZone: "Asia/Karachi" });

export async function HostelReviews({ hostel, submissionFailed }: { hostel: Hostel; submissionFailed: boolean }) {
  const result = await localApi<{ reviews: Review[] }>("hostels/" + hostel.slug + "/reviews");
  const reviews = result.ok ? result.reviews : [];
  const count = reviews.length;
  const average = count ? (reviews.reduce((total, review) => total + review.rating, 0) / count).toFixed(1) : null;
  const published = hostel.publishedReview;

  return (
    <section id="reviews" className="mt-10 scroll-mt-8 rounded-lg border bg-card p-6">
      <h2 className="font-display text-3xl">Hostel reviews</h2>
      <div className="mt-3"><GoogleRating hostel={hostel} showDate /></div>
      {published && (
        <div className="mt-4 max-w-2xl">
          <h3 className="font-medium">Published feedback</h3>
          <p className="mt-1 text-muted-foreground">{published.summary}</p>
          <a className="mt-2 inline-block text-sm underline" href={published.source}>Read the source · {published.publisher}</a>
        </div>
      )}
      <div className="mt-5 border-t pt-5">
        <h3 className="font-medium">Reviews from this directory</h3>
        {!result.ok ? <p role="status">Reviews could not be loaded. Refresh to try again.</p> : (
          <>
            <p className="mt-1 text-sm text-muted-foreground">{count ? average + " out of 5 · " + count + (count === 1 ? " review" : " reviews") : "Be the first to review this hostel here."}</p>
            {count > 0 && <ul className="mt-4 max-w-2xl divide-y">{reviews.map(review => (
              <li key={review.id} className="space-y-1 py-3">
                <p className="break-words font-medium">{review.author} · {review.rating} out of 5</p>
                <time className="text-xs text-muted-foreground" dateTime={review.created_at}>{dates.format(new Date(review.created_at))}</time>
                <p className="whitespace-pre-wrap break-words">{review.comment}</p>
              </li>
            ))}</ul>}
            {submissionFailed && <p role="alert" className="mt-4">Your review could not be published. Check your display name, rating and comment, then try again.</p>}
            <ReviewForm slug={hostel.slug} submissionId={randomUUID()} buttonClass={primaryLink} />
          </>
        )}
      </div>
    </section>
  );
}
