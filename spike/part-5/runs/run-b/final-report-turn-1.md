Search is now about **193x faster** in steady state. Running 17 realistic typing queries against the 20,000-message mailbox takes 1.52 ms in total instead of 292 ms. That's the median of 5 alternating runs per side; the ranges were 1.43–1.52 ms against 286–298 ms, so they don't overlap.

The catch: the first non-empty search pays a one-time index build of about 190 ms, against about 30 ms for a single search before. The index also keeps about 36 MB in memory.

**What changed (`src/search.ts` only).** The old code rebuilt a regex, called `JSON.stringify` on every message, and re-sorted the matches on every keystroke. Now each messages array gets a cached index:
- The messages are sorted by date once, so results come out already in order.
- Exact bitsets answer one- and two-character queries directly.
- For longer queries, trigram lists record where each three-character sequence first appears in each message. A query takes the rarest of its trigrams and confirms each candidate with `includes`, starting from that position.
- Queries containing non-ASCII characters fall back to the original regex scan.

Matching behaviour is unchanged, including the existing quirk that searches run against the whole JSON. So "inbox" matches the folder name, and "Z" matches every message because ISO dates end in `Z`.

**How I know the results are the same.**
- Old and new returned identical result lists, in the same order, for 4,632 queries. These covered random substrings in mixed case, regex characters, non-ASCII names and queries, and messages longer than 65,535 characters. The benchmark checksums also match.
- I added 4 tests to `src/search.test.ts`. They pass against both the old and new code, so they test behaviour rather than the new implementation.
- `npm run check` passes.

**Per query (median of 5 runs):**

| Query | Old | New | Speedup |
| --- | --- | --- | --- |
| `""` (empty) | 24.8 ms | 0.091 ms | 273x |
| `b` | 24.6 ms | 0.200 ms | 123x |
| `budget` | 16.3 ms | 0.040 ms | 409x |
| `ada byrne` | 16.5 ms | 0.033 ms | 502x |
| `friday` | 17.4 ms | 0.220 ms | 79x |
| `sign-off from finance` | 17.6 ms | 0.251 ms | 70x |
| `inbox` | 20.3 ms | 0.349 ms | 58x |
| `zebra` (no match) | 15.7 ms | under 0.001 ms | over 10,000x |

Three queries stay under 100x: "friday", "sign-off from finance" and "inbox". They each return 5,000 to 12,000 messages, and the time now goes into confirming each match, at about 20 to 40 ns per result.

**End to end.** Typing in the real `App` (React in jsdom), the median keystroke went from 18.0 ms to 1.39 ms, about 13x. Search is now a small part of that; the rest is React re-rendering.

**Decision for you:** whether the build cost and memory are acceptable. I also tried a leaner bitset-only version: it builds in about 75 ms and keeps about 13.5 MB, but it's only about 103x faster in total and about 20x on the broadest queries. I didn't change `App`, but the first-keystroke pause could be removed by building the index during idle time after the first render.That notification is for the hash-bucket experiment, which I'd already finished. Nothing needs following up. Using 2^12, 2^14 or 2^16 buckets made no measurable difference to the index build, which stayed around 150 ms, so the code keeps 2^16. That has the fewest hash collisions. The search changes and benchmark numbers I gave you stand.
