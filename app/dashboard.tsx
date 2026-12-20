"use client";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/manrope/index.css";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ChartNoAxesCombined,
  Radar,
  ArrowUpRight,
  ArrowUp,
  ChevronUp,
  MessagesSquare,
  House,
  Ticket,
  ArrowRight,
  Activity,
  Volleyball,
} from "lucide-react";
import { analyzeFixture } from "@/lib/strategies";
import { generateSlip } from "@/lib/slip";
import type { Fixture, Verdict } from "@/lib/types";

const analysts = [
  {
    id: "gerard",
    name: "Gerard",
    icon: ShieldCheck,
    title: "Conservative",
    bio: "I compare recent form and cover the draw with a double chance pick.",
  },
  {
    id: "tasha",
    name: "Tasha",
    icon: ChartNoAxesCombined,
    title: "Form analyst",
    bio: "I weigh recent results to see which team has the edge for a win.",
  },
  {
    id: "bob",
    name: "Bob",
    icon: Radar,
    title: "Pattern hunter",
    bio: "I look for winning streaks and draw patterns to find double chance picks.",
  },
] as const;
type Analyst = (typeof analysts)[number];
function Badge({ person: p }: { person: Analyst }) {
  return (
    <span className={"badge " + p.id}>
      <p.icon size={25} />
    </span>
  );
}
function Result({ v }: { v: Verdict }) {
  return (
    <div className="result">
      <small>
        {v.analystName} · {v.market}
      </small>
      <h3>{v.pick}</h3>
      <b>{v.confidence}% strategy score</b>
      {v.reasons.map((r) => (
        <p key={r}>{r}</p>
      ))}
    </div>
  );
}
const label = (f: Fixture) => f.home.name + " vs " + f.away.name;
type Props = {
  fixtures: Fixture[] | null;
  chat: boolean;
  profile: string;
  match: string;
};
export default function Dashboard({ fixtures, chat, profile, match }: Props) {
  const games = fixtures ?? [];
  const empty = fixtures
    ? "No Premier League fixtures listed."
    : "ESPN fixtures are unavailable right now.";
  const slip = generateSlip(games);
  return (
    <>
      <header>
        <nav>
          <Link className="brand" href="/">
            <i>SV</i>Strategy<span>Verdict</span>
          </Link>
          <Link className={!chat ? "active" : ""} href="/">
            <House /> Home
          </Link>
          <Link className={chat ? "active" : ""} href="/chat">
            <MessagesSquare /> Analyst chat
          </Link>
          <a className="ticket" href="/#slip">
            <Ticket /> Auto slip <b>{slip.picks.length}</b>
          </a>
        </nav>
      </header>
      {chat ? (
        <Chat games={games} empty={empty} profile={profile} match={match} />
      ) : (
        <main>
          <section className="hero">
            <small>
              <Activity /> Football analysis
            </small>
            <h1>
              MATCHDAY
              <br />
              <em>INTELLIGENCE.</em>
            </h1>
            <p>
              Three analysts. Three strategies. See the thinking behind every
              pick.
            </p>
            <Link className="cta" href="/chat">
              <MessagesSquare /> Start analyst chat <ArrowRight />
            </Link>
          </section>
          <h2>Meet the analysts</h2>
          <section className="cards">
            {analysts.map((p) => (
              <Link
                key={p.id}
                className={"panel " + p.id}
                href={"/chat?analyst=" + p.id}
              >
                <div className="row">
                  <Badge person={p} />
                  <div>
                    <strong>{p.name}</strong>
                    <small>{p.title}</small>
                  </div>
                  <ArrowUpRight className="end" />
                </div>
                <p>{p.bio}</p>
              </Link>
            ))}
          </section>
          <div className="board">
            <section>
              <h2>Match centre</h2>
              <div className="panel">
                <div className="row">
                  <Volleyball /> Premier League{" "}
                  <small className="end">ESPN</small>
                </div>
                {!games.length && (
                  <p>
                    {empty} <a href="/">Refresh</a>
                  </p>
                )}
                {games.map((f) => (
                  <details key={f.id}>
                    <summary>
                      {label(f)}
                      <small>
                        {new Date(f.date).toUTCString()} · {f.status}
                      </small>
                    </summary>
                    <p>
                      {[f.home, f.away]
                        .map((team) =>
                          [team.name, team.form || "No form", team.record].join(
                            " ",
                          ),
                        )
                        .join(" / ")}
                    </p>
                    <Link href={"/chat?match=" + encodeURIComponent(f.id)}>
                      Discuss match →
                    </Link>
                    {analyzeFixture(f).map((v) => (
                      <Result key={v.analyst} v={v} />
                    ))}
                  </details>
                ))}
              </div>
            </section>
            <aside id="slip">
              <h2>Auto slip</h2>
              <div className="panel">
                <small>Top pre-match picks · {slip.picks.length}/4</small>
                {slip.picks.map((p) => (
                  <div className="result" key={p.fixtureId}>
                    {p.match}
                    <h3>{p.verdict.pick}</h3>
                    {p.verdict.analystName} · {p.verdict.confidence}%
                  </div>
                ))}
                {slip.picks.length ? (
                  <p>
                    Combined model score · {slip.estimatedCombinedConfidence}%
                  </p>
                ) : (
                  <p>Waiting for upcoming fixtures.</p>
                )}
              </div>
            </aside>
          </div>
          <footer>
            Football research only. Strategy scores are internal ratings, not
            win probabilities. No bets are placed.
          </footer>
        </main>
      )}
    </>
  );
}

function Chat({
  games,
  empty,
  profile,
  match,
}: {
  games: Fixture[];
  empty: string;
  profile: string;
  match: string;
}) {
  const [person, setPerson] = useState<Analyst>(
    analysts.find((p) => p.id === profile) ?? analysts[0],
  );
  const initial = games.find((f) => f.id === match);
  type Turn = {
    question: string;
    author: Analyst;
    game?: Fixture;
    answer?: string;
  };
  const [history, setHistory] = useState<Turn[]>(
    initial
      ? [{ question: label(initial), game: initial, author: person }]
      : [],
  );
  const [query, setQuery] = useState("");
  const menu = useRef<HTMLDetailsElement>(null);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function close(e: Event) {
      if (menu.current && !menu.current.contains(e.target as Node))
        menu.current.open = false;
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [history]);
  function ask(question: string, fixture?: Fixture) {
    const q = question.trim().toLowerCase();
    if (!q) return;
    const game =
      fixture ??
      games.find(
        (f) =>
          label(f).toLowerCase().includes(q) ||
          [f.home, f.away].some((team) => q.includes(team.name.toLowerCase())),
      );
    const answer =
      q === "how do you pick?"
        ? person.bio
        : q === "what does the score mean?"
          ? "It measures how strongly the strategy favours a pick. It cannot tell you the chance of winning."
          : games.length
            ? "Try a team name or select a match below."
            : empty;
    setHistory([...history, { question, author: person, game, answer }]);
    setQuery("");
  }
  return (
    <main className="chat">
      <div ref={log} className="log" role="log">
        {!history.length && (
          <div className="welcome">
            <Badge person={person} />
            <h1>
              ASK <em>{person.name.toUpperCase()}.</em>
            </h1>
            <p>{person.bio}</p>
            {!games.length && <p>{empty}</p>}
          </div>
        )}
        {history.map(({ question, author, game, answer }, i) => (
          <article key={i}>
            <div className="question">{question}</div>
            <div className="row">
              <Badge person={author} />
              {author.name}
            </div>
            {game ? (
              <>
                <h3>{label(game)}</h3>
                <Result v={analyzeFixture(game, author.id)[0]} />
              </>
            ) : (
              <p>{answer}</p>
            )}
          </article>
        ))}
      </div>
      <div className="prompts">
        {["How do you pick?", "What does the score mean?"].map((q) => (
          <button key={q} onClick={() => ask(q)}>
            {q}
          </button>
        ))}
        {games.map((f) => (
          <button key={f.id} onClick={() => ask(label(f), f)}>
            {label(f)}
          </button>
        ))}
      </div>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          ask(query);
        }}
      >
        <input
          aria-label="Team or fixture"
          placeholder="Enter a team or choose a prompt above…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="row">
          <details
            className="picker end"
            ref={menu}
            onKeyDown={(e) => {
              if (e.key === "Escape") e.currentTarget.open = false;
            }}
          >
            <summary
              aria-label={"Choose analyst, current analyst " + person.name}
            >
              <Badge person={person} />
              {person.name}
              <ChevronUp />
            </summary>
            <div className="choices panel">
              {analysts.map((p) => (
                <button
                  type="button"
                  aria-pressed={person === p}
                  key={p.id}
                  onClick={() => {
                    setPerson(p);
                    if (menu.current) {
                      menu.current.open = false;
                      menu.current.querySelector("summary")?.focus();
                    }
                  }}
                >
                  <Badge person={p} />
                  {p.name}
                  <small>{p.title}</small>
                </button>
              ))}
            </div>
          </details>
          <button className="cta" disabled={!query.trim()} aria-label="Send">
            <ArrowUp />
          </button>
        </div>
      </form>
      <footer>Research only · Strategy scores aren’t win probabilities.</footer>
    </main>
  );
}
