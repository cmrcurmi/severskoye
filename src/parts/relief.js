/* ------------------------------------------------------------------ the lie of the estate: the house on its ridge, and the village rolling below it
   The game's logic stays on flat ground; only what is DRAWN is raised, by landH(x, z). Every vertex, the camera and the lamps are lifted as the frame is rendered. */
const RELIEF = { H: 16, x0: -130, x1: 246, z0: -176, z1: 246, on: false, pads: [], camDy: { value: 0 }, upCam: { value: new THREE.Vector3(0, 1, 0) }, upSun: { value: new THREE.Vector3(0, 1, 0) }, map: { value: null },
  ridge: [[-47, 35, -89, 48], [40, 102, -36, 10]],   // the house, its grounds and offices; the tower and the pithead
  deep: [-175, 102, -68, 45] };                       // the cellars, the tunnel and the mine, which rise with the ridge in one piece
RELIEF.nx = RELIEF.x1 - RELIEF.x0 + 1; RELIEF.nz = RELIEF.z1 - RELIEF.z0 + 1;
{
  const { H, x0, x1, z0, z1, nx, nz, ridge } = RELIEF, S = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, rd = (r, x, z) => Math.hypot(Math.max(r[0] - x, x - r[1], 0), Math.max(r[2] - z, z - r[3], 0));
  /* the natural ground, before anyone levelled a plot on it */
  const roll = (x, z) => { const w = S(-97, -77, x) * (1 - S(206, 244, x)) * S(-100, -45, z) * (1 - S(206, 243, z)); if (w <= 0) return 0;
    const hollow = 1.5 * Math.exp(-(((x - 186) / 24) ** 2 + ((z - 52.5) / 15) ** 2)), road = 1 - .75 * Math.exp(-(((z - 120) / 12) ** 2));
    return w * Math.max(.15, 2.1 + road * (1.1 * Math.sin(x * .062 + .6) * Math.cos(z * .05 + .4) + .9 * Math.sin(z * .083 + x * .021 + 1.9)) - hollow - .6 * (1 - road)); };
  const natural = (x, z) => { const d = Math.min(...ridge.map(r => rd(r, x, z))); if (d <= 0) return H; const u = Math.min(1, d / (x < -47 ? 58 : 84)), f = 1 - (.45 * u + .55 * u * u * (3 - 2 * u));
    return (H * f + roll(x, z) * (1 - f)) * S(x0 + 1, x0 + 22, x) * (1 - S(x1 - 22, x1 - 1, x)) * S(z0 + 1, z0 + 22, z) * (1 - S(z1 - 22, z1 - 1, z)); };
  /* the levelled plots: every building stands on one, and those that touch share a level */
  const raw = [], bb = new THREE.Box3(), pad = (a, b, c, d) => { if (b < x0 || a > x1 || d < z0 || c > z1) return; if (ridge.some(r => a >= r[0] && b <= r[1] && c >= r[2] && d <= r[3])) return; raw.push([a, b, c, d]); };
  for (const h of [...VIL.huts, ...KAM.huts]){ bb.setFromObject(h.g); pad(bb.min.x, bb.max.x, bb.min.z, bb.max.z); }
  for (const h of QTR.houses) pad(h.x - 4, h.x + 4, h.z - 4, h.z + 4);
  for (const r of ROOFED) pad(...r); for (const r of PADS) pad(...r);
  pad(55, 100.5, 24.5, 61); pad(SX - 8, SX + 8, -42, -32); pad(SX + 13, SX + 21, -42, -34); pad(170.5, 201.5, 42.5, 62.5);
  for (const c of colliders){ const w = c.x1 - c.x0, d = c.z1 - c.z0; if (w >= 2.9 && d >= 2.9 && w < 40 && d < 40 && c.y1 > -1) pad(c.x0, c.x1, c.z0, c.z1); }
  for (const r of raw){ r[0] -= .9; r[1] += .9; r[2] -= .9; r[3] += .9; }
  const gid = raw.map((_, i) => i), root = i => { while (gid[i] !== i) i = gid[i]; return i; };
  for (let i = 0; i < raw.length; i++) for (let j = 0; j < i; j++){ const a = raw[i], b = raw[j]; if (a[0] < b[1] + 1 && a[1] > b[0] - 1 && a[2] < b[3] + 1 && a[3] > b[2] - 1) gid[root(i)] = root(j); }
  const sum = {}; raw.forEach((r, i) => { const k = root(i), A = (r[1] - r[0]) * (r[3] - r[2]), s = sum[k] = sum[k] || [0, 0]; s[0] += A * natural((r[0] + r[1]) / 2, (r[2] + r[3]) / 2); s[1] += A; });
  /* a plot close under the ridge stands nearly as high as the ridge, so no wall of earth stands between them */
  { const rr = (a, b) => Math.hypot(Math.max(a[0] - b[1], b[0] - a[1], 0), Math.max(a[2] - b[3], b[2] - a[3], 0)), dg = {}; raw.forEach((r, i) => { const k = root(i), q = Math.min(...ridge.map(g => rr(r, g))); dg[k] = Math.min(dg[k] ?? 1e9, q); });
    for (const k in dg){ const lo = H - .4 * dg[k]; if (sum[k][0] / sum[k][1] < lo) sum[k][0] = lo * sum[k][1]; } }
  RELIEF.pads = raw.map((r, i) => ({ r, h: sum[root(i)][0] / sum[root(i)][1] }));
  const h = new Float32Array(nx * nz), M0 = 6;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = natural(x0 + i, z0 + j);
  const near = new Float32Array(nx * nz), wh = new Float32Array(nx * nz), ws = new Float32Array(nx * nz);
  for (const p of RELIEF.pads){ const [a, b, c, d] = p.r; for (let j = Math.max(0, Math.floor(c - M0 - z0)); j <= Math.min(nz - 1, Math.ceil(d + M0 - z0)); j++) for (let i = Math.max(0, Math.floor(a - M0 - x0)); i <= Math.min(nx - 1, Math.ceil(b + M0 - x0)); i++){
    const q = rd(p.r, x0 + i, z0 + j); if (q >= M0) continue; const k = j * nx + i, u = 1 - q / M0, w = q < 1e-6 ? 1e6 : u * u / (q * q); near[k] = q < 1e-6 ? 2 : Math.max(near[k], u * u * (3 - 2 * u)); wh[k] += w * p.h; ws[k] += w; } }
  for (let k = 0; k < h.length; k++) if (near[k] > 0) h[k] += (wh[k] / ws[k] - h[k]) * Math.min(1, near[k]);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (ridge.some(r => rd(r, x0 + i, z0 + j) < 1e-6)) h[j * nx + i] = H;
  /* banks between one level and the next are eased, the plots and the ridge staying as they are */
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (i < 2 || j < 2 || i > nx - 3 || j > nz - 3 || ridge.some(r => rd(r, x0 + i, z0 + j) < 1e-6)) near[j * nx + i] = 2;
  for (let n = 0; n < 240; n++) for (let j = 2; j < nz - 2; j++) for (let i = 2; i < nx - 2; i++){ const k = j * nx + i; if (near[k] > 1.5) continue; const a = h[k - 1], b = h[k + 1], c = h[k - nx], d = h[k + nx]; if (Math.max(Math.abs(h[k] - a), Math.abs(h[k] - b), Math.abs(h[k] - c), Math.abs(h[k] - d)) > .17) h[k] = (a + b + c + d) / 4; }
  /* and no bank anywhere steeper than a man can walk: each free cell is kept within reach of its neighbours */
  for (let n = 0; n < 160; n++) for (let j = 2; j < nz - 2; j++) for (let i = 2; i < nx - 2; i++){ const k = j * nx + i; if (near[k] > 1.5) continue; const a = h[k - 1], b = h[k + 1], c = h[k - nx], d = h[k + nx], lo = Math.max(a, b, c, d) - .42, hi = Math.min(a, b, c, d) + .42; h[k] = lo > hi ? (lo + hi) / 2 : clamp(h[k], lo, hi); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (i < 2 || j < 2 || i > nx - 3 || j > nz - 3) h[j * nx + i] = 0;
  RELIEF.h = h;
  /* the same grid for the graphics card: height, and the two slopes */
  const d = new Float32Array(nx * nz * 4), at = (i, j) => h[clamp(j, 0, nz - 1) * nx + clamp(i, 0, nx - 1)];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++){ const k = (j * nx + i) * 4; d[k] = at(i, j); d[k + 1] = (at(i + 1, j) - at(i - 1, j)) / 2; d[k + 2] = (at(i, j + 1) - at(i, j - 1)) / 2; d[k + 3] = 1; }
  const tx = new THREE.DataTexture(d, nx, nz, THREE.RGBAFormat, THREE.FloatType); tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true; RELIEF.map.value = tx;
}
/* the height of the ground above the level plane of the game's logic */
function landH(x, z){ const R0 = RELIEF, u = x - R0.x0, v = z - R0.z0; if (!(u > 0 && v > 0 && u < R0.nx - 1 && v < R0.nz - 1)) return 0; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * R0.nx + i, h = R0.h;
  return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + R0.nx] * (1 - a) + h[k + R0.nx + 1] * a) * b; }
/* under the park, the tunnel to the headquarters comes down evenly from the ridge to level ground */
const DP2 = RELIEF.deep2 = [4, 24, -176, -68];
function liftAt(x, y, z){ const d = RELIEF.deep; return y < -1.2 && x > d[0] && x < d[1] && z > d[2] && z < d[3] ? RELIEF.H : y < -1.2 && x > DP2[0] && x < DP2[1] && z > DP2[2] && z <= DP2[3] ? RELIEF.H * (z - DP2[2]) / (DP2[3] - DP2[2]) : landH(x, z); }
/* the same, for every material: vertices are raised as they are drawn, in the picture and in the shadow map */
{
  const F1 = v => v.toFixed(1), { x0, z0, nx, nz, H, deep } = RELIEF;
  const decl = `uniform highp sampler2D landMap; uniform float landCam; uniform vec3 landUp; // the world's up as the camera sees it: three.js gives viewMatrix only to lit materials
vec3 landTx(vec2 c){ return texture2D(landMap, (c + .5) / vec2(${F1(nx)}, ${F1(nz)})).xyz; }
vec3 landAt(vec3 w){ if (w.y < -1.2 && w.x > ${F1(deep[0])} && w.x < ${F1(deep[1])} && w.z > ${F1(deep[2])} && w.z < ${F1(deep[3])}) return vec3(${F1(H)}, 0., 0.);
  if (w.y < -1.2 && w.x > ${F1(DP2[0])} && w.x < ${F1(DP2[1])} && w.z > ${F1(DP2[2])} && w.z <= ${F1(DP2[3])}) return vec3(${F1(H)} * (w.z - ${F1(DP2[2])}) / ${F1(DP2[3]-DP2[2])}, 0., 0.);
  vec2 p = w.xz - vec2(${F1(x0)}, ${F1(z0)}); if (p.x <= 0. || p.y <= 0. || p.x >= ${F1(nx - 1)} || p.y >= ${F1(nz - 1)}) return vec3(0.);
  vec2 i = floor(p), f = p - i; return mix(mix(landTx(i), landTx(i + vec2(1., 0.)), f.x), mix(landTx(i + vec2(0., 1.)), landTx(i + vec2(1., 1.)), f.x), f.y); }
`;
  const weave = (sh, held) => { let v = sh.vertexShader; const spr = v.includes('uniform vec2 center;'); if (!spr && !v.includes('#include <project_vertex>')) return; sh.uniforms.landMap = RELIEF.map; sh.uniforms.landCam = RELIEF.camDy; sh.uniforms.landUp = v.includes('vHighPrecisionZW') ? RELIEF.upSun : RELIEF.upCam;
    const calc = held ? 'vec3 landV = vec3(landCam, 0., 0.);' : spr ? 'vec3 landV = landAt(modelMatrix[3].xyz);' : `vec4 landP = vec4(position, 1.);
#ifdef USE_INSTANCING
  landP = instanceMatrix * landP;
#endif
  vec3 landV = landAt((modelMatrix * landP).xyz);`;
    v = v.replace('void main() {', 'void main() {\n' + calc + '\n');
    if (spr) v = v.replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );', '$&\nmvPosition.xyz += landUp * landV.x;');
    v = v.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal -= dot(transformedNormal, viewMatrix[1].xyz) * (landV.y * viewMatrix[0].xyz + landV.z * viewMatrix[2].xyz);')
      .replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz += landUp * landV.x;\ngl_Position = projectionMatrix * mvPosition;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP )\nworldPosition.y += landV.x;\n#endif');
    sh.vertexShader = decl + v; };
  THREE.Material.prototype.onBeforeCompile = function(sh){ weave(sh, false); if (typeof WXHOOK === 'function') WXHOOK(this, sh); /* weather.js: cloud shadows and the wear of surfaces */ };
  for (const o of BFLD.hills) o.material.onBeforeCompile = function(){ /* the horizon keeps its own level */ };
  const held = new Map(); [SABRE.g, ...(typeof VGUN === 'object' ? Object.values(VGUN) : []), ...(typeof CB === 'object' && CB.targe ? [CB.targe] : [])].forEach(r => r.traverse(o => { if (!o.isMesh) return; if (!held.has(o.material)){ const m = o.material.clone(); m.onBeforeCompile = function(sh){ weave(sh, true); /* in the hand */ }; held.set(o.material, m); } o.material = held.get(o.material); }));
  /* what is off the screen is judged by where it is drawn */
  const s2 = new THREE.Sphere(), _is = THREE.Frustum.prototype.intersectsSphere;
  THREE.Frustum.prototype.intersectsSphere = function(s){ if (!RELIEF.on) return _is.call(this, s); s2.center.copy(s.center); s2.center.y += liftAt(s.center.x, s.center.y, s.center.z); s2.radius = s.radius + Math.min(RELIEF.H, s.radius * .7 + .3); return _is.call(this, s2); };
}
/* long flat things are cut finer wherever the ground bends under them, so that roads, fields and fences lie on it */
{
  const { x0, x1, z0, z1, H } = RELIEF, EPS = .025;
  const bends = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); if (L < 1.2 || Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(az, bz) < z0 || Math.min(az, bz) > z1) return false;
    const a = landH(ax, az), b = landH(bx, bz), n = Math.min(300, Math.max(4, Math.ceil(L))); for (let k = 1; k < n; k++){ const u = k / n; if (Math.abs(landH(ax + (bx - ax) * u, az + (bz - az) * u) - a - (b - a) * u) > EPS) return true; } return false; };
  /* the edge is always measured from the same end, so that two triangles sharing it agree */
  const cut = (P, i, j) => { const a = i * 3, b = j * 3; return P[a] < P[b] || (P[a] === P[b] && P[a + 2] < P[b + 2]) ? bends(P[a], P[a + 2], P[b], P[b + 2]) : bends(P[b], P[b + 2], P[a], P[a + 2]); };
  const drape = (o, lift) => { o.updateWorldMatrix(true, false); const g = o.geometry, pa = g.attributes.position; if (!pa || g.morphAttributes.position) return 0; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox.clone().applyMatrix4(o.matrixWorld);
    if (bb.max.x < x0 || bb.min.x > x1 || bb.max.z < z0 || bb.min.z > z1 || bb.max.y < -1.2) return 0; if (RELIEF.ridge.some(r => bb.min.x >= r[0] && bb.max.x <= r[1] && bb.min.z >= r[2] && bb.max.z <= r[3])) return 0; if (Math.hypot(bb.max.x - bb.min.x, bb.max.z - bb.min.z) < 1.2) return 0;
    const names = Object.keys(g.attributes), v = new THREE.Vector3(); let n = pa.count; const W = new Array(n * 3); for (let i = 0; i < n; i++){ v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
    let T2 = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i), changed = false; const A = {}; for (const k of names) A[k] = null; const t0 = T2.length;
    for (let pass = 0; pass < 12; pass++){ const out = [], mids = new Map(), N0 = n; let any = false;
      const mid = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; let m = mids.get(k); if (m === undefined){ if (!changed){ changed = true; for (const q of names) A[q] = Array.from(g.attributes[q].array); } m = n++; mids.set(k, m); for (const q of names){ const s = g.attributes[q].itemSize; for (let c = 0; c < s; c++) A[q].push((A[q][a * s + c] + A[q][b * s + c]) / 2); } for (let c = 0; c < 3; c++) W.push((W[a * 3 + c] + W[b * 3 + c]) / 2); } return m; };
      for (let k = 0; k < T2.length; k += 3){ const t3 = [T2[k], T2[k + 1], T2[k + 2]], e = [cut(W, t3[0], t3[1]), cut(W, t3[1], t3[2]), cut(W, t3[2], t3[0])], c = e[0] + e[1] + e[2]; if (!c){ out.push(...t3); continue; } any = true;
        if (c === 3){ const a = mid(t3[0], t3[1]), b = mid(t3[1], t3[2]), d = mid(t3[2], t3[0]); out.push(t3[0], a, d, a, t3[1], b, d, b, t3[2], a, b, d); continue; }
        let s = c === 1 ? e.indexOf(true) : (e.indexOf(false) + 1) % 3; const p = t3[s], q = t3[(s + 1) % 3], r = t3[(s + 2) % 3], a = mid(p, q); if (c === 1) out.push(p, a, r, a, q, r); else { const b = mid(q, r); out.push(a, q, b, p, a, b, p, b, r); } }
      T2 = out; if (!any) break; }
    let moved = false, pos = changed ? A.position : null; if (lift){ const inv = new THREE.Matrix4().copy(o.matrixWorld).invert(); for (let i = 0; i < n; i++){ const y = W[i * 3 + 1]; if (y < .004 || y > .02) continue; const l = landH(W[i * 3], W[i * 3 + 2]); if (l === H || l === 0) continue; if (!pos) pos = Array.from(pa.array); v.set(W[i * 3], y + lift, W[i * 3 + 2]).applyMatrix4(inv); pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z; moved = true; } }
    if (!changed && !moved) return 0; const ng = new THREE.BufferGeometry(); for (const q of names) ng.setAttribute(q, new THREE.BufferAttribute(new Float32Array(q === 'position' ? pos : changed ? A[q] : g.attributes[q].array), g.attributes[q].itemSize)); ng.setIndex(T2); if (o.material.length) return 0; o.geometry = ng; return (T2.length - t0) / 3; };
  /* the open ground: the old sheet outside the estate, and a finer one within it */
  const mk = (a, b, c, d, n, m) => { const g = new THREE.PlaneGeometry(b - a, d - c, n, m); g.rotateX(-PI / 2); g.translate((a + b) / 2, 0, (c + d) / 2); worldUV(g, 0, 0, 0, 8); return g; };
  GROUND.geometry = mergeGeos([mk(-1200, x0, -1200, 1200, 1, 1), mk(x1, 1200, -1200, 1200, 1, 1), mk(x0, x1, -1200, z0, 1, 1), mk(x0, x1, z1, 1200, 1, 1), mk(x0, x1, z0, z1, 94, 106)]);
  for (const m of [GROUND, WORLD.mesh]) m.geometry = cutHoles(m.geometry, HOLES_G); // cellars, mine and tunnels open through the ground
  const road = new Set([M.trampled, M.path]), list = []; scene.updateMatrixWorld(true); scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o !== sky && o !== WORLD.mesh && !BFLD.hills.includes(o)) list.push(o); });
  RELIEF.added = 0; for (const o of list){ let held = false; for (let p = o; p; p = p.parent) if (p === camera) held = true; if (!held) RELIEF.added += drape(o, road.has(o.material) ? .06 : .03); }
  /* the rolling sheet beyond must not show through the estate's own ground */
  const p = WORLD.mesh.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i); if (x > x0 - 6 && x < x1 + 6 && z > z0 - 6 && z < z1 + 6 && p.getY(i) < 0 && p.getY(i) > -.1) p.setY(i, -1.1); } p.needsUpdate = true;
}
/* each frame: the eye, the lamps and the sun go up to the level of the land, the picture is drawn, and they come down again */
{
  const _um = camera.updateMatrixWorld; camera.updateMatrixWorld = function(f){ _um.call(this, f); if (!RELIEF.on) return; this.matrixWorld.elements[13] += RELIEF.camDy.value; this.matrixWorldInverse.copy(this.matrixWorld).invert(); };
  const _r = renderer.render, q0 = new THREE.Quaternion(), m4 = new THREE.Matrix4();
  renderer.render = function(sc, cam){ if (cam !== camera) return _r.call(renderer, sc, cam); const c = camera.position, battle = BATTLE.on, look = CINE.on && CINE.look; RELIEF.camDy.value = battle ? 0 : liftAt(c.x, c.y, c.z); q0.copy(camera.quaternion);
    if (look) camera.lookAt(look[0], look[1] + liftAt(...look) - RELIEF.camDy.value, look[2]);
    const up = []; for (const o of sc.children) if (o.isPointLight){ const d = liftAt(o.position.x, o.position.y, o.position.z); if (d){ o.position.y += d; up.push(o, d); } }
    const s = landH(sun.target.position.x, sun.target.position.z); sun.position.y += s; sun.target.position.y += s; RELIEF.on = true;
    m4.makeRotationFromQuaternion(camera.quaternion); RELIEF.upCam.value.set(m4.elements[1], m4.elements[5], m4.elements[9]); m4.lookAt(sun.position, sun.target.position, sun.shadow.camera.up); RELIEF.upSun.value.set(m4.elements[1], m4.elements[5], m4.elements[9]);
    try { _r.call(renderer, sc, cam); } finally { RELIEF.on = false; sun.position.y -= s; sun.target.position.y -= s; for (let k = 0; k < up.length; k += 2) up[k].position.y -= up[k + 1]; if (look) camera.quaternion.copy(q0); camera.updateMatrixWorld(true); } };
}
