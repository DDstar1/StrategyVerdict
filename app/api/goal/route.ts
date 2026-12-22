import { questions, type GoalAnswer } from "@/lib/questions";

type Match = {
  id: string;
  homeTeamName: string;
  awayTeamName: string;
  homeTeamScore: number | string | null;
  awayTeamScore: number | string | null;
  leagueName: string;
  countryName: string;
  kickoffUtc: string;
  matchStatus: string;
  matchMinute?: string;
};

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("question");
  if (!questions.some(q => q.id === id)) return error("Unknown question.", 400);
  const key = process.env.GOAL_COM_API_KEY;
  if (!key) return error("Goal API is not configured on this server.", 503);

  const now = new Date();
  const selectedDate = new Date(now);
  selectedDate.setUTCDate(selectedDate.getUTCDate() + (id === "tomorrow" ? 1 : id === "yesterday" ? -1 : 0));
  const date = selectedDate.toISOString().slice(0, 10);
  const path = id === "live" ? "live" : "date/" + date;
  const source = "https://api.goal-api.com/v1/fixtures/" + path;
  const matches = new Map<string, Match>();
  let partial = false;
  try {
    // Bound the number of upstream calls on busy match days.
    const signal = AbortSignal.timeout(15000);
    for (let page = 0; page < 5; page++) {
      const url = new URL(source);
      if (id !== "live") {
        url.searchParams.set("limit", "100");
        url.searchParams.set("offset", String(matches.size));
      }
      const response = await fetch(url, {
        headers: { Authorization: "Bearer " + key },
        next: { revalidate: id === "live" ? 30 : 120 },
        signal,
      });
      if (response.status === 429) return error("Goal API request limit reached. Try again later.", 429);
      if (!response.ok) return error("Goal API returned HTTP " + response.status + ".", 502);
      const body = await response.json();
      if (!body.success || !Array.isArray(body.data)) throw new Error();
      const before = matches.size;
      for (const match of body.data) matches.set(match.id, match);
      partial = Boolean(body.pagination?.hasMore);
      if (!partial || matches.size === before) break;
    }
    const rows = [...matches.values()]
      .filter(m => {
        if (id === "live" || id === "today" || id === "tomorrow") return true;
        if (id === "next") return m.matchStatus === "SCHEDULED" && Date.parse(m.kickoffUtc) > now.getTime();
        if (m.matchStatus !== "FINISHED") return false;
        if (id === "draws" || id === "goals") {
          if (m.homeTeamScore == null || m.awayTeamScore == null) return false;
          const home = Number(m.homeTeamScore), away = Number(m.awayTeamScore);
          return id === "draws" ? home === away : home + away >= 3;
        }
        return true;
      })
      .sort((a,b) => (id === "results" ? -1 : 1) * (Date.parse(a.kickoffUtc) - Date.parse(b.kickoffUtc)))
      .map(m => {
        const score = m.homeTeamScore == null || m.awayTeamScore == null
          ? "vs" : m.homeTeamScore + "–" + m.awayTeamScore;
        const status = m.matchStatus === "SCHEDULED" ? (m.kickoffUtc ? m.kickoffUtc.slice(11,16) + " UTC" : "Time unavailable")
          : m.matchStatus === "FINISHED" ? "FT" : m.matchStatus === "HALF_TIME" ? "HT"
          : m.matchMinute ? m.matchMinute + "′" : m.matchStatus.replaceAll("_"," ");
        return {
          id: m.id,
          match: [m.homeTeamName, id === "next" ? "vs" : score, m.awayTeamName].join(" "),
          detail: [status, m.leagueName, m.countryName].filter(Boolean).join(" · "),
        };
      });
    return Response.json({ source, checked: now.toISOString(), rows, partial } satisfies GoalAnswer);
  } catch {
    return error("Couldn’t load Goal API data. Please try again.", 502);
  }
}
