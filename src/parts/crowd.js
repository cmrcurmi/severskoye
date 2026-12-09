/* ------------------------------------------------------------------ crowds: hundreds of soldiers and villagers, drawn in a handful of instanced meshes */
function mergeStatic(n0, n1){ const list = scene.children.slice(n0, n1 === undefined ? scene.children.length : n1).filter(o => o.isMesh && !o.isInstancedMesh && !o.isPoints && !o.isSprite && !o.userData.dynamic && !o.userData.keep); if (list.length < 2) return null; const g = new THREE.Group(); for (const o of list){ o.updateMatrixWorld(true); scene.remove(o); g.add(o); } scene.add(g); mergeDeep(g); return g; }
function underGround(n0){ const out = [], bb = new THREE.Box3(); for (const o of scene.children.slice(n0)){ if (o.userData.keep) continue; bb.setFromObject(o); if (bb.max.y < -1.5 && isFinite(bb.max.y)) out.push(o); } return out; }
class Crowd {
  constructor(max, opts = {}){
    this.max = max; this.n = 0; this.musket = !!opts.musket; const D = new THREE.Object3D(); this.D = D;
    const mk = (geo, matl, count, col = true) => { const m = new THREE.InstancedMesh(geo, matl, count); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.userData.dynamic = true; if (col) m.setColorAt(0, new THREE.Color(1, 1, 1)); m.count = 0; scene.add(m); return m; };
    const leg = new THREE.BoxGeometry(.13, .82, .14); leg.translate(0, -.41, 0);
    const body = new THREE.CylinderGeometry(.19, .27, 1.0, 8); body.translate(0, .5, 0);
    const head = new THREE.SphereGeometry(.125, 8, 6);
    const hat = new THREE.CylinderGeometry(.13, .12, opts.tallHat ? .26 : .14, 8);
    const arm = new THREE.BoxGeometry(.11, .6, .12); arm.translate(0, -.3, 0);
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9 });
    this.legs = mk(leg, white.clone(), max * 2); this.body = mk(body, white.clone(), max); this.head = mk(head, PMAT.skin, max, false); this.hat = mk(hat, white.clone(), max); this.arms = mk(arm, white.clone(), max * 2);
    if (this.musket){ const mg = new THREE.BoxGeometry(.05, 1.5, .06); mg.translate(0, .55, 0); this.gun = mk(mg, PMAT.wood, max, false); }
    this.cols = []; this.p = [];
    /* near the eye, the men are drawn in the better shapes of bodies.js (as many as GFX.nmax); the rest stay boxes */
    if (GFX.hi){ const vc = () => { const m = white.clone(); m.vertexColors = true; return m; }, nm = Math.min(max, GFX.nmax), tor = bkTorso({ shoulder: 1.6, collar: true }); tor.translate(0, -.72, 0);
      this.N = { max: nm, legs: mk(bkLeg(this.musket ? 'boot' : 'lapti'), vc(), nm * 2), body: mk(tor, vc(), nm), head: mk(bkHead(), BKM.face, nm, false), arms: mk(bkArm(), vc(), nm * 2), hands: mk(bkHand(), BKM.skin, nm * 2, false) }; }
  }
  add(coat, legs, hat){ const i = this.n++; const c = new THREE.Color(), lc = new THREE.Color(), hc = new THREE.Color(); c.copy(LIN(coat)); lc.copy(LIN(legs)); hc.copy(LIN(hat));
    this.body.setColorAt(i, c); this.arms.setColorAt(i * 2, c); this.arms.setColorAt(i * 2 + 1, c); this.legs.setColorAt(i * 2, lc); this.legs.setColorAt(i * 2 + 1, lc); this.hat.setColorAt(i, hc);
    for (const m of [this.body, this.arms, this.legs, this.hat]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
    this.p.push({ x: 0, y: 0, z: 0, ry: 0, ph: rnd() * 6, mv: 0, pose: 0, down: 0, vis: true }); this.setCount(); return i; }
  setCount(){ const n = this.n; this.body.count = this.head.count = this.hat.count = n; this.legs.count = this.arms.count = n * 2; if (this.gun) this.gun.count = n; }
  update(){
    const D = this.D; let near = null;
    if (this.N && this.body.visible){ const c = camera.position, r = GFX.near, L = []; for (let i = 0; i < this.n; i++){ const q = this.p[i]; if (!q.vis) continue; const d = Math.abs(q.x - c.x) + Math.abs(q.z - c.z); if (d < r * 1.3){ const e = Math.hypot(q.x - c.x, q.z - c.z); if (e < r) L.push([e, i]); } }
      if (L.length > this.N.max){ L.sort((a, b) => a[0] - b[0]); L.length = this.N.max; } near = new Map(L.map((p, j) => [p[1], j])); const N = this.N; N.body.count = N.head.count = L.length; N.legs.count = N.arms.count = N.hands.count = L.length * 2; }
    else if (this.N){ const N = this.N; N.body.count = N.head.count = N.legs.count = N.arms.count = N.hands.count = 0; }
    for (let i = 0; i < this.n; i++){ const q = this.p[i];
      if (!q.vis){ D.position.set(0, -500, 0); D.rotation.set(0, 0, 0); D.scale.setScalar(.001); D.updateMatrix(); for (const m of [this.body, this.head, this.hat, this.gun]) if (m) m.setMatrixAt(i, D.matrix); for (const m of [this.legs, this.arms]){ m.setMatrixAt(i * 2, D.matrix); m.setMatrixAt(i * 2 + 1, D.matrix); } D.scale.setScalar(1); continue; }
      const s = Math.sin(q.ph) * q.mv, cy = Math.cos(q.ry), sy = Math.sin(q.ry), down = q.down, j = near ? near.get(i) : undefined, N = this.N, me = this;
      const LG = j === undefined ? this.legs : N.legs, BD = j === undefined ? this.body : N.body, HD = j === undefined ? this.head : N.head, AR = j === undefined ? this.arms : N.arms, k = j === undefined ? i : j;
      if (j !== undefined){ /* the box man stands down while his better self is drawn */ D.position.set(0, -500, 0); D.rotation.set(0, 0, 0); D.scale.setScalar(.001); D.updateMatrix(); for (const m of [this.body, this.head]) m.setMatrixAt(i, D.matrix); for (const m of [this.legs, this.arms]){ m.setMatrixAt(i * 2, D.matrix); m.setMatrixAt(i * 2 + 1, D.matrix); } D.scale.setScalar(1);
        const cp = (a, b, n) => { if (a.instanceColor && b.instanceColor) for (let t = 0; t < n; t++) b.instanceColor.array.set(a.instanceColor.array.subarray((i * n + t) * 3, (i * n + t) * 3 + 3), (j * n + t) * 3); }; cp(this.body, N.body, 1); cp(this.legs, N.legs, 2); cp(this.arms, N.arms, 2); }
      const put = (m, idx, lx, ly, lz, rx, rz = 0) => { // local offsets in the figure's frame, then laid down if fallen
        let X = lx, Y = ly, Z = lz;
        if (down){ const t2 = Y; Y = .18 + Z * 0; Z = -t2 * .95; }
        D.position.set(q.x + X * cy + Z * sy, q.y + Y, q.z - X * sy + Z * cy); D.rotation.set(down ? rx - PI / 2 : rx, q.ry, rz, 'YXZ'); D.updateMatrix(); m.setMatrixAt(idx, D.matrix); };
      put(LG, k * 2, -.1, .86, 0, s * .55); put(LG, k * 2 + 1, .1, .86, 0, -s * .55);
      put(BD, k, 0, .72, 0, 0); put(HD, k, 0, 1.84, 0, 0); put(this.hat, i, 0, 2.0, 0, 0);
      const aim = q.pose === 1, armA = aim ? -1.45 : -s * .4;
      put(AR, k * 2, -.25, 1.6, 0, aim ? -1.2 : armA, aim ? -.4 : 0); put(AR, k * 2 + 1, .25, 1.6, 0, aim ? -1.5 : s * .4, aim ? .2 : 0);
      if (j !== undefined){ put(N.hands, k * 2, -.25, 1.6, 0, aim ? -1.2 : armA, aim ? -.4 : 0); put(N.hands, k * 2 + 1, .25, 1.6, 0, aim ? -1.5 : s * .4, aim ? .2 : 0); }
      if (this.gun){ if (q.nogun) put(this.gun, i, 0, -90, 0, 0); else if (aim) put(this.gun, i, .06, 1.45, .35, -PI / 2 + .05); else put(this.gun, i, .3, 1.05, -.05, .18, -.12); }
    }
    for (const m of [this.legs, this.body, this.head, this.hat, this.arms, this.gun]) if (m) m.instanceMatrix.needsUpdate = true;
    if (this.N) for (const k in this.N){ const m = this.N[k]; if (!m.isInstancedMesh) continue; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  setVisible(v){ for (const m of [this.legs, this.body, this.head, this.hat, this.arms, this.gun]) if (m) m.visible = v; if (this.N) for (const k in this.N) if (this.N[k].isInstancedMesh) this.N[k].visible = v; }
}
/* simple instanced horses for cavalry */
class Herd {
  constructor(max){ this.max = max; this.n = 0; this.p = []; const D = new THREE.Object3D(); this.D = D;
    const mk = (geo, m, c) => { const im = new THREE.InstancedMesh(geo, m, c); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = true; im.userData.dynamic = true; im.count = 0; scene.add(im); return im; };
    const hm = mat('#5a3a24', { roughness: .8 }), lg = new THREE.BoxGeometry(.12, .95, .12); lg.translate(0, -.47, 0);
    this.body = mk(new THREE.BoxGeometry(.5, .6, 1.5), hm, max); this.neck = mk(new THREE.BoxGeometry(.28, .75, .32), hm, max); this.headm = mk(new THREE.BoxGeometry(.22, .26, .58), hm, max); this.legs = mk(lg, hm, max * 4);
    if (GFX.hi){ const vm = hm.clone(); vm.vertexColors = true; const nm = Math.min(max, Math.ceil(GFX.nmax / 2)); this.N = { max: nm, body: mk(bkHorseBody(), vm, nm), neck: mk(bkHorseNeck(), vm, nm), headm: mk(bkHorseHead(), vm, nm), legs: mk(bkHorseLeg(), vm, nm * 4) }; } }
  add(){ const i = this.n++; this.p.push({ x: 0, y: 0, z: 0, ry: 0, ph: rnd() * 6, mv: 0, down: 0, vis: true }); for (const m of [this.body, this.neck, this.headm]) m.count = this.n; this.legs.count = this.n * 4; return i; }
  update(){ const D = this.D, N = this.N; let near = null;
    if (N){ const on = this.body.visible; for (const k of ['body', 'neck', 'headm', 'legs']) N[k].visible = on; const L = []; if (on){ const c = camera.position, r = GFX.near; for (let i = 0; i < this.n; i++){ const q = this.p[i]; if (!q.vis) continue; const e = Math.hypot(q.x - c.x, q.z - c.z); if (e < r) L.push([e, i]); } if (L.length > N.max){ L.sort((a, b) => a[0] - b[0]); L.length = N.max; } }
      near = new Map(L.map((p, j) => [p[1], j])); N.body.count = N.neck.count = N.headm.count = L.length; N.legs.count = L.length * 4; }
    for (let i = 0; i < this.n; i++){ const q = this.p[i], cy = Math.cos(q.ry), sy = Math.sin(q.ry), j = near ? near.get(i) : undefined;
    if (j !== undefined){ D.position.set(0, -500, 0); D.rotation.set(0, 0, 0); D.updateMatrix(); for (const m of [this.body, this.neck, this.headm]) m.setMatrixAt(i, D.matrix); for (let k = 0; k < 4; k++) this.legs.setMatrixAt(i * 4 + k, D.matrix); }
    const S = j === undefined ? this : N, ix = j === undefined ? i : j;
    const put = (m, idx, lx, ly, lz, rx) => { D.position.set(q.vis ? q.x + lx * cy + lz * sy : 0, q.vis ? q.y + (q.down ? ly * .4 : ly) : -500, q.z - lx * sy + lz * cy); D.rotation.set(rx, q.ry, q.down ? PI / 2 : 0, 'YXZ'); D.updateMatrix(); m.setMatrixAt(idx, D.matrix); };
    put(S.body, ix, 0, 1.25, 0, 0); put(S.neck, ix, 0, 1.65, .78, .55); put(S.headm, ix, 0, 1.95, 1.1, .45);
    [[-.16, .55], [.16, .55], [-.16, -.55], [.16, -.55]].forEach(([a, b], k) => put(S.legs, ix * 4 + k, a, .95, b, Math.sin(q.ph + (k === 0 || k === 3 ? 0 : PI)) * q.mv * .7)); }
    for (const m of [this.body, this.neck, this.headm, this.legs]) m.instanceMatrix.needsUpdate = true; if (N) for (const k of ['body', 'neck', 'headm', 'legs']) N[k].instanceMatrix.needsUpdate = true; }
}
