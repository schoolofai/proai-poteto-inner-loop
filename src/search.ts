import type { Message } from './messages'
import { buildSearchIndex, searchIndex, type SearchIndex } from './searchIndex'

const indexes = new WeakMap<Message[], SearchIndex>()

export function searchMessages(messages: Message[], query: string): Message[] {
  let index = indexes.get(messages)
  if (index === undefined) {
    index = buildSearchIndex(messages)
    indexes.set(messages, index)
  }
  return searchIndex(index, query)
}
