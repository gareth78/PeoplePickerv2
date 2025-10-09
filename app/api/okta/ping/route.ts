import { NextResponse } from "next/server";
import { fetchOktaUsers } from "@/lib/okta";
import { FetchError } from "@/lib/fetcher";

export async function GET() {
  const started = performance.now();
  try {
    const { ms } = await fetchOktaUsers({ limit: 1 });
    return NextResponse.json({
      ok: true,
      status: 200,
      ms,
      ts: new Date().toISOString(),
    });
  } catch (error) {
    const elapsed = performance.now() - started;
    const status = error instanceof FetchError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        ok: false,
        status,
        ms: elapsed,
        ts: new Date().toISOString(),
        error: message,
      },
      { status }
    );
  }
}
