/* ------------------------------------------------------------------ the tower lift, the great telescope, and the seasons */
/* a quick fade, and a straight way up and down the tower */
const FADE = document.createElement('div'); FADE.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .32s;z-index:40'; document.body.appendChild(FADE);
function fadeJump(fn){ FADE.style.opacity = 1; setTimeout(() => { fn(); setTimeout(() => { FADE.style.opacity = 0; }, 120); }, 340); }
function towerTop(){ if (mounted) dismount(true); fadeJump(() => { px = TWR.x - 1.5; pz = TWR.z + 1.5; yaw = yawTo(1, -.4); pitch = -.05; feetY = TWR.H; camY = feetY + 1.62; toast('Two hundred and twelve steps, taken at a run by a footman ahead of you with a lantern: the top of the tower.'); }); }
function towerFoot(){ fadeJump(() => { px = TWR.x - 7.5; pz = TWR.z; yaw = yawTo(-1, 0); pitch = 0; feetY = floorH(px, pz); camY = feetY + 1.62; }); }
hotspots.push({ x: TWR.x - 5.6, z: TWR.z, r: 2.6, label: 'Climb', title: 'The Foot of the Belvedere Tower', text: 'The door at the foot of the tower, and the spiral stair winding up inside it. You may climb it step by step, or be at the top in a moment.', choices: () => [{ label: 'Go straight up to the top', fn: towerTop }, { label: 'Stay below', fn: () => {} }] });
hotspots.push({ x: TWR.x - .4, z: TWR.z + 2.6, y: TWR.H, r: 1.6, label: 'Descend', title: 'The Head of the Stair', text: 'The stair goes down into the dark inside the tower.', choices: () => [{ label: 'Go straight down to the foot of the tower', fn: towerFoot }, { label: 'Look through the great telescope', fn: () => scopeOn(true) }] });
/* the telescope: free to turn anywhere, to zoom, and to find the enemy on the horizon */
Object.assign(SCOPE, { great: false, vy: 0, vp: 0, fov: 12, base: { far: 700 } });
const SCOPEUI = document.createElement('div'); SCOPEUI.id = 'scopeUI'; SCOPEUI.className = 'hidden';
SCOPEUI.innerHTML = `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 50%, transparent 0, transparent 36vmin, rgba(0,0,0,.92) 38vmin, #000 60vmin);pointer-events:none"></div>
<div style="position:absolute;left:50%;top:50%;width:46vmin;height:1px;background:rgba(20,20,20,.55);transform:translate(-50%,-50%);pointer-events:none"></div><div style="position:absolute;left:50%;top:50%;height:46vmin;width:1px;background:rgba(20,20,20,.55);transform:translate(-50%,-50%);pointer-events:none"></div>
<div id="scopeRead" style="position:absolute;left:50%;bottom:7vh;transform:translateX(-50%);color:#f4ead2;font-family:Georgia,serif;font-size:15px;text-align:center;text-shadow:0 1px 3px #000;min-width:320px"></div>
<div style="position:absolute;right:16px;bottom:16px;display:flex;gap:6px;pointer-events:auto"><button id="scZoomOut">−</button><button id="scZoomIn">+</button><button id="scExit">Step away</button></div>
<div style="position:absolute;left:16px;top:16px;color:#d8ccb0;font:13px Georgia,serif;text-shadow:0 1px 2px #000;pointer-events:none">Mouse or arrow keys to turn the glass · wheel or + / − to focus · Esc to step away</div>`;
SCOPEUI.style.cssText = 'position:fixed;inset:0;z-index:25;pointer-events:none'; document.body.appendChild(SCOPEUI);
{ const st = document.createElement('style'); st.textContent = '#scopeUI.hidden{display:none}#scopeUI button{font-family:Georgia,serif;background:#2c2620;color:#f4ead2;border:1px solid rgba(200,170,110,.6);padding:6px 12px;font-size:14px;cursor:pointer}'; document.head.appendChild(st); }
const SIGHTS2 = () => [
  ...Object.keys(FACT).map(k => ({ n: FACT[k].name, x: FACT[k].x, z: FACT[k].z, r: 90, info: () => { const s = FACT[k].st; return G.day - (s.taken || -99) < 8 ? 'Smoke over the ruins; a few figures moving. Scattered, for now.' : `Perhaps ${Math.round(s.str / 10) * 10} men; ${s.mor > 62 ? 'busy, confident, drilling' : s.mor > 42 ? 'sentries on the walls, smoke from the fires' : 'listless, few sentries'}.`; } })),
  ...DEF.redoubts.map(r => ({ n: r.name, x: r.x, z: r.z, r: 30 })), { n: 'Severskoye House', x: 0, z: 0, r: 40 }, { n: 'The village', x: SX, z: 40, r: 80 }, { n: 'The New Quarter', x: 130, z: 185, r: 70 }, { n: 'Kamenka', x: KAM.x, z: 195, r: 50 },
  { n: 'The militia cantonment', x: CAMP.cx - 30, z: CAMP.cz - 20, r: 60 }, { n: 'The Church of the Intercession', x: 74, z: 50, r: 25 }, { n: 'The Ugra and the burned farm', x: -300, z: -330, r: 110 }, { n: 'The Temple of the Winds on Krasnaya Gorka', x: HILLS[0][0], z: HILLS[0][1], r: 40 }, { n: 'The pithead', x: 85, z: -12, r: 30 },
  ...(G.war ? G.war.fights.map(f => ({ n: `Fighting: ${FACT[f.a].who} and ${FACT[f.b].who}`, x: f.x, z: f.z, r: 120, info: () => 'Smoke, the flash of muskets, horsemen moving. They are killing each other today.' })) : []),
  ...(BATTLE.on ? [] : [{ n: 'Ponomarev’s picket', x: -544, z: 296, r: 25 }]) ];
const scRay = new THREE.Raycaster(), scV = new THREE.Vector2(0, 0);
function scopeOn(great){ if (BATTLE.on || CINE.on) return; if (noteOpen) closeNote(true); SCOPE.on = true; SCOPE.great = !!great; SCOPE.fov = great ? 10 : 22; SCOPE.minFov = great ? 1.6 : 9; SCOPE.maxFov = great ? 30 : 36;
  camera.fov = SCOPE.fov; camera.far = 3200; camera.updateProjectionMatrix(); SCOPE.fogF = scene.fog.far; SCOPE.fogN = scene.fog.near; scene.fog.near = 400; scene.fog.far = 3200; if (BFLD.hills) BFLD.hills.forEach(h => { h.visible = false; }); SCOPEUI.classList.remove('hidden'); hud.classList.add('hidden'); }
function scopeOff(){ if (!SCOPE.on) return; SCOPE.on = false; camera.fov = 70; camera.far = 700; camera.updateProjectionMatrix(); scene.fog.near = SCOPE.fogN || 40; scene.fog.far = SCOPE.fogF || 260; if (BFLD.hills) BFLD.hills.forEach(h => { h.visible = camera.position.y > -4; }); SCOPEUI.classList.add('hidden'); hud.classList.remove('hidden'); }
$('scZoomIn').addEventListener('click', e => { e.stopPropagation(); SCOPE.fov = Math.max(SCOPE.minFov, SCOPE.fov * .7); }); $('scZoomOut').addEventListener('click', e => { e.stopPropagation(); SCOPE.fov = Math.min(SCOPE.maxFov, SCOPE.fov / .7); }); $('scExit').addEventListener('click', e => { e.stopPropagation(); scopeOff(); });
addEventListener('wheel', e => { if (!SCOPE.on) return; SCOPE.fov = clamp(SCOPE.fov * (e.deltaY > 0 ? 1.15 : 1 / 1.15), SCOPE.minFov, SCOPE.maxFov); }, { passive: true });
addEventListener('keydown', e => { if (!started || BATTLE.on) return; if (SCOPE.on){ if (e.code === 'Escape' || e.code === 'KeyE'){ scopeOff(); } if (e.code === 'Equal' || e.code === 'NumpadAdd') SCOPE.fov = Math.max(SCOPE.minFov, SCOPE.fov * .8); if (e.code === 'Minus' || e.code === 'NumpadSubtract') SCOPE.fov = Math.min(SCOPE.maxFov, SCOPE.fov / .8); return; }
  if (e.code === 'KeyT' && !noteOpen && !mapOpen && !ledgerOpen && !CINE.on){ scopeOn(false); toast('You take out the Count’s pocket glass.'); } });
function scopeTick(dt){ const turn = (keys.ArrowLeft || keys.KeyA ? 1 : 0) - (keys.ArrowRight || keys.KeyD ? 1 : 0), tilt = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0), k = SCOPE.fov / 40;
  SCOPE.vy += (turn * 1.4 * k - SCOPE.vy) * Math.min(1, dt * 6); SCOPE.vp += (tilt * 1.0 * k - SCOPE.vp) * Math.min(1, dt * 6); yaw += SCOPE.vy * dt; pitch = clamp(pitch + SCOPE.vp * dt + joy.y * dt * -k, -1.2, 1.0); yaw -= joy.x * dt * k;
  if (Math.abs(camera.fov - SCOPE.fov) > .01){ camera.fov += (SCOPE.fov - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix(); }
  camera.position.set(px, camY, pz); camera.rotation.set(pitch, yaw, 0); camera.updateMatrixWorld();
  if ((frame % 6) === 0){ scRay.setFromCamera(scV, camera); scRay.ray.origin.y += liftAt(px, camY, pz); const targets = [WORLD.mesh, FRREG.mesh, PLREG.mesh, WN.mesh, BFLD.mesh].filter(Boolean); const hit = scRay.intersectObjects(targets)[0]; const bearing = ((-yaw * 180 / PI) % 360 + 360) % 360, card = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(bearing / 45) % 8];
    let txt = `Bearing ${Math.round(bearing)}° ${card} · magnification ×${(70 / camera.fov).toFixed(1)}`;
    if (hit){ const d = hit.distance, vx = hit.point.x, vz = hit.point.z; let best = null, bd = 1e9; for (const s of SIGHTS2()){ const dd = Math.hypot(vx - s.x, vz - s.z); if (dd < s.r && dd < bd){ bd = dd; best = s; } }
      txt = `${best ? `<b style="font-size:17px">${best.n}</b><br>${best.info ? best.info() + '<br>' : ''}` : ''}${(d / 1066.8).toFixed(1)} versts away · ${txt}`; }
    else txt = 'The sky. ' + txt; $('scopeRead').innerHTML = txt; } }
{ const _up = update; update = function(dt){ if (SCOPE.on){ if (noteOpen || mapOpen || CINE.on) scopeOff(); else { scopeTick(dt); return; } } return _up(dt); }; }
document.addEventListener('mousemove', e => { if (!SCOPE.on || BATTLE.on) return; const k = SCOPE.fov / 70 - 1; if (document.pointerLockElement === canvas){ yaw -= e.movementX * .0022 * k; pitch -= e.movementY * .0022 * k; } });
for (const h of hotspots) if (h.title === 'The Telescope' && h.y !== undefined){ h.text = 'A brass Dollond telescope on a tripod, bought in London by the Count’s father: a glass that brings a man a verst off close enough to count his buttons. From up here you can watch the whole estate, and the enemy beyond it.'; h.choices = () => [{ label: 'Put your eye to the glass', fn: () => scopeOn(true) }]; }
/* ---- the seasons ---- */
const SEASON = { cur: null, names: { winter: 'Winter', spring: 'Spring', summer: 'Summer', autumn: 'Autumn' },
  name(){ return this.names[this.cur || 'winter'] + (G.seasonSel && G.seasonSel !== 'auto' ? '' : ''); },
  ofDate(){ const [m, d] = addDays(9, 26, G.day); if ((m === 9 && d >= 21) || m >= 10 || m <= 2) return 'winter'; if (m <= 4) return 'spring'; if (m <= 7) return 'summer'; return 'autumn'; } };
const SEA = {
  winter: { snow: '#ffffff', cap: '#eef2f8', tramp: '#ffffff', path: '#ffffff', field: '#ffffff', hedge: '#4e6a52', ice: ['#ffffff', .12], fog: '#cdb3b3', hemiS: '#9aaed2', hemiG: '#d8d0d6', leaves: null, flowers: false, snowing: true, bark: '#ffffff' },
  spring: { snow: '#86a35a', cap: '#6a5848', tramp: '#7a6448', path: '#b0a080', field: '#8ab060', hedge: '#4a7a3a', ice: ['#5a7a90', .05], fog: '#c4ccc8', hemiS: '#a4c0e0', hemiG: '#9ab07a', leaves: '#8ac060', flowers: true, snowing: false },
  summer: { snow: '#6e9446', cap: '#6a5848', tramp: '#8a7458', path: '#c0b090', field: '#d8c070', hedge: '#2e5a28', ice: ['#4a6a80', .05], fog: '#c8d4dc', hemiS: '#a8c4e8', hemiG: '#7a9a5a', leaves: '#3e7a30', flowers: true, snowing: false },
  autumn: { snow: '#9a9456', cap: '#6a5848', tramp: '#6a5440', path: '#a09070', field: '#b89a60', hedge: '#3a5a2e', ice: ['#4a5e6a', .08], fog: '#c8b8a0', hemiS: '#a0a8c0', hemiG: '#a08a5a', leaves: '#c8782a', flowers: false, snowing: false } };
/* foliage for the deciduous trees, which only the winter strips bare */
const FOLIAGE = (() => { const geos = [], base = new THREE.IcosahedronGeometry(1, 1), col = new THREE.Color();
  for (const [x, z, t] of treeDots){ if (t) continue; const y = BASEH(x, z), H = R(9, 12.5); for (let k = 0; k < 3; k++){ const g = base.clone(), r = R(2.2, 3.3); g.scale(r, r * .85, r); g.translate(x + R(-1.4, 1.4), y + H * R(.58, .82), z + R(-1.4, 1.4));
    const n = g.attributes.position.count, c = new Float32Array(n * 3), v = R(.75, 1.15), hue = R(-.06, .06); for (let i = 0; i < n; i++){ col.setRGB(v * (1 + hue), v, v * (1 - hue)); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); geos.push(g); } }
  if (!geos.length) return null; const m = new THREE.Mesh(mergeGeos(geos), new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .95 })); m.castShadow = true; m.receiveShadow = true; m.visible = false; scene.add(m); return m; })();
const TREECAPS = scene.children.filter(o => o.userData.treecap);
/* the light of each season: the sky from the top down, the sun's height and colour */
const SKY = { winter: { zen: [.16, .20, .40], mid: [.50, .50, .70], hor: [.84, .70, .70], glow: 1, sun: [-.62, .2, .76], col: '#ffb27c', I: 1.35, h: .55 }, spring: { zen: [.13, .30, .62], mid: [.38, .58, .82], hor: [.80, .86, .88], glow: .35, sun: [-.60, .52, .62], col: '#ffe6c0', I: 1.55, h: .62 },
  summer: { zen: [.09, .26, .62], mid: [.32, .56, .86], hor: [.84, .88, .86], glow: .3, sun: [-.52, .66, .55], col: '#fff0d0', I: 1.7, h: .62 }, autumn: { zen: [.18, .26, .46], mid: [.52, .56, .68], hor: [.88, .78, .64], glow: .8, sun: [-.62, .32, .70], col: '#ffc890', I: 1.45, h: .56 } };
const HILLCOL = { winter: ['#b4b0bc', '#8a8c90'], spring: ['#98a690', '#66765e'], summer: ['#8a9a86', '#566850'], autumn: ['#a8a088', '#786e56'] };
function applySeason(force){ const s = (G.seasonSel && G.seasonSel !== 'auto') ? G.seasonSel : SEASON.ofDate(); if (s === SEASON.cur && !force) return; SEASON.cur = s; const P = SEA[s];
  M.snow.color.copy(LIN(P.snow)); M.snowCap.color.copy(LIN(P.cap)); M.trampled.color.copy(LIN(P.tramp)); M.path.color.copy(LIN(P.path)); if (AGRI && AGRI.fieldM) AGRI.fieldM.color.copy(LIN(P.field)); if (M.field0) M.field0.color.copy(LIN(P.field)); if (GRD.hedgeM) GRD.hedgeM.color.copy(LIN(P.hedge));
  { const k = SKY[s], U = skyUniforms; U.zen.value.fromArray(k.zen); U.mid.value.fromArray(k.mid); U.hor.value.fromArray(k.hor); U.glow.value = k.glow; U.sunDir.value.fromArray(k.sun).normalize(); sun.color.copy(LIN(k.col)); sun.intensity = LIGHT0.sun = k.I; hemi.intensity = LIGHT0.hemi = k.h; LIGHT0.fogC.copy(LIN(P.fog)); }
  EARTHM.color.copy(LIN(s === 'winter' ? '#a09484' : '#6e5e48')); M.ice.color.copy(LIN(P.ice[0])); M.ice.roughness = P.ice[1]; TREECAPS.forEach(m => { m.visible = s === 'winter'; });
  scene.fog.color.copy(LIN(P.fog)); hemi.color.copy(LIN(P.hemiS)); hemi.groundColor.copy(LIN(P.hemiG));
  if (BFLD.hills) BFLD.hills.forEach((h, i) => h.material.color.copy(LIN(HILLCOL[s][i])));
  if (FOLIAGE){ FOLIAGE.visible = !!P.leaves; if (P.leaves) FOLIAGE.material.color.copy(LIN(P.leaves)); } if (GRD.flowers) GRD.flowers.visible = P.flowers;
  if (typeof renderStats === 'function' && started) renderStats(); }
function seasonPanel(){ if (noteOpen){ if (curNote && curNote.mustChoose) return; closeNote(); } openNote({ title: 'The Seasons', text: `The calendar says ${SEASON.names[SEASON.ofDate()].toLowerCase()}. You may let the year turn by itself, or see the estate in any season you choose.`, choices: () => [{ label: 'Let the seasons follow the calendar', fn: () => { G.seasonSel = 'auto'; applySeason(true); save(); } }, ...['spring', 'summer', 'autumn', 'winter'].map(k => ({ label: `Show me Severskoye in ${k}`, fn: () => { G.seasonSel = k; applySeason(true); save(); } }))] }); }
applySeason(true);
{ const _ro = rollover; rollover = function(){ _ro(); applySeason(); }; }
{ const _aw = applyWorld; applyWorld = function(){ _aw(); applySeason(true); }; }
addEventListener('keydown', e => { if (e.code === 'KeyN' && started && !noteOpen && !mapOpen && !ledgerOpen && !CINE.on && !BATTLE.on && !SCOPE.on) seasonPanel(); });
