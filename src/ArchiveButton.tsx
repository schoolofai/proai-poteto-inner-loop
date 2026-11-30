import { useEffect, useRef } from 'react'
import { deferVisualClass } from './deferVisualClass'

type Props = {
  active: boolean
  onArchive: () => void
}

export function ArchiveButton({ active, onArchive }: Props) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    return deferVisualClass(ref.current, 'is-active', active)
  }, [active])

  return (
    <button
      ref={ref}
      type="button"
      className="archive-btn"
      data-testid="archive-button"
      aria-pressed={active}
      onClick={onArchive}
    >
      Archive
    </button>
  )
}
