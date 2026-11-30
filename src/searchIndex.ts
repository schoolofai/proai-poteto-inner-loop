import type { Message } from './messages'

const MAX_GRAM = 3
const ASCII_LIMIT = 128

export type SearchIndex = {
  messages: Message[]
  folded: string[]
  symbols: Uint8Array
  base: number
  slots: Int32Array
  bitsets: Uint32Array[]
  words: number
}

function isAscii(text: string): boolean {
  return !/[\u0080-\uffff]/.test(text)
}

function foldAscii(text: string): string {
  return isAscii(text) ? text.toLowerCase() : text.replace(/[A-Z]+/g, (letters) => letters.toLowerCase())
}

export function buildSearchIndex(messages: Message[]): SearchIndex {
  const sorted = messages.slice().sort((a, b) => b.date.localeCompare(a.date))
  const folded = sorted.map((message) => foldAscii(JSON.stringify(message)))

  const symbols = new Uint8Array(ASCII_LIMIT + 1)
  let alphabet = 0
  for (const text of folded) {
    for (let i = 0; i < text.length; i += 1) {
      const code = Math.min(text.charCodeAt(i), ASCII_LIMIT)
      if (symbols[code] === 0) {
        alphabet += 1
        symbols[code] = alphabet
      }
    }
  }

  const base = alphabet + 1
  const slots = new Int32Array(base ** MAX_GRAM).fill(-1)
  const bitsets: Uint32Array[] = []
  const words = Math.ceil(sorted.length / 32)
  const bitsetFor = (key: number) => {
    let slot = slots[key]
    if (slot === -1) {
      slot = bitsets.length
      slots[key] = slot
      bitsets.push(new Uint32Array(words))
    }
    return bitsets[slot]
  }
  for (let doc = 0; doc < folded.length; doc += 1) {
    const text = folded[doc]
    const word = doc >>> 5
    const bit = 1 << (doc & 31)
    let previous = 0
    let beforePrevious = 0
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i)
      const symbol = symbols[code < ASCII_LIMIT ? code : ASCII_LIMIT]
      if (i >= 2) bitsetFor((beforePrevious * base + previous) * base + symbol)[word] |= bit
      beforePrevious = previous
      previous = symbol
    }
    if (text.length >= 2) bitsetFor(beforePrevious * base + previous)[word] |= bit
    if (text.length >= 1) bitsetFor(previous)[word] |= bit
  }

  for (let length = MAX_GRAM; length > 1; length -= 1) {
    for (let key = base ** (length - 1); key < base ** length; key += 1) {
      if (slots[key] === -1) continue
      const source = bitsets[slots[key]]
      const prefix = bitsetFor(Math.floor(key / base))
      for (let word = 0; word < words; word += 1) prefix[word] |= source[word]
    }
  }

  return { messages: sorted, folded, symbols, base, slots, bitsets, words }
}

function gramBitset(index: SearchIndex, text: string, start: number, length: number): Uint32Array | undefined {
  let key = 0
  for (let i = start; i < start + length; i += 1) {
    const symbol = index.symbols[text.charCodeAt(i)]
    if (symbol === 0) return undefined
    key = key * index.base + symbol
  }
  const slot = index.slots[key]
  return slot === -1 ? undefined : index.bitsets[slot]
}

function collect(index: SearchIndex, bits: Uint32Array, verify?: (doc: number) => boolean): Message[] {
  const results: Message[] = []
  for (let word = 0; word < bits.length; word += 1) {
    let remaining = bits[word]
    while (remaining !== 0) {
      const doc = (word << 5) + 31 - Math.clz32(remaining & -remaining)
      remaining &= remaining - 1
      if (verify === undefined || verify(doc)) results.push(index.messages[doc])
    }
  }
  return results
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function searchIndex(index: SearchIndex, query: string): Message[] {
  if (!isAscii(query)) {
    const nonAscii = index.slots[index.symbols[ASCII_LIMIT]]
    if (nonAscii === -1) return []
    const pattern = new RegExp(escapeRegExp(query), 'i')
    return collect(index, index.bitsets[nonAscii], (doc) => pattern.test(JSON.stringify(index.messages[doc])))
  }
  const text = foldAscii(query)
  if (text.length === 0) return index.messages.slice()
  if (text.length <= MAX_GRAM) {
    const bits = gramBitset(index, text, 0, text.length)
    return bits === undefined ? [] : collect(index, bits)
  }
  const candidates = new Uint32Array(index.words).fill(0xffffffff)
  for (let start = 0; start + MAX_GRAM <= text.length; start += 1) {
    const bits = gramBitset(index, text, start, MAX_GRAM)
    if (bits === undefined) return []
    for (let word = 0; word < candidates.length; word += 1) candidates[word] &= bits[word]
  }
  return collect(index, candidates, (doc) => index.folded[doc].includes(text))
}
