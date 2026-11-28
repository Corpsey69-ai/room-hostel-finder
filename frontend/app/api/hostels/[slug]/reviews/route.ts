import { localApi } from "@/lib/auth/local-api";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) return new Response("Unknown hostel.", { status: 404 });
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && origin !== process.env.NEXT_PUBLIC_APP_URL &&
      origin !== "http://" + host && origin !== "https://" + host) {
    return new Response("Use the hostel listing to submit a review.", { status: 403 });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response("Invalid review form.", { status: 400 });
  }
  const result = await localApi("hostels/" + slug + "/reviews", {
    submissionId: form.get("submissionId"),
    author: form.get("author"),
    rating: Number(form.get("rating")),
    comment: form.get("comment"),
  });
  if (request.headers.get("accept")?.includes("application/json")) {
    return Response.json(result, { status: result.ok ? 200 : result.status });
  }
  const location = "/properties/" + slug + (result.ok ? "" : "?review=error") + "#reviews";
  return new Response(null, { status: 303, headers: { Location: location } });
}
