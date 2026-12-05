/* ------------------------------------------------------------------ the land beyond: the Ugra valley battlefield, the hills on the horizon, and the crows */
const BFLD = { x0: -425, x1: -165, z0: -425, z1: -150, riverZ: -300, fordX: -330, bridgeX: -228, farm: { x: -300, z: -385 } };
function bfRiverD(x, z){ return Math.abs(z - (BFLD.riverZ + 8 * Math.sin(x * .02))); }
function bfH(x, z){ // terrain height in the Ugra valley: a raised plain, rolling, cut by the river trench, with the rebels' hill
  if (x < BFLD.x0 - 30 || x > BFLD.x1 + 30 || z < BFLD.z0 - 30 || z > BFLD.z1 + 30) return 0;
  const ex = Math.min(1, Math.max(0, Math.min(x - (BFLD.x0 - 30), (BFLD.x1 + 30) - x, z - (BFLD.z0 - 30), (BFLD.z1 + 30) - z) / 30));
  const dr = bfRiverD(x, z), flat = Math.min(1, Math.max(0, (dr - 10) / 30));
  let h = 3.6 + flat * (2.6 * Math.sin(x * .021 + 1.3) * Math.cos(z * .017) + 1.8 * Math.sin((x + z) * .013));
  h += 9 * Math.exp(-((x - BFLD.farm.x) ** 2 + (z - BFLD.farm.z) ** 2) / (2 * 38 * 38));
  h += 6 * Math.exp(-((x + 205) ** 2 + (z + 215) ** 2) / (2 * 26 * 26));
  if (dr < 22) h -= (1 - dr / 22) ** 1.5 * 5.5;
  return Math.max(.2, h) * ex;
}
const ICE_Y = .22;
const BFN0 = scene.children.length;
{
  const W = BFLD.x1 - BFLD.x0 + 60, Dz = BFLD.z1 - BFLD.z0 + 60, g = new THREE.PlaneGeometry(W, Dz, 110, 110); g.rotateX(-PI / 2); g.translate((BFLD.x0 + BFLD.x1) / 2, 0, (BFLD.z0 + BFLD.z1) / 2);
  const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, bfH(pa.getX(i), pa.getZ(i)) + .02); g.computeVertexNormals(); worldUV(g, 0, 0, 0, 8);
  const tm = new THREE.Mesh(g, M.snow); tm.receiveShadow = true; tm.userData.keep = true; scene.add(tm); BFLD.mesh = tm;
  /* the frozen Ugra, its ford and its wooden bridge */
  const rg = new THREE.PlaneGeometry(W, 10, 80, 1); rg.rotateX(-PI / 2); const rp = rg.attributes.position; for (let i = 0; i < rp.count; i++){ const x = rp.getX(i) + (BFLD.x0 + BFLD.x1) / 2; rp.setX(i, x); rp.setZ(i, rp.getZ(i) + BFLD.riverZ + 8 * Math.sin(x * .02)); rp.setY(i, ICE_Y + .03); }
  const ice = new THREE.Mesh(rg, M.ice || mat('#c8d8e4', { roughness: .1, metalness: .1 })); ice.receiveShadow = true; scene.add(ice);
  const bz = BFLD.riverZ + 8 * Math.sin(BFLD.bridgeX * .02); const br = grp(BFLD.bridgeX, bz, 0, 0);
  B(5, .3, 20, M.darkwood, 0, 1.3, 0, br, true); for (const s of [-1, 1]){ B(.15, 1, 20, M.darkwood, s * 2.4, 1.6, 0, br); addCol(BFLD.bridgeX + s * 2.4 - .1, BFLD.bridgeX + s * 2.4 + .1, bz - 10, bz + 10, 1.4, 2.6); for (let k = -3; k <= 3; k++) B(.3, 1.4, .3, M.darkwood, s * 2.2, 0, k * 2.8, br); }
  const fz = BFLD.riverZ + 8 * Math.sin(BFLD.fordX * .02); for (let k = 0; k < 7; k++) B(.6, .25, .4, M.stone, BFLD.fordX - 6 + k * 2, ICE_Y, fz + (k % 2) * .8 - 4);
  hot(BFLD.bridgeX, bz + 11, 'The Bridge on the Ugra', 'A timber bridge on oak piles, the only way across the Ugra for guns and wagons for ten versts in either direction; the ford downstream will take men and horses when the ice is hard. In 1480 the armies of Ivan III and the Great Horde stood for weeks on opposite banks of this river, and the Horde went home without fighting: the end of the Tatar yoke. The valley has not forgotten it.', { r: 4 });
  GROUND_FNS.push((x, z) => (x > BFLD.x0 - 30 && x < BFLD.x1 + 30 && z > BFLD.z0 - 30 && z < BFLD.z1 + 30) ? bfH(x, z) : undefined);
  SURF.push({ r: [BFLD.bridgeX - 2.5, BFLD.bridgeX + 2.5, bz - 10, bz + 10], h: () => 1.6 });
  /* woods on the slopes: merged spruce and birch */
  const sp = [], tr = []; const cone = new THREE.ConeGeometry(2.2, 6, 7), trunk = new THREE.CylinderGeometry(.18, .22, 2, 5);
  const wood = (cx, cz, n, r) => { for (let k = 0; k < n; k++){ const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, y = bfH(x, z), s = R(.7, 1.3); const c = cone.clone(); c.scale(s, s, s); c.translate(x, y + 2 + 3 * s, z); sp.push(c); const t2 = trunk.clone(); t2.translate(x, y + 1, z); tr.push(t2); } };
  BFLD.woods = [[-395, -250, 34], [-210, -360, 30], [-360, -195, 22], [-250, -410, 20]]; for (const [x, z, r] of BFLD.woods) wood(x, z, Math.round(r * 1.6), r);
  const sm = new THREE.Mesh(mergeGeos(sp), M.spruce); sm.castShadow = true; scene.add(sm); scene.add(new THREE.Mesh(mergeGeos(tr), M.bark));
  /* the burned farm on the hill, where the rebels have dug in */
  const fy = bfH(BFLD.farm.x, BFLD.farm.z), fg = grp(BFLD.farm.x, BFLD.farm.z, .3, fy);
  B(10, 2.4, 7, charM, 0, 0, 0, fg, true); B(10.4, .3, 7.4, M.darkwood, 0, 2.3, 0, fg); B(.6, 5, .6, brickM, 3, 0, -2, fg);
  for (let k = 0; k < 9; k++){ const a = k / 9 * PI * 2; const wx = BFLD.farm.x + Math.cos(a - .3) * 11, wz = BFLD.farm.z + Math.sin(a - .3) * 11, bx = B(3.2, 1.5, .8, M.darkwood, Math.cos(a) * 11, Math.min(bfH(wx, wz), bfH(wx + 1.2, wz), bfH(wx - 1.2, wz), bfH(wx, wz + 1.2), bfH(wx, wz - 1.2)) - fg.position.y - .25, Math.sin(a) * 11, fg); bx.rotation.y = -a + PI / 2; }
  addColObj(fg);
  hot(BFLD.farm.x, BFLD.farm.z + 14, 'The Burned Farm on the Hill', 'The home farm of a neighbouring estate, burned by French foragers in October and now dug in with barricades of carts and timber by a band of rebels and deserters. It commands the ford, the bridge road and half the valley.', { r: 5 });
}
{ mergeStatic(BFN0); const objs = scene.children.slice(BFN0); BFLD.objs = objs; let lv = null; ANIM.push(() => { const v = (typeof BATTLE !== 'undefined' && BATTLE.on) || (Math.hypot(px + 295, pz + 290) < 380 || SCOPE.on); if (v !== lv){ lv = v; objs.forEach(o => { o.visible = v; }); } }); }
/* the hills on the horizon: the Central Russian Upland, forested ridges beyond the fields */
{
  const g = new THREE.CylinderGeometry(462, 478, 1, 96, 6, true), pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++){ const x = pa.getX(i), z = pa.getZ(i), a = Math.atan2(z, x), y0 = pa.getY(i) + .5; const h = 15 + 7 * Math.sin(a * 5 + 1) + 5 * Math.sin(a * 13) + 2.5 * Math.sin(a * 29); pa.setY(i, y0 * h - 4); const k = .92 + y0 * .08; pa.setX(i, x * k); pa.setZ(i, z * k); }
  g.computeVertexNormals(); const hm = new THREE.Mesh(g, mat('#b4b0bc', { roughness: 1, side: THREE.BackSide, fog: false })); hm.userData.dynamic = true; scene.add(hm);
  const g2 = new THREE.CylinderGeometry(445, 450, 1, 96, 3, true), p2 = g2.attributes.position; for (let i = 0; i < p2.count; i++){ const x = p2.getX(i), z = p2.getZ(i), a = Math.atan2(z, x), y0 = p2.getY(i) + .5; p2.setY(i, y0 * (9 + 3 * Math.sin(a * 41) + 2.5 * Math.sin(a * 17)) - 3); }
  g2.computeVertexNormals(); const fm = new THREE.Mesh(g2, mat('#8a8c90', { roughness: 1, side: THREE.BackSide, fog: false })); fm.userData.dynamic = true; BFLD.hills = [hm, fm]; scene.add(fm);
  ANIM.push(() => { hm.position.set(camera.position.x, 0, camera.position.z); fm.position.set(camera.position.x, 0, camera.position.z); hm.visible = fm.visible = camera.position.y > -4 && !SCOPE.on; });
}
/* crows over the fields */
{
  const crows = []; const cm = mat('#141414', { roughness: 1, side: THREE.DoubleSide });
  for (let f = 0; f < 3; f++) for (let k = 0; k < 9; k++){ const c = new THREE.Group(); const b = sph(.12, cm, 0, 0, 0, c, 6); b.scale.set(1, .8, 2); for (const s of [-1, 1]){ const w = new THREE.Mesh(new THREE.PlaneGeometry(.5, .2), cm); w.position.x = s * .28; w.rotation.x = -PI / 2; c.add(w); c['w' + s] = w; } c.userData.dynamic = true; scene.add(c); crows.push({ c, f, k, r: R(8, 22), sp: R(.25, .4), ph: rnd() * 6, h: R(14, 26) }); }
  const FL = [[200, -120], [120, 200], [-140, 40]];
  ANIM.push(dt => { for (const q of crows){ q.ph += dt * q.sp; const [cx, cz] = FL[q.f]; const a = q.ph + q.k * .7; q.c.position.set(cx + Math.cos(a) * q.r + Math.sin(t * .05 + q.f) * 40, q.h + Math.sin(a * 2) * 2, cz + Math.sin(a) * q.r); q.c.rotation.y = -a; const fl = Math.sin(t * 9 + q.k) * .7; q.c['w-1'].rotation.z = fl; q.c['w1'].rotation.z = -fl; } });
}
