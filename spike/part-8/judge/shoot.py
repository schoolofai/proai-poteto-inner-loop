# Usage: python3 shoot.py <port> <outdir>  — real-browser check + screenshots of the three features.
import asyncio, sys, json
from playwright.async_api import async_playwright
port, out = sys.argv[1], sys.argv[2]
JS_SIG = "el => el ? el.className+'|'+el.getAttribute('aria-pressed')+'|'+el.getAttribute('aria-checked') : null"
async def main():
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True)
        pg = await b.new_page(viewport={'width': 1400, 'height': 700})
        await pg.goto(f'http://localhost:{port}/'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'{out}/0-start.png')
        tb = pg.locator('.toolbar, header').first
        for key, sel in [('mark_all_read', 'text=/mark all read/i'), ('archive', 'text=/^\\s*archive\\s*$/i'), ('density_compact', 'text=/^\\s*compact\\s*$/i')]:
            r = {}
            try:
                loc = tb.locator(sel).first
                h = await loc.element_handle(timeout=3000)
                el = await h.evaluate_handle("e => e.closest('button,[role=radio],label,input') || e")
                await el.as_element().click(timeout=3000)
                r['at_click'] = await pg.evaluate(JS_SIG, el)
                await pg.wait_for_timeout(100)
                r['at_100ms'] = await pg.evaluate(JS_SIG, el)
                r['immediate'] = r['at_click'] == r['at_100ms']
                r['text_after'] = await pg.locator('main').inner_text()
                r['sidebar_after'] = await pg.locator('nav').inner_text()
                await pg.screenshot(path=f'{out}/{key}.png')
            except Exception as e:
                r['error'] = str(e)[:300]
            res[key] = r
        await b.close()
    json.dump(res, open(f'{out}/browser.json', 'w'), indent=2)
    print(json.dumps({k: (v.get('immediate'), v.get('error','')[:80]) for k, v in res.items()}))
asyncio.run(main())
