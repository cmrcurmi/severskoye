/* ------------------------------------------------------------------ the men at the outposts, and what the enemy does when the Count rides up to his camp */
/* ---- the garrisons of the three redoubts, and the Cossacks of Ponomarev's picket ---- */
const POST = { crowd: new Crowd(96, { musket: true }), men: [], off: [] };
{ const COAT = ['#2a4a34', '#2e4e38', '#274430'], add = (r, x, z, y, ry, kind, need, coat) => { const i = POST.crowd.add(coat || pick(COAT), '#d8d4c4', coat ? '#2a2a2a' : '#1a1a1a'), q = POST.crowd.p[i]; Object.assign(q, { x, z, y, ry }); POST.men.push({ r, q, kind, need, ry, x, z, u: rnd() * 6 }); };
  for (const r of DEF.redoubts){ const f = r.face, fx = Math.sin(f), fz = Math.cos(f), W = (l, w) => [r.x + Math.cos(f) * l + fx * w, r.z - Math.sin(f) * l + fz * w], put = (l, w, up, ry, kind, need = 1) => { const [x, z] = W(l, w); add(r, x, z, up ? crestY(x, z) : BASEH(x, z), ry, kind, need); };
    for (const l of [-10.5, -3.5, 3.5, 10.5]) put(l, 14, 2.5, f, 'wall'); for (const s of [-1, 1]){ put(s * 14, 5, 2.5, f + s * PI / 2, 'wall'); put(s * 14, -6, 2.5, f + s * PI / 2, 'wall', 2); put(s * 3.4, -17.4, 0, f + PI, 'gate'); }
    for (const l of [-7, 0, 7]){ put(l - 2.9, 9.4, 0, f, 'gun'); put(l + 2.9, 9.4, 0, f, 'gun', l ? 2 : 1); put(l, 7.2, 0, f, 'gun', 3); }
    for (let k = 0; k < 5; k++){ const a = k / 5 * PI * 2, [cx, cz] = W(8.5, -3), x = cx + Math.cos(a) * 1.8, z = cz + Math.sin(a) * 1.8; add(r, x, z, BASEH(x, z), Math.atan2(cx - x, cz - z), 'fire', k < 3 ? 1 : 2); }
    for (let k = 0; k < 4; k++) put(-10.6 + k * 1.1, -4, 0, f, 'line', k < 2 ? 1 : 3);
    { const [x, z] = W(8.5, -3), y = BASEH(x, z); B(1.2, .7, 1.2, mat('#ff7a2a', { emissive: '#ff4a10' }), x, y - .45, z); pointLight(x, y + 1.1, z, .8, 11, '#ff9040'); }
    const o = makeFigure({ coat: '#274430', legs: 'boots', hat: 'shako', beard: 'short' }), [ox, oz] = W(-3.8, -11.4); o.g.position.set(ox, BASEH(ox, oz), oz); o.g.rotation.y = f + PI; scene.add(o.g); POST.off.push({ r, o, ry: f + PI, said: 0 });
    hotspots.push({ x: ox, z: oz, y: BASEH(ox, oz), r: 2.6, label: 'Speak with', title: 'The Officer of the Redoubt', text: () => `He salutes, and has the guard turn out. ‘${postN()} men and ${2 + G.def.level} guns, your Excellency, relieved from the cantonment every third day. ${r.dir === 'n' ? 'The French burn fires at Dobroye all night. Ride too near and they will shoot.' : r.dir === 'e' ? 'The Polish lancers watch the Medyn road. On foot a man will not outrun them.' : 'The outlaws send men to look at us at dusk, and we send them home again.'}’`, choices: () => [{ label: 'Open the War Council', fn: warPanel }] }); }
  for (const [dx, dz] of [[2.2, 2.8], [3.9, 1.6], [.4, 1.9]]){ const x = -545 + dx, z = 296 + dz; add(null, x, z, wnH(x, z), Math.atan2(2 - dx, 1 - dz), 'fire', 0, '#1e2a4a'); } }
function postN(){ return POST.men.filter(m => m.r === DEF.redoubts[0] && m.need <= G.def.level).length; }
ANIM.push(dt => { const C = POST.crowd, near = !BATTLE.on && !CINE.on && (SCOPE.on || DEF.redoubts.some(r => Math.hypot(px - r.x, pz - r.z) < 300) || Math.hypot(px + 545, pz - 296) < 300); C.setVisible(near); for (const p of POST.off) p.o.g.visible = near; if (!near) return;
  for (const m of POST.men){ const q = m.q, d = Math.hypot(px - m.x, pz - m.z); q.vis = m.need <= G.def.level; m.u += dt; let ry = m.ry + (m.kind === 'wall' ? Math.sin(m.u * .35) * .5 : 0); if (m.kind !== 'wall' && m.kind !== 'gun' && d < 9 && d > .5) ry = Math.atan2(px - m.x, pz - m.z); q.ry += Math.atan2(Math.sin(ry - q.ry), Math.cos(ry - q.ry)) * Math.min(1, dt * 4); }
  C.update();
  for (const p of POST.off){ const g = p.o.g, d = Math.hypot(px - g.position.x, pz - g.position.z), ry = d < 14 ? Math.atan2(px - g.position.x, pz - g.position.z) : p.ry; g.rotation.y += Math.atan2(Math.sin(ry - g.rotation.y), Math.cos(ry - g.rotation.y)) * Math.min(1, dt * 4); if (d < 12 && t > p.said){ p.said = t + 60; say(g, pick(['Guard, turn out! The Count!', 'All quiet on the road, your Excellency.', 'Attention! Good health, your Excellency!']), 4); } } });

/* ---- a lookout in every redoubt: four legs, a ladder, a railed platform under a roof ---- */
const LOOK = { H: 7, list: [] };
DEF.redoubts.forEach((r, i) => { const f = r.face, x = r.x - Math.cos(f) * 7.4 - Math.sin(f) * 8.2, z = r.z + Math.sin(f) * 7.4 - Math.cos(f) * 8.2, y = BASEH(x, z), H = LOOK.H, g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  for (const a of [-1, 1]) for (const b of [-1, 1]) B(.26, H + 4.1, .26, M.darkwood, a * 1.5, -1.2, b * 1.5, g, true);
  for (const h of [1.4, 4.2]) for (const s of [-1, 1]){ const L = Math.hypot(3, 2.6), b1 = B(L, .12, .12, M.darkwood, 0, h + 1.2, s * 1.5, g), b2 = B(.12, .12, L, M.darkwood, s * 1.5, h + 1.2, 0, g); b1.rotation.z = s * Math.atan2(2.6, 3); b2.rotation.x = s * Math.atan2(2.6, 3); }
  B(3.8, .16, 3.8, M.darkwood, 0, H - .16, 0, g, true); for (const s of [-1, 1]) for (const h of [.5, 1.0]){ B(3.5, .09, .09, M.darkwood, 0, H + h, s * 1.7, g); B(.09, .09, 3.5, M.darkwood, s * 1.7, H + h, 0, g); }
  for (const s of [-1, 1]) for (const b of [-1.7, 0, 1.7]){ B(.1, 1.1, .1, M.darkwood, b, H, s * 1.7, g); B(.1, 1.1, .1, M.darkwood, s * 1.7, H, b, g); }
  for (const s of [-1, 1]) B(.09, H + 1, .09, M.darkwood, s * .3, -.6, 2.02, g); for (let h = .3; h < H; h += .42) B(.6, .06, .06, M.darkwood, 0, h, 2.02, g);
  { const rf = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.4, 4), M.darkwood); rf.rotation.y = PI / 4; rf.position.y = H + 2.9 + .7; rf.castShadow = true; g.add(rf); }
  cyl(.04, .06, 1.25, M.darkwood, .9, H, -.9, g, 6); rod(.06, .8, M.gilt, .9, H + 1.3, -.9, g, 'x'); mergeDeep(g);
  for (const a of [-1, 1]) for (const b of [-1, 1]) addCol(x + a * 1.5 - .15, x + a * 1.5 + .15, z + b * 1.5 - .15, z + b * 1.5 + .15, y - 3, y + H - .4);
  for (const s of [-1, 1]){ addCol(x - 1.9, x + 1.9, z + s * 1.7 - .1, z + s * 1.7 + .1, y + H - .2, y + H + 2); addCol(x + s * 1.7 - .1, x + s * 1.7 + .1, z - 1.9, z + 1.9, y + H - .2, y + H + 2); }
  SURF.push({ r: [x - 1.85, x + 1.85, z - 1.85, z + 1.85], h: () => y + H });
  const foe = ['wolf', 'french', 'poles'][i], up = () => { if (mounted) dismount(true); fadeJump(() => { px = x; pz = z + .3; feetY = y + H; camY = feetY + 1.62; yaw = yawTo(FACT[foe].x - x, FACT[foe].z - z); pitch = -.03; }); }, down = () => fadeJump(() => { px = x; pz = z + 3; feetY = floorH(px, pz); camY = feetY + 1.62; yaw = 0; pitch = 0; });
  const scout = () => { ensureDef(); G.def.scout = G.def.scout || {}; if (G.def.scout[foe] !== G.day){ G.def.scout[foe] = G.day; toast(`You mark down what you see of ${FACT[foe].who}. If they come this way in the next few days, the redoubt will be ready for them.`); save(); } scopeOn(false); yaw = yawTo(FACT[foe].x - x, FACT[foe].z - z); };
  hotspots.push({ x, z: z + 1.9, y, r: 2.2, label: 'Climb', title: 'The Lookout', direct: up }); hotspots.push({ x, z: z + 1.2, y: y + H, r: 1.25, label: 'Climb down', title: 'The Ladder', direct: down });
  hotspots.push({ x: x + .9, z: z - .9, y: y + H, r: 1.9, label: 'Look through', title: 'The Glass', direct: scout }); LOOK.list.push({ r, foe, x, y, z, up, down, scout }); });
const scouted = f => !!(G.def && G.def.scout && G.day - (G.def.scout[f] === undefined ? -99 : G.def.scout[f]) <= 4);

/* ---- the enemy's camps: a challenge, then musketry and a pursuit, then capture ---- */
const CAMPS = {
  french: { R: 40, gate: FRC.gateA, h: frH, crowd: () => GARR.french.C, men: () => GARR.french.men, n: 14, sp: 4.6, ransom: 90, home: 1, call: ['Halte! Qui vive?', 'Aux armes! Aux armes!'], cap: 'The voltigeurs close round you with levelled bayonets. A captain in a burned greatcoat bows, quite correctly, and asks for your sword. He has not eaten since Tuesday, and he knows exactly what a Russian count is worth.' },
  poles: { R: 46, gate: null, h: plH, crowd: () => GARR.poles.C, men: () => GARR.poles.men, n: 10, sp: 9.5, ransom: 80, home: 2, call: ['Stój! Kto idzie?', 'Na koń! Na koń!'], cap: 'The lancers ring you round, pennons snapping, lance-points at your chest. Their captain salutes and tells you in excellent French that you are his prisoner, and that he hopes you have been well brought up in the matter of ransoms.' },
  wolf: { R: 46, gate: WN.gateA, h: wnH, crowd: () => WN.crowd, men: () => WN.men, n: 14, sp: 4.8, ransom: 110, home: 0, call: ['Stand! Who goes there?', 'It is the barin! Take him alive!'], cap: 'They pull you up by the collar, a dozen of them, stinking of smoke and vodka. The ataman comes out to look at you, and laughs until he coughs. “The Count himself! And he walked here!”' } };
for (const k in CAMPS) Object.assign(CAMPS[k], { k, lv: 0, t: 0, hits: 0, shot: 0, party: [], voice: new THREE.Object3D() }), scene.add(CAMPS[k].voice);
/* one step for anybody who is not the player: round walls, not through them. Returns true if he moved */
const AG_GRID = new Map(); let agN = -1;
function agCells(){ if (agN === colliders.length) return; agN = colliders.length; AG_GRID.clear(); for (const c of colliders){ if (c.x1 - c.x0 > 900 || c.z1 - c.z0 > 900) continue; for (let i = Math.floor(c.x0 / 16 - .1); i <= Math.floor(c.x1 / 16 + .1); i++) for (let j = Math.floor(c.z0 / 16 - .1); j <= Math.floor(c.z1 / 16 + .1); j++){ const k = i * 4096 + j; let a = AG_GRID.get(k); if (!a) AG_GRID.set(k, a = []); a.push(c); } } }
function agentBlocked(x, z, y, r = .35){ agCells(); const a = AG_GRID.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)); if (!a) return false; for (const c of a) if (x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1 && c.y1 > y + .45 && c.y0 < y + 1.7 && !(c.off && c.off())) return true; return false; }
function stepAgent(q, dx, dz, r = .35){ const y = q.y || 0; if (agentBlocked(q.x, q.z, y, r)){ q.x += dx; q.z += dz; return true; } /* already inside something: let him out */
  if (!agentBlocked(q.x + dx, q.z + dz, y, r)){ q.x += dx; q.z += dz; q.side = 0; return true; }
  const l = Math.hypot(dx, dz), a0 = Math.atan2(dz, dx); if (!q.side) q.side = rnd() < .5 ? 1 : -1; /* keep to one hand along the wall until the way is clear */
  for (const s of [q.side, -q.side]) for (const t2 of [.5, .9, 1.3, 1.6, 2.1]){ const a = a0 + s * t2, ex = Math.cos(a) * l, ez = Math.sin(a) * l; if (!agentBlocked(q.x + ex, q.z + ez, y, r)){ q.x += ex; q.z += ez; q.side = s; return true; } }
  return false; }
function campStand(c){ for (const m of c.party){ m.kind = m.was; const q = c.crowd().p[m.i]; q.pose = 0; if (m.hs !== undefined) m.hs = undefined; if (m.was === 'walk'){ m.tx = FACT[c.k].x + R(-15, 15); m.tz = FACT[c.k].z + R(-15, 15); } else { q.x = m.x; q.z = m.z; q.ry = m.ry; } q.y = c.h(q.x, q.z); }
  if (c.k === 'poles' && c.party.length){ PLC.herd.p.forEach(q => { if (q.home) Object.assign(q, q.home, { mv: 0 }); }); PLC.herd.update(); }
  for (const m of c.men()){ const q = c.crowd().p[m.i]; q.pose = 0; if (m.kind !== 'walk') q.ry = m.ry; } c.party = []; c.lv = 0; c.t = 0; c.hits = 0; }
function campSay(c, q, text){ c.voice.position.set(q.x, q.y, q.z); say(c.voice, text, 4); }
function campAlarm(c){ const F = FACT[c.k], P = c.crowd().p; c.lv = 2; c.t = 0; c.shot = .6;
  const free = c.men().filter(m => P[m.i].vis && m.kind !== 'wall').sort((a, b) => (a.kind === 'walk' ? 0 : 1) - (b.kind === 'walk' ? 0 : 1) || Math.hypot(P[a.i].x - px, P[a.i].z - pz) - Math.hypot(P[b.i].x - px, P[b.i].z - pz));
  c.party = free.slice(0, c.n); c.party.forEach((m, j) => { m.was = m.kind; m.kind = 'chase'; m.leg = c.gate === null ? 2 : 0; m.sl = (j - c.n / 2) * .32; if (c.k === 'poles'){ const h = PLC.herd.p[j]; h.home = h.home || { x: h.x, y: h.y, z: h.z, ry: h.ry }; m.hs = j; } });
  if (c.party.length) campSay(c, P[c.party[0].i], c.call[1]);
  toast({ french: 'The drums beat the alarm. Frenchmen run to the parapet, and a party comes out of the gate after you. Get away!', poles: 'A trumpet sounds, and the lancers run for their horses. They are coming for you. Ride!', wolf: 'The alarm is beaten on an iron rail. Outlaws line the palisade, and a pack of them comes out of the gate after you. Get away!' }[c.k]); }
function campTaken(c){ const F = FACT[c.k], horsed = mounted; if (SCOPE.on) scopeOff(); campStand(c); c.calm = 3; const sum = Math.min(c.ransom, Math.max(30, Math.round(G.treasury * .25))), r = DEF.redoubts[c.home];
  const home = () => fadeJump(() => { if (mounted) dismount(true); px = r.hx; pz = r.hz; yaw = r.face; pitch = 0; feetY = floorH(px, pz); camY = feetY + 1.62; horse.g.position.set(-13.1, 0, 25.5); horse.g.rotation.y = -PI / 2; if (typeof guardsTeleport === 'function') guardsTeleport(); save(); });
  captureNote(c.k, c.cap, sum, home, horsed); }
function campTick(c, dt){ const F = FACT[c.k], st = F.st, dx = px - F.x, dz = pz - F.z, d = Math.hypot(dx, dz), e = d - c.R, P = c.crowd().p;
  if (c.calm > 0){ c.calm -= dt; return; } /* just released: the fade home is still running */
  if (G.day - (st.taken === undefined ? -99 : st.taken) < 8 || st.str < 25 || e > 130){ if (c.lv) { if (c.lv === 2 && e > 130) toast(`${F.who[0].toUpperCase() + F.who.slice(1)} give up the chase and turn back to their camp.`); campStand(c); } return; }
  if (!c.lv){ if (e > 80) return; c.lv = 1; c.t = 0; let best = null, bd = 1e9; for (const m of c.men()){ const q = P[m.i], l = Math.hypot(q.x - px, q.z - pz); if (q.vis && l < bd){ bd = l; best = q; } } if (best) campSay(c, best, c.call[0]); SMOKE.puff(F.x + dx / d * c.R, c.h(F.x + dx / d * c.R, F.z + dz / d * c.R) + 3, F.z + dz / d * c.R, 2); gunSound(1, e + 10);
    toast(`‘${c.call[0]}’ A sentry has seen you, and fires a shot over your head. Turn back, or ${F.who} will come for you.`); return; }
  c.t += dt; if (c.lv === 1 && (e < 45 || c.t > 9)) campAlarm(c);
  /* every man on this side of the camp looks at you; those on the wall take aim */
  for (const m of c.men()){ const q = P[m.i]; if (m.kind === 'chase' || m.kind === 'walk' || !q.vis) continue; const a = Math.atan2(px - q.x, pz - q.z); if (m.kind === 'wall'){ const on = Math.cos(a - m.ry) > .35; q.ry = on ? a : m.ry; q.pose = on ? 1 : 0; } else q.ry = a; }
  if (c.lv === 2){ let got = false; const fl = Math.atan2(dx, dz);
    c.party.forEach(m => { const q = P[m.i]; let tx = px + Math.cos(fl) * m.sl * 2, tz = pz - Math.sin(fl) * m.sl * 2; if (m.leg < 2){ const r = c.R + (m.leg ? 6 : -6); tx = F.x + Math.cos(c.gate) * r; tz = F.z + Math.sin(c.gate) * r; }
      const ax = tx - q.x, az = tz - q.z, l = Math.hypot(ax, az), pd = Math.hypot(px - q.x, pz - q.z); if (m.leg < 2 && l < 1.5) m.leg++; const s = Math.min(l, c.sp * dt); if (l > .05){ const ox = q.x, oz = q.z; if (m.leg < 2) { q.x += ax / l * s; q.z += az / l * s; } else stepAgent(q, ax / l * s, az / l * s, m.hs !== undefined ? .7 : .35); q.ry = Math.atan2(q.x - ox || ax, q.z - oz || az); } q.mv = l > .3 ? 1 : 0; q.ph += dt * 12; q.pose = 0; q.y = c.h(q.x, q.z);
      if (m.hs !== undefined){ const h = PLC.herd.p[m.hs]; Object.assign(h, { x: q.x, y: q.y, z: q.z, ry: q.ry, mv: q.mv }); h.ph += dt * 12; q.y += .75; q.mv = 0; } if (m.leg === 2 && pd < 2.6) got = true; });
    if (c.k === 'poles') PLC.herd.update();
    c.shot -= dt; if (c.shot <= 0){ c.shot = R(.5, 1.3); const guns = c.men().filter(m => P[m.i].vis && (P[m.i].pose === 1 || (m.kind === 'chase' && m.leg === 2 && m.hs === undefined)) && Math.hypot(P[m.i].x - px, P[m.i].z - pz) < 110);
      if (guns.length){ const q = P[pick(guns).i], l = Math.hypot(px - q.x, pz - q.z); SMOKE.puff(q.x, q.y + 1.5, q.z, 2, (px - q.x) / l, (pz - q.z) / l); SMOKE.flash(q.x, q.y + 1.5, q.z); gunSound(1, l);
        if (rnd() < .13 * (1 - l / 125) * (mounted ? .6 : 1)){ c.hits++; if (c.hits < 3) toast(c.hits === 1 ? 'A ball goes through your cloak.' : 'A ball grazes your arm. The next one may bring you down.'); else got = true; } } }
    if (got || e < (c.gate === null ? -18 : 2)){ campTaken(c); c.crowd().update(); return; } }
  c.crowd().update(); }
ANIM.push(dt => { if (BATTLE.on){ for (const k in CAMPS) if (CAMPS[k].lv) campStand(CAMPS[k]); return; } if (gamePaused()) return; for (const k in CAMPS) campTick(CAMPS[k], dt); });
