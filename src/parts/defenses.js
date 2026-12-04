/* ------------------------------------------------------------------ the defences of Severskoye: three redoubts on the approaches, earth and timber, then iron */
const DEF = { redoubts: [] }; const EARTHM = mat('#a09484', { roughness: 1, map: T.snow });
const DFN0 = scene.children.length;
/* the top of a redoubt's wall: the wall follows the ground, and whatever stands on it is placed by this */
const crestY = (x, z) => BASEH(x, z) + 2.5;
function redoubt(name, x, z, face, dir){
  const R = { name, x, z, face, dir, l2: new THREE.Group(), l3: new THREE.Group(), guns: [] }; scene.add(R.l2, R.l3); R.l2.userData.dynamic = R.l3.userData.dynamic = true;
  const fx = Math.sin(face), fz = Math.cos(face), rx = Math.cos(face), rz = -Math.sin(face);
  const W = (lat, fwd) => [x + rx * lat + fx * fwd, z + rz * lat + fz * fwd];
  const earthM = EARTHM, S = 14, H = 2.9;
  const earth = [], gab = [], wood = [], iron = [], ironDark = [];
  const sh = new THREE.Shape(); sh.moveTo(-3.2, 0); sh.lineTo(3.2, 0); sh.lineTo(1.2, H); sh.lineTo(-1.6, H); sh.lineTo(-3.2, 0);
  const side = (la, fa, lb, fb) => { const [xa, za] = W(la, fa), [xb, zb] = W(lb, fb), L = Math.hypot(xb - xa, zb - za); const g = new THREE.ExtrudeGeometry(sh, { depth: L, steps: Math.ceil(L), bevelEnabled: false }); g.translate(0, 0, -L / 2);
    const ang = Math.atan2(xb - xa, zb - za); g.rotateY(ang); const mx = (xa + xb) / 2, mz = (za + zb) / 2; g.translate(mx, -.4, mz); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + BASEH(p.getX(i), p.getZ(i))); g.computeVertexNormals(); } earth.push(g);
    for (let s = 0; s <= L; s += 2){ const cx = xa + (xb - xa) * s / L, cz = za + (zb - za) * s / L; addCol(cx - 1.3, cx + 1.3, cz - 1.3, cz + 1.3, -3, 40); } };
  /* front, flanks, and the rear with its gorge */
  side(-S, S, S, S); side(S, S, S, -S); side(-S, -S, -S, S); side(-S, -S, -4, -S); side(4, -S, S, -S);
  /* gabions along the crest, broken by three embrasures in the front */
  const gabion = (lat, fwd) => { const [gx, gz] = W(lat, fwd); const c = new THREE.CylinderGeometry(.46, .46, 1.0, 9, 1, true); c.translate(gx, crestY(gx, gz) + .44, gz); gab.push(c); };
  for (let l = -S + 1; l <= S - 1; l += 1.05){ if ([-7, 0, 7].some(e => Math.abs(l - e) < 1.4)) continue; gabion(l, S + .9); }
  for (let f = -S + 1; f <= S - 1; f += 1.05){ gabion(S + .9, f); gabion(-S - .9, f); }
  /* the guns behind the embrasures */
  const gunM = mat('#3a4a2a', { roughness: .7 }), bronze = M.gilt;
  for (const l of [-7, 0, 7]){ const [gx, gz] = W(l, S - 3.2), gy = BASEH(gx, gz) + 1.5; const g = grp(gx, gz, face, gy); B(4.4, 2.2, 5, earthM, 0, -2.5, -.2, g, true); addCol(gx - 2, gx + 2, gz - 2, gz + 2, -3, gy + 1.4); B(3.6, .3, 4.2, M.darkwood, 0, -.3, 0, g); B(.55, .3, 2.6, gunM, 0, .42, -.6, g, true).rotation.x = -.26;
    for (const s of [-1, 1]){ const w = cyl(.7, .7, .12, gunM, s * .55, .7, -.2, g, 14); w.rotation.z = PI / 2; } rod(.18, 2.3, bronze, 0, 1.2, .7, g, 'z'); R.guns.push(g); }
  /* a powder bunker and the colour on its staff */
  { const [bx, bz] = W(0, -S + 6); const g = grp(bx, bz, face, BASEH(bx, bz)); B(5.1, 1.6, 3.5, M.stone, 0, -1.55, 0, g); B(5, 1.8, 3.4, M.logs, 0, 0, 0, g, true); const r = prism(4.2, 1.2, 5.6, earthM); r.position.y = 1.8; g.add(r); B(.12, 10.5, .12, M.darkwood, 3.2, -1.5, 1.0, g);
    plane(1.8, 1.2, mat('#ffffff', { side: THREE.DoubleSide, roughness: .8, map: canvasTex(96, 64, (c, w, h) => { c.fillStyle = '#2a5a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8b040'; c.fillRect(0, h / 2 - 5, w, 10); c.fillRect(w / 2 - 5, 0, 10, h); }) }), 4.1, 8.3, 1.0, 0, g); }
  /* the second works: abatis, chevaux-de-frise, a palisade along the ditch */
  for (let l = -S - 4; l <= S + 4; l += 3.2){ const [ax, az] = W(l + R2(l), S + 9), ay = BASEH(ax, az); const t = rod(.22, 4.2, M.bark, ax, ay + .16, az, R.l2, 'x'); t.rotation.y = face + PI / 2 + Math.sin(l) * .4; for (let k = 0; k < 4; k++){ const br = rod(.06, 1.6, M.bark, ax + Math.sin(k * 2.1) * .6, ay + .55, az + Math.cos(k * 2.1) * .6, R.l2, 'y'); br.rotation.set(.7 * Math.sin(k), 0, .7 * Math.cos(k)); } }
  for (let l = -S; l <= S; l += 4.6){ const [cx, cz] = W(l, S + 5.5), cy = BASEH(cx, cz); const g = new THREE.Group(); g.position.set(cx, cy + .7, cz); g.rotation.y = face + PI / 2; R.l2.add(g); B(.2, .2, 4.4, M.darkwood, 0, 0, 0, g); for (let k = -2; k <= 2; k++){ const a = B(.08, 1.7, .08, M.darkwood, 0, -.85, k * .9, g); a.rotation.x = .7; const b2 = B(.08, 1.7, .08, M.darkwood, 0, -.85, k * .9 + .1, g); b2.rotation.x = -.7; } }
  for (let l = -S; l <= S; l += .36){ const [px2, pz2] = W(l, S + 2.6); const c = new THREE.CylinderGeometry(.13, .15, 2.6, 5); c.translate(px2, BASEH(px2, pz2) + 1.1, pz2); wood.push(c); const t = new THREE.ConeGeometry(.15, .4, 5); t.translate(px2, BASEH(px2, pz2) + 2.6, pz2); wood.push(t); }
  /* the iron: plated mantlets over the embrasures, a casemate of iron and oak, and iron doors in the gorge */
  for (const l of [-7, 0, 7]){ const [mx, mz] = W(l, S + .7); const g = new THREE.BoxGeometry(2.2, 1.5, .14); g.rotateY(face); g.translate(mx, BASEH(mx, mz) + H + .2, mz); iron.push(g); }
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
ZONE_FNS.unshift((x, z) => DEF.redoubts.some(r => Math.hypot(x - r.x, z - r.z) < 18) ? 'redoubt' : null);
