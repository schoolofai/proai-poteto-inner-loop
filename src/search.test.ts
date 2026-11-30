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

test('finds one- and two-character queries', () => {
  expect(searchMessages(sample, 'Q')).toEqual([])
  expect(searchMessages(sample, '?').map((m) => m.id)).toEqual(['c'])
  expect(searchMessages(sample, 'rS').map((m) => m.id)).toEqual(['c'])
})

test('matches non-ASCII text case-insensitively', () => {
  const accented: Message[] = [
    { ...sample[0], id: 'z', from: 'Zoë Ångström', body: 'Café notes.' },
    ...sample,
  ]
  expect(searchMessages(accented, 'ÅNGSTRÖM').map((m) => m.id)).toEqual(['z'])
  expect(searchMessages(accented, 'zoë').map((m) => m.id)).toEqual(['z'])
  expect(searchMessages(accented, 'é not').map((m) => m.id)).toEqual(['z'])
  expect(searchMessages(accented, 'CAF').map((m) => m.id)).toEqual(['z'])
})

test('finds a phrase deep inside a very long message', () => {
  const filler = 'lorem ipsum '.repeat(10_000)
  const long: Message[] = [{ ...sample[2], body: `${filler}Signed Contract ${filler}` }, sample[0]]
  expect(searchMessages(long, 'signed contract').map((m) => m.id)).toEqual(['c'])
})

test('matches the same messages as a case-insensitive scan of each message', () => {
  const mailbox = generateMessages(2_000)
  for (const query of ['b', 'Bu', 'budget', 'ADA BYRNE', 'sign-off from finance', '2026-03', 'inbox', 'xq']) {
    const expected = mailbox
      .filter((message) => JSON.stringify(message).toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => b.date.localeCompare(a.date))
    expect(searchMessages(mailbox, query)).toEqual(expected)
  }
})

test('returns newest first across the generated mailbox', () => {
  const results = searchMessages(generateMessages(2_000), 'budget')
  expect(results.length).toBeGreaterThan(0)
  for (let i = 1; i < results.length; i += 1) {
    expect(results[i - 1].date >= results[i].date).toBe(true)
  }
})
