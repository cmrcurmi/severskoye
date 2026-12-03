# Severskoye, 1812

A first-person 3D game of a wealthy Russian noble estate in Kaluga province in the autumn and winter of 1812. You run the house, the village, the mine and the household, command a battalion, and fight three enemy powers round the estate in real-time tactical battles.

It is a single web page built on three.js r128, loaded from a CDN. There is no bundler and no npm.

## Play it

- **Locally:** open `index.html` in Chrome. If the browser blocks anything when opened from a file, serve the folder instead: `python3 -m http.server 8000` and visit http://localhost:8000.
- **Online:** turn on GitHub Pages (Settings → Pages → Deploy from branch → `main`, folder `/`). The game is then at `https://<your-user>.github.io/<repo>/`.

## How the code is organised

`index.html` is a **build product**. Do not edit it by hand.

```
src/base.html        the original game (about 5,000 lines)
src/patches.py       exact-text replacements applied to base.html
src/parts/*.js       the systems added since: mine, battles, factions, grounds, seasons...
build.py             base + patches + parts  ->  index.html
tools/               headless test scripts (Playwright) and a local copy of three.js
```

Rebuild after any change:

```
python3 build.py
```

## Testing

```
pip install playwright && python3 -m playwright install chromium
python3 tools/make_test_page.py                   # test/index.html with a window.__T test hook
python3 tools/check_errors.py                     # loads the game headless, prints any errors
python3 tools/run_steps.py tools/example_steps.txt  # scripted session with screenshots in test/
```

For real play-testing, open `index.html` in Chrome with DevTools open.

## Pushing to GitHub for the first time

```
cd severskoye
git init
git add .
git commit -m "Severskoye: initial import"
git branch -M main
git remote add origin https://github.com/<your-user>/severskoye.git
git push -u origin main
```

Read `CLAUDE.md` before making changes, or have your coding assistant read it.
