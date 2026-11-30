Search is about 160x faster: a query over the 20,000-message mailbox now takes about 0.11 ms instead of 17.5 ms (median of 5 runs each; range afterwards 0.09–0.45 ms). Results are unchanged. `npm run check` passes with no warnings.

**What changed**
- **New `src/searchIndex.ts`:** builds an index once per messages array. It holds the messages sorted newest first, their JSON text with ASCII letters lowercased, and a bitset for every 1-, 2- and 3-character substring, marking which messages contain it.
  - Queries of up to 3 characters are answered straight from a bitset.
  - Longer queries combine the bitsets for their 3-character pieces, then confirm each candidate with `includes`.
  - Non-ASCII queries use the original regex, but only on messages that contain non-ASCII text.
- **`src/search.ts`:** `searchMessages` keeps its signature. It builds and caches the index the first time it sees a messages array, so `App` needed no changes.
- **`src/search.test.ts`:** one new test covers the non-ASCII path, the only branch the existing tests didn't reach.

**How I checked it gives the same results:** I compared the new code against the original on 3,021 generated queries. They included slices of real message JSON, random ASCII with mixed casing, regex characters, quotes, backslashes, newlines, and `İ`, `ſ` and the Kelvin sign. Every query returned the same IDs in the same order.

**Costs**
- **First search:** building the index takes about 120 ms, compared with 21 ms for one search before. `App` searches with an empty query on its first render, so the page's first render is about 100 ms slower. Every search after that is fast.
- **Memory:** about 14 MB (8.3 MB of bitsets plus 5.8 MB of lowercased text).
- **Caching:** the index is cached on the identity of the messages array. If code later adds to or edits that same array in place, searches will return stale results. `MESSAGES` is never modified today.

**Existing quirk I kept:** search matches against `JSON.stringify(message)`, so it also matches keys and metadata. "b" matches every message because of the `"body"` key, and "inbox", "true" or a date fragment match folder, priority and date. Your test says search should find words "in the subject, sender or body", so this looks accidental. I kept the current behaviour rather than change it without asking.

---

I've left both follow-ups as they are. The index still builds during the app's first render, and search still matches the whole message JSON, including keys like `"body"`.

To recap, each search now takes about 0.11 ms instead of 17.5 ms. Results are identical, and `npm run check` passes. The costs are about 100 ms more on the first render, about 14 MB of memory for the index, and the requirement that the messages array isn't changed in place after the first search.

My changes are uncommitted: `src/search.ts` and `src/search.test.ts` are modified, and `src/searchIndex.ts` is new.
