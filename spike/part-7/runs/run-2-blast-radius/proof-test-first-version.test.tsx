import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { App } from './App'
import { StatusBadge } from './StatusBadge'

afterEach(cleanup)

const DELETED = [
  'badge--warning', 'badge--success', 'badge--muted',
  'tooltip-anchor', 'tooltip', 'tooltip-top', 'tooltip-bottom',
  'legacy-banner', 'legacy-table',
]

function classTokens(root: Element): Set<string> {
  const out = new Set<string>()
  for (const el of [root, ...root.querySelectorAll('*')]) el.classList.forEach((c) => out.add(c))
  return out
}

test('no rendered state emits a deleted class', () => {
  const seen = new Set<string>()
  const collect = (root: Element) => classTokens(root).forEach((c) => seen.add(c))

  const { container, getAllByRole } = render(<App />)
  collect(container)
  for (const button of getAllByRole('button')) {
    fireEvent.click(button)
    collect(container)
    fireEvent.click(button)
    collect(container)
  }
  for (const count of [0, 1, 99, 100, 1000, -1, Number.NaN]) {
    const { container: c, rerender } = render(<StatusBadge count={0} />)
    rerender(<StatusBadge count={count} />)
    collect(c)
  }

  console.log('classes seen:', [...seen].sort().join(' '))
  expect(DELETED.filter((c) => seen.has(c))).toEqual([])
  expect([...seen].filter((c) => c.startsWith('badge--')).sort()).toEqual(['badge--danger', 'badge--neutral'])
})
