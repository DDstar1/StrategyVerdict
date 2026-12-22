# Analyst model notes

This document captures the football analysis methodology described in the supplied transcript. It is a planning reference and does not override the deterministic strategy code until each rule has been reviewed, implemented and backtested.

## Data sources

Use match statistics from the available bookmaker match page when permitted. If those statistics cannot be accessed, use a football scores or statistics provider with a suitable API, such as a provider comparable to LiveScore, FotMob or Sofascore. The application should normalize all providers into one internal data model so strategy logic does not process several incompatible datasets.

## Preferred sample size

Use a small, recent sample rather than a broad historical dataset.

- Default team form sample: the last five matches.
- Default head-to-head sample: the last five meetings, when available.
- Optional extended sample: up to ten matches for decisions that need more context.
- Avoid using twenty-match samples as the default because older matches may hide current patterns.
- Future fixtures can provide schedule context, but they should not be treated as evidence of results that have not happened.

## Signals to collect

- Recent results for each team.
- Recent head-to-head results.
- League table position.
- Goals scored in the recent sample.
- Goals conceded in the recent sample.
- Home and away form.
- Repeated draws or winning patterns.
- Whether both teams scored in recent meetings.
- Recent total-goal patterns.
- Match statistics such as first-half goals, second-half goals and corners when the provider supplies reliable data.

## Decision precedence

The speaker’s personal model gives recent head-to-head evidence the highest priority. The relevant comparison is the recent five to ten meetings, not an overall record covering decades. The proposed precedence is:

1. Recent head-to-head advantage.
2. Repeated head-to-head patterns, such as both teams scoring, recurring draws or repeated goal totals.
3. Current team form.
4. League position.
5. Goals scored and conceded.
6. Odds context, when odds are available through an authorized source.

This precedence must become explicit configuration. It should be versioned and recorded with every generated ticket so results can be evaluated against the exact rules used.

## Conflicting signals

Current form and recent history can point in different directions. For example, a team may have won its last five matches while repeatedly losing the recent head-to-head matchup against the opponent. The strategy should resolve this conflict through its configured precedence rather than silently averaging the signals.

When the higher-priority history points to a team avoiding defeat while current form favours the other team, safer markets may be considered. Examples include double chance or a handicap that protects against a narrow loss. The final market must be justified by the available data and the strategy version.

## Primary picks and variants

Each fixture can produce one primary recommendation and several alternative scenarios. Possible variants include:

- Both teams to score.
- A goal in the first half.
- A goal in the second half.
- A total-goals market.
- A corners market.
- Double chance.
- A handicap market.

Variants should be presented as separate possibilities with their supporting evidence. They are alternative scenarios, not guarantees, and the application must not imply that every variant will win.

## Expert model variants

The platform can provide multiple named expert models. Each model should have a documented method with small, intentional differences in signal priority or market selection. Gerard, Tasha and Bob are current strategy names in the interface.

The models should represent real documented approaches from experts who have agreed to have their methods automated. An expert’s name, portrait, method and historical record should only be published with that expert’s approval. A shared outcome does not prove that two experts used the same reasoning, so training data should capture the method and evidence behind a decision, not only the final pick.

## Performance records

Every generated ticket should preserve the fixture IDs, selections, strategy version, data snapshot time and settlement status. Performance pages should show wins, losses, pending tickets, voids, settled sample size and win rate. Win rate should be calculated from settled wins divided by settled wins plus settled losses. Pending and void tickets should be excluded from the rate.

Historical results must include losses and the sample size. The application must not invent hit rates, returns or drawdown figures.

## Implementation sequence

1. Define the normalized provider schema.
2. Add a Goal API or alternate provider adapter behind the existing provider boundary.
3. Build recent-form and recent-head-to-head sample builders.
4. Implement configurable precedence rules.
5. Generate a primary pick and evidence-backed variants.
6. Store the strategy version and input snapshot with each ticket.
7. Settle tickets from verified results.
8. Backtest each expert model and publish transparent performance records.

## Current limitations

These notes describe a proposed methodology. They are not yet a validated prediction model. Goal API access and its response schema remain unverified in the Cloud workspace, and the current application still uses the ESPN adapter. No bookmaker integration, wager placement or redeemable booking code is implemented.
