I'll read the sync code first, then model it in TLA+.Now writing the spec, config, and view in a scratch folder outside the repo.Vitest didn't print the logs, so I'll turn them into assertions and run it again.The rule breaks. If you press **Sync now** again before the first sync finishes, whichever sync finishes last decides the badge. So an older sync can overwrite the result of the one you just started. I ran both bug paths against the real component in a throwaway test and both happen as the model predicts. I didn't change any repo files.

The cause is that `syncNow()` in `src/SyncIndicator.tsx` calls `setStatus` when any sync finishes, even one started by an earlier press. The button also stays enabled while a sync is running.

```mermaid
---
title: "Sync now button and sync badge"
---
stateDiagram-v2
  state "Legend" as legend {
    lg0: idle
    lg1: syncing
    lg2: synced
    lg3: failed
    lg4: Breaks BadgeShowsLatestSync
    lg5: Path to the BadgeShowsLatestSync bug
  }
  class lg0 tan
  class lg1 blue
  class lg2 teal
  class lg3 orange
  class lg4 breaks
  class lg5 bugPath
  s0: Badge says Not synced yet
  s1: Badge says Syncing#8230;
  s2: Badge says Syncing#8230;, an earlier sync is still running
  s3: Badge says Sync failed
  s4: Badge says Synced
  s5: Badge says Sync failed, an earlier sync is still running
  s6: Badge says Synced, an earlier sync is still running
  s7: Badge says Sync failed, but your latest sync is still running
  s8: Badge says Synced, but your latest sync is still running
  s9: Badge says Sync failed, but your latest sync succeeded
  s10: Badge says Synced, but your latest sync failed
  [*] --> s0
  s0 --> s1: you press Sync now
  s1 --> s2: you press Sync now
  s1 --> s3: your latest sync fails
  s1 --> s4: your latest sync succeeds
  s2 --> s5: your latest sync fails
  s2 --> s6: your latest sync succeeds
  s2 --> s7: an earlier sync fails
  s2 --> s8: an earlier sync succeeds
  s3 --> s1: you press Sync now
  s4 --> s1: you press Sync now
  s5 --> s3: an earlier sync fails
  s5 --> s10: an earlier sync succeeds
  s6 --> s9: an earlier sync fails
  s6 --> s4: an earlier sync succeeds
  s7 --> s3: your latest sync fails
  s7 --> s4: your latest sync succeeds
  s8 --> s3: your latest sync fails
  s8 --> s4: your latest sync succeeds
  classDef breaks fill:#ffecee,stroke:#e72e3b,stroke-width:2.5px,color:#cd2834
  class s0 tan
  class s0 bugPath
  class s1 blue
  class s1 bugPath
  class s2 blue
  class s2 bugPath
  class s3 orange
  class s4 teal
  class s5 orange
  class s6 teal
  class s7 orange
  class s7 breaks
  class s8 teal
  class s8 breaks
  class s8 bugPath
  class s9 orange
  class s9 breaks
  class s10 teal
  class s10 breaks
```

**The bug:** the rule "the badge always shows the result of the most recent sync you started" is broken in the four red states. Every one of them breaks this same rule. TLC's shortest path, as the report numbers it:

0. The badge says Not synced yet.
1. You press Sync now. The badge says Syncing….
2. You press Sync now again. The badge still says Syncing…, and the earlier sync is still running.
3. The earlier sync succeeds. The badge says Synced, but your latest sync is still running.

The worst case is the end state "Badge says Synced, but your latest sync failed." You press twice, your latest sync fails quickly, then the earlier sync succeeds late. The badge ends up saying Synced for good.

**Checking against the real code:** I wrote a temporary Vitest test using `fakeTransport` and deleted it afterwards. It replayed two cases:
- **The shortest path:** the first sync takes 30 ms and succeeds, the second takes 300 ms. After 100 ms the badge says "Synced" while the second sync is still running.
- **The worst case:** the first sync takes 200 ms and succeeds, the second takes 30 ms and fails. The badge says "Sync failed", then switches to "Synced".

**What the model leaves out:**
- It allows at most two presses. A third press repeats the same pattern, so the two states with no arrows out are just where the model stops.
- It ignores timing, React rendering, unmounting while a sync is running, and the real network. Any finishing order is allowed, as with real network calls.

**What the chart hides:** it leaves out only the step that ends the model after the second press once both syncs finish. That step changes nothing.

The spec, config and view are in `/tmp/sync-chart`. To make the files again in a new folder:

```sh
cd /tmp/sync-chart && <repo>/.agents/skills/statechart/scripts/statechart SyncBadge.tla --config SyncBadge.cfg --view view.mjs --out out2
```

There are two ways to fix it: ignore any result that doesn't come from the latest press, or disable the button while a sync is running.