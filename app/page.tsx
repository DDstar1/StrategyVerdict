import { getFixtures } from "@/lib/espn";
import { analyzeFixture } from "@/lib/strategies";
import { generateSlip } from "@/lib/slip";
import type { Fixture } from "@/lib/types";

function confidenceClass(value: number) {
  if (value >= 75) return "confidence high";
  if (value >= 65) return "confidence medium";
  return "confidence";
}

export default async function Home() {
  let fixtures: Fixture[] = [];
  let error = "";

  try {
    fixtures = await getFixtures("eng.1");
  } catch (err) {
    error = err instanceof Error ? err.message : "Unable to load ESPN data.";
  }

  const slip = generateSlip(fixtures);

  return (
    <main>
      <header className="topbar">
        <div>
          <span className="eyebrow">STRATEGYVERDICT</span>
          <h1>Football research, compressed.</h1>
          <p className="lede">
            ESPN match data goes through transparent strategy rules. The system explains every pick
            instead of pretending an AI guessed the future.
          </p>
        </div>
        <div className="sourcePill">Source: ESPN · ENG.1</div>
      </header>

      {error ? <div className="error">{error}</div> : null}

      <section className="grid">
        <div className="matches">
          <div className="sectionHeading">
            <div>
              <span className="eyebrow">TODAY / NEXT FIXTURES</span>
              <h2>Analyst verdicts</h2>
            </div>
            <span>{fixtures.length} fixtures</span>
          </div>

          {fixtures.map((fixture) => {
            const verdicts = analyzeFixture(fixture);
            return (
              <article className="matchCard" key={fixture.id}>
                <div className="matchHeader">
                  <div>
                    <strong>{fixture.home.name}</strong>
                    <span> vs </span>
                    <strong>{fixture.away.name}</strong>
                  </div>
                  <time>{new Date(fixture.date).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}</time>
                </div>

                <div className="teams">
                  <div>{fixture.home.form || "No form"} <small>{fixture.home.record || ""}</small></div>
                  <div>{fixture.away.form || "No form"} <small>{fixture.away.record || ""}</small></div>
                </div>

                <div className="verdictGrid">
                  {verdicts.map((verdict) => (
                    <div className="verdict" key={verdict.analyst}>
                      <div className="verdictTop">
                        <div>
                          <span className="analyst">{verdict.analystName}</span>
                          <small>{verdict.style}</small>
                        </div>
                        <span className={confidenceClass(verdict.confidence)}>{verdict.confidence}%</span>
                      </div>
                      <h3>{verdict.pick}</h3>
                      <span className="market">{verdict.market}</span>
                      <ul>
                        {verdict.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <aside className="slip">
          <span className="eyebrow">AUTO SLIP</span>
          <h2>Best current signals</h2>
          <p className="muted">Highest-confidence analyst verdict per pre-match fixture, capped at four selections.</p>

          <div className="slipList">
            {slip.picks.map((pick, index) => (
              <div className="slipPick" key={pick.fixtureId}>
                <span className="number">{index + 1}</span>
                <div>
                  <strong>{pick.match}</strong>
                  <span>{pick.verdict.pick}</span>
                  <small>{pick.verdict.analystName} · {pick.verdict.confidence}% strategy score</small>
                </div>
              </div>
            ))}
          </div>

          <div className="combined">
            <span>Combined model score</span>
            <strong>{slip.estimatedCombinedConfidence}%</strong>
          </div>

          <p className="disclaimer">
            Research tool only. Strategy scores are not guaranteed win probabilities and this MVP does not place bets.
          </p>
        </aside>
      </section>
    </main>
  );
}
