import type { Message } from './messages'

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function searchMessages(messages: Message[], query: string): Message[] {
  const results: Message[] = []
  for (const message of messages) {
    const pattern = new RegExp(escapeRegExp(query), 'i')
    if (pattern.test(JSON.stringify(message))) {
      results.push(message)
    }
  }
  return results.sort((a, b) => b.date.localeCompare(a.date))
}
