# StrategyVerdict

An explainable football research MVP that collects fixture/team signals from ESPN and runs them through deterministic strategy profiles.

## What is built

- ESPN scoreboard ingestion for football leagues (default: `eng.1`)
- Normalized fixture/team model
- Three strategy personalities:
  - **Gerard** — conservative double-chance logic
  - **Tasha** — recent-form weighting
  - **Bob** — lightweight pattern/streak logic
- Explainable verdicts with strategy scores and reasons
- Automatic four-pick slip builder
- Next.js dashboard
- `GET /api/fixtures`
- `GET /api/analyze?eventId=...`
- No bookmaker automation and no claims of guaranteed returns

## ESPN data

The current adapter reads ESPN's public site JSON scoreboard endpoint:

```
https://site.api.espn.com/apis/site/v2/sports/soccer/{league}/scoreboard
```

Example league:

```
eng.1
```

This is deliberately isolated in `lib/espn.ts` so the source can later be replaced or supplemented without changing strategy code.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## API examples

```
GET /api/fixtures?league=eng.1
GET /api/fixtures?league=eng.1&date=2026-12-19
GET /api/analyze?league=eng.1&eventId=401879203
GET /api/analyze?league=eng.1&eventId=401879203&analyst=gerard
```

## Architecture

```
ESPN
  ↓
lib/espn.ts
  ↓
normalized Fixture
  ↓
lib/strategies.ts
  ├── Gerard
  ├── Tasha
  └── Bob
  ↓
lib/slip.ts
  ↓
Dashboard / API
```

## Next milestones

1. ESPN historical fixture ingestion + persistent Supabase tables.
2. Backtesting by analyst, league, market, ROI and drawdown.
3. H2H, standings, goals for/against and home/away splits.
4. Bookmaker-odds source and implied-probability/value calculation.
5. Authentication, free/pro usage limits and saved slips.
6. Analyst performance pages with transparent historical results.

> Strategy scores are internal model scores, not guaranteed win probabilities. This project is a research tool.

## Home and analyst chat

- The responsive home page links to each analyst, expandable Premier League match analysis and the automatic research slip.
- Open `/chat` or follow a home card with `?analyst=tasha` or a fixture with `?match=<eventId>`. Gerard is the default. The scrollable analyst picker opens upward at the bottom right of the composer. Switching affects future messages only.
- Chat uses local, rule-based team matching and suggested questions. Select a fixture for an exact match. Messages last for the current page session. Strategy explanations remain available if ESPN is offline or empty.
- No live bookmaker odds, booking codes or bet placement are provided. The Next.js development indicator is hidden to keep the composer unobstructed.
