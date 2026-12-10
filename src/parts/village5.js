/* ------------------------------------------------------------------ the New Quarter south of the high road, the crowds in the streets, and the loyalty of the village */
const QTR = { houses: [], x0: 40, x1: 222, z0: 132, z1: 234, main: 185, cross: [100, 165], elder: { x: 103.5, z: 181 } };
{
  const C = new THREE.Group(); scene.add(C);
  const glass = mat('#26303a', { roughness: .15, metalness: .35 }), FR = ['#f2eee2', '#3a6a9a', '#2e6a4a', '#c89a40', '#8a2a2a'].map(c => mat(c, { roughness: .6 })), plankM = mat('#7a5a3a', { roughness: .9 });
  const house = (x, z, ry, rich, k) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; C.add(g); const w = rich ? 7.4 : 6.2, d = rich ? 6.4 : 5.4, h = rich ? 3.6 : 2.9, fr = FR[k % FR.length];
    if (rich) B(w + .3, .55, d + .3, M.stone, 0, 0, 0, g); const y0 = rich ? .55 : 0;
    B(w, h, d, M.logs, 0, y0, 0, g, true);
    const rf = prism(d + 1.0, rich ? 2.4 : 2.0, w + .9, M.snowCap); rf.position.y = y0 + h; g.add(rf); const gb = prism(d, rich ? 2.2 : 1.8, w + .2, M.logs); gb.position.y = y0 + h; g.add(gb);
    const nw = rich ? 4 : 3; for (let j = 0; j < nw; j++){ const wx = -w / 2 + w * (j + .5) / nw; B(.95, 1.25, .06, fr, wx, y0 + .85, d / 2 + .02, g); B(.7, .9, .08, glass, wx, y0 + 1.0, d / 2 + .04, g); const pd = prism(.3, .28, 1.15, fr); pd.rotation.y = PI / 2; pd.position.set(wx, y0 + 2.1, d / 2 + .06); g.add(pd); }
    B(.7, rich ? 2.0 : 1.6, .7, brickM, w * .22, y0 + h + .4, -.4, g, true);
    B(2.6, 2.0, .12, plankM, w / 2 + 1.5, 0, d / 2 - .6, g); B(.25, 2.5, .25, M.darkwood, w / 2 + .2, 0, d / 2 - .6, g); B(.25, 2.5, .25, M.darkwood, w / 2 + 2.85, 0, d / 2 - .6, g);
    if (rich){ B(1.2, .55, .8, M.stone, -w / 2 + 1.2, 0, d / 2 + .55, g); }
    g.updateMatrixWorld(true); const c = ry % PI === 0 ? [x - w / 2 - .1, x + w / 2 + .1, z - d / 2 - .1, z + d / 2 + .1] : [x - d / 2 - .1, x + d / 2 + .1, z - w / 2 - .1, z + w / 2 + .1]; addCol(c[0], c[1], c[2], c[3]);
    QTR.houses.push({ x, z, rich }); };
  let k = 0;
  for (let x = 47; x < 218; x += 11.5){ if (QTR.cross.some(c => Math.abs(x - c) < 7)) continue; if (Math.abs(x - 133) > 6.5){ house(x, QTR.main - 9.5, 0, k % 5 === 0, k); k++; } house(x + 3, QTR.main + 9.5, PI, k % 4 === 0, k); k++; }
  for (const cx of QTR.cross) for (const z of [146, 158, 208, 220]){ house(cx - 9.5, z, PI / 2, k % 3 === 0, k); k++; house(cx + 9.5, z + 3, -PI / 2, k % 5 === 1, k); k++; }
  roadP(QTR.x0, 222, QTR.main - 3, QTR.main + 3); for (const cx of QTR.cross) roadP(cx - 3, cx + 3, 128, 232);
  /* a chapel of ease at the crossing, a well, and the elder's house with its painted gables */
  { const g = grp(134, QTR.main - 12, 0, 0); B(5, 4.2, 6, whitewash, 0, 0, 0, g, true); const r = prism(6.6, 2.2, 5.8, M.roof); r.rotation.y = PI / 2; r.position.y = 4.2; g.add(r); cyl(1.0, 1.0, 2.0, whitewash, 0, 5.6, 1.2, g, 12); const dm = sph(1.1, M.dome, 0, 8.0, 1.2, g, 12); dm.scale.y = 1.3; cyl(.04, .04, 1.4, M.gilt, 0, 9.2, 1.2, g, 6); B(.9, .1, .1, M.gilt, 0, 10.1, 1.2, g); addColObj(g);
    hot(134, QTR.main - 7.6, 'The Chapel of St Nicholas', 'A chapel of ease built by the New Quarter at its own charge in 1810, after the second good harvest, so that its people need not walk to the Intercession for every feast. The iconostasis was painted in Kaluga; the bell was a gift of the Count.', { r: 3 }); }
  { const g = grp(QTR.cross[0], QTR.main, 0, 0); cyl(1.1, 1.2, .9, M.logs, 0, 0, 0, g, 10); B(.15, 2.8, .15, M.darkwood, -.9, 0, 0, g); B(.15, 2.8, .15, M.darkwood, .9, 0, 0, g); B(2.2, .15, .15, M.darkwood, 0, 2.7, 0, g); addCol(QTR.cross[0] - 1.3, QTR.cross[0] + 1.3, QTR.main - 1.3, QTR.main + 1.3); }
  mergeDeep(C);
}
/* the elder of the New Quarter, who answers for its obrok as a body */
G.qtr = G.qtr || { mood: 72, paid: 0 };
ZONE_FNS.push((x, z) => x > QTR.x0 && x < QTR.x1 && z > QTR.z0 && z < QTR.z1 ? 'quarter' : null);
const QELDER = makeFigure({ coat: '#5a4a38', legs: 'onuchi', hat: 'fur', beard: 'long', grey: true }); QELDER.g.position.set(QTR.elder.x, 0, QTR.elder.z); QELDER.g.rotation.y = -PI / 2; scene.add(QELDER.g);
hotspots.push({ x: QTR.elder.x - .8, z: QTR.elder.z, r: 2.4, label: 'Speak with', title: 'Terenty Matveyev, Elder of the New Quarter',
  text: () => `A broad, slow, careful man who made money carting for the Maltsov works and now answers to the steward for the ${QTR.houses.length} households of the New Quarter. The Quarter pays its obrok as a body, every Sunday, and keeps its own order. ${G.qtr.mood >= 60 ? 'He speaks of the Count as the people here do, as of a father: they pray for him in the chapel by name.' : 'He is respectful, but he is careful to say very little.'}`,
  stats: () => `<b>Households</b><span>${QTR.houses.length}, some ${QTR.houses.length * 9} souls</span><b>Disposition</b><span style="color:${moodColor(G.qtr.mood)}">${moodWord(G.qtr.mood)} (${Math.round(G.qtr.mood)})</span><b>Paid to date</b><span>${fmt(G.qtr.paid)}</span>`,
  choices: () => [
    { label: 'Ask him who in the village speaks against the master', fn: () => { const d = G.hh.map((h, i) => i).filter(i => G.hh[i].dissent && !G.hh[i].gone); openNote({ title: 'The Elder Speaks', text: d.length ? `He looks at the snow for a long moment. ‘We are loyal people here, your Excellency. But since you ask: ${d.map(i => HH[i].head).join(', ')}. They talk in the tavern against your Excellency and the steward, and they would drag the rest of us down with them if they could. The village would not be sorry to see them corrected.’` : '‘No one, your Excellency. The village is of one mind, God be thanked.’' }); d.forEach(i => { if (!G.offences.some(o => o.i === i && o.kind === 'sedition')) G.offences.push({ i, kind: 'sedition', day: G.day }); }); save(); } },
    { label: 'Thank the Quarter for its loyalty and give a barrel of vodka for the feast (6 roubles)', disabled: () => G.treasury < 6, fn: () => { G.treasury -= 6; G.qtr.mood = clamp(G.qtr.mood + 6, 0, 100); allMood(1); logE('A barrel of vodka goes down to the New Quarter with the Count’s compliments. That evening they drink the master’s health in the street, and sing.'); save(); } },
    { label: 'Raise the Quarter’s obrok by a third', disabled: () => G.qtr.raised, fn: () => { G.qtr.raised = true; G.qtr.mood = clamp(G.qtr.mood - 12, 0, 100); logE('The New Quarter’s obrok is raised by a third. The elder bows and says it will be paid. It will, but the Quarter will remember.'); save(); } }] });
{ const _ro = rollover; rollover = function(){ _ro(); const loyal = G.hh.filter(h => !h.gone && !h.dissent); const avg = loyal.length ? loyal.reduce((a, h) => a + h.mood, 0) / loyal.length : 60;
    G.qtr.mood = clamp(G.qtr.mood + ((avg + 8) - G.qtr.mood) * .1, 0, 100);
    if (G.day % 7 === 0){ const pay = QTR.houses.length * .45 * (G.qtr.raised ? 1.33 : 1) * (G.qtr.mood > 40 ? 1 : .6); G.treasury += pay; G.qtr.paid += pay; logE(`The elder of the New Quarter brings the week’s obrok to the estate office: ${fmt(pay)}.`, true); } }; }
/* the crowds: villagers on the streets of Severskoye and the New Quarter */
const FOLK = { crowd: new Crowd(isTouch ? 150 : 250, {}), list: [] };
{ const COATS = ['#6a5a40', '#5a4a38', '#7a6a50', '#4a3a2a', '#8a7a5a', '#3a3a44', '#6a3a2a', '#5a5a4a'], SKIRT = ['#8a2a2a', '#2a4a6a', '#6a4a2a', '#4a2a4a', '#7a5a2a'];
  const STREETS = [[[SX, -20], [SX, 104]], [[EX0, ENDS[0].z], [EX1, ENDS[0].z]], [[EX0, ENDS[1].z], [EX1, ENDS[1].z]], [[QTR.x0 + 4, QTR.main], [218, QTR.main]], [[QTR.cross[0], 136], [QTR.cross[0], 230]], [[QTR.cross[1], 136], [QTR.cross[1], 230]], [[-117.5, 167], [-85.5, 167]], [[SX - 4, 128], [222, 128]], [[0, 98], [0, 126]], [[-108, 120], [108, 120]], [[64, 125], [64, 181]], [[-33.5, 126], [-33.5, 177.5]], [[33.5, 126], [33.5, 177.5]], [[-33.5, 177.5], [33.5, 177.5]], [[-22, 107], [20, 107]], [[-200, 119], [-110, 119]], [[110, 119], [176, 119]], [[86, 108], [86, 70]], [[-40, 197], [40, 197]], [[-150, 200.5], [-80, 200.5]], [[-101, 164], [-101, 254]], [[-126, 164], [-126, 254]], [[-150, 230], [-80, 230]]];
  const W = [18, 9, 9, 22, 10, 10, 6, 8, 5, 20, 5, 6, 6, 6, 7, 9, 6, 8, 9, 6, 6, 4, 4], tot = W.reduce((a, b) => a + b, 0);
  for (let k = 0; k < FOLK.crowd.max; k++){ let r = rnd() * tot, s = 0; while (r > W[s]) r -= W[s++]; const [a, b] = STREETS[s], u = rnd(), fem = rnd() < .45;
    const i = FOLK.crowd.add(fem ? pick(SKIRT) : pick(COATS), fem ? '#2a2420' : '#d2c9b6', fem ? pick(['#b8302a', '#d8c070', '#e8e0d0', '#3a5a8a']) : pick(['#3a3028', '#4e3c2e', '#2a2a2a']), fem);
    const q = FOLK.crowd.p[i], side = (rnd() - .5) * 5; q.x = a[0] + (b[0] - a[0]) * u + (a[1] === b[1] ? 0 : side); q.z = a[1] + (b[1] - a[1]) * u + (a[1] === b[1] ? side : 0);
    FOLK.list.push({ q, s, a, b, u, dir: rnd() < .5 ? 1 : -1, sp: R(.7, 1.3), stop: rnd() * 8, side, flee: 0, fem, react: R(.5, 1.6) }); }
  ANIM.push(dt => { if (BATTLE.on){ FOLK.crowd.setVisible(false); return; } const near = px > -40 && px < 260 && pz > -60 && pz < 260; FOLK.crowd.setVisible(near && !CINE.on); if (!near || CINE.on) return;
    const drawn = SABRE.drawn;
    for (const f of FOLK.list){ const q = f.q; if (f.down || f.away) continue; const dx = q.x - px, dz = q.z - pz, d = Math.hypot(dx, dz);
      if (drawn && d < 9 && f.flee <= 0){ f.seen = (f.seen || 0) + dt; if (f.seen > f.react){ f.flee = 4; f.fx = dx / (d || 1); f.fz = dz / (d || 1); f.seen = 0; } } else if (!drawn) f.seen = 0;
      if (f.flee > 0){ f.flee -= dt; q.x += f.fx * 3.3 * dt; q.z += f.fz * 3.3 * dt; q.ry = Math.atan2(f.fx, f.fz); q.mv = 1; q.ph += dt * 13; continue; }
      if (f.stop > 0){ f.stop -= dt; q.mv = 0; if (d < 6 && d > 1.5) q.ry = Math.atan2(-dx, -dz); continue; }
      const L = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]); f.u += f.dir * f.sp * dt / L; if (f.u > 1 || f.u < 0){ f.dir *= -1; f.u = clamp(f.u, 0, 1); f.stop = R(2, 9); }
      const tx = f.a[0] + (f.b[0] - f.a[0]) * f.u + (f.a[1] === f.b[1] ? 0 : f.side), tz = f.a[1] + (f.b[1] - f.a[1]) * f.u + (f.a[1] === f.b[1] ? f.side : 0);
      const mx = tx - q.x, mz = tz - q.z, md = Math.hypot(mx, mz); if (md > .01){ const st = Math.min(md, (md > 3 ? 2.4 : f.sp) * dt); q.x += mx / md * st; q.z += mz / md * st; q.ry = Math.atan2(mx, mz); }
      q.mv = .8; q.ph += dt * 6.5 * f.sp; if (rnd() < dt * .02) f.stop = R(3, 12); }
    FOLK.crowd.update(); }); }
/* loyalty: the village loves its master; a handful of malcontents do not, and the village turns on them */
OFFENCE_TEXT.sedition = 'has been speaking against the master and the steward in the tavern, and urging others to refuse the work';
OFFENCE_TITLE.sedition = 'seditious talk';
LINES.warm.push('God save your Excellency! We are your children.', 'Little father! Bless us, barin.', 'There is no master like ours in all the province.', 'We pray for you at every liturgy, your Excellency.', 'Long life to the Count!', 'Command us, barin; we will do it gladly.');
LINES.approve = ['Serves him right!', 'He had it coming, barin.', 'The master is just.', 'Now perhaps he will hold his tongue.', 'Good riddance to trouble.', 'God bless the master: the village is quiet again.'];
LINES.mutter = ['(He mutters something, and spits in the snow.)', '(She turns her back.)', 'Masters…', '(A long, hard stare.)'];
const DISSENT0 = [4, 7, 13, 23].filter(i => i < HH.length);
function initLoyalty(){ if (G.loyalty) return; G.loyalty = { day: G.day, reformed: 0, justice: 0 }; DISSENT0.forEach(i => { const h = G.hh[i]; if (h && !h.gone){ h.dissent = true; h.mood = Math.min(h.mood, 28); } });
  G.hh.forEach(h => { if (!h.dissent && !h.gone) h.mood = Math.max(h.mood, 66); }); }
initLoyalty();
{ const _aw = applyWorld; applyWorld = function(){ G.qtr = G.qtr || { mood: 72, paid: 0 };
ZONE_FNS.push((x, z) => x > QTR.x0 && x < QTR.x1 && z > QTR.z0 && z < QTR.z1 ? 'quarter' : null); G.mine = G.mine || { ore: 0, coal: 0, stone: 0, crews: 4, sold: 0, finds: [] }; G.fam = G.fam || {}; initLoyalty(); _aw(); }; }
{ const _f = faults; faults = function(i){ const r = _f(i); if (G.hh[i] && G.hh[i].dissent) r.push('has been speaking against the master'); return r; }; }
let CHARGED = -1, JUST_NOW = -1;
{ const _j = judge; judge = function(idx){ const o = G.offences[idx]; if (o) CHARGED = o.i; return _j(idx); }; }
{ const _ro = randomOffence; randomOffence = function(){ const ds = G.hh.map((h, i) => i).filter(i => G.hh[i].dissent && !G.hh[i].gone && !G.hh[i].confined); if (ds.length && rnd() < .3){ const i = pick(ds), kinds = HH[i].female ? ['theft', 'insolence', 'sedition'] : ['theft', 'poaching', 'brawl', 'insolence', 'sedition'], kind = pick(kinds); if (G.offences.some(o => o.i === i && o.kind === kind)) return; G.offences.push({ i, kind, day: G.day }); logE(`The steward reports that ${HH[i].head} ${OFFENCE_TEXT[kind]}.`); return; } const live = G.hh.filter(h => !h.gone); if (live.length && live.every(h => h.mood > 50) && rnd() < .7) return; return _ro(); }; }
{ const _ro = rollover; rollover = function(){ _ro(); initLoyalty();
    G.hh.forEach((h, i) => { if (h.gone || h.confined) return; if (h.dissent) h.mood = clamp(h.mood + (24 - h.mood) * .15 - 1, 0, 100); else h.mood = clamp(h.mood + (78 - h.mood) * .08, 0, 100); });
    const ds = G.hh.map((h, i) => i).filter(i => G.hh[i].dissent && !G.hh[i].gone), loyal = G.hh.map((h, i) => i).filter(i => !G.hh[i].dissent && !G.hh[i].gone);
    if (ds.length && loyal.length && rnd() < .3){ const i = pick(ds), inf = pick(loyal); if (!G.offences.some(o => o.i === i && o.kind === 'sedition')){ G.offences.push({ i, kind: 'sedition', day: G.day, by: inf }); logE(`${HH[inf].head} comes to the estate office cap in hand: ${HH[i].head} has been speaking against the master in the tavern again, and the village will not have it.`); } }
    if (!ds.length && G.day % 9 === 4 && rnd() < .5){ const cand = loyal.filter(i => G.hh[i].mood < 52); if (cand.length){ const i = pick(cand); G.hh[i].dissent = true; logE(`The steward hears that ${HH[i].head} has fallen in with bad company at the tavern on the Kaluga road, and has begun to talk against the master.`, true); } }
    if (G.loyalty) G.loyalty.day = G.day; }; }
{ const _p = punish; punish = function(i, kind, x){ const hh = G.hh[i]; const just = kind !== 'burn' && !!hh && (CHARGED === i || hh.dissent || faults(i).length > 0);
    const before = G.hh.map(h => h.mood), pun = G.punishments || 0; const r = _p(i, kind, x); CHARGED = -1;
    if (just){ G.hh.forEach((h, k) => { if (k !== i && !h.gone && !h.dissent) h.mood = clamp(before[k] + 2, 0, 100); }); G.punishments = pun; G.loyalty.justice++; G.qtr.mood = clamp(G.qtr.mood + 1, 0, 100);
      JUST_NOW = i; setTimeout(() => { JUST_NOW = -1; }, 2500); CHEER.n = 3; CHEER.who = i;
      if (hh.dissent && !hh.gone && rnd() < .35){ hh.dissent = false; hh.mood = Math.max(hh.mood, 50); G.loyalty.reformed++; setTimeout(() => logE(`${HH[i].head} comes up to the house of ${HH[i].female ? 'her' : 'his'} own accord, goes down on ${HH[i].female ? 'her' : 'his'} knees on the steps and asks the master’s pardon. The village says ${HH[i].female ? 'she' : 'he'} has learned ${HH[i].female ? 'her' : 'his'} lesson, and takes ${HH[i].female ? 'her' : 'him'} back.`), 4000); }
      else setTimeout(() => toast('The village approves: the master has punished an offender, and justice has been seen to be done.'), 600); }
    save(); return r; }; }
for (const k of Object.keys(SCENES)){ if (['burn', 'search', 'review'].includes(k)) continue; const f = SCENES[k]; SCENES[k] = i => { const sh = f(i); if (sh && JUST_NOW === i && HH[i]) sh.push({ dur: 4.2, black: true, cap: `The village watches it done, and goes home satisfied. ‘${pick(LINES.approve)}’ That evening at the well no one has a word to say for ${HH[i].head.split(' ')[0]}: the master is just, and the village knows who brought this on whom.` }); return sh; }; }
const CHEER = { n: 0, who: -1, next: 0 };
ANIM.push(() => { if (CHEER.n <= 0 || CINE.on || t < CHEER.next) return; const near = peasants.filter((p, k) => k !== CHEER.who && p.g.visible && !G.hh[k].gone && !G.hh[k].dissent && Math.hypot(p.g.position.x - px, p.g.position.z - pz) < 45);
  if (!near.length){ CHEER.n = 0; return; } const p = pick(near); say(p.g, pick(LINES.approve), 3.4); CHEER.n--; CHEER.next = t + 1.4; });
/* dissenters shun and are shunned: their greeting is cold, and the village keeps away from them */
ANIM.push(() => { if (CINE.on || (t * 10 | 0) % 37) return; for (let k = 0; k < peasants.length; k++){ const p = peasants[k]; if (!G.hh[k] || G.hh[k].gone || !p.g.visible) continue; const d = Math.hypot(p.g.position.x - px, p.g.position.z - pz); if (d < 5 && G.hh[k].dissent && !(p.mutterT > t)){ p.mutterT = t + 40; say(p.g, pick(LINES.mutter), 3); } } });

/* the blade on the people of the streets: they are the master's serfs too, and the village sees it */
const FOLK_NAMES = { m: ['Fyodor Lapin, a carter', 'Yegor Sitnikov, a cooper\u2019s man', 'Panteley Zhukov, a sledge-driver', 'Agap Mishin, a woodcutter', 'Lukyan Belov, a pedlar\u2019s son', 'Trofim Gusev, a ploughman', 'Ignat Pryakhin, a cartwright', 'Vlas Ozerov, a labourer'], f: ['Akulina Sitnikova', 'Matryona Gusev', 'Pelageya Zhukova', 'Fyokla Mishina', 'Ustinya Belova', 'Vasilisa Ozerova'] };
function woundFolk(f){ const q = f.q, fem = f.fem, name = pick(FOLK_NAMES[fem ? 'f' : 'm']); f.down = true; f.name = name; q.down = 1; q.mv = 0; q.pose = 0; FOLK.crowd.update();
  G.blade.struck++; allMood(-6); if (G.qtr) G.qtr.mood = clamp(G.qtr.mood - 10, 0, 100); G.punishments = (G.punishments || 0) + 2; f.dies = rnd() < .25;
  for (const g of FOLK.list){ if (g !== f && !g.down && Math.hypot(g.q.x - q.x, g.q.z - q.z) < 22){ g.flee = 5; const dx = g.q.x - q.x, dz = g.q.z - q.z, d = Math.hypot(dx, dz) || 1; g.fx = dx / d; g.fz = dz / d; } }
  peasants.forEach((p, k) => { if (p.g.visible && p.state !== 'away' && Math.hypot(p.x - px, p.z - pz) < 18 && !G.hh[k].confined && !G.hh[k].wounded) go(p, 'home' + k); });
  logE(`The blade takes ${name} across the ${rnd() < .5 ? 'shoulder' : 'arm'} in the open street, and ${fem ? 'she' : 'he'} goes down in the snow. The street empties in a moment. After a while neighbours come back with a hurdle and carry ${fem ? 'her' : 'him'} home${QTR && q.z > QTR.z0 ? ' to the New Quarter' : ''}, and nobody looks towards the master.`);
  setTimeout(() => { f.away = true; q.vis = false; q.down = 0; }, 22000); FOLK.hurt.push(f); save(); }
FOLK.hurt = [];
{ const _hit = sabreHit; sabreHit = function(){ const fx = -Math.sin(yaw), fz = -Math.cos(yaw), reach = mounted ? 3.4 : 2.3; let best = null, bd = 1e9;
    for (const f of FOLK.list){ if (f.down || f.away || !FOLK.crowd.legs.visible) continue; const dx = f.q.x - px, dz = f.q.z - pz, d = Math.hypot(dx, dz); if (d > reach || d < .15 || (dx * fx + dz * fz) / d < .5) continue; if (d < bd){ bd = d; best = f; } }
    let pd = 1e9; peasants.forEach((p, i) => { if (p.g.visible && p.state !== 'away' && p.state !== 'gone' && p.state !== 'down' && !G.hh[i].gone){ const d = Math.hypot(p.x - px, p.z - pz); if (d < pd) pd = d; } });
    if (best && bd < pd) woundFolk(best); else _hit(); }; }
{ const _ro = rollover; rollover = function(){ _ro(); for (const f of FOLK.hurt){ if (f.dies){ G.blade.killed++; G.inquiryDay = G.day + 2; allMood(-12); logE(`${f.name} died in the night of the wound the master gave in the street. The whole village stands bareheaded at the burial. The district police captain at Medyn will hear of it; such things are always heard of.`); }
    f.down = false; f.away = false; f.dies = false; f.q.vis = true; f.q.down = 0; } FOLK.hurt = []; }; }
