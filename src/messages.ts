import type { FolderId } from './folders'

export type Message = {
  id: string
  folder: FolderId
  from: string
  subject: string
  body: string
  date: string
  priority: boolean
}

const PEOPLE = [
  'Ada Byrne', 'Bilal Haddad', 'Chloe Martin', 'Dev Patel', 'Elena Rossi', 'Farah Khan',
  'Gus Okafor', 'Hana Sato', 'Ivan Petrov', 'Jade Wu', 'Kofi Mensah', 'Lena Fischer',
  'Marco Silva', 'Nina Olsen', 'Omar Aziz', 'Priya Nair', 'Quinn Doyle', 'Rosa Lopez',
  'Sam Carter', 'Tara Singh', 'Uma Reddy', 'Victor Hugo', 'Wen Li', 'Yusuf Demir',
]

const TOPICS = [
  'invoice', 'contract', 'meeting', 'roadmap', 'launch', 'budget', 'hiring', 'design review',
  'quarterly report', 'travel', 'onboarding', 'security audit', 'release notes', 'customer call',
  'renewal', 'offsite', 'migration', 'incident', 'feedback', 'pricing',
]

const VERBS = [
  'Quick question about', 'Follow-up on', 'Draft of', 'Notes from', 'Reminder:', 'Update on',
  'Re:', 'Fwd:', 'Action needed:', 'Thoughts on',
]

const FILLER = [
  'Let me know if this works for you.', 'I attached the latest version.', 'Can we move this to Thursday?',
  'Thanks for the quick turnaround.', 'The numbers look better than last month.', 'Please review before Friday.',
  'I have added comments inline.', 'We still need sign-off from finance.', 'Happy to jump on a call.',
  'This is blocking the next step.', 'See the thread below for context.', 'No rush on this one.',
]

const FOLDER_IDS: FolderId[] = ['inbox', 'inbox', 'inbox', 'sent', 'drafts']

function mulberry32(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateMessages(count = 20_000, seed = 5): Message[] {
  const random = mulberry32(seed)
  const pick = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)]
  const start = Date.UTC(2025, 0, 1)
  const span = Date.UTC(2026, 10, 1) - start
  const messages: Message[] = []
  for (let index = 0; index < count; index += 1) {
    const topic = pick(TOPICS)
    const sentences = 2 + Math.floor(random() * 4)
    const body = [`Hi, this is about the ${topic}.`]
    for (let s = 0; s < sentences; s += 1) body.push(pick(FILLER))
    messages.push({
      id: `m${String(index).padStart(5, '0')}`,
      folder: pick(FOLDER_IDS),
      from: pick(PEOPLE),
      subject: `${pick(VERBS)} ${topic}`,
      body: body.join(' '),
      date: new Date(start + Math.floor(random() * span)).toISOString(),
      priority: random() < 0.12,
    })
  }
  return messages
}

export const MESSAGES = generateMessages()
