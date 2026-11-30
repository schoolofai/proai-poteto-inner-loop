I'll make the badge ignore the result of any sync that isn't from your latest press. The button stays enabled, so the rule still covers overlapping presses. I'm checking the lint config first.It's fixed: when a sync finishes, the badge now changes only if no later press has started another sync. The model now passes the unchanged rule "the badge always shows the result of the most recent sync you started", with two presses and with three. The bug-path test passes, and `npm run check` passes (lint, all 10 tests, build).

The fix in `src/SyncIndicator.tsx` stores a counter in a `useRef`. Each press of Sync now bumps it and remembers its own number, and a sync's result reaches the badge only if its number is still the latest:

```tsx
const latestSync = useRef(0)

function syncNow() {
  latestSync.current += 1
  const sync = latestSync.current
  const settle = (result: SyncStatus) => {
    if (sync === latestSync.current) setStatus(result)
  }
  setStatus('syncing')
  startSync(transport).then(
    () => settle('synced'),
    () => settle('failed'),
  )
}
```

The button stays enabled, so you can still start a new sync while one is running. That's why this doesn't weaken the rule: the model still lets you press again mid-sync and still lets syncs finish in any order. Disabling the button would have avoided the bug by removing that case instead.

In the spec, I changed only what happens when a sync finishes. It now updates the badge only if it is the latest sync. The invariant is word for word the same as before.

The model went from 17 states to 13, and none of them breaks the rule:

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
  }
  class lg0 tan
  class lg1 blue
  class lg2 teal
  class lg3 orange
  s0: Badge says Not synced yet
  s1: Badge says Syncing#8230;
  s2: Badge says Syncing#8230;, an earlier sync is still running
  s3: Badge says Sync failed
  s4: Badge says Synced
  s5: Badge says Sync failed, an earlier sync is still running
  s6: Badge says Synced, an earlier sync is still running
  [*] --> s0
  s0 --> s1: you press Sync now
  s1 --> s2: you press Sync now
  s1 --> s3: your latest sync fails
  s1 --> s4: your latest sync succeeds
  s2 --> s5: your latest sync fails
  s2 --> s6: your latest sync succeeds
  s2 --> s1: an earlier sync fails or an earlier sync succeeds
  s3 --> s1: you press Sync now
  s4 --> s1: you press Sync now
  s5 --> s3: an earlier sync fails or an earlier sync succeeds
  s6 --> s4: an earlier sync fails or an earlier sync succeeds
```

The four red states from before are gone. When an earlier sync finishes now, only the note "an earlier sync is still running" goes away, and the badge keeps showing your latest sync.

As before, the chart leaves out only the step that ends the model once the presses are used up and every sync has finished. The model still leaves out timing, React rendering, unmounting while a sync is running, and the real network.

To make the files again:

```sh
cd /tmp/sync-chart && <repo>/.agents/skills/statechart/scripts/statechart SyncBadge.tla --config SyncBadge.cfg --view view.mjs --out out-fixed-2
```

For the three-press check, use `--config SyncBadge3.cfg`.