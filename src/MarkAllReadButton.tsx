import { useEffect, useRef } from 'react'
import { deferVisualClass } from './deferVisualClass'

type Props = {
  active: boolean
  onMarkAllRead: () => void
}

export function MarkAllReadButton({ active, onMarkAllRead }: Props) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    return deferVisualClass(ref.current, 'is-active', active)
  }, [active])

  return (
    <button
      ref={ref}
      type="button"
      className="mark-all-read"
      data-testid="mark-all-read"
      aria-busy={active}
      onClick={onMarkAllRead}
    >
      Mark all read
    </button>
  )
}
