import { useEffect, useRef, useState } from 'react'

export const MARK_ALL_READ_ACTIVE_MS = 600

type Props = {
  onMarkAllRead: () => void
}

export function MarkAllRead({ onMarkAllRead }: Props) {
  const [active, setActive] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleClick() {
    onMarkAllRead()
    setActive(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setActive(false), MARK_ALL_READ_ACTIVE_MS)
  }

  return (
    <button
      type="button"
      className={active ? 'mark-all-read is-active' : 'mark-all-read'}
      data-testid="mark-all-read"
      onClick={handleClick}
    >
      Mark all read
    </button>
  )
}
