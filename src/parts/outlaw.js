function cap1(t){ return t[0].toUpperCase() + t.slice(1); }
/* ------------------------------------------------------------------ the Wolf's Nest: an outlaw army's stronghold in the forest six versts to the south-west */
const WN = { x: -680, z: 430, R: 46, step: 1.5, n: 24, segs: [], rx0: -900, rx1: -440, rz0: 210, rz1: 650 };
WN.gateA = Math.atan2(296 - WN.z, -548 - WN.x);
function wnH(x, z){ if (x < WN.rx0 || x > WN.rx1 || z < WN.rz0 || z > WN.rz1) return 0;
  const ex = Math.min(1, Math.max(0, Math.min(x - WN.rx0, WN.rx1 - x, z - WN.rz0, WN.rz1 - z) / 40)); const d = Math.hypot(x - WN.x, z - WN.z);
  const hill = 10 * Math.exp(-(Math.max(d, WN.R + 8) ** 2) / (2 * 80 * 80)), roll = 1.6 * Math.sin(x * .031 + .7) * Math.cos(z * .027) + 1.1 * Math.sin((x - z) * .019);
  return Math.max(0, hill + roll * Math.min(1, Math.max(0, (d - WN.R - 10) / 30)) + .4) * ex + outerH(x, z) * (1 - ex); }
const WNN0 = scene.children.length;
Object.assign(ZONES, { wolfwood: ['The Forest of the Wolf\u2019s Nest', 'Old spruce forest a verst south-west of the manor, with a sledge track running through it to an outlaw fortress on its hill.'], kampath: ['The Kamenka Track', 'The sledge track from Kamenka into the forest: the road the outlaws take when they come raiding.'] });
ZONE_FNS.unshift((x, z) => x > WN.rx0 && x < WN.rx1 && z > WN.rz0 && z < WN.rz1 ? 'wolfwood' : (x > -440 && x < -60 && z > 245 && z < 560) ? 'kampath' : null);
GROUND_FNS.push((x, z) => (x > WN.rx0 && x < WN.rx1 && z > WN.rz0 && z < WN.rz1) ? wnH(x, z) : undefined);
{
  /* the ground */
  const W = WN.rx1 - WN.rx0, D = WN.rz1 - WN.rz0, g = new THREE.PlaneGeometry(W, D, 115, 110); g.rotateX(-PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++){ const x = p.getX(i) + (WN.rx0 + W / 2), z = p.getZ(i) + (WN.rz0 + D / 2); p.setXYZ(i, x, wnH(x, z) + .03, z); } g.computeVertexNormals(); worldUV(g, 0, 0, 0, 8);
  const tm = new THREE.Mesh(g, M.snow); tm.receiveShadow = true; tm.userData.keep = true; scene.add(tm); WN.mesh = tm; WORLD.regions.push([WN.rx0, WN.rx1, WN.rz0, WN.rz1]);
  /* the forest that hides it: spruce all round, and copses on the approach */
  WN.woods = [[-640, 335, 20], [-590, 395, 16], [-735, 320, 22], [-600, 470, 18]];
  const crowns = [], trunks = [], cone = new THREE.ConeGeometry(1, 1, 7), tk = new THREE.CylinderGeometry(.18, .26, 1, 5);
  const tree = (x, z, s) => { const y = wnH(x, z); const c1 = cone.clone(); c1.scale(2.4 * s, 7 * s, 2.4 * s); c1.translate(x, y + 5.2 * s, z); crowns.push(c1); const c2 = cone.clone(); c2.scale(1.7 * s, 5 * s, 1.7 * s); c2.translate(x, y + 8.2 * s, z); crowns.push(c2); const t1 = tk.clone(); t1.scale(s, 2.4 * s, s); t1.translate(x, y + 1.2 * s, z); trunks.push(t1); };
  const appr = (x, z) => { const ax = -548, az = 296, bx = WN.x, bz = WN.z, vx = bx - ax, vz = bz - az, u = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(x - (ax + vx * u), z - (az + vz * u)); };
  for (let k = 0; k < 1300; k++){ const x = R(WN.rx0 + 10, WN.rx1 - 10), z = R(WN.rz0 + 10, WN.rz1 - 10), d = Math.hypot(x - WN.x, z - WN.z); if (d < 105) continue; if (appr(x, z) < 55 && d < 230) continue; if (x > -560 && z < 330) continue; tree(x, z, R(.8, 1.3)); }
  for (const [cx, cz, r] of WN.woods) for (let k = 0; k < r * 1.6; k++){ const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r; tree(cx + Math.cos(a) * d, cz + Math.sin(a) * d, R(.7, 1.1)); }
  for (let k = 0; k < 140; k++){ const a = rnd() * PI * 2, d = R(120, 330), x = -230 + Math.cos(a) * d * 1.2, z = 470 + Math.sin(a) * d * .5; if (x > -60 || z < 270 || x < -440) continue; tree(x, z, R(.8, 1.2)); }
  scene.add(new THREE.Mesh(mergeGeos(crowns), M.spruce)); scene.add(new THREE.Mesh(mergeGeos(trunks), M.bark));
  /* the sledge track from Kamenka */
  const track = [[-62, 244], [-150, 290], [-260, 322], [-380, 330], [-470, 318], [-548, 296], [WN.x + Math.cos(WN.gateA) * (WN.R + 6), WN.z + Math.sin(WN.gateA) * (WN.R + 6)]];
  const tg = []; for (let k = 0; k < track.length - 1; k++){ const [x0, z0] = track[k], [x1, z1] = track[k + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 6); for (let j = 0; j < n; j++){ const u0 = j / n, u1 = (j + 1) / n, xa = x0 + (x1 - x0) * u0, za = z0 + (z1 - z0) * u0, xb = x0 + (x1 - x0) * u1, zb = z0 + (z1 - z0) * u1, b = new THREE.PlaneGeometry(Math.hypot(xb - xa, zb - za) + .6, 3.4); b.rotateX(-PI / 2); b.rotateY(-Math.atan2(zb - za, xb - xa)); b.translate((xa + xb) / 2, Math.max(wnH((xa + xb) / 2, (za + zb) / 2), 0) + .05, (za + zb) / 2); tg.push(b); } }
  const tr = new THREE.Mesh(mergeGeos(tg), M.trampled); tr.receiveShadow = true; scene.add(tr);
  /* the palisade, in twenty-four sections, with a gate-tower facing the estate */
  const logM = mat('#5a4430', { roughness: .95 }), walkM = M.darkwood || logM, step = WN.step;
  const gi = ((Math.round((WN.gateA + PI * 2) / (PI * 2 / WN.n) - .5)) % WN.n + WN.n) % WN.n;
  for (let i = 0; i < WN.n; i++){ const a0 = i / WN.n * PI * 2, a1 = (i + 1) / WN.n * PI * 2, gate = i === gi, geo = [], wgeo = [];
    const L = (a1 - a0) * WN.R, n = Math.floor(L / .36);
    for (let k = 0; k < n; k++){ const a = a0 + (a1 - a0) * (k + .5) / n, x = WN.x + Math.cos(a) * WN.R, z = WN.z + Math.sin(a) * WN.R, y = wnH(x, z), hh = 4.4 + Math.sin(k * 7.3) * .25;
      if (gate && Math.abs(k - n / 2) < n * .28){ continue; }
      const c = new THREE.CylinderGeometry(.17, .19, hh, 6); c.translate(x, y + hh / 2, z); geo.push(c); const tp = new THREE.ConeGeometry(.19, .55, 6); tp.translate(x, y + hh + .27, z); geo.push(tp); }
    const am = (a0 + a1) / 2, wx = WN.x + Math.cos(am) * (WN.R - 1.1), wz = WN.z + Math.sin(am) * (WN.R - 1.1), wb = new THREE.BoxGeometry(1.4, .14, L + .2); wb.rotateY(-am); wb.translate(wx, wnH(wx, wz) + step, wz); wgeo.push(wb);
    if (gate){ const gx = WN.x + Math.cos(am) * WN.R, gz = WN.z + Math.sin(am) * WN.R, gy = wnH(gx, gz); const lv = new THREE.BoxGeometry(.3, 3.8, 5.6); lv.rotateY(-am); lv.translate(gx, gy + 1.9, gz); geo.push(lv);
      for (const s of [-1, 1]){ const tx = gx - Math.sin(am) * s * 4.4, tz = gz + Math.cos(am) * s * 4.4; const tw = new THREE.BoxGeometry(3.2, 7.5, 3.2); tw.rotateY(-am); tw.translate(tx, gy + 3.75, tz); geo.push(tw); const rf = new THREE.ConeGeometry(2.8, 2.2, 4); rf.rotateY(PI / 4 - am); rf.translate(tx, gy + 8.6, tz); geo.push(rf); } }
    const mesh = new THREE.Mesh(mergeGeos(geo), gate ? M.darkwood || logM : logM); mesh.castShadow = true; mesh.userData.dynamic = true; scene.add(mesh); const wm = new THREE.Mesh(mergeGeos(wgeo), walkM); wm.userData.dynamic = true; scene.add(wm);
    const seg = { i, a0, a1, gate, mesh, walk: wm, hp: gate ? 12 : 18, open: false }; WN.segs.push(seg);
    for (let k = 0; k <= 5; k++){ const a = a0 + (a1 - a0) * k / 5, x = WN.x + Math.cos(a) * WN.R, z = WN.z + Math.sin(a) * WN.R; addCol(x - .9, x + .9, z - .9, z + .9, -100, 30, () => seg.open); } }
  WN.gi = gi;
  /* towers at every sixth section */
  for (let i = 0; i < WN.n; i += 6){ if (i === gi || Math.abs(i - gi) < 2) continue; const a = i / WN.n * PI * 2, x = WN.x + Math.cos(a) * WN.R, z = WN.z + Math.sin(a) * WN.R, y = wnH(x, z); const g = grp(x, z, -a, y);
    B(5, 8, 5, logM, 0, 0, 0, g, true); B(6, .4, 6, M.darkwood, 0, 5.2, 0, g); const rf = new THREE.Mesh(new THREE.ConeGeometry(4.4, 3, 4), M.snowCap); rf.rotation.y = PI / 4; rf.position.y = 9.5; g.add(rf); B(.6, .5, .1, M.black, 0, 6.2, 2.52, g); addCol(x - 2.6, x + 2.6, z - 2.6, z + 2.6); }
  /* within: the ataman's house, barracks, stables, the plunder, and fires */
  const C = new THREE.Group(); scene.add(C); const at = (dx, dz) => [WN.x + dx, WN.z + dz];
  { const [x, z] = at(0, 0), y = wnH(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = -WN.gateA + PI / 2; C.add(g);
    B(12, 3.4, 9, M.logs, 0, 0, 0, g, true); B(12, 3.2, 9, M.logs, 0, 3.4, 0, g, true); const rf = prism(10, 3.4, 13, M.snowCap); rf.position.y = 6.6; g.add(rf); B(3.2, .3, 2.2, M.darkwood, 0, 2.2, 5.6, g); B(.3, 2.4, .3, M.darkwood, -1.4, 0, 6.5, g); B(.3, 2.4, .3, M.darkwood, 1.4, 0, 6.5, g); for (let k = -2; k <= 2; k++){ B(.9, 1.1, .1, M.black, k * 2.2, 1.0, 4.53, g); B(.9, 1.1, .1, M.black, k * 2.2, 4.4, 4.53, g); }
    B(.12, 8, .12, M.darkwood, 4, 6.6, 0, g); plane(2.4, 1.5, mat('#ffffff', { side: THREE.DoubleSide, map: canvasTex(96, 64, (c, w, h) => { c.fillStyle = '#1a1414'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a1a1a'; c.fillRect(0, h * .4, w, h * .2); }) }), 5.2, 13.8, 0, 0, g);
    addCol(x - 7.5, x + 7.5, z - 7.5, z + 7.5); }
  for (const [dx, dz, ry] of [[-26, -12, .5], [-24, 14, -.4], [22, 18, .3], [26, -8, -.2], [-8, 30, 0], [6, -30, 1.4]]){ const [x, z] = at(dx, dz), y = wnH(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; C.add(g); B(13, 2.6, 5.5, M.logs, 0, 0, 0, g, true); const rf = prism(6.4, 1.8, 13.6, M.snowCap); rf.position.y = 2.6; g.add(rf); B(1, 1.8, .1, M.darkwood, 0, 0, 2.78, g); addCol(x - 7, x + 7, z - 7, z + 7); }
  for (const [dx, dz] of [[-6, 16], [10, -14], [-14, -22], [14, 4]]){ const [x, z] = at(dx, dz), y = wnH(x, z); for (let k = 0; k < 5; k++) B(.8, .9, .8, M.darkwood, x + R(-2, 2), y, z + R(-2, 2), C); }
  mergeDeep(C);
  WN.fires = []; for (const [dx, dz] of [[-12, 4], [12, 12], [0, -18], [-18, 24], [20, -20]]){ const [x, z] = at(dx, dz), y = wnH(x, z); B(1.4, .3, 1.4, mat('#ff7a2a', { emissive: '#ff4a10' }), x, y, z); pointLight(x, y + 1.2, z, .9, 14, '#ff9040'); WN.fires.push([x, z]); }
  /* the Cossack picket that watches the Wolf's Nest for the Count */
  { const x = -545, z = 296, y = wnH(x, z); B(1.2, .3, 1.2, mat('#ff7a2a', { emissive: '#ff5a1a' }), x + 2, y, z + 1); pointLight(x + 2, y + 1, z + 1, .7, 9, '#ff9a4a'); const ck = makeFigure({ coat: '#1e2a4a', legs: 'boots', hat: 'fur', beard: 'short', musket: true }); ck.g.position.set(x, y, z); ck.g.rotation.y = WN.gateA + PI / 2 - PI; scene.add(ck.g); WN.picket = ck; }
}
mergeStatic(WNN0);
{ const objs = scene.children.slice(WNN0); let lv = null; ANIM.push(() => { const v = (BATTLE.on && FLD && FLD.id === 'fort') || (!BATTLE.on && (Math.hypot(px - WN.x, pz - WN.z) < 640 || SCOPE.on)); if (v !== lv){ lv = v; objs.forEach(o => { if (!o.userData.wnHide) o.visible = v; }); WN.segs.forEach(sg => { sg.mesh.visible = v && !sg.open; }); } }); }
/* the garrison, seen from outside */
const OUT_LOOK = k => [['#2a3a6a', '#3a4a2a', '#5a4a38', '#6a3a2a', '#3a3a44', '#7a6a50', '#4a2a2a'][k % 7], ['#d8d4c4', '#3a3a3a', '#5a4a38'][k % 3], ['#1a1a1a', '#4e3c2e', '#b8302a', '#2a2a2a'][k % 4]];
WN.crowd = new Crowd(isTouch ? 150 : 240, { musket: true });
{ const C = WN.crowd, N = C.max; WN.men = [];
  for (let k = 0; k < N; k++){ const i = C.add(...OUT_LOOK(k)), q = C.p[i]; let m;
    if (k < 84){ const a = (k / 84) * PI * 2 + .05, x = WN.x + Math.cos(a) * (WN.R - 1.3), z = WN.z + Math.sin(a) * (WN.R - 1.3); m = { kind: 'wall', x, z, y: wnH(x, z) + WN.step, ry: Math.atan2(Math.cos(a), Math.sin(a)), a }; }
    else if (k < 170){ const f = WN.fires[k % WN.fires.length], a = rnd() * PI * 2, d = R(1.6, 3.2); m = { kind: 'fire', x: f[0] + Math.cos(a) * d, z: f[1] + Math.sin(a) * d, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }; }
    else { const a = rnd() * PI * 2, d = R(10, WN.R - 6); m = { kind: 'walk', x: WN.x + Math.cos(a) * d, z: WN.z + Math.sin(a) * d, ry: rnd() * 7, tx: 0, tz: 0, sp: R(.8, 1.3) }; m.tx = m.x; m.tz = m.z; }
    m.i = i; m.y = m.y !== undefined ? m.y : wnH(m.x, m.z); q.x = m.x; q.z = m.z; q.y = m.y; q.ry = m.ry; WN.men.push(m); } C.update(); }
ANIM.push(dt => { const C = WN.crowd; const near = !BATTLE.on && (Math.hypot(px - WN.x, pz - WN.z) < 420 || SCOPE.on); C.setVisible(near && !CINE.on); if (!near || CINE.on) return;
  const P = C.p, str = G.outlaw ? G.outlaw.str : 360, shown = Math.round(C.max * clamp(str / 360, .15, 1));
  WN.men.forEach((m, k) => { const q = P[m.i]; q.vis = k % C.max < shown || m.kind === 'wall' && k % 3 === 0;
    if (m.kind === 'walk'){ const dx = m.tx - q.x, dz = m.tz - q.z, d = Math.hypot(dx, dz); if (d < .3){ const a = rnd() * PI * 2, r = R(10, WN.R - 6); m.tx = WN.x + Math.cos(a) * r; m.tz = WN.z + Math.sin(a) * r; } else { q.x += dx / d * m.sp * dt; q.z += dz / d * m.sp * dt; q.ry = Math.atan2(dx, dz); q.mv = .8; q.ph += dt * 6; q.y = wnH(q.x, q.z); } }
    else { q.mv = 0; if (m.kind === 'wall'){ const dpx = px - q.x, dpz = pz - q.z; q.pose = Math.hypot(dpx, dpz) < 140 && Math.cos(Math.atan2(dpx, dpz) - m.ry) > .5 ? 1 : 0; } } });
  C.update();
  /* the outlaws on the palisade do not care for visitors */
  const d = Math.hypot(px - WN.x, pz - WN.z); if (d < 125 && d > WN.R + 2 && rnd() < dt * (d < 80 ? 1.2 : .35)){ const a = Math.atan2(pz - WN.z, px - WN.x) + R(-.25, .25), x = WN.x + Math.cos(a) * WN.R, z = WN.z + Math.sin(a) * WN.R, y = wnH(x, z) + 3.4; SMOKE.puff(x, y, z, 2, (px - x) / d, (pz - z) / d); SMOKE.flash(x, y, z); gunSound(1, Math.hypot(px - x, pz - z));
    if (d < 85 && !WN.warned){ WN.warned = true; toast('Musket balls whine past and kick up the snow at your feet: the outlaws on the palisade have seen you. This is no place for the Count without his battalion.'); setTimeout(() => { WN.warned = false; }, 60000); } } });
/* the state of the outlaw army */
function ensureOutlaw(){ G.outlaw = G.outlaw || { str: 320, mor: 55, lastRaid: 0, taken: -99, parley: -99, raids: 0, beaten: 0 }; }
ensureOutlaw();
{ const _aw = applyWorld; applyWorld = function(){ _aw(); ensureOutlaw(); }; }
const OUT = { pending: null };
function outlawReport(){ const o = G.outlaw, f = Math.round; return `<b>Strength</b><span>about ${f(o.str)} men</span><b>On the palisade</b><span>${f(o.str * .32)} muskets in four sectors</span><b>Guns</b><span>${o.str > 150 ? 'two, in the gate-towers' : 'one'}</span><b>Horse</b><span>${f(o.str * .08)} riders</span><b>Their spirit</b><span>${o.mor > 60 ? 'bold' : o.mor > 40 ? 'steady' : 'shaken'}</span>`; }
hotspots.push({ pos: () => ({ x: -544, y: wnH(-544, 296), z: 296 }), r: 3, label: 'Speak with', title: 'Yesaul Gordei Ponomarev’s Picket',
  text: () => `A fire in the snow at the edge of the forest, a picketed horse and four Cossacks of the battalion’s sotnia, watching the Wolf’s Nest a verst away through the trees. The yesaul has counted the smoke of their fires every morning since October. “It is a proper fortress, your Excellency: a palisade of whole pines, towers, two guns from the Smolensk road, and an ataman who was a sergeant in the Tenginsky Regiment before he deserted. Deserters, runaways, French stragglers and every thief in three districts. They will raid us again; they always do.”`,
  stats: outlawReport,
  choices: () => { const o = G.outlaw, a = G.army; return [
    { label: a.cmd ? `March the battalion against the Wolf’s Nest (${Math.round(o.str)} outlaws)` : 'March against them (you must first take command of the battalion: press U)', disabled: () => !a.cmd || o.str < 25, fn: () => BATTLE.start({ field: 'fort' }) },
    { label: 'Send a parley under a white flag, offering pardon to every deserter who comes in (30 roubles in bounty)', disabled: () => G.treasury < 30 || G.day - o.parley < 5, fn: () => { G.treasury -= 30; o.parley = G.day; const n = Math.round(o.str * R(.06, .14) * (o.mor < 45 ? 1.6 : 1)); o.str -= n; o.mor = clamp(o.mor - 4, 0, 100); logE(`The parley comes back from the Wolf’s Nest with a rude answer from the ataman, and that night ${n} men slip out of the palisade and come in to the picket with their hands up. They are sent under escort to the Governor.`); save(); } },
    { label: 'Watch them for a while through the glass', fn: () => { yaw = yawTo(WN.x - px, WN.z - pz); toast('Smoke from five fires; men on the walkway behind the palisade; a black and red banner over the ataman’s house. Every so often a sentry looks straight at you.'); } }]; } });
/* raids on the estate */
function outlawRaid(){ const o = G.outlaw, n = Math.round(o.str * R(.24, .36)); OUT.pending = n; }
function raidNote(n){ const a = G.army; OUT.pending = null;
  openNote({ title: 'Outlaws on the Kamenka Road', mustChoose: true, text: `At first light a Cossack from Ponomarev’s picket comes in at the gallop, his horse in a lather: a column of some ${n} men has come out of the Wolf’s Nest and is marching on Kamenka by the sledge track, with mounted men ahead and carts behind for the plunder. They will be at the hamlet before noon.`,
    choices: () => [
      { label: 'Ride out at once and command the defence yourself', disabled: () => !a.cmd, fn: () => { OUT.raid = n; setTimeout(() => BATTLE.start({ field: 'def' }), 80); } },
      { label: a.cmd ? 'Leave it to the Colonel, the battalion and the pickets' : 'Leave it to the Colonel and his battalion', fn: () => raidAuto(n) },
      { label: 'Keep the battalion in its cantonment and let them take what they want', fn: () => raidPlunder(n, true) }] }); }
function raidAuto(n){ const a = G.army, o = G.outlaw; const pow = a.men * (a.drill + a.morale) / 200 * (a.pickets ? 1.3 : 1) * R(.7, 1.3), foe = n * 1.15 * (o.mor / 55);
  if (pow > foe){ const lost = Math.round(R(2, 8)), kill = Math.round(n * R(.15, .3)); a.men -= lost; o.str -= kill; o.mor = clamp(o.mor - 6, 0, 100); a.morale = clamp(a.morale + 3, 0, 100); allMood(3); logE(`The Colonel meets the outlaws at the edge of the forest beyond Kamenka with four companies and the guns. After an hour’s firing they break and run for the trees, leaving ${kill} dead and prisoners in the snow. The battalion loses ${lost} men. Kamenka is untouched.`); }
  else raidPlunder(n, false); save(); }
function raidPlunder(n, kept){ const g = Math.min(G.grain, R(12, 24)), money = Math.round(R(20, 45)); G.grain -= g; G.treasury = Math.max(0, G.treasury - money); allMood(-8); if (G.qtr) G.qtr.mood = clamp(G.qtr.mood - 6, 0, 100); G.outlaw.mor = clamp(G.outlaw.mor + 6, 0, 100); G.outlaw.str += 10;
  logE(`${kept ? 'The battalion stays in its cantonment.' : 'The Colonel’s companies are too late and too few.'} The outlaws go through Kamenka like a fire: ${g.toFixed(0)} chetverts of grain, the manor’s carts and horses, ${money} roubles from the estate office there, and every hen in the hamlet. They are back in the Wolf’s Nest by dark, singing. Kamenka will not forget who failed to protect it.`); save(); }
{ const _ro = rollover; rollover = function(){ _ro(); ensureOutlaw(); const o = G.outlaw; o.str = Math.min(460, o.str + (G.day - o.taken < 8 ? 1 : 3)); o.mor = clamp(o.mor + (55 - o.mor) * .08, 0, 100);
    if (G.day - o.taken === 8) logE('Ponomarev’s picket reports smoke at the Wolf’s Nest again: a new band of deserters and runaways has moved into the burned palisade and is cutting new logs.', true);
    if (G.day >= 3 && G.day - o.lastRaid >= 4 && o.str > 110 && G.day - o.taken > 6 && rnd() < .38){ o.lastRaid = G.day; o.raids++; outlawRaid(); } }; }
ANIM.push(() => { if (OUT.pending && !noteOpen && !BATTLE.on && !CINE.on && started && !mapOpen) raidNote(OUT.pending); });
/* the field of battle before the Wolf's Nest */
const UT_E = { sp: .9, rng: 280, rel: 12, acc: 0, mel: .2, fire: true, gun: true }; UT.eart = UT_E;
BFIELDS.fort = { id: 'fort', title: 'The Storming of the Wolf’s Nest', h: wnH, x0: -880, x1: -470, z0: 240, z1: 630, get mesh(){ return WN.mesh; }, woods: [[-640, 335, 20], [-590, 395, 16], [-735, 320, 22], [-600, 470, 18]],
  fort: { x: WN.x, z: WN.z, R: WN.R, step: WN.step, segs: WN.segs }, obj: { x: WN.x, z: WN.z, r: 14 }, pExit: [-478, 244], eExit: [-870, 620], retire: [-525, 280], centre: [-640, 400], leave: [-540, 290, yawTo(WN.x + 540, WN.z - 290)],
  deploy: { x: WN.x + Math.cos(WN.gateA) * 245, z: WN.z + Math.sin(WN.gateA) * 245, f: Math.atan2(-Math.cos(WN.gateA), -Math.sin(WN.gateA)) }, cam: { x: -560, z: 315, yaw: Math.atan2(1, -1) + .1, dist: 150, pitch: .85 },
  prepare(){ WN.segs.forEach(sg => { sg.open = false; sg.hp = sg.gate ? 12 : 18; sg.mesh.visible = true; }); },
  reset(){ WN.segs.forEach(sg => { sg.open = false; sg.hp = sg.gate ? 12 : 18; sg.mesh.visible = true; }); },
  brief(){ const o = G.outlaw; return `<h2>The Storming of the Wolf’s Nest</h2><p>The battalion has marched through the forest by night and forms up at Ponomarev’s picket at dawn. A verst away on its hill stands the Wolf’s Nest: a ring of sharpened pines twice a man’s height, with a walkway behind it, towers, and a gate facing you. Some ${Math.round(o.str)} outlaws hold it: musketeers on the palisade, two guns in the gate-towers, a mob of runaways and the ataman’s own guard in reserve, horsemen behind the gate, and marksmen in the copse before the walls.</p>
<p>Men on the palisade are hard to hit, and the tower guns will punish anything that comes close. Select the battery and press <b>Batter a breach</b>, then click a section of the wall (the gate is weaker); or select a company, press <b>Storm the wall</b> and click a section, to <b>go up with ladders</b> (slow and bloody, but quick if it works; grenadiers are best at it, and best of all at hewing down the gate). Once a section is open, the battalion can pour through. Expect the reserve to counter-attack at the breach, and the horsemen to sally out at your guns. Take the ataman’s house in the centre, or break the garrison, to win.</p>`; },
  opening: 'The drums beat the advance. The battalion comes out of the trees in sight of the Wolf’s Nest, and the first shots crack from the palisade.',
  setup({ E, a }){ const o = G.outlaw, k = clamp(o.str / 360, .35, 1.25) * .82, F = WN, n = WN.n, gi = WN.gi, segA = i => ((i % n) + n) % n * PI * 2 / n;
    const wall = (name, s0, s1, men) => { const a0 = segA(s0), a1 = a0 + (s1 - s0 + 1) * PI * 2 / n, am = (a0 + a1) / 2, cx = F.x + Math.cos(am) * (F.R - 1.4), cz = F.z + Math.sin(am) * (F.R - 1.4); const u = E(name, 'des', Math.round(men * k), OUT_LOOK, cx, cz, 'line', { m: o.mor + 2, f: Math.atan2(Math.cos(am), Math.sin(am)) }); u.arc = [a0, a1, s0, s1]; u.home = [cx, cz]; u.wallU = true; return u; };
    wall('The Gate Garrison', gi - 2, gi + 2, 30); wall('The Left Palisade', gi + 3, gi + 7, 26); wall('The Right Palisade', gi - 7, gi - 3, 26); wall('The Rear Palisade', gi + 10, gi + 14, 18);
    for (const s of [-1, 1]){ const am = segA(gi) + PI / n + s * PI * 2 / n * 1.6, x = F.x + Math.cos(am) * (F.R - 6), z = F.z + Math.sin(am) * (F.R - 6); E(s < 0 ? 'The Left Tower Gun' : 'The Right Tower Gun', 'egun', 6, OUT_LOOK, x, z, 'line', { guns: 1, m: o.mor, f: Math.atan2(Math.cos(am), Math.sin(am)), home: [x, z] }); }
    E('The Runaway Mob', 'mob', Math.round(64 * k), OUT_LOOK, F.x - 6, F.z + 10, 'mob', { m: o.mor - 6, home: [F.x - 6, F.z + 10] });
    E('The Ataman’s Guard', 'des', Math.round(32 * k), OUT_LOOK, F.x + Math.cos(WN.gateA) * 10, F.z + Math.sin(WN.gateA) * 10, 'line', { m: o.mor + 18, home: [F.x + Math.cos(WN.gateA) * 10, F.z + Math.sin(WN.gateA) * 10], f: Math.atan2(Math.cos(WN.gateA), Math.sin(WN.gateA)), guard: true });
    { const x = F.x + Math.cos(WN.gateA) * (F.R - 14), z = F.z + Math.sin(WN.gateA) * (F.R - 14); E('The Ataman’s Horse', 'ecav', Math.round(26 * k), OUT_LOOK, x, z, 'line', { m: o.mor + 5, home: [x, z], f: WN.gateA }); }
    E('Outlaw Marksmen', 'reb', Math.round(28 * k), OUT_LOOK, -640, 335, 'skirmish', { m: o.mor - 4, home: [-640, 335], f: Math.atan2(-548 + 640, 296 - 335) }); },
  ai(){ const U = BATTLE.units, E = U.filter(u => u.side === 'E' && isUp(u) && u.state !== 'rout'), P = U.filter(u => u.side === 'P' && isUp(u) && u.state !== 'rout' && u.kind !== 'lord'), F = FLD.fort;
    const nearP = (x, z, list = P) => { let b = null, bd = 1e9; for (const v of list){ const d = Math.hypot(v.cx - x, v.cz - z); if (d < bd){ bd = d; b = v; } } return [b, bd]; };
    const inside = P.filter(v => inFort(v.cx, v.cz)), breaches = F.segs.filter(sg => sg.open);
    const nearBreach = P.filter(v => breaches.some(sg => { const a = (sg.a0 + sg.a1) / 2; return Math.hypot(v.cx - (F.x + Math.cos(a) * F.R), v.cz - (F.z + Math.sin(a) * F.R)) < 35; }));
    for (const u of E){ const [t2, d] = nearP(u.cx, u.cz);
      if (u.wallU){ if (u.arc){ const segs = []; for (let k = u.arc[2]; k <= u.arc[3]; k++) segs.push(F.segs[((k % WN.n) + WN.n) % WN.n]); const myBreach = segs.some(sg => sg.open); const ins = inside.filter(v => Math.hypot(v.cx - u.cx, v.cz - u.cz) < 45);
          if (ins.length || (myBreach && nearBreach.some(v => Math.hypot(v.cx - u.cx, v.cz - u.cz) < 40))){ u.arc = null; const tg = (ins.length ? ins : nearBreach).sort((a, b) => Math.hypot(a.cx - u.cx, a.cz - u.cz) - Math.hypot(b.cx - u.cx, b.cz - u.cz))[0]; bOrderAttack(u, tg, true); bSay(`${u.name} comes down off ${(FLD.lex || {}).wall || 'the walkway'} to fight hand to hand.`); } else if (t2) u.f = Math.atan2(t2.cx - u.cx, t2.cz - u.cz); }
        else if (!u.target || !isUp(u.target)){ const tg = inside[0] || nearBreach[0]; if (tg) bOrderAttack(u, tg, true); } continue; }
      if (u.kind === 'mob' || u.guard){ const threat = inside.length ? inside : nearBreach; if (threat.length && (!u.target || !isUp(u.target))){ if (!u.guard || threat.some(v => Math.hypot(v.cx - F.x, v.cz - F.z) < 30) || inside.length){ const tg = threat.sort((a, b) => Math.hypot(a.cx - u.cx, a.cz - u.cz) - Math.hypot(b.cx - u.cx, b.cz - u.cz))[0]; bOrderAttack(u, tg, true); if (!u.said){ u.said = true; bSay(u.guard ? `${(FLD.lex || {}).guard || 'The guard'} come out with a roar!` : `${(FLD.lex || {}).mob || 'The reserve'} rushes the breach!`, true); } } } continue; }
      if (u.kind === 'ecav'){ if (u.morale < 42 || (u.mStart && BATTLE.t - u.mStart > 14)){ if (!u.regroup){ u.regroup = true; u.mStart = 0; u.target = null; bOrderMove(u, ...u.home); bSay(`${cap1((FLD.lex || {}).horse || 'the horsemen')} gallop back inside the walls.`); } if (Math.hypot(u.cx - u.home[0], u.cz - u.home[1]) < 10){ u.morale = Math.min(u.mor0, u.morale + 5); if (u.morale > 50) u.regroup = false; } continue; }
        if (BATTLE.t > 35 && !u.regroup && (!u.target || !isUp(u.target))){ const soft = P.filter(v => (v.kind === 'art' || v.form === 'skirmish') && !inFort(v.cx, v.cz) && Math.hypot(v.cx - F.x, v.cz - F.z) < 300); if (soft.length){ const tg = soft[(rnd() * soft.length) | 0]; bOrderAttack(u, tg, true); bSay(`The gate swings open and ${(FLD.lex || {}).horse || 'the horsemen'} sally out at ${tg.name}!`, true); } } continue; }
      if (u.kind === 'reb'){ if (u.morale < 40 && !u.fell){ u.fell = true; bOrderMove(u, F.x - 10, F.z - 10); bSay(`${u.name} fall back into the fortress.`); } else if (t2 && d < 160) u.f = Math.atan2(t2.cx - u.cx, t2.cz - u.cz); continue; }
      if (u.kind === 'egun' && t2) u.f = Math.atan2(t2.cx - u.cx, t2.cz - u.cz); } },
  check({ P, E, eAl, eN }){ const held = P.some(u => isUp(u) && u.state !== 'rout' && Math.hypot(u.cx - WN.x, u.cz - WN.z) < 14) && !E.some(u => isUp(u) && u.state !== 'rout' && Math.hypot(u.cx - WN.x, u.cz - WN.z) < 32);
    if (held || eAl < eN * .18) return true; return null; },
  end({ won, lost, wounded, eDead }){ const a = G.army, o = G.outlaw;
    if (won){ const loot = Math.round(R(220, 380)); G.treasury += loot; o.str = Math.round(Math.max(20, o.str * .12)); o.mor = 25; o.taken = G.day; o.beaten++; a.morale = clamp(a.morale + 15, 0, 100); a.drill = clamp(a.drill + 6, 0, 100); allMood(8); if (G.qtr) G.qtr.mood = clamp(G.qtr.mood + 8, 0, 100); if (G.royal) G.royal.favour = (G.royal.favour || 0) + 2;
      logE('The Wolf’s Nest is taken by storm. The ataman’s banner is carried home and hung in the hall of the manor; the bells of the Intercession ring until dark.');
      return { title: 'The Wolf’s Nest is Taken', txt: `The palisade is carried and the ataman’s house is in the battalion’s hands. ${eDead} outlaws are killed or taken; the rest are scattered through the forest in the snow, and will not trouble Kamenka for a long while. The battalion has lost ${lost} killed; ${wounded} wounded go back on sledges to the hospital tents. In the ataman’s cellar are ${loot} roubles in coin and plundered silver, a captured French eagle’s staff (the eagle long gone), and the account books of three neighbours’ stolen granaries. The Governor will hear of this, and so will Petersburg.${BATTLE.lordWounded ? ' The Count leads the battalion home with his arm in a sling.' : ''}` }; }
    o.mor = clamp(o.mor + 12, 0, 100); a.morale = clamp(a.morale - 15, 0, 100); allMood(-3);
    logE('The battalion is beaten back from the palisade of the Wolf’s Nest.');
    return { title: 'Repulse before the Wolf’s Nest', txt: `The battalion falls back into the forest. ${lost} men killed and ${wounded} wounded, and the palisade still stands. The outlaws are dancing on the walkway; they will be bolder now, and the raids will come more often. More drill, more guns, a better plan: the Wolf’s Nest can be taken.` }; } };
/* the field before Kamenka, where the battalion meets a raid */
BFIELDS.def = { id: 'def', title: 'The Defence of Kamenka', h: () => 0, x0: -360, x1: -40, z0: 245, z1: 560, woods: [[-205, 395, 20], [-285, 305, 18], [-135, 470, 22]], obj: null, pExit: [-60, 240], eExit: [-330, 560], retire: [-80, 262], centre: [-180, 380], leave: [-72, 250, yawTo(-1, 1)],
  deploy: { x: -105, z: 300, f: Math.atan2(-300 + 105, 500 - 300) }, cam: { x: -150, z: 345, yaw: Math.atan2(1, -1) - .2, dist: 140, pitch: .86 },
  prepare(){ if (!this._mesh){ const g = new THREE.PlaneGeometry(500, 500); g.rotateX(-PI / 2); g.translate(-200, 0, 400); this._mesh = new THREE.Mesh(g, M.snow); this._mesh.visible = false; scene.add(this._mesh); } BATTLE.plunder = 0; },
  get mesh(){ return this._mesh; },
  brief(){ const n = OUT.raid || 120; return `<h2>The Defence of Kamenka</h2><p>The battalion has come down the Kamenka road at the double and deploys in the snow south-west of the hamlet. Out of the trees on the sledge track comes the raid from the Wolf’s Nest: some ${n} men in two columns of musketeers, a screen of marksmen, a crowd of runaways with axes, a light gun on a sledge, and horsemen ahead of them all.</p><p>They want Kamenka: if they reach the hamlet and hold it for long they will plunder it and be gone. Stop them in the open. The copses give cover to whoever holds them. The Count’s presence steadies any unit he rides beside.</p>`; },
  opening: 'The outlaws come out of the trees. The battalion stands between them and Kamenka.',
  setup({ E }){ const n = OUT.raid || 120, k = clamp(n / 120, .5, 1.5);
    E('Outlaw Musketeers', 'des', Math.round(30 * k), OUT_LOOK, -300, 520, 'column', { m: 56, f: Math.atan2(-60 + 300, 238 - 520) }); E('Deserters’ Column', 'des', Math.round(30 * k), OUT_LOOK, -270, 535, 'column', { m: 58, f: Math.atan2(-60 + 270, 238 - 535) });
    E('Raiding Marksmen', 'reb', Math.round(22 * k), OUT_LOOK, -255, 480, 'skirmish', { m: 52 }); E('Runaways with Axes', 'mob', Math.round(40 * k), OUT_LOOK, -320, 545, 'mob', { m: 48 });
    E('The Sledge Gun', 'eart', 6, OUT_LOOK, -310, 525, 'line', { guns: 1, m: 50 }); E('Raiding Horse', 'ecav', Math.round(18 * k), OUT_LOOK, -340, 500, 'line', { m: 55 }); },
  ai(){ const U = BATTLE.units, E = U.filter(u => u.side === 'E' && isUp(u) && u.state !== 'rout'), P = U.filter(u => u.side === 'P' && isUp(u) && u.state !== 'rout' && u.kind !== 'lord'); const OB = [-60, 238];
    const nearP = u => { let b = null, bd = 1e9; for (const v of P){ const d = Math.hypot(v.cx - u.cx, v.cz - u.cz); if (d < bd){ bd = d; b = v; } } return [b, bd]; };
    for (const u of E){ const [t2, d] = nearP(u);
      if (u.kind === 'mob'){ if (t2 && d < 85){ if (!u.target || !isUp(u.target)) bOrderAttack(u, t2, true); } else if (!u.order) bOrderMove(u, ...OB); continue; }
      if (u.kind === 'ecav'){ if (u.morale < 42){ if (!u.regroup){ u.regroup = true; bOrderMove(u, -330, 540); } continue; } if (u.regroup && u.morale > 52) u.regroup = false; if (!u.regroup && BATTLE.t > 25 && (!u.target || !isUp(u.target))){ const soft = P.filter(v => v.kind === 'art' || v.form === 'skirmish'); const tg = soft[0] || t2; if (tg){ bOrderAttack(u, tg, true); if (!u.said){ u.said = true; bSay(`The raiding horse swings wide for ${tg.name}!`, true); } } } continue; }
      if (u.kind === 'eart'){ if (t2 && d < 260){ u.order = null; u.path = []; u.f = Math.atan2(t2.cx - u.cx, t2.cz - u.cz); } else if (!u.order) bOrderMove(u, u.cx + (OB[0] - u.cx) * .3, u.cz + (OB[1] - u.cz) * .3); continue; }
      if (t2 && d < 95){ if (u.form !== (u.kind === 'reb' ? 'skirmish' : 'line')){ u.form = u.kind === 'reb' ? 'skirmish' : 'line'; } if (u.order){ u.order = null; u.path = []; } u.f = Math.atan2(t2.cx - u.cx, t2.cz - u.cz); if (u.morale > 62 && d < 40 && !u.target) bOrderAttack(u, t2, true); }
      else if (!u.order && !u.target){ if (u.kind !== 'reb') u.form = 'column'; bOrderMove(u, OB[0] + R(-15, 15), OB[1] + R(-10, 10)); } } },
  check({ E, eAl, eN, dt }){ const at = E.some(u => isUp(u) && u.state !== 'rout' && Math.hypot(u.cx + 60, u.cz - 238) < 32); if (at){ BATTLE.plunder += dt; if ((BATTLE.plunder | 0) !== ((BATTLE.plunder - dt) | 0) && (BATTLE.plunder | 0) % 8 === 1) bSay('The outlaws are in Kamenka, breaking down doors!', true); }
    if (BATTLE.plunder > 30) return false; if (eAl < eN * .2 || E.every(u => !isUp(u) || u.state === 'rout')) return true; return null; },
  end({ won, lost, wounded, eDead }){ const a = G.army, o = G.outlaw, n = OUT.raid || 120;
    if (won){ o.str = Math.max(20, o.str - Math.round(n * .55)); o.mor = clamp(o.mor - 12, 0, 100); a.morale = clamp(a.morale + 8, 0, 100); allMood(5); const loot = Math.round(R(15, 40)); G.treasury += loot;
      logE('The raid from the Wolf’s Nest is broken in the snow before Kamenka. The hamlet sends a deputation with bread and salt to thank the Count.');
      return { title: 'Kamenka is Saved', txt: `The raiders break and run for the forest, leaving ${eDead} killed or taken and their carts in the snow (${loot} roubles of plunder recovered from earlier raids). The battalion has lost ${lost} killed and ${wounded} wounded. Kamenka has not lost a hen. The women of the hamlet come out with bread and salt for the master, and there are tears.` }; }
    raidPlunder(n, false); a.morale = clamp(a.morale - 10, 0, 100);
    return { title: 'Kamenka is Plundered', txt: `The outlaws get into Kamenka and the battalion cannot get them out in time. ${lost} men killed and ${wounded} wounded. The raiders carry off what they came for and are gone into the forest by dusk.` }; } };
