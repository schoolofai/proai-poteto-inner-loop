export type FolderId = 'inbox' | 'sent' | 'drafts' | 'archive'

export type Folder = {
  id: FolderId
  label: string
  unread: number
}

export const FOLDERS: Folder[] = [
  { id: 'inbox', label: 'Inbox', unread: 3 },
  { id: 'sent', label: 'Sent', unread: 0 },
  { id: 'drafts', label: 'Drafts', unread: 1 },
  { id: 'archive', label: 'Archive', unread: 0 },
]

export function folderLabel(id: FolderId): string {
  const found = FOLDERS.find((folder) => folder.id === id)
  if (!found) {
    throw new Error(`Unknown folder: ${id}`)
  }
  return found.label
}

export function moveToArchive(
  counts: Record<FolderId, number>,
  id: FolderId,
): Record<FolderId, number> {
  if (id === 'archive') return counts
  return { ...counts, archive: counts.archive + counts[id], [id]: 0 }
}
