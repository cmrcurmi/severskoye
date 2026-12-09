/* ------------------------------------------------------------------ fieldarms: the Count's own arms on the battlefield, the press of men and horses, roundshot and craters
   In his own body (B in battle) the Count fights with the same hands as at home: F draws, V or a click cuts, Q or the right button guards, C changes blade,
   Z holds the gun, X fires, O takes another gun from the orderly, E takes arms from the fallen. Blade and gun are seen in the hand.
   Men and horses are solid: ridden into hard enough they go down, and a man on foot who runs into a horse goes down himself.
   Roundshot is seen in flight; it ploughs a crater where it lands, bounds on, and knocks down whoever is near. */
const FA = { down: 0, roll: 1, v: 0, lx: null, lz: null, rmb: false, balls: [], craters: [], clods: null, ci: 0, said: {}, took: 0 };
const faOn = () => BATTLE.on && BATTLE.body && isUp(BATTLE.lord);
function faHudBits(){ const hp = Math.round(G.body.hp), bits = [`<span style="color:${hp < 35 ? '#e88' : '#cfe0b0'}">health ${hp}</span>`];
  if (SABRE.drawn) bits.push(ARMS[G.arms.cur].n.replace(/^An? |^The Count’s /, ''));
  const g = CB.hold || G.arms.gun; if (g) bits.push(`${ARMS[g].n.replace(/^An? /, '')}: ${(CB.load[g] || 0) > 0 ? 'loading ' + Math.ceil(CB.load[g]) : 'loaded'}`);
  if (CB.guard) bits.push('on guard'); if (FA.down > 0) bits.push('<b style="color:#e88">down!</b>');
  if (BODY.grab > 0) bits.push(`<b style="color:#f99">they have hold of him ${'▮'.repeat(Math.ceil(BODY.grab * 6))}</b>`);
  return ' · ' + bits.join(' · '); }

/* ---- the hands ---- */
function faHideHands(){ SABRE.g.visible = false; for (const id of GUNS) VGUN[id].visible = false; }
/* the hands are posed by the same code as at home (base.html and combat.js run every frame, in battle too); here only what differs on the field */
function faView(dt){ showArm(); SABRE.g.visible = SABRE.drawn && FA.down <= 0; CB.guard = SABRE.drawn && FA.down <= 0 && SABRE.swing < 0 && !!(keys.KeyQ || FA.rmb); if (CB.guard && !FA.gu) CB.gT = 0; FA.gu = CB.guard;
  /* combat.js stops reloading and resting while gamePaused(), which is true in every battle: so here */
  if (dt > 0){ CB.stam = Math.min(100, CB.stam + dt * (CB.guard ? 5 : SABRE.swing >= 0 ? 2 : 15)); for (const id in CB.load) if (CB.load[id] > 0){ CB.load[id] = Math.max(0, CB.load[id] - dt * (BODY.foot ? 1 : .55) * (FA.v > 6 ? .5 : 1)); if (CB.load[id] === 0) cbTone([[900, 500, 1]], .05, .12, 'square'); } } }
{ const _sh = sabreHit; sabreHit = function(){ if (faOn()) return faHit(); return _sh(); }; }
{ const _cs = cbShoot; cbShoot = function(id){ if (faOn()) return faShoot(id); return _cs(id); }; }

/* ---- what the hands do ---- */
function faCut(){ if (FA.down > 0) return; if (!SABRE.drawn){ toggleSabre(); return; } if (SABRE.swing >= 0 || CB.guard) return; if (CB.stam < myArm().st){ bSay('The Count’s arm is tired: let it rest a moment.'); return; } cbMayCut(); SABRE.swing = 0; SABRE.hit = false; whoosh(1); }
function faClick(){ if (CB.hold) faFire(); else faCut(); }
function faFire(){ if (FA.down > 0 || CB.aimT >= 0) return; const own = SABRE.drawn && myArm().ball ? G.arms.cur : null, id = own && (CB.load[own] || 0) <= 0 ? own : G.arms.gun || own;
  if (!id){ bSay('The Count has no firearm. O: the orderly brings one; E: take a musket from the fallen.'); return; }
  if (ARMS[id].k === 'gun' && CB.hold !== id) gunHold(id); if ((CB.load[id] || 0) > 0){ bSay(`Still loading: ${Math.ceil(CB.load[id])} seconds.`); return; } CB.aimT = 0; CB.aimId = id; }
function faShoot(id){ const A = ARMS[id], L = BATTLE.lord; { const n = (CB.ammo[id] === undefined ? A.shots || 1 : CB.ammo[id]) - 1; if (n > 0){ CB.load[id] = A.cyc || .5; CB.ammo[id] = n; } else { CB.load[id] = A.reload; CB.ammo[id] = A.shots || 1; } }
  const sp = (FA.v > 1 ? .035 : .012) * (BODY.foot ? 1 : 1.6) * (A.acc || 1), a = yaw + (rnd() - .5) * 2 * sp, dx = -Math.sin(a), dz = -Math.cos(a), eye = camera.position.y;
  if (!A.quiet){ SMOKE.puff(L.cx + dx * 1.2, eye - .1, L.cz + dz * 1.2, A.flare ? 7 : 4, dx * 2, dz * 2); SMOKE.flash(L.cx + dx * 1.2, eye - .08, L.cz + dz * 1.2); gunSound(1, 1, A.flare || A.len > .9); } else cbTone([[320, 120, .6]], .12, .1, 'sawtooth');
  const rng = A.range * 1.2; let best = null, bs = 1e9;
  for (const v of menNear(L.cx, L.cz, rng)){ const vx = v.q.x - L.cx, vz = v.q.z - L.cz, along = vx * dx + vz * dz; if (along < 1) continue; const off = Math.abs(vx * dz - vz * dx), h = v.u.T.horse ? 1.1 : .65; if (off < h + (A.hitR || 0) + along * .004 && along < bs){ /* and the ball goes where the eye looks: not into the ground, not over his head */ const ty = FH(v.q.x, v.q.z) + (v.u.T.horse ? 2 : 1.2), py = eye + Math.tan(pitch) * along; if (Math.abs(py - ty) < 1.4 + along * .01){ bs = along; best = v; } } }
  if (!best) return; const p = clamp(1 - bs / rng, .15, .95) * (A.flare && bs < 12 ? 1.4 : 1);
  if (rnd() < p){ killMan(best.u, best.m); if (A.flare){ for (const v of menNear(best.q.x, best.q.z, 1.8)) if (v.m !== best.m && rnd() < .5) killMan(v.u, v.m); } if (rnd() < .35) bSay(`The Count’s ${ARMS[id].n.replace(/^An? |^The /, '').toLowerCase()} drops a man of ${best.u.name}.`); } }
function faHit(){ const L = BATTLE.lord, A = myArm(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), reach = A.reach + (BODY.foot ? 0 : 1.1), gal = BODY.foot ? 0 : clamp((FA.v - 6) / 8, 0, 1);
  const c = menNear(L.cx + fx * reach * .6, L.cz + fz * reach * .6, reach * .75 + .5); if (!c.length) return; let n = 0;
  for (const v of c.slice(0, A.k === 'thrust' ? 1 : 2)){ const p = clamp(.42 + A.dmg / 110 + gal * .25 - (v.u.T.horse && BODY.foot ? .15 : 0) - n * .25, .3, .95);
    if (rnd() < p){ killMan(v.u, v.m); thud(0, .6); n++; if (rnd() < .25) bSay(`The Count ${A.k === 'thrust' ? 'runs through' : 'cuts down'} a man of ${v.u.name}!`); } else { clang(0, .5); CB.stam = Math.max(0, CB.stam - 6); if (!n) bSay('The blow is turned.'); break; } } }
function faTake(){ const L = BATTLE.lord; if (FA.down > 0) return; let best = null, bd = 3;
  for (const u of BATTLE.units){ if (Math.hypot(u.cx - L.cx, u.cz - L.cz) > 80) continue; for (const m of u.men){ if (m.alive || m.taken) continue; const q = u.crowd.p[m.ci], d = Math.hypot(q.x - L.cx, q.z - L.cz); if (d < bd){ bd = d; best = { u, m }; } } }
  if (!best){ bSay('There is nothing to take up here: E beside one of the fallen takes his arms.'); return; }
  best.m.taken = true; const u = best.u, T2 = u.T, pol = /lanc|ulan|uhlan|pol/i.test(u.name), id = T2.gun ? 'musket' : T2.horse ? (pol ? 'lance' : rnd() < .5 ? 'carbine' : 'palash') : u.kind === 'jag' ? 'rifle' : rnd() < .5 ? 'musket' : 'bayonet';
  const A = G.arms; if (ARMS[id].k === 'gun'){ A.gun = id; CB.load[id] = rnd() < .5 ? 0 : ARMS[id].reload * .6; CB.ammo[id] = 1; gunHold(id); bSay(`The Count takes up ${ARMS[id].n.toLowerCase()} from a fallen man of ${u.name}${CB.load[id] ? '; it is not loaded, and he loads it' : ', loaded and primed'}.`); }
  else { if (!A.carry.includes(id)){ if (A.carry.length >= 3){ const out = A.carry.find(c => c !== 'sabre' && c !== A.cur) || A.carry.find(c => c !== 'sabre'); A.carry.splice(A.carry.indexOf(out), 1); A.store[out] = (A.store[out] || 0) + 1; } A.carry.push(id); } A.cur = id; showArm(); if (!SABRE.drawn) toggleSabre(); CB.hold = null; bSay(`The Count takes ${ARMS[id].n.toLowerCase()} from a fallen man of ${u.name}.`); }
  clang(0, .3); save(); bodyHud(); }
function faOrderly(){ const i = GUNS.indexOf(G.arms.gun), id = GUNS[(i + 1) % GUNS.length]; G.arms.gun = id; CB.load[id] = CB.load[id] || 0; CB.ammo[id] = ARMS[id].shots || 1; gunHold(id); bSay(`His orderly hands up ${ARMS[id].n.replace(/^An? /, 'the ').toLowerCase()}${ARMS[id].note ? ' (' + ARMS[id].note + ')' : ''}.`); bodyHud(); }

{ const _k = battleKey; battleKey = function(e){ if (!faOn() || e.repeat) return _k(e);
    switch (e.code){
      case 'KeyF': toggleSabre(); bodyHud(); return;
      case 'KeyV': faClick(); return;
      case 'KeyX': faFire(); return;
      case 'KeyC': cbNext(); bodyHud(); return;
      case 'KeyZ': if (CB.hold) gunHold(null); else if (G.arms.gun) gunHold(G.arms.gun); else bSay('No gun: O for the orderly, E for a musket from the fallen.'); bodyHud(); return;
      case 'KeyO': faOrderly(); return;
      case 'KeyQ': return;
      case 'KeyE': { const L = BATTLE.lord, g = BATTLE.units.some(u => u.side === 'P' && isUp(u) && u.T.gun && Math.hypot(u.cx - L.cx, u.cz - L.cz) < 14); if (g) return _k(e); faTake(); return; }
      case 'KeyH': if (FA.down > 0) return; break; }
    return _k(e); }; }

/* ---- the press: men and horses are solid ---- */
function faKnock(hp, why){ if (FA.down > 0) return; FA.down = 2.2; FA.roll = rnd() < .5 ? 1 : -1; if (hp && !lordSafe()){ G.body.hp = Math.max(4, G.body.hp - hp); CB.flash = 1; } thud(0, 1); if (SABRE.drawn) SABRE.swing = -1; CB.aimT = -1; bSay(why, true); }
function faFell(u, m, kill){ if (kill){ killMan(u, m); return; } const q = u.crowd.p[m.ci]; m.kd = BATTLE.t + R(2.5, 4); m.kx = q.x; m.kz = q.z; q.down = 1; }
function faPress(dt){ const L = BATTLE.lord, foot = BODY.foot, me = foot ? .4 : 1.0, v = FA.v, gal = v > 10, run = foot && v > 6;
  for (const side of ['E', 'P']) for (const c of menNear(L.cx, L.cz, 3.2, side)){ const { u, m, q } = c; if (u === L || m.kd > BATTLE.t) continue; const hor = !!u.T.horse, r = me + (hor ? .9 : .35); if (c.d >= r) continue;
    const ox = (L.cx - q.x) / (c.d || 1), oz = (L.cz - q.z) / (c.d || 1); L.cx = q.x + ox * r; L.cz = q.z + oz * r; /* he cannot pass through them */
    if ((m.bump || 0) > BATTLE.t) continue; m.bump = BATTLE.t + 1.2; const uSp = u.spd || 0;
    if (side === 'P'){ if (!foot && gal && !hor){ faFell(u, m, false); if (!FA.said.own){ FA.said.own = 1; bSay('The Count rides down one of his own men. They scatter out of his way.'); } } continue; }
    if (foot && hor){ if (run || uSp > 2.5) faKnock(uSp > 3 ? R(14, 24) : R(6, 12), uSp > 3 ? 'A horse rides the Count down! He is on the ground.' : 'The Count runs into a horse and is thrown off his feet.'); continue; }
    if (foot && !hor){ if (run && rnd() < .65){ faFell(u, m, false); bSay(`The Count bowls over a man of ${u.name}.`); } else if (uSp > 2.5 && rnd() < .3) faKnock(R(3, 7), 'A man barges the Count off his feet!'); continue; }
    if (!foot && !hor){ if (gal){ faFell(u, m, rnd() < .45); thud(0, .8); if (rnd() < .4) bSay(`The Count rides down a man of ${u.name}.`); } else if (v > 3 && rnd() < .5) faFell(u, m, false); continue; }
    /* horse against horse: the faster and heavier rider wins */
    const mine = v + (gal ? 4 : 0) + R(-3, 3), his = uSp * 2 + R(-3, 3) + (/cuir/i.test(u.name) ? 3 : 0);
    if (v < 3 && uSp < 1.5) continue; if (mine >= his){ faFell(u, m, rnd() < .5); thud(0, 1); bSay(`Horse against horse: the Count’s charger knocks a rider of ${u.name} out of the saddle.`); }
    else { BODY.foot = true; faKnock(R(10, 20), 'Horse against horse, and the Count goes over his charger’s neck! He is on foot now.'); } }
  if (foot){ const h = BATTLE.C.herd.p[L.men[0].hi]; if (h) h.vis = false; } }

/* ---- roundshot you can see, and the craters it leaves ---- */
const FAB = { geo: new THREE.SphereGeometry(.2, 8, 6), mat: new THREE.MeshLambertMaterial({ color: 0x1c1c1e }),
  tex: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(26,18,10,.95)'); g.addColorStop(.45, 'rgba(48,34,20,.9)'); g.addColorStop(.62, 'rgba(92,70,44,.85)'); g.addColorStop(.8, 'rgba(70,52,32,.5)'); g.addColorStop(1, 'rgba(60,45,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 40; i++){ x.fillStyle = `rgba(${40 + rnd() * 40},${30 + rnd() * 25},${18 + rnd() * 15},.7)`; const a = rnd() * 6.3, d = 12 + rnd() * 9; x.fillRect(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 2 + rnd() * 3, 2 + rnd() * 3); } return new THREE.CanvasTexture(c); })() };
FAB.cmat = new THREE.MeshBasicMaterial({ map: FAB.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); FAB.cgeo = new THREE.PlaneGeometry(1, 1); FAB.cgeo.rotateX(-PI / 2);
{ const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.18, .14, .16), new THREE.MeshLambertMaterial({ color: 0x4a3826 }), 120); im.frustumCulled = false; im.userData.dynamic = true; im.userData.keep = true; im.visible = false; scene.add(im); FA.clods = { im, p: Array.from({ length: 120 }, () => ({ l: 0 })) }; }
function faClods(x, z, n, k = 1){ const y = FH(x, z); for (let i = 0; i < n; i++){ const c = FA.clods.p[FA.ci = (FA.ci + 1) % 120], a = rnd() * PI * 2, s = R(1, 4) * k; Object.assign(c, { l: R(.9, 1.6), x: x + R(-.4, .4), y: y + .2, z: z + R(-.4, .4), vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: R(4, 9) * k, r: rnd() * 6 }); } FA.clods.im.visible = true; }
function faCrater(x, z, s){ if (FA.craters.length > 160){ const o = FA.craters.shift(); scene.remove(o); } const m = new THREE.Mesh(FAB.cgeo, FAB.cmat); m.scale.set(s, 1, s * R(.8, 1.2)); m.rotation.y = rnd() * PI; m.position.set(x, FH(x, z) + .05, z); m.renderOrder = 2; m.userData.dynamic = true; m.userData.keep = true; scene.add(m); FA.craters.push(m); }
function faBall(x0, z0, x1, z1, big = 1){ if (FA.balls.length > 90) return; const d = Math.hypot(x1 - x0, z1 - z0) || 1, sp = 95, T = d / sp, m = new THREE.Mesh(FAB.geo, FAB.mat); m.scale.setScalar(big); m.userData.dynamic = true; scene.add(m);
  FA.balls.push({ m, x0, z0, y0: FH(x0, z0) + 1.2, x1, z1, y1: FH(x1, z1), T, t: 0, h: Math.min(18, d * .05), hops: big > 1 ? 1 : 2, dx: (x1 - x0) / d, dz: (z1 - z0) / d, big }); }
function faLand(b){ const x = b.x1, z = b.z1, y = FH(x, z), s = (b.hops === 2 || b.big > 1 ? 1.9 : 1.2) * b.big; faCrater(x, z, s); faClods(x, z, 10, b.big); SMOKE.puff(x, y + .3, z, 3, 0, 0);
  if (FAB.thumpT !== BATTLE.t){ FAB.thumpT = BATTLE.t; thud(Math.hypot(camera.position.x - x, camera.position.z - z) * .5, .8); }
  for (const v of menNear(x, z, 1.4, 'E').concat(menNear(x, z, 1.4, 'P'))) if (v.u.kind !== 'lord' && rnd() < .6) killMan(v.u, v.m);
  if (faOn()){ const L = BATTLE.lord, d = Math.hypot(L.cx - x, L.cz - z); if (d < 1.8) faKnock(R(28, 40), 'A roundshot strikes the ground at the Count’s feet: he is thrown down, bleeding.'); else if (d < 6) faKnock(Math.round((6 - d) * 3), 'A ball ploughs in beside the Count and throws him to the ground in a shower of earth.'); else if (d < 14){ FA.shake = Math.max(FA.shake || 0, (14 - d) / 30); } }
  if (b.hops > 0){ /* roundshot bounds on, lower each time: that is how it kills in rows */ b.hops--; const n = R(25, 60) * (b.hops + 1) / 2; Object.assign(b, { x0: x, z0: z, y0: y, x1: x + b.dx * n, z1: z + b.dz * n, t: 0, T: n / 70, h: n * .04 }); b.y1 = FH(b.x1, b.z1); return false; } return true; }
function faBalls(dt){ for (let i = FA.balls.length - 1; i >= 0; i--){ const b = FA.balls[i]; b.t += dt; const u = Math.min(1, b.t / b.T), x = b.x0 + (b.x1 - b.x0) * u, z = b.z0 + (b.z1 - b.z0) * u, y = b.y0 + (b.y1 - b.y0) * u + Math.sin(u * PI) * b.h + .16;
    /* a ball in flight is a dark streak, not a dot */ b.m.position.set(x, y, z); if (b.px !== undefined){ b.m.lookAt(b.px, b.py, b.pz); b.m.scale.set(b.big, b.big, b.big * clamp(Math.hypot(x - b.px, y - b.py, z - b.pz) / .3, 1, 3)); } b.px = x; b.py = y; b.pz = z; if (u >= 1 && faLand(b)){ scene.remove(b.m); FA.balls.splice(i, 1); } }
  const C = FA.clods; if (!C.im.visible) return; const D = new THREE.Object3D(); let live = 0;
  for (let i = 0; i < 120; i++){ const c = C.p[i]; if (c.l > 0){ c.l -= dt; c.vy -= 18 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const g = FH(c.x, c.z) + .07; if (c.y < g){ c.y = g; c.vx *= .3; c.vz *= .3; c.vy = 0; } c.r += dt * 8; D.position.set(c.x, c.y, c.z); D.rotation.set(c.r, c.r * .7, 0); D.scale.setScalar(1); live++; } else { D.position.set(0, -500, 0); D.scale.setScalar(.01); } D.updateMatrix(); C.im.setMatrixAt(i, D.matrix); }
  C.im.instanceMatrix.needsUpdate = true; if (!live) C.im.visible = false; }
function faClear(){ for (const b of FA.balls) scene.remove(b.m); FA.balls.length = 0; for (const c of FA.craters) scene.remove(c); FA.craters.length = 0; FA.clods.im.visible = false; FA.down = 0; FA.lx = null; BODY.grab = 0; }
/* every gun that fires roundshot (beyond canister range) throws balls you can watch, and canister throws up spurts of earth round its target */
{ const _bf = bFire; bFire = function(u, e){ const k = _bf(u, e); if (u.T.gun && e){ const d = Math.hypot(e.cx - u.cx, e.cz - u.cz), n = Math.max(1, Math.min(4, Math.ceil(u.guns.length * aliveN(u) / (u.n0 || 1))));
      if (d >= 130){ u.guns.slice(0, n).forEach((g, j) => { const gx = g.position.x + Math.sin(u.f) * 3, gz = g.position.z + Math.cos(u.f) * 3; let tx = e.cx + R(-14, 14), tz = e.cz + R(-14, 14);
          if (faOn() && e.side === 'P' && j === 0 && Math.hypot(BATTLE.lord.cx - e.cx, BATTLE.lord.cz - e.cz) < 60 && rnd() < .45){ tx = BATTLE.lord.cx + R(-9, 9); tz = BATTLE.lord.cz + R(-9, 9); }
          faBall(gx, gz, tx, tz); }); }
      else for (let j = 0; j < 6; j++){ const x = e.cx + R(-10, 10), z = e.cz + R(-10, 10); faClods(x, z, 3, .5); } } return k; }; }
/* the Count's own laying of a gun throws a ball you can follow */
{ const _bg = bodyGun; bodyGun = function(){ const was = Object.assign({}, BODY.gunCd), r = _bg(); for (const id in BODY.gunCd) if (BODY.gunCd[id] === 6 && was[id] !== 6){ const g = BATTLE.units.find(u => u.id == id); if (g){ const dx = -Math.sin(yaw), dz = -Math.cos(yaw); faBall(g.cx + dx * 3, g.cz + dz * 3, g.cx + dx * 220, g.cz + dz * 220); } } return r; }; }

/* ---- every frame ---- */
{ let lastT = -1; const _bs = bStep; bStep = function(dt){ _bs(dt); for (const u of BATTLE.units){ if (u._x !== undefined && dt > 0) u.spd = Math.hypot(u.cx - u._x, u.cz - u._z) / dt; u._x = u.cx; u._z = u.cz; } }; }
{ const _bd = bDraw; bDraw = function(dt){ _bd(dt); faBalls(dt); let up = false; for (const u of BATTLE.units){ for (const m of u.men){ if (!m.kd) continue; const q = u.crowd.p[m.ci]; if (!m.alive){ m.kd = 0; continue; } if (m.kd > BATTLE.t){ q.down = 1; q.x = m.kx; q.z = m.kz; q.y = FH(q.x, q.z); up = true; } else { q.down = 0; m.kd = 0; up = true; } } if (up) u.crowd.update(); up = false; } }; }
{ const _bc = bCam; bCam = function(dt){ const on = faOn(), L = BATTLE.lord, ox = L && L.cx, oz = L && L.cz; _bc(dt);
    if (!faOn()){ if (FA.fov){ camera.fov = FA.fov; FA.fov = 0; camera.updateProjectionMatrix(); } if (on || SABRE.g.visible || GUNS.some(id => VGUN[id].visible)){ faHideHands(); if (L && L.men[0]) L.crowd.p[L.men[0].ci].vis = true; } FA.lx = null; return; }
    if (!FA.fov){ FA.fov = camera.fov; camera.fov = 70; camera.updateProjectionMatrix(); } /* his own eyes see as they do on foot at home, hands and all */
    if (FA.down > 0){ L.cx = ox; L.cz = oz; FA.down -= dt; const k = Math.min(1, FA.down / .4, (2.2 - FA.down) / .25); camera.position.y = FH(L.cx, L.cz) + .35 + (1 - k) * (BODY.foot ? 1.27 : 1.27); camera.rotation.z = FA.roll * .7 * k; if (FA.down <= 0) bSay(BODY.foot ? 'The Count gets to his feet.' : 'The Count is back in the saddle.'); }
    else if (dt > 0) faPress(dt);
    if (FA.lx !== null && dt > 0){ const v = Math.hypot(L.cx - FA.lx, L.cz - FA.lz) / dt; FA.v = v > 60 ? FA.v : FA.v + (v - FA.v) * Math.min(1, dt * 8); } FA.lx = L.cx; FA.lz = L.cz;
    { const q = L.crowd.p[L.men[0].ci]; q.x = L.cx; q.z = L.cz; q.vis = false; /* his own figure, and the standard he carries, would stand through the eye */ } camera.position.x = L.cx; camera.position.z = L.cz;
    if (FA.shake > 0){ FA.shake -= dt; camera.position.y += (rnd() - .5) * FA.shake * .4; camera.rotation.x += (rnd() - .5) * FA.shake * .1; }
    faView(BATTLE.paused ? 0 : dt); }; }
/* guarding takes part of the blow; while he is down they hit harder */
{ const _h = bHit; bHit = function(u, n, from, tag){ const hp = G.body.hp, r = _h(u, n, from, tag); if (u === BATTLE.lord && BATTLE.body && G.body.hp < hp){ const lost = hp - G.body.hp; if (CB.guard && from && Math.hypot(from.cx - u.cx, from.cz - u.cz) < 12){ G.body.hp += lost * .45; clang(0, .5); } else if (FA.down > 0) G.body.hp = Math.max(4, G.body.hp - lost * .5); } return r; }; }
{ const _s = BATTLE.start; BATTLE.start = function(o){ faClear(); return _s(o); }; }
{ const _bl = battleLeave; battleLeave = function(){ faClear(); CB.hold = null; CB.aimT = -1; FA.fov = 0; _bl(); SABRE.g.visible = SABRE.drawn; camera.rotation.z = 0; }; }
