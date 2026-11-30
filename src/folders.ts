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

export function archiveFolder(folders: Folder[], id: FolderId): Folder[] {
  if (id === 'archive') return folders
  const moved = folders.find((folder) => folder.id === id)?.unread ?? 0
  return folders.map((folder) => {
    if (folder.id === id) return { ...folder, unread: 0 }
    if (folder.id === 'archive') return { ...folder, unread: folder.unread + moved }
    return folder
  })
}

export function folderLabel(id: FolderId): string {
  const found = FOLDERS.find((folder) => folder.id === id)
  if (!found) {
    throw new Error(`Unknown folder: ${id}`)
  }
  return found.label
}
