export type FolderId = 'inbox' | 'sent' | 'drafts'

export type Folder = {
  id: FolderId
  label: string
  unread: number
}

export const FOLDERS: Folder[] = [
  { id: 'inbox', label: 'Inbox', unread: 3 },
  { id: 'sent', label: 'Sent', unread: 0 },
  { id: 'drafts', label: 'Drafts', unread: 1 },
]

export function folderLabel(id: FolderId): string {
  const found = FOLDERS.find((folder) => folder.id === id)
  if (!found) {
    throw new Error(`Unknown folder: ${id}`)
  }
  return found.label
}

export const FOLDER_ORDER: FolderId[] = ['inbox', 'drafts', 'sent']

export function sortFolders(folders: Folder[]): Folder[] {
  return [...folders].sort((a, b) => FOLDER_ORDER.indexOf(a.id) - FOLDER_ORDER.indexOf(b.id))
}
