import { Fixture, TeamSnapshot } from "./types";

const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/soccer";

function normalizeTeam(raw: any): TeamSnapshot {
  const record = raw.records?.find((r: any) => r.type === "total")?.summary
    ?? raw.records?.[0]?.summary;

  return {
    id: String(raw.team?.id ?? raw.id ?? ""),
    name: raw.team?.displayName ?? raw.team?.name ?? "Unknown team",
    abbreviation: raw.team?.abbreviation ?? "",
    logo: raw.team?.logo,
    form: raw.form ?? "",
    record
  };
}

export async function getFixtures(
  league = "eng.1",
  date?: string
): Promise<Fixture[]> {
  const query = date ? `?dates=${date.replaceAll("-", "")}` : "";
  const url = `${ESPN_BASE}/${league}/scoreboard${query}`;

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      "accept": "application/json,text/plain,*/*",
      "user-agent": "StrategyVerdict/0.1 (+https://github.com/DDstar1/StrategyVerdict)"
    }
  });

  if (!response.ok) {
    throw new Error(`ESPN returned ${response.status}`);
  }

  const data = await response.json();
  const leagueName = data.leagues?.[0]?.name ?? league;

  return (data.events ?? []).map((event: any) => {
    const competition = event.competitions?.[0] ?? {};
    const competitors = competition.competitors ?? [];
    const homeRaw = competitors.find((c: any) => c.homeAway === "home") ?? competitors[0];
    const awayRaw = competitors.find((c: any) => c.homeAway === "away") ?? competitors[1];

    return {
      id: String(event.id),
      league,
      leagueName,
      date: event.date,
      status: competition.status?.type?.state ?? "pre",
      venue: competition.venue?.fullName,
      home: normalizeTeam(homeRaw ?? {}),
      away: normalizeTeam(awayRaw ?? {})
    } satisfies Fixture;
  });
}

export async function getFixtureById(
  eventId: string,
  league = "eng.1",
  date?: string
): Promise<Fixture | undefined> {
  const fixtures = await getFixtures(league, date);
  return fixtures.find((fixture) => fixture.id === eventId);
}
