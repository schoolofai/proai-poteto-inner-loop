import { useState } from 'react'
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

  function syncNow() {
    setStatus('syncing')
    startSync(transport).then(
      () => setStatus('synced'),
      () => setStatus('failed'),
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
