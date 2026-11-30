import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { SearchField } from './SearchField'
import { PriorityFilter } from './PriorityFilter'
import { SyncIndicator } from './SyncIndicator'
import { MarkAllRead } from './MarkAllRead'
import { ViewToggle, type ViewMode } from './ViewToggle'
import { FOLDERS, folderLabel, type FolderId } from './folders'

const INITIAL_UNREAD = Object.fromEntries(
  FOLDERS.map((folder) => [folder.id, folder.unread]),
) as Record<FolderId, number>

export function App() {
  const [selected, setSelected] = useState<FolderId>('inbox')
  const [query, setQuery] = useState('')
  const [priorityOnly, setPriorityOnly] = useState(false)
  const [compact, setCompact] = useState(false)
  const [view, setView] = useState<ViewMode>('list')
  const [unread, setUnread] = useState(INITIAL_UNREAD)
  const currentUnread = unread[selected]

  return (
    <div className="app">
      <Sidebar selected={selected} unread={unread} onSelect={setSelected} />
      <main className={compact ? 'panel compact' : 'panel'}>
        <header className="toolbar">
          <SearchField value={query} onChange={setQuery} />
          <PriorityFilter
            active={priorityOnly}
            onToggle={() => setPriorityOnly((value) => !value)}
          />
          <button
            type="button"
            className={compact ? 'compact-toggle is-active' : 'compact-toggle'}
            aria-pressed={compact}
            onClick={() => setCompact((value) => !value)}
          >
            Compact
          </button>
          <ViewToggle view={view} onChange={setView} />
          <MarkAllRead
            onMarkAllRead={() =>
              setUnread((counts) =>
                Object.fromEntries(
                  Object.keys(counts).map((id) => [id, 0]),
                ) as Record<FolderId, number>,
              )
            }
          />
          <SyncIndicator online />
        </header>
        {import.meta.env.DEV && (
          <button
            type="button"
            className="simulate-message"
            onClick={() => setUnread((counts) => ({ ...counts, inbox: counts.inbox + 1 }))}
          >
            Simulate new message
          </button>
        )}
        <h1>{folderLabel(selected)}</h1>
        <p>
          {currentUnread === 0
            ? 'No unread messages.'
            : `${currentUnread} unread in this folder.`}
        </p>
        <p className="view-copy" data-testid="view-copy">
          {view === 'list' ? 'Showing a list of messages.' : 'Showing the preview pane.'}
          {priorityOnly ? ' Priority messages only.' : ''}
          {query ? ` Filtered by “${query}”.` : ''}
        </p>
      </main>
    </div>
  )
}
