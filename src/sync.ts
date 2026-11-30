export type SyncAttempt = { delayMs: number; ok: boolean }

export type SyncTransport = () => Promise<void>

const DEFAULT_ATTEMPT: SyncAttempt = { delayMs: 600, ok: true }

export function fakeTransport(plan: SyncAttempt[] = []): SyncTransport {
  let attempt = 0
  return () => {
    const { delayMs, ok } = plan[attempt] ?? DEFAULT_ATTEMPT
    attempt += 1
    return new Promise((resolve, reject) => {
      setTimeout(() => (ok ? resolve() : reject(new Error('Sync failed'))), delayMs)
    })
  }
}

export function planFromQuery(search: string): SyncAttempt[] {
  const raw = new URLSearchParams(search).get('syncPlan')
  if (!raw) return []
  return raw.split(',').map((step) => {
    const [delay, result] = step.split(':')
    return { delayMs: Number(delay), ok: result !== 'fail' }
  })
}

export function startSync(transport: SyncTransport): Promise<void> {
  return transport()
}
