import '@testing-library/jest-dom/vitest'
import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { App } from './App'
import { ARCHIVE_PRESSED_MS } from './ArchiveButton'
import { SyncIndicator } from './SyncIndicator'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function hasClass(element: Element, name: string, expected = true) {
  if (expected) expect(element).toHaveClass(name)
  else expect(element).not.toHaveClass(name)
}

test('initial selection, unread badges, sync and view are styled immediately', () => {
  const { getByRole, getAllByTestId } = render(<App />)
  hasClass(getByRole('button', { current: 'page' }), 'is-active')
  for (const badge of getAllByTestId('unread-badge')) {
    hasClass(badge, 'has-unread', badge.textContent !== '')
  }
  hasClass(getByRole('status'), 'is-online')
  hasClass(getByRole('button', { name: 'List' }), 'is-active')
})

test('toolbar classes follow each interaction immediately in both directions', () => {
  const { getByRole } = render(<App />)
  const panel = getByRole('main')
  for (const [label, panelClass] of [['Compact', 'compact'], ['Priority only', null]] as const) {
    const button = getByRole('button', { name: label })
    for (const active of [true, false]) {
      fireEvent.click(button)
      expect(button.getAttribute('aria-pressed')).toBe(String(active))
      hasClass(button, 'is-active', active)
      if (panelClass) hasClass(panel, panelClass, active)
    }
  }
  const search = getByRole('searchbox')
  fireEvent.focus(search)
  hasClass(search, 'is-focused')
  fireEvent.blur(search)
  hasClass(search, 'is-focused', false)
  for (const label of ['Preview', 'List']) {
    fireEvent.click(getByRole('button', { name: label }))
    for (const option of ['Preview', 'List']) {
      hasClass(getByRole('button', { name: option }), 'is-active', option === label)
    }
  }
})

test('folder selection follows changed state immediately', () => {
  const { getByTestId } = render(<App />)
  const inbox = getByTestId('folder-inbox')
  const next = getByTestId('folder-sent')
  fireEvent.click(next)
  hasClass(inbox, 'is-active', false)
  hasClass(next, 'is-active')
  fireEvent.click(inbox)
  hasClass(inbox, 'is-active')
  hasClass(next, 'is-active', false)
})

test('unread badge pulses on a fresh element each time the count rises', () => {
  const { getByRole, getByTestId } = render(<App />)
  const badge = () => getByTestId('folder-inbox').querySelector('[data-testid="unread-badge"]')!
  hasClass(badge(), 'pulse', false)
  let previous = badge()
  for (let i = 0; i < 2; i++) {
    fireEvent.click(getByRole('button', { name: 'Simulate new message' }))
    hasClass(badge(), 'pulse')
    hasClass(badge(), 'has-unread')
    expect(badge()).not.toBe(previous)
    previous = badge()
  }
})

test('archive is pressed for a fixed window and moves the selected folder count', () => {
  vi.useFakeTimers()
  const { getByTestId } = render(<App />)
  const archive = getByTestId('archive-button')
  const badge = (id: string) =>
    getByTestId(`folder-${id}`).querySelector('[data-testid="unread-badge"]')!
  expect(getByTestId('folder-archive')).toHaveTextContent('Archive')
  expect(archive.getAttribute('aria-pressed')).toBe('false')
  hasClass(archive, 'is-active', false)
  expect(badge('inbox')).toHaveTextContent('3')
  expect(badge('archive')).toHaveTextContent('')

  fireEvent.click(archive)
  expect(archive.getAttribute('aria-pressed')).toBe('true')
  hasClass(archive, 'is-active')
  expect(badge('inbox')).toHaveTextContent('')
  hasClass(badge('inbox'), 'has-unread', false)
  expect(badge('archive')).toHaveTextContent('3')
  hasClass(badge('archive'), 'has-unread')

  act(() => vi.advanceTimersByTime(ARCHIVE_PRESSED_MS - 1))
  hasClass(archive, 'is-active')
  act(() => vi.advanceTimersByTime(1))
  expect(archive.getAttribute('aria-pressed')).toBe('false')
  hasClass(archive, 'is-active', false)

  fireEvent.click(getByTestId('folder-drafts'))
  fireEvent.click(archive)
  expect(badge('drafts')).toHaveTextContent('')
  expect(badge('archive')).toHaveTextContent('4')
})

test('archive is disabled while the Archive folder is selected', () => {
  const { getByTestId } = render(<App />)
  fireEvent.click(getByTestId('folder-archive'))
  expect(getByTestId('archive-button')).toBeDisabled()
  fireEvent.click(getByTestId('folder-inbox'))
  expect(getByTestId('archive-button')).toBeEnabled()
})

test('archive pressed timer is cleared on unmount', () => {
  vi.useFakeTimers()
  const { getByTestId, unmount } = render(<App />)
  fireEvent.click(getByTestId('archive-button'))
  expect(vi.getTimerCount()).toBe(1)
  unmount()
  expect(vi.getTimerCount()).toBe(0)
})

test('sync styling follows online prop changes immediately', () => {
  const { getByRole, rerender } = render(<SyncIndicator online />)
  for (const online of [false, true]) {
    rerender(<SyncIndicator online={online} />)
    hasClass(getByRole('status'), 'is-online', online)
  }
})
