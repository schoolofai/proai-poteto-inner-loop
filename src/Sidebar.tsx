import { SidebarItem } from './SidebarItem'
import { FOLDERS, type FolderId } from './folders'

type Props = {
  selected: FolderId
  unread: Record<FolderId, number>
  onSelect: (id: FolderId) => void
}

export function Sidebar({ selected, unread, onSelect }: Props) {
  return (
    <nav className="sidebar" aria-label="Folders">
      {FOLDERS.map((folder) => (
        <SidebarItem
          key={folder.id}
          folder={folder}
          unread={unread[folder.id]}
          selected={folder.id === selected}
          onSelect={onSelect}
        />
      ))}
    </nav>
  )
}
