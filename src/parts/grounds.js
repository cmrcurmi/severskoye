/* ------------------------------------------------------------------ the grounds: a railed enclosure with its gates, parterres and hedges, and a temple on Krasnaya Gorka */
const GRD = { x0: -44, x1: 32, z0: -86, z1: 44.5, gates: [], plates: [], leaves: [] };
const GN0 = scene.children.length;
{
  const stoneG = [], trimG = [], ironG = [], giltG = [], hedgeG = [], boxG = [], topiG = [];
  const box = (L, w, h, x, y, z, ry, list) => { const g = new THREE.BoxGeometry(L, h, w); if (ry) g.rotateY(ry); g.translate(x, y + h / 2, z); list.push(g); };
  const hedgeM = mat('#2e4a2a', { roughness: 1, map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++){ const v = 150 + Math.random() * 105 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }) });
  GRD.hedgeM = hedgeM;
  /* a run of railings between two points, piers every four and a half metres, a gap for each gate */
  const rail = (x0, z0, x1, z1, gaps) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, ry = -Math.atan2(uz, ux);
    const cuts = [[-1e9, 0], ...gaps.map(g => [g[0], g[1]]), [L, 1e9]].sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < cuts.length - 1; k++){ const a = cuts[k][1], b = cuts[k + 1][0]; if (b - a < .5) continue; const n = Math.max(1, Math.round((b - a) / 4.4));
      for (let j = 0; j <= n; j++){ const s = a + (b - a) * j / n, x = x0 + ux * s, z = z0 + uz * s; box(.8, .8, 2.7, x, 0, z, ry, stoneG); box(1.0, 1.0, .16, x, 2.7, z, ry, trimG); const u = new THREE.SphereGeometry(.26, 10, 8); u.translate(x, 3.12, z); trimG.push(u); }
      const m = (a + b) / 2, mx = x0 + ux * m, mz = z0 + uz * m; box(b - a, .6, .55, mx, 0, mz, ry, stoneG); box(b - a, .7, .08, mx, .55, mz, ry, trimG);
      box(b - a, .06, .06, mx, 1.0, mz, ry, ironG); box(b - a, .06, .06, mx, 2.3, mz, ry, ironG);
      for (let s = a + .4; s < b - .3; s += .2){ const x = x0 + ux * s, z = z0 + uz * s; box(.035, .035, 1.95, x, .6, z, 0, ironG); const t = new THREE.ConeGeometry(.04, .14, 5); t.translate(x, 2.62, z); giltG.push(t); }
      const cx0 = x0 + ux * a, cz0 = z0 + uz * a, cx1 = x0 + ux * b, cz1 = z0 + uz * b; addCol(Math.min(cx0, cx1) - .35, Math.max(cx0, cx1) + .35, Math.min(cz0, cz1) - .35, Math.max(cz0, cz1) + .35, -3, 4); } };
  /* a gateway: tall piers with gilded finials and open wrought-iron leaves; armour plates swing into place when the estate is fortified */
  const gateway = (x, z, ry, w, grand, name) => { const g = grp(x, z, ry, 0); const ax = Math.cos(-ry), az = Math.sin(-ry);
    for (const s of [-1, 1]){ B(1.3, grand ? 4.6 : 3.4, 1.3, M.stone, s * (w / 2 + .65), 0, 0, g, true); B(1.6, .3, 1.6, M.trim, s * (w / 2 + .65), grand ? 4.6 : 3.4, 0, g); const urn = sph(.42, M.gilt, s * (w / 2 + .65), (grand ? 4.6 : 3.4) + .75, 0, g, 12); urn.scale.y = 1.3;
      const leaf = new THREE.Group(); leaf.position.set(s * w / 2, 0, 0); g.add(leaf); { const lg = []; for (let k = .15; k < w / 2; k += .19){ const b = new THREE.BoxGeometry(.04, grand ? 3.3 : 2.4, .04); b.translate(-s * k, .15 + (grand ? 1.65 : 1.2), 0); lg.push(b); } for (const yy of [1.1, grand ? 3.2 : 2.3]){ const b = new THREE.BoxGeometry(w / 2, .08, .06); b.translate(-s * w / 4, yy + .04, 0); lg.push(b); } leaf.add(new THREE.Mesh(mergeGeos(lg), M.black)); }
      if (grand){ const c = new THREE.Mesh(new THREE.TorusGeometry(w * .18, .05, 6, 20, PI), M.gilt); c.position.set(-s * w / 4, 3.45, 0); leaf.add(c); }
      leaf.rotation.y = s * 1.35; GRD.leaves.push(leaf);
      const plate = new THREE.Group(); plate.position.set(s * w / 2, 0, 0); g.add(plate); B(w / 2, grand ? 3.6 : 2.6, .14, mat('#3a3a3e', { roughness: .5, metalness: .7 }), -s * w / 4, 0, 0, plate, true);
      { const rg = []; for (let r = .4; r < (grand ? 3.4 : 2.4); r += .5) for (let k = .25; k < w / 2; k += .5){ const q = new THREE.SphereGeometry(.045, 5, 4); q.translate(-s * k, r, .09); rg.push(q); } plate.add(new THREE.Mesh(mergeGeos(rg), M.black)); }
      plate.rotation.y = s * .12; plate.visible = false; GRD.plates.push(plate); }
    if (grand){ B(w + 2.6, .5, 1.3, M.trim, 0, 4.9, 0, g); const ped = prism(w + 2.6, 1.1, 1.3, M.trim); ped.rotation.y = PI / 2; ped.position.y = 5.4; g.add(ped); const cr = sph(.55, M.gilt, 0, 6.7, 0, g, 12); cr.scale.y = 1.2; }
    GRD.gates.push({ x, z, name }); g.userData.keepGroup = true; };
  const { x0, x1, z0, z1 } = GRD;
  rail(x0, z1, -6.9, z1, []); rail(6.9, z1, x1, z1, []); gateway(0, z1, 0, 11.4, true, 'The Great Gates');
  const gap = (c, base, w) => [c - base - (w / 2 + 1.35), c - base + (w / 2 + 1.35)];
  rail(x1, z0, x1, z1, [gap(6, z0, 4.6), gap(23, z0, 6.4)]); gateway(x1, 6, PI / 2, 4.6, false, 'The Tower Gate'); gateway(x1, 23, PI / 2, 6.4, false, 'The Village Gate');
  rail(x0, z0, x0, z1, [gap(18.5, z0, 5.6)]); gateway(x0, 18.5, PI / 2, 5.6, false, 'The Cantonment Gate');
  rail(x0, z0, x1, z0, [gap(-3.2, x0, 3.4)]);
  /* the north wall's garden gate, centred on the walk */
  gateway(-3.2, z0, 0, 3.4, false, 'The Garden Gate');
  /* hedges of yew inside the railings round the garden, and topiary at the gates */
  const hedge = (xa, za, xb, zb, h, w) => { const L = Math.hypot(xb - xa, zb - za); box(L, w, h, (xa + xb) / 2, 0, (za + zb) / 2, -Math.atan2(zb - za, xb - xa), hedgeG); addCol(Math.min(xa, xb) - w / 2, Math.max(xa, xb) + w / 2, Math.min(za, zb) - w / 2, Math.max(za, zb) + w / 2, -3, h); };
  hedge(x0 + 1.6, z0 + 1.6, x0 + 1.6, -14, 1.8, 1.1); hedge(x1 - 1.6, z0 + 1.6, x1 - 1.6, -2, 1.8, 1.1); hedge(x0 + 1.6, z0 + 1.6, -6.5, z0 + 1.6, 1.8, 1.1); hedge(1.5, z0 + 1.6, x1 - 1.6, z0 + 1.6, 1.8, 1.1);
  const cone = (x, z, h) => { const c = new THREE.ConeGeometry(h * .32, h, 10); c.translate(x, h / 2 + .35, z); topiG.push(c); const p = new THREE.CylinderGeometry(.45, .55, .4, 10); p.translate(x, .2, z); stoneG.push(p); };
  const ball = (x, z, r) => { const s = new THREE.SphereGeometry(r, 12, 9); s.translate(x, r + .45, z); topiG.push(s); const p = new THREE.CylinderGeometry(.42, .5, .45, 10); p.translate(x, .22, z); stoneG.push(p); };
  for (const s of [-1, 1]){ cone(s * 3.8, 41.8, 2.6); cone(s * 3.8, 37.2, 2.2); }
  /* the parterres: compartments of box, edged and crossed, with cones at the corners and a ball at each centre */
  GRD.beds = [];
  for (const s of [-1, 1]){ const xa = s < 0 ? -28 : 9, xb = s < 0 ? -9 : 28, za = -33, zb = -15;
    const low = (xa2, za2, xb2, zb2) => { const L = Math.hypot(xb2 - xa2, zb2 - za2); box(L, .42, .55, (xa2 + xb2) / 2, 0, (za2 + zb2) / 2, -Math.atan2(zb2 - za2, xb2 - xa2), boxG); };
    for (const [ca, cb] of [[xa, (xa + xb) / 2 - 1], [(xa + xb) / 2 + 1, xb]]) for (const [da, db] of [[za, (za + zb) / 2 - 1], [(za + zb) / 2 + 1, zb]]){
      low(ca, da, cb, da); low(ca, db, cb, db); low(ca, da, ca, db); low(cb, da, cb, db); low(ca + 1.2, (da + db) / 2, cb - 1.2, (da + db) / 2); GRD.beds.push([ca + .3, cb - .3, da + .3, db - .3]);
      cone(ca, da, 2.0); cone(cb, db, 2.0); ball((ca + cb) / 2, (da + db) / 2, .55); }
    const ux = (xa + xb) / 2; const u = new THREE.CylinderGeometry(.5, .35, 1.1, 12); u.translate(ux, 1.2, (za + zb) / 2); trimG.push(u); box(1.2, 1.2, 1.0, ux, 0, (za + zb) / 2, 0, stoneG); }
  const flowerTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++){ g.fillStyle = ['#c83a4a', '#e8c040', '#f0f0f0', '#8a4ac8', '#e87a3a'][i % 5]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1.6 + Math.random() * 1.6, 0, PI * 2); g.fill(); } });
  GRD.flowerM = mat('#ffffff', { map: flowerTex, roughness: .95 }); flowerTex.wrapS = flowerTex.wrapT = THREE.RepeatWrapping;
  { const fg = []; for (const [a, b, c, d] of GRD.beds){ const p = new THREE.PlaneGeometry(b - a, d - c); p.rotateX(-PI / 2); p.translate((a + b) / 2, .04, (c + d) / 2); worldUV(p, 0, 0, 0, 3); fg.push(p); } const fm = new THREE.Mesh(mergeGeos(fg), GRD.flowerM); fm.receiveShadow = true; scene.add(fm); GRD.flowers = fm; }
  for (const [list, m] of [[stoneG, M.stone], [trimG, M.trim], [ironG, M.black], [giltG, M.gilt], [hedgeG, hedgeM], [boxG, hedgeM], [topiG, hedgeM]]){ if (!list.length) continue; const o = new THREE.Mesh(mergeGeos(list), m); o.castShadow = true; o.receiveShadow = true; scene.add(o); }
  hot(0, 47.5, 'The Great Gates', 'Wrought iron from the Maltsov works, gilded at the tips, between stone piers crowned with gilded urns and a pediment bearing the Count’s arms. Railings of the same pattern run right round the house, the forecourt and the gardens, with gates to the village, the tower, the cantonment and the park. When the estate is put in a state of defence, iron plates are hung on every gate.', { r: 4 });
  hot(18.5, -24, 'The Parterres', 'Two parterres in the French manner, each of four compartments edged with clipped box, with cones of yew at the corners and a marble urn at the centre. In summer the compartments are full of flowers from the orangery; in winter they lie under the snow like a drawing of themselves.', { r: 5 });
  /* the temple on Krasnaya Gorka */
  { const [hx, hz] = HILLS[0], hy = BASEH(hx, hz) - .1, g = grp(hx, hz, 0, hy); cyl(4.6, 4.9, .6, M.stone, 0, 0, 0, g, 32); for (let i = 0; i < 8; i++){ const a = i / 8 * PI * 2; const c = cyl(.22, .26, 3.6, M.white, Math.cos(a) * 3.8, .6, Math.sin(a) * 3.8, g, 10); }
    cyl(4.3, 4.3, .5, M.trim, 0, 4.2, 0, g, 32); const d = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 10, 0, PI * 2, 0, PI / 2), M.dome); d.position.y = 4.7; d.scale.y = .7; g.add(d); sph(.3, M.gilt, 0, 7.8, 0, g, 10); g.userData.keepGroup = true;
    hot(hx, hz + 6, 'The Temple of the Winds', 'A ring of eight Ionic columns under a green copper dome on the top of Krasnaya Gorka, built for the Count’s mother in 1789 so that she could see the house, the village and the road to Kaluga at once. In 1812 it has become the best look-out on the estate after the tower: from here the smoke of the enemy’s fires can be seen to the north and west on a clear evening.', { r: 5 }); }
}
mergeStatic(GN0);
function setGateArmour(on){ GRD.plates.forEach(p => { p.visible = on; }); GRD.leaves.forEach(l => { l.visible = !on; }); }
Object.assign(ZONES, { grounds: ['The Grounds', 'The house, the forecourt and the gardens within their railings of gilded iron: parterres of box and yew, the fountain, the walk to the pond and the rotunda.'], gorka: ['Krasnaya Gorka', 'A round hill in the park north-west of the house, crowned with the Temple of Friendship.'], knoll: ['The Pine Knoll', 'A hill of old pines north of the pithead.'], lysaya: ['Lysaya Gora', 'The bald hill north of the estate, where the North Redoubt watches the road from the French.'] });
ZONE_FNS.push((x, z, feet) => { if (feet > -1 && x > GRD.x0 && x < GRD.x1 && z > GRD.z0 && z < GRD.z1 && !(Math.abs(x) < 16 && Math.abs(z) < 11)) return 'grounds'; for (let i = 0; i < HILLS.length; i++){ const [hx, hz, r] = HILLS[i]; if (Math.hypot(x - hx, z - hz) < r) return ['gorka', 'knoll', 'lysaya'][i]; } return null; });
