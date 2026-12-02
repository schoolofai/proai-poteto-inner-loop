**Verdict: faster, but the number I gave you was too high.** When each query runs once per round with the CPU caches flushed in between, search is **138x faster** in total across the 17 queries: 325 ms → 2.36 ms, median of 5 alternating runs, range 2.21–3.14 ms after. Leaving out the three queries with no matches, it's **116x**. My earlier 193x came from timing each query 30 times in a row, so the new side's index stayed in the CPU cache. Use 138x.

| # | Question | Answer |
|---|---|---|
| 1 | What limits the speed? | **New side:** a profile run (not part of the timings) puts about 32% of CPU in `trigramMatches`, plus 6% in `shortGramMatches`. The cost there is confirming each candidate with `includes` and building the result array, so time grows with the number of results. **Old side:** per call, about 7.7 ms of `JSON.stringify`, 3.4 ms building regexes, 2.9 ms matching, and up to 10.6 ms sorting. |
| 2 | Was each side run fairly? | Same engine (V8 in Node 24) and the same data on both sides. The old code ran as it ships. The caching gap is now fixed: the new runs evict the CPU cache and rotate through the queries. |
| 3 | Do the numbers make physical sense? | "b" returns 20,000 messages in 0.285 ms, about 14 ns each, which is plausible. "zebra", "lunch?" and "xq" take near 0 ms because they match nothing, so there's no work to do. That's real, not a skipped measurement, but it inflates the total. That's why I also give 116x without them. |
| 4 | Were the results correct? | Yes. Old and new returned identical results for 4,632 queries, plus a separate set of very long messages. Every run on both sides produced the same checksum (2,180,340 over 2,158,170 results). |
| 5 | Does it reproduce? | Yes. 5 runs per side, alternating old and new, and the ranges don't overlap. Another workspace was running audio synthesis during these runs, using about 6 of the 8 cores. I couldn't stop it, so alternating is what kept it fair. It widened the old side's range to 310–477 ms. |
| 6 | Does the user feel it? | Through React (in jsdom), a median keystroke went from 18.0 ms to 1.39 ms, about **13x**. Search was about 90% of a keystroke before and is now a small fraction; most of the 1.39 ms is re-rendering. The **first** keystroke got slower: about 35 ms → about 172 ms, because it builds the index. Not checked: a real browser. jsdom's rendering costs differ from Chrome's. |
| 7 | Did the timed work actually happen? | Yes. Every result count goes into the checksum, so no result could be thrown away unused. This question also caught a real bug: in the bucket-size experiment, the 2^12 and 2^14 variants timed at about 0 ms because they returned nothing. I fixed it and re-ran. |

Revised per-query numbers for the slowest cases, under the cache-evicted runs:

| Query | Old | New | Speedup |
| --- | --- | --- | --- |
| `b` | 27.2 ms | 0.285 ms | 96x |
| `friday` | 19.8 ms | 0.307 ms | 64x |
| `sign-off from finance` | 20.4 ms | 0.349 ms | 58x |
| `inbox` | 24.2 ms | 0.502 ms | 48x |

**Corrected claim to ship:** search is 138x faster in total across the typing workload (116x on queries that return results), with the slowest query at 48x. The first non-empty search pays a one-time build of about 170 to 190 ms, the index keeps about 36 MB, and a whole keystroke in the app is about 13x faster.

The memory figure comes from a single run, so it's a ballpark.
