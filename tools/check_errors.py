#!/usr/bin/env python3
"""Load test/index.html headless and print any page errors. Run tools/make_test_page.py first."""
import asyncio
from playwright.async_api import async_playwright
from _browser import PAGE, launch_args
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args()); pg = await b.new_page(viewport={'width': 800, 'height': 500}); errs = []
        pg.on('pageerror', lambda e: errs.append(f'PAGEERROR: {e}'))
        pg.on('console', lambda m: errs.append(f'CONSOLE {m.type}: {m.text}') if m.type == 'error' else None)
        await pg.goto(PAGE); await pg.wait_for_timeout(9000)
        ok = await pg.evaluate("typeof window.__T") == 'object'
        print('\n'.join(errs) or 'no errors'); print('game loaded' if ok else 'GAME DID NOT LOAD'); await b.close()
asyncio.run(main())
