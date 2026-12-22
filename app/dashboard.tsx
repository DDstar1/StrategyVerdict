"use client";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/manrope/index.css";
import { useState, useRef, useEffect } from "react";
import { questions, type GoalAnswer, type GoalQuestion } from "@/lib/questions";
import { GoalReply } from "./goal-reply";
import { AnalystResponse } from "./analyst-response";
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
import { performance } from "@/lib/performance";
import { analyzeFixture } from "@/lib/strategies";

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
      <span className={"portrait portrait-"+p.id} role="img" aria-label={p.name+" portrait"} />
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
  const games = (fixtures ?? []).filter((f) => f.status === "pre");
  const empty = fixtures
    ? "No Premier League fixtures listed."
    : "ESPN fixtures are unavailable right now.";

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
          <a className="ticket" href="/chat#composer">
            <Ticket /> Demo slip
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
              Save time on football research. Compare three automated strategies
              and get a demo slip in chat.
            </p>
            <Link className="cta" href="/chat">
              <MessagesSquare /> Start analyst chat <ArrowRight />
            </Link>
          </section>
          <h2>Meet the experts</h2>
          <p>Explore each expert’s approach and ticket record.</p>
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
                <ExpertRecord id={p.id}/>

              </Link>
            ))}
          </section>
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
    id?: string;
    question: string;
    author: Analyst;
    game?: Fixture;
    answer?: string;
    slip?: boolean;
    goal?: GoalAnswer;
    pending?: boolean;
  };
  const [allHistory, setAllHistory] = useState<Turn[]>(
    initial
      ? [{ question: label(initial), game: initial, author: person }]
      : [],
  );
  const history = allHistory.filter(turn => turn.author.id === person.id);
  function setHistory(turns: Turn[]) {
    setAllHistory(previous => [...previous.filter(turn => turn.author.id !== person.id), ...turns.map(t=>t.id?t:{...t,id:crypto.randomUUID()})]);
  }
  const [drafts, setDrafts] = useState<Record<string,string>>({});
  const query = drafts[person.id] ?? "";
  function setQuery(value:string) {
    setDrafts(previous => ({...previous,[person.id]:value}));
  }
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
  }, [allHistory, person.id]);
  async function askGoal(question: string, preset: GoalQuestion) {
    const id = crypto.randomUUID();
    setAllHistory(prev => [...prev, { id, question, author: person, pending: true }]);
    setQuery("");
    let update: Pick<Turn, "goal" | "answer">;
    try {
      const response = await fetch("/api/goal?question=" + preset, { cache: "no-store" });
      const data = await response.json();
      update = response.ok ? { goal: data } : { answer: data.error };
    } catch {
      update = { answer: "Couldn’t reach the analyst. Try again." };
    }
    setAllHistory(prev => prev.map(turn => turn.id === id ? { ...turn, ...update, pending: false } : turn));
  }
  function ask(question: string, fixture?: Fixture) {
    const q = question.trim().toLowerCase();
    if (!q) return;
    const normalize = (text: string) => text.toLowerCase().replace(/[’'?]/g, "");
    if (q === "who won today?") return void askGoal(question, "results");
    const preset = questions.find(item => normalize(item.label) === normalize(q));
    if (preset) return void askGoal(question, preset.id);
    if (
      /\b(slip|code|picks?)s?\b/.test(q) &&
      q !== "how do you pick?" &&
      !fixture
    ) {
      setHistory([...history, { question, author: person, slip: true }]);
      setQuery("");
      return;
    }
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
      <div className="conversation-heading">
        <Badge person={person} />
        <div><strong>Chat with {person.name}</strong><span>Your separate conversation with this expert</span></div>
      </div>
      <div ref={log} className="log" role="log">
        {!history.length && (
          <div className="welcome">
            <Badge person={person} />
            <h1>
              ASK <em>{person.name.toUpperCase()}.</em>
            </h1>
            <p>{person.bio}</p>
            <p>Choose a Goal API question below for scores and fixtures. Dates use UTC.</p>
          </div>
        )}
        {allHistory.map(({ id, question, author, game, answer, slip, goal, pending }, i) => (
          <div className="exchange" key={id ?? "initial-"+i} hidden={author.id !== person.id}>
            <div className="question" aria-label="Your message">{question}</div>
            <article className="analyst-reply" aria-label={author.name+" reply"}>
            <AnalystResponse pending={pending}>
            {goal ? <GoalReply data={goal} /> : slip ? (
              <Demo person={author} />
            ) : game ? (
              <>
                <h3>{label(game)}</h3>
                <Result v={analyzeFixture(game, author.id)[0]} />
              </>
            ) : (
              <p>{answer}</p>
            )}
            </AnalystResponse>
            </article>
          </div>
        ))}
      </div>
      <section className="api-questions" aria-label="Football data questions">
        <strong>Ask about matches</strong>
        <small>Scores and fixtures from Goal API · Dates use UTC</small>
        <div className="api-question-buttons">
          {questions.map(q => <button key={q.id} onClick={() => ask(q.label)}>{q.label}</button>)}
        </div>
      </section>
      <div className="prompts">
        {[ "Get demo slip", "How do you pick?", "What does the score mean?"].map(
          (q) => (
            <button key={q} onClick={() => ask(q)}>
              {q}
            </button>
          ),
        )}
        {games.map((f) => (
          <button key={f.id} onClick={() => ask(label(f), f)}>
            {label(f)}
          </button>
        ))}
      </div>
      <form
        id="composer"
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          ask(query);
        }}
      >
        <input
          aria-label="Ask about matches or enter a team"
          placeholder="Choose a question above or enter a team…"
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

type DemoSlip = {
  code: string;
  expiresAt: string;
  notice: string;
  picks: {
    fixtureId: string;
    match: string;
    market: string;
    pick: string;
    score: number;
  }[];
};

function Demo({ person }: { person: Analyst }) {
  const [slip, setSlip] = useState<DemoSlip>();
  const [status, setStatus] = useState("Loading demo slip…");
  const [copy, setCopy] = useState("Copy demo code");
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/demo-slip?analyst=" + person.id, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const data: DemoSlip = await response.json();
        if (data.picks.length) setSlip(data);
        else setStatus("No upcoming matches for a demo slip.");
      } catch {
        if (!controller.signal.aborted)
          setStatus("ESPN is unavailable. Request a new slip later.");
      }
    }
    load();
    return () => controller.abort();
  }, [person]);
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (!slip) return;
    const timer = setInterval(() => {
      if (Date.now() >= Date.parse(slip.expiresAt)) {
        setExpired(true);
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [slip]);
  if (!slip) return <p>{status}</p>;
  if (expired || Date.now() >= Date.parse(slip.expiresAt))
    return <p>Demo slip expired. Request a new slip.</p>;
  return (
    <>
      <h3>{slip.code}</h3>
      <p>{slip.notice}</p>
      <button
        className="cta"
        onClick={async () => {
          if (Date.now() >= Date.parse(slip.expiresAt)) return setExpired(true);
          try {
            await navigator.clipboard.writeText(slip.code);
            setCopy("Copied");
          } catch {
            setCopy("Select the code above to copy manually");
          }
        }}
      >
        {copy}
      </button>
      <p>Expires {new Date(slip.expiresAt).toLocaleString()}</p>
      {slip.picks.map((p) => (
        <div className="result" key={p.fixtureId}>
          {p.match}
          <h3>{p.pick}</h3>
          {p.market} · {p.score}% strategy score
        </div>
      ))}
    </>
  );
}

function ExpertRecord({id}:{id:string}){
 const r=performance(id);
 return <><div className="expert-record"><span><b>{r.wins}</b> Won</span><span><b>{r.losses}</b> Lost</span><span><b>{r.rate===null?"—":r.rate+"%"}</b> Win rate</span></div></>;
}
