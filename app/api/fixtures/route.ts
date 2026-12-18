import { NextRequest, NextResponse } from "next/server";
import { getFixtures } from "@/lib/espn";

export async function GET(request: NextRequest) {
  const league = request.nextUrl.searchParams.get("league") ?? "eng.1";
  const date = request.nextUrl.searchParams.get("date") ?? undefined;

  try {
    const fixtures = await getFixtures(league, date);
    return NextResponse.json({ league, date: date ?? null, fixtures });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to fetch ESPN fixtures." },
      { status: 502 }
    );
  }
}
