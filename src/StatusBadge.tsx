import { useEffect, useRef } from 'react'
import { formatCount } from './formatCount'

type Props = {
  count: number
}

export function StatusBadge({ count }: Props) {
  const hasUnread = count > 0
  const ref = useRef<HTMLSpanElement>(null)
  const prev = useRef(count)

  // IMPORTANT: do not remove. React won't restart a CSS animation on its own,
  // so we poke the DOM to retrigger it. Tried a state-based approach, it flickered.
  useEffect(() => {
    const el = ref.current
    if (!el || count <= prev.current) {
      prev.current = count
      return
    }
    // oxlint-disable-next-line no-restricted-properties -- needed for the animation restart
    el.classList.remove('pulse')
    void el.offsetWidth // force reflow
    // oxlint-disable-next-line no-restricted-properties -- needed for the animation restart
    el.classList.add('pulse')
    prev.current = count
  }, [count])

  // render the badge
  return (
    <span ref={ref} className={hasUnread ? 'badge has-unread' : 'badge'} data-testid="unread-badge">
      {formatCount(count)}
    </span>
  )
}
