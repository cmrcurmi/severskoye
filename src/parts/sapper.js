/* ------------------------------------------------------------------ breaking into the enemy's camps, and wrecking them from within and from below
   CAMPS[k].sneak: over the back palisade unseen; the sentries see him if he lingers near them (c.seen), and then it is the alarm.
   The gate can be blown in with a petard (the segment is opened, and rebuilt in three days).
   Inside (sneak, cloak or after their party is beaten): the tents burn one after another and the fire runs on to the forage; the horse lines are cut and the garrison runs after the horses; the water casks are fouled and men sicken for days.
   G.sap[k]: a mine gallery dug from a hidden sap head outside the camp: st 'none' | 'dig' | 'ready' | 'charged' | 'spent', len and need in metres; the enemy may hear the picks and blow it in. Charged and fired, it lifts the middle of their camp. */
const SAP = { fuse: [], cr: {}, sp: {}, wall: {}, prop: {} };
function ensureSap(k){ G.sap = G.sap || {}; return G.sap[k] = fillIn(G.sap[k] || {}, { st: 'none', len: 0, need: 100, day: -99, boom: -99, heard: 0 }); }
function sabX(k){ return fillIn(ensureSab(k), { tents: -99, horses: -99, water: -99, sick: -99, gate: -99 }); }
const sapOK = k => !BATTLE.on && !G.captive && !(typeof SPYM !== 'undefined' && SPYM.on) && FACT[k].st.str >= 25 && ensureOwn()[k] !== 'P' && G.day - (FACT[k].st.taken ?? -99) >= 8;
const sapIn = k => { const C = CAMPS[k], F = FACT[k]; return sapOK(k) && Math.hypot(px - F.x, pz - F.z) < C.R + 4 && (C.dis || C.sneak || C.calm > 0); };
const sapName = k => FACT[k].name.replace('The ', 'the ');
function sapFuse(t, x, z, fn, spark = true){ SAP.fuse.push({ t, x, z, fn, spark }); }
ANIM.push(dt => { for (let i = SAP.fuse.length - 1; i >= 0; i--){ const f = SAP.fuse[i]; f.t -= dt; if (f.spark && rnd() < dt * 6) SMOKE.flash(f.x + R(-.3, .3), floorH(f.x, f.z) + .3, f.z + R(-.3, .3)); if (f.t <= 0){ SAP.fuse.splice(i, 1); f.fn(); } } });

for (const k of ['french', 'poles', 'wolf']){ const C = CAMPS[k], F = FACT[k], RS = RAID.spots[k];
  const free = (x, z, r) => !agentBlocked(x, z, 0, r) && !agentBlocked(x, z, 2, r) && Object.values(RS).every(p => Math.hypot(p[0] - x, p[1] - z) > r + 4);
  const spot = (r0, r1, a0, rr) => { for (let j = 0; j < 80; j++){ const a = a0 + j * 2.39, r = r0 + (r1 - r0) * ((j * .37) % 1), x = F.x + Math.cos(a) * r, z = F.z + Math.sin(a) * r; if (free(x, z, rr)) return [x, z]; } return [F.x + Math.cos(a0) * r0, F.z + Math.sin(a0) * r0]; };
  const P = SAP.prop[k] = {}, canv = mat('#e2dcc8', { roughness: 1, side: THREE.DoubleSide }), burnt = mat('#2a2622', { roughness: 1, side: THREE.DoubleSide }), wood = M.darkwood || mat('#4a3a2a');
  /* a line of tents */
  { const [x, z] = P.tents = spot(C.R * .35, C.R * .75, 2, 6), y = C.h(x, z), a = Math.atan2(z - F.z, x - F.x); P.tentM = [];
    for (let i = 0; i < 4; i++){ const tx = x + Math.cos(a + PI / 2) * (i - 1.5) * 3, tz = z + Math.sin(a + PI / 2) * (i - 1.5) * 3, m = prism(2.4, 1.8, 3, canv); m.position.set(tx, C.h(tx, tz), tz); m.rotation.y = -a; m.userData.dynamic = true; scene.add(m); P.tentM.push(m); addCol(tx - 1.1, tx + 1.1, tz - 1.1, tz + 1.1, -100, 1.8); }
    P.canv = canv; P.burnt = burnt; }
  /* the horse lines: posts, a rope, five horses */
  { const [x, z] = P.horses = spot(C.R * .4, C.R * .8, 5, 7), y = C.h(x, z), a = Math.atan2(z - F.z, x - F.x) + PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    for (const s of [-6, 6]) cyl(.08, .1, 1.4, wood, x + ca * s, C.h(x + ca * s, z + sa * s) + .7, z + sa * s);
    const rope = B(12, .03, .03, mat('#8a7a5a'), x, y + 1.3, z); rope.rotation.y = -a;
    P.horseM = []; for (let i = 0; i < 5; i++){ const hx = x + ca * (i - 2) * 2.3 - sa * 1.4, hz = z + sa * (i - 2) * 2.3 + ca * 1.4, h = bkHorseMesh(['#5a3a24', '#2a2018', '#7a5434', '#8a7a6a', '#4a3020'][i]); h.position.set(hx, C.h(hx, hz), hz); h.rotation.y = Math.atan2(-sa, ca); h.userData.ry = h.rotation.y; h.userData.dynamic = true; scene.add(h); P.horseM.push({ m: h, x: hx, z: hz }); } }
  /* the water casks on a cart */
  { const [x, z] = P.water = spot(C.R * .2, C.R * .6, 7, 3), y = C.h(x, z); B(2.6, .12, 1.4, wood, x, y + .7, z); for (const s of [-1, 1]) cyl(.42, .42, .1, wood, x, y + .42, z + .75 * s).rotation.x = PI / 2;
    for (let i = 0; i < 3; i++) cyl(.32, .32, .8, mat('#6a4a2a'), x - .8 + i * .8, y + 1.16, z); addCol(x - 1.3, x + 1.3, z - .8, z + .8, -100, 1.6); }

  const act = (key, label, title, fn) => hotspots.push({ pos: () => sapIn(k) && G.day - sabX(k)[key] > 3 ? { x: P[key][0], z: P[key][1] } : null, r: 3.6, label, title, direct: () => fn() });
  const alarmIn = s => setTimeout(() => { if (!(C.calm > 0) && !C.lv && Math.hypot(px - F.x, pz - F.z) < C.R + 120){ C.dis = C.sneak = false; campAlarm(C); } }, s * 1000);
  const catchNear = (x, z) => { /* the fire runs on to anything that burns within reach */ const S = sabX(k), f = RS.forage; if (f && G.day - S.forage > 3 && Math.hypot(f[0] - x, f[1] - z) < 22) sapFuse(9, f[0], f[1], () => { if (G.day - sabX(k).forage <= 3) return; sabX(k).forage = G.day; fireAt(f[0] + 1, f[1] + 1, 1.6, 150); F.st.str = Math.max(15, Math.round(F.st.str * .92)); F.st.mor = clamp(F.st.mor - 8, 0, 100); logE(`The fire runs on to the forage of ${sapName(k)}.`); }, false);
    const tn = P.tents; if (G.day - S.tents > 3 && Math.hypot(tn[0] - x, tn[1] - z) < 22) sapFuse(10, tn[0], tn[1], () => burnTents(true), false); };
  const burnTents = spread => { const S = sabX(k); if (G.day - S.tents <= 3) return; S.tents = G.day; P.tentM.forEach((m, i) => sapFuse(i * 2.5 + .1, m.position.x, m.position.z, () => { fireAt(m.position.x, m.position.z, 1.3, 90); m.material = P.burnt; m.scale.y = .35; }, false));
    F.st.str = Math.max(15, Math.round(F.st.str * .94)); F.st.mor = clamp(F.st.mor - 14, 0, 100); logE(spread ? `The fire spreads to the tents of ${sapName(k)}, one after another.` : `The tents of ${sapName(k)} burn one after another. Their greatcoats, their packs, their boots: all of it.`); setTimeout(() => catchNear(P.tents[0], P.tents[1]), 4000); save(); };
  act('tents', 'Fire the tents', 'Their tent lines, canvas dry as paper in the wind. A coal from the cook-fire under the end flap will do.', () => handDo('grab', () => { toast('The canvas smokes, then flares. The wind does the rest.'); burnTents(false); alarmIn(5); }));
  act('horses', 'Cut the horse lines', 'Their horses on the picket line, dozing. A knife through the rope and a slap on the rump.', () => handDo('grab', () => { const S = sabX(k); S.horses = G.day; const [x, z] = P.horses;
    P.horseM.forEach((h, i) => { const a = Math.atan2(h.z - F.z, h.x - F.x) + R(-.5, .5); h.run = { a, t: 0, d: R(.8, 1.4) }; });
    F.st.str = Math.max(15, Math.round(F.st.str * (k === 'poles' ? .84 : .95))); F.st.mor = clamp(F.st.mor - 8, 0, 100); C.seen = -4; /* the whole yard runs after the horses */
    toast('The rope parts. One horse shies, then all of them, and they go through the camp like a flood. Every man in the yard is running after them.'); logE(`The horses of ${sapName(k)} are loose and half the camp is out chasing them. ${k === 'poles' ? 'Lancers without horses are only men with long sticks.' : 'Their guns will be short of teams.'}`); save(); }));
  act('water', 'Foul the water casks', 'The drinking water for the yard, in three casks on a cart. A bucket from the latrine ditch would see to it.', () => handDo('grab', () => { const S = sabX(k); S.water = S.sick = G.day; toast('Nobody sees you. In two days half of them will be squatting in the ditch.'); logE(`You foul the water of ${sapName(k)}. For a week the flux will thin their ranks.`, true); save(); }));
  /* loose horses gallop out of the camp, and come back with the grooms after the cooldown */
  ANIM.push(dt => { for (const h of P.horseM){ if (!h.run) continue; const r = h.run; r.t += dt; if (r.t < 12){ const v = 9 * r.d * Math.min(1, r.t); h.m.position.x += Math.cos(r.a) * v * dt; h.m.position.z += Math.sin(r.a) * v * dt; h.m.position.y = C.h(h.m.position.x, h.m.position.z) + Math.abs(Math.sin(r.t * 9)) * .15; h.m.rotation.set(0, PI / 2 - r.a, 0); if (rnd() < dt * 3) SMOKE.puff(h.m.position.x, h.m.position.y + .3, h.m.position.z, 1, 0, 0); } else h.m.visible = false; }
    if (G.day - sabX(k).horses > 3) for (const h of P.horseM) if (h.run){ h.run = null; h.m.visible = true; h.m.position.set(h.x, C.h(h.x, h.z), h.z); h.m.rotation.set(0, h.m.userData.ry, 0); }
    if (G.day - sabX(k).tents > 3 && P.tentM[0].material === P.burnt) for (const m of P.tentM){ m.material = P.canv; m.scale.y = 1; } });

  /* over the back palisade: the far side from their gate */
  { const a = C.gate !== null ? C.gate + PI : Math.atan2(-F.z, -F.x) + PI * .6, ox = F.x + Math.cos(a) * (C.R + 4), oz = F.z + Math.sin(a) * (C.R + 4); let ix = F.x + Math.cos(a) * (C.R - 6), iz = F.z + Math.sin(a) * (C.R - 6);
    for (let r = C.R - 6; r > 4 && agentBlocked(ix, iz, 0, .5); r -= 2){ ix = F.x + Math.cos(a) * r; iz = F.z + Math.sin(a) * r; }
    SAP.wall[k] = { x: ox, z: oz, ix, iz };
    hotspots.push({ pos: () => sapOK(k) && !C.lv && !C.dis && !C.sneak && !(C.calm > 0) ? { x: ox, z: oz } : null, r: 5, label: 'Break in', title: C.gate !== null ? 'The back of their palisade' : 'Between their pickets',
      text: () => C.gate !== null ? `The stakes of ${sapName(k)}, ten feet high and sharpened, with a sentry walking the firestep inside. Nobody watches this side for long: the road and the gate are on the other.` : `No wall here, only a line of pickets a hundred paces apart and a ditch. The lancers sleep with their horses.`,
      choices: () => [
        { label: C.gate !== null ? 'Climb the stakes when the sentry has turned his back' : 'Creep in through the ditch between two pickets', play: 'sneak', disabled: mounted || escorted() ? 'Not on horseback, nor with an escort at your heels' : false,
          risk: () => odds(.5, [['the grey cloak', G.cloak ? 10 : 0], ['their morale', F.st.mor < 45 ? 10 : F.st.mor > 75 ? -8 : 0], ['they have been raided before', G.day - Math.max(...Object.values(sabX(k)).filter(v => typeof v === 'number')) < 8 ? -12 : 0], ['the sabre in your hand', typeof SABRE !== 'undefined' && SABRE.drawn ? -6 : 0]]),
          win: 'Up, over, down into the shadow of a wagon. Nobody shouts.', lose: 'A stake creaks under your weight, and the sentry turns round.',
          fn: r => { if (r === 'lose'){ campAlarm(C); return; } C.sneak = true; C.seen = r === 'triumph' ? -3 : 0; px = ix; pz = iz; toast(`You are inside ${sapName(k)}. Keep away from the men: if one looks at you for long, it is all over.`); } },
        { label: 'Leave it', safe: true, fn: () => {} }] }); }

  /* a petard on the gate: a bell of powder spiked to the timbers */
  if (C.gate !== null){ const segs = k === 'wolf' ? WN.segs : FRC.segs, gx = F.x + Math.cos(C.gate) * (C.R + 3), gz = F.z + Math.sin(C.gate) * (C.R + 3);
    hotspots.push({ pos: () => sapOK(k) && !(C.calm > 0) && G.day - sabX(k).gate > 3 && segs.some(s => s.gate && !s.open) ? { x: gx, z: gz } : null, r: 4.5, label: 'Petard', title: 'Their gate',
      text: 'Oak, bound with iron. A petard, eight pounds of powder in a bronze bell nailed to the planks, will throw it off its hinges. The fuse burns for twelve seconds; be well away by then.',
      choices: () => [{ label: 'Nail the petard to the gate and light it', disabled: mounted ? 'Get down from the saddle first' : false, fn: () => handDo('grab', () => { toast('The bell hangs on the gate, the fuse spits. Twelve seconds. Run.'); sapFuse(12, gx, gz, () => {
          blast(gx, gz, 9, k); for (const s of segs) if (s.gate){ s.open = true; s.mesh.visible = false; } sabX(k).gate = G.day; logE(`The gate of ${sapName(k)} is blown in, and splinters rain down for a hundred paces.`); C.dis = C.sneak = false; if (!C.lv) campAlarm(C); save(); }); }) },
        { label: 'Leave it', safe: true, fn: () => {} }] });
    ANIM.push(() => { if (!BATTLE.on && G.day - sabX(k).gate > 3) for (const s of segs) if (s.gate && s.open && !s.hp0){ s.open = false; s.mesh.visible = true; } }); }

  /* the mine: a sap head in dead ground outside their lines */
  { let best = null; for (let j = 0; j < 72 && !best; j++){ const a = (C.gate !== null ? C.gate + PI : 1.1) + (j % 2 ? 1 : -1) * Math.floor((j + 1) / 2) * .17, x = F.x + Math.cos(a) * (C.R + 92), z = F.z + Math.sin(a) * (C.R + 92), e = Math.min(Math.hypot(x - F.x, z - F.z) - C.R, C.ann ? cantD(C.ann, x, z) : 1e9);
      if (e > 86 && !agentBlocked(x, z, 0, 3) && !waterAt(x, z)) best = [x, z]; }
    const [sx, sz] = SAP.sp[k] = best || [F.x + C.R + 92, F.z], sy = floorH(sx, sz), tg = RS.mag, need = Math.round(Math.hypot(tg[0] - sx, tg[1] - sz)), a = Math.atan2(tg[1] - sz, tg[0] - sx), g = new THREE.Group(); g.position.set(sx, sy, sz); g.rotation.y = -a + PI / 2; scene.add(g);
    const earth = mat('#5a4630', { roughness: 1 }), timber = mat('#6a5038', { roughness: .9 }), dark = mat('#0a0806', { roughness: 1 });
    /* the mouth of the gallery: a timbered frame over darkness, a windlass, the spoil heap that grows as they dig */
    B(1.6, .04, 2.4, dark, 0, .03, 0, g); for (const s of [-.85, .85]) B(.16, 1.2, .16, timber, s, .6, -1.1, g); B(1.9, .18, .2, timber, 0, 1.25, -1.1, g); for (const s of [-.85, .85]) B(.12, .12, 2.4, timber, s, .06, 0, g);
    B(.1, .9, .1, timber, -1.4, .45, .9, g); B(.1, .9, .1, timber, 1.4, .45, .9, g); cyl(.12, .12, 2.8, timber, 0, .9, .9, g).rotation.z = PI / 2;
    const heap = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 6, 0, PI * 2, 0, PI / 2), earth); heap.position.set(3.6, 0, 1.5); heap.scale.set(1, .1, 1); heap.userData.dynamic = true; g.add(heap);
    const men = [0, 1].map(i => { const f = makeFigure({ coat: i ? '#5a4a38' : '#4a4030', legs: 'onuchi' }); f.g.position.set(i ? 2.2 : -2, 0, i ? .2 : 1.4); f.g.rotation.y = i ? -1.2 : 2.2; f.g.visible = false; f.g.userData.dynamic = true; g.add(f.g); return f.g; });
    const lamp = pointLight(sx, sy + 1.4, sz, .9, 8, '#ffb060'); lamp.on = false; addCol(sx - 1.2, sx + 1.2, sz - 1.2, sz + 1.2, -100, .3);
    SAP.cr[k] = null;
    const draw = () => { const S = ensureSap(k); S.need = need; const dig = S.st !== 'none' && S.st !== 'spent'; heap.scale.y = dig || S.st === 'spent' ? .12 + .7 * Math.min(1, S.len / need) : .05; men.forEach(m => m.visible = S.st === 'dig' || S.st === 'ready'); lamp.on = dig;
      if (G.day - S.boom < 40 && !SAP.cr[k]){ const [x, z] = tg, y = C.h(x, z), c = new THREE.Group(); c.position.set(x, y + .05, z); const d = new THREE.Mesh(new THREE.CircleGeometry(9, 24), mat('#2a2218', { roughness: 1 })); d.rotation.x = -PI / 2; c.add(d); const rim = new THREE.Mesh(new THREE.TorusGeometry(9.5, 1.4, 6, 24), mat('#4a3a28', { roughness: 1 })); rim.rotation.x = PI / 2; rim.scale.z = .4; c.add(rim); c.traverse(o => o.userData.dynamic = true); scene.add(c); SAP.cr[k] = c; }
      if (G.day - S.boom >= 40 && SAP.cr[k]){ scene.remove(SAP.cr[k]); SAP.cr[k] = null; } };
    SAP.draw = SAP.draw || []; SAP.draw.push(draw);
    const cost = { dig: 150, powder: 90 };
    hotspots.push({ pos: () => !BATTLE.on && !G.captive && !(typeof SPYM !== 'undefined' && SPYM.on) && (ensureSap(k).st !== 'none' || Math.hypot(px - F.x, pz - F.z) < C.R + 160) ? { x: sx, z: sz } : null, r: 4, label: 'The sap', title: () => ({ none: 'Dead ground below their camp', dig: 'Your gallery', ready: 'Your gallery: under their camp', charged: 'Your gallery: charged', spent: 'Your gallery: fired' })[ensureSap(k).st],
      text: () => { const S = ensureSap(k); return S.st === 'none' ? `A fold in the ground where the sentries of ${sapName(k)} cannot see. From here to the middle of their camp is ${need} paces. Pitmen from your own mine could drive a gallery under it in a week or so, timbered and silent, if their engineers do not hear the picks first. It will cost ${cost.dig} roubles in wages and timber.`
        : S.st === 'dig' ? `The pitmen come up grey with clay. The gallery runs ${Math.round(S.len)} paces of ${need}, with the lamp at the end of it burning small for want of air.${S.heard ? ' Twice this week they stopped and held their breath: somebody is listening in the earth, on the other side.' : ''}`
        : S.st === 'ready' ? `The gallery is under their powder store. Above, through a yard of clay, you can hear boots and a man singing. The chamber wants powder: thirty barrels, ${cost.powder} roubles.`
        : S.st === 'charged' ? 'Thirty barrels in the chamber, the gallery tamped behind them with sandbags, a fuse in a tarred hose running back to the mouth. It wants only a light.'
        : `The gallery fell in when the charge went. ${G.day - S.boom < 40 ? 'Where their camp stood there is a crater.' : 'The grass is growing back.'} The pitmen could dig another, in time.`; },
      choices: () => { const S = ensureSap(k), L = [];
        if (S.st === 'none' || (S.st === 'spent' && G.day - S.boom > 20)) L.push({ label: `Set the pitmen to dig (${cost.dig} r.)`, disabled: G.treasury < cost.dig ? 'Not enough in the treasury' : !sapOK(k) ? 'Their camp is not held against you now' : false, fn: () => { G.treasury -= cost.dig; Object.assign(S, { st: 'dig', len: 0, day: G.day, heard: 0 }); draw(); logE(`Twelve pitmen from the Severskoye mine begin a gallery under ${sapName(k)}. They work by night and carry the spoil out in sacks.`); save(); } });
        if (S.st === 'dig') L.push({ label: 'Go down and drive them faster', risk: () => odds(.6, [['you work beside them', 5], ['their engineers', k === 'french' ? -10 : 0]]), win: 'A long night with a pick in your own hands. The face moves on twenty paces.', lose: 'You strike a stone and it rings like a bell. Everybody freezes, listening.', fn: r => { S.len = Math.min(need, S.len + (r === 'lose' ? 4 : r === 'triumph' ? 26 : 18)); if (r === 'lose') S.heard++; if (S.len >= need){ S.st = 'ready'; logE(`The gallery is under the camp of ${sapName(k)}.`); } draw(); save(); } });
        if (S.st === 'ready') L.push({ label: `Carry the powder down (${cost.powder} r.)`, disabled: G.treasury < cost.powder ? 'Not enough in the treasury' : false, fn: () => { G.treasury -= cost.powder; S.st = 'charged'; draw(); logE('Thirty barrels go down the gallery on the pitmen’s backs, one by one, in silence.', true); save(); } });
        if (S.st === 'charged') L.push({ label: 'Light the fuse', disabled: mounted ? 'Get down first' : false, fn: () => handDo('grab', () => { toast('The fuse catches and goes hissing away into the dark. Forty seconds. Get away from the mouth.'); sapFuse(40, sx, sz, () => sapBoom(k, tg, sx, sz, draw)); }) });
        L.push({ label: 'Leave it', safe: true, fn: () => {} }); return L; } }); }
}
/* the mine goes up under their camp */
function sapBoom(k, tg, sx, sz, draw){ const C = CAMPS[k], F = FACT[k], S = ensureSap(k), [x, z] = tg, st = F.st, mag = G.day - sabX(k).mag > 3;
  S.st = 'spent'; S.boom = G.day;
  blast(x, z, 28, k); for (let j = 0; j < 8; j++){ const a = j * .785, r = R(8, 20); sapFuse(R(.2, 2.5), x + Math.cos(a) * r, z + Math.sin(a) * r, () => fireAt(x + Math.cos(a) * r, z + Math.sin(a) * r, R(1.2, 2), 180), false); }
  for (let j = 0; j < 40; j++) SMOKE.puff(x + R(-8, 8), C.h(x, z) + R(2, 22), z + R(-8, 8), 2, R(-1, 1), R(-1, 1)); setTimeout(() => SMOKE.puff(sx, floorH(sx, sz) + 1, sz, 3, 0, 0), 300); CB.shake = 2.5;
  st.str = Math.max(15, Math.round(st.str * (mag ? .45 : .55))); st.mor = clamp(st.mor - 30, 0, 100); Object.assign(sabX(k), { spiked: G.day, mag: G.day });
  if (G.army) G.army.morale = clamp(G.army.morale + 10, 0, 100);
  logE(`The mine goes up under ${sapName(k)}. The ground heaves, and the middle of their camp rises into the air in a column of earth and fire${mag ? ', and their own powder store goes with it' : ''}. When the dust comes down there is a crater where the yard stood, and the guns are buried.`);
  draw(); if (Math.hypot(px - F.x, pz - F.z) < C.R + 140 && !C.lv){ C.dis = C.sneak = false; campAlarm(C); } save(); }

/* sneaking: the sentries do not see him unless he comes close and stays; leaving the camp ends it */
/* the back of a camp is dead ground to a man on foot who keeps low: the sentries face the road and the gate */
function sapBack(c){ const W = SAP.wall[c.k], F = FACT[c.k]; if (!W || mounted || escorted() || !sapOK(c.k)) return false; const a = Math.atan2(pz - F.z, px - F.x), b = Math.atan2(W.z - F.z, W.x - F.x); let d = Math.abs(a - b) % (PI * 2); if (d > PI) d = PI * 2 - d; return d < .45 && Math.hypot(px - F.x, pz - F.z) > c.R - 1; }
{ const _ct = campTick; campTick = function(c, dt){ if (!c.sneak){ if (!c.lv && !c.dis && sapBack(c)) return; return _ct(c, dt); } const F = FACT[c.k], d = Math.hypot(px - F.x, pz - F.z), P = c.crowd().p;
  if (d > c.R + 30 || !sapOK(c.k)){ c.sneak = false; if (d > c.R + 30) toast('You are out of their lines, and nobody the wiser.'); return; }
  if (mounted){ c.sneak = false; campAlarm(c); return; }
  let near = 0, who = null; for (const m of c.men()){ const q = P[m.i]; if (!q.vis) continue; const l = Math.hypot(q.x - px, q.z - pz); if (l > 9) continue; const face = Math.sin(q.ry) * (px - q.x) + Math.cos(q.ry) * (pz - q.z); const w = (9 - l) / 9 * (face > 0 ? 2 : .6) * (G.cloak ? .6 : 1); if (w > near){ near = w; who = q; } }
  c.seen = Math.min(3, (c.seen || 0) + dt * (near > 0 ? near * 1.3 : -.4)); if (c.seen < -4) c.seen = -4;
  if (c.seen > 2.2){ c.sneak = false; if (who) campSay(c, who, c.call[1]); toast('A soldier stops, stares at you, and shouts.'); campAlarm(c); } }; }
/* the raids of raid.js count a man who climbed in as inside too */
{ const _ab = campAlarm; campAlarm = function(c){ c.sneak = false; return _ab(c); }; }
/* each day: the pitmen dig on, the enemy may hear them, the flux thins the fouled camp, the works are drawn again */
{ const _ro = rollover; rollover = function(){ _ro(); for (const k of ['french', 'poles', 'wolf']){ const S = ensureSap(k), F = FACT[k];
    if (G.day - sabX(k).sick < 7 && F.st.str > 25) F.st.str = Math.max(25, F.st.str - (k === 'wolf' ? 2 : 4));
    if (S.st !== 'dig' || !sapOK(k)) continue; S.len = Math.min(S.need, S.len + 13 + rnd() * 4);
    const hear = { french: .04, poles: .015, wolf: .02 }[k] * (1 + S.heard * .5) * (S.len / S.need + .3);
    if (rnd() < hear){ S.st = 'none'; S.len = 0; S.heard = 0; logE(`${F.who[0].toUpperCase() + F.who.slice(1)} heard the picks. Their sappers dug down to meet your gallery and blew it in: four pitmen are buried under the clay.`); continue; }
    if (rnd() < .2) S.heard++;
    if (S.len >= S.need){ S.st = 'ready'; logE(`The pitmen send word: the gallery is under the camp of ${sapName(k)}.`); } }
  if (SAP.draw) SAP.draw.forEach(f => f()); }; }
{ const _aw = applyWorld; applyWorld = function(){ const r = _aw.apply(this, arguments); if (SAP.draw) SAP.draw.forEach(f => f()); return r; }; }
