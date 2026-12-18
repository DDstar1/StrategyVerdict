import { Fixture, GeneratedSlip } from "./types";
import { analyzeFixture } from "./strategies";

export function generateSlip(fixtures: Fixture[], maxPicks = 4): GeneratedSlip {
  const picks = fixtures
    .filter((fixture) => fixture.status === "pre")
    .map((fixture) => {
      const verdict = analyzeFixture(fixture)
        .sort((a, b) => b.confidence - a.confidence)[0];

      return {
        fixtureId: fixture.id,
        match: `${fixture.home.name} vs ${fixture.away.name}`,
        verdict
      };
    })
    .filter((pick) => pick.verdict)
    .sort((a, b) => b.verdict.confidence - a.verdict.confidence)
    .slice(0, maxPicks);

  const combined = picks.length
    ? picks.reduce((acc, pick) => acc * (pick.verdict.confidence / 100), 1) * 100
    : 0;

  return {
    picks,
    estimatedCombinedConfidence: Math.round(combined)
  };
}
