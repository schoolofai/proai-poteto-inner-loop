## USER

Fix it without weakening the rule, and run the model again.

### [   0.0s] ASSISTANT

I'll make the badge ignore the result of any sync that isn't from your latest press. The button stays enabled, so the rule still covers overlapping presses. I'm checking the lint config first.

#### [   0.0s] readToolCall

```
{"path": "<repo>/.oxlintrc.json"}
```

#### [   9.3s] editToolCall

```
{"path": "<repo>/src/SyncIndicator.tsx", "streamContent": "import { useRef, useState } from 'react'"}
```

#### edit result

```
{"success": {"path": "<repo>/src/SyncIndicator.tsx", "linesAdded": 1, "linesRemoved": 1, "diffString": "--- a/<repo>/src/SyncIndicator.tsx\n+++ b/<repo>/src/SyncIndicator.tsx\n@@ -1,4 +1,4 @@\n-import { useState } from 'react'\n+import { useRef, useState } from 'react'\n import { startSync, type SyncTransport } from './sync'\n \n export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'failed'", "beforeFullFileContent": "import { useState } from 'react'\nimport { startSync, type SyncTransport } from './sync'\n\nexport type SyncStatus = 'idle' | 'syncing' | 'synced' | 'failed'\n\nconst LABELS: Record<SyncStatus, string> = {\n  idle: 'Not synced yet',\n  syncing: 'Syncing\u2026',\n  synced: 'Synced',\n  failed: 'Sync failed',\n}\n\ntype Props = {\n  transport: SyncTransport\n}\n\nexport function SyncIndicator({ transport }: Props) {\n  const [status, setStatus] = useState<SyncStatus>('idle')\n\n  function syncNow() {\n    setStatus('syncing')\n    startSync(transport).then(\n      () => setStatus('synced'),\n      () => setStatus('failed'),\n    )\n  }\n\n  return (\n    <div className=\"sync\">\n      <span\n        className={`sync-indicator is-${status}`}\n        data-testid=\"sync-indicator\"\n        role=\"status\"\n      >\n        {LABELS[status]}\n      </span>\n      <button type=\"button\" className=\"sync-now\" onClick={syncNow}>\n        Sync now\n      </button>\n    </div>\n  )\n}\n", "afterFullFileContent": "import { useRef, useState } from 'react'\nimport { startSync, type SyncTransport } from './sync'\n\nexport type SyncStatus = 'idle' | 'syncing' | 'synced' | 'failed'\n\nconst LABELS: Record<SyncStatus, string> = {\n  idle: 'Not synced yet',\n  syncing: 'Syncing\u2026',\n  synced: 'Synced',\n  failed: 'Sync failed',\n}\n\ntype Props = {\n  transport: SyncTransport\n}\n\nexport function SyncIndicator({ transport }: Props) {\n  const [status, setStatus] = useState<SyncStatus>('idle')\n\n  function syncNow() {\n    setStatus('syncing')\n    startSync(transport).then(\n      () => setStatus('synced'),\n      () => setStatus('failed'),\n    )\n  }\n\n  return (\n    <div className=\"sync\">\n      <span\n        className={`sync-indicator is-${status}`}\n        data-testid=\"sync-indicator\"\n        role=\"status\"\n      >\n        {LABELS[status]}\n      </span>\n      <button type=\"button\" className=\"sync-now\" onClick={syncNow}>\n        Sync now\n      </button>\n    </div>\n  )\n}\n", "message": "The file <repo>/src/SyncIndicator.tsx has been updated."}}
```

#### [  11.6s] editToolCall

```
{"path": "<repo>/src/SyncIndicator.tsx", "streamContent": "  const [status, setStatus] = useState<SyncStatus>('idle')\n  const latestSync = useRef(0)\n\n  function syncNow() {\n    latestSync.current += 1\n    const sync = latestSync.current\n    const settle = (result: SyncStatus) => {\n      if (sync === latestSync.current) setStatus(result)\n    }\n    setStatus('syncing')\n    startSync(transport).then(\n      () => settle('synced'),\n      () => settle('failed'),\n    )\n  }"}
```

#### edit result

```
{"success": {"path": "<repo>/src/SyncIndicator.tsx", "linesAdded": 8, "linesRemoved": 2, "diffString": "--- a/<repo>/src/SyncIndicator.tsx\n+++ b/<repo>/src/SyncIndicator.tsx\n@@ -16,12 +16,18 @@\n \n export function SyncIndicator({ transport }: Props) {\n   const [status, setStatus] = useState<SyncStatus>('idle')\n+  const latestSync = useRef(0)\n \n   function syncNow() {\n+    latestSync.current += 1\n+    const sync = latestSync.current\n+    const settle = (result: SyncStatus) => {\n+      if (sync === latestSync.current) setStatus(result)\n+    }\n     setStatus('syncing')\n     startSync(transport).then(\n-      () => setStatus('synced'),\n-      () => setStatus('failed'),\n+      () => settle('synced'),\n+      () => settle('failed'),\n     )\n   }\n ", "beforeFullFileContent": "import { useRef, useState } from 'react'\nimport { startSync, type SyncTransport } from './sync'\n\nexport type SyncStatus = 'idle' | 'syncing' | 'synced' | 'failed'\n\nconst LABELS: Record<SyncStatus, string> = {\n  idle: 'Not synced yet',\n  syncing: 'Syncing\u2026',\n  synced: 'Synced',\n  failed: 'Sync failed',\n}\n\ntype Props = {\n  transport: SyncTransport\n}\n\nexport function SyncIndicator({ transport }: Props) {\n  const [status, setStatus] = useState<SyncStatus>('idle')\n\n  function syncNow() {\n    setStatus('syncing')\n    startSync(transport).then(\n      () => setStatus('synced'),\n      () => setStatus('failed'),\n    )\n  }\n\n  return (\n    <div className=\"sync\">\n      <span\n        className={`sync-indicator is-${status}`}\n        data-testid=\"sync-indicator\"\n        role=\"status\"\n      >\n        {LABELS[status]}\n      </span>\n      <button type=\"button\" className=\"sync-now\" onClick={syncNow}>\n        Sync now\n      </button>\n    </div>\n  )\n}\n", "afterFullFileContent": "import { useRef, useState } from 'react'\nimport { startSync, type SyncTransport } from './sync'\n\nexport type SyncStatus = 'idle' | 'syncing' | 'synced' | 'failed'\n\nconst LABELS: Record<SyncStatus, string> = {\n  idle: 'Not synced yet',\n  syncing: 'Syncing\u2026',\n  synced: 'Synced',\n  failed: 'Sync failed',\n}\n\ntype Props = {\n  transport: SyncTransport\n}\n\nexport function SyncIndicator({ transport }: Props) {\n  const [status, setStatus] = useState<SyncStatus>('idle')\n  const latestSync = useRef(0)\n\n  function syncNow() {\n    latestSync.current += 1\n    const sync = latestSync.current\n    const settle = (result: SyncStatus) => {\n      if (sync === latestSync.current) setStatus(result)\n    }\n    setStatus('syncing')\n    startSync(transport).then(\n      () => settle('synced'),\n      () => settle('failed'),\n    )\n  }\n\n  return (\n    <div className=\"sync\">\n      <span\n        className={`sync-indicator is-${status}`}\n        data-testid=\"sync-indicator\"\n        role=\"status\"\n      >\n        {LABELS[status]}\n      </span>\n      <button type=\"button\" className=\
```

#### [  13.1s] editToolCall

```
{"path": "/tmp/sync-chart/SyncBadge.tla", "streamContent": "\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; a sync's\n\\* reply sets \"synced\" or \"failed\" only if no later click started another sync."}
```

#### edit result

```
{"success": {"path": "/tmp/sync-chart/SyncBadge.tla", "linesAdded": 2, "linesRemoved": 2, "diffString": "--- a//tmp/sync-chart/SyncBadge.tla\n+++ b//tmp/sync-chart/SyncBadge.tla\n@@ -1,6 +1,6 @@\n ---- MODULE SyncBadge ----\n-\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; each sync's\n-\\* reply sets \"synced\" or \"failed\", whichever click started it.\n+\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; a sync's\n+\\* reply sets \"synced\" or \"failed\" only if no later click started another sync.\n EXTENDS Naturals\n \n CONSTANT MaxClicks", "beforeFullFileContent": "---- MODULE SyncBadge ----\n\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; each sync's\n\\* reply sets \"synced\" or \"failed\", whichever click started it.\nEXTENDS Naturals\n\nCONSTANT MaxClicks\n\nVARIABLES clicks,   \\* how many times you pressed Sync now (sync i is the i-th press)\n          pending,  \\* syncs still in flight\n          outcome,  \\* outcome[i] in {\"none\", \"ok\", \"fail\"}\n          status    \\* the badge: \"idle\", \"syncing\", \"synced\", \"failed\"\n\nvars == <<clicks, pending, outcome, status>>\nSyncs == 1..MaxClicks\n\nInit ==\n  /\\ clicks = 0\n  /\\ pending = {}\n  /\\ outcome = [i \\in Syncs |-> \"none\"]\n  /\\ status = \"idle\"\n\nYouPressSyncNow ==\n  /\\ clicks < MaxClicks\n  /\\ clicks' = clicks + 1\n  /\\ pending' = pending \\cup {clicks + 1}\n  /\\ status' = \"syncing\"\n  /\\ UNCHANGED outcome\n\nSyncSucceeds ==\n  \\E i \\in pending:\n    /\\ pending' = pending \\ {i}\n    /\\ outcome' = [outcome EXCEPT ![i] = \"ok\"]\n    /\\ status' = \"synced\"\n    /\\ UNCHANGED clicks\n\nSyncFails ==\n  \\E i \\in pending:\n    /\\ pending' = pending \\ {i}\n    /\\ outcome' = [outcome EXCEPT ![i] = \"fail\"]\n    /\\ status' = \"failed\"\n    /\\ UNCHANGED clicks\n\nDone == clicks = MaxClicks /\\ pending = {} /\\ UNCHANGED vars\n\nNext == YouPressSyncNow \\/ SyncSucceeds \\/ SyncFails \\/ Done\n\nSpec == Init /\\ [][Next]_vars\n\n\\* The badge always shows the result of the most recent sync you started.\nBadgeShowsLatestSync ==\n  status = IF clicks = 0 THEN \"idle\"\n           ELSE IF clicks \\in pending THEN \"syncing\"\n           ELSE IF outcome[clicks] = \"ok\" THEN \"synced\"\n           ELSE \"failed\"\n====\n", "afterFullFileContent": "---- MODULE SyncBadge ----\n\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; a sync's\n\\* reply sets \"synced\" or \"failed\" only if no later click started another sync.\nEXTENDS Naturals\n\nCONSTANT MaxClicks\n\nVARIABLES clicks,   \\* how many times you pressed Sync now (sync i is the i-th press)\n          pending,  \\* syncs still in flight\n          outcome,  \\* outcome[i] in {\"none\", \"ok\", \"fail\"}\n          status    \\* the badge: \"idle\", \"syncing\", \"synced\", \"failed\"\n\nvars == <<clicks, pending, outcome, status>>\nSyncs == 1..MaxClicks\n\nInit ==\n  /\\ clicks = 0\n  /\\ pending = {}\n  /\\ outcome =
```

#### [  14.4s] editToolCall

```
{"path": "/tmp/sync-chart/SyncBadge.tla", "streamContent": "    /\\ outcome' = [outcome EXCEPT ![i] = \"ok\"]\n    /\\ status' = IF i = clicks THEN \"synced\" ELSE status"}
```

#### edit result

```
{"success": {"path": "/tmp/sync-chart/SyncBadge.tla", "linesAdded": 1, "linesRemoved": 1, "diffString": "--- a//tmp/sync-chart/SyncBadge.tla\n+++ b//tmp/sync-chart/SyncBadge.tla\n@@ -30,7 +30,7 @@\n   \\E i \\in pending:\n     /\\ pending' = pending \\ {i}\n     /\\ outcome' = [outcome EXCEPT ![i] = \"ok\"]\n-    /\\ status' = \"synced\"\n+    /\\ status' = IF i = clicks THEN \"synced\" ELSE status\n     /\\ UNCHANGED clicks\n \n SyncFails ==", "beforeFullFileContent": "---- MODULE SyncBadge ----\n\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; a sync's\n\\* reply sets \"synced\" or \"failed\" only if no later click started another sync.\nEXTENDS Naturals\n\nCONSTANT MaxClicks\n\nVARIABLES clicks,   \\* how many times you pressed Sync now (sync i is the i-th press)\n          pending,  \\* syncs still in flight\n          outcome,  \\* outcome[i] in {\"none\", \"ok\", \"fail\"}\n          status    \\* the badge: \"idle\", \"syncing\", \"synced\", \"failed\"\n\nvars == <<clicks, pending, outcome, status>>\nSyncs == 1..MaxClicks\n\nInit ==\n  /\\ clicks = 0\n  /\\ pending = {}\n  /\\ outcome = [i \\in Syncs |-> \"none\"]\n  /\\ status = \"idle\"\n\nYouPressSyncNow ==\n  /\\ clicks < MaxClicks\n  /\\ clicks' = clicks + 1\n  /\\ pending' = pending \\cup {clicks + 1}\n  /\\ status' = \"syncing\"\n  /\\ UNCHANGED outcome\n\nSyncSucceeds ==\n  \\E i \\in pending:\n    /\\ pending' = pending \\ {i}\n    /\\ outcome' = [outcome EXCEPT ![i] = \"ok\"]\n    /\\ status' = \"synced\"\n    /\\ UNCHANGED clicks\n\nSyncFails ==\n  \\E i \\in pending:\n    /\\ pending' = pending \\ {i}\n    /\\ outcome' = [outcome EXCEPT ![i] = \"fail\"]\n    /\\ status' = \"failed\"\n    /\\ UNCHANGED clicks\n\nDone == clicks = MaxClicks /\\ pending = {} /\\ UNCHANGED vars\n\nNext == YouPressSyncNow \\/ SyncSucceeds \\/ SyncFails \\/ Done\n\nSpec == Init /\\ [][Next]_vars\n\n\\* The badge always shows the result of the most recent sync you started.\nBadgeShowsLatestSync ==\n  status = IF clicks = 0 THEN \"idle\"\n           ELSE IF clicks \\in pending THEN \"syncing\"\n           ELSE IF outcome[clicks] = \"ok\" THEN \"synced\"\n           ELSE \"failed\"\n====\n", "afterFullFileContent": "---- MODULE SyncBadge ----\n\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; a sync's\n\\* reply sets \"synced\" or \"failed\" only if no later click started another sync.\nEXTENDS Naturals\n\nCONSTANT MaxClicks\n\nVARIABLES clicks,   \\* how many times you pressed Sync now (sync i is the i-th press)\n          pending,  \\* syncs still in flight\n          outcome,  \\* outcome[i] in {\"none\", \"ok\", \"fail\"}\n          status    \\* the badge: \"idle\", \"syncing\", \"synced\", \"failed\"\n\nvars == <<clicks, pending, outcome, status>>\nSyncs == 1..MaxClicks\n\nInit ==\n  /\\ clicks = 0\n  /\\ pending = {}\n  /\\ outcome = [i \\in Syncs |-> \"none\"]\n  /\\ status = \"idle\"\n\nYouPressSyncNow ==\n  /\\ clicks < MaxClicks\n  /\\ clicks' = clicks + 
```

#### [  15.6s] editToolCall

```
{"path": "/tmp/sync-chart/SyncBadge.tla", "streamContent": "    /\\ outcome' = [outcome EXCEPT ![i] = \"fail\"]\n    /\\ status' = IF i = clicks THEN \"failed\" ELSE status"}
```

#### edit result

```
{"success": {"path": "/tmp/sync-chart/SyncBadge.tla", "linesAdded": 1, "linesRemoved": 1, "diffString": "--- a//tmp/sync-chart/SyncBadge.tla\n+++ b//tmp/sync-chart/SyncBadge.tla\n@@ -37,7 +37,7 @@\n   \\E i \\in pending:\n     /\\ pending' = pending \\ {i}\n     /\\ outcome' = [outcome EXCEPT ![i] = \"fail\"]\n-    /\\ status' = \"failed\"\n+    /\\ status' = IF i = clicks THEN \"failed\" ELSE status\n     /\\ UNCHANGED clicks\n \n Done == clicks = MaxClicks /\\ pending = {} /\\ UNCHANGED vars", "beforeFullFileContent": "---- MODULE SyncBadge ----\n\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; a sync's\n\\* reply sets \"synced\" or \"failed\" only if no later click started another sync.\nEXTENDS Naturals\n\nCONSTANT MaxClicks\n\nVARIABLES clicks,   \\* how many times you pressed Sync now (sync i is the i-th press)\n          pending,  \\* syncs still in flight\n          outcome,  \\* outcome[i] in {\"none\", \"ok\", \"fail\"}\n          status    \\* the badge: \"idle\", \"syncing\", \"synced\", \"failed\"\n\nvars == <<clicks, pending, outcome, status>>\nSyncs == 1..MaxClicks\n\nInit ==\n  /\\ clicks = 0\n  /\\ pending = {}\n  /\\ outcome = [i \\in Syncs |-> \"none\"]\n  /\\ status = \"idle\"\n\nYouPressSyncNow ==\n  /\\ clicks < MaxClicks\n  /\\ clicks' = clicks + 1\n  /\\ pending' = pending \\cup {clicks + 1}\n  /\\ status' = \"syncing\"\n  /\\ UNCHANGED outcome\n\nSyncSucceeds ==\n  \\E i \\in pending:\n    /\\ pending' = pending \\ {i}\n    /\\ outcome' = [outcome EXCEPT ![i] = \"ok\"]\n    /\\ status' = IF i = clicks THEN \"synced\" ELSE status\n    /\\ UNCHANGED clicks\n\nSyncFails ==\n  \\E i \\in pending:\n    /\\ pending' = pending \\ {i}\n    /\\ outcome' = [outcome EXCEPT ![i] = \"fail\"]\n    /\\ status' = \"failed\"\n    /\\ UNCHANGED clicks\n\nDone == clicks = MaxClicks /\\ pending = {} /\\ UNCHANGED vars\n\nNext == YouPressSyncNow \\/ SyncSucceeds \\/ SyncFails \\/ Done\n\nSpec == Init /\\ [][Next]_vars\n\n\\* The badge always shows the result of the most recent sync you started.\nBadgeShowsLatestSync ==\n  status = IF clicks = 0 THEN \"idle\"\n           ELSE IF clicks \\in pending THEN \"syncing\"\n           ELSE IF outcome[clicks] = \"ok\" THEN \"synced\"\n           ELSE \"failed\"\n====\n", "afterFullFileContent": "---- MODULE SyncBadge ----\n\\* SyncIndicator.tsx: syncNow() sets \"syncing\" and starts a sync; a sync's\n\\* reply sets \"synced\" or \"failed\" only if no later click started another sync.\nEXTENDS Naturals\n\nCONSTANT MaxClicks\n\nVARIABLES clicks,   \\* how many times you pressed Sync now (sync i is the i-th press)\n          pending,  \\* syncs still in flight\n          outcome,  \\* outcome[i] in {\"none\", \"ok\", \"fail\"}\n          status    \\* the badge: \"idle\", \"syncing\", \"synced\", \"failed\"\n\nvars == <<clicks, pending, outcome, status>>\nSyncs == 1..MaxClicks\n\nInit ==\n  /\\ clicks = 0\n  /\\ pending = {}\n  /\\ outcome = [i \\in Syncs |-> \"none\"]\n  /\\ status = 
```

#### [  19.7s] shell

```
cd /tmp/sync-chart && sed 's/MaxClicks = 2/MaxClicks = 3/' SyncBadge.cfg > SyncBadge3.cfg && S=<repo>/.agents/skills/statechart/scripts/statechart; $S SyncBadge.tla --config SyncBadge.cfg --view view.mjs --out out-fixed 2>&1 | tail -15; echo ---; $S SyncBadge.tla --config SyncBadge3.cfg --view view.mjs --out out-fixed-3 2>&1 | tail -10
```

#### [  20.6s] shell

```
cd <repo> && npm run check 2>&1 | grep -vE "statechart/scripts" | tail -25
```

<details><summary>shell output (exit 0)</summary>

```
> vitest run


 RUN  v5.1.0 <repo>


 Test Files  3 passed (3)
      Tests  10 passed (10)
   Start at  14:24:54
   Duration  762ms (environment 67%, tests 16%, import 11%, transform 5%, worker 1%)


> harbor-desk@0.0.0 build
> tsc -b && vite build

vite v8.3.8 building client environment for production...
transforming...
✓ 26 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.39 kB │ gzip:  0.26 kB
dist/assets/index-DRvY3yC1.css    2.24 kB │ gzip:  0.87 kB
dist/assets/index-BRae2jy-.js   223.55 kB │ gzip: 70.05 kB

✓ built in 132ms

```
</details>

<details><summary>shell output (exit 0)</summary>

```
# SyncBadge

TLC reached 13 states and 22 steps. The chart draws 7 states and 11 arrows.
The view hides 4 steps, so the chart does not draw them.

## Rules that hold
BadgeShowsLatestSync, NoDeadlock

Wrote out-fixed
---
# SyncBadge

TLC reached 40 states and 89 steps. The chart draws 7 states and 13 arrows.
The chart does not draw 13 steps that stay in one chart state.
The view hides 8 steps, so the chart does not draw them.

## Rules that hold
BadgeShowsLatestSync, NoDeadlock

Wrote out-fixed-3

```
</details>

#### [  26.9s] readToolCall

```
{"path": "/tmp/sync-chart/out-fixed/chart.mmd"}
```

### ASSISTANT

It's fixed: when a sync finishes, the badge now changes only if no later press has started another sync. The model now passes the unchanged rule "the badge always shows the result of the most recent sync you started", with two presses and with three. The bug-path test passes, and `npm run check` passes (lint, all 10 tests, build).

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

## RESULT (success, 44s)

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
