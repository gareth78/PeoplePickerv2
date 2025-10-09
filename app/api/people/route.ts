import { NextRequest, NextResponse } from "next/server";
import { fetchOktaUsers } from "@/lib/okta";
import { FetchError } from "@/lib/fetcher";
import { getCached, setCached } from "@/lib/cache";

const CACHE_TTL = 60 * 1000;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query") ?? "").trim();
  const cursor = searchParams.get("cursor");

  if (!query) {
    return NextResponse.json({ items: [], nextCursor: null });
  }

  const cacheKey = JSON.stringify({ query: query.toLowerCase(), cursor });
  const cached = getCached<{ items: Awaited<ReturnType<typeof fetchOktaUsers>>["items"]; nextCursor: string | null }>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const { items, nextCursor } = await fetchOktaUsers({ query, cursor, limit: 10 });
    const payload = { items, nextCursor };
    setCached(cacheKey, payload, CACHE_TTL);
    return NextResponse.json(payload);
  } catch (error) {
    const status = error instanceof FetchError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        items: [],
        nextCursor: null,
        error: message,
      },
      { status }
    );
  }
}
