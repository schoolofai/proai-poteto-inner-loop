import type { Message } from './messages'

const ASCII = 128
const SHORT_GRAM_KEYS = ASCII + ASCII * ASCII
const TRIGRAM_BITS = 16
const TRIGRAM_BUCKETS = 1 << TRIGRAM_BITS
const MAX_HINT = 0xffff

type ShortGrams = {
  rowAt: Int32Array
  bits: Int32Array
  words: number
}

type Trigrams = {
  offsets: Int32Array
  docs: Int32Array
  firstAt: Uint16Array
}

type GramIndex = {
  haystacks: string[]
  short: ShortGrams
  trigrams: Trigrams
}

type SearchIndex = {
  sorted: Message[]
  grams?: GramIndex
}

const indexes = new WeakMap<Message[], SearchIndex>()

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function isAscii(text: string): boolean {
  return /^[\x00-\x7f]*$/.test(text)
}

function lowerAscii(text: string): string {
  return isAscii(text) ? text.toLowerCase() : text.replace(/[A-Z]+/g, (run) => run.toLowerCase())
}

function shortGramKey(text: string): number {
  const a = text.charCodeAt(0)
  return text.length === 1 ? a : bigramKey(a, text.charCodeAt(1))
}

function bigramKey(a: number, b: number): number {
  return ASCII + ((a << 7) | b)
}

function trigramKey(a: number, b: number, c: number): number {
  return Math.imul((a << 14) | (b << 7) | c, 0x9e3779b1) >>> (32 - TRIGRAM_BITS)
}

class BitRows {
  readonly rowAt = new Int32Array(SHORT_GRAM_KEYS).fill(-1)
  readonly words: number
  bits: Int32Array
  used = 0

  constructor(docCount: number) {
    this.words = (docCount + 31) >>> 5
    this.bits = new Int32Array(this.words * 1024)
  }

  row(key: number): number {
    let row = this.rowAt[key]
    if (row < 0) {
      row = this.rowAt[key] = this.used
      this.used += this.words
      if (this.used > this.bits.length) {
        const grown = new Int32Array(this.bits.length * 2)
        grown.set(this.bits)
        this.bits = grown
      }
    }
    return row
  }
}

function buildShortGrams(haystacks: string[]): ShortGrams {
  const rows = new BitRows(haystacks.length)
  for (let doc = 0; doc < haystacks.length; doc += 1) {
    const text = haystacks[doc]
    const word = doc >>> 5
    const bit = 1 << (doc & 31)
    let b = ASCII
    for (let at = 0; at < text.length; at += 1) {
      const c = text.charCodeAt(at)
      if (c < ASCII) {
        const row = rows.row(b < ASCII ? bigramKey(b, c) : c)
        rows.bits[row + word] |= bit
      }
      b = c
    }
  }
  for (let first = 0; first < ASCII; first += 1) {
    for (let second = 0; second < ASCII; second += 1) {
      const from = rows.rowAt[bigramKey(first, second)]
      if (from < 0) continue
      const to = rows.row(second)
      for (let word = 0; word < rows.words; word += 1) rows.bits[to + word] |= rows.bits[from + word]
    }
  }
  return { rowAt: rows.rowAt, bits: rows.bits.slice(0, rows.used), words: rows.words }
}

function countTrigrams(haystacks: string[]): Int32Array {
  const counts = new Int32Array(TRIGRAM_BUCKETS)
  const lastDoc = new Int32Array(TRIGRAM_BUCKETS).fill(-1)
  for (let doc = 0; doc < haystacks.length; doc += 1) {
    const text = haystacks[doc]
    let a = ASCII
    let b = ASCII
    for (let at = 0; at < text.length; at += 1) {
      const c = text.charCodeAt(at)
      if (a < ASCII && b < ASCII && c < ASCII) {
        const key = trigramKey(a, b, c)
        if (lastDoc[key] !== doc) {
          lastDoc[key] = doc
          counts[key] += 1
        }
      }
      a = b
      b = c
    }
  }
  return counts
}

function buildTrigrams(haystacks: string[]): Trigrams {
  const counts = countTrigrams(haystacks)
  const offsets = new Int32Array(TRIGRAM_BUCKETS + 1)
  for (let key = 0; key < TRIGRAM_BUCKETS; key += 1) offsets[key + 1] = offsets[key] + counts[key]
  const docs = new Int32Array(offsets[TRIGRAM_BUCKETS])
  const firstAt = new Uint16Array(offsets[TRIGRAM_BUCKETS])
  const cursor = offsets.slice(0, TRIGRAM_BUCKETS)
  const lastDoc = new Int32Array(TRIGRAM_BUCKETS).fill(-1)
  for (let doc = 0; doc < haystacks.length; doc += 1) {
    const text = haystacks[doc]
    let a = ASCII
    let b = ASCII
    for (let at = 0; at < text.length; at += 1) {
      const c = text.charCodeAt(at)
      if (a < ASCII && b < ASCII && c < ASCII) {
        const key = trigramKey(a, b, c)
        if (lastDoc[key] !== doc) {
          lastDoc[key] = doc
          const entry = cursor[key]++
          docs[entry] = doc
          firstAt[entry] = Math.min(at - 2, MAX_HINT)
        }
      }
      a = b
      b = c
    }
  }
  return { offsets, docs, firstAt }
}

function buildGrams(sorted: Message[]): GramIndex {
  const haystacks = sorted.map((message) => lowerAscii(JSON.stringify(message)))
  return { haystacks, short: buildShortGrams(haystacks), trigrams: buildTrigrams(haystacks) }
}

function indexFor(messages: Message[]): SearchIndex {
  let index = indexes.get(messages)
  if (!index) {
    index = { sorted: [...messages].sort((a, b) => b.date.localeCompare(a.date)) }
    indexes.set(messages, index)
  }
  return index
}

function shortGramMatches(sorted: Message[], { rowAt, bits, words }: ShortGrams, needle: string): Message[] {
  const row = rowAt[shortGramKey(needle)]
  const matches: Message[] = []
  if (row < 0) return matches
  for (let word = 0; word < words; word += 1) {
    let mask = bits[row + word]
    while (mask !== 0) {
      matches.push(sorted[(word << 5) | (31 - Math.clz32(mask & -mask))])
      mask &= mask - 1
    }
  }
  return matches
}

function trigramMatches(sorted: Message[], { haystacks, trigrams }: GramIndex, needle: string): Message[] {
  const { offsets, docs, firstAt } = trigrams
  let rarest = -1
  let gramAt = 0
  for (let at = 0; at + 3 <= needle.length; at += 1) {
    const key = trigramKey(needle.charCodeAt(at), needle.charCodeAt(at + 1), needle.charCodeAt(at + 2))
    if (rarest < 0 || offsets[key + 1] - offsets[key] < offsets[rarest + 1] - offsets[rarest]) {
      rarest = key
      gramAt = at
    }
  }
  const matches: Message[] = []
  for (let entry = offsets[rarest]; entry < offsets[rarest + 1]; entry += 1) {
    const doc = docs[entry]
    if (haystacks[doc].includes(needle, Math.max(0, firstAt[entry] - gramAt))) matches.push(sorted[doc])
  }
  return matches
}

function regexSearch(sorted: Message[], query: string): Message[] {
  const pattern = new RegExp(escapeRegExp(query), 'i')
  return sorted.filter((message) => pattern.test(JSON.stringify(message)))
}

export function searchMessages(messages: Message[], query: string): Message[] {
  const index = indexFor(messages)
  if (query === '') return [...index.sorted]
  if (!isAscii(query)) return regexSearch(index.sorted, query)
  index.grams ??= buildGrams(index.sorted)
  const needle = query.toLowerCase()
  return needle.length < 3
    ? shortGramMatches(index.sorted, index.grams.short, needle)
    : trigramMatches(index.sorted, index.grams, needle)
}
