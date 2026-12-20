# StrategyVerdict

StrategyVerdict is a **football match research assistant**, not a bookmaker or a guaranteed-profit system. Its primary value is saving users the time required to inspect football statistics manually.

## Product vision and business logic

- Target initial audience: adults interested in football match research in Nigeria and Ghana, subject to local legal requirements.
- Two public-facing pages for the MVP: **/** (marketing landing page explaining the product) and **/chat** (the entire user workflow).
- The interface is chat-first, mobile-first. A user chooses a named **automated strategy persona** and requests its latest slip/code.
- Personas are explicitly software strategies, **not human tipsters**. Gerard favors conservative double-chance signals, Tasha emphasizes recent form, and Bob emphasizes recurring patterns. Blessing and Victor are possible future personas, not implemented strategies yet.
- The landing page emphasizes **time saved researching matches**, not winnings or promises of accuracy.
- MVP response shows the selected analyst, selections where available, and a **clearly labeled, nonredeemable DEMO code** with copy functionality. Do not imply demo codes work on SportyBet.
- Explanations and detailed analyst histories are later enhancements. Do not fabricate match odds, probabilities, or bookmaker codes.
- Future business model ideas: free/pro limits and potentially advertising, but pricing, ad eligibility, and gambling compliance are **not implemented or decided**.

## Technical architecture

```text
ESPN public site scoreboard JSON
  -> lib/espn.ts (normalize fixture/team data)
  -> lib/strategies.ts (deterministic per-analyst decisions)
  -> lib/slip.ts (aggregate selections)
  -> presentation / API
  -> planned booking-code provider abstraction (DEMO first)
  -> planned Supabase storage of slips, analyst IDs, codes and expiry
  -> /chat retrieval
```

Existing API endpoints:
- `GET /api/fixtures?league=eng.1`
- `GET /api/fixtures?league=eng.1&date=2026-12-19`
- `GET /api/analyze?league=eng.1&eventId=401879203&analyst=gerard`

Source endpoint: `https://site.api.espn.com/apis/site/v2/sports/soccer/{league}/scoreboard`. ESPN availability, field coverage and usage rights must be verified for production.

## Booking code provider design

Define a provider interface that accepts a validated, immutable slip and returns a code, provider type, creation timestamp, expiry timestamp, status and associated selections. For the MVP, the only provider is a **mock**. Demo codes must be prefixed/marked as demo, never represented as redeemable. The UI must hide or mark expired codes, and avoid returning slips for fixtures already underway.

**Future SportyBet integration is NOT implemented or verified.** A proposed live provider might use an authorized bookmaker integration or permitted browser automation, but its availability, terms, booking-code creation process and whether staking is necessary remain unverified. No live login, cookies, wager placement or deposits are part of the MVP. Never put credentials in GitHub, browser code, logs or Supabase client-accessible fields. If approved in the future, use server-only secret storage and explicit safeguards against accidental wagers.

## Data and reliability rules

- Keep raw data ingestion separate from normalized fixture types, deterministic strategy rules, slip construction, and chat presentation.
- Strategies may use pre-match recent form, league position/points gap, goals for/against, H2H and home/away form when available. Do not assume all these signals are currently implemented.
- Never use post-kickoff data to justify a pre-match prediction. Record data snapshot time and strategy version for eventual backtesting.
- Existing strategy scores are **internal heuristic scores**, not calibrated win probabilities.
- Historical performance must include losses, sample sizes and drawdowns; never invent hit rates or returns.
- An LLM can explain grounded strategy output, but should not invent picks or overwrite deterministic decisions.

## Current implementation status

Existing Next.js 15 / TypeScript MVP includes ESPN fixture ingestion, normalized data, three strategy personas, explainable verdicts, a four-pick slip builder, and the original dashboard. The responsive landing page at `/`, client-side chat interface at `/chat`, and server-side mock code API at `/api/demo-slip` are **implemented in source but not yet build/deployment verified**. Demo codes are deterministic hashes of analyst and selected fixture/pick IDs; they are not bookmaker codes and are not stored. The chat loads the API on request, supports analyst switching, shows current picks and copies the demo code. ESPN errors are reported without invented data. Supabase persistence, scheduled jobs, authentication, historical backtesting, and live bookmaker integration are not yet implemented.

## Local development

```bash
npm install
npm run dev
```

## Roadmap

1. **Implemented in source:** responsive landing page at `/`.
2. **Implemented in source:** `/chat` analyst picker, chat-like request flow and copyable mock codes.
3. **Implemented in source:** `/api/demo-slip?analyst=gerard|tasha|bob`, generated from ESPN pre-match fixtures, deterministic `DEMO-` code and earliest kickoff expiry. This is a lightweight route implementation, not yet a separate provider interface.
4. Persist analyst slips/codes and snapshots in Supabase; add scheduled generation.
5. Expand ESPN historical/standings data and validate backtests.
6. Add optional grounded explanations, performance records, authentication and compliant monetization.
7. Only consider authorized live booking integrations after independent verification.

## Documentation rule for all future agents

**Every functional change must update this README in the same change set.** Keep business intent, user flows, routes, file locations, strategy rules, provider contracts, data schema, environment variables, limitations and implementation status synchronized with actual code. Clearly distinguish **implemented**, **mocked**, **planned**, and **unverified**. Document migrations, setup steps and security constraints. Never mark a feature as completed before it works.

## Current UI and demo API behavior (December 2026)

- `/` is the marketing landing page; `/chat` is the only interactive product page. The older match dashboard was replaced, while existing `/api/fixtures` and `/api/analyze` remain.
- `/chat` is a client component with Gerard, Tasha and Bob selection, suggested questions, text input, current selections, code copying and loading/error states. It is **not** a general LLM conversation: every submitted request currently retrieves the selected analyst's latest research slip. Do not claim open-ended AI chat is implemented.
- `GET /api/demo-slip?analyst=gerard` (also `tasha`, `bob`) fetches `eng.1` ESPN fixtures, filters to pre-match fixtures with kickoff later than the server's current time, takes up to four in kickoff order, and runs the selected deterministic strategy per fixture. It returns `code`, `demo`, `analyst`, `createdAt`, `expiresAt`, `picks`, and `notice`. If no fixtures qualify, the code is empty and the chat displays an empty state. ESPN failure returns HTTP 503. Unknown analyst returns HTTP 400.
- Demo codes are deterministic per analyst and slip selection, prefixed `DEMO-`, and **cannot be redeemed**. They are not saved to Supabase; they may change when ESPN data changes. `expiresAt` is the earliest kickoff among included matches. The route uses `no-store` and no bookmaker credentials.
- This implementation has been committed to GitHub, but no local build or Vercel deployment verification was performed through this integration. Test `npm run build` and the deployed UI before treating it as production-ready.
