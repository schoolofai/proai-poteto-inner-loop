import { SidebarItem } from './SidebarItem'
import { FOLDERS, type Folder, type FolderId } from './folders'

type Props = {
  selected: FolderId
  onSelect: (id: FolderId) => void
  folders?: Folder[]
}

export function Sidebar({ selected, onSelect, folders = FOLDERS }: Props) {
  return (
    <nav className="sidebar" aria-label="Folders">
      {folders.map((folder) => (
        <SidebarItem
          key={folder.id}
          folder={folder}
          selected={folder.id === selected}
          onSelect={onSelect}
        />
      ))}
    </nav>
  )
}
