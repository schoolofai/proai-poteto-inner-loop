import '@testing-library/jest-dom/vitest'
import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { App } from './App'
import { SyncIndicator } from './SyncIndicator'
import { MARK_ALL_READ_ACTIVE_MS } from './MarkAllRead'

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

test('mark all read clears every badge and stays selected only for its window', () => {
  vi.useFakeTimers()
  const { getByRole, getAllByTestId, getByText } = render(<App />)
  const button = getByRole('button', { name: 'Mark all read' })
  hasClass(button, 'is-active', false)
  expect(getAllByTestId('unread-badge').map((badge) => badge.textContent)).toEqual(['3', '', '1'])
  fireEvent.click(button)
  hasClass(button, 'is-active')
  for (const badge of getAllByTestId('unread-badge')) {
    expect(badge.textContent).toBe('')
    hasClass(badge, 'has-unread', false)
  }
  getByText('No unread messages.')
  act(() => vi.advanceTimersByTime(MARK_ALL_READ_ACTIVE_MS - 1))
  hasClass(button, 'is-active')
  act(() => vi.advanceTimersByTime(1))
  hasClass(button, 'is-active', false)
})

test('mark all read clears its pending timer on unmount', () => {
  vi.useFakeTimers()
  const { getByRole, unmount } = render(<App />)
  fireEvent.click(getByRole('button', { name: 'Mark all read' }))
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
