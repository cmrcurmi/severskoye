/* ------------------------------------------------------------------ the Count's battalion: the enlarged cantonment, two hundred and forty men at drill, training, discipline, pickets and rebels */
/* formations, shared with the battle: offsets [lateral, back, facing offset] for n men about a centre */
const FORM = {
  slots(form, n){ const r = [];
    if (form === 'column'){ const w = n > 60 ? 10 : 6; for (let k = 0; k < n; k++) r.push([((k % w) - (w - 1) / 2) * .8, Math.floor(k / w) * 1.0, 0]); }
    else if (form === 'square'){ const per = Math.ceil(n / 4), side = Math.ceil(per / 2) * .8 + 1.2; for (let k = 0; k < n; k++){ const f = Math.floor(k / per), j = k % per, rank = j % 2, pos = (Math.floor(j / 2) - (Math.ceil(per / 2) - 1) / 2) * .8, d = side / 2 - rank * .9;
        const [lx, lz] = [[pos, -d], [d, pos], [-pos, d], [-d, -pos]][f] || [0, 0]; r.push([lx, lz, [0, -PI / 2, PI, PI / 2][f] || 0]); } }
    else if (form === 'skirmish'){ const w = Math.ceil(n / (n > 60 ? 3 : 2)); for (let k = 0; k < n; k++) r.push([((k % w) - (w - 1) / 2) * 3.2 + (Math.floor(k / w) % 2) * 1.6, Math.floor(k / w) * 3.0, 0]); }
    else if (form === 'mob'){ for (let k = 0; k < n; k++){ const a = k * 2.4, d = Math.sqrt(k) * .75; r.push([Math.cos(a) * d * 1.4, Math.sin(a) * d * .8, 0]); } }
    else { const w = Math.ceil(n / (n > 60 ? 3 : 2)); /* a full company stands in three ranks, as it did then */ for (let k = 0; k < n; k++) r.push([((k % w) - (w - 1) / 2) * .72, Math.floor(k / w) * 1.0, 0]); }
    return r; },
  world(cx, cz, f, s){ const fx = Math.sin(f), fz = Math.cos(f); return [cx - fz * s[0] - fx * s[1], cz + fx * s[0] - fz * s[1]]; }
};
/* smoke, flashes and the sound of muskets: shared with the battle */
const SMOKE = { n: 0 };
{ const N = 1500, pos = new Float32Array(N * 3), age = new Float32Array(N).fill(99), vel = new Float32Array(N * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 3.4, map: T.smoke, transparent: true, depthWrite: false, color: LIN('#e8e4e0'), opacity: .55 })); pts.frustumCulled = false; pts.userData.dynamic = true; scene.add(pts);
  const fpos = new Float32Array(160 * 3), fage = new Float32Array(160).fill(9); const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  const fl = new THREE.Points(fgeo, new THREE.PointsMaterial({ size: 1.1, map: T.dot, transparent: true, depthWrite: false, color: LIN('#ffcf6a'), blending: THREE.AdditiveBlending })); fl.frustumCulled = false; fl.userData.dynamic = true; scene.add(fl);
  for (let i = 0; i < N; i++) pos[i * 3 + 1] = -500; for (let i = 0; i < 160; i++) fpos[i * 3 + 1] = -500; /* unused puffs wait out of sight */
  let w = 0, fw = 0;
  SMOKE.puff = (x, y, z, k = 1, dx = 0, dz = 0) => { for (let j = 0; j < k; j++){ const i = w++ % N; pos[i * 3] = x + R(-.4, .4); pos[i * 3 + 1] = y + R(0, .4); pos[i * 3 + 2] = z + R(-.4, .4); age[i] = 0; vel[i * 3] = dx * R(.6, 1.6) + R(-.3, .3); vel[i * 3 + 1] = R(.2, .6); vel[i * 3 + 2] = dz * R(.6, 1.6) + R(-.3, .3); } };
  SMOKE.flash = (x, y, z) => { const i = fw++ % 160; fpos[i * 3] = x; fpos[i * 3 + 1] = y; fpos[i * 3 + 2] = z; fage[i] = 0; };
  ANIM.push(dt => { for (let i = 0; i < N; i++){ if (age[i] > 12){ if (age[i] < 99){ pos[i * 3 + 1] = -500; age[i] = 99; } continue; } age[i] += dt; const d = Math.exp(-age[i] * .5); pos[i * 3] += vel[i * 3] * dt * d + .25 * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt * d; }
    geo.attributes.position.needsUpdate = true; for (let i = 0; i < 160; i++){ if (fage[i] < 9){ fage[i] += dt; if (fage[i] > .09){ fpos[i * 3 + 1] = -500; fage[i] = 9; } } } fgeo.attributes.position.needsUpdate = true; });
}
function gunSound(n = 1, dist = 30, big = false){ if (!soundOn || !ensureAudio()) return; const t0 = actx.currentTime, vol = Math.min(.9, 14 / (dist + 10)) * (big ? 1.6 : 1);
  for (let k = 0; k < Math.min(n, 14); k++){ const len = actx.sampleRate * (big ? .9 : .35), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * (big ? .18 : .09)));
    const s = actx.createBufferSource(); s.buffer = buf; const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = (big ? 600 : 1800) / (1 + dist / 120); const gn = actx.createGain(); gn.gain.value = vol * (n > 1 ? .45 : 1); s.connect(lp); lp.connect(gn); gn.connect(master); s.start(t0 + (n > 1 ? Math.random() * .35 : 0) + dist / 340); } }
/* the enlarged cantonment: four new barracks, the magazine, the hospital tents and the musketry butts */
const A2N0 = scene.children.length, A2M = campMark();
{
  const B4 = [[-200, -80, 'The Third Company’s Barracks'], [-174, -80, 'The Fourth Company’s Barracks'], [-148, -80, 'The Grenadier Company’s Barracks'], [-122, -80, 'The Jäger Company’s Barracks']];
  if (CAMP.barrack) B4.forEach(([x, z, n]) => CAMP.barrack(x, z, n));
  { const g = grp(-192, 7, 0, 0); B(8, 3.2, 6, M.stone, 0, 0, 0, g, true); const r = prism(7, 1.6, 8.6, M.snowCap); r.position.y = 3.2; g.add(r); B(1.4, 2.2, .1, M.doorWood || M.darkwood, 0, 0, 3.02, g); addColObj(g);
    hot(-192, 11.5, 'The Powder Magazine', 'Stone-walled, sunk a sazhen into the ground and roofed with turf under the snow: forty barrels of powder, a hundred thousand cartridges, and a sentry at the door day and night with orders to shoot anyone carrying a pipe.', { r: 3 }); }
  const canvas = mat('#e8e2d0', { roughness: 1, side: THREE.DoubleSide });
  for (const x of [-192, -183, -174]){ const r = prism(5, 3, 7, canvas); r.position.set(x, 0, -32); r.rotation.y = PI / 2; scene.add(r); addCol(x - 2.5, x + 2.5, -35.5, -28.5); }
  B(.1, 6.4, .1, M.darkwood, -183, 0, -27.6); plane(1.2, .8, mat('#ffffff', { roughness: .8, side: THREE.DoubleSide, map: canvasTex(64, 44, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c02020'; g.fillRect(26, 6, 12, 32); g.fillRect(14, 16, 36, 12); }) }), -182.4, 5.8, -27.6, 0);
  hot(-183, -26.5, 'The Hospital Tents', 'Three tents of the regimental surgeon, with stoves, straw pallets and a smell of vinegar. In winter quarters the enemies are fever, frostbite and the vodka-seller; the surgeon has lost more men to all three than the battalion has lost to the French.', { r: 3 });
  const bank = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 20), M.snow); bank.position.set(-202, 1.5, -12); scene.add(bank); addCol(-204, -200, -22, -2);
  for (let k = 0; k < 6; k++){ const z = -20 + k * 3.2; B(.12, 1.2, .12, M.darkwood, -199.2, 0, z); const tg = plane(1.0, 1.4, mat('#ffffff', { roughness: .9, side: THREE.DoubleSide, map: canvasTex(48, 64, (g, w, h) => { g.fillStyle = '#e8e0c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(24, 22, 10, 0, PI * 2); g.fill(); g.fillRect(10, 32, 28, 30); }) }), -199.1, 1.9, z, PI / 2); }
  hot(-175, -12, 'The Musketry Butts', 'A bank of snow-covered earth and a row of targets painted as French grenadiers. Thirty paces for the recruits; a hundred for the men who have learned to load in twenty seconds.', { r: 3 });
}
campShift(A2M, true); mergeStatic(A2N0);
/* the battalion in instanced figures: four companies at drill, sentries, pickets and men at their ease */
G.army = G.army || {};
function ensureArmy(){ const a = G.army; if (a.men === undefined){ Object.assign(a, { cmd: false, men: 412, drill: 35, morale: 62, disc: 55, offs: [], pickets: false, threat: 0, won: 0, lost: 0, battles: 0, threatDay: 0 }); } }
ensureArmy();
const ARMY = { crowd: new Crowd(isTouch ? 168 : 240, { musket: true }), comps: [], idle: [], sentries: [], pickets: [], butts: [], lead: false, order: null, orderT: 0 };
{ const C = ARMY.crowd, coat = '#6a6c5c', grenC = '#4a5a3a';
  const PER = isTouch ? 32 : 48;
  for (let c = 0; c < 4; c++){ const ids = []; for (let k = 0; k < PER; k++) ids.push(C.add(c === 2 ? grenC : coat, '#d8d4c4', c === 3 ? '#2a3a2a' : '#1a1a1a')); const home = [-186 + c * 24 + CAMP.dx, -56 + CAMP.dz];
    ARMY.comps.push({ ids, cx: home[0], cz: home[1], f: 0, form: 'column', home, step: rnd() * 6, phase: c % 3, tx: home[0], tz: home[1], name: ['First', 'Second', 'Grenadier', 'Jäger'][c] }); }
  const N = C.max - 4 * PER; const ni = Math.floor(N * .4), ns = Math.floor(N * .15), np = 12, nb = N - ni - ns - np;
  for (let k = 0; k < ni; k++){ const id = C.add(coat, '#d8d4c4', '#1a1a1a'), g = k % 5, a = (k / 5 | 0) / Math.ceil(ni / 5) * PI * 2, gx = -195 + g * 21 + CAMP.dx, gz = -69 + CAMP.dz; ARMY.idle.push({ id, x: gx + Math.cos(a) * 1.8, z: gz + Math.sin(a) * 1.8, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
  for (let k = 0; k < ns; k++){ const id = C.add(coat, '#d8d4c4', '#1a1a1a'); ARMY.sentries.push({ id, u: rnd(), sp: .006 + rnd() * .004 }); }
  for (let k = 0; k < np; k++){ const id = C.add(coat, '#d8d4c4', '#1a1a1a'); ARMY.pickets.push({ id, k }); }
  for (let k = 0; k < nb; k++){ const id = C.add(coat, '#d8d4c4', '#1a1a1a'); ARMY.butts.push({ id, z: -19 + (k % 6) * 3.2 + R(-.4, .4) + CAMP.dz, x: -170 - (k / 6 | 0) * 1.2 + CAMP.dx, t: rnd() * 8 }); }
  for (let k = 0; k < 5; k++){ const fx = -195 + k * 21 + CAMP.dx, fz = -69 + CAMP.dz; const f = grp(fx, fz, 0, 0); for (let j = 0; j < 5; j++){ const l = rod(.08, 1.2, M.darkwood, Math.cos(j) * .3, .1, Math.sin(j) * .3, f, 'x'); l.rotation.y = j; } const em = B(.6, .25, .6, mat('#ff7a2a', { emissive: '#ff5a1a' }), 0, .05, 0, f); pointLight(fx, 1.0, fz, .7, 9, '#ff9a4a'); }
}
const PICKET_POS = [[SX - 26, 23], [SX - 26, -6], [SX - 26, 60], [KAM.x + 6, 128]];
const PERIM = (u => { const { x0, x1, z0, z1 } = CAMP, w = x1 - x0 - 3, h = z1 - z0 - 3, L = 2 * (w + h); let d = (u % 1) * L; if (d < w) return [x0 + 1.5 + d, z0 + 1.5, PI / 2]; d -= w; if (d < h) return [x1 - 1.5, z0 + 1.5 + d, 0]; d -= h; if (d < w) return [x1 - 1.5 - d, z1 - 1.5, -PI / 2]; d -= w; return [x0 + 1.5, z1 - 1.5 - d, PI]; });
const DRILLSEQ = [['column', 9, 'march'], ['line', 9, 'halt'], ['line', 4, 'aim'], ['line', 3, 'fire'], ['column', 9, 'march'], ['square', 10, 'halt'], ['line', 6, 'halt'], ['column', 6, 'halt']];
function compTarget(c){ return ARMY.lead ? [c.tx, c.tz] : [c.cx, c.cz]; }
ANIM.push(dt => { const C = ARMY.crowd; const near = BATTLE.on ? false : Math.hypot(px - CAMP.cx, pz - CAMP.cz) < 230 || Math.hypot(px - SX, pz - 20) < 130;
  if (BATTLE.on){ return; } C.setVisible(near && !CINE.on || (CINE.on && CINE.army)); if (!near && !(CINE.on && CINE.army)) return;
  const P = C.p;
  /* the companies */
  for (const c of ARMY.comps){ let form = c.form, pose = 0, moving = false;
    if (ARMY.lead){ const o = ARMY.order; form = o ? o.form : 'line'; c.f += (Math.atan2(Math.sin(ARMY.face - c.f), Math.cos(ARMY.face - c.f))) * Math.min(1, dt * 2); const k = ARMY.comps.indexOf(c);
      const tgt = o && o.charge && ARMY.orderT > 1 ? [c.tx + Math.sin(ARMY.face) * Math.min(13, (ARMY.orderT - 1) * 4), c.tz + Math.cos(ARMY.face) * Math.min(13, (ARMY.orderT - 1) * 4)] : [c.tx, c.tz];
      const dx = tgt[0] - c.cx, dz = tgt[1] - c.cz, d = Math.hypot(dx, dz); if (d > .2){ const st = Math.min(d, (o && o.charge ? 4 : 1.4) * dt); c.cx += dx / d * st; c.cz += dz / d * st; moving = true; }
      if (o && o.aim && ARMY.orderT > .8 && ARMY.orderT < 3.2) pose = 1; if (o && o.present) pose = 2;
      if (o && o.fire && !o['fired' + k] && ARMY.orderT > 2.2 + k * .35){ o['fired' + k] = true; const n = c.ids.length; for (let j = 0; j < n; j += 3){ const q = P[c.ids[j]]; SMOKE.puff(q.x + Math.sin(c.f) * 1.4, 1.5, q.z + Math.cos(c.f) * 1.4, 1, Math.sin(c.f) * 2, Math.cos(c.f) * 2); SMOKE.flash(q.x + Math.sin(c.f) * 1.4, 1.5, q.z + Math.cos(c.f) * 1.4); } gunSound(10, Math.hypot(c.cx - px, c.cz - pz)); } }
    else { c.step += dt; const [sf, dur, act] = DRILLSEQ[c.phase]; if (c.step > dur){ c.step = 0; c.phase = (c.phase + 1) % DRILLSEQ.length; if (DRILLSEQ[c.phase][2] === 'march'){ c.leg = !c.leg; } } form = sf;
      if (act === 'march'){ const tz = c.home[1] + (c.leg ? 12 : -10), dz = tz - c.cz; c.f += (Math.atan2(Math.sin((dz > 0 ? 0 : PI) - c.f), Math.cos((dz > 0 ? 0 : PI) - c.f))) * Math.min(1, dt * 1.5); if (Math.abs(dz) > .3){ c.cz += Math.sign(dz) * Math.min(Math.abs(dz), 1.3 * dt); moving = true; } }
      else { const fx = c.home[1] > -60 ? PI : 0; c.f += Math.atan2(Math.sin(PI - c.f), Math.cos(PI - c.f)) * Math.min(1, dt * 1.2); }
      if (act === 'aim') pose = 1; if (act === 'fire'){ pose = 1; if (!c.fired && c.step > .5){ c.fired = true; const n = c.ids.length; for (let j = 0; j < n; j += 3){ const q = P[c.ids[j]]; SMOKE.puff(q.x + Math.sin(c.f) * 1.4, 1.5, q.z + Math.cos(c.f) * 1.4, 1, Math.sin(c.f) * 2, Math.cos(c.f) * 2); } gunSound(8, Math.hypot(c.cx - px, c.cz - pz)); } } else c.fired = false; }
    const S = FORM.slots(form, c.ids.length);
    c.ids.forEach((id, j) => { const q = P[id], s = S[j], [wx, wz] = FORM.world(c.cx, c.cz, c.f, s); const dx = wx - q.x, dz = wz - q.z, d = Math.hypot(dx, dz);
      if (d > 30){ q.x = wx; q.z = wz; } else if (d > .05){ const st = Math.min(d, (d > 1 ? 2.6 : 1.4) * dt); q.x += dx / d * st; q.z += dz / d * st; }
      const mv = d > .15 || moving; q.mv = mv ? .8 : 0; if (mv) q.ph += dt * 6.4; const fr = c.f + (s[2] || 0); q.ry = mv && d > .6 ? Math.atan2(dx, dz) : fr; q.pose = pose === 1 ? 1 : 0; q.y = 0; q.vis = true; }); }
  /* at their ease, on sentry, on picket, at the butts */
  for (const m of ARMY.idle){ const q = P[m.id]; q.x = m.x; q.z = m.z; q.ry = m.ry; q.mv = 0; q.pose = 0; q.vis = true; }
  for (const s of ARMY.sentries){ s.u += s.sp * dt; const [x, z, r] = PERIM(s.u); const q = P[s.id]; q.x = x; q.z = z; q.ry = r; q.mv = .7; q.ph += dt * 5; q.vis = true; }
  for (const p of ARMY.pickets){ const q = P[p.id]; if (G.army.pickets){ const [x, z] = PICKET_POS[p.k % PICKET_POS.length], a = (p.k / PICKET_POS.length | 0) * 2.1; q.x = x + Math.cos(a) * 1.6; q.z = z + Math.sin(a) * 1.6; q.ry = Math.atan2(Math.cos(a), Math.sin(a)) + PI; q.mv = 0; q.vis = true; } else { q.x = CAMP.gate[0] - 3 - (p.k % 6) * 1.0; q.z = 16 + (p.k / 6 | 0); q.ry = 0; q.mv = 0; q.vis = true; } q.pose = 0; }
  for (const b of ARMY.butts){ const q = P[b.id]; q.x = b.x; q.z = b.z; q.ry = -PI / 2; b.t -= dt; q.pose = b.t < 2 ? 1 : 0; q.mv = 0; if (b.t <= 0){ b.t = R(6, 12); SMOKE.puff(q.x - 1.5, 1.5, q.z, 2, -2, 0); SMOKE.flash(q.x - 1.5, 1.5, q.z); if (Math.hypot(q.x - px, q.z - pz) < 90) gunSound(1, Math.hypot(q.x - px, q.z - pz)); } q.vis = true; }
  if (ARMY.lead) ARMY.orderT += dt;
  C.update(); });
/* training: the Count drills the battalion himself */
const DRILL_ORDERS = {
  column: { form: 'column', label: 'Form column of companies', say: 'Column of companies! By the right, quick march!' },
  line: { form: 'line', label: 'Deploy into line', say: 'Deploy into line! On the Grenadiers, dress!' },
  square: { form: 'square', label: 'Form square against cavalry', say: 'Cavalry on the right! Form square!' },
  skirmish: { form: 'skirmish', label: 'Extend into skirmish order', say: 'Jägers, extend! Skirmish order!' },
  present: { form: 'line', present: true, label: 'Present arms', say: 'Battalion! Present… arms!' },
  volley: { form: 'line', aim: true, fire: true, label: 'Load with blank and fire a volley by companies', say: 'Make ready! Present! Fire!' },
  charge: { form: 'column', charge: true, label: 'Charge with the bayonet (at the trot, for practice)', say: 'Bayonets! At the trot… charge! Ura!' } };
function startLeadDrill(){ ensureArmy(); ARMY.lead = true; ARMY.face = 0; const bx = -150, bz = -41; px = bx; pz = bz; yaw = yawTo(0, -1); pitch = -.02; feetY = 0; camY = 1.62; if (typeof guardsTeleport === 'function') guardsTeleport();
  ARMY.face = 0; ARMY.comps.forEach((c, k) => { c.tx = -186 + k * 24 + 6; c.tz = -62; }); ARMY.order = { ...DRILL_ORDERS.line }; ARMY.orderT = 0; ARMY.drilled = 0;
  toast('The drums beat the assembly. Four companies come out of their barracks at the double and fall in on the drill ground facing you: the battalion awaits your word of command. (Press U for your orders.)'); setTimeout(armyPanel, 900); }
function drillOrder(k){ const o = DRILL_ORDERS[k]; ARMY.order = { ...o }; ARMY.orderT = 0; ARMY.drilled = (ARMY.drilled || 0) + 1; const a = G.army;
  const skill = a.drill / 100, botch = rnd() > .45 + skill * .5, who = pick(['Second', 'Fourth', 'Third', 'Jäger', 'First']);
  toast(`<i>“${o.say}”</i> ${botch ? `The ${who} Company is slow and ragged, and the Sergeant-Major’s voice can be heard in Kaluga.` : 'The battalion executes it smartly, and the officers exchange looks of satisfaction.'}`);
  a.drill = clamp(a.drill + (botch ? 1.5 : 3), 0, 100); a.disc = clamp(a.disc + .6, 0, 100); if (k === 'charge') a.morale = clamp(a.morale + 1, 0, 100);
  if (botch && rnd() < .3) armyOffence(true); save(); }
function endLeadDrill(){ ARMY.lead = false; ARMY.order = null; ARMY.comps.forEach(c => { c.step = 0; c.phase = 0; }); const n = ARMY.drilled || 0; G.army.morale = clamp(G.army.morale + Math.min(4, n * .5), 0, 100); logE(`The Count dismisses the battalion after ${n} evolutions. The men go back to their barracks talking of nothing else: the master drilled them himself.`); save(); }
/* discipline: offences in the battalion, and the same justice the master gives the village */
const SOLDIER_N = ['Private Fedot Kuzin', 'Private Arkhip Lapin', 'Private Semyon Gorbunov', 'Private Yakov Shilov', 'Corporal Ilya Bakhtin', 'Private Mitrofan Ostrov', 'Private Gavrila Pyzhov', 'Private Kondraty Voronin', 'Drummer Lavrenty Sych', 'Private Avdei Tolokonnikov', 'Private Prokhor Lyamin', 'Private Spiridon Kashin'];
const SOFF = { drunk: ['drunkenness on guard', 'was found drunk at his post by the officer of the watch'], sleep: ['sleeping on picket', 'was found asleep on picket on the Kaluga road, with his musket in the snow'], insol: ['insolence to a sergeant', 'struck back at his sergeant on the drill ground before the whole company'], hens: ['plundering the village', 'was caught carrying off two hens and a sack of meal from a cottage in the Lower End'], awol: ['absence without leave', 'was absent from roll-call for two nights, and found at a tavern on the Medyn road'], sold: ['selling cartridges', 'sold a packet of cartridges to a pedlar for vodka'], drill: ['a botched drill', 'dropped his musket in the master’s presence on the drill ground, and laughed'] };
function armyOffence(drill){ const a = G.army; const kind = drill ? 'drill' : pick(Object.keys(SOFF).filter(k => k !== 'drill')), who = pick(SOLDIER_N); if (a.offs.some(o => o.who === who)) return; a.offs.push({ who, kind, day: G.day }); logE(`Sergeant-Major Kuzma Ryabov reports that ${who} ${SOFF[kind][1]}.`, !!drill); }
function armyScene(o, kind){ const cx = -142 + CAMP.dx, cz = -54 + CAMP.dz, S = []; ARMY.comps.forEach((c, k) => { c.tx = cx + [0, 16, 0, -16][k]; c.tz = cz + [-16, 0, 16, 0][k]; c.cx = c.tx; c.cz = c.tz; c.f = [0, -PI / 2, PI, PI / 2][k]; });
  const was = ARMY.lead, wasO = ARMY.order; ARMY.lead = true; ARMY.order = { form: 'line', present: true }; ARMY.face = 0; ARMY.comps.forEach((c, k) => { c.f = [0, -PI / 2, PI, PI / 2][k]; });
  const off = tmpFig({ coat: '#6a6c5c', legs: 'boots', hat: 'cap', belts: true }, cx, cz + 1, 0); const sg = tmpFig(SGTLOOK, cx + 1.8, cz - .4, -PI / 3); const dr = tmpFig({ ...GUARDLOOK, coat: '#6a6c5c', musket: false }, cx - 3, cz - 2, PI / 4);
  const lord = tmpFig({ coat: '#1e3a28', legs: 'boots', hat: 'bicorne', epaulettes: true, sash: '#c8a040', hair: '#9a9a9a' }, cx, cz - 9, 0);
  CINE.army = true; const SENT = { reprimand: 'is reprimanded before the assembled battalion', fine: 'loses a month’s pay, which goes to the company’s mess', rods: 'is sentenced to the rods before the battalion, as the Military Articles prescribe', confine: 'is marched off to three days in the guardhouse cellar on bread and water', shame: 'is stood at the shame post with his coat turned inside out and his offence chalked on a board', line: 'is struck off the battalion’s rolls and sent under escort to a line regiment, for twenty-five years', exile: 'is handed over to the governor’s officers, to be sent to Siberia' };
  playCinema([
    shot(5, [cx + 2, 17, cz + 36], [cx, 12, cz + 26], [cx, 1, cz], null, '<b>The drill ground of the cantonment</b><br>The battalion is formed in hollow square, facing inwards, to hear a sentence.', { fadeIn: true, start: () => drumRoll(4) }),
    shot(5, [cx + 4, 1.8, cz + 6], [cx + 2.5, 1.7, cz + 4], [cx, 1.5, cz], null, `${o.who}, for ${SOFF[o.kind][0]}. The Sergeant-Major reads out the charge; the Count confirms the sentence.`),
    shot(4.5, [cx - 6, 2.4, cz - 12], [cx - 4, 2.2, cz - 11], [cx, 1.6, cz], null, 'The drums roll. Two hundred men stand in the snow without moving.', { fadeOut: true }),
    { dur: 4.6, black: true, cap: `${o.who} ${SENT[kind]}. The battalion marches back to quarters in silence. “He brought it on himself,” the men say that night. “The master is strict, but he is just.”` }
  ], () => { CINE.army = false; ARMY.lead = was; ARMY.order = wasO; ARMY.comps.forEach(c => { c.cx = c.home[0]; c.cz = c.home[1]; c.f = 0; }); }); }
function judgeSoldier(idx){ const a = G.army, o = a.offs[idx]; if (!o) return;
  const done = (kind, dd, dm, men, msg) => { a.offs.splice(a.offs.indexOf(o), 1); a.disc = clamp(a.disc + dd, 0, 100); a.morale = clamp(a.morale + dm, 0, 100); a.men -= men || 0; logE(msg); save(); if (kind) setTimeout(() => armyScene(o, kind), 60); };
  openNote({ title: `${o.who}: ${SOFF[o.kind][0][0].toUpperCase() + SOFF[o.kind][0].slice(1)}`, text: `Sergeant-Major Kuzma Ryabov reports that ${o.who} ${SOFF[o.kind][1]}. The man stands before you bare-headed between two corporals. The Military Articles of Peter the Great allowed a commander to punish such offences on his own authority; the battalion knows the offence is proven, and is waiting to see what you will do.`,
    stats: () => `<b>Discipline</b><span>${Math.round(a.disc)}</span><b>Morale</b><span>${Math.round(a.morale)}</span>`,
    choices: () => [
      { label: 'Pardon him, with a warning', fn: () => done(null, -3, 1, 0, `${o.who} is pardoned with a warning. The Sergeant-Major says nothing, eloquently.`) },
      { label: 'Reprimand him before the battalion', fn: () => done('reprimand', 2, 0, 0, `${o.who} is reprimanded before the battalion.`) },
      { label: 'Stop a month’s pay', fn: () => done('fine', 3, -.5, 0, `${o.who} loses a month’s pay.`) },
      { label: 'Order the rods, before the battalion', fn: () => done('rods', 6, -1, 0, `${o.who} is sentenced to the rods before the battalion.`) },
      { label: 'Confine him three days in the guardhouse cellar', fn: () => done('confine', 4, -.5, 0, `${o.who} is confined for three days on bread and water.`) },
      { label: 'Stand him at the shame post', fn: () => done('shame', 3, 0, 0, `${o.who} stands an afternoon at the shame post.`) },
      { label: 'Send him to a line regiment, out of turn', fn: () => done('line', 8, -2, 1, `${o.who} is sent under escort to a line regiment.`) },
      { label: 'Petition the governor to send him to Siberia', fn: () => done('exile', 10, -4, 1, `${o.who} is handed over to the governor for exile to Siberia.`) }] }); }
/* rebels: runaways, deserters and French stragglers in the Ugra valley */
{ const _ro = rollover; rollover = function(){ _ro(); ensureArmy(); const a = G.army;
    if (rnd() < (100 - a.disc) / 100 * .45) armyOffence();
    a.drill = clamp(a.drill - .4, 0, 100); if (a.men < 412) a.men = Math.min(412, a.men + 3); a.morale = clamp(a.morale + (60 - a.morale) * .05, 0, 100);
    if (!a.threat && G.day >= 3 && (G.day - (a.lastBattle || 0)) > 4 && rnd() < .35){ a.threat = Math.round(R(90, 130)); a.threatDay = G.day; logE('News from the Ugra: a band of runaway serfs, deserters and French stragglers has burned a neighbour’s home farm and dug in on the hill above the ford. They have muskets, a captured gun and mounted men, and they are said to be boasting that Severskoye is next. (Press U to call out the battalion.)'); }
    else if (a.threat){ a.threat = Math.min(200, a.threat + 4); const since = G.day - a.threatDay;
      if (since >= 2 && rnd() < .5){ if (a.pickets){ const lost = Math.round(R(0, 3)); a.men -= lost; a.threat = Math.max(30, a.threat - 15); a.morale = clamp(a.morale + 2, 0, 100); logE(`A raiding party of rebels comes up the Kaluga road in the night, and runs into the battalion’s pickets at the village gate. A sharp exchange of fire, and the raiders are gone into the dark${lost ? `, leaving ${lost === 1 ? 'one militiaman' : lost + ' militiamen'} wounded` : ''}. The village sleeps safe, and knows whom to thank.`); allMood(2); }
        else { const g = Math.min(G.grain, R(8, 16)); G.grain -= g; allMood(-4); a.morale = clamp(a.morale - 4, 0, 100); logE(`Rebels raid the Lower End in the night: ${g.toFixed(0)} chetverts of rye taken from the threshing barn and two horses driven off. The village asks, not loudly, where the master’s soldiers were.`); } } }
    save(); }; }
/* the battalion's own commander, and the panel of orders */
function armyPanel(){ if (!started || mapOpen || ledgerOpen || CINE.on || BATTLE.on) return; if (noteOpen){ if (curNote && curNote.mustChoose) return; closeNote(); } ensureArmy(); const a = G.army;
  if (ARMY.lead){ openNote({ title: 'The Battalion on the Drill Ground', text: 'Four companies stand in the snow, facing you, waiting for the word of command. Every order well given and well executed makes them a better battalion; every botched evolution will find its way into the Sergeant-Major’s report.', stats: () => `<b>Drill</b><span>${Math.round(a.drill)}</span><b>Evolutions today</b><span>${ARMY.drilled || 0}</span>`,
      choices: () => [...Object.keys(DRILL_ORDERS).map(k => ({ label: DRILL_ORDERS[k].label, fn: () => { drillOrder(k); } })), { label: 'Dismiss the battalion', fn: endLeadDrill }] }); return; }
  openNote({ title: 'The Third Battalion of the Kaluga Militia', text: a.cmd ? `Raised from the serfs of Severskoye and its neighbours in August, under the Emperor’s manifesto, and now under your own command: the Governor’s commission hangs framed in your study. Colonel Shcherbatov acts as your second; Sergeant-Major Kuzma Ryabov keeps the rolls. ${a.threat ? `<br><br><b>Rebels in the Ugra valley:</b> some ${a.threat} men dug in at the burned farm above the ford.` : ''}` : 'The battalion is quartered on your land and fed from your granary, but it is the Colonel’s. The Governor’s commission naming you its chief arrived last week; you have only to take it up.',
    stats: () => `<b>Strength</b><span>${a.men} men, four guns, a sotnia of Cossacks</span><b>Drill</b><span>${Math.round(a.drill)}</span><b>Discipline</b><span>${Math.round(a.disc)}</span><b>Morale</b><span>${Math.round(a.morale)}</span><b>Pickets</b><span>${a.pickets ? 'On the village roads' : 'Not posted'}</span><b>Battles</b><span>${a.won} won, ${a.lost} lost</span>`,
    choices: () => !a.cmd ? [{ label: 'Take command of the battalion', fn: () => { a.cmd = true; logE('The Count rides into the cantonment with the Governor’s commission. The battalion is paraded, the commission is read, and two hundred and forty voices shout “Ura!” The Colonel, who is sixty-three and has gout, is visibly relieved.'); save(); armyPanel(); } }] : [
      { label: 'Go to the drill ground and drill the battalion yourself', fn: startLeadDrill },
      { label: 'Musketry practice at the butts (powder and ball: 4 roubles)', disabled: () => G.treasury < 4 || a.musketry === G.day, fn: () => { G.treasury -= 4; a.musketry = G.day; a.drill = clamp(a.drill + 4, 0, 100); ARMY.butts.forEach(b => { b.t = rnd() * 2; }); px = -164; pz = -12; yaw = yawTo(-1, 0); feetY = 0; camY = 1.62; toast('Company by company the battalion fires at the butts. The French grenadiers painted on the targets suffer terribly.'); save(); } },
      { label: 'A mock battle on the Ugra (exercise, blank cartridge)', fn: () => BATTLE.start({ exercise: true }) },
      { label: a.threat ? `March out against the rebels at the burned farm (${a.threat} men)` : 'March out against the rebels (none reported)', disabled: () => !a.threat, fn: () => BATTLE.start({}) },
      { label: a.pickets ? 'Withdraw the pickets from the village roads' : 'Post pickets on the village roads', fn: () => { a.pickets = !a.pickets; toast(a.pickets ? 'Pickets of three men go out to the village gates and the Kamenka road, with orders to challenge everyone after dark.' : 'The pickets come in.'); save(); } },
      { label: a.offs.length ? `Hear the Sergeant-Major’s report (${a.offs.length} offence${a.offs.length > 1 ? 's' : ''})` : 'Hear the Sergeant-Major’s report (nothing to report)', disabled: () => !a.offs.length, fn: () => openNote({ title: 'The Sergeant-Major’s Report', text: 'Kuzma Ryabov comes to attention and reads from his book.', choices: () => a.offs.map((o, k) => ({ label: `${o.who}: ${SOFF[o.kind][0]}`, fn: () => judgeSoldier(k) })) }) },
      { label: 'An extra ration of vodka and meat for the battalion (20 roubles)', disabled: () => G.treasury < 20, fn: () => { G.treasury -= 20; a.morale = clamp(a.morale + 8, 0, 100); logE('An extra ration of vodka and fresh meat for the whole battalion, with the master’s compliments. The cantonment sings until midnight.'); save(); } },
      { label: 'Review the battalion', fn: () => playScene('review', -1) }] }); }
addEventListener('keydown', e => { if (e.code === 'KeyU' && started && !mapOpen && !ledgerOpen && !CINE.on && !BATTLE.on) armyPanel(); });
{ const b = document.createElement('button'); b.id = 'armyBtn'; b.textContent = 'Army'; $('btns').insertBefore(b, $('sabreBtn')); b.addEventListener('click', e => { e.stopPropagation(); armyPanel(); }); }
{ const _aw = applyWorld; applyWorld = function(){ _aw(); G.army = G.army || {}; ensureArmy(); }; }
