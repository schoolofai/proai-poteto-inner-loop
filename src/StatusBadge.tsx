import { useState } from 'react'
import { formatCount } from './formatCount'

type Props = {
  count: number
}

export function StatusBadge({ count }: Props) {
  const hasUnread = count > 0
  const [prevCount, setPrevCount] = useState(count)
  const [pulses, setPulses] = useState(0)

  if (count !== prevCount) {
    setPrevCount(count)
    if (count > prevCount) setPulses(pulses + 1)
  }

  const className = `badge${hasUnread ? ' has-unread' : ''}${pulses > 0 ? ' pulse' : ''}`

  return (
    <span key={pulses} className={className} data-testid="unread-badge">
      {formatCount(count)}
    </span>
  )
}
