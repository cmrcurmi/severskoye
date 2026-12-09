/* ------------------------------------------------------------------ bodies: the shapes of people and horses, shared by every way the game draws them
   Inserted by patches.py after the geometry helpers (not in PARTS): the household heads and the horses are built before the parts load.
   GFX.q is the quality chosen in the ? panel ('low' | 'med' | 'high'), kept in its own localStorage key. At 'low' nothing here is used and the figures are the old boxes.
   Every shape keeps the old joints: a leg hangs from its hip (0 at the top), an arm from its shoulder, a horse's leg from the body; so every pose still works.
   Shapes carry vertex colours: white where the coat or the instance colour should show, dark where boots, hooves and manes keep their own colour. */
const GFX = (() => { let q = null; try { q = localStorage.getItem('severskoye-gfx'); } catch (e) {} if (!['low', 'med', 'high'].includes(q)) q = isTouch ? 'low' : 'med';
  return { q, hi: q !== 'low', top: q === 'high', near: q === 'high' ? 60 : 25, nmax: q === 'high' ? 260 : 110, seg: q === 'high' ? 12 : 8 }; })();
function gfxSet(q){ if (q === GFX.q) return; try { if (typeof save === 'function' && typeof started !== 'undefined' && started) save(); localStorage.setItem('severskoye-gfx', q); } catch (e) {} location.reload(); }

/* ---- helpers: vertex colour, merging with colour and uv ---- */
const BKW = new THREE.Color(1, 1, 1);
function bkCol(g, c){ if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3), fixed = typeof c === 'function' ? null : (c && c.isColor ? c : c === undefined ? BKW : LIN(c));
  for (let i = 0; i < n; i++){ const k = fixed || c(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g; }
function bkUV(g, u, v){ const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u, v); return g; }
function bkMerge(list){ let n = 0; const L = list.map(g => { if (g.index) g = g.toNonIndexed(); if (!g.attributes.color) g = bkCol(g); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); n += g.attributes.position.count; return g; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3); let o = 0;
  for (const g of L){ pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.computeBoundingSphere(); return m; }
const bkLathe = (pts, seg = GFX.seg) => { if (pts[0][1] > pts[pts.length - 1][1]) pts = pts.slice().reverse(); /* bottom to top, or the faces turn inward */ return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), seg); };
const bkDark = (v, r = 1, g = 1, b = 1) => new THREE.Color(v * r, v * g, v * b);

/* ---- the face: one small texture, eyes, brows, mouth, a little colour in the cheeks ---- */
const BKM = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#d8a888'; x.fillRect(0, 0, 128, 64); const u = 32; /* the front of a three.js sphere is at u = .25 */
  x.fillStyle = 'rgba(200,110,90,.35)'; for (const s of [-1, 1]){ x.beginPath(); x.ellipse(u + s * 8, 36, 4, 3, 0, 0, 7); x.fill(); }
  for (const s of [-1, 1]){ x.fillStyle = '#f2ece4'; x.fillRect(u + s * 5 - 2, 28, 4, 3); x.fillStyle = '#2a1e18'; x.fillRect(u + s * 5 - 1, 28, 2, 3); x.fillStyle = '#4a3020'; x.fillRect(u + s * 5 - 3, 25, 6, 1.5); }
  x.fillStyle = 'rgba(120,60,40,.5)'; x.fillRect(u - 1, 31, 2, 5); x.fillStyle = '#8a4a40'; x.fillRect(u - 3.5, 41, 7, 1.6);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  const skin = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8 }); skin.color = LIN('#d8a888');
  return { faceTex: t, face: new THREE.MeshStandardMaterial({ map: t, roughness: .75 }), skin }; })();

/* ---- people ---- */
/* a leg from the hip (y 0) to the sole (y -.86); kind 'boot' (dark to below the knee), 'shoe', 'lapti' (bast shoes and linen wraps with cords); part 'all', 'thigh' or 'shin' (the shin from its knee, at y 0) */
const BK_KNEE = -.44;
function bkLeg(kind = 'shoe', part = 'all'){ const th = [[0, .02], [.07, .02], [.088, -.06], [.082, -.18], [.066, -.34], [.056, BK_KNEE]], sh = [[.056, BK_KNEE], [.06, -.53], [.062, -.6], [.05, -.7], [.04, -.79], [0, -.79]];
  const pts = part === 'thigh' ? th.concat([[0, BK_KNEE - .01]]) : part === 'shin' ? [[0, BK_KNEE + .01]].concat(sh) : th.concat(sh.slice(1)), L = [];
  const leg = bkLathe(pts); leg.scale(1, 1, 1.08); L.push(leg);
  if (part !== 'thigh'){ const ft = new THREE.BoxGeometry(.1, .075, .22, 1, 1, 2); ft.translate(0, -.822, .045); const p = ft.attributes.position; for (let i = 0; i < p.count; i++){ const z = p.getZ(i), y = p.getY(i); if (z > .1) p.setX(i, p.getX(i) * .75); if (z > .1 && y > -.8) p.setY(i, y - .02); } ft.computeVertexNormals(); L.push(ft); }
  const g = bkMerge(L.map(q => bkCol(q, (x, y, z) => { if (y < -.785) return kind === 'lapti' ? bkDark(.62, 1, .82, .5) : bkDark(.09);
    if (kind === 'boot' && y < -.38) return y > -.42 ? bkDark(.05) : bkDark(.1); if (kind === 'lapti' && y < -.5){ const k = Math.abs(((y * 18 + x * 9 + 100) % 2) - 1); return k < .16 ? bkDark(.45, 1, .85, .6) : BKW; } return BKW; })));
  if (part === 'shin') g.translate(0, -BK_KNEE, 0); return g; }
/* a coat from the hem to the collar; shoulder is the height of the shoulders (where the arms hang from) */
function bkTorso(o = {}){ const S = o.shoulder || 1.5, h0 = o.gown ? .05 : o.long ? .4 : .62, w = S - 1.5;
  const pts = o.short ? [[0, .88], [.2, .88], [.205, 1.04 + w * .6], [.215, 1.18 + w], [.228, 1.33 + w], [.212, S - .05], [.155, S + .02], [.075, S + .06], [.06, S + .14], [0, S + .14]] : o.gown ? [[0, h0], [.42, h0], [.36, .4], [.27, .8], [.2, 1.02 + w], [.205, 1.1 + w], [.22, 1.3 + w], [.205, S - .05], [.15, S + .02], [.07, S + .06], [.055, S + .14], [0, S + .14]]
    : [[0, h0], [o.long ? .3 : .275, h0], [o.long ? .27 : .262, h0 + .1], [.235, .86], [.205, .98 + w * .6], [.2, 1.04 + w * .6], [.215, 1.18 + w], [.228, 1.33 + w], [.212, S - .05], [.155, S + .02], [.075, S + .06], [.06, S + .14], [0, S + .14]];
  const g = bkLathe(pts, GFX.top ? 16 : 10); g.scale(1.16, 1, .8);
  return bkMerge([bkCol(g, (x, y, z) => o.sash && y > .93 + w * .6 && y < 1.0 + w * .6 ? bkDark(.55) : y > S + .045 && o.collar ? bkDark(.7) : (z > .15 && Math.abs(x) < .012 && y > 1.0 && y < S - .02 && !o.gown) ? bkDark(.55) : BKW)]); }
/* a head, centred at 0, with neck, nose and ears; the face comes from BKM.face */
function bkHead(){ const s = GFX.top ? [16, 12] : [12, 9], hd = new THREE.SphereGeometry(.125, s[0], s[1]); hd.scale(.95, 1.1, 1.02);
  const nose = new THREE.ConeGeometry(.02, .06, 5); nose.rotateX(PI / 2); nose.translate(0, -.012, .128); bkUV(nose, .25, .44);
  const ears = [-1, 1].map(k => { const e = new THREE.SphereGeometry(.032, 6, 5); e.scale(.4, 1, .65); e.translate(k * .118, 0, -.005); return bkUV(e, .75, .5); });
  const neck = new THREE.CylinderGeometry(.055, .06, .14, 8, 1, true); neck.translate(0, -.15, -.01); bkUV(neck, .75, .3);
  const chin = new THREE.SphereGeometry(.06, 8, 6); chin.scale(1.2, .7, .9); chin.translate(0, -.085, .06); bkUV(chin, .25, .25);
  return bkMerge([hd, nose, chin, neck, ...ears]); }
/* an arm from the shoulder (y 0) to the wrist (y -.58); a hand below it */
function bkArm(){ const g = bkLathe([[0, .02], [.062, .01], [.068, -.06], [.064, -.18], [.056, -.3], [.053, -.36], [.049, -.5], [.06, -.52], [.058, -.58], [0, -.58]]); g.scale(1, 1, .95);
  const sh = new THREE.SphereGeometry(.078, 10, 8); sh.scale(1, .9, 1); /* the shoulder, so the sleeve grows out of the coat */
  return bkMerge([bkCol(sh), bkCol(g, (x, y) => y < -.51 ? bkDark(.82) : BKW)]); }
function bkHand(){ const h = new THREE.SphereGeometry(.05, 8, 6); h.scale(.8, 1.3, .6); h.translate(0, -.635, .005); const th = new THREE.SphereGeometry(.018, 5, 4); th.scale(.8, 1.4, .8); th.translate(0, -.62, .03); return bkMerge([h, th]); }

/* ---- horses: the Herd's frame (the body centred at 1.25 m, legs hung from .95 m at x ±.16, z ±.55) ---- */
function bkHorseBody(){ const b = bkLathe([[0, -.82], [.17, -.79], [.26, -.7], [.3, -.52], [.305, -.25], [.31, .05], [.3, .35], [.28, .58], [.22, .74], [.12, .8], [0, .82]], GFX.top ? 16 : 10); b.rotateX(PI / 2); b.scale(.86, 1, 1);
  const p = b.attributes.position; for (let i = 0; i < p.count; i++){ const z = p.getZ(i), y = p.getY(i); if (y > 0) p.setY(i, y + Math.max(0, -z - .2) * .08); if (y < -.15) p.setY(i, y * (1 - Math.max(0, z) * .15)); } b.computeVertexNormals();
  const tail = new THREE.ConeGeometry(.075, .8, 6); tail.translate(0, -.4, 0); tail.rotateX(.5); tail.translate(0, .2, -.8);
  return bkMerge([bkCol(b), bkCol(tail, bkDark(.14))]); }
function bkHorseNeck(){ const n = bkLathe([[0, -.44], [.23, -.4], [.2, -.1], [.155, .18], [.125, .36], [0, .42]], GFX.top ? 12 : 8); n.scale(.78, 1, 1.22);
  const mane = new THREE.BoxGeometry(.05, .8, .1); mane.translate(0, .02, -.15); return bkMerge([bkCol(n), bkCol(mane, bkDark(.13))]); }
function bkHorseHead(){ const h = bkLathe([[0, -.31], [.12, -.29], [.135, -.17], [.11, .02], [.088, .18], [.085, .26], [0, .31]], GFX.top ? 10 : 8); h.rotateX(PI / 2); h.scale(.8, 1.12, 1);
  const L = [bkCol(h, (x, y, z) => z > .24 ? bkDark(.55) : BKW)]; for (const s of [-1, 1]){ const e = new THREE.ConeGeometry(.035, .13, 5); e.rotateZ(-s * .2); e.translate(s * .06, .16, -.23); L.push(bkCol(e));
    const ey = new THREE.SphereGeometry(.022, 6, 4); ey.translate(s * .1, .05, -.12); L.push(bkCol(ey, bkDark(.05))); const ns = new THREE.SphereGeometry(.018, 5, 4); ns.translate(s * .045, -.02, .3); L.push(bkCol(ns, bkDark(.08))); }
  const fl = new THREE.BoxGeometry(.04, .14, .14); fl.translate(0, .17, -.2); L.push(bkCol(fl, bkDark(.13))); return bkMerge(L); }
function bkHorseLeg(len = .95){ const k = len / .95, g = bkLathe([[0, .02], [.085, .02], [.092, -.1], [.068, -.38], [.054, -.45], [.058, -.5], [.04, -.62], [.034, -.76], [.048, -.82], [.042, -.87], [.058, -.93], [.058, -.95], [0, -.95]], GFX.top ? 9 : 7); g.scale(1, k, 1.15);
  return bkMerge([bkCol(g, (x, y) => y < -.87 * k ? bkDark(.12) : BKW)]); }
/* a whole standing horse as one mesh, in place of makeHorseStatic's boxes */
function bkHorseMesh(colour){ const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), at = (g, x, y, z, rx = 0) => g.applyMatrix4(m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, 0, 0)), one));
  const L = [at(bkHorseBody(), 0, 1.25, 0), at(bkHorseNeck(), 0, 1.65, .78, .55), at(bkHorseHead(), 0, 1.95, 1.1, .45)]; for (const [x, z] of [[-.16, .55], [.16, .55], [-.16, -.55], [.16, -.55]]) L.push(at(bkHorseLeg(), x, .95, z));
  const o = new THREE.Mesh(bkMerge(L), mat(colour, { roughness: .75, vertexColors: true })); o.castShadow = true; o.receiveShadow = true; return o; }

/* ---- putting the shapes on a single figure (makeFigure, makePeasant): shared geometry, materials that take vertex colour ---- */
const BKG = {}; const bkG = (k, f) => BKG[k] || (BKG[k] = f());
const BKVC = new Map(); function bkVC(m){ if (m.vertexColors) return m; if (!BKVC.has(m)){ const c = m.clone(); c.vertexColors = true; BKVC.set(m, c); } return BKVC.get(m); }
function bkMesh(geo, m, p, x = 0, y = 0, z = 0){ const o = new THREE.Mesh(geo, bkVC(m)); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
/* a leg on its hip; on 'high' the shin hangs from a knee that bends, and the knee is returned */
function bkLegOn(hip, kind, m){ if (!GFX.top){ bkMesh(bkG('leg' + kind, () => bkLeg(kind)), m, hip); return null; } bkMesh(bkG('th' + kind, () => bkLeg(kind, 'thigh')), m, hip); const kn = new THREE.Group(); kn.position.y = BK_KNEE; hip.add(kn); bkMesh(bkG('sh' + kind, () => bkLeg(kind, 'shin')), m, kn); return kn; }
function bkArmOn(sh, m){ bkMesh(bkG('arm', bkArm), m, sh); bkMesh(bkG('hand', bkHand), BKM.skin, sh); }
function bkHeadOn(fig, y = 1.7){ return bkMesh(bkG('head', bkHead), BKM.face, fig, 0, y, 0); }
function bkTorsoOn(fig, m, o = {}){ return bkMesh(bkG('t' + JSON.stringify(o), () => bkTorso(o)), m, fig); }

/* ---- what else the setting changes: how fine the picture is, and how sharp the sun's shadows ---- */
renderer.setPixelRatio(Math.min(devicePixelRatio, { low: 1, med: 1.5, high: 2 }[GFX.q]));
{ const n = { low: 1024, med: 2048, high: 4096 }[GFX.q]; sun.shadow.mapSize.set(n, n); }
/* ---- the choice, on the title page (which is also the ? page) ---- */
{ const e = document.getElementById('introReset'); if (e){ const d = document.createElement('div'); d.id = 'gfxRow'; d.style.cssText = 'margin-top:14px;font:15px Georgia,serif;color:#5a3a14';
    d.innerHTML = 'Graphics: ' + ['low', 'med', 'high'].map(q => `<button data-q="${q}" style="margin:0 3px;padding:4px 12px;background:${q === GFX.q ? '#8a6a2c' : 'transparent'};color:${q === GFX.q ? '#f4ead2' : '#5a3a14'};border:1px solid #8a6a2c;font:14px Georgia,serif;cursor:pointer">${{ low: 'Low', med: 'Medium', high: 'High' }[q]}</button>`).join('') + ' <span style="font-size:12px;opacity:.75">People and horses, shadows, sharpness. Changing it saves the game and reloads.</span>';
    e.after(d); d.addEventListener('click', ev => { const q = ev.target && ev.target.dataset && ev.target.dataset.q; if (q){ ev.stopPropagation(); gfxSet(q); } }); } }
