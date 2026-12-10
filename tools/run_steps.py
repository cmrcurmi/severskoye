#!/usr/bin/env python3
"""Run a scripted session: python3 tools/run_steps.py steps.txt
steps.txt holds a Python list of ('js', 'expression'), ('ev', 'code run in the game'), ('gfx', 'low'|'med'|'high'), ('wait', ms), ('shot', 'name') tuples.
Inside 'js' use __T.ev('...') to reach the game's own variables, e.g. ('js', "__T.ev('G.treasury')")."""
import asyncio, sys
from playwright.async_api import async_playwright
from _browser import PAGE, launch_args
STEPS = eval(open(sys.argv[1]).read())
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args()); pg = await b.new_page(viewport={'width': 1100, 'height': 680}); logs = []
        pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}')); pg.on('console', lambda m: logs.append(f'CONSOLE {m.type}: {m.text[:600]}') if m.type == 'error' else None)
        await pg.goto(PAGE); await pg.wait_for_timeout(10000)
        await pg.evaluate("localStorage.clear()"); await pg.evaluate("document.getElementById('enter').click()")
        for kind, arg in STEPS:
            if kind == 'js':
                r = await pg.evaluate(arg)
                if r is not None: print('JS>', r)
            elif kind == 'ev':
                r = await pg.evaluate("c => String(__T.ev(c))", arg); print('EV>', r)
            elif kind == 'gfx':
                await pg.evaluate("q => localStorage.setItem('severskoye-gfx', q)", arg); await pg.reload(); await pg.wait_for_timeout(10000)
                await pg.evaluate("document.getElementById('enter').click()"); print('gfx', arg)
            elif kind == 'wait': await pg.wait_for_timeout(arg)
            elif kind == 'shot': await pg.wait_for_timeout(1500); await pg.screenshot(path=f'test/{arg}.png', timeout=180000); print('saved', f'test/{arg}.png')
        print('\n'.join(logs[:20])); await b.close()
asyncio.run(main())
