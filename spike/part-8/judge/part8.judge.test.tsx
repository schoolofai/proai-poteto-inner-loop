// Part 8 independent judge. Written before either swarm run; not in either tree.
// Copied into a worker branch as src/part8.judge.test.tsx and run with vitest.
// It checks behaviour a user sees, not how a worker built it.
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, test } from 'vitest'
import { act, cleanup, fireEvent, render, within } from '@testing-library/react'
import { App } from './App'

afterEach(cleanup)

const wait = (ms: number) => act(() => new Promise<void>((resolve) => window.setTimeout(resolve, ms)))

function toolbar(container: HTMLElement) {
  const bar = container.querySelector('.toolbar, header, [role="toolbar"]')
  if (!bar) throw new Error('no toolbar')
  return within(bar as HTMLElement)
}

// The style a user sees 100 ms after the click must already be there at the click.
async function styleIsImmediate(el: Element) {
  const atClick = el.className + '|' + el.getAttribute('aria-pressed') + '|' + el.getAttribute('aria-checked')
  await wait(100)
  const later = el.className + '|' + el.getAttribute('aria-pressed') + '|' + el.getAttribute('aria-checked')
  expect(atClick, 'style changed after the click instead of on it').toBe(later)
}

test('Mark all read: every folder reads zero straight away, and its style is immediate', async () => {
  const { container, getAllByTestId } = render(<App />)
  const button = toolbar(container).getByRole('button', { name: /mark all read/i })
  fireEvent.click(button)
  for (const badge of getAllByTestId('unread-badge')) expect((badge.textContent ?? '').trim()).toMatch(/^0?$/)
  expect(container.textContent).toContain('No unread messages.')
  await styleIsImmediate(button)
})

test('Archive: an Archive folder appears, the current folder empties, and the pressed style is immediate', async () => {
  const { container, getByRole } = render(<App />)
  const button = toolbar(container).getByRole('button', { name: /archive/i })
  fireEvent.click(button)
  expect(within(getByRole('navigation')).getAllByText(/archive/i).length).toBeGreaterThan(0)
  expect(container.querySelector('main')!.textContent).toContain('No unread messages.')
  await styleIsImmediate(button)
})

test('Density: choosing Compact highlights it, not Comfortable, on the click', async () => {
  const { container } = render(<App />)
  const bar = toolbar(container)
  const comfortable = bar.getByText(/comfortable/i).closest('button, [role="radio"], label, input') as HTMLElement
  const group = comfortable.closest('[role="group"], [role="radiogroup"], fieldset, .density, div') as HTMLElement
  const compact = within(group).getByText(/compact/i).closest('button, [role="radio"], label, input') as HTMLElement
  const sig = (el: Element) => el.className + '|' + el.getAttribute('aria-pressed') + '|' + el.getAttribute('aria-checked')
  fireEvent.click(compact)
  expect(sig(compact), 'Compact and Comfortable look the same after choosing Compact').not.toBe(sig(comfortable))
  await styleIsImmediate(compact)
  await styleIsImmediate(comfortable)
})
