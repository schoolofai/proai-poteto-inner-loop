#!/usr/bin/env node
// Independent search benchmark for Harbor Desk (Part 5).
// Usage: node scripts/bench-search.mjs <before-dir> <after-dir> [--runs 5] [--json out.json]
// Each run is a fresh Node process that loads that tree's src/messages.ts and src/search.ts,
// times the very first search (which pays for any index or cache build), does a warm-up pass with
// different queries, then times the 20 fixed queries once each.
// Sides alternate (before, after, before, after, ...). The result IDs of every query on the
// after side must match the before side exactly, in the same order.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const QUERIES = ['i', 'in', 'inv', 'invo', 'invoice', 'b', 'bu', 'budget', 'meeting', 'priya',
  'q', 'zzz', 're:', 'fwd', 'thursday', 'sign-off', 'security audit', 'ada', 'a', 'the']
const WARMUP = ['x', 'lunch', 'hello', 'zz', 'report q', 'tara']

async function worker(dir) {
  // Vite-style extensionless imports ('./searchIndex') resolve to .ts/.tsx, as the app's bundler does.
  registerHooks({
    resolve(specifier, context, next) {
      if (specifier.startsWith('.') && !path.extname(specifier) && context.parentURL) {
        for (const ext of ['.ts', '.tsx']) {
          const url = new URL(specifier + ext, context.parentURL)
          if (existsSync(url)) return next(url.href, context)
        }
      }
      return next(specifier, context)
    },
  })
  const t0 = performance.now()
  const { MESSAGES } = await import(pathToFileURL(path.join(dir, 'src/messages.ts')).href)
  const { searchMessages } = await import(pathToFileURL(path.join(dir, 'src/search.ts')).href)
  const loadMs = performance.now() - t0
  let t = performance.now()
  searchMessages(MESSAGES, WARMUP[0])
  const firstMs = performance.now() - t
  for (const q of WARMUP.slice(1)) searchMessages(MESSAGES, q)
  const warmupMs = performance.now() - t
  const perQuery = []
  const ids = []
  let total = 0
  for (const q of QUERIES) {
    t = performance.now()
    const result = searchMessages(MESSAGES, q)
    const ms = performance.now() - t
    total += ms
    perQuery.push(ms)
    ids.push(createHash('sha1').update(result.map((m) => m.id).join(',')).digest('hex').slice(0, 12) + ':' + result.length)
  }
  process.stdout.write(JSON.stringify({ loadMs, firstMs, warmupMs, total, perQuery, ids }))
}

function runSide(dir) {
  const r = spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', import.meta.filename, '--worker', dir], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`worker failed for ${dir}:\n${r.stderr}`)
  return JSON.parse(r.stdout)
}

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const f = (x) => x.toFixed(2)

async function main() {
  const args = process.argv.slice(2)
  if (args[0] === '--worker') return worker(args[1])
  const [beforeDir, afterDir] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'))
  const runs = Number(args[args.indexOf('--runs') + 1]) || 5
  const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
  const sides = { before: [], after: [] }
  for (let i = 0; i < runs; i += 1) {
    sides.before.push(runSide(path.resolve(beforeDir)))
    sides.after.push(runSide(path.resolve(afterDir)))
    console.log(`run ${i + 1}: before ${f(sides.before[i].total)} ms   after ${f(sides.after[i].total)} ms`)
  }
  const ref = sides.before[0].ids
  const mismatched = QUERIES.filter((q, k) => sides.after.some((r) => r.ids[k] !== ref[k]) || sides.before.some((r) => r.ids[k] !== ref[k]))
  const summary = {}
  for (const [name, rs] of Object.entries(sides)) {
    const totals = rs.map((r) => r.total)
    summary[name] = { median: median(totals), min: Math.min(...totals), max: Math.max(...totals), perQueryMedian: median(rs.flatMap((r) => r.perQuery)), firstMedian: median(rs.map((r) => r.firstMs)), loadMedian: median(rs.map((r) => r.loadMs)) }
  }
  console.log(`\n20 queries, ${runs} alternating runs per side (fresh process each run)`)
  for (const [name, s] of Object.entries(summary)) console.log(`${name.padEnd(6)}  20 queries: median ${f(s.median)} ms, range ${f(s.min)}–${f(s.max)} ms | first search in a fresh process: median ${f(s.firstMedian)} ms | module load: median ${f(s.loadMedian)} ms`)
  console.log(`speed-up (median before / median after): ${(summary.before.median / summary.after.median).toFixed(1)}x`)
  console.log(mismatched.length ? `RESULTS DIFFER on ${mismatched.length}/20 queries: ${mismatched.map((q) => JSON.stringify(q)).join(', ')}` : 'results identical on all 20 queries')
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ queries: QUERIES, runs, sides, summary, mismatched }, null, 2))
}

await main()
