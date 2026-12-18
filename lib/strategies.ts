import { AnalystId, Fixture, Verdict } from "./types";

function formPoints(form: string) {
  return form
    .toUpperCase()
    .split("")
    .reduce((total, result) => total + (result === "W" ? 3 : result === "D" ? 1 : 0), 0);
}

function parseRecord(record?: string) {
  const values = (record ?? "").split("-").map(Number);
  if (values.length < 3 || values.some(Number.isNaN)) {
    return { wins: 0, draws: 0, losses: 0, games: 0, winRate: 0 };
  }

  const [wins, draws, losses] = values;
  const games = wins + draws + losses;
  return { wins, draws, losses, games, winRate: games ? wins / games : 0 };
}

function clamp(value: number, min = 52, max = 88) {
  return Math.round(Math.max(min, Math.min(max, value)));
}

function sideLabel(fixture: Fixture, side: "home" | "away") {
  return side === "home" ? fixture.home.name : fixture.away.name;
}

function strongerSide(fixture: Fixture) {
  const homeForm = formPoints(fixture.home.form);
  const awayForm = formPoints(fixture.away.form);
  const homeRecord = parseRecord(fixture.home.record);
  const awayRecord = parseRecord(fixture.away.record);

  const homeScore = homeForm * 2 + homeRecord.winRate * 20 + 2;
  const awayScore = awayForm * 2 + awayRecord.winRate * 20;

  return {
    side: homeScore >= awayScore ? ("home" as const) : ("away" as const),
    homeForm,
    awayForm,
    homeRecord,
    awayRecord,
    gap: Math.abs(homeScore - awayScore)
  };
}

function gerard(fixture: Fixture): Verdict {
  const strength = strongerSide(fixture);
  const side = strength.side;
  const team = sideLabel(fixture, side);
  const form = side === "home" ? fixture.home.form : fixture.away.form;
  const record = side === "home" ? fixture.home.record : fixture.away.record;
  const confidence = clamp(61 + strength.gap * 1.25 + (form.includes("W") ? 3 : 0), 58, 84);

  return {
    analyst: "gerard",
    analystName: "Gerard",
    style: "Conservative",
    market: "Double Chance",
    pick: side === "home" ? `${team} or Draw` : `${team} or Draw`,
    confidence,
    reasons: [
      `${team} grades stronger on recent-form points.`,
      record ? `Season record available from ESPN: ${record}.` : "Season record is not available for this fixture.",
      "Double chance is used instead of a straight win to reduce variance."
    ],
    warning: "Confidence is a strategy score, not a guaranteed probability of winning."
  };
}

function tasha(fixture: Fixture): Verdict {
  const home = formPoints(fixture.home.form);
  const away = formPoints(fixture.away.form);
  const side = home >= away ? ("home" as const) : ("away" as const);
  const team = sideLabel(fixture, side);
  const lead = Math.abs(home - away);
  const confidence = clamp(57 + lead * 2.1, 55, 82);

  return {
    analyst: "tasha",
    analystName: "Tasha",
    style: "Form Analyst",
    market: "Result Lean",
    pick: `${team} lean`,
    confidence,
    reasons: [
      `${fixture.home.name} recent form: ${fixture.home.form || "N/A"}.`,
      `${fixture.away.name} recent form: ${fixture.away.form || "N/A"}.`,
      `${team} has the stronger weighted recent-form score.`
    ],
    warning: "This verdict intentionally ignores information ESPN has not supplied."
  };
}

function bob(fixture: Fixture): Verdict {
  const strength = strongerSide(fixture);
  const side = strength.side;
  const team = sideLabel(fixture, side);
  const teamForm = side === "home" ? fixture.home.form : fixture.away.form;
  const draws = (teamForm.match(/D/g) ?? []).length;
  const wins = (teamForm.match(/W/g) ?? []).length;
  const confidence = clamp(58 + wins * 3 + Math.max(0, 3 - draws), 56, 83);

  return {
    analyst: "bob",
    analystName: "Bob",
    style: "Pattern Hunter",
    market: "Double Chance",
    pick: `${team} or Draw`,
    confidence,
    reasons: [
      `${team} shows ${wins} win(s) and ${draws} draw(s) in the supplied recent-form string.`,
      "The engine prefers repeatable streak information over unsupported narrative assumptions.",
      "Head-to-head will be added as a separate ESPN enrichment step rather than fabricated here."
    ],
    warning: "Pattern repetition does not make the next result certain."
  };
}

export const analystIds: AnalystId[] = ["gerard", "tasha", "bob"];

export function analyzeFixture(fixture: Fixture, analyst?: AnalystId): Verdict[] {
  const verdicts = [gerard(fixture), tasha(fixture), bob(fixture)];
  return analyst ? verdicts.filter((item) => item.analyst === analyst) : verdicts;
}
