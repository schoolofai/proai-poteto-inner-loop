import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.mjs'
import { writeFileSync } from 'node:fs'

const [headUrl, workUrl] = process.argv.slice(2)

const steps = [
  ['initial', async () => {}],
  ['click Sent', (p) => p.getByTestId('folder-sent').click()],
  ['click Drafts', (p) => p.getByTestId('folder-drafts').click()],
  ['click Inbox', (p) => p.getByTestId('folder-inbox').click()],
  ['simulate message x1', (p) => p.getByRole('button', { name: 'Simulate new message' }).click()],
  ['simulate message x2', (p) => p.getByRole('button', { name: 'Simulate new message' }).click()],
  ['compact on', (p) => p.getByRole('button', { name: 'Compact' }).click()],
  ['priority on', (p) => p.getByRole('button', { name: 'Priority only' }).click()],
  ['preview view', (p) => p.getByRole('button', { name: 'Preview' }).click()],
  ['type search', (p) => p.getByRole('searchbox').fill('harbor')],
  ['compact off', (p) => p.getByRole('button', { name: 'Compact' }).click()],
]

async function snapshot(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('body *')].map((el) => {
      const cs = getComputedStyle(el)
      const style = {}
      for (const prop of cs) style[prop] = cs.getPropertyValue(prop)
      return { tag: el.tagName, cls: el.getAttribute('class'), text: el.childElementCount ? '' : el.textContent, style }
    }),
  )
}

async function run(browser, url, label) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    if (new URL(m.location().url || url).pathname === '/favicon.ico') return
    errors.push(`${m.text()} @ ${m.location().url}`)
  })
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.getByRole('navigation', { name: 'Folders' }).waitFor()
  const states = []
  for (const [name, act] of steps) {
    await act(page)
    await page.waitForTimeout(700)
    const shot = await page.screenshot({ fullPage: true, animations: 'disabled' })
    writeFileSync(`/tmp/hd-e2e/${label}-${states.length}.png`, shot)
    states.push({
      name,
      shot,
      dom: await snapshot(page),
      h1: await page.locator('h1').textContent(),
      folders: await page.locator('.sidebar-item > span:first-child').allTextContents(),
      badges: await page.getByTestId('unread-badge').evaluateAll((els) =>
        els.map((b) => ({ text: b.textContent, cls: b.className, bg: getComputedStyle(b).backgroundColor })),
      ),
    })
  }
  await page.close()
  return { states, errors }
}

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true })
const head = await run(browser, headUrl, 'head')
const work = await run(browser, workUrl, 'work')
await browser.close()

let failures = 0
const fail = (msg) => { failures++; console.log('FAIL', msg) }

for (const [label, r] of [['HEAD', head], ['working tree', work]]) {
  if (r.errors.length) fail(`${label} console/page errors: ${r.errors.join(' | ')}`)
}

work.states.forEach((w, i) => {
  const h = head.states[i]
  const sameShot = w.shot.equals(h.shot)
  const sameDom = JSON.stringify(w.dom) === JSON.stringify(h.dom)
  console.log(
    `${w.name.padEnd(20)} h1=${w.h1.padEnd(7)} badges=${w.badges.map((b) => `${b.text || '-'}:${b.cls}`).join(',').padEnd(70)} ` +
      `screenshot ${sameShot ? 'identical' : 'DIFFERENT'}, ${w.dom.length} elements computed style ${sameDom ? 'identical' : 'DIFFERENT'}`,
  )
  if (!sameShot) fail(`${w.name}: screenshot differs from HEAD`)
  if (!sameDom) fail(`${w.name}: DOM or computed style differs from HEAD`)
})

const by = Object.fromEntries(work.states.map((s) => [s.name, s]))
const expect = (cond, msg) => (cond ? console.log('ok  ', msg) : fail(msg))
expect(by['initial'].folders.join() === 'Inbox,Sent,Drafts', 'sidebar order is Inbox, Sent, Drafts')
expect(by['initial'].h1 === 'Inbox' && by['click Sent'].h1 === 'Sent' && by['click Drafts'].h1 === 'Drafts', 'heading follows folder clicks')
expect(by['initial'].badges[0].text === '3' && by['simulate message x2'].badges[0].text === '5', 'inbox badge counts 3 -> 5 after two simulated messages')
expect(by['simulate message x1'].badges[0].cls.includes('pulse'), 'inbox badge pulses after a new message')
expect(by['initial'].badges[0].bg !== 'rgba(0, 0, 0, 0)' && by['initial'].badges[0].bg !== by['initial'].badges[1].bg, `unread badge is coloured (${by['initial'].badges[0].bg}) and differs from the empty one (${by['initial'].badges[1].bg})`)
expect(work.errors.length === 0, 'no console errors, page errors or failed requests in the working tree')

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED')
process.exit(failures ? 1 : 0)
