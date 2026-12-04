/* ------------------------------------------------------------------ the plan of the estate: larger, and made to be handled: drag, zoom, look at a place, go there, or mark it */
const MV = { cx: 120, cz: 5, s: 0, sel: null, hov: null, ptr: new Map(), moved: 0, queued: false };
{ const st = document.createElement('style'); st.textContent = `
#map{padding:8px}#map .mapcard{max-width:none;width:auto;max-height:calc(100vh - 16px);box-sizing:border-box;overflow:auto}
#bigwrap{position:relative;width:min(calc(100vh - 190px),calc(100vw - 350px));min-width:300px;flex:none}#bigwrap #bigmap{width:100%;display:block;touch-action:none;cursor:grab}#bigwrap #bigmap.drag{cursor:grabbing}#bigwrap #bigmap.hot{cursor:pointer}
#mapZoom{position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:5px}#mapZoom button{width:34px;height:34px;padding:0;font-size:20px;line-height:1;background:#3a2412;color:#f3e7cb;border:1px solid #c9a24a}
#mapInfo{position:absolute;max-width:270px;background:#f7ecd0;border:1px solid #8a6a2c;box-shadow:0 4px 16px rgba(0,0,0,.35);padding:9px 12px;font-size:16px;line-height:1.3;color:#3a2412;text-align:left;pointer-events:none}#mapInfo.pin{pointer-events:auto}#mapInfo b{font-size:18px}#mapInfo button{display:block;width:100%;margin-top:6px;padding:6px 10px;font-size:15px;background:#3a2412;color:#f3e7cb;border:1px solid #8a6a2c;text-align:left}
#mapHint{font-style:italic;font-size:15px;color:#7a5a24;text-align:center;margin-top:4px}
@media (max-width:760px){#bigwrap{width:100%;min-width:0}}`; document.head.appendChild(st);
  big.width = big.height = 1280; const w = document.createElement('div'); w.id = 'bigwrap'; big.parentNode.insertBefore(w, big); w.appendChild(big);
  w.insertAdjacentHTML('beforeend', '<div id="mapZoom"><button title="Closer" aria-label="Closer">+</button><button title="Further" aria-label="Further">−</button><button title="Where I am" aria-label="Where I am">◎</button></div><div id="mapInfo" class="hidden"></div><div id="mapHint"></div>'); }
const MINF = $('mapInfo');
const destOf = n => { const d = DEST.find(q => q[0] === n && q[1] !== null); if (!d) console.warn('no such destination: ' + n); return d; };
const campLine = k => { const s = FACT[k].st; return G.day - (s.taken === undefined ? -99 : s.taken) < 8 ? 'Scattered, for now.' : `About ${Math.round(s.str / 10) * 10} men. Go near and they will challenge you, then come after you.`; };
/* kind: e = the estate, d = its defences, f = the enemy; the first in the list keep their labels when there is little room */
const PLACES = [
  { n: 'Severskoye House', x: 0, z: 0, k: 'e', go: 'The Portico', t: () => 'The manor, on its ridge above the village.' },
  { n: 'The Village', x: SX, z: 46, k: 'e', go: 'The Village Gate', t: () => `${G.hh.filter(h => !h.gone).length} households. The mood is ${moodWord(avgMood()).toLowerCase()}.` },
  { n: 'The French at Dobroye', x: FRC.x, z: FRC.z, k: 'f', go: 'Before Dobroye (the French)', t: () => campLine('french') },
  { n: 'The Poles at Kremenki', x: PLC.x, z: PLC.z, k: 'f', go: 'Before Kremenki (the Poles)', t: () => campLine('poles') },
  { n: 'The Wolf’s Nest', x: WN.x, z: WN.z, k: 'f', go: 'Before the Wolf’s Nest', t: () => campLine('wolf') },
  ...DEF.redoubts.map((r, i) => ({ n: ['The Kamenka Redoubt', 'The North Redoubt', 'The Medyn Road Redoubt'][i], x: r.x, z: r.z, k: 'd', go: ['The Kamenka Redoubt', 'The North Redoubt', 'The Medyn Road Redoubt'][i], t: () => `${postN()} men and ${2 + G.def.level} guns. ${['', 'Field earthworks.', 'Abatis and palisades.', 'Armoured with iron.'][G.def.level]}` })),
  { n: 'The New Quarter', x: 130, z: 185, k: 'e', go: 'The New Quarter', t: () => `${QTR.houses.length} households. The mood is ${moodWord(G.qtr.mood).toLowerCase()}.` },
  { n: 'Kamenka', x: KAM.x, z: 195, k: 'e', go: 'Kamenka', t: () => 'A hamlet across the high road, and the first place the outlaws make for.' },
  { n: 'The Cantonment', x: -150, z: -35, k: 'd', go: 'The Cantonment', t: () => `The battalion: ${G.army.men} men. ${G.army.cmd ? 'You are in command.' : 'You have not taken command (press U).'}` },
  { n: 'The Church', x: 74, z: 46, k: 'e', go: null, to: [78, 31, yawTo(0, 1)], t: () => 'The Intercession, and the square where the market is held on Fridays.' },
  { n: 'The Pithead', x: 88, z: -22, k: 'e', go: 'The Pithead', t: () => 'The way down into the mine.' },
  { n: 'The Tower', x: TWR.x, z: TWR.z, k: 'e', go: 'The Top of the Tower', t: () => 'The belvedere, with the great telescope at the top.' },
  { n: 'The Ugra Valley', x: -300, z: -300, k: 'e', go: 'The Ugra Valley', t: () => 'The river, the ford, the bridge and the burned farm.' },
  { n: 'Krasnaya Gorka', x: HILLS[0][0], z: HILLS[0][1], k: 'e', go: 'Krasnaya Gorka', t: () => 'A round hill in the park, with a temple on top.' },
  { n: 'Ponomarev’s Picket', x: -545, z: 296, k: 'd', go: 'Before the Wolf’s Nest', t: () => 'Cossacks, watching the Wolf’s Nest.' } ];
for (const p of PLACES) if (p.go) p.to = (destOf(p.go) || []).slice(1);
const PCOL = { e: '#6a4a22', d: '#2a5a3a', f: '#a02018' };
function travelTo(d){ if (mounted) dismount(true); px = d[0]; pz = d[1]; yaw = d[2]; pitch = 0; feetY = d[3] !== undefined ? d[3] : floorH(px, pz); camY = feetY + 1.62; if (typeof guardsTeleport === 'function') guardsTeleport(); toggleMap(false); lockPointer(); }
const mvX = x => big.width / 2 + (x - MV.cx) * MV.s, mvZ = z => big.height / 2 + (z - MV.cz) * MV.s;
function mvClamp(){ const lo = big.width / 1950, hi = 14; MV.s = clamp(MV.s, lo, hi); const hv = big.width / 2 / MV.s, fit = (c, a, b) => b - a <= hv * 2 ? (a + b) / 2 : clamp(c, a + hv, b - hv); MV.cx = fit(MV.cx, WORLD.x0 - 30, WORLD.x1 + 30); MV.cz = fit(MV.cz, WORLD.z0 - 30, WORLD.z1 + 30); }
function mvDraw(){ if (MV.queued) return; MV.queued = true; requestAnimationFrame(() => { MV.queued = false; if (mapOpen) drawBigMap(); }); }
function markFlag(g, x, y, k){ g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = '#3a1210'; g.fillStyle = '#d8281e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -22); g.stroke(); g.beginPath(); g.moveTo(0, -22); g.lineTo(15, -17); g.lineTo(0, -11); g.closePath(); g.fill(); g.stroke(); g.restore(); }
{ const _db = drawBigMap; drawBigMap = function(){ const est = mapMode !== 'house'; $('mapZoom').classList.toggle('hidden', !est); $('mapHint').textContent = est ? 'Drag to move, scroll or pinch to zoom. Click a place or a cottage to go there, or open ground to mark it.' : ''; if (!est){ mvCard(null); _db(); return; }
    const g = bctx, w = big.width, h = big.height; if (!MV.s) MV.s = w / 760; mvClamp(); const s = MV.s; $('mapTitle').textContent = 'The Estate of Severskoye'; document.querySelectorAll('#mapTabs button').forEach(b => b.classList.toggle('on', b.dataset.m === mapMode));
    g.fillStyle = '#efe2c2'; g.fillRect(0, 0, w, h); g.save(); g.lineJoin = 'round';
    const disc = (x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(mvX(x), mvZ(z), r * s, 0, PI * 2); g.fill(); };
    for (const [x, z, r] of [...FRC.woods, ...PLC.woods, ...BFLD.woods, ...BFIELDS.fort.woods, [FRC.x - 120, FRC.z - 60, 70], [FRC.x + 130, FRC.z - 40, 70], [PLC.x + 140, PLC.z - 120, 80], [PLC.x + 150, PLC.z + 130, 70]]) disc(x, z, r, 'rgba(40,70,50,.28)');
    for (const [x, z, r] of HILLS) for (let k = 1; k <= 3; k++){ g.strokeStyle = 'rgba(120,90,50,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(mvX(x), mvZ(z), r * s * k / 3, 0, PI * 2); g.stroke(); }
    g.strokeStyle = 'rgba(120,160,190,.9)'; g.lineWidth = Math.max(3, s * 8); g.beginPath(); for (let x = BFLD.x0 - 30; x <= BFLD.x1 + 30; x += 5) g.lineTo(mvX(x), mvZ(BFLD.riverZ + 8 * Math.sin(x * .02))); g.stroke();
    g.strokeStyle = 'rgba(120,95,65,.7)'; g.lineWidth = Math.max(2, s * 2); g.setLineDash([8, 6]); g.beginPath(); for (const [x, z] of [[-62, 244], [-150, 290], [-260, 322], [-380, 330], [-470, 318], [-548, 296], [WN.x, WN.z]]) g.lineTo(mvX(x), mvZ(z)); g.stroke(); g.setLineDash([]);
    drawPlan(g, mvX, mvZ, s, s > 7);
    for (const q of QTR.houses){ g.fillStyle = q.rich ? '#8a4422' : '#6a4a30'; g.fillRect(mvX(q.x - 3.2), mvZ(q.z - 3), 6.4 * s, 6 * s); } for (const q of KAM.huts){ const r = q.footRect; g.fillStyle = '#6a4a30'; g.fillRect(mvX(r[0]), mvZ(r[2]), (r[1] - r[0]) * s, (r[3] - r[2]) * s); }
    for (const k in CAMPS){ const F = FACT[k]; disc(F.x, F.z, CAMPS[k].R + 80, 'rgba(160,32,24,.08)'); disc(F.x, F.z, CAMPS[k].R, 'rgba(160,32,24,.22)'); }
    g.strokeStyle = 'rgba(60,40,20,.8)'; g.lineWidth = Math.max(2, s * .6); g.setLineDash([6, 4]); g.strokeRect(mvX(GRD.x0), mvZ(GRD.z0), (GRD.x1 - GRD.x0) * s, (GRD.z1 - GRD.z0) * s); g.setLineDash([]);
    for (const r of DEF.redoubts){ g.save(); g.translate(mvX(r.x), mvZ(r.z)); g.rotate(-r.face); const a = Math.max(9, 15 * s); g.fillStyle = G.def.level >= 3 ? '#4a4c52' : '#7a5a30'; g.fillRect(-a, -a, a * 2, a * 2); g.restore(); }
    /* the places: a dot always, and the name wherever there is room for it */
    const used = []; g.textAlign = 'center'; g.font = `600 27px ${SERIF}`; for (const p of PLACES){ const x = mvX(p.x), y = mvZ(p.z), on = p === MV.hov || p === MV.sel; g.fillStyle = PCOL[p.k]; g.strokeStyle = '#fff3d6'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, on ? 12 : 8, 0, PI * 2); g.fill(); g.stroke();
      if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue; const tw = g.measureText(p.n).width / 2 + 6, lx = clamp(x, tw, w - tw), b = [lx - tw, lx + tw, y - 42, y - 12]; if (!on && used.some(u => b[0] < u[1] && b[1] > u[0] && b[2] < u[3] && b[3] > u[2])) continue; used.push(b); g.lineWidth = 6; g.strokeStyle = 'rgba(239,226,194,.92)'; g.strokeText(p.n, lx, y - 19); g.fillStyle = PCOL[p.k]; g.fillText(p.n, lx, y - 19); }
    if (MV.sel && MV.sel.hut){ const r = MV.sel.hut.footRect; g.strokeStyle = '#d8281e'; g.lineWidth = 3; g.strokeRect(mvX(r[0]) - 3, mvZ(r[2]) - 3, (r[1] - r[0]) * s + 6, (r[3] - r[2]) * s + 6); }
    if (G.mark) markFlag(g, mvX(G.mark.x), mvZ(G.mark.z), 1.5); drawArrow(g, mvX(px), mvZ(pz), 20);
    g.fillStyle = '#3a2412'; g.font = `italic 26px ${SERIF}`; g.textAlign = 'left'; g.fillText('N ↑', 18, 36); const bar = [25, 50, 100, 250, 500].find(m => m * s > 120) || 500; g.fillRect(18, h - 24, bar * s, 4); g.fillText(`${bar} m`, 18, h - 34); g.restore(); mvPlace(); }; }
/* what lies under the pointer */
function mvPick(cx, cy){ const r = big.getBoundingClientRect(), k = big.width / r.width, x = (cx - r.left) * k, y = (cy - r.top) * k, wx = MV.cx + (x - big.width / 2) / MV.s, wz = MV.cz + (y - big.height / 2) / MV.s; let b = null, bd = 17 * k;
  for (const p of PLACES){ const d = Math.hypot(mvX(p.x) - x, mvZ(p.z) - y); if (d < bd){ bd = d; b = p; } } if (b) return b;
  if (MV.s > 1.6) for (let i = 0; i < VIL.huts.length; i++){ const q = VIL.huts[i], f = q.footRect; if (wx > f[0] - 1 && wx < f[1] + 1 && wz > f[2] - 1 && wz < f[3] + 1) return { hut: q, i, x: q.x, z: q.z, n: `The ${HH[i].plural}`, to: [q.door.x, q.door.z, yawTo(q.x - q.door.x, q.z - q.door.z)], t: () => q.burned ? 'Burned.' : G.hh[i].gone ? 'The cottage stands empty.' : `${HH[i].head}’s household. Mood: ${moodWord(G.hh[i].mood).toLowerCase()}.` }; }
  return { ground: true, x: clamp(wx, WORLD.x0, WORLD.x1), z: clamp(wz, WORLD.z0, WORLD.z1), n: 'Open ground', t: () => '' }; }
function mvPlace(){ const p = MV.sel || MV.hov; if (!p || MINF.classList.contains('hidden')) return; const k = big.clientWidth / big.width, x = mvX(p.x) * k, y = mvZ(p.z) * k, W = big.clientWidth, H = big.clientHeight, w = MINF.offsetWidth, h = MINF.offsetHeight; if (MV.sel && (x < 0 || y < 0 || x > W || y > H)){ mvCard(null); return; } MINF.style.left = clamp(x + (x + w + 20 > W ? -w - 16 : 16), 4, Math.max(4, W - w - 4)) + 'px'; MINF.style.top = clamp(y + 10, 4, Math.max(4, H - h - 4)) + 'px'; }
function mvCard(p, pin){ MV.sel = pin ? p : null; MV.hov = pin ? null : p; MINF.classList.toggle('hidden', !p); MINF.classList.toggle('pin', !!pin); if (!p) return; MINF.innerHTML = `<b>${p.n}</b><br>${[p.t(), `${Math.round(Math.hypot(p.x - px, p.z - pz))} m from you.`].filter(Boolean).join(' ')}`;
  if (pin){ const add = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); MINF.appendChild(b); };
    if (p.to && p.to.length) add(p.k === 'f' ? 'Go to the edge of their country' : 'Go there', () => travelTo(p.to)); add('Mark it on the map', () => { G.mark = { x: p.x, z: p.z, n: p.ground ? null : p.n }; save(); mvCard(null); mvDraw(); }); if (G.mark) add('Remove the mark', () => { G.mark = null; save(); mvCard(null); mvDraw(); }); } mvPlace(); }
function mvZoom(f, cx, cy){ const r = big.getBoundingClientRect(), k = big.width / r.width, x = cx === undefined ? 0 : (cx - r.left) * k - big.width / 2, y = cy === undefined ? 0 : (cy - r.top) * k - big.height / 2, s0 = MV.s; MV.s *= f; mvClamp(); MV.cx += x / s0 - x / MV.s; MV.cz += y / s0 - y / MV.s; mvDraw(); }
{ const P = MV.ptr, live = () => mapMode !== 'house';
  big.addEventListener('pointerdown', e => { if (!live()) return; big.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) MV.moved = 0; else MV.moved = 99; });
  big.addEventListener('pointermove', e => { if (!live()) return; const o = P.get(e.pointerId); if (!o){ if (MV.sel) return; const p = mvPick(e.clientX, e.clientY), q = p.ground ? null : p; big.classList.toggle('hot', !!q); if ((q && q.n) !== (MV.hov && MV.hov.n)){ mvCard(q); mvDraw(); } return; }
    const k = big.width / big.getBoundingClientRect().width, a = [...P.values()], d0 = a.length > 1 ? Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) : 0, dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY; MV.moved += Math.hypot(dx, dy); if (MV.moved < 5) return; big.classList.add('drag');
    MV.cx -= dx * k / MV.s / a.length; MV.cz -= dy * k / MV.s / a.length; if (a.length > 1 && d0 > 10) mvZoom(Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) / d0, (a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2); mvClamp(); mvDraw(); });
  const up = (e, click) => { if (!P.delete(e.pointerId)) return; if (P.size) return; big.classList.remove('drag'); if (click && MV.moved < 5){ if (MV.sel) mvCard(null); else mvCard(mvPick(e.clientX, e.clientY), true); mvDraw(); } };
  big.addEventListener('pointerup', e => up(e, true)); big.addEventListener('pointercancel', e => up(e, false)); big.addEventListener('pointerleave', () => { if (!MV.sel && MV.hov){ mvCard(null); mvDraw(); } });
  big.addEventListener('wheel', e => { if (!live()) return; e.preventDefault(); mvZoom(Math.exp(-clamp(e.deltaY, -120, 120) * .0025), e.clientX, e.clientY); }, { passive: false });
  const [a, b, c] = $('mapZoom').children; a.addEventListener('click', () => mvZoom(1.5)); b.addEventListener('click', () => mvZoom(1 / 1.5)); c.addEventListener('click', () => { MV.cx = px; MV.cz = pz; MV.s = Math.max(MV.s, 3); mvDraw(); }); }
{ const _tm = toggleMap; toggleMap = function(f){ mvCard(null); MV.ptr.clear(); _tm(f); }; }
/* the mark and the redoubts on the small plan; the mark sits on the rim, pointing the way, until it is near */
{ const _dm = drawMini; drawMini = function(){ _dm(); const g = mctx, w = mini.width, s = 6.2, c = w / 2; g.save(); g.beginPath(); g.arc(c, c, c, 0, PI * 2); g.clip();
    for (const r of DEF.redoubts){ if (Math.hypot(r.x - px, r.z - pz) > 60) continue; g.save(); g.translate(c + (r.x - px) * s, c + (r.z - pz) * s); g.rotate(-r.face); g.strokeStyle = '#7a5a30'; g.lineWidth = 16; g.strokeRect(-14 * s, -14 * s, 28 * s, 28 * s); g.restore(); }
    if (G.mark){ const dx = G.mark.x - px, dz = G.mark.z - pz, d = Math.hypot(dx, dz); if (d * s < c - 24) markFlag(g, c + dx * s, c + dz * s, 1.3); else { const x = c + dx / d * (c - 16), y = c + dz / d * (c - 16); g.fillStyle = '#d8281e'; g.strokeStyle = '#fff3d6'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 10, 0, PI * 2); g.fill(); g.stroke(); g.fillStyle = '#8a1a12'; g.font = `600 24px ${SERIF}`; g.textAlign = 'center'; g.fillText(`${Math.round(d)} m`, c, w - 34); } } g.restore(); }; }
ANIM.push(() => { if (G.mark && !gamePaused() && !BATTLE.on && Math.hypot(G.mark.x - px, G.mark.z - pz) < 7){ toast(`You have reached ${G.mark.n ? G.mark.n.replace(/^The /, 'the ') : 'the place you marked'}.`); G.mark = null; save(); } });
