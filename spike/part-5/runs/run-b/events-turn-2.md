## USER

/benchmark-checklist on that result

### [   0.0s] ASSISTANT

I'll check the claim against each question in the checklist. Here is the claim as I'd ship it: *"Steady-state search over the 20,000-message mailbox is 193x faster in total across 17 queries (292 ms → 1.52 ms), median of 5 alternating runs. The first non-empty search pays a one-time build of about 190 ms, and the index keeps about 36 MB."*

Several questions are already answered by earlier runs. Two have gaps. Each query was timed 30 times in a row, which flatters the new side, since its index stays hot in the CPU cache (question 2). And I never profiled the new query path (question 1). Running both now:

#### [   0.0s] shell

```
cd /tmp/bench && uptime && cat > rr.ts <<'EOF'
import { generateMessages } from '<worktree-run-b>/src/messages.ts'
const impl = process.argv[2]
const { searchMessages } = await import(impl === 'old' ? '/tmp/bench/search-old.ts' : '<worktree-run-b>/src/search.ts')
const messages = generateMessages()
const QUERIES = ['', 'b', 'bu', 'bud', 'budg', 'budget', 'ada', 'ada byrne', 'invoice', 'Follow-up on', 'friday', 'sign-off from finance', 'zebra', 'lunch?', '2026-03', 'inbox', 'xq']
searchMessages(messages, 'warm')
const evict = new Int32Array(8 << 20)
const times: Record<string, number[]> = Object.fromEntries(QUERIES.map((q) => [q, []]))
let checksum = 0, results = 0
for (let round = 0; round < 30; round++) {
  for (const q of QUERIES) {
    for (let i = 0; i < evict.length; i += 16) evict[i] += 1
    const t = performance.now()
    const res = searchMessages(messages, q)
    times[q].push(performance.now() - t)
    checksum += res.length + (res.length ? res[0].id.charCodeAt(5) : 0); results += res.length
  }
}
const med = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1]
const perQuery = Object.fromEntries(QUERIES.map((q) => [q, med(times[q])]))
const total = Object.values(perQuery).reduce((a, b) => a + b, 0)
const withResults = QUERIES.filter((q) => !['zebra', 'lunch?', 'xq'].includes(q)).reduce((a, q) => a + perQuery[q], 0)
console.log(JSON.stringify({ impl, total, withResults, perQuery, checksum, results }))
EOF
for i in 1 2 3 4 5; do node rr.ts old; node rr.ts new; done > rr.jsonl && node -e '
const runs=require("fs").readFileSync("rr.jsonl","utf8").trim().split("\n").map(JSON.parse)
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1]; const f=a=>`${med(a).toFixed(3)} [${Math.min(...a).toFixed(3)}–${Math.max(...a).toFixed(3)}]`
const o=runs.filter(r=>r.impl==="old"),n=runs.filter(r=>r.impl==="new")
console.log("checksums",[...new Set(runs.map(r=>r.checksum))],"results/run",[...new Set(runs.map(r=>r.results))])
console.log("TOTAL old",f(o.map(r=>r.total)),"new",f(n.map(r=>r.total)),(med(o.map(r=>r.total))/med(n.map(r=>r.total))).toFixed(0)+"x")
console.log("WITH-RESULTS old",f(o.map(r=>r.withResults)),"new",f(n.map(r=>r.withResults)),(med(o.map(r=>r.withResults))/med(n.map(r=>r.withResults))).toFixed(0)+"x")
for (const q of ["b","friday","sign-off from finance","inbox"]) {const a=o.map(r=>r.perQuery[q]),b=n.map(r=>r.perQuery[q]);console.log(JSON.stringify(q).padEnd(24),"old",f(a),"new",f(b),(med(a)/med(b)).toFixed(0)+"x")}'
```

#### [   4.6s] shell

```
cd /tmp/bench && cat > qprof.ts <<'EOF'
import { generateMessages } from '<worktree-run-b>/src/messages.ts'
import { searchMessages } from '<worktree-run-b>/src/search.ts'
const m = generateMessages(); searchMessages(m, 'b')
const Q = ['', 'b', 'bu', 'bud', 'budg', 'budget', 'ada', 'ada byrne', 'invoice', 'Follow-up on', 'friday', 'sign-off from finance', 'zebra', 'lunch?', '2026-03', 'inbox', 'xq']
let s = 0; const t = performance.now(); while (performance.now() - t < 3000) for (const q of Q) s += searchMessages(m, q).length
console.log(s)
EOF
rm -rf qp && node --cpu-prof --cpu-prof-dir=qp qprof.ts >/dev/null && node -e '
const fs=require("fs");const f="qp/"+fs.readdirSync("qp")[0];const p=JSON.parse(fs.readFileSync(f));const self={};const byId={};p.nodes.forEach(n=>byId[n.id]=n);let tot=0
p.samples.forEach((s,i)=>{const n=byId[s];const k=n.callFrame.functionName+" "+n.callFrame.url.split("/").pop()+":"+n.callFrame.lineNumber;self[k]=(self[k]||0)+p.timeDeltas[i];tot+=p.timeDeltas[i]})
Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,8).forEach(([k,v])=>console.log((100*v/tot).toFixed(1).padStart(5)+"%",k))'
```

<details><summary>shell output (exit 0)</summary>

```
 31.8% trigramMatches search.ts:192
 22.7%  qprof.ts:0
  9.5% evaluate :-1
  8.0% searchMessages search.ts:216
  5.6% shortGramMatches search.ts:178
  4.4% (garbage collector) :-1
  4.0% buildTrigrams search.ts:134
  2.9% generateMessages messages.ts:50

```
</details>

<details><summary>shell output (exit 0)</summary>

```
 14:29:23 up 15:02,  0 users,  load average: 9.75, 4.60, 2.91
checksums [ 2180340 ] results/run [ 2158170 ]
TOTAL old 325.457 [309.822–476.602] new 2.356 [2.208–3.141] 138x
WITH-RESULTS old 271.782 [259.928–396.927] new 2.339 [2.191–3.123] 116x
"b"                      old 27.210 [25.599–40.724] new 0.285 [0.276–0.325] 96x
"friday"                 old 19.750 [18.339–34.149] new 0.307 [0.280–0.457] 64x
"sign-off from finance"  old 20.369 [18.563–33.751] new 0.349 [0.313–0.505] 58x
"inbox"                  old 24.221 [21.620–31.013] new 0.502 [0.458–0.719] 48x

```
</details>

### [  88.7s] ASSISTANT

The cache-evicted round-robin run shrinks the headline. The machine also got much busier during it (load average 9.75 on 8 cores), so I'll check what was running.

#### [  88.7s] shell

```
uptime; ps -eo pcpu,etime,args --sort=-pcpu | head -6 | cut -c1-120
```

<details><summary>shell output (exit 0)</summary>

```
 14:30:52 up 15:04,  0 users,  load average: 11.66, 6.55, 3.75
%CPU     ELAPSED COMMAND
 597       02:43 python3 -
 100       00:00 ps -eo pcpu,etime,args --sort=-pcpu
85.5       00:16 ffmpeg -hide_banner -i <other-workspace-file> 
52.3       00:52 python3 <other-workspace-file> <other-workspace-file> /workspa
40.9    07:46:17 <host-process> --disable-warning=ExperimentalWarning <host-process>

```
</details>

### ASSISTANT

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

## RESULT (success, 139s)

I'll check the claim against each question in the checklist. Here is the claim as I'd ship it: *"Steady-state search over the 20,000-message mailbox is 193x faster in total across 17 queries (292 ms → 1.52 ms), median of 5 alternating runs. The first non-empty search pays a one-time build of about 190 ms, and the index keeps about 36 MB."*

Several questions are already answered by earlier runs. Two have gaps. Each query was timed 30 times in a row, which flatters the new side, since its index stays hot in the CPU cache (question 2). And I never profiled the new query path (question 1). Running both now:The cache-evicted round-robin run shrinks the headline. The machine also got much busier during it (load average 9.75 on 8 cores), so I'll check what was running.**Verdict: faster, but the number I gave you was too high.** When each query runs once per round with the CPU caches flushed in between, search is **138x faster** in total across the 17 queries: 325 ms → 2.36 ms, median of 5 alternating runs, range 2.21–3.14 ms after. Leaving out the three queries with no matches, it's **116x**. My earlier 193x came from timing each query 30 times in a row, so the new side's index stayed in the CPU cache. Use 138x.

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
