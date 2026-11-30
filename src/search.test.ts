import { expect, test } from 'vitest'
import { generateMessages, type Message } from './messages'
import { searchMessages } from './search'

const sample: Message[] = [
  { id: 'a', folder: 'inbox', from: 'Ada Byrne', subject: 'Invoice for March', body: 'Paid.', date: '2026-03-02T10:00:00.000Z', priority: false },
  { id: 'b', folder: 'sent', from: 'Bilal Haddad', subject: 'Roadmap', body: 'See the invoice thread.', date: '2026-04-01T09:00:00.000Z', priority: true },
  { id: 'c', folder: 'drafts', from: 'Chloe Martin', subject: 'Lunch?', body: 'Thursday works.', date: '2026-01-15T12:00:00.000Z', priority: false },
]

test('finds a word in the subject, sender or body', () => {
  expect(searchMessages(sample, 'invoice').map((m) => m.id)).toEqual(['b', 'a'])
  expect(searchMessages(sample, 'chloe').map((m) => m.id)).toEqual(['c'])
})

test('is case-insensitive', () => {
  expect(searchMessages(sample, 'ROADMAP').map((m) => m.id)).toEqual(['b'])
})

test('returns nothing when nothing matches', () => {
  expect(searchMessages(sample, 'zebra')).toEqual([])
})

test('treats regex characters as plain text', () => {
  expect(searchMessages(sample, 'lunch?').map((m) => m.id)).toEqual(['c'])
})

test('matches accented text case-insensitively', () => {
  const accented: Message[] = [...sample, { ...sample[2], id: 'd', from: 'Zoë Brontë' }]
  expect(searchMessages(accented, 'ZOË').map((m) => m.id)).toEqual(['d'])
})

test('returns newest first across the generated mailbox', () => {
  const results = searchMessages(generateMessages(2_000), 'budget')
  expect(results.length).toBeGreaterThan(0)
  for (let i = 1; i < results.length; i += 1) {
    expect(results[i - 1].date >= results[i].date).toBe(true)
  }
})
