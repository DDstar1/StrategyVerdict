import { NextRequest, NextResponse } from "next/server";
import { getFixtures } from "@/lib/espn";
import { analyzeFixture } from "@/lib/strategies";
import type { AnalystId } from "@/lib/types";

export async function GET(request: NextRequest) {
  const eventId = request.nextUrl.searchParams.get("eventId");
  const league = request.nextUrl.searchParams.get("league") ?? "eng.1";
  const date = request.nextUrl.searchParams.get("date") ?? undefined;
  const analyst = request.nextUrl.searchParams.get("analyst") as AnalystId | null;

  if (!eventId) {
    return NextResponse.json({ error: "eventId is required" }, { status: 400 });
  }

  try {
    const fixtures = await getFixtures(league, date);
    const fixture = fixtures.find((item) => item.id === eventId);

    if (!fixture) {
      return NextResponse.json({ error: "Fixture not found in the selected ESPN scoreboard window." }, { status: 404 });
    }

    return NextResponse.json({
      fixture,
      verdicts: analyzeFixture(fixture, analyst ?? undefined)
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to analyze fixture." },
      { status: 502 }
    );
  }
}
