# CLAUDE.md: how this codebase works

Read this before changing anything. The game is large (about 1 MB of JavaScript in one page), and most of its systems hook into one another.

## Build

- `python3 build.py` produces `index.html` from four inputs:
  1. `src/base.html`
  2. `src/patches.py`, run with `exec`. It calls `rep(old, new)`, which **asserts that the old text exists exactly once**. Base text contains curly apostrophes (’) and `’` escapes. Copy them exactly or the assert fails.
  3. `src/parts/*.js`, in the order of the `PARTS` list in `build.py`. They are inserted just before the marker `/* ------------------------------------------------------------------ simulation */`.
  4. `src/story.py`, run last on the finished page: it rewrites the original 1812 text into the spring of 1813. It only changes *old* text (its `say` and `word` helpers also assert a match), so put new text in the parts.
- **Exception:** `world0.js` is inserted by `patches.py` *before tree generation*, because trees sit on its terrain function `BASEH`.
- **Exception:** `bodies.js` is inserted by `patches.py` before `mergeDeep` in base.html, because the household heads and the horses are built before the parts load.
- `church0.js` and `church1.js` are not in `PARTS` either: `patches.py` (`cut`) puts them in place of the old church in base.html. The cathedral's axis is z 50, its nave x 76 to 96.
- **Order matters.** Later parts use globals from earlier ones:
  - `crowd` gives `Crowd`, `Herd` and `mergeStatic`.
  - `battle` gives `BATTLE`, `BFIELDS` and `UT`.
  - `outlaw` gives `WN` and `OUT`.
  - `grounds`, then `defenses`, then `factions`, then `fortress`, then `ui8`, then `outposts`, then `map9`, then `time`, `fate`, `warworks`, `campaign`, `work`, `combat`, `escort`, `captive`, `armoury`, `acts`, `street`, `drill`, `tactics`, `school`, `host`, `country`, `nature`, `estate`, `camps`, `towns`, `church2`, `family`, `prison`, `spies`, `guns`, `hospital`, `taverns`, `resist`, `conquest`, `raid`, `sapper`, `billet`, `terror`, `market`, `town`, `wilds`, `vice`, `dining`, `city`, `garden`, `garrison`, `hamlets`, `pokrov`, `dress`, `play`, `fieldarms`, `weather`, `weathering`, `waters`, `grade`, `thin`, then `relief` (always last: it reads the finished scene).
- **Never edit `index.html` directly.**

## Core conventions (defined in base.html)

### Scene helpers
- Primitives: `B(w,h,d,mat,x,y,z,parent,cast)`, `cyl(rt,rb,h,mat,x,y,z,parent,seg)`, `sph`, `plane(w,h,mat,x,y,z,ry,parent)`, `rod`, `prism(w,h,len,mat)`, `grp(x,z,ry,y)`, `column(...)`.
- Materials and textures: `mat(color,opts)`, `LIN(hex)` (returns a linear `THREE.Color`), `canvasTex`, `worldUV`, and the shared materials `M.*` and `PMAT.*`.
- **Draw calls are the main performance cost** (about 2,000 at the front of the house; it was 7,600 before `thin.js`).
  - Merge static geometry with `mergeGeos(list)`, `mergeDeep(group)` or `mergeStatic(firstChildIndex)`.
  - Use instancing for crowds (`Crowd`, `Herd`).
  - `mergeStatic` only merges plain meshes that are direct children of the scene. To protect a mesh from merging, set `userData.dynamic = true` (it is animated) or `userData.keep = true`.

### Ground and collision
- Orlik jumps with Space (`JMP` in base.html): while `JMP.y > 0`, `blocked()` ignores colliders lower than the jump. A collider's `y1` is therefore its jumpable height; keep it at the drawn height.
- `floorH(x,z)` asks `GROUND_FNS` in order and the **first defined value wins**. Regional terrains (Ugra, Wolf's Nest, French, Poles) register first; `BASEH` (the estate hills and the outer rolling country) registers last.
- `SURF` holds extra walkable surfaces such as stairs, mine galleries and the bridge.
- `addCol(x0,x1,z0,z1,y0,y1,off)` adds a height-aware collider. The default `y0` is `-100`, so in the mine (feet below -5.5) only colliders with an explicit `y0` count.

- Any way down into the earth needs a hole in the ground that is drawn. Add `[x0, x1, z0, z1]` to `HOLES_G`; `relief.js` cuts it out of the ground sheets with `cutHoles`.
- People who chase or fight must move with `stepAgent(q, dx, dz, r)` (`outposts.js`), which tests colliders and slides along walls. Never move them straight at a target.

### Relief: the logic is flat, the drawing is raised
- The house stands on a 16 m ridge and the village rolls below it, but **only in the picture**. Positions, `floorH`, colliders, hotspots and saves all stay on the flat plane, so place new things at the height they would have on level ground.
- `landH(x,z)` is the height added when drawing. `liftAt(x,y,z)` is the same, but underground (`y < -1.2` inside `RELIEF.deep`) it is the ridge height, so the cellars and mine rise in one piece.
- `relief.js` hooks `THREE.Material.prototype.onBeforeCompile`. A material that sets its own `onBeforeCompile` is **not** raised, unless it calls `THREE.Material.prototype.onBeforeCompile.call(mat, sh)` first (see `nature.js`). `renderer.render` is wrapped to raise the camera, sun and top-level point lights for the frame.
- The same hook then calls `WXHOOK(mat, sh)` (`weather.js`): every lit material gets the cloud shadows (`wxShadow`) and, through `WX.surf` (`weathering.js`), wear if `mat.userData.wx` is `'W'` (walls and things) or `'WG'` (ground, with puddles). `wrTag()` sets these tags on the first frame for static outdoor materials; set `userData.noWear = true` to keep a material clean (foliage, metal, anything vertex-coloured is skipped anyway). `customProgramCacheKey` includes the tag.
- `renderer.render` is wrapped, from inside out, by `weather` (sun, sky light, fog and exposure for the weather), `weathering` (tags on the first frame), `grade` (draws the scene into a target and grades it, Medium and High) and `relief` (raises the camera). Each passes through any render that is not `scene` with `camera`. `renderer.info` counts the whole frame (`autoReset` is off; `grade` resets it).
- Buildings stand on level plots taken from `VIL.huts`, `KAM.huts`, `QTR.houses`, `ROOFED` and any collider at least 2.9 m each way. A large new building needs one of these, or it will be bent by the slope.
- Long flat meshes present at load are subdivided to follow the ground. Ones added later are not.
- The tunnel to the headquarters (`RELIEF.deep2`, x 4 to 24, z -176 to -68) comes down evenly from the ridge height (`RELIEF.H`, 16) to 0 when `y < -1.2`. The rule is written twice, in `liftAt` and in the shader's `landAt`; change both.
- The relief is 0 at the headquarters, at the redoubts and on the battlefields, except for Kamenka itself, behind the lines in the `def` field. The camera is not raised in battle.
- `LAND` is something else: the landing of the main staircase, in base.html.

### The edge of the world
- `WORLD` holds the bounds. Inside `WORLD.inn` the ground is one fine sheet; outside it is coarse 240 m `WORLD.tiles`, shown only when near.
- A region with its own ground must be in `GROUND_FNS` and `WORLD.regions` before `WORLD.mesh` is built in `factions.js`.
- The fortress hill is real height (9 m), not relief: `FKR.d(x, z)` is the distance from the trace, negative inside.

### Below ground
- `wwDeep()` says whether the Count is in the war works (`wwIn` holds the boxes). There, colliders with the default `y0` are ignored, the light is dim, and `camera.far` is short. The mine has its own conditions in `mine.js` and `glue5.js`, which exclude `wwDeep()`.
- `floorAt` takes the highest surface up to 0.7 m above the feet. A gap between two `SURF` rectangles over a deeper floor drops the player into it, so make them overlap.

### Choices with odds (`fate.js`)
- A choice may carry `risk` (a number, or `odds(base, [[why, points]])`), `win`, `lose`, `fn(r)` with `r` = `'triumph' | 'win' | 'lose'`, and `after(r)`. `safe` marks a sure thing and `war` a battle.
- A note may carry `timer` (seconds) and `late: {label, fn}`.
- Whatever `fn` passes to `logE` is read out on the result card.
- The chance of success is the width of the green band, so the plain-dice setting has the same odds. Never use this for punishing serfs.
- `play.js` adds "Play it yourself" to every choice with `risk` unless it is `war`, `play: false`, or its words say it is left to others ("Leave…", "Send…"). The kind is guessed from the words; set `play` when the guess is wrong.

### World registries
- Zones: `ZONE_FNS`, `ZONES[name] = [title, blurb]`, and `INDOOR`, which turns off snowfall.
- Hotspots: `hotspots.push({x,z,y?,r,label,title,text,stats?,choices})`, or `hot(x,z,title,text,{r})`. Choices are `{label, fn, disabled?}`, rendered by `openNote` (digit keys 1–7 also choose).
- `ANIM`: callbacks run every frame.

### The cantonment
- The militia camp is built at its old coordinates (west of the house) and then moved north by `CAMP.dx`, `CAMP.dz` (268, -190): `campMark()` before the block and `campShift(m)` after it move meshes, colliders, `SURF`, hotspots, lights, walls, roads, smoke, guns and the ground and zone functions added in between. army2's block does the same.
- Anything placed at runtime from the old literal coordinates must add `CAMP.dx`/`CAMP.dz`. `CAMP`'s own fields already hold the new place.

### Merging at the house
- `thin.js` merges the meshes of the house that stand still. A mesh or group there that moves, or is shown and hidden by itself, needs `userData.dynamic = true`, or it will stop moving. A group as a whole may still be moved.

### Extending existing functions
Wrap them:

```js
{ const _ro = rollover; rollover = function(){ _ro(); /* more */ }; }
```

- This only works for **function declarations**, not `const` arrow functions.
- Watch the temporal dead zone: code that runs while the script is still loading cannot touch a `const` declared in a later part.
- `try { SEASON... } catch` is used in one place for exactly this reason.

- The Count's health comes back by itself after 30 s out of a fight (`combat.js`), more slowly in battle.

## State

- The game state `G` is saved to localStorage under `severskoye-1813-v1` (the 1812 version's `severskoye-estate-v3` is left alone). Day 0 is Saturday, 5 April 1813, Old Style. One day of game time is 75 seconds, and `rollover()` runs once per game day.
- An `ensureX()` must fill in missing fields of the object that is there (`fillIn`), never make a new object: callers keep references to it, and their changes would be lost.
- While the player is a spy (`SPYM.on`), the Count's arms and health are in `G.spy.miss`; `spyBack()` or loading the game puts them back. Anything new the Count can call for must be refused then (see the end of `spies.js`) and while `G.captive`.
- State added after launch is created lazily so old saves still load: `ensureArmy`, `ensureOutlaw`, `ensureWar`, `ensureDef`, `G.qtr`, `G.mine`, `G.fam`. These are re-run through the `applyWorld` wrapper.
- The campaign is `G.inv` (`ensureInv`): `ph` goes muster, approach, siege, assault, then won, or occupied and then won or lost. `FINALE()` is the old last event, called by `campWon`.
- Seasons: `G.seasonSel` is `'auto'` or a season name, applied by `applySeason()`.

## The parts

| file | what it does |
|---|---|
| bodies | the shapes of people and horses (`bkLeg`, `bkTorso`, `bkHead`, `bkArm`, `bkHand`, `bkHorseBody/Neck/Head/Leg`, `bkHorseMesh`) and the graphics setting `GFX` (`q` low, med, high; own localStorage key `severskoye-gfx`; `gfxSet` saves and reloads). Joints keep the old heights (hips .86, shoulders 1.5, head 1.7), so poses still work. White vertex colour takes the coat or instance colour, dark keeps its own (boots, hooves). `Crowd` and `Herd` draw the men nearest the eye (`GFX.near`, at most `GFX.nmax`) in these shapes and the rest as boxes; at `low` nothing here is used. Women's and variety shapes: `bkSarafan`, `bkBodice`, `bkPlatok`, `bkBeard`, `bkKartuz`, `bkGrech`, `bkShapka`. `Crowd.add(coat, legs, hat, fem)`: each person gets their own height, build and skin (`CRV`, its own random stream), a man a beard or none and one of three hats, a woman (villagers only) the sarafan and headscarf near and a skirt cone far. A new kind of figure should use these shapes |
| world0 | `HILLS`, `estH`, `outerH`, `BASEH`, `WORLD` bounds |
| crowd | instanced `Crowd` (people) and `Herd` (horses), `mergeStatic`, `underGround` |
| terrain | Ugra battlefield (`BFLD`, `bfH`), horizon hills ring, crows |
| mine | three levels under the house, veins that regrow, fire-setting, seam fires, pithead |
| glue5 | mine zones, deep-ground colliders, lantern, snow drifts |
| house2 | dome, balustrade, statues, lions, fountain, garden colonnade; the Count's family (`FAM`) |
| village5 | New Quarter (`QTR`), street crowds (`FOLK`, which can be struck with the sabre), loyalty and justified discipline |
| army2 | the battalion: `FORM` formations, `SMOKE`, `gunSound`, drill, soldiers' offences, Army panel (U) |
| battle | the tactical battle engine: `BATTLE`, `BFIELDS`, `FLD`, `UT`, river and fort crossing, breaching and storming walls, morale, the Count's presence, the battle interface |
| outlaw | the Wolf's Nest (`WN`, `wnH`), its garrison, raids (`OUT`), the `fort` field |
| grounds | railed enclosure (`GRD`), gates with iron plates, hedges, parterres, temple on Krasnaya Gorka |
| defenses | three redoubts (`DEF`), their section by distance from the parapet (`RDT.h`, `RDT.S`; the ground is a sheet over a hole, `redoubtGround`), upgrade levels 1–3 (`G.def.level`, `applyDef`) |
| factions | French (`FRC`) and Poles (`PLC`): their terrain (`makeRegion`), camps, garrisons; `FACT`, inter-faction fights, raids, the `french`, `poles`, `def`, `defN` and `defE` fields, War Council (K) |
| ui8 | tower lift, free-look telescope (`SCOPE`, `scopeOn`, T for the pocket glass), seasons (`SEASON`, `applySeason`, N) |
| outposts | redoubt garrisons and their officers (`POST`), and the enemy camps' reaction to the Count (`CAMPS`, `campTick`): challenge, alarm and pursuit, capture |
| map9 | the interactive estate map (`MV` view, `PLACES`, `travelTo`) and the player's mark (`G.mark`), also on the minimap |
| time | the accelerator (`TIME`, `timeSet`, `timeBusy`: anything that must not be hurried past belongs in it), the digest of hurried days, the August harvest |
| fate | risk choices, the timing strike, countdowns; `raidForce`, `raidNote`, `captureNote` |
| warworks | iron doors in the storeroom, War Vaults, tunnels, the fortified headquarters, the war room and its table (`WW`); `THEATRE`, `drawTheatre`, `roadAt` |
| campaign | the three columns (`COLS`, `KS`), the planning table (`campOpen`, `OPS`, `SPEND`), dated events (`CEV`), the Great Assault, the occupation, the endings, the `hq` field |
| work | drawing only: seasonal field work (`WORK.groups`: ploughing, sowing, haymaking, reaping), the trades of the street, livestock; `Hands` (instanced people with bending backs and tools), `Stock` (instanced beasts), `workGroup(name,x,z,near,when,parts,step)` |
| combat | the Count's health (`G.body`), arms (`G.arms`, `ARMS`), guard and parry, firearms; `CB.f` is every fighter of both sides (`mkFighter`, `stepF`, `dropFighter`), `ME` is the Count as a target; weapons on the ground (`CB.drops`), blood marks, the fall (`cbFallen`), death and the heir |
| escort | the mounted escort (`ESC`, `G.escort`, B): fighters with `keep` and the brain `escRide` |
| captive | the glassworks at Ugodka (`PR`), captivity and escape (`G.captive`, `CAP`); sentries are fighters with `calm` set until they see the Count |
| armoury | the Great Armoury (`ARY`): stands where arms are taken up or put back, and the trophy wall |
| acts | what the Count does to people in the world without a menu: `ACT` (actors, poses `AP`, scripts), his own hand (`HAND`), arrest, rods, stocks, firing party; `actStruck(a, 'blade'|'ball')` is anyone he cuts or shoots down (the gun in `cbShoot` reaches actors, household heads and field hands, `handShot`) |
| street | the trading row and tavern (`KBK`), the stocks, the regulars (`CAST`), trouble (`TROUBLE`, `INC`), the People tab of the map (`sendFor`) |
| drill | soldiers' visible mistakes at drill (`DRL`, `DKIND`) |
| tactics | what decides a battle (`tacFire`, `tacMel`, `bLos`, `bArc`, `tacStep`), the General's live advice (`SITS`, `LESS`), opening plans (`PLANS`), hard choices (`bChoice`), named men (`nameMen`, `G.school`), the review |
| school | the General's book and field days (`LSN`, the `school` field at `TRG`), and the General at his table |
| fortress | the great fortress west of the drill ground (`FKR` in world0, its ground in factions): walls offset from `FKR.poly`, `fkWall` blocks the parapet and ditch, buildings inside (`FKR.blds`), the dais |
| host | the brigade of 2,400 (`HOST`, `G.brig`): `mkHost` makes a company of 100 as one draw call, posed by swapping its geometry; `hostOps` are the Count's words to all of them |
| country | the country between the armies: roads (`CTY.roads`, `ctyRoad`), farms (`FARMS`, `farmOps`), the Half-Way Inn (`INN`), travellers (`TRV`, `KINDT`), copses and the forest at the edge (`ctyPlot`, `trunkAt`); `ctySee(objs, x, z, r)` draws things only when near; its people are entries in `CAST` |
| nature | grass, flowers, bushes and boulders laid round the Count (`Scatter`; `bare(x, z)` says where nothing grows), the water (`WATERS`, `waterAt`, `WATERM`), wading and wetness (`G.wet`, `fireNear`) |
| estate | the Grand Ballroom (`BR`), a ball in progress (`BALL`, `ballStart`, `waltz`), the guests (`LADIES`, `GUESTS`, `G.lov`, `G.soc`), the Great Cascade (`CASC`), the maze; `PADS` are level plots that relief.js reads |
| camps | the armies behind the three enemy camps (`CANT`, bounds `ANX` in world0): tents, guns, companies of 100 that aim and fire by volleys when the camp is alarmed (`CAMPS[k].ann`) |
| towns | three towns the Count owns and others run (`TOWNS` in world0, `TWN`, `G.twn`): agents, books, evidence, petitions, riots; `fillIn(obj, defaults)` |
| church2 | corruption with the church (`G.chu`): the archimandrite, registers, relics, sermons, the Synod |
| family | the Garden Pavilion (`PVL`), affairs and marriage (`G.lov[id].st` 0 acquaintance, 1 letters, 2 in the pavilion, 3 wife), the family out of doors (`FMW`) |
| prison | the Stone (`MTN` in world0, its grid in factions): the spiral path, the two chains (`CLIMBS`, `CLM`), the prison (`PRS`, `G.prison`); `sendUp({name, why, look, grave})` sends anyone there |
| spies | the Black Cabinet (`G.spy`, Vranov in the war room, key I), agents who can be bought (`dbl` is hidden), four tasks (`TASKS`) played as the agent (`SPYM`) |
| guns | field pieces anyone can fire (`CANNONS` in base.html, `cnFire`, roundshot in `CNN.balls`), the gun case on O (`gunCase`); the held gun itself is `CB.hold` in combat (`gunHold`, Z) |
| hospital | the Infirmary of St Nicholas, the east wing (`HSP`, the ballroom's mirror); Dr. Lindt (`lindtOps`) heals the Count at once and the village sick for a fee |
| garden | the formal garden in the grounds (`GDN`): gravel walks, lime allées, yew cones, two fountains, garden rooms, front lawn borders; `gdFree` skips anything that would stand on a collider |
| taverns | the taverns (`TAV`, `house(o)` builds one) and the history told in them (`TALES`, `G.tales`, the Book of Tales on 0); the brothels `TAV.green` and `TAV.lantern` stand in Crooked Lane |
| resist | the grey cloak (P, `G.cloak`: nobody knows the Count in it) and the brotherhood in the village (`G.rsv`, `ensureRsv`, `RSV`): Stepan the carter, the drying barn, its stages from grumbling to blood |
| conquest | who holds which fort (`G.own`), battles fought to the flag (`BATTLE.fin`), the General in command (`BATTLE.auto`, P), the Count in his own body on the field (`BATTLE.body`, B) |
| raid | inside an enemy camp, in the cloak or after its field party is beaten: powder, forage, guns, the colonel's papers (`RAID`, `G.sab[k]`) |
| sapper | breaking into the enemy camps and wrecking them (`SAP`): over the back palisade unseen (`CAMPS[k].sneak`, `c.seen`; the back is dead ground on foot, `sapBack`), a petard on the gate; inside, the tents (fire spreads to the forage), the horse lines and the water casks (`sabX(k)`); a mine gallery from a sap head outside (`G.sap[k]`, `ensureSap`: dig, ready, charged, spent; the enemy may hear it) that lifts the middle of the camp (`sapBoom`) |
| billet | the French and Poles quartered on the farms they hold (`G.bil`, `BIL`) |
| terror | hunting the brotherhood by fear (`G.ter`): searches, the round-up at the well, the raid on the barn |
| market | the Gostiny Dvor (`MKT.dv`, `MKT.shops` and their keepers) south of the high road; the Blue Lantern's women (`LANT`, `lantOps`); `ensureVice` |
| town | the town round the gate (`SVT`): the paved high street, the Gate Square with the Town Hall and the Merchants' Club, house rows, Crooked Lane (`SVT.lane`) with its dram-shop, pawnbroker, bath-house and laundry; merged by material, every house a collider and a `ROOFED` plot |
| wilds | the White Caves and St Paraskeva's Spring south of the Glassworks road (`CAVE`): a cave cut from tubes and rooms (`keep` drops triangles), dripstone, bats, a pool, the hermit's niche and the resistance's cache; the stream, the well-house, birches, roe deer that flee |
| vice | drink (comma) and the pipe (full stop): `G.vice`, blur and sway, a scandal in the street |
| dining | the Banqueting Hall west of the armoury (`DIN`, `G.dine`): a guest at the long table and the politics of 1813 |
| garrison | the four rooms of the fortress (`FKR.rooms`) furnished and peopled: the commandant, the barracks and its card cheat (`G.fkg.cheat`), the sutleress's prices (`G.fkg.prices`), the deserter in the guardhouse (`G.fkg.des`); a CAST entry with `o.when` is only there while it returns true |
| city | the town as a small city (`CITY`, the builder `CITYB`: `cls` a stone house, `row` a terrace, `finish()` merges by material; new sections go before `CITYB.finish()`): Cathedral Square and the Holy Gate, the stone high street, the Nobles' Quarter, the Mud Sloboda (`G.city`, `ensureCity`: poorhouse, ostrog, tannery ditch), the Boulevard, the New Quarter's boardwalks; `CITY.paved` is bare ground |
| hamlets | Bortniki, Lipitsy and Gorodnya (`HAM`, `G.ham`), each with a story played to its end |
| pokrov | Pokrovskoye, the lesser estate on the Yukhnov road (`POK`, `G.pok`, `ensurePok`): a manor to walk into, a kabak, the house by the posting road, watchmen; attacked when the French column reaches u .4 (`pokAttack`), and if lost it feeds the column until retaken. `house()` (taverns) takes `y` for raised ground |
| play | "Play it yourself" beside any choice with odds the Count could do with his hands (`PLAY`, `playKind(c)`): a fight, a sneak or a talk, which ends in `fateResult` exactly as the dice would. A choice may set `play: 'fight' \| 'sneak' \| 'talk'` or `play: false` |
| fieldarms | the Count's own arms in battle (`FA`): the hands are posed by the same per-frame code as at home (ANIM runs in battle too), `sabreHit` and `cbShoot` are redirected to `faHit`/`faShoot` while `faOn()`; men and horses are solid (`faPress`: ridden down, or the Count knocked down, `FA.down`), arms taken from the fallen (`faTake`), roundshot seen in flight that bounds on and leaves craters (`faBall`, `faCrater`) |
| dress | the log huts dressed as izbas (`DRM`, vertex-coloured, worn as `'W'`): log ends at the corners, carved window crowns and aprons, shutters, gable boards and towel, a yard of woodpile, barrel and hay; one mesh per hut in `h.g` (it burns with the hut), the country log houses (`CTY.houses`) merged by cell |
| weather | the weather (`WX`, `G.wx`, `wxSet(k, now)`): kinds `WX.K` chosen by season (`WX.ODDS`), clouds in the sky shader and their shadows on the ground (`WX_GLSL`, uniforms `WX.U`), rain, the light and fog of each kind applied in the render wrapper; `WX.out` is false indoors and below ground |
| weathering | wear in the shader by where a surface stands (`WX.surf`, `wrTag`): mottling, mud at the foot of walls, streaks, moss, lichen, worn ground, wetness and puddles that mirror the sky; the log and plaster textures repainted with bump |
| waters | the ponds reflect the sky and clouds and ring with rain; puddles on the roads and setts (`WATERS.PUD`, one mesh in `WATM`, hidden when frozen) |
| grade | the picture graded like a photograph at Medium and High (`GRADE`): render target, film curve, quieter and greyer colours under cloud, warm light and cool shade, vignette, grain; bloom at High |
| thin | fewer draw calls at the house, the ballroom and the armoury: merges what stands still, hides small indoor things from far off (`ROOMS`, with layers) |
| relief | the ridge and the rolling village (`RELIEF`, `landH`, `liftAt`): height grid, level plots, shader hook, draping, render wrapper |

## Fighting in the world

- A fighter's options are `{side: 'foe'|'ally', look, arm, x, z, y, hp, skill, horse, fac, camp, brain, calm, brave, keep, onDown}`. `fac` (`french`, `poles`, `wolf`) decides who takes the Count prisoner; without it he is carried home.
- `brain(f, dt, go1)` returns true while it is steering the man itself. `f.look` is the name of his figure, so do not reuse it.
- A raid is `campTick` in `outposts.js`: challenge, first party, second party, then `campBeaten`. Two men at most strike at the Count at once (three in a large fight).
- Balance was tuned with a bot: alone against a camp he loses; with twelve riders he usually wins; with riders and the foot guard he wins.

## Dealing with people in the street

- People who always stand somewhere are entries in `CAST` (`street.js`): `{id, kind, name, x, z, rot, look, o}`, with `o.ops(a)`, `o.up` (height above the ground), and `o.deep` for people below ground.
- Do not open a note for something the Count could do with his hands. Give the person `ops`: a function returning `[[label, fn], ...]` for the number keys, shown in `#acts`.
- An actor is made with `mkActor({kind, name, look, x, z, pose, brain, ops, crime, grave, far})`. `promote(T)` turns anyone in a crowd into one, and `dropActor` puts him back.
- Anything that takes time is a generator run with `actRun`; it yields seconds, or a test to wait for (given up after 45 s).
- `punishHere(i, kind)` is `punish` for a household head without its cutscene. `G.street.order` (0 to 100) sets how often trouble comes.
- Crimes are judged by `grave` (1 to 5) against the severity of the sentence. Execution is always murder in law and brings the inquiry.

## Battle fields

A field in `BFIELDS` is an object with these keys:

```
id, title, h(x,z), x0,x1,z0,z1, mesh, woods, obj{x,z,r}, cover[{x,z,r,side,mult}],
river?, fort?{x,z,R,step,segs}, deploy{x,z,f}, cam, pExit, eExit, retire, centre, leave,
prepare(), reset(), brief(), opening, setup({P,E,...}), ai(), check(...), end(...)
```

- `setup` creates the enemy units with `E(name, kind, n, look, x, z, form, extra)`.
- The player's units are deployed automatically at `deploy`.
- `ai()` runs twice a second. `check()` returns true (win), false (loss) or null (continue).
- Start a battle with `BATTLE.start({field})`.
- `BATTLE.hard` is 0, except in the Great Assault, where it runs from 1 to 2 as the odds shown at the table fall.
- While `BATTLE.on`, the main loop calls `battleUpdate` and normal input is gated.

- Unit numbers in a field are multiplied by `BATTLE.S` (2.5), and the enemy's again by the field's factor in `bMkUnit`; write them small. `BIG(n, faction)` gives the number to show in text. `exact: true` switches this off.
- Lines fire only to their front (`bArc`), nobody fires through a hill (`bLos`), and tired men (`u.tired`) fight worse. A field's `own()` replaces the player's usual units.
- `BATTLE.auto = true` makes the General's advice be followed and every choice answered: use it in test loops, or a `bChoice` will wait for ever.
- To check that a lesson is still decided by its lesson, run its field day with the advice and with every unit attacking the nearest enemy; the first should win and the second lose, or win badly.

## Content guidelines

The game is an alternate 1813: Napoleon wintered in Smolensk and marches on Kaluga. Everything up to the winter of 1812 happened as in history, and places, dress and manners stay accurate. Kaluga has no mountains, only rolling hills; the user asked for one exception, the Stone in the north-west.

- The user has decided that violence is shown in the world, with some blood: fights, arrests, beatings, floggings and executions play out, with blood on clothes and ground. There is no dismemberment in close-up, and children are never its target.
- No romantic or sexual content between the lord and serfs, because serfs could not consent.

## Testing

See README. The test hook is `window.__T`:
- `ev(code)` runs code inside the game's scope.
- `setPos(x, z, yaw, pitch, feetY)` moves the player.
- `anim(seconds)` steps the simulation.

`python3 tools/check_floating_map.py` looks for unsupported pieces over the whole map (crows in flight and flat roads are expected in its list).

`python3 tools/check_floating.py` looks for unsupported pieces at the forts and the headquarters. Whatever stands on a redoubt's wall is placed by `crestY(x, z)`.

To test a battle, call `bStep(.05)` and `bDraw(.05)` in a loop.
