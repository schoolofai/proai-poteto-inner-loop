import '@testing-library/jest-dom/vitest'
import { afterEach, expect, test } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { SyncIndicator } from './SyncIndicator'
import { fakeTransport, type SyncTransport } from './sync'

afterEach(cleanup)

test('Sync now shows Syncing, then Synced when the sync succeeds', async () => {
  const { getByRole, findByText } = render(
    <SyncIndicator transport={fakeTransport([{ delayMs: 5, ok: true }])} />,
  )
  fireEvent.click(getByRole('button', { name: 'Sync now' }))
  expect(getByRole('status')).toHaveTextContent('Syncing…')
  expect(await findByText('Synced')).toHaveClass('is-synced')
})

test('Sync now shows Sync failed when the sync fails', async () => {
  const { getByRole, findByText } = render(
    <SyncIndicator transport={fakeTransport([{ delayMs: 5, ok: false }])} />,
  )
  fireEvent.click(getByRole('button', { name: 'Sync now' }))
  expect(await findByText('Sync failed')).toHaveClass('is-failed')
})

test('you can try again after a failed sync', async () => {
  const { getByRole, findByText } = render(
    <SyncIndicator
      transport={fakeTransport([
        { delayMs: 5, ok: false },
        { delayMs: 5, ok: true },
      ])}
    />,
  )
  const button = getByRole('button', { name: 'Sync now' })
  fireEvent.click(button)
  await findByText('Sync failed')
  fireEvent.click(button)
  expect(getByRole('status')).toHaveTextContent('Syncing…')
  expect(await findByText('Synced')).toHaveClass('is-synced')
})

function heldTransport() {
  const syncs: { resolve: () => void; reject: (error: Error) => void }[] = []
  const transport: SyncTransport = () =>
    new Promise<void>((resolve, reject) => {
      syncs.push({ resolve, reject })
    })
  return { transport, syncs }
}

test('an earlier sync that finishes first does not replace your latest sync on the badge', async () => {
  const { transport, syncs } = heldTransport()
  const { getByRole } = render(<SyncIndicator transport={transport} />)
  const button = getByRole('button', { name: 'Sync now' })
  expect(getByRole('status')).toHaveTextContent('Not synced yet')

  fireEvent.click(button)
  expect(getByRole('status')).toHaveTextContent('Syncing…')

  fireEvent.click(button)
  expect(getByRole('status')).toHaveTextContent('Syncing…')

  await act(async () => syncs[0].resolve())
  expect(getByRole('status')).toHaveTextContent('Syncing…')
  expect(getByRole('status')).toHaveClass('is-syncing')
})
