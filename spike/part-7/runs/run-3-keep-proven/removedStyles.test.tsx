import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { App } from './App'
import { StatusBadge } from './StatusBadge'

afterEach(cleanup)

const REMOVED_CLASSES = [
  'badge--warning',
  'badge--success',
  'badge--muted',
  'tooltip-anchor',
  'tooltip',
  'tooltip-top',
  'tooltip-bottom',
  'legacy-banner',
  'legacy-table',
]

function collectClasses(root: Element, into: Set<string>) {
  for (const element of [root, ...root.querySelectorAll('[class]')]) {
    for (const name of (element.getAttribute('class') ?? '').split(/\s+/)) {
      if (name) into.add(name)
    }
  }
}

test('no rendered state uses a class whose styles were removed', () => {
  const seen = new Set<string>()
  const { container, getAllByRole } = render(<App />)
  collectClasses(container, seen)
  for (const button of getAllByRole('button')) {
    fireEvent.click(button)
    collectClasses(container, seen)
    fireEvent.click(button)
    collectClasses(container, seen)
  }
  for (const count of [0, 1, 99, 100, 1000, -1]) {
    const { container: badge, rerender } = render(<StatusBadge count={0} />)
    rerender(<StatusBadge count={count} />)
    collectClasses(badge, seen)
  }

  expect(REMOVED_CLASSES.filter((name) => seen.has(name))).toEqual([])
  expect([...seen].filter((name) => name.startsWith('badge--')).sort()).toEqual([
    'badge--danger',
    'badge--neutral',
  ])
})
