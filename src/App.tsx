import { useEffect, useState } from 'react'
import { Sidebar } from './Sidebar'
import { SearchField } from './SearchField'
import { PriorityFilter } from './PriorityFilter'
import { ArchiveButton } from './ArchiveButton'
import { SyncIndicator } from './SyncIndicator'
import { ViewToggle, type ViewMode } from './ViewToggle'
import { FOLDERS, archiveFolder, folderLabel, type FolderId } from './folders'

const ARCHIVE_ACTIVE_MS = 300

export function App() {
  const [selected, setSelected] = useState<FolderId>('inbox')
  const [query, setQuery] = useState('')
  const [priorityOnly, setPriorityOnly] = useState(false)
  const [view, setView] = useState<ViewMode>('list')
  const [folders, setFolders] = useState(FOLDERS)
  const [archiving, setArchiving] = useState(false)
  const current = folders.find((folder) => folder.id === selected)!

  useEffect(() => {
    if (!archiving) return
    const timer = window.setTimeout(() => setArchiving(false), ARCHIVE_ACTIVE_MS)
    return () => window.clearTimeout(timer)
  }, [archiving])

  function archiveCurrent() {
    if (selected === 'archive') return
    setFolders((value) => archiveFolder(value, selected))
    setArchiving(true)
  }

  return (
    <div className="app">
      <Sidebar selected={selected} onSelect={setSelected} folders={folders} />
      <main className="panel">
        <header className="toolbar">
          <SearchField value={query} onChange={setQuery} />
          <PriorityFilter
            active={priorityOnly}
            onToggle={() => setPriorityOnly((value) => !value)}
          />
          <ArchiveButton active={archiving} onArchive={archiveCurrent} />
          <ViewToggle view={view} onChange={setView} />
          <SyncIndicator online />
        </header>
        <h1>{folderLabel(selected)}</h1>
        <p>
          {current.unread === 0
            ? 'No unread messages.'
            : `${current.unread} unread in this folder.`}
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
