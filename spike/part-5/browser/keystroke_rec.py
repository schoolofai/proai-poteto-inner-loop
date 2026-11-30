# Usage: python3 rec.py <port> <out.webm> <metrics.json>
# Records typing "invoice" into the search box and measures, per keystroke, the time from the
# key event to the next frame (Event Timing API: duration of each keydown/input interaction).
import asyncio, sys, shutil, json
from playwright.async_api import async_playwright
port, out, mout = sys.argv[1], sys.argv[2], sys.argv[3]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True)
        ctx=await b.new_context(viewport={'width':1600,'height':768}, record_video_dir='/tmp/rec', record_video_size={'width':1600,'height':768})
        pg=await ctx.new_page()
        await pg.goto(f'http://localhost:{port}/')
        await pg.add_style_tag(content='html{zoom:1.7}')
        await pg.evaluate("""()=>{window.__ev=[];new PerformanceObserver(l=>{for(const e of l.getEntries()) if(e.name==='keydown'||e.name==='keypress'||e.name==='input'||e.name==='keyup') window.__ev.push({name:e.name,duration:e.duration,processing:e.processingEnd-e.processingStart})}).observe({type:'event',buffered:true,durationThreshold:16})}""")
        await pg.wait_for_timeout(1500)
        box=pg.get_by_test_id('search-field')
        await box.click(); await pg.wait_for_timeout(400)
        await box.press_sequentially('invoice', delay=260)
        await pg.wait_for_timeout(1500)
        await box.fill(''); await pg.wait_for_timeout(300)
        await box.press_sequentially('budget', delay=260)
        await pg.wait_for_timeout(1500)
        m=await pg.evaluate('window.__ev')
        v=pg.video; await ctx.close(); path=await v.path(); await b.close()
        shutil.move(path, out); json.dump(m, open(mout,'w'), indent=1)
        kd=[e['duration'] for e in m if e['name']=='keydown']
        print('keydown durations', kd)
asyncio.run(main())
