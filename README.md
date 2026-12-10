# Severskoye, 1813

A first-person 3D game of a wealthy Russian noble estate in Kaluga province in the spring and summer of 1813. In this version of history Napoleon wintered in Smolensk, and his army is marching on Kaluga through your gate. You run the house, the village, the mine and the household, command a battalion, and direct the defence from a war room under the hills: scouting, raiding supplies, posting companies and fighting real-time tactical battles. The campaign can be won in three ways, and it can be lost.

It is a single web page built on three.js r128, loaded from a CDN. There is no bundler and no npm.

## Play it

- **Locally:** open `index.html` in Chrome. If the browser blocks anything when opened from a file, serve the folder instead: `python3 -m http.server 8000` and visit http://localhost:8000.
- **Online:** turn on GitHub Pages (Settings → Pages → Deploy from branch → `main`, folder `/`). The game is then at `https://<your-user>.github.io/<repo>/`.

### Where things are

Press M for the map. Most places on it can be travelled to at once.

- **The house and grounds:** the Grand Ballroom west of the house, the Great Armoury beyond it, the cascade, the maze and the Garden Pavilion behind.
- **The army:** the great fortress with its brigade, the General's school at the drill ground, the headquarters and the war room under it.
- **Between the armies:** farms, the Half-Way Inn, travellers, and three towns that you own and others run.
- **The Stone:** a mountain in the north-west, with a prison on the top. There are two chains to climb.
- **The spies:** Vranov, in the war room. Four tasks are played as the spy.
- **Taverns:** the kabak, the traktir Under the Golden Eagle, the post station and the Half-Way Inn, where storytellers tell true episodes of Russian history if you stand them a drink. The house with green shutters is the brothel.
- **The brotherhood:** in the grey cloak, talk to Stepan the carter outside the kabak, and he may send you to the old drying barn past the Lower End.
- **The infirmary:** east of the house. Dr. Lindt heals the Count at once.
- **The town:** the estate's village has grown into a small town below the gate: the Gostiny Dvor with its ten shops, the high street, the Gate Square with the Town Hall and the Merchants' Club, and Crooked Lane, where the two brothels, the dram-shop, the pawnbroker and the bath-house are. The old trading row (kabak, stocks and baths) is now the Hay Market at the west end of the town.
- **The White Caves:** a cave in the limestone crag south of the Glassworks road, with St Paraskeva's Spring below it.
- **The city:** Cathedral Square with the Holy Gate below the cathedral's south portico; the stone high street and the Nobles' Quarter; the Boulevard and the merchants' houses south of the Dvor; and the Mud Sloboda south of the Hay Market, with the poorhouse, the ostrog, the doss-house and the tannery.
- **Pokrovskoye:** your lesser estate on the Yukhnov road, north-east of the town (on the map). The manor can be entered; the village has a kabak and a house by the posting road. Its guard can be strengthened. If the French take it when their column passes, they are fed and heartened until you take it back.
- **The fortress rooms:** the commandant, the barracks, the sutleress's canteen and the guardhouse, each with people and a story.
- **Play the moment:** a choice with odds that the Count could do himself shows **▶ Play it yourself**: fight it, sneak it or talk it through, instead of the dice.

### Keys

| key | what it does |
|---|---|
| W A S D, Shift | walk, run |
| E | look at, speak to, enter |
| 1 to 7 | deal with the person in front of you: give a coin, arrest, sentence |
| (no key) | health comes back by itself once you are out of a fight |
| F, left click or V | draw, strike |
| Q or right click | guard |
| X, C | fire or reload, change weapon |
| H, B | mount or dismount, call the escort |
| Space | jump (on horseback: clear a fence at a gallop) |
| Z, O | hold or put away your gun (click to fire), open the gun case |
| E at a field gun | lay it where you look, and fire |
| P | put on or take off the grey cloak: nobody knows you in it |
| , and . | drink, smoke |
| 0 | the Book of Tales: the history the villagers have told you |
| M | the map, and the list of your people |
| in battle: G, X | follow the General’s advice, or refuse it |
| in battle: P, B | let the General command, or fight in your own body |
| in your own body in battle | the mouse looks (a click only takes the mouse back if it was let go); F draws, V or a click cuts or fires, Q or the right button guards, C changes blade, Z holds the gun, X fires, O gets another gun from the orderly, E takes arms from the fallen or lays a gun; G sends the chosen unit where you look, T sends it at the enemy there. If enemies outnumber your men round you, they take you |
| in battle: 1 to 9, G, V | choose a unit, send it where you look, send it at the nearest enemy |
| in battle: H, X, E, arrows | mount or dismount, fire, fire a gun, turn and look |
| U, K, G, J, L, N | battalion, war council, guard, household, ledger, seasons |
| T, Y | pocket telescope, summon the village |
| I | the Black Cabinet: what your spies have sent |
| on a chain: W, S, Space | climb, go down, hold on when the wind comes |
| as a spy: 1 to 3 | answer the sentry |

## How the code is organised

`index.html` is a **build product**. Do not edit it by hand.

```
src/base.html        the original game (about 5,000 lines)
src/patches.py       exact-text replacements applied to base.html
src/parts/*.js       the systems added since: mine, battles, factions, grounds, seasons...
src/story.py         the last pass: turns the original 1812 text into the 1813 campaign
build.py             base + patches + parts + story  ->  index.html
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
python3 tools/check_floating.py                   # looks for unsupported pieces at the forts and the headquarters
python3 tools/check_floating_map.py               # the same over the whole map (slow)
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

## Graphics

The title page (also the ? page) has a Graphics setting: **Low** keeps the old box figures and is the fastest; **Medium** draws the people and horses near you with shaped coats, faces, hands and proper horses; **High** draws more of them in more detail, with knees that bend, sharper shadows and a finer picture. Changing it saves the game and reloads the page.

The weather changes by itself, a few times a day, with the season: clear, fair with clouds, cloudy, overcast, rain and, in winter, snow. The clouds move across the sky and cast their shadows on the ground; rain falls and rings on the ponds; after it the walls are dark and the roads hold puddles that mirror the sky. The panel shows the weather under the date. Everything that stands out of doors is weathered by where it stands: mud splashed up the foot of walls, streaks under the eaves, moss and lichen on old roofs, worn ground. The huts are dressed as Russian izbas, with crossed log ends, carved window frames, shutters and gable boards, and a yard of woodpile, barrel and hay. Women wear the sarafan and headscarf, and nobody in a crowd is quite like the next: height, build, skin, beards and hats differ.

At **Medium** and **High** the picture is graded like a photograph: quieter colours that grow greyer under cloud, warm light and cool shade, a vignette and a fine grain. At **High** the brightest things (the sky near the sun, flames) also glow.

## Wrecking the enemy's camps

Creep up to the back of an enemy camp on foot (their sentries face the road and the gate) and climb in. Inside, keep away from the soldiers: one who looks at you for long will raise the alarm. Fire their tents (the fire spreads), cut their horse lines, foul their water, or do the older work of firing the powder, burning the forage, spiking the guns and stealing the orders. A petard blows in the gate of the French camp or the Wolf's Nest.

In dead ground outside each camp is a place marked **The sap**. Pay the pitmen and they will drive a gallery under the camp in about a week, if the enemy's engineers do not hear the picks first. When it is under their powder store, carry the powder down, light the fuse and get well away.
