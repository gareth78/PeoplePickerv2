import { NextResponse } from "next/server";
import { fetchOktaUsers } from "@/lib/okta";
import { FetchError } from "@/lib/fetcher";

export async function GET() {
  try {
    const { items } = await fetchOktaUsers({ limit: 5 });
    return NextResponse.json({
      items,
      count: items.length,
    });
  } catch (error) {
    const status = error instanceof FetchError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        items: [],
        count: 0,
        error: message,
      },
      { status }
    );
  }
}
