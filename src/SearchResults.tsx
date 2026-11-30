import type { Message } from './messages'

type Props = {
  results: Message[]
}

export function SearchResults({ results }: Props) {
  return (
    <section className="search-results" aria-label="Search results">
      <p className="result-count" data-testid="result-count">
        {results.length === 1 ? '1 message' : `${results.length.toLocaleString('en-GB')} messages`}
      </p>
      <ul>
        {results.slice(0, 8).map((message) => (
          <li key={message.id} className={message.priority ? 'result is-priority' : 'result'}>
            <span className="result-from">{message.from}</span>
            <span className="result-subject">{message.subject}</span>
            <span className="result-date">{message.date.slice(0, 10)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
