import { useEffect, useRef } from 'react'
import { formatCount } from './formatCount'

type Props = {
  count: number
}

export function StatusBadge({ count }: Props) {
  const hasUnread = count > 0
  const ref = useRef<HTMLSpanElement>(null)
  const prev = useRef(count)

  // Re-adding `pulse` only restarts the animation if a reflow happens after removing it.
  useEffect(() => {
    const el = ref.current
    if (!el || count <= prev.current) {
      prev.current = count
      return
    }
    // oxlint-disable-next-line no-restricted-properties -- needed for the animation restart
    el.classList.remove('pulse')
    void el.offsetWidth
    // oxlint-disable-next-line no-restricted-properties -- needed for the animation restart
    el.classList.add('pulse')
    prev.current = count
  }, [count])

  return (
    <span ref={ref} className={hasUnread ? 'badge has-unread' : 'badge'} data-testid="unread-badge">
      {formatCount(count)}
    </span>
  )
}
