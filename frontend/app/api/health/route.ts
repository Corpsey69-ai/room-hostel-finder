import { connection } from "next/server";
import { localApi } from "@/lib/auth/local-api";

export async function GET() {
  await connection();
  const result = await localApi("health");
  return Response.json(result, {
    status: result.ok ? 200 : result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
