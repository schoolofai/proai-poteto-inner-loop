import { useEffect, useRef, useState } from 'react'

export const ARCHIVE_PRESSED_MS = 600

type Props = {
  disabled: boolean
  onArchive: () => void
}

export function ArchiveButton({ disabled, onArchive }: Props) {
  const [pressed, setPressed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleClick() {
    onArchive()
    setPressed(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPressed(false), ARCHIVE_PRESSED_MS)
  }

  return (
    <button
      type="button"
      className={pressed ? 'archive-btn is-active' : 'archive-btn'}
      data-testid="archive-button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={handleClick}
    >
      Archive
    </button>
  )
}
