/* ------------------------------------------------------------------ the battle on the Ugra: the Count commands the battalion in the field */
const BATTLE = { on: false, units: [], sel: null, speed: 1, paused: true, t: 0, exercise: false, over: false, cam: { x: -230, z: -205, yaw: PI * .9, dist: 120, pitch: .78 }, marks: [] };
{
  const BC = { pf: new Crowd(isTouch ? 420 : 1100, { musket: true }), ef: new Crowd(isTouch ? 700 : 1700, { musket: true }), rid: new Crowd(isTouch ? 200 : 460, { musket: false }), herd: new Herd(isTouch ? 200 : 460) };
  BATTLE.C = BC; for (const k of ['pf', 'ef', 'rid']) BC[k].setVisible(false); for (const m of [BC.herd.body, BC.herd.neck, BC.herd.headm, BC.herd.legs]) m.visible = false;
  /* the guns, and the Count on his grey */
  const gunM = mat('#3a4a2a', { roughness: .7 }), bronze = mat('#8a6a3a', { roughness: .35, metalness: .7 });
  BATTLE.mkGun = enemy => { const g = new THREE.Group(); B(.5, .3, 2.6, enemy ? mat('#5a4a3a', { roughness: .8 }) : gunM, 0, .4, -.6, g, true).rotation.x = -.28; for (const s of [-1, 1]){ const w = cyl(.72, .72, .1, enemy ? M.darkwood : gunM, s * .55, .72, 0, g, 16); w.rotation.z = PI / 2; } const br = rod(.17, 2.2, bronze, 0, 1.15, .5, g, 'z'); g.visible = false; g.userData.dynamic = true; scene.add(g); return g; };
  BATTLE.lordG = new THREE.Group(); { const h = makeHorseStatic(3); BATTLE.lordG.add(h); const f = makeFigure({ coat: '#1e3a28', legs: 'boots', hat: 'bicorne', epaulettes: true, sash: '#c8a040', hair: '#9a9a9a' }); f.g.position.set(0, 1.05, -.1); f.P.hipL.rotation.x = f.P.hipR.rotation.x = -1.2; f.P.hipL.rotation.z = .35; f.P.hipR.rotation.z = -.35; BATTLE.lordG.add(f.g);
    const pole = cyl(.03, .03, 3.6, M.darkwood, .45, 2.6, -.3, BATTLE.lordG, 6); const flag = plane(1.3, .9, mat('#ffffff', { side: THREE.DoubleSide, roughness: .8, map: canvasTex(96, 64, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8a040'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6); g.fillStyle = '#2a1a10'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; g.fillText('Н.И.', w / 2, 44); }) }), 1.12, 3.9, -.3, 0, BATTLE.lordG); }
  BATTLE.lordG.visible = false; BATTLE.lordG.userData.dynamic = true; scene.add(BATTLE.lordG);
  BATTLE.ring = new THREE.Mesh(new THREE.RingGeometry(7, 7.6, 40), new THREE.MeshBasicMaterial({ color: LIN('#f2d27a'), transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })); BATTLE.ring.rotation.x = -PI / 2; BATTLE.ring.visible = false; BATTLE.ring.userData.dynamic = true; scene.add(BATTLE.ring);
  BATTLE.dest = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.2, 24), new THREE.MeshBasicMaterial({ color: LIN('#ffffff'), transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide })); BATTLE.dest.rotation.x = -PI / 2; BATTLE.dest.visible = false; BATTLE.dest.userData.dynamic = true; scene.add(BATTLE.dest);
}
/* how many men stand on the field for each one the fields were first drawn up with */
BATTLE.S = isTouch ? 1.5 : 2.5; /* the enemy brings more than that. A field may override it with foe */
const FOEK = { wolf: 2.1, french: 2.4, poles: 3, hq: 1 }, BIG = (n, f) => Math.round(n * BATTLE.S * (FOEK[f] || 1.5) / 10) * 10;
/* the fields on which the battalion can fight */
const BFIELDS = {};
BFIELDS.ugra = { id: 'ugra', river: true, h: (x, z) => bfH(x, z), x0: BFLD.x0, x1: BFLD.x1, z0: BFLD.z0, z1: BFLD.z1, get mesh(){ return BFLD.mesh; }, get woods(){ return BFLD.woods; }, obj: { x: BFLD.farm.x, z: BFLD.farm.z, r: 17 }, pExit: [-238, BFLD.z1 + 20], eExit: [-300, BFLD.z0 - 20], retire: [-238, -168], centre: [-290, -280], deploy: { x: -238, z: -188, f: PI } };
/* unit types */
const UT = {
  inf: { sp: 1.0, rng: 85, rel: 7, acc: .07, mel: .8, fire: true }, gren: { sp: 1.0, rng: 85, rel: 7, acc: .07, mel: 1.15, fire: true }, jag: { sp: 1.25, rng: 125, rel: 5, acc: .1, mel: .45, fire: true, moveFire: true },
  cav: { sp: 4.6, rng: 0, mel: 1.5, fire: false, horse: true }, art: { sp: .9, rng: 330, rel: 10, acc: 0, mel: .25, fire: true, gun: true }, lord: { sp: 4.2, rng: 0, mel: .8, fire: false, horse: true },
  des: { sp: .9, rng: 85, rel: 8, acc: .065, mel: .8, fire: true }, reb: { sp: 1.2, rng: 115, rel: 6, acc: .075, mel: .5, fire: true, moveFire: true }, mob: { sp: 1.5, rng: 40, rel: 14, acc: .02, mel: .78, fire: true }, ecav: { sp: 4.4, rng: 0, mel: 1.35, fire: false, horse: true }, egun: { sp: 0, rng: 210, rel: 15, acc: 0, mel: .2, fire: true, gun: true } };
const FORMSP = { line: 1, column: 1.55, square: .35, skirmish: 1.35, mob: 1.5, wedge: 1 };
let FLD = null;
const FH = (x, z) => FLD ? FLD.h(x, z) : bfH(x, z);
const riverZ = x => BFLD.riverZ + 8 * Math.sin(x * .02);
const sideOf = (x, z) => FLD && FLD.river ? (Math.sign(z - riverZ(x)) || 1) : 1;
const inFort = (x, z) => !!(FLD && FLD.fort) && Math.hypot(x - FLD.fort.x, z - FLD.fort.z) < FLD.fort.R;
const bNeedCross = (x0, z0, x1, z1) => FLD.river ? sideOf(x0, z0) !== sideOf(x1, z1) : FLD.fort ? inFort(x0, z0) !== inFort(x1, z1) : false;
function segOpen(sg, side){ return sg.open || (side === 'E' && sg.gate); }
function fortGap(u, x, z){ const F = FLD.fort, i0 = inFort(u.cx, u.cz); const out = (sg, rr) => { const a = (sg.a0 + sg.a1) / 2; return [F.x + Math.cos(a) * rr, F.z + Math.sin(a) * rr]; };
  let best = null, bd = 1e9; for (const sg of F.segs){ if (!segOpen(sg, u.side)) continue; const [ox, oz] = out(sg, F.R + 9), [ix, iz] = out(sg, F.R - 9); const d = i0 ? Math.hypot(ix - u.cx, iz - u.cz) + Math.hypot(x - ox, z - oz) : Math.hypot(ox - u.cx, oz - u.cz) + Math.hypot(x - ix, z - iz); if (d < bd){ bd = d; best = sg; } }
  if (best && (u.side === 'E' || bd < Math.hypot(x - u.cx, z - u.cz) * 1.7 + 90)) return best;
  for (const sg of F.segs){ const [ox, oz] = out(sg, F.R + 9); const d = Math.hypot(ox - (i0 ? x : u.cx), oz - (i0 ? z : u.cz)); if (d < bd || !best){ bd = d; best = sg; } } return best; }
function bMkUnit(o){ const T2 = UT[o.kind]; if (o.kind !== 'lord' && !o.exact){ o.n = Math.round(o.n * BATTLE.S * (o.side === 'E' && !T2.gun ? CMP.fight ? 1.15 : { ugra: 1.2, def: 2.1, defN: 2.4, defE: 3, poles: 2.4, french: 1.9, fort: 1.7 }[FLD.id] || 1 : 1)); if (T2.gun) o.guns = (o.guns || 1) * 2; } const u = Object.assign({ id: BATTLE.units.length, men: [], guns: [], f: o.side === 'P' ? PI : 0, form: 'line', order: null, path: [], morale: 60, state: 'ok', reload: R(0, 3), fireAtWill: true, kills: 0, lastHit: -99, lastShot: -99, tired: 0, still: 0, charging: 0, rallyT: -99 }, o, { guns: [], men: [] });
  u.T = T2; const crowd = T2.horse ? BATTLE.C.rid : u.side === 'P' ? BATTLE.C.pf : BATTLE.C.ef; u.crowd = crowd;
  for (let k = 0; k < o.n; k++){ if (crowd.n >= crowd.max || (T2.horse && BATTLE.C.herd.n >= BATTLE.C.herd.max)) break; const ci = crowd.add(...o.look(k)); const hi = T2.horse ? BATTLE.C.herd.add() : -1; const [x, z] = FORM.world(u.cx, u.cz, u.f, FORM.slots(u.form, o.n)[k] || [0, 0]); Object.assign(crowd.p[ci], { x, z, y: FH(x, z), vis: true, down: 0, pose: 0, ry: u.f }); if (hi >= 0) Object.assign(BATTLE.C.herd.p[hi], { x, z, y: FH(x, z), vis: true, down: 0, ry: u.f }); u.men.push({ ci, hi, alive: true }); }
  if (T2.gun) for (let k = 0; k < (o.guns || 1); k++) u.guns.push(BATTLE.mkGun(u.side === 'E'));
  u.n0 = u.men.length; BATTLE.units.push(u); return u; }
const aliveN = u => u.men.reduce((a, m) => a + (m.alive ? 1 : 0), 0);
const isUp = u => u.state !== 'gone' && aliveN(u) > 0;
/* the order of battle */
function bSetup(ex){ BATTLE.units = []; for (const k of ['pf', 'ef', 'rid']){ BATTLE.C[k].n = 0; BATTLE.C[k].p.length = 0; BATTLE.C[k].setCount(); } BATTLE.C.herd.n = 0; BATTLE.C.herd.p.length = 0; for (const m of [BATTLE.C.herd.body, BATTLE.C.herd.neck, BATTLE.C.herd.headm]) m.count = 0; BATTLE.C.herd.legs.count = 0;
  for (const o of scene.children.filter(c => c.userData.bgun)) scene.remove(o);
  const a = G.army, mor = clamp(a.morale + (a.drill - 40) * .25, 25, 95), thr = ex ? 110 : a.threat || 110, ek = FLD.id === 'ugra' ? clamp(thr / 110, .7, 1.3) : 1;
  const MIL = k => ['#6a6c5c', '#d8d4c4', '#1a1a1a'], GRN = k => ['#4a5a3a', '#d8d4c4', '#1a1a1a'], JAG = k => ['#2e4a32', '#2a2a2a', '#2a3a2a'], COS = k => ['#1e2a4a', '#2a2a44', '#1a1a1a'], CREW = k => ['#2a3a2a', '#d8d4c4', '#1a1a1a'];
  const RAG = k => [['#5a4a38', '#3a3a44', '#6a3a2a', '#2a3a5a', '#7a6a50'][k % 5], ['#d2c9b6', '#3a3a3a'][k % 2], ['#4e3c2e', '#2a2a2a', '#b8302a'][k % 3]], FR = k => [['#2a3a6a', '#2a3a6a', '#6a6a6a', '#5a4a38'][k % 4], '#d8d4c4', '#1a1a1a'];
  const sc = n => Math.max(8, Math.round(n * clamp(a.men / 412, .4, 1.1)));
  const P = (name, kind, n, look, cx, cz, form, extra = {}) => bMkUnit({ side: 'P', name, kind, n: sc(n), look, cx, cz, form, morale: mor + (extra.mb || 0), ...extra });
  const D = FLD.deploy || { x: -238, z: -188, f: PI }; const DP = (lat, back) => FORM.world(D.x, D.z, D.f, [lat, back]);
  if (FLD.own) FLD.own({ P, a, MIL, GRN, JAG, COS, CREW }); else {
  { const q = DP(26, 0); P('First Company', 'inf', 44, MIL, q[0], q[1], 'column', { f: D.f }); } { const q = DP(0, 0); P('Second Company', 'inf', 44, MIL, q[0], q[1], 'column', { f: D.f }); } { const q = DP(-26, 0); P('Grenadiers', 'gren', 44, GRN, q[0], q[1], 'column', { mb: 10, f: D.f }); } { const q = DP(62, -14); P('Jägers', 'jag', 30, JAG, q[0], q[1], 'skirmish', { f: D.f }); }
  { const q = DP(-62, 14); P('Cossack Sotnia', 'cav', 26, COS, q[0], q[1], 'line', { mb: 5, f: D.f }); } { const q = DP(0, 22); P('The Battery', 'art', 12, CREW, q[0], q[1], 'line', { guns: 2, f: D.f }); } }
  { const q = DP(0, FLD.own ? 24 : 14); BATTLE.lord = bMkUnit({ side: 'P', name: 'The Count and his escort', kind: 'lord', n: 7, look: k => k === 0 ? ['#1e3a28', '#d8d4c4', '#1a1a1a'] : ['#5a6a5a', '#d8d4c4', '#1a1a1a'], cx: q[0], cz: q[1], f: D.f, form: 'column', morale: 90 }); }
  if (0){ P('First Company', 'inf', 44, MIL, -262, -188, 'column'); P('Second Company', 'inf', 44, MIL, -238, -188, 'column'); P('Grenadiers', 'gren', 44, GRN, -214, -188, 'column', { mb: 10 }); P('Jägers', 'jag', 30, JAG, -286, -196, 'skirmish');
  P('Cossack Sotnia', 'cav', 26, COS, -190, -178, 'line', { mb: 5 }); P('The Battery', 'art', 12, CREW, -238, -170, 'line', { guns: 2 });
  }
  const E = (name, kind, n, look, cx, cz, form, extra = {}) => bMkUnit({ side: 'E', name, kind, n: Math.round(n * ek), look, cx, cz, form, f: extra.f !== undefined ? extra.f : 0, morale: extra.m || 55, ...extra });
  if (FLD.setup){ FLD.setup({ P, E, ex, mor, a, MIL, GRN, JAG, COS, CREW, RAG, FR, sc }); }
  else { const fz = BFLD.farm.z, fx = BFLD.farm.x;
  E('Deserters at the Farm', 'des', 34, FR, fx, fz + 14, 'line', { m: 58, hold: true, home: [fx, fz + 14] });
  E('The Captured Gun', 'egun', 6, RAG, fx + 18, fz + 8, 'line', { guns: 1, m: 50, hold: true, home: [fx + 18, fz + 8] });
  E('Rebel Marksmen', 'reb', 30, RAG, -214, -342, 'skirmish', { m: 50, home: [-214, -342] });
  E('The Peasant Host', 'mob', 60, RAG, BFLD.fordX - 4, -330, 'mob', { m: 46, home: [BFLD.fordX - 4, -330] });
  E('Mounted Marauders', 'ecav', 18, FR, -392, -372, 'line', { m: 55, home: [-392, -372] }); }
  for (const u of BATTLE.units){ u.mor0 = u.morale; u.home = u.home || [u.cx, u.cz]; }
  BATTLE.stat = { P: {}, E: {} }; BATTLE.killF = .3; BATTLE.t = 0; BATTLE.over = false; BATTLE.lordWounded = false; BATTLE.sel = null; BATTLE.log = []; BATTLE.exercise = ex; BATTLE.cam = Object.assign({ x: -238, z: -215, yaw: 0, dist: 115, pitch: .82, follow: false }, FLD.cam || {});
}
/* moving: around the river, which can be crossed only at the ford or the bridge */
function bPlan(u, x, z){ u.path = [];
  if (FLD.river){ const s0 = sideOf(u.cx, u.cz), s1 = sideOf(x, z); if (s0 !== s1){ const cands = [[BFLD.bridgeX, 2.5]]; if (!u.T.gun) cands.push([BFLD.fordX, 7]); let best = null, bd = 1e9; for (const [cx, w] of cands){ const d = Math.hypot(cx - u.cx, riverZ(cx) - u.cz) + Math.hypot(x - cx, z - riverZ(cx)); if (d < bd){ bd = d; best = cx; } }
    u.path.push([best, riverZ(best) + s0 * 13, 1], [best, riverZ(best) - s0 * 13, 1]); } }
  else if (FLD.fort && inFort(u.cx, u.cz) !== inFort(x, z)){ const F = FLD.fort, sg = fortGap(u, x, z), a = (sg.a0 + sg.a1) / 2, i0 = inFort(u.cx, u.cz);
    const o = [F.x + Math.cos(a) * (F.R + 8), F.z + Math.sin(a) * (F.R + 8)], ii = [F.x + Math.cos(a) * (F.R - 8), F.z + Math.sin(a) * (F.R - 8)];
    if (i0) u.path.push([ii[0], ii[1], 1, sg.i], [o[0], o[1], 1]); else u.path.push([o[0], o[1], 1, sg.i], [ii[0], ii[1], 1]); }
  u.path.push([x, z, 0]); }
function bOrderMove(u, x, z, opts = {}){ if (!isUp(u) || u.state === 'rout') return; x = clamp(x, FLD.x0 - 20, FLD.x1 + 20); z = clamp(z, FLD.z0 - 20, FLD.z1 + 20); u.wallT = null; u.order = { type: 'move', x, z }; u.target = null; u.charging = opts.charge ? 1 : 0; bPlan(u, x, z); }
function bOrderAttack(u, e, charge){ if (!isUp(u) || u.state === 'rout') return; u.target = e; u.wallT = null; u.arc = null; u.order = { type: 'attack', charge: !!charge || !u.T.fire || u.kind === 'cav' }; u.charging = u.order.charge ? 1 : 0; bPlan(u, e.cx, e.cz); }
function bOrderStorm(u, sg){ const F = FLD.fort, a = (sg.a0 + sg.a1) / 2; u.target = null; u.wallT = null; u.order = { type: 'move' }; u.charging = 0; u.path = [[F.x + Math.cos(a) * (F.R + 4), F.z + Math.sin(a) * (F.R + 4), 1, sg.i], [F.x + Math.cos(a) * (F.R - 9), F.z + Math.sin(a) * (F.R - 9), 1], [F.x + Math.cos(a) * (F.R - 16), F.z + Math.sin(a) * (F.R - 16), 0]]; bSay(`${u.name} goes forward to ${sg.open ? 'pass through the breach' : sg.gate ? 'storm the gate' : 'storm the palisade with ladders'}.`); }
/* messages */
function bSay(msg, imp){ BATTLE.log.push({ msg, t: BATTLE.t, imp }); if (BATTLE.log.length > 6) BATTLE.log.shift(); bRenderLog(); }
/* killing, and falling back */
function bHit(u, n, from, tag){ if (n <= 0 || !isUp(u)) return 0; if (BATTLE.hard){ /* 1 to 2: an attack the works were not made ready for is driven home harder */ n *= u.side === 'E' ? 1.05 - .62 * (BATTLE.hard - 1) : 1 + .6 * (BATTLE.hard - 1); n = Math.floor(n + rnd()); if (n <= 0) return 0; } const live = u.men.filter(m => m.alive); let k = 0; n = Math.min(n, live.length);
  if (u.kind === 'lord'){ for (let j = 0; j < n; j++){ if (!BATTLE.lordWounded && rnd() < .12 / BATTLE.S){ BATTLE.lordWounded = true; bSay(BATTLE.exercise ? 'The umpires rule that the Count has been struck by a musket ball. The escort closes round him.' : 'A musket ball strikes the Count! He keeps his saddle, white-faced, while the escort closes round him.', true); BATTLE.units.forEach(v => { if (v.side === 'P' && v !== u) v.morale -= 15; }); } } }
  const pool = u.kind === 'lord' ? live.filter(m => m !== u.men[0]) : live.slice(); n = Math.min(n, pool.length);
  while (k < n){ const j = (rnd() * pool.length) | 0, m = pool[j]; pool.splice(j, 1); m.alive = false; if (m.who) tacFell(u, m.who); const q = u.crowd.p[m.ci]; q.down = 1; q.mv = 0; q.pose = 0; if (BATTLE.exercise){ q.down = 0; q.ex = 1; } if (m.hi >= 0){ BATTLE.C.herd.p[m.hi].down = 1; BATTLE.C.herd.p[m.hi].mv = 0; } k++; }
  const al = aliveN(u); u.morale = Math.max(-10, u.morale - ((k / Math.max(1, al + k)) * 70 * (u.kind === 'lord' ? .3 : 1) + k * .4 / BATTLE.S)); u.lastHit = BATTLE.t;
  if (from){ const ang = Math.atan2(from.cx - u.cx, from.cz - u.cz), d = Math.abs(Math.atan2(Math.sin(ang - u.f), Math.cos(ang - u.f))); if (d > 1.9 && u.form !== 'square') u.morale -= k * 1.5 / BATTLE.S; }
  if (tag) BATTLE.stat[u.side][tag] = (BATTLE.stat[u.side][tag] || 0) + k;
  if (from) from.kills += k; if (al === 0){ u.state = 'gone'; bSay(`${u.name} ${u.side === 'P' ? 'has been cut to pieces' : 'is destroyed'}.`, true); } return k; }
const inWood = (x, z) => (FLD.woods || []).some(([wx, wz, r]) => Math.hypot(x - wx, z - wz) < r);
const atFarm = (x, z) => !!FLD.obj && Math.hypot(x - FLD.obj.x, z - FLD.obj.z) < FLD.obj.r;
function wallCover(e){ if (!e.arc || !FLD.fort) return 1; const n = FLD.fort.segs.length, segs = []; for (let k = e.arc[2]; k <= e.arc[3]; k++) segs.push(FLD.fort.segs[((k % n) + n) % n]); return segs.some(sg => sg.open) ? .8 : .45; }
function bFire(u, e){ const T2 = u.T, TX = tacFire(u, e), d = Math.hypot(e.cx - u.cx, e.cz - u.cz), al = aliveN(u); let cas = 0;
  const cover = (FLD.cover || []).reduce((m, c) => m * (c.side === e.side && Math.hypot(e.cx - c.x, e.cz - c.z) < c.r ? c.mult : 1), 1) * (inWood(e.cx, e.cz) ? .55 : 1) * (atFarm(e.cx, e.cz) ? .5 : 1) * wallCover(e) * (e.esc && e.side === 'P' ? 1.4 : 1), fm = { line: 1, column: 1.25, square: 1.3, skirmish: .45, mob: 1.2 }[e.form] || 1;
  if (T2.gun){ const guns = Math.max(1, Math.ceil(u.guns.length * al / u.n0)); const canister = d < 130; const base = canister ? (u.side === 'E' ? 3.4 : 5.5) : (u.side === 'E' ? 1.0 : 2.2) * (BATTLE.hard ? (u.side === 'E' ? 1.4 : .45) : 1) /* the Great Assault: the enemy has the heavier guns */; cas = guns * base * (e.form === 'column' || e.form === 'square' || e.form === 'mob' ? 1.5 : e.form === 'skirmish' ? .35 : 1) * cover * (1 - d / (T2.rng * 1.4)) * R(.5, 1.4) * BATTLE.S / 2 * TX.k;
    u.guns.forEach((g, j) => { if (j < guns){ const gx = g.position.x + Math.sin(u.f) * 3, gz = g.position.z + Math.cos(u.f) * 3; SMOKE.puff(gx, FH(gx, gz) + 1.2, gz, 6, Math.sin(u.f) * 3, Math.cos(u.f) * 3); SMOKE.flash(gx, FH(gx, gz) + 1.2, gz); SMOKE.puff(e.cx + R(-4, 4), FH(e.cx, e.cz) + .5, e.cz + R(-4, 4), canister ? 0 : 3, 0, 0); } }); gunSound(1, bCamDist(u.cx, u.cz), true); }
  else { const sh = al * ({ line: 1, column: .25, square: .5, skirmish: .9, mob: .25 }[u.form] || 1) * (u.state === 'shaken' ? .5 : 1); const p = T2.acc * Math.max(.15, 1 - d / (T2.rng * 1.15)) * cover * fm * (BATTLE.lordNear(u) ? 1.15 : 1) * (u.side === 'P' ? .8 + G.army.drill / 250 : 1); cas = sh * p * R(.6, 1.4) * TX.k;
    let j = 0; for (const m of u.men){ if (!m.alive || j++ % (al > 60 ? 5 : 3)) continue; const q = u.crowd.p[m.ci]; q.pose = 1; q.aimT = BATTLE.t + 1.2; SMOKE.puff(q.x + Math.sin(u.f) * 1.3, q.y + 1.5, q.z + Math.cos(u.f) * 1.3, 1, Math.sin(u.f) * 1.5, Math.cos(u.f) * 1.5); if (j % 6 === 1) SMOKE.flash(q.x + Math.sin(u.f) * 1.3, q.y + 1.5, q.z + Math.cos(u.f) * 1.3); }
    gunSound(Math.min(10, al / 4), bCamDist(u.cx, u.cz)); }
  u.lastShot = BATTLE.t; const k = bHit(e, Math.floor(cas + rnd()), u, TX.tag); if (TX.shock && k) e.morale -= k / Math.max(1, aliveN(e) + k) * TX.shock; return k; }
function bCamDist(x, z){ return Math.hypot(camera.position.x - x, camera.position.z - z) * .6; }
BATTLE.lordNear = u => u.side === 'P' && !BATTLE.lordWounded && isUp(BATTLE.lord) && Math.hypot(BATTLE.lord.cx - u.cx, BATTLE.lord.cz - u.cz) < 45;
/* enemy counsel */
function bAI(){ const E = BATTLE.units.filter(u => u.side === 'E' && isUp(u) && u.state !== 'rout'), P = BATTLE.units.filter(u => u.side === 'P' && isUp(u) && u.state !== 'rout' && u.kind !== 'lord');
  const near = (u, list) => { let b = null, bd = 1e9; for (const v of list){ const d = Math.hypot(v.cx - u.cx, v.cz - u.cz); if (d < bd){ bd = d; b = v; } } return [b, bd]; };
  for (const u of E){ const [t2, d] = near(u, P); if (!t2) continue;
    if (u.kind === 'des' || u.kind === 'egun'){ if (Math.hypot(u.cx - u.home[0], u.cz - u.home[1]) > 6 && !u.order) bOrderMove(u, ...u.home); u.f = Math.atan2(t2.cx - u.cx, t2.cz - u.cz); if (d < 24 && u.kind === 'des') bOrderAttack(u, t2, true); }
    else if (u.kind === 'reb'){ if (u.morale < 38 && !u.fell){ u.fell = true; bOrderMove(u, BFLD.farm.x + 22, BFLD.farm.z + 22); bSay('The rebel marksmen fall back from the woods towards the farm.'); } else if (d < 140 && !u.fell){ u.f = Math.atan2(t2.cx - u.cx, t2.cz - u.cz); } }
    else if (u.kind === 'mob'){ const cross = FLD.river && P.some(v => Math.abs(v.cx - BFLD.fordX) < 40 && Math.abs(v.cz - riverZ(v.cx)) < 40); if ((d < 95 || cross || BATTLE.t > 240) && !u.charged){ u.charged = true; bSay('With a roar the peasant host comes on with pikes, scythes and axes!', true); }
      if (u.charged && (!u.target || !isUp(u.target) || u.target.state === 'rout')){ const tg = P.filter(v => v.form !== 'square').sort((a, b) => Math.hypot(a.cx - u.cx, a.cz - u.cz) - Math.hypot(b.cx - u.cx, b.cz - u.cz))[0] || t2; bOrderAttack(u, tg, true); } }
    else if (u.kind === 'ecav'){ if (u.morale < 42 || (u.mStart && BATTLE.t - u.mStart > 14)){ if (!u.regroup){ u.regroup = true; u.raidT = 0; u.mStart = 0; u.target = null; bOrderMove(u, ...u.home); bSay('The marauders break off and gallop back to regroup.'); } if (Math.hypot(u.cx - u.home[0], u.cz - u.home[1]) < 10){ u.morale = Math.min(u.mor0, u.morale + 6); if (u.morale > 50) u.regroup = false; } continue; }
      if (BATTLE.t > 50 && !u.regroup && (!u.target || !isUp(u.target))){ const soft = P.filter(v => ['art', 'jag'].includes(v.kind) || v.form === 'skirmish').map(v => [v, Math.min(...P.filter(w => w !== v).map(w => Math.hypot(w.cx - v.cx, w.cz - v.cz)).concat([999]))]).sort((a, b) => b[1] - a[1])[0];
        const tg = soft ? soft[0] : t2; bOrderAttack(u, tg, true); u.raidT = BATTLE.t; bSay(`Mounted marauders are coming round by the ${u.cx < BFLD.fordX + 50 ? 'ford' : 'bridge'} for ${tg.name}!`, true); } } } }
/* the main step */
function bStep(dt){ BATTLE.t += dt; if ((BATTLE.t * 2 | 0) !== ((BATTLE.t - dt) * 2 | 0)) (FLD.ai || bAI)();
  const U = BATTLE.units;
  for (const u of U){ if (!isUp(u)) continue; const T2 = u.T, al = aliveN(u);
    /* morale, the Count's presence, rallying */
    const lordNear = BATTLE.lordNear(u); const enemyNear = U.some(v => v.side !== u.side && isUp(v) && v.state !== 'rout' && Math.hypot(v.cx - u.cx, v.cz - u.cz) < 55);
    if (u.state === 'rout'){ u.morale += dt * (enemyNear ? .4 : 2) + (lordNear ? dt * 6 : 0); if (u.morale > 42){ u.state = 'ok'; u.order = null; u.path = []; bSay(`${u.name} rallies${lordNear ? ' to the Count’s standard' : ''} and re-forms.`, u.side === 'P'); } }
    else { if (lordNear && u.kind !== 'lord') u.morale = Math.min(Math.max(u.mor0, 80), u.morale + dt * 1.2); else if (!enemyNear) u.morale = Math.min(u.mor0, u.morale + dt * .5);
      if (u.morale < 15 + (u.side === 'E' && al < u.n0 * .35 ? 15 : 0) && u.kind !== 'lord'){ u.state = 'ok'; u.target = null; u.charging = 0; u.arc = null; u.esc = null; const ex = u.side === 'P' ? FLD.pExit : FLD.eExit; bOrderMove(u, ex[0] + R(-25, 25), ex[1]); u.state = 'rout'; bSay(`${u.name} ${u.side === 'P' ? 'breaks and runs!' : 'breaks and flees!'}`, true); U.forEach(v => { if (v.side === u.side && v !== u && Math.hypot(v.cx - u.cx, v.cz - u.cz) < 60) v.morale -= 6; }); }
      else u.state = u.morale < 30 ? 'shaken' : 'ok'; }
    /* where to go */
    if (u.kind === 'lord' && BATTLE.lordWounded && !u.retired){ u.retired = true; bOrderMove(u, ...FLD.retire); }
    if (u.target && (!isUp(u.target) || (u.target.state === 'rout' && !u.charging))){ u.target = null; if (u.order && u.order.type === 'attack') u.order = null; u.path = []; }
    let goal = null, mv = 0;
    if (u.target){ const e = u.target, d = Math.hypot(e.cx - u.cx, e.cz - u.cz); const want = u.order && u.order.charge ? 0 : bLos(u, e) ? T2.rng * .8 : 14;
      if (d <= want){ u.path = []; }
      else if (bNeedCross(u.cx, u.cz, e.cx, e.cz)){ if (!u.path.length || !u.path[0][2]) bPlan(u, e.cx, e.cz); goal = u.path[0]; }
      else { goal = [e.cx, e.cz]; u.path = []; } }
    else if (u.wallT){ const sg = u.wallT, a = (sg.a0 + sg.a1) / 2, F = FLD.fort, wx = F.x + Math.cos(a) * F.R, wz = F.z + Math.sin(a) * F.R, d = Math.hypot(wx - u.cx, wz - u.cz); if (sg.open){ u.wallT = null; } else if (d > T2.rng * .75){ goal = [F.x + Math.cos(a) * (F.R + T2.rng * .6), F.z + Math.sin(a) * (F.R + T2.rng * .6)]; } else { const want = Math.atan2(wx - u.cx, wz - u.cz); u.f += Math.atan2(Math.sin(want - u.f), Math.cos(want - u.f)) * Math.min(1, dt * 1.5); } }
    else if (u.path.length) goal = u.path[0];
    if (u.esc){ const sg = FLD.fort.segs[u.esc.seg]; goal = null; if (sg.open){ u.esc = null; } else { u.esc.t += dt * (u.kind === 'gren' ? 1.3 : 1) * (sg.gate ? 1.5 : 1); if ((u.esc.t | 0) !== ((u.esc.t - dt) | 0) && (u.esc.t | 0) % 5 === 0) SMOKE.puff(u.cx, FH(u.cx, u.cz) + 1, u.cz, 2, 0, 0); if (u.esc.t > 16){ sg.open = true; if (sg.mesh) sg.mesh.visible = false; u.esc = null; bSay(sg.gate ? `${u.name} hews down the gate with axes and pours through!` : `${u.name} carries the palisade with ladders! The wall is open.`, true); } } }
    if (goal && !u.esc){ const dx = goal[0] - u.cx, dz = goal[1] - u.cz, d = Math.hypot(dx, dz); const narrow = goal[2] && FLD.river && Math.abs(goal[0] - BFLD.bridgeX) < 1;
      let sp = T2.sp * (T2.horse ? 1 : FORMSP[narrow ? 'column' : u.form] || 1) * (u.state === 'rout' ? 1.8 : 1) * (u.charging && d < 50 ? 1.7 : 1) * (inWood(u.cx, u.cz) && T2.horse ? .5 : 1) * (u.state === 'shaken' ? .8 : 1);
      if (d < .8){ if (goal[3] !== undefined && FLD.fort && !segOpen(FLD.fort.segs[goal[3]], u.side)){ if (['inf', 'gren', 'jag', 'mob', 'des', 'reb'].includes(u.kind)){ if (!u.esc){ u.esc = { seg: goal[3], t: 0 }; bSay(`${u.name} ${FLD.fort.segs[goal[3]].gate ? 'reaches the gate and sets to work on it with axes' : 'plants its ladders against the palisade'}.`, u.side === 'P'); } } else { u.path = []; u.order = null; u.target = null; bSay(`${u.name} cannot get over the palisade; it needs a breach or an open gate.`); } goal = null; } else if (!u.target || goal[2]) u.path.shift(); if (!u.path.length && !u.target && u.order && u.order.type === 'move') u.order = null; }
      else { const st = Math.min(d, sp * dt); u.cx += dx / d * st; u.cz += dz / d * st; mv = 1; const want = Math.atan2(dx, dz); u.f += Math.atan2(Math.sin(want - u.f), Math.cos(want - u.f)) * Math.min(1, dt * (T2.horse ? 3 : 1.5)); } }
    else if (u.target){ const want = Math.atan2(u.target.cx - u.cx, u.target.cz - u.cz); u.f += Math.atan2(Math.sin(want - u.f), Math.cos(want - u.f)) * Math.min(1, dt * 1.5); }
    u.moving = mv; u.still = mv ? 0 : u.still + dt;
    /* firing */
    if (T2.fire && u.fireAtWill && u.state !== 'rout' && (!mv || T2.moveFire && !u.charging)){ u.reload -= dt * (u.side === 'P' ? .85 + G.army.drill / 300 : 1);
      if (u.reload <= 0 && T2.gun && u.wallT && u.still > 3){ const sg = u.wallT, F = FLD.fort, a = (sg.a0 + sg.a1) / 2, wx = F.x + Math.cos(a) * F.R, wz = F.z + Math.sin(a) * F.R; if (Math.hypot(wx - u.cx, wz - u.cz) < T2.rng){ u.reload = T2.rel * R(.85, 1.2); u.guns.forEach(g => { SMOKE.puff(g.position.x + Math.sin(u.f) * 3, g.position.y + 1.2, g.position.z + Math.cos(u.f) * 3, 6, Math.sin(u.f) * 3, Math.cos(u.f) * 3); SMOKE.flash(g.position.x + Math.sin(u.f) * 3, g.position.y + 1.2, g.position.z + Math.cos(u.f) * 3); }); SMOKE.puff(wx, FH(wx, wz) + 2, wz, 5, 0, 0); gunSound(1, bCamDist(u.cx, u.cz), true); sg.hp -= u.guns.length * R(.6, 1.3) * (aliveN(u) / u.n0 + .3); if (sg.hp <= 0 && !sg.open){ sg.open = true; if (sg.mesh) sg.mesh.visible = false; bSay(sg.gate ? 'The gate is smashed to splinters by roundshot!' : 'A breach! A section of the palisade comes down in a cloud of splinters and snow.', true); u.wallT = null; } } }
      else if (u.reload <= 0 && (!T2.gun || u.still > 3)){ let e = u.target && u.target.state !== 'rout' && Math.hypot(u.target.cx - u.cx, u.target.cz - u.cz) < T2.rng && bArc(u, u.target) && bLos(u, u.target) ? u.target : null;
        if (!e){ let bd = T2.rng; for (const v of U){ if (v.side === u.side || !isUp(v) || v.state === 'rout') continue; if (u.arc && FLD.fort){ if (inFort(v.cx, v.cz)) continue; const am = (u.arc[0] + u.arc[1]) / 2, va = Math.atan2(v.cz - FLD.fort.z, v.cx - FLD.fort.x); if (Math.cos(va - am) < .62) continue; } const d = Math.hypot(v.cx - u.cx, v.cz - u.cz) + (v.kind === 'lord' ? 55 : 0); if (d < bd && bArc(u, v) && bLos(u, v)){ bd = d; e = v; } } }
        if (e && ((u.formed || 0) > .6 || T2.gun || u.form === 'skirmish' || u.form === 'mob')){ bFire(u, e); u.reload = T2.rel * R(.85, 1.2); } } }
    /* melee */
    if (u.side === 'P') for (const v of U){ if (v.side !== 'E' || !isUp(v)) continue; const d = Math.hypot(v.cx - u.cx, v.cz - u.cz); if (d > 10) continue; if (FLD.fort && inFort(u.cx, u.cz) !== inFort(v.cx, v.cz) && !u.esc && !v.esc) continue;
      const mA = u.T.mel * (u.charging ? 1.5 : 1) * (u.T.horse && v.form === 'square' ? .12 : 1) * (u.T.horse && !v.T.horse ? 2 : 1) * (u.state === 'rout' ? .2 : 1) * (BATTLE.lordNear(u) ? 1.2 : 1) * tacMel(u, v);
      const mB = v.T.mel * (v.charging ? 1.5 : 1) * (v.T.horse && u.form === 'square' ? .12 : 1) * (v.T.horse && !u.T.horse && u.form !== 'square' ? 2 : 1) * (v.state === 'rout' ? .2 : 1) * (atFarm(v.cx, v.cz) ? 1.4 : 1) * tacMel(v, u);
      const a1 = aliveN(u), b1 = aliveN(v); const kB = a1 * mA * dt * .035 * R(.5, 1.5) * (u.form === 'square' && v.T.horse ? 3 : 1), kA = b1 * mB * dt * .035 * R(.5, 1.5);
      u.melee = v.melee = BATTLE.t; v.mStart = v.mStart || BATTLE.t; v.mAcc = (v.mAcc || 0) + kB; u.mAcc = (u.mAcc || 0) + kA; const hv = Math.floor(v.mAcc), hu = Math.floor(u.mAcc); v.mAcc -= hv; u.mAcc -= hu; bHit(v, hv, u, tacTag(u, v)); bHit(u, hu, v, tacTag(v, u)); if (u.charging) u.charging = Math.max(0, u.charging - dt * .2); if (v.charging) v.charging = Math.max(0, v.charging - dt * .2); }
  }
  tacStep(dt);
  /* victory and defeat */
  const P = U.filter(u => u.side === 'P' && u.kind !== 'lord'), E = U.filter(u => u.side === 'E');
  const pUp = P.filter(u => isUp(u) && u.state !== 'rout').length, eAl = E.reduce((a, u) => a + (isUp(u) && u.state !== 'rout' ? aliveN(u) : 0), 0), eN = E.reduce((a, u) => a + u.n0, 0);
  const farmHeld = !!FLD.obj && P.some(u => isUp(u) && u.state !== 'rout' && atFarm(u.cx, u.cz)) && !E.some(u => isUp(u) && u.state !== 'rout' && Math.hypot(u.cx - FLD.obj.x, u.cz - FLD.obj.z) < FLD.obj.r * 2);
  if (!BATTLE.over){ const res = FLD.check ? FLD.check({ P, E, pUp, eAl, eN, farmHeld, dt }) : null; if (res === true || (res === null && (eAl < eN * .2 || farmHeld || E.every(u => !isUp(u) || u.state === 'rout')))) bEnd(true); else if (res === false || pUp === 0) bEnd(false); }
}
/* drawing the men */
function bDraw(dt){ const U = BATTLE.units;
  for (const u of U){ const S = FORM.slots(u.form, u.men.length), T2 = u.T; let fm = 0, fa = 0;
    u.men.forEach((m, k) => { const q = u.crowd.p[m.ci]; if (!m.alive){ if (BATTLE.exercise && q.ex){ q.y = FH(q.x, q.z); q.mv = 0; q.pose = 0; q.ry += 0; } return; }
      let [wx, wz] = FORM.world(u.cx, u.cz, u.f, S[k] || [0, 0]); let arcA = null; if (u.arc){ const F = FLD.fort; arcA = u.arc[0] + (u.arc[1] - u.arc[0]) * (k + .5) / u.men.length; wx = F.x + Math.cos(arcA) * (F.R - 1.4); wz = F.z + Math.sin(arcA) * (F.R - 1.4); } if (u.state === 'rout'){ wx += Math.sin(k * 7.1) * 6; wz += Math.cos(k * 3.3) * 4; }
      const dx = wx - q.x, dz = wz - q.z, d = Math.hypot(dx, dz);
      const sp = (T2.horse ? 6.5 : 2.6) * (u.state === 'rout' ? 1.6 : 1) * (u.charging ? 1.4 : 1); if (d > 60){ q.x = wx; q.z = wz; } else if (d > .05){ const st = Math.min(d, sp * dt); q.x += dx / d * st; q.z += dz / d * st; }
      fa++; if (d < 1.6) fm++; q.y = FH(q.x, q.z) + (T2.horse ? 1.05 : 0) + (arcA !== null && d < 2.5 ? FLD.fort.step : 0); const mv = d > .2 || u.moving; q.mv = mv ? (T2.horse ? .4 : .8) : 0; if (mv) q.ph += dt * (T2.horse ? 4 : 6.4) * (u.state === 'rout' ? 1.5 : 1);
      q.ry = mv && d > .8 ? Math.atan2(dx, dz) : arcA !== null ? Math.atan2(Math.cos(arcA), Math.sin(arcA)) : u.f + ((S[k] && S[k][2]) || 0); if (!(q.aimT > BATTLE.t)) q.pose = 0; q.vis = true;
      if (m.hi >= 0){ const h = BATTLE.C.herd.p[m.hi]; h.x = q.x; h.z = q.z; h.y = q.y - 1.05; h.ry = q.ry; h.mv = mv ? 1 : 0; h.ph += dt * (mv ? 9 : 0); h.vis = true; } });
    u.formed = fa ? fm / fa : 0;
    if (u.kind === 'lord' && isUp(u)){ const q = u.crowd.p[u.men[0].ci]; q.vis = false; BATTLE.lordG.visible = true; BATTLE.lordG.position.set(q.x, q.y - 1.05, q.z); BATTLE.lordG.rotation.y = q.ry; const h = BATTLE.C.herd.p[u.men[0].hi]; h.vis = false; }
    if (T2.gun) u.guns.forEach((g, gi) => { g.visible = isUp(u); const lat = (gi - (u.guns.length - 1) / 2) * 7; const [gx, gz] = FORM.world(u.cx, u.cz, u.f, [lat, -2]); g.position.set(gx, FH(gx, gz), gz); g.rotation.y = u.f; });
    if (u.banner){ const show = isUp(u); u.banner.visible = show; if (show){ u.banner.position.set(u.cx, FH(u.cx, u.cz) + (T2.horse ? 7 : 5.5), u.cz); const sc = clamp(BATTLE.cam.dist / 9, 6, 22); u.banner.scale.set(sc, sc * .25, 1); u.banner.material.opacity = u.state === 'rout' ? .45 : .95; } } }
  for (const k of ['pf', 'ef', 'rid']) BATTLE.C[k].update(); BATTLE.C.herd.update();
  if (BATTLE.sel && isUp(BATTLE.sel)){ BATTLE.ring.visible = true; BATTLE.ring.position.set(BATTLE.sel.cx, FH(BATTLE.sel.cx, BATTLE.sel.cz) + .3, BATTLE.sel.cz); const s = BATTLE.sel.kind === 'lord' ? .7 : BATTLE.sel.form === 'skirmish' ? 3.2 : BATTLE.sel.form === 'line' ? 2.2 : 1.3; BATTLE.ring.scale.set(s, s, 1); } else BATTLE.ring.visible = false;
  if (BATTLE.dest.visible){ BATTLE.dest.material.opacity -= dt * .6; if (BATTLE.dest.material.opacity <= 0) BATTLE.dest.visible = false; } }
function bBanner(u){ const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = u.side === 'P' ? 'rgba(30,58,40,.88)' : 'rgba(110,30,26,.88)'; g.fillRect(0, 0, 256, 64); g.strokeStyle = u.side === 'P' ? '#e8d08a' : '#f0c0a0'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 60); g.fillStyle = '#f6ecd4'; g.font = '600 26px Georgia'; g.textAlign = 'center'; g.fillText(u.name.replace('The Count and his escort', 'The Count').replace(' at the Farm', ''), 128, 41);
  const tx = new THREE.CanvasTexture(c); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); sp.renderOrder = 10; sp.userData.dynamic = true; scene.add(sp); u.banner = sp; }
/* the camera above the field */
function bCam(dt){ const c = BATTLE.cam; const k = (code => keys[code]); const pan = c.dist * .9 * dt;
  const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw);
  if (k('KeyW') || k('ArrowUp')){ c.x += fx * pan; c.z += fz * pan; c.follow = false; } if (k('KeyS') || k('ArrowDown')){ c.x -= fx * pan; c.z -= fz * pan; c.follow = false; }
  if (k('KeyD') || k('ArrowRight')){ c.x += rx * pan; c.z += rz * pan; c.follow = false; } if (k('KeyA') || k('ArrowLeft')){ c.x -= rx * pan; c.z -= rz * pan; c.follow = false; }
  if (k('KeyQ')) c.yaw += dt * 1.2; if (k('KeyE')) c.yaw -= dt * 1.2; 
  if (c.follow && isUp(BATTLE.lord)){ c.x += (BATTLE.lord.cx - c.x) * Math.min(1, dt * 3); c.z += (BATTLE.lord.cz - c.z) * Math.min(1, dt * 3); }
  c.x = clamp(c.x, FLD.x0 - 40, FLD.x1 + 40); c.z = clamp(c.z, FLD.z0 - 40, FLD.z1 + 40);
  const y0 = FH(c.x, c.z); camera.position.set(c.x + Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist, y0 + Math.sin(c.pitch) * c.dist, c.z + Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist); camera.lookAt(c.x, y0, c.z);
  const sd = skyUniforms.sunDir.value; sun.target.position.set(c.x, 0, c.z); sun.position.set(c.x + sd.x * 120, sd.y * 120, c.z + sd.z * 120); }
function battleUpdate(dt){ bCam(dt); if (!BATTLE.paused && !BATTLE.over){ const n = BATTLE.speed; for (let i = 0; i < n; i++) bStep(dt); } bDraw(dt * (BATTLE.paused ? 0 : BATTLE.speed)); if ((frame % 15) === 0) bRenderUnits(); }
/* the interface */
{ const st = document.createElement('style'); st.textContent = `
#bui{position:fixed;inset:0;pointer-events:none;font-family:Georgia,serif;color:#f4ead2;z-index:30}#bui.hidden{display:none}
#bui .bp{pointer-events:auto;background:rgba(22,20,18,.84);border:1px solid rgba(200,170,110,.55);border-radius:3px}
#btop{position:absolute;top:10px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;padding:6px 10px;font-size:14px;white-space:nowrap}
#bui button{font-family:Georgia,serif;background:#2c2620;color:#f4ead2;border:1px solid rgba(200,170,110,.6);padding:5px 9px;font-size:13px;cursor:pointer;border-radius:2px}#bui button:hover{background:#4a3e2c}#bui button.on{background:#6a5228}#bui button:disabled{opacity:.4;cursor:default}
#bunits{position:absolute;top:56px;left:10px;width:236px;max-height:calc(100% - 200px);overflow:auto;padding:6px}
.bcard{padding:5px 6px;margin:3px 0;border:1px solid transparent;cursor:pointer;font-size:12.5px;border-radius:2px}.bcard.sel{border-color:#e8d08a;background:rgba(232,208,138,.12)}.bcard.E{cursor:default;opacity:.85}
.bcard .bar{height:4px;background:#3a332a;margin-top:3px}.bcard .bar i{display:block;height:100%}.bcard small{color:#c8b890}
#borders{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);padding:8px;display:flex;flex-wrap:wrap;gap:5px;justify-content:center;max-width:94vw}
#blog{position:absolute;top:56px;right:10px;width:300px;padding:6px 10px;font-size:13px;line-height:1.35}#blog p{margin:4px 0}#blog p.imp{color:#ffd9a0}
#bhelp{position:absolute;bottom:64px;left:50%;transform:translateX(-50%);font-size:12px;color:#d8ccb0;text-shadow:0 1px 2px #000;white-space:nowrap;pointer-events:none}
#bbrief{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:min(620px,92vw);padding:18px 22px;font-size:14.5px;line-height:1.5}#bbrief h2{margin:0 0 8px;font-weight:normal;letter-spacing:.06em}#bbrief.hidden{display:none}
@media (max-width:700px){#bunits{width:150px;font-size:11px}#blog{width:180px;font-size:11px}#bhelp{display:none}}`; document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'bui'; d.className = 'hidden'; d.innerHTML = `<div id="btop" class="bp"><b id="btitle">The Ugra</b><span id="btime">0:00</span><button id="bpause">Pause</button><button id="bsp1" class="on">×1</button><button id="bsp2">×2</button><button id="bsp3">×4</button><button id="bfollow">Follow the Count</button><button id="bretreat">Sound the retreat</button></div>
<div id="bunits" class="bp"></div><div id="blog" class="bp"></div><div id="bhelp">Click a unit, then click the ground to move or an enemy to attack · WASD pan · Q/E turn · wheel zoom · Space pause</div><div id="borders" class="bp"></div><div id="bbrief" class="bp"></div>`; document.body.appendChild(d); }
const bEl = id => document.getElementById(id);
function bRenderLog(){ bEl('blog').innerHTML = BATTLE.log.slice().reverse().map(l => `<p class="${l.imp ? 'imp' : ''}">${l.msg}</p>`).join(''); }
function bRenderUnits(){ const tm = BATTLE.t | 0; bEl('btime').textContent = `${(tm / 60) | 0}:${String(tm % 60).padStart(2, '0')}`; bEl('bpause').textContent = BATTLE.paused ? 'Resume' : 'Pause';
  const card = u => { const al = aliveN(u), m = clamp(u.morale, 0, 100), st = !isUp(u) ? 'gone' : u.state === 'rout' ? 'routing' : u.state === 'shaken' ? 'shaken' : u.moving ? (u.charging ? 'charging' : 'moving') : u.melee > BATTLE.t - 1 ? 'in melee' : 'steady';
    return `<div class="bcard ${u.side}${BATTLE.sel === u ? ' sel' : ''}" data-u="${u.id}"><b>${u.name}</b> <small>${u.kind === 'lord' ? (BATTLE.lordWounded ? 'wounded' : '') : al + ' men'}${u.side === 'P' && u.kind !== 'lord' && u.kind !== 'cav' && u.kind !== 'art' ? ' · ' + u.form : ''} · ${st}</small>${u.side === 'P' || isUp(u) ? `<div class="bar"><i style="width:${m}%;background:${m > 50 ? '#8aa860' : m > 28 ? '#c8a040' : '#b04030'}"></i></div>` : ''}</div>`; };
  const P = BATTLE.units.filter(u => u.side === 'P'), E = BATTLE.units.filter(u => u.side === 'E' && (u.seen || BATTLE.exercise || true));
  bEl('bunits').innerHTML = '<small>YOUR BATTALION</small>' + P.map(card).join('') + `<small>${FLD && FLD.id !== 'ugra' ? 'THE ENEMY' : 'THE REBELS'}</small>` + E.map(card).join('');
  bEl('bunits').querySelectorAll('.bcard.P').forEach(el => el.onclick = e => { e.stopPropagation(); const u = BATTLE.units[+el.dataset.u]; if (isUp(u)){ BATTLE.sel = u; BATTLE.cam.x = u.cx; BATTLE.cam.z = u.cz; BATTLE.cam.follow = false; bRenderOrders(); bRenderUnits(); } }); }
function bRenderOrders(){ const u = BATTLE.sel, box = bEl('borders'); if (!u || !isUp(u)){ box.innerHTML = '<span style="padding:5px;font-size:13px">Select one of your units, from the list or on the field.</span>'; return; }
  const B2 = (lab, fn, on, dis) => `<button data-k="${lab}" class="${on ? 'on' : ''}" ${dis ? 'disabled' : ''}>${lab}</button>`; const A = [];
  const foot = ['inf', 'gren', 'jag'].includes(u.kind);
  if (foot){ A.push(['Line', () => bForm(u, 'line'), u.form === 'line'], ['Column', () => bForm(u, 'column'), u.form === 'column'], ['Square', () => bForm(u, 'square'), u.form === 'square'], ['Skirmish order', () => bForm(u, 'skirmish'), u.form === 'skirmish']); }
  if (u.kind !== 'lord') A.push(['Halt', () => { u.order = null; u.path = []; u.target = null; u.charging = 0; }], [u.fireAtWill ? 'Hold fire' : 'Fire at will', () => { u.fireAtWill = !u.fireAtWill; }, false, !u.T.fire]);
  if (u.kind !== 'art' && u.kind !== 'lord') A.push(['Charge!', () => { const e = BATTLE.units.filter(v => v.side === 'E' && isUp(v)).sort((a, b) => Math.hypot(a.cx - u.cx, a.cz - u.cz) - Math.hypot(b.cx - u.cx, b.cz - u.cz))[0]; if (e && Math.hypot(e.cx - u.cx, e.cz - u.cz) < 160){ if (foot) bForm(u, 'column'); bOrderAttack(u, e, true); bSay(`${u.name}: “Bayonets! Ura!”`); } else bSay(`${u.name}: there is no enemy near enough to charge.`); }]);
  if (FLD.fort && u.kind === 'art') A.push(['Batter a breach (then click the wall)', () => { BATTLE.mode = BATTLE.mode === 'breach' ? null : 'breach'; }, BATTLE.mode === 'breach']);
  if (FLD.fort && foot) A.push(['Storm the wall (then click a section)', () => { BATTLE.mode = BATTLE.mode === 'storm' ? null : 'storm'; }, BATTLE.mode === 'storm']);
  if (u.kind !== 'lord') A.push(['Rally', () => { const l = BATTLE.lord; if (BATTLE.lordWounded || !isUp(l) || Math.hypot(l.cx - u.cx, l.cz - u.cz) > 40){ bSay('The Count must be within forty paces to rally them in person.'); return; } if (BATTLE.t - u.rallyT < 25){ bSay('They have heard you once already; give them a moment.'); return; } u.rallyT = BATTLE.t; u.morale = Math.max(u.morale, 0) + 28; if (u.state === 'rout' && u.morale > 42){ u.state = 'ok'; u.order = null; u.path = []; } bSay(`The Count rides along the front of ${u.name}, sabre raised. “Lads! For the Emperor and for Severskoye!” The men cheer.`, true); }]);
  if (u.kind === 'lord') A.push(['Ride to the most hard-pressed unit', () => { const w = BATTLE.units.filter(v => v.side === 'P' && v !== u && isUp(v)).sort((a, b) => a.morale - b.morale)[0]; if (w){ bOrderMove(u, w.cx - Math.sin(w.f) * 12, w.cz - Math.cos(w.f) * 12); bSay(`The Count gallops across to ${w.name}.`); } }], ['Address the battalion', () => { if (BATTLE.t - (BATTLE.addressT || -99) < 60){ bSay('You have already spoken; now they must fight.'); return; } BATTLE.addressT = BATTLE.t; BATTLE.units.forEach(v => { if (v.side === 'P' && Math.hypot(v.cx - u.cx, v.cz - u.cz) < 90) v.morale += 12; }); bSay('The Count stands in his stirrups and speaks to the battalion. The cheer carries across the valley to the rebels on their hill.', true); }]);
  box.innerHTML = `<span style="padding:5px 8px;font-size:13px"><b>${u.name}</b></span>` + A.map(a => B2(a[0], a[1], a[2], a[3])).join(''); box.querySelectorAll('button').forEach((b, i) => b.onclick = e => { e.stopPropagation(); A[i][1](); bRenderOrders(); bRenderUnits(); }); }
function bForm(u, f){ if (u.form === f) return; u.form = f; u.reload = Math.max(u.reload, 2.5); bSay(`${u.name} forms ${f === 'line' ? 'line' : f === 'column' ? 'column' : f === 'square' ? 'square' : 'skirmish order'}.`); }
/* clicking on the field */
const bRay = new THREE.Raycaster(), bV2 = new THREE.Vector2();
function bPick(cx, cy){ const r = renderer.domElement.getBoundingClientRect(); bV2.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); bRay.setFromCamera(bV2, camera);
  let best = null, bd = 34; const v = new THREE.Vector3(); for (const u of BATTLE.units){ if (!isUp(u)) continue; v.set(u.cx, FH(u.cx, u.cz) + 1.5, u.cz).project(camera); const sx = (v.x + 1) / 2 * r.width + r.left, sy = (1 - v.y) / 2 * r.height + r.top; const d = Math.hypot(sx - cx, sy - cy); if (d < bd && v.z < 1){ bd = d; best = u; } }
  const hit = bRay.intersectObjects([FLD.mesh, WORLD.mesh].filter(Boolean))[0]; return { unit: best, pt: hit ? hit.point : null }; }
function segAtPoint(x, z){ const F = FLD.fort; const a = Math.atan2(z - F.z, x - F.x); return F.segs.find(g => { let b = a; while (b < g.a0) b += PI * 2; while (b >= g.a0 + PI * 2) b -= PI * 2; return b >= g.a0 && b < g.a1; }) || F.segs[0]; }
function bClick(cx, cy, right){ if (!BATTLE.on || BATTLE.over) return; const { unit, pt } = bPick(cx, cy); const s = BATTLE.sel;
  if (BATTLE.mode && FLD.fort && s && isUp(s)){ const mode = BATTLE.mode; BATTLE.mode = null; bRenderOrders(); if (!pt) return; const sg = segAtPoint(pt.x, pt.z); if (mode === 'breach'){ if (sg.open){ bSay('That section is already open.'); return; } s.wallT = sg; s.target = null; s.path = []; s.order = { type: 'wall' }; bSay(`${s.name} lays its guns on the ${sg.gate ? 'gate' : 'palisade'} to make a breach.`); } else bOrderStorm(s, sg); return; }
  if (unit && unit.side === 'P' && (!right || !s)){ BATTLE.mode = null; BATTLE.sel = unit; bRenderOrders(); bRenderUnits(); return; }
  if (!s || !isUp(s)) return;
  if (unit && unit.side === 'E'){ if (s.kind === 'lord'){ bSay('The Count does not charge in person; his business is to command.'); return; } bOrderAttack(s, unit, s.kind === 'cav'); bSay(`${s.name} ${s.kind === 'cav' ? 'charges' : s.T.gun ? 'lays its guns on' : 'advances against'} ${unit.name}.`); return; }
  if (unit && unit.side === 'P' && s.kind === 'lord'){ bOrderMove(s, unit.cx - Math.sin(unit.f) * 12, unit.cz - Math.cos(unit.f) * 12); return; }
  if (pt && FLD.fort && s.side === 'P' && Math.abs(Math.hypot(pt.x - FLD.fort.x, pt.z - FLD.fort.z) - FLD.fort.R) < 7){ const F = FLD.fort; let a = Math.atan2(pt.z - F.z, pt.x - F.x); const sg = F.segs.find(g => { let b = a; while (b < g.a0) b += PI * 2; while (b >= g.a0 + PI * 2) b -= PI * 2; return b >= g.a0 && b < g.a1; }) || F.segs[0];
    if (!sg.open){ if (s.T.gun){ s.wallT = sg; s.target = null; s.path = []; s.order = { type: 'wall' }; bSay(`${s.name} lays its guns on the ${sg.gate ? 'gate' : 'palisade'} to make a breach.`); return; }
      if (['inf', 'gren', 'jag'].includes(s.kind)){ bOrderStorm(s, sg); return; } } }
  if (pt){ bOrderMove(s, pt.x, pt.z); BATTLE.dest.position.set(pt.x, pt.y + .3, pt.z); BATTLE.dest.visible = true; BATTLE.dest.material.opacity = .9; if (s.path.length > 1 && FLD.river) bSay(`${s.name} will cross by the ${Math.abs(s.path[0][0] - BFLD.bridgeX) < 2 ? 'bridge' : 'ford'}.`); } }
{ let down = null; const cv = renderer.domElement;
  cv.addEventListener('mousedown', e => { if (!BATTLE.on) return; down = { x: e.clientX, y: e.clientY, b: e.button, cx: BATTLE.cam.x, cz: BATTLE.cam.z, moved: false }; });
  addEventListener('mousemove', e => { if (!BATTLE.on || !down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 6) down.moved = true; if (down.moved && down.b === 1 || down.moved && down.b === 0 && e.shiftKey){ const c = BATTLE.cam, k = c.dist / 500; c.x = down.cx - (Math.cos(c.yaw) * dx + Math.sin(c.yaw) * dy) * k; c.z = down.cz - (-Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dy) * k; c.follow = false; } else if (down.moved && down.b === 2){ BATTLE.cam.yaw -= e.movementX * .006; } });
  addEventListener('mouseup', e => { if (!BATTLE.on || !down) return; if (!down.moved && e.target === cv) bClick(e.clientX, e.clientY, down.b === 2); down = null; });
  cv.addEventListener('contextmenu', e => { if (BATTLE.on) e.preventDefault(); });
  cv.addEventListener('wheel', e => { if (!BATTLE.on) return; BATTLE.cam.dist = clamp(BATTLE.cam.dist * (1 + Math.sign(e.deltaY) * .1), 28, 300); e.preventDefault(); }, { passive: false });
  let tch = null, pinch = null; cv.addEventListener('touchstart', e => { if (!BATTLE.on) return; if (e.touches.length === 2){ pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), dist: BATTLE.cam.dist }; tch = null; } else { const t0 = e.touches[0]; tch = { x: t0.clientX, y: t0.clientY, cx: BATTLE.cam.x, cz: BATTLE.cam.z, moved: false }; } e.preventDefault(); }, { passive: false });
  cv.addEventListener('touchmove', e => { if (!BATTLE.on) return; if (pinch && e.touches.length === 2){ const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); BATTLE.cam.dist = clamp(pinch.dist * pinch.d / d, 28, 300); } else if (tch){ const t0 = e.touches[0], dx = t0.clientX - tch.x, dy = t0.clientY - tch.y; if (Math.hypot(dx, dy) > 10) tch.moved = true; if (tch.moved){ const c = BATTLE.cam, k = c.dist / 350; c.x = tch.cx - (Math.cos(c.yaw) * dx + Math.sin(c.yaw) * dy) * k; c.z = tch.cz - (-Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dy) * k; c.follow = false; } } e.preventDefault(); }, { passive: false });
  cv.addEventListener('touchend', e => { if (!BATTLE.on) return; if (tch && !tch.moved) bClick(tch.x, tch.y, false); if (e.touches.length === 0){ tch = null; pinch = null; } }); }
function battleKey(e){ if (e.code === 'Space'){ if (!BATTLE.over && bEl('bbrief').classList.contains('hidden')) BATTLE.paused = !BATTLE.paused; e.preventDefault(); bRenderUnits(); }
  if (e.code === 'KeyF') BATTLE.cam.follow = !BATTLE.cam.follow; if (e.code === 'Escape'){ BATTLE.sel = null; bRenderOrders(); bRenderUnits(); }
  const dg = e.code.match(/^Digit([1-9])$/); if (dg){ const u = BATTLE.units.filter(v => v.side === 'P')[+dg[1] - 1]; if (u && isUp(u)){ BATTLE.sel = u; bRenderOrders(); bRenderUnits(); } } }
{ const sp = n => () => { BATTLE.speed = n; ['bsp1', 'bsp2', 'bsp3'].forEach((id, i) => bEl(id).classList.toggle('on', [1, 2, 4][i] === n)); };
  bEl('bsp1').onclick = sp(1); bEl('bsp2').onclick = sp(2); bEl('bsp3').onclick = sp(4); bEl('bpause').onclick = () => { if (!BATTLE.over && bEl('bbrief').classList.contains('hidden')) BATTLE.paused = !BATTLE.paused; bRenderUnits(); };
  bEl('bfollow').onclick = () => { BATTLE.cam.follow = !BATTLE.cam.follow; bEl('bfollow').classList.toggle('on', BATTLE.cam.follow); };
  bEl('bretreat').onclick = () => { if (BATTLE.over) return; if (bEl('bretreat').dataset.c !== '1'){ bEl('bretreat').dataset.c = '1'; bEl('bretreat').textContent = 'Click again to retreat'; setTimeout(() => { bEl('bretreat').dataset.c = ''; bEl('bretreat').textContent = 'Sound the retreat'; }, 3000); return; } bEnd(false, true); }; }
/* beginning and ending */
BATTLE.start = function(opts = {}){ if (BATTLE.on || CINE.on) return; if (noteOpen) closeNote(true); if (ARMY.lead) endLeadDrill(); if (document.exitPointerLock) document.exitPointerLock();
  FLD = BFIELDS[opts.field || 'ugra']; const ex = !!opts.exercise && (FLD.id === 'ugra' || !!FLD.school); if (FLD.prepare) FLD.prepare(); bSetup(ex); BATTLE.units.forEach(bBanner);
  BATTLE.saved = { px, pz, yaw, pitch, feetY, fogN: scene.fog.near, fogF: scene.fog.far, fov: camera.fov };
  px = FLD.centre[0]; pz = FLD.centre[1]; feetY = FH(px, pz); BATTLE.on = true; BATTLE.paused = true; BATTLE.speed = 1; ['bsp1', 'bsp2', 'bsp3'].forEach((id, i) => bEl(id).classList.toggle('on', i === 0));
  BATTLE.sunSh = sun.castShadow; sun.castShadow = false; scene.fog.near = 160; scene.fog.far = 640; camera.fov = 55; camera.updateProjectionMatrix();
  for (const k of ['pf', 'ef', 'rid']) BATTLE.C[k].setVisible(true); for (const m of [BATTLE.C.herd.body, BATTLE.C.herd.neck, BATTLE.C.herd.headm, BATTLE.C.herd.legs]) m.visible = true; ARMY.crowd.setVisible(false);
  hud.classList.add('hidden'); bEl('bui').classList.remove('hidden'); bEl('btitle').textContent = FLD.title ? FLD.title : ex ? 'Manoeuvres on the Ugra' : 'The Action on the Ugra';
  const a = G.army; bEl('bbrief').classList.remove('hidden');
  if (FLD.brief){ bEl('bbrief').innerHTML = FLD.brief() + '<p style="text-align:center;margin-top:12px"><button id="bgo">Take the field</button></p>'; } else bEl('bbrief').innerHTML = `<h2>${ex ? 'Manoeuvres on the Ugra' : 'The Action on the Ugra'}</h2>${ex ? '<p>A field day with blank cartridge. Two companies of the battalion and a crowd of willing villagers play the rebels, under the old Colonel; umpires with white armbands rule who is hit, and the “dead” sit down in the snow. Fight it as if it were real: the battalion will learn from every evolution.</p>' : `<p>The battalion has marched out at dawn: ${a.men} men in four companies, the Jägers, a sotnia of Cossacks and two guns, with the Count at their head. Across the frozen Ugra, some ${a.threat} rebels hold the burned farm on its hill: deserters behind barricades, a captured gun, marksmen in the birch wood above the bridge, a great crowd of runaway peasants with pikes and scythes by the ford, and a band of mounted marauders somewhere to the west.</p>`}
<p>The river can be crossed only at the <b>bridge</b> (narrow, and covered by the marksmen in the wood) or at the <b>ford</b> downstream (wide, but the peasant host waits there). Guns cannot use the ford. Lines fire hardest; columns move fastest and charge best; <b>squares</b> stop cavalry dead but are slaughtered by guns; skirmishers are hard to hit. Keep the Count near any unit that wavers: his presence steadies them, and he can rally men who run. Take the farm, or break the rebels, to win.</p>
<p style="text-align:center;margin-top:12px"><button id="bgo">Take the field</button></p>`; bEl('bgo').onclick = () => { bEl('bbrief').classList.add('hidden'); BATTLE.paused = false; bSay(FLD.opening ? FLD.opening : ex ? 'The umpires raise their flags. The field day begins.' : 'The drums beat the advance. The battalion moves down into the valley of the Ugra.', true); };
  BATTLE.sel = BATTLE.lord; bRenderOrders(); bRenderUnits(); bRenderLog(); };
function bEnd(won, retreat){ if (BATTLE.over) return; BATTLE.over = true; BATTLE.paused = true; const a = G.army, ex = BATTLE.exercise;
  const P = BATTLE.units.filter(u => u.side === 'P' && u.kind !== 'lord'), E = BATTLE.units.filter(u => u.side === 'E');
  const pDead = P.reduce((s, u) => s + u.men.filter(m => !m.alive).length, 0), pN = P.reduce((s, u) => s + u.n0, 0), eDead = E.reduce((s, u) => s + u.men.filter(m => !m.alive).length, 0);
  const scale = a.men / Math.max(1, pN), lost = Math.round(pDead * scale * BATTLE.killF), wounded = Math.round(pDead * scale) - lost; let txt, ttl;
  if (FLD.school){ const o = FLD.done(won); ttl = o.title; txt = o.txt; } else if (FLD.end){ a.men -= lost; a.battles++; a.lastBattle = G.day; if (won) a.won++; else a.lost++; const o = FLD.end({ won, retreat, lost, wounded, eDead, pDead }); txt = o.txt; ttl = o.title; }
  else
  if (ex){ a.drill = clamp(a.drill + (won ? 10 : 6), 0, 100); a.morale = clamp(a.morale + (won ? 4 : 0), 0, 100); txt = `The umpires blow their whistles. ${won ? 'The judges award the day to the battalion, and the Colonel, who commanded the “rebels”, shakes your hand and says he has not been beaten so neatly since Ochakov.' : 'The judges rule that the “rebels” have held the field. The Colonel is insufferable at dinner.'} The “dead” get up out of the snow and go to their dinners. The battalion has learned a great deal.`; }
  else if (won){ const loot = Math.round(R(60, 110)); G.treasury += loot; a.threat = 0; a.won++; a.battles++; a.lastBattle = G.day; a.men -= lost; a.morale = clamp(a.morale + 12, 0, 100); a.drill = clamp(a.drill + 5, 0, 100); allMood(5); if (G.qtr) G.qtr.mood = clamp(G.qtr.mood + 6, 0, 100); if (G.royal) G.royal.favour = (G.royal.favour || 0) + 1;
    txt = `Victory. The rebels are broken: ${eDead} of them killed or taken, the rest scattered into the forest towards Medyn, and the captured gun and the farm are in the battalion’s hands. The battalion has lost ${lost} killed; ${wounded} wounded are carried back to the hospital tents, and most of them will return to the ranks. ${loot} roubles in plundered silver and money are recovered from the rebels’ carts, to be returned to the neighbours who can prove a claim and kept where none can. The village rings the bells when the battalion marches home, and the New Quarter comes out into the street to cheer the Count.${BATTLE.lordWounded ? ' The Count rides home with his arm in a sling, which the village finds even more admirable.' : ''}`; logE('The battalion defeats the rebels on the Ugra. The bells of the Intercession are rung for an hour.'); }
  else { a.lost++; a.battles++; a.lastBattle = G.day; a.men -= lost; a.morale = clamp(a.morale - 15, 0, 100); allMood(-3); a.threat = Math.min(200, (a.threat || 100) + 10);
    txt = `${retreat ? 'The trumpets sound the retreat, and the battalion falls back in good order across the valley.' : 'The battalion is beaten and streams back across the snow.'} ${lost} men killed and ${wounded} wounded. The rebels hold the farm and will be bolder now; the pickets on the village roads will have to be doubled. The battalion needs drill, and the Count must find a better plan.`; logE('The battalion is driven off by the rebels on the Ugra.'); }
  save(); bEl('bbrief').classList.remove('hidden'); bEl('bbrief').innerHTML = `<h2>${ttl || (ex ? 'The Field Day Ends' : won ? 'Victory on the Ugra' : 'Repulse on the Ugra')}</h2><p>${txt}</p><p style="text-align:center;margin-top:12px"><button id="bhome">Return to the estate</button></p>`; bEl('bhome').onclick = battleLeave; }
function battleLeave(){ const s = BATTLE.saved; BATTLE.on = false; BATTLE.over = false; bEl('bui').classList.add('hidden'); hud.classList.remove('hidden');
  for (const k of ['pf', 'ef', 'rid']) BATTLE.C[k].setVisible(false); for (const m of [BATTLE.C.herd.body, BATTLE.C.herd.neck, BATTLE.C.herd.headm, BATTLE.C.herd.legs]) m.visible = false; BATTLE.lordG.visible = false; BATTLE.ring.visible = false; BATTLE.dest.visible = false;
  for (const u of BATTLE.units){ u.guns.forEach(g => scene.remove(g)); if (u.banner){ scene.remove(u.banner); u.banner.material.map.dispose(); } }
  if (FLD.reset) FLD.reset(); const lv = FLD.leave || [-138, 22, yawTo(0, 1)]; px = lv[0]; pz = lv[1]; yaw = lv[2]; pitch = 0; feetY = floorH(px, pz); camY = feetY + 1.62; scene.fog.near = s.fogN; scene.fog.far = s.fogF; sun.castShadow = BATTLE.sunSh !== false; camera.fov = s.fov; camera.updateProjectionMatrix(); if (typeof guardsTeleport === 'function') guardsTeleport(); lockPointer(); }
