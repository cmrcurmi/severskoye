/* ------------------------------------------------------------------ dress: what makes a log house Russian, and the yard about it
   For every izba of Severskoye and Kamenka (VIL.huts, KAM.huts, built in base.html) and every log house of the country
   (CTY.houses, from ctyHouse): the log ends crossing out at the corners, carved and painted window crowns with shutters, carved
   gable boards with a hanging "towel", and a yard: a woodpile against the back wall, a water barrel by the door, hay by the
   side. One mesh per house, coloured by vertex (DRM), added to the hut's own group so that it burns with it; the country
   houses are merged by 160 m cell. Barrels and woodpiles get colliders. Low quality leaves the corners off. */
const DRM = mat('#ffffff', { roughness: .92, vertexColors: true }); DRM.userData.wx = 'W';
const DR = { r: mulberry32(1709), PAINT: ['#2e5878', '#3c6a3e', '#8a2c22', '#e2dccb', '#5a3f6e', '#c79a3a'].map(LIN), WOOD: LIN('#7a6650'), END: LIN('#b49a74'), RING: LIN('#8a6e4c'), BARK: LIN('#5a4a3a'), HOOP: LIN('#2a2622'), HAY: LIN('#b8a060'), n: 0 };
{ const r = DR.r, R2 = (a, b) => a + (b - a) * r(), C = (hex) => hex.isColor ? hex : LIN(hex);
  const put = (L, g, col, m4) => { g = bkCol(g, col); if (m4) g.applyMatrix4(m4); L.push(g); return g; };
  const M4 = () => new THREE.Matrix4();
  /* one log end: a short round log along an axis, with end grain in rings on its outer face */
  const logEnd = (L, x, y, z, axis, len, rad, out) => { const seg = GFX.top ? 9 : 7, s = bkCol(new THREE.CylinderGeometry(rad, rad, len, seg, 1, true), DR.BARK);
    const cap = new THREE.CircleGeometry(rad, seg), cp = cap.attributes.position; cap.translate(0, 0, 0); const cc = bkCol(cap, (px, py) => Math.hypot(px, py) < rad * .45 ? DR.RING : DR.END);
    cc.rotateX(-PI / 2); cc.translate(0, len / 2, 0); const g = bkMerge([s, cc]); if (out < 0) g.rotateX(PI); if (axis === 'x') g.rotateZ(-PI / 2); else g.rotateX(PI / 2);
    g.translate(x, y, z); L.push(g); };
  /* the four corners of a log box (outer faces x0..x1, z0..z1, logs from y0 to y1, walls t thick) */
  const corners = (L, x0, x1, z0, z1, y0, y1, t) => { if (GFX.q === 'low') return; const d = .25, rows = Math.max(3, Math.round((y1 - y0) / d)), sp = (y1 - y0) / rows, P = .26, rad = .125;
    for (const [cx, sx] of [[x0, -1], [x1, 1]]) for (const [cz, sz] of [[z0, -1], [z1, 1]]) for (let k = 0; k < rows; k++){
      logEnd(L, cx + sx * (P / 2 - .02), y0 + (k + .25) * sp, cz - sz * t / 2, 'x', P + .04, rad, sx);
      logEnd(L, cx - sx * t / 2, y0 + (k + .75) * sp, cz + sz * (P / 2 - .02), 'z', P + .04, rad, sz); } };
  /* a carved window crown (an ogee pediment with a finial), a carved apron under the sill, and two shutters */
  const crown = (w) => { const s = new THREE.Shape(), h = .34; s.moveTo(-w / 2 - .08, 0); s.lineTo(-w / 2 - .08, .07); s.lineTo(-w / 2, .09); s.quadraticCurveTo(-w * .2, .1, -w * .12, h * .62); s.quadraticCurveTo(-.03, h * .86, 0, h); s.quadraticCurveTo(.03, h * .86, w * .12, h * .62); s.quadraticCurveTo(w * .2, .1, w / 2, .09); s.lineTo(w / 2 + .08, .07); s.lineTo(w / 2 + .08, 0); /* the shape closes itself: a repeated first point makes NaN */
    const g = new THREE.ShapeGeometry(s, GFX.top ? 6 : 3); g.translate(0, 0, .04); return g; };
  const apron = (w) => { const s = new THREE.Shape(), n = 5; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -.06); for (let i = n; i > 0; i--){ const a = -w / 2 + i * w / n, b = a - w / n; s.quadraticCurveTo((a + b) / 2, -.17, b, i > 1 ? -.06 : -.0601); } const g = new THREE.ShapeGeometry(s, 3); g.translate(0, 0, .035); return g; };
  const windowDress = (L, cx, yb, yt, zf, w, col, dir) => { /* dir: +1 the window faces +z in this frame */ const m = M4().makeRotationY(dir > 0 ? 0 : PI), T = (g, x, y, z) => { g.translate(x, y, z); g.applyMatrix4(m); return g; };
    const zz = zf; put(L, T(crown(w), cx, yt, zz), col); put(L, T(apron(w), cx, yb, zz), col);
    for (const e of [-1, 1]){ const sw = w * .29, sh = yt - yb - .02, x = cx + e * (w / 2 + sw / 2 + .04);
      put(L, T(new THREE.BoxGeometry(sw, sh, .035), x, (yb + yt) / 2, zz + .01), col);
      const bt = new THREE.BoxGeometry(.05, Math.hypot(sw, sh) * .92, .02); bt.rotateZ(Math.atan2(sw, sh) * e); put(L, T(bt, x, (yb + yt) / 2, zz + .035), DR.WOOD);
      for (const yy of [yb + .1, yt - .12]) put(L, T(new THREE.BoxGeometry(sw * .9, .05, .02), x, yy, zz + .035), DR.WOOD); } };
  /* carved boards up both slopes of a gable, and the towel hanging from its peak (frame: gable end at x = gx, facing +x) */
  const gable = (L, gx, ye, yp, half, col) => { const len = Math.hypot(half, yp - ye), ang = Math.atan2(yp - ye, half);
    for (const s of [-1, 1]){ const b = new THREE.BoxGeometry(.05, .26, len + .2); b.rotateX(s * ang); b.translate(gx, (ye + yp) / 2 - .06, s * half / 2); put(L, b, col); }
    const tw = new THREE.BoxGeometry(.05, .9, .22); tw.translate(gx, yp - .55, 0); put(L, tw, col); const tip = new THREE.BoxGeometry(.05, .12, .3); tip.translate(gx, yp - 1.02, 0); put(L, tip, col); };
  /* the yard */
  const barrel = (L, x, z, y = 0) => { const g = bkCol(bkLathe([[0, 0], [.25, 0], [.29, .2], [.31, .4], [.29, .6], [.25, .8], [0, .8]], GFX.top ? 12 : 8), (px, py) => [.07, .2, .6, .73].some(v => Math.abs(py - v) < .03) ? DR.HOOP : DR.WOOD); g.translate(x, y, z); L.push(g); };
  const woodpile = (L, x, z, ry, n = 7, rows = 4) => { const m = M4().makeRotationY(ry).setPosition(x, 0, z); for (let j = 0; j < rows; j++) for (let i = 0; i < n - (j & 1); i++){ const rad = R2(.07, .1), g = bkMerge([bkCol(new THREE.CylinderGeometry(rad, rad, .9, 6, 1, true), DR.BARK), bkCol(new THREE.CircleGeometry(rad, 6).rotateX(-PI / 2).translate(0, .45, 0), DR.END), bkCol(new THREE.CircleGeometry(rad, 6).rotateX(PI / 2).translate(0, -.45, 0), DR.END)]); g.rotateX(PI / 2); g.translate((i + (j & 1) * .5 - n / 2) * .19, .09 + j * .16, 0); g.applyMatrix4(m); L.push(g); }
    const rf = new THREE.BoxGeometry(n * .19 + .3, .04, 1.1); rf.translate(0, .1 + rows * .16 + .05, 0); rf.rotateX(.12); rf.applyMatrix4(m); put(L, rf, DR.WOOD); };
  const hay = (L, x, z) => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++){ const k = .85 + .3 * r(); p.setXYZ(i, p.getX(i) * k * .9, Math.max(0, p.getY(i)) * k * 1.1, p.getZ(i) * k * .8); } g.computeVertexNormals(); g.translate(x, 0, z); put(L, g, DR.HAY.clone().multiplyScalar(R2(.85, 1.1))); };
  const mesh = (L) => { const g = bkMerge(L); const o = new THREE.Mesh(g, DRM); o.castShadow = true; o.receiveShadow = true; DR.n++; return o; };

  /* ---- the izbas of the village and Kamenka */
  const izba = h => { const g = h.g; if (!g) return; const bb = new THREE.Box3(), v = new THREE.Vector3(); let logs = null, glass = null, roof = null, x0, x1, z0, z1, y0, y1;
    /* the hut is merged by material (mergeDeep): its logs, its glass and its roof are each one mesh in the hut's own frame */
    for (const c of g.children){ if (!c.isMesh || !c.geometry) continue; c.updateMatrix(); c.geometry.computeBoundingBox(); bb.copy(c.geometry.boundingBox).applyMatrix4(c.matrix);
      if (c.material === M.logs) logs = bb.clone(); else if (c.material === M.glass) glass = c; else if (bb.min.y > 1.5 && (!roof || (bb.max.x - bb.min.x) * (bb.max.z - bb.min.z) > (roof.max.x - roof.min.x) * (roof.max.z - roof.min.z))) roof = bb.clone(); }
    if (!logs || !roof) return; x0 = logs.min.x; x1 = logs.max.x; z0 = logs.min.z; z1 = logs.max.z; y0 = logs.min.y; y1 = roof.min.y;
    const wins = []; if (glass){ const p = glass.geometry.attributes.position, pts = []; for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i).applyMatrix4(glass.matrix); pts.push(v.clone()); }
      /* merged boxes keep their 36 corners each, in order: one window per 36 */ const per = glass.geometry.index ? pts.length : 36; for (let k = 0; k + per <= pts.length; k += per){ const b = new THREE.Box3(); for (let q = k; q < k + per; q++) b.expandByPoint(pts[q]); wins.push(b); } }
    if (!(x1 > x0 + 2 && z1 > z0 + 2)) return; const L = [], col = DR.PAINT[(r() * DR.PAINT.length) | 0];
    corners(L, x0, x1, z0, z1, y0, y1, .22);
    for (const w of wins){ const cx = (w.min.x + w.max.x) / 2, ww = w.max.x - w.min.x; if (ww < .3 || ww > 1.4) continue; const front = w.max.z > (z0 + z1) / 2; windowDress(L, front ? cx : -cx, w.min.y - .1, w.max.y + .2, (front ? z1 : -z0) + .09, ww + .12, col, front ? 1 : -1); }
    if (roof){ const along = roof.max.x - roof.min.x > roof.max.z - roof.min.z, half = (along ? roof.max.z - roof.min.z : roof.max.x - roof.min.x) / 2;
      for (const s of [-1, 1]){ const G0 = []; gable(G0, 0, roof.min.y, roof.max.y, half, col); const m = M4().makeRotationY(along ? (s > 0 ? 0 : PI) : (s > 0 ? -PI / 2 : PI / 2)); const off = along ? new THREE.Vector3(s * (roof.max.x - roof.min.x) / 2 + s * .03, 0, (roof.min.z + roof.max.z) / 2) : new THREE.Vector3((roof.min.x + roof.max.x) / 2, 0, s * (roof.max.z - roof.min.z) / 2 + s * .03); for (const q of G0){ q.applyMatrix4(m); q.translate(along ? off.x : off.x, 0, along ? off.z : off.z); L.push(q); } } }
    const wp = [R2(-1.6, -.2), z0 - .32]; woodpile(L, wp[0], wp[1], 0, 7 + (r() * 3 | 0), 3 + (r() * 2 | 0)); const bx = x1 + .42, bz = z1 - .5; barrel(L, bx, bz); if (r() < .6) hay(L, x0 - 1.4, R2(z0 + .5, z1 - .5));
    const o = mesh(L); g.add(o); o.updateMatrix(); o.matrixAutoUpdate = false;
    g.updateMatrixWorld(true); const W = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(g.matrixWorld), cb = (ax, az, bx2, bz2) => { const a = W(ax, az), b = W(bx2, bz2); addCol(Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z), -100, 1); };
    cb(wp[0] - .8, wp[1] - .5, wp[0] + .8, wp[1] + .5); cb(bx - .3, bz - .3, bx + .3, bz + .3); };
  for (const h of [...VIL.huts, ...KAM.huts]) try { izba(h); } catch (e) { console.warn('dress izba', e); }

  /* ---- the log houses of the country (farms, hamlets, Pokrovskoye) */
  const cells = new Map();
  for (const H of CTY.houses || []){ if (H.m !== M.logs) continue; const L = cells.get(Math.floor(H.x / 160) + ',' + Math.floor(H.z / 160)) || []; cells.set(Math.floor(H.x / 160) + ',' + Math.floor(H.z / 160), L);
    const { x, z, w, d, h, y } = H, f = H.s || 1, col = DR.PAINT[(r() * DR.PAINT.length) | 0], Lh = [];
    corners(Lh, -w / 2, w / 2, -d / 2, d / 2, 0, h, .2);
    if (!H.blind) for (const s of [-1, 1]) windowDress(Lh, s * w * .32, .6, 1.95, d / 2 + .12, .8, col, 1);
    const along = w > d, half = (along ? d : w) / 2 + .65, rh = H.rh || 2.9; for (const s of [-1, 1]){ const G0 = []; gable(G0, 0, h, h + rh, half, col); const m = M4().makeRotationY(along ? (s > 0 ? 0 : PI) : (s > 0 ? -PI / 2 : PI / 2)); for (const q of G0){ q.applyMatrix4(m); q.translate(along ? s * ((along ? w : d) / 2 + .58) : 0, 0, along ? 0 : s * ((along ? w : d) / 2 + .58)); Lh.push(q); } }
    const wpx = R2(-w * .3, w * .3); woodpile(Lh, wpx, -d / 2 - .32, 0, 7, 3); barrel(Lh, w / 2 + .45, d / 2 - .5);
    const m = M4().makeRotationY(f > 0 ? 0 : PI).setPosition(x, y, z); for (const q of Lh){ q.applyMatrix4(m); L.push(q); }
    const wx = x + (f > 0 ? wpx : -wpx), wz = z - f * (d / 2 + .32); addCol(wx - .9, wx + .9, wz - .45, wz + .45, -100, y + 1); }
  for (const L of cells.values()) if (L.length){ const o = mesh(L); scene.add(o); }
}
