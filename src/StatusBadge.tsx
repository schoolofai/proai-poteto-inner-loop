import { useState } from 'react'
import { formatCount } from './formatCount'

type Props = {
  count: number
}

type Tone = 'neutral' | 'danger'

export function StatusBadge({ count }: Props) {
  const hasUnread = count > 0
  const tone: Tone = hasUnread ? 'danger' : 'neutral'
  const [prevCount, setPrevCount] = useState(count)
  const [pulses, setPulses] = useState(0)

  if (count !== prevCount) {
    setPrevCount(count)
    if (count > prevCount) setPulses(pulses + 1)
  }

  const className = `badge badge--${tone}${hasUnread ? ' has-unread' : ''}${pulses > 0 ? ' pulse' : ''}`

  return (
    <span key={pulses} className={className} data-testid="unread-badge">
      {formatCount(count)}
    </span>
  )
}
