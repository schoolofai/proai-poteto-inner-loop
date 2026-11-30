import '@testing-library/jest-dom/vitest'
import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { SyncIndicator } from './SyncIndicator'
import { fakeTransport } from './sync'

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
