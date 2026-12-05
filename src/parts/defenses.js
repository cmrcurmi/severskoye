/* ------------------------------------------------------------------ the defences of Severskoye: three redoubts on the approaches, earth and timber, then iron */
const DEF = { redoubts: [] }; const EARTHM = mat('#a09484', { roughness: 1, map: T.snow });
const DFN0 = scene.children.length;
/* the firing step behind a redoubt's parapet: whoever stands at the parapet is placed by this */
const crestY = (x, z) => BASEH(x, z) + 2;
/* the section through the works, by the distance u outside the line of the parapet (negative inside), as the engineers of 1813 drew it:
   firing step, parapet, berm, ditch with palisade, covered by a glacis that slopes away to nothing. RDT.h is added to BASEH */
const RDT = { S: 14, G: 18, at: [], ditch: 2.3, h(l, f){ const u = Math.max(Math.abs(l), Math.abs(f)) - 14; if (u > 18) return 0; const road = f < 0 && Math.abs(l) < 4 && -f >= Math.abs(l); if (u < -4.6) return 0; if (u < -1.2){ if (road) return 0; if (f > Math.abs(l) && [-7, 0, 7].some(e => Math.abs(l - e) < 2.3)) return 1.5; return u < -3.4 ? 2 * (u + 4.6) / 1.2 : 2; } if (u < 4.2 || road) return 0; return u < 5.6 ? -RDT.ditch * (u - 4.2) / 1.4 : u < 8.2 ? -RDT.ditch : u < 9.4 ? -RDT.ditch + (RDT.ditch + 1) * (u - 8.2) / 1.2 : 1 - (u - 9.4) / 8.6; } };
GROUND_FNS.push((x, z) => { for (const R of RDT.at){ const dx = x - R.x, dz = z - R.z; if (Math.abs(dx) > 46 || Math.abs(dz) > 46) continue; const l = dx * R.c - dz * R.s, f = dx * R.s + dz * R.c; if (Math.abs(l) < 32 && Math.abs(f) < 32) return BASEH(x, z) + RDT.h(l, f); } });
/* the ground of a redoubt: a sheet laid over a hole in the country, with its lines along the works so that the ditch has clean edges */
function redoubtGround(R, W){ const f = R.face, c = Math.cos(f), s = Math.sin(f), e = 24.5 * (Math.abs(c) + Math.abs(s)), E = e * (Math.abs(c) + Math.abs(s)) + 2.5; RDT.at.push({ x: R.x, z: R.z, c, s }); HOLES_G.push([R.x - e, R.x + e, R.z - e, R.z + e]);
  const L = [0, 4, 4.05, 8, 12, 14, 18.2, 19.6, 22.2, 23.4, 25.5, 28, 32]; for (let q = 36; q < E - 1; q += 5) L.push(q); L.push(E, E + .6); const A = [...L.slice(1).map(q => -q).reverse(), ...L], n = A.length, pos = [], g1 = [], g2 = []; for (const b of A) for (const a of A){ const [x, z] = W(a, b), u = Math.max(Math.abs(a), Math.abs(b)) - 14; pos.push(x, BASEH(x, z) + .03 + (u > E - 14 + .3 ? -1 : u < 4 ? 0 : RDT.h(a, b)), z); }
  for (let j = 1; j < n; j++) for (let i = 1; i < n; i++){ const k = j * n + i, a = k - n - 1, b = k - n, d = k - 1, ma = (A[i] + A[i - 1]) / 2, mb = (A[j] + A[j - 1]) / 2, u = Math.max(Math.abs(ma), Math.abs(mb)) - 14, T3 = u > 4.2 && u < 9.4 && !(mb < 0 && Math.abs(ma) < 4) ? g2 : g1; ma * mb > 0 ? T3.push(a, d, k, a, k, b) : T3.push(a, d, b, b, d, k); }
  for (const [ix, m] of [[g1, M.snow], [g2, EARTHM]]){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix); const o = new THREE.Mesh(ix === g2 ? g.toNonIndexed() : g, m); o.geometry.computeVertexNormals(); worldUV(o.geometry, 0, 0, 0, 8); o.receiveShadow = true; o.userData.keep = true; scene.add(o); } }
function redoubt(name, x, z, face, dir){
  const R = { name, x, z, face, dir, l2: new THREE.Group(), l3: new THREE.Group(), guns: [] }; scene.add(R.l2, R.l3); R.l2.userData.dynamic = R.l3.userData.dynamic = true;
  const fx = Math.sin(face), fz = Math.cos(face), rx = Math.cos(face), rz = -Math.sin(face);
  const W = (lat, fwd) => [x + rx * lat + fx * fwd, z + rz * lat + fz * fwd];
  const earthM = EARTHM, S = 14, H = 2.9;
  const earth = [], gab = [], wood = [], iron = [], ironDark = [];
  redoubtGround(R, W);
  /* the parapet: four sides, mitred at the corners; the front is cut by three embrasures, splayed outwards, and the rear by the gorge */
  const SIDE = [(q, d) => W(q, d), (q, d) => W(d, -q), (q, d) => W(-q, -d), (q, d) => W(-d, q)], PAR = [[-1.95, -.4], [-1.9, 2], [-1.5, 3.3], [1.5, 2.8], [3.3, -.05], [3.4, -.5]], STEP = [[-4.7, -.2], [-3.4, 2], [-1.6, 2]], SOLE = PAR.map(([u, h]) => [u, Math.min(h, 2.1)]);
  const loft = (k, P, a, b, capA, capB) => { const v = [], n = Math.max(1, Math.round((b(0) - a(0)) / 2.4)), pt = (u, h, w) => { const q = a(u) + (b(u) - a(u)) * w, [x, z] = SIDE[k](q, S + u); return [x, BASEH(x, z) + h, z]; }; for (let i = 0; i < n; i++) for (let j = 1; j < P.length; j++){ const A0 = pt(...P[j - 1], i / n), B0 = pt(...P[j], i / n), A1 = pt(...P[j - 1], (i + 1) / n), B1 = pt(...P[j], (i + 1) / n); v.push(...A0, ...B0, ...A1, ...A1, ...B0, ...B1); }
    const cap = w => { for (let j = 1; j < P.length; j++){ const A = pt(...P[j - 1], w), B2 = pt(...P[j], w), C = pt(P[j][0], -.5, w), D = pt(P[j - 1][0], -.5, w); w ? v.push(...A, ...B2, ...C, ...A, ...C, ...D) : v.push(...A, ...C, ...B2, ...A, ...D, ...C); } }; if (capA) cap(0); if (capB) cap(1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); worldUV(g, 0, 0, 0, 3); earth.push(g); };
  const lo = u => -S - u, hi = u => S + u, K = q => () => q, ch = (e, s) => u => e + s * (.5 + clamp(u + 1.9, 0, 3.4) * .3);
  for (const k of [1, 3]){ loft(k, PAR, lo, hi); loft(k, STEP, lo, hi); } loft(2, PAR, lo, K(-4), 0, 1); loft(2, PAR, K(4), hi, 1, 0); loft(2, STEP, lo, K(-4), 0, 1); loft(2, STEP, K(4), hi, 1, 0);
  loft(0, PAR, lo, ch(-7, -1), 0, 1); loft(0, PAR, ch(-7, 1), ch(0, -1), 1, 1); loft(0, PAR, ch(0, 1), ch(7, -1), 1, 1); loft(0, PAR, ch(7, 1), hi, 1, 0); for (const e of [-7, 0, 7]) loft(0, SOLE, ch(e, -1), ch(e, 1)); loft(0, STEP, lo, K(-9.3), 0, 1); loft(0, STEP, K(-4.7), K(-2.3), 1, 1); loft(0, STEP, K(2.3), K(4.7), 1, 1); loft(0, STEP, K(9.3), hi, 1, 0);
  for (let k = 0; k < 4; k++) for (let q = -S; q <= S; q += 1.3){ if (k === 2 && Math.abs(q) < 4.6) continue; const [cx, cz] = SIDE[k](q, S); addCol(cx - 1.1, cx + 1.1, cz - 1.1, cz + 1.1, -3, 40); }
  /* gabions hold up the inner face of the parapet and the cheeks of the embrasures; a row of fascines lies along the top of them */
  const gabion = (k, q, d, y) => { const [gx, gz] = SIDE[k](q, d), c = new THREE.CylinderGeometry(.4, .4, 1.06, 9, 1, true); c.translate(gx, BASEH(gx, gz) + y + .5, gz); gab.push(c); }, fasc = (k, a, b, d, y) => { const [x0, z0] = SIDE[k](a, d), [x1, z1] = SIDE[k](b, d), L = Math.hypot(x1 - x0, z1 - z0), c = new THREE.CylinderGeometry(.15, .15, L, 7); c.rotateX(PI / 2); c.rotateX(-Math.atan2(BASEH(x1, z1) - BASEH(x0, z0), L)); c.rotateY(Math.atan2(x1 - x0, z1 - z0)); c.translate((x0 + x1) / 2, (BASEH(x0, z0) + BASEH(x1, z1)) / 2 + y, (z0 + z1) / 2); gab.push(c); };
  for (let k = 0; k < 4; k++) for (let q = -S + 2.2; q <= S - 2.1; q += .86){ if (k === 2 && Math.abs(q) < 4.5 || k === 0 && [-7, 0, 7].some(e => Math.abs(q - e) < .95)) continue; gabion(k, q, S - 1.86, 1.98); if (q + .86 <= S - 2) fasc(k, q - .3, q + .7, S - 1.72, 3.14); }
  for (const e of [-7, 0, 7]) for (const s of [-1, 1]) for (const u of [-1.2, -.3, .6]) gabion(0, e + s * (.82 + (u + 1.9) * .3), S + u, 2.02);
  /* the guns behind the embrasures */
  const gunM = mat('#3a4a2a', { roughness: .7 }), bronze = M.gilt;
  for (const l of [-7, 0, 7]){ const [gx, gz] = W(l, S - 3.2), gy = BASEH(gx, gz) + 1.5; const g = grp(gx, gz, face, gy); B(4.4, 2.2, 5, earthM, 0, -2.5, -.2, g, true); addCol(gx - 2, gx + 2, gz - 2, gz + 2, -3, gy + 1.4); B(3.6, .3, 4.2, M.darkwood, 0, -.3, 0, g); B(.55, .3, 2.6, gunM, 0, .42, -.6, g, true).rotation.x = -.26;
    for (const s of [-1, 1]){ const w = cyl(.7, .7, .12, gunM, s * .55, .7, -.2, g, 14); w.rotation.z = PI / 2; } rod(.18, 2.3, bronze, 0, 1.2, .7, g, 'z'); R.guns.push(g); CANNONS.push({ x: gx, z: gz, y: gy - 1.5, g }); }
  /* a powder bunker and the colour on its staff */
  { const [bx, bz] = W(0, -S + 6); const g = grp(bx, bz, face, BASEH(bx, bz)); B(5.1, 1.6, 3.5, M.stone, 0, -1.55, 0, g); B(5, 1.8, 3.4, M.logs, 0, 0, 0, g, true); const r = prism(4.2, 1.2, 5.6, earthM); r.position.y = 1.8; g.add(r); B(.12, 10.5, .12, M.darkwood, 3.2, -1.5, 1.0, g);
    plane(1.8, 1.2, mat('#ffffff', { side: THREE.DoubleSide, roughness: .8, map: canvasTex(96, 64, (c, w, h) => { c.fillStyle = '#2a5a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8b040'; c.fillRect(0, h / 2 - 5, w, 10); c.fillRect(w / 2 - 5, 0, 10, h); }) }), 4.1, 8.3, 1.0, 0, g); }
  /* the second works: abatis, chevaux-de-frise, a palisade along the ditch */
  for (let l = -S - 4; l <= S + 4; l += 3.2){ const [ax, az] = W(l + R2(l), S + 15), ay = floorH(ax, az); const t = rod(.22, 4.2, M.bark, ax, ay + .16, az, R.l2, 'x'); t.rotation.y = face + PI / 2 + Math.sin(l) * .4; for (let k = 0; k < 4; k++){ const br = rod(.06, 1.6, M.bark, ax + Math.sin(k * 2.1) * .6, ay + .55, az + Math.cos(k * 2.1) * .6, R.l2, 'y'); br.rotation.set(.7 * Math.sin(k), 0, .7 * Math.cos(k)); } }
  for (let l = -S; l <= S; l += 4.6){ const [cx, cz] = W(l, S + 11.4), cy = floorH(cx, cz); const g = new THREE.Group(); g.position.set(cx, cy + .7, cz); g.rotation.y = face + PI / 2; R.l2.add(g); B(.2, .2, 4.4, M.darkwood, 0, 0, 0, g); for (let k = -2; k <= 2; k++){ const a = B(.08, 1.7, .08, M.darkwood, 0, -.85, k * .9, g); a.rotation.x = .7; const b2 = B(.08, 1.7, .08, M.darkwood, 0, -.85, k * .9 + .1, g); b2.rotation.x = -.7; } }
  for (const k of [0, 1, 3]) for (let l = -S - 6; l <= S + 6; l += .4){ const [px2, pz2] = SIDE[k](l, S + 6.9), y = BASEH(px2, pz2) - RDT.ditch, c = new THREE.CylinderGeometry(.13, .15, 2.4, 5); c.translate(px2, y + 1.1, pz2); wood.push(c); const t = new THREE.ConeGeometry(.15, .4, 5); t.translate(px2, y + 2.5, pz2); wood.push(t); }
  /* storm-poles: sharpened stakes laid in the berm and pointing out over the ditch */
  for (const k of [0, 1, 3]) for (let l = -S - 2; l <= S + 2; l += .5){ const [x, z] = SIDE[k](l, S + 4), c = new THREE.CylinderGeometry(.03, .11, 2.6, 5); c.rotateX(PI / 2 + .14); c.rotateY(face + [0, PI / 2, PI, -PI / 2][k]); c.translate(x, BASEH(x, z) + .12, z); wood.push(c); }
  /* the iron: plated mantlets over the embrasures, a casemate of iron and oak, and iron doors in the gorge */
  for (const l of [-7, 0, 7]) for (const s of [-1, 1]){ const [mx, mz] = W(l + s * .56, S - 1.75); const g = new THREE.BoxGeometry(.66, 1.7, .12); g.rotateY(face); g.translate(mx, BASEH(mx, mz) + 2.9, mz); iron.push(g); }
  { const [cx, cz] = W(0, -2); const g = new THREE.BoxGeometry(7, 4.4, 5); g.rotateY(face); g.translate(cx, BASEH(cx, cz) + 1.0, cz); iron.push(g); const rf = new THREE.BoxGeometry(7.6, .4, 5.6); rf.rotateY(face); rf.translate(cx, BASEH(cx, cz) + 3.3, cz); ironDark.push(rf);
    for (let k = -3; k <= 3; k++){ const [lx, lz] = W(k, -2 + 2.55); const lp = new THREE.BoxGeometry(.5, .18, .1); lp.rotateY(face); lp.translate(lx, BASEH(lx, lz) + 2.2, lz); ironDark.push(lp); }
    const [dx, dz] = W(0, -S); for (const s of [-1, 1]){ const [qx, qz] = W(s * 2, -S - .2); const d = new THREE.BoxGeometry(4, 3.4, .16); d.rotateY(face + s * .5); d.translate(qx, BASEH(qx, qz) + 1.1, qz); iron.push(d); } }
  const ironM = mat('#4a4c52', { roughness: .45, metalness: .75 });
  const put = (list, m, parent) => { if (!list.length) return; const o = new THREE.Mesh(mergeGeos(list), m); o.castShadow = true; o.receiveShadow = true; (parent || scene).add(o); };
  put(earth, earthM); put(gab, mat('#6a5a3e', { roughness: 1, side: THREE.DoubleSide })); put(wood, M.darkwood, R.l2); put(iron, ironM, R.l3); put(ironDark, M.black, R.l3);
  { const [dx, dz] = W(0, -S - 3); const e = new THREE.PlaneGeometry(10, 6); e.rotateX(-PI / 2); e.rotateY(face); e.translate(dx, BASEH(dx, dz) + .03, dz); scene.add(new THREE.Mesh(e, M.trampled)); }
  const [hx, hz] = W(0, -S - 4); R.hx = hx; R.hz = hz;
  hotspots.push({ x: hx, z: hz, y: BASEH(hx, hz), r: 3.2, label: 'Inspect', title: name, text: () => `${dir === 'sw' ? 'Facing the forest and the Wolf’s Nest across the Kamenka track.' : dir === 'n' ? 'On the bald crown of Lysaya Gora, commanding the road from the north, where the French hold Dobroye.' : 'Beyond the strip fields, facing the Medyn road and the Polish lancers at Kremenki.'} A square redoubt of rammed earth with a ditch, three guns in embrasures, a powder bunker and the battalion’s colour. ${['', 'It is a plain field-work.', 'Its front is covered by abatis, chevaux-de-frise and a palisade along the ditch.', 'It is armoured: iron mantlets from the Maltsov works over the embrasures, an iron casemate in the gorge and iron doors.'][G.def ? G.def.level : 1]}`,
    stats: () => `<b>Works</b><span>${['', 'Field earthwork', 'Abatis and palisade', 'Iron-armoured'][G.def.level]}</span><b>Guns</b><span>${2 + G.def.level}</span>`, choices: () => [{ label: 'Open the War Council', fn: warPanel }] });
  DEF.redoubts.push(R); return R; }
function R2(l){ return Math.sin(l * 3.7) * .8; }
redoubt('The Kamenka Redoubt', -115, 300, Math.atan2(-680 + 115, 430 - 300), 'sw');
redoubt('The North Redoubt on Lysaya Gora', -20, -296, Math.atan2(60 + 20, -760 + 296), 'n');
redoubt('The Medyn Road Redoubt', 455, 60, Math.atan2(780 - 455, 120 - 60), 'e');
mergeStatic(DFN0);
function ensureDef(){ G.def = G.def || { level: 1 }; }
ensureDef();
function applyDef(){ ensureDef(); const l = G.def.level; DEF.redoubts.forEach(r => { r.l2.visible = l >= 2; r.l3.visible = l >= 3; }); setGateArmour(l >= 3); }
applyDef();
{ const _aw = applyWorld; applyWorld = function(){ _aw(); applyDef(); }; }
Object.assign(ZONES, { redoubt: ['A Redoubt', 'One of the three redoubts that guard the approaches to Severskoye: earth, timber, guns, and, if the Count has paid for it, iron.'] });
ZONE_FNS.unshift((x, z) => DEF.redoubts.some(r => Math.hypot(x - r.x, z - r.z) < 24) ? 'redoubt' : null);
