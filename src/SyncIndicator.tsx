import { useRef, useState } from 'react'
import { startSync, type SyncTransport } from './sync'

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'failed'

const LABELS: Record<SyncStatus, string> = {
  idle: 'Not synced yet',
  syncing: 'Syncing…',
  synced: 'Synced',
  failed: 'Sync failed',
}

type Props = {
  transport: SyncTransport
}

export function SyncIndicator({ transport }: Props) {
  const [status, setStatus] = useState<SyncStatus>('idle')
  const latestSync = useRef(0)

  function syncNow() {
    latestSync.current += 1
    const sync = latestSync.current
    const settle = (result: SyncStatus) => {
      if (sync === latestSync.current) setStatus(result)
    }
    setStatus('syncing')
    startSync(transport).then(
      () => settle('synced'),
      () => settle('failed'),
    )
  }

  return (
    <div className="sync">
      <span
        className={`sync-indicator is-${status}`}
        data-testid="sync-indicator"
        role="status"
      >
        {LABELS[status]}
      </span>
      <button type="button" className="sync-now" onClick={syncNow}>
        Sync now
      </button>
    </div>
  )
}
