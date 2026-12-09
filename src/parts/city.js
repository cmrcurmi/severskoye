/* ------------------------------------------------------------------ the city: Severskoye as a provincial town of the regular plan of 1785, grown rich on the war and poor at its edges
   CITY.paved is every street, square and walk (nothing grows on them: see the bare() wrap at the end); CITY.blds every building (a collider and a ROOFED plot each).
   One builder for all of it, merged by material:
     cls(o)  a stone house of the classical kind: o = { x0, x1, z0, z1, f (street side), fl (floors), wall, roof, rust (a rusticated ground floor), pil (pilasters),
             port (columns of a portico on the street side), ped (a pediment over the middle), sign: [word, colour], arc (blind arcade on the ground floor), mez (a mezzanine) }
     row(...) a run of such houses wall to wall, different in height and colour, as a street was built up plot by plot.
   Cathedral Square: the cathedral (church0/1) has a south door with a portico and steps; the square runs down from it between rows of limes to the Holy Gate,
   a gate-belfry with a gilded spire on the high street, between the Consistory and the cathedral school. */
const CITY = { paved: [], blds: [], lamps: [] };
const CITYB = (() => { const L = new Map(), put = (m, g) => { if (!L.has(m)) L.set(m, []); L.get(m).push(g); };
  const box = (m, w, h, d, x, y, z, ry) => { const g = new THREE.BoxGeometry(w, h, d); worldUV(g, x, y + h / 2, z, 2); if (ry) g.rotateY(ry); g.translate(x, y + h / 2, z); put(m, g); return g; };
  const cy = (m, rt, rb, h, x, y, z, seg = 12) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y + h / 2, z); put(m, g); return g; };
  const geo = (m, g) => { put(m, g); return g; };
  const flat = (m, x0, x1, z0, z1, y = .12, tile = 3) => { CITY.paved.push([x0, x1, z0, z1]); for (let z = z0; z < z1 - .01; z += 2) for (let x = x0; x < x1 - .01; x += 2){ const w = Math.min(2, x1 - x), d = Math.min(2, z1 - z), g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); g.translate(x + w / 2, y, z + d / 2); worldUV(g, 0, 0, 0, tile); put(m, g); } };
  const NR = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
  const pane = (m, x, z, n, y, w, h, e) => { const g = new THREE.PlaneGeometry(w, h); g.rotateY(Math.atan2(n[0], n[1])); g.translate(x + n[0] * e, y, z + n[1] * e); put(m, g); return g; };
  const M2 = {}; const ST = c => M2[c] || (M2[c] = mat(c, { roughness: .9, map: T.stucco }));
  const white = M.trim, stone = mat('#b4ad9c', { roughness: .95 }), granite = mat('#ffffff', { roughness: .9, map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8c877c'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++){ g.fillStyle = pick(['#b8b2a4', '#aaa496', '#c2bcae', '#a49e90', '#b0aa9a']); g.fillRect(c * 64 + 2, r * 64 + 2, 60, 60); for (let k = 0; k < 40; k++){ g.fillStyle = 'rgba(60,55,50,.15)'; g.fillRect(c * 64 + rnd() * 60, r * 64 + rnd() * 60, 2, 2); } } }) });
  const cob = mat('#ffffff', { roughness: .95, map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5e574c'; g.fillRect(0, 0, w, h); for (let r = 0; r < 17; r++) for (let c = 0; c < 17; c++){ g.fillStyle = pick(['#9a9284', '#8a8274', '#a49c8c', '#7e776a', '#948a78', '#a8a090']); g.beginPath(); g.ellipse(c * 16 + (r % 2) * 8 + rnd() * 2, r * 16 + rnd() * 2, 6.6, 5.6, rnd(), 0, PI * 2); g.fill(); } }) });
  const glass = mat('#2a3440', { roughness: .15, metalness: .3, emissive: 0x3a2a10 }), dark = mat('#141210', { roughness: 1 }), doorM = M.doorWood || M.darkwood, iron = mat('#1e1e20', { roughness: .6, metalness: .5 }), lampM = mat('#ffe0a0', { emissive: '#d09040', emissiveIntensity: .7 });
  const gold = mat('#e6b24a', { roughness: .25, metalness: .85 }), brick = mat('#8a4a34', { roughness: 1 });
  const ROOFS = { green: mat('#4e6e52', { roughness: .6, metalness: .2 }), red: mat('#8a3a2a', { roughness: .7, metalness: .1 }), grey: mat('#5e6266', { roughness: .6, metalness: .3 }), plank: mat('#6a5a46', { roughness: .95 }), thatch: typeof thatchM !== 'undefined' ? thatchM : mat('#8a7a4a', { roughness: 1 }) };
  const WALLS = ['#e2c27a', '#ecd9a0', '#dcb0a0', '#b8c8d8', '#c4d0a8', '#ece6d6', '#e8c8a0', '#d0c0d8', '#f0e0b8', '#c8b8a0'];
  let wi = 0; const nextWall = () => ST(WALLS[(wi = (wi * 7 + 3) % WALLS.length)]);
  /* signs: one canvas of 32 rows */
  const SIGNS = [], signM = mat('#ffffff', { roughness: .8 }), sign = (word, bg, x, y, z, n, w = 3.2) => { const r = SIGNS.length % 32; SIGNS.push([word, bg]); const g = new THREE.PlaneGeometry(w, .62), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (r + 1 - uv.getY(i)) / 32); g.rotateY(Math.atan2(n[0], n[1])); g.translate(x + n[0] * .09, y, z + n[1] * .09); put(signM, g); };
  const fwin = (x, z, n, y, w, h, sh, frame = white) => { pane(frame, x, z, n, y, w + .3, h + .3, .04); pane(glass, x, z, n, y, w, h, .07); pane(frame, x, z, n, y + h / 2 + .32, w + .6, .18, .1); if (sh){ const sx = n[1] ? 1 : 0, sz = n[0] ? 1 : 0; for (const q of [-1, 1]) pane(sh, x + sx * q * (w / 2 + .32), z + sz * q * (w / 2 + .32), n, y, .5, h + .1, .06); } };
  const pedim = (m, span, h, depth, x, y, z, along) => { const p = prism(span, h, depth, m); if (along) p.rotation.y = PI / 2; p.position.set(x, y, z); p.updateMatrix(); put(m, p.geometry.clone().applyMatrix4(p.matrix)); };
  /* the stone house */
  const cls = o => { const { x0, x1, z0, z1, f = 'S', fl = 2, gh = 4, uh = 3.6 } = o, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = gh + uh * (fl - 1) + (o.mez ? 2.4 : 0), wall = o.wall || nextWall(), trim = o.trim || white;
    box(o.rust ? ST('#d8d0bc') : wall, w, gh, d, cx, 0, cz); if (H > gh) box(wall, w, H - gh, d, cx, gh, cz);
    box(trim, w + .5, .5, d + .5, cx, H - .1, cz); box(trim, w + .2, .22, d + .2, cx, gh - .1, cz); box(stone, w + .16, .6, d + .16, cx, 0, cz);
    if (o.rust) for (let y = .9; y < gh - .3; y += .62) box(ST('#c8c0aa'), w + .06, .06, d + .06, cx, y, cz);
    const along = w >= d, rw = (along ? d : w) + 1, rl = (along ? w : d) + .8, rh = o.flatRoof ? .9 : Math.min(3.6, rw * .3), rf = prism(rw, rh, rl, o.roof || ROOFS.grey); if (!along) rf.rotation.y = PI / 2; rf.position.set(cx, H + .35, cz); rf.updateMatrix(); put(o.roof || ROOFS.grey, rf.geometry.clone().applyMatrix4(rf.matrix));
    for (const k of [-.3, .3]) box(brick, .7, 2.2, .7, cx + (along ? w * k : 0), H + .4, cz + (along ? 0 : d * k));
    const n = NR[f], fx = f === 'W' ? x0 : f === 'E' ? x1 : cx, fz = f === 'N' ? z0 : f === 'S' ? z1 : cz, ns = f === 'N' || f === 'S', len = ns ? w : d;
    for (const s of ['N', 'S', 'W', 'E']){ const v = NR[s], sns = s === 'N' || s === 'S', L2 = sns ? w : d; if (L2 < 5 && s !== f) continue; if (o.party && o.party.includes(s)) continue; const c = Math.max(1, Math.floor(L2 / (o.bay || 3.2))), sx = s === 'W' ? x0 : s === 'E' ? x1 : cx, sz = s === 'N' ? z0 : s === 'S' ? z1 : cz;
      for (let k = 0; k < c; k++){ const off = (k + .5 - c / 2) * (L2 / c), x = sns ? cx + off : sx, z = sns ? sz : cz + off;
        for (let q = 0; q < fl; q++){ if (!q && s === f && Math.abs(off) < 1.5) continue; const y = q ? gh + (q - 1) * uh + uh * .52 : gh * .5;
          if (!q && o.arc && s === f){ pane(dark, x, z, v, gh * .42, L2 / c - .9, gh * .76, .05); pane(trim, x, z, v, gh * .84, L2 / c - .5, .2, .08); continue; }
          fwin(x, z, v, y, q === 1 && fl > 2 ? 1.1 : 1, q === 1 && fl > 2 ? 2.1 : q ? 1.7 : 1.6, o.sh); }
        if (o.mez && s === f) fwin(x, z, v, H - 1.3, .7, .8); }
      if (o.pil && s === f) for (let k = 0; k <= c; k++){ const off = (k - c / 2) * (L2 / c), x = sns ? cx + off : sx, z = sns ? sz : cz + off; box(trim, sns ? .5 : .14, H - gh, sns ? .14 : .5, x + v[0] * .07, gh, z + v[1] * .07); } }
    pane(doorM, fx, fz, n, 1.4, 1.6, 2.8, .06); box(trim, ns ? 2.4 : .8, .18, ns ? .8 : 2.4, fx + n[0] * .4, 3, fz + n[1] * .4); box(stone, ns ? 2.4 : 1, .24, ns ? 1 : 2.4, fx + n[0] * .5, 0, fz + n[1] * .5);
    if (o.port){ const k = o.port, pw = Math.min(len * .7, k * 2.4), py = o.portHi ? H - .2 : gh + uh - .2; for (let i = 0; i < k; i++){ const off = (i + .5 - k / 2) * (pw / k), x = ns ? fx + off : fx + n[0] * 1.9, z = ns ? fz + n[1] * 1.9 : fz + off; cy(trim, .3, .36, py - (o.portHi ? 0 : gh), x, o.portHi ? 0 : gh, z, 14); if (o.portHi) addCol(x - .35, x + .35, z - .35, z + .35, -100, py); }
      box(trim, ns ? pw + .8 : 2.6, .7, ns ? 2.6 : pw + .8, fx + n[0] * 1.3, py, fz + n[1] * 1.3); if (!o.portHi) box(stone, ns ? pw + .6 : 2.6, .3, ns ? 2.6 : pw + .6, fx + n[0] * 1.3, gh - .3, fz + n[1] * 1.3); pedim(trim, 2.8, 1.6, pw + .8, fx + n[0] * 1.3, py + .7, fz + n[1] * 1.3, ns); }
    else if (o.ped) pedim(trim, .8, 1.8, Math.min(len * .45, 9), fx + n[0] * .3, H + .3, fz + n[1] * .3, ns);
    if (o.sign) sign(o.sign[0], o.sign[1], fx, gh - .62, fz, n, o.sign[2] || 3.4);
    addCol(x0, x1, z0, z1, -100, H); ROOFED.push([x0 - .4, x1 + .4, z0 - .4, z1 + .4]); const b = { x0, x1, z0, z1, f, H, door: [fx + n[0] * 1.3, fz + n[1] * 1.3], name: o.name }; CITY.blds.push(b); return b; };
  /* a run of houses wall to wall along a street */
  const row = (a, b, z0, z1, f, o = {}) => { const out = [], axisX = f === 'N' || f === 'S'; let p = a; const end = b; while (end - p > 5.5){ let w = o.w ? val(o.w) : R(10, 16); if (end - p - w < 7) w = end - p; const q = p + w, fl = o.fl ? val(o.fl) : rnd() < .35 ? 3 : 2;
      out.push(cls(Object.assign({ f, fl, party: axisX ? (p > a ? ['W'] : []).concat(q < end ? ['E'] : []) : (p > a ? ['N'] : []).concat(q < end ? ['S'] : []), pil: fl > 2 && rnd() < .5, rust: fl > 2 && rnd() < .5, ped: rnd() < .25, mez: fl === 2 && rnd() < .3, roof: pick([ROOFS.green, ROOFS.red, ROOFS.grey, ROOFS.grey]) }, o.each ? o.each(out.length) : {}, axisX ? { x0: p, x1: q, z0, z1 } : { x0: z0, x1: z1, z0: p, z1: q })));
      p = q; } return out; };
  const lamp = (x, z) => { box(iron, .13, 3.6, .13, x, 0, z); box(iron, .48, .07, .48, x, 3.6, z); box(lampM, .36, .48, .36, x, 3.67, z); { const g = new THREE.ConeGeometry(.33, .32, 4); g.rotateY(PI / 4); g.translate(x, 4.3, z); put(iron, g); } addCol(x - .12, x + .12, z - .12, z + .12, -100, 3.6); CITY.lamps.push([x, z]); };
  const lime = (x, z, s = 1) => { cy(M.bark || M.darkwood, .16 * s, .24 * s, 2.8 * s, x, 0, z, 7); const g = new THREE.SphereGeometry(1.9 * s, 9, 7); g.scale(1, 1.25, 1); g.translate(x, 4.2 * s, z); put(ROOFS.leaf || (ROOFS.leaf = mat('#3e6a34', { roughness: 1 })), g); box(iron, 1.4, .1, 1.4, x, .02, z); addCol(x - .3, x + .3, z - .3, z + .3, -100, 3); };
  const finish = () => { signM.map = canvasTex(512, 2048, (q, Wd) => { SIGNS.slice(0, 32).forEach(([word, bg], r) => { const y = r * 64; q.fillStyle = bg; q.fillRect(0, y, Wd, 64); q.strokeStyle = '#c8a24a'; q.lineWidth = 5; q.strokeRect(5, y + 5, Wd - 10, 54); q.fillStyle = '#ecd8a0'; q.font = `700 ${word.length > 13 ? 26 : word.length > 10 ? 32 : 38}px Georgia, serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(word, Wd / 2, y + 34); }); }); signM.needsUpdate = true;
    for (const [m, list] of L){ if (!list.length) continue; const o = new THREE.Mesh(mergeGeos(list), m); o.castShadow = m !== cob && m !== granite && m !== signM && m !== lampM && m !== dark; o.receiveShadow = true; scene.add(o); } L.clear(); };
  return { put, box, cy, geo, flat, pane, fwin, pedim, cls, row, lamp, lime, sign, finish, NR, ST, white, stone, granite, cob, glass, dark, iron, gold, brick, lampM, doorM, ROOFS, nextWall };
})();

/* ---- Cathedral Square ---- */
{ const { box, cy, geo, flat, pane, fwin, pedim, cls, lamp, lime, sign, NR, ST, white, stone, granite, cob, dark, iron, gold, ROOFS } = CITYB, AX = 86, Y = .3;
  /* the south porch: a portico of six columns under a pediment, and three broad steps */
  box(stone, 13, Y, 5.4, AX, 0, 63); for (const x of [80.6, 82.8, 84.6, 87.4, 89.2, 91.4]){ cy(white, .36, .42, 6.2, x, Y, 65, 16); box(stone, 1, .3, 1, x, Y, 65); box(white, .95, .3, .95, x, Y + 6.2, 65); addCol(x - .42, x + .42, 64.58, 65.42, -100, 7); }
  box(white, 13, .9, 5.4, AX, Y + 6.5, 63); box(ST('#f0e8d8'), 13.4, .3, 5.8, AX, Y + 7.4, 63); pedim(white, 5.8, 2.6, 13.4, AX, Y + 7.7, 63, false);
  { const g = new THREE.PlaneGeometry(2.6, 1.6); const m = mat('#ffffff', { map: canvasTex(160, 100, (q, w, h) => { q.fillStyle = '#c8a040'; q.fillRect(0, 0, w, h); q.fillStyle = '#3a2216'; q.fillRect(6, 6, w - 12, h - 12); q.fillStyle = '#d8b880'; q.beginPath(); q.arc(w / 2, h * .42, 16, 0, 7); q.fill(); q.strokeStyle = '#f0d060'; q.lineWidth = 4; q.beginPath(); q.arc(w / 2, h * .42, 22, 0, 7); q.stroke(); q.fillStyle = '#8a2a20'; q.fillRect(w / 2 - 22, h * .62, 44, 30); }), roughness: .5 }); g.translate(AX, 6.1, 60.45); CITYB.put(m, g); }
  for (const [z0, z1, h] of [[65.6, 66.7, .2], [66.7, 67.8, .1]]) box(stone, 15, h, z1 - z0, AX, 0, (z0 + z1) / 2);
  SURF.push({ r: [79.4, 92.6, 60.2, 65.7], h: () => Y }, { r: [78.5, 93.5, 65.6, 66.75], h: () => .2 }, { r: [78.5, 93.5, 66.7, 67.85], h: () => .1 });
  ROOFED.push([78.5, 93.5, 60, 68]); CITY.paved.push([78, 94, 60, 68]);
  /* the square: granite flags down the middle, cobbles either side, limes along the edges, lamps along the walk */
  flat(granite, 82, 90, 67.8, 97, .13, 2); flat(cob, 70, 82, 61, 97, .12); flat(cob, 90, 102.4, 61, 97, .12); flat(cob, 78, 82, 61, 67.8, .12); flat(cob, 90, 94, 61, 67.8, .12);
  for (let z = 71; z <= 93; z += 5.5){ lamp(81.4, z); lamp(90.6, z); } for (let z = 64; z <= 94; z += 6){ lime(71.6, z); lime(101, z); }
  /* to the side: a stone cross for the fallen of 1812, and a well under a little canopy */
  { const x = 76, z = 80; box(stone, 2.4, .6, 2.4, x, 0, z); box(stone, 1.4, 1.2, 1.4, x, .6, z); box(ST('#e8e0d0'), .4, 3.8, .4, x, 1.8, z); box(ST('#e8e0d0'), 2, .34, .4, x, 4.3, z); box(ST('#e8e0d0'), 1, .26, .4, x, 4.95, z); const sl = box(ST('#e8e0d0'), 1.2, .24, .4, x, 2.6, z, -.35); addCol(x - 1.2, x + 1.2, z - 1.2, z + 1.2, -100, .6); }
  { const x = 96.5, z = 80; cy(stone, 1, 1.05, .9, x, 0, z, 16); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cy(white, .08, .08, 3, x + dx * .9, 0, z + dz * .9, 6); { const g = new THREE.ConeGeometry(1.8, 1.4, 4); g.rotateY(PI / 4); g.translate(x, 3.7, z); CITYB.put(ROOFS.green, g); } { const g = new THREE.SphereGeometry(.28, 10, 8); g.translate(x, 4.6, z); CITYB.put(gold, g); } addCol(x - 1.1, x + 1.1, z - 1.1, z + 1.1, -100, 1); }
  /* the Holy Gate: a gate-belfry of two tiers, an octagon and a gilded spire, over an arch high enough for a procession with banners */
  { const z0 = 97, z1 = 103, zc = 100, gh = 10; box(ST('#f2ead8'), 4.6, gh, 6, 81.3, 0, zc); box(ST('#f2ead8'), 4.6, gh, 6, 90.7, 0, zc); addCol(79, 83.6, z0, z1, -100, 40); addCol(88.4, 93, z0, z1, -100, 40);
    { const sh = new THREE.Shape(); sh.moveTo(-2.4, 0); sh.lineTo(2.4, 0); sh.lineTo(2.4, 5); sh.lineTo(-2.4, 5); sh.lineTo(-2.4, 0); const hole = new THREE.Path(); hole.moveTo(-2.4, -.01); hole.absarc(0, 0, 2.4, PI, 0, true); hole.lineTo(-2.4, -.01); sh.holes.push(hole);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: false, curveSegments: 16 }); g.translate(AX, 5, z0); geo(ST('#f2ead8'), g); }
    for (const s of [-1, 1]){ const zf = s < 0 ? z0 : z1; for (const x of [79.3, 83.3, 88.7, 92.7]) box(white, .6, gh - .6, .3, x, .6, zf + s * .1); const ar = new THREE.Mesh(new THREE.TorusGeometry(2.55, .22, 6, 18, PI)); ar.position.set(AX, 7.4, zf + s * .12); ar.updateMatrix(); CITYB.put(white, ar.geometry.clone().applyMatrix4(ar.matrix)); box(white, 14.6, .7, .5, AX, gh - .4, zf + s * .2);
      for (const x of [81.3, 90.7]){ pane(dark, x, zf, [0, s], 4.2, 1.4, 3.6, .04); pane(white, x, zf, [0, s], 6.3, 1.9, .25, .1); } }
    box(stone, 14.4, .6, 6.4, AX, 0, zc); box(white, 15, .5, 6.8, AX, gh, zc);
    /* the belfry: open arches with the bells in them */
    const bt = 10.5; box(ST('#f2ead8'), 8, 1, 4.6, AX, bt, zc); for (const [x, z] of [[82.6, 98.3], [89.4, 98.3], [82.6, 101.7], [89.4, 101.7]]) box(ST('#f2ead8'), 1.2, 6, 1.2, x, bt + 1, z); box(white, 8.6, .8, 5, AX, bt + 7, zc); box(white, 9, .3, 5.4, AX, bt + 7.8, zc);
    for (const [x, z, r] of [[AX, zc, .9], [83.9, zc, .55], [88.1, zc, .55]]){ const g = new THREE.SphereGeometry(r, 12, 8, 0, PI * 2, 0, PI * .6); g.translate(x, bt + 5.6, z); CITYB.put(gold, g); box(M.darkwood, .12, 1, .12, x, bt + 5.8, z); }
    for (const s of [-1, 1]) for (const x of [84.2, 87.8]) pedim(white, .6, .8, 2.2, x, bt + 7, zc + s * 2.5, true);
    /* the octagon, the dome and the spire */
    const ot = bt + 8.1; cy(ST('#f2ead8'), 2.2, 2.4, 3.6, AX, ot, zc, 8); for (let i = 0; i < 8; i++){ const a = i / 8 * PI * 2 + PI / 8; pane(dark, AX + Math.sin(a) * 2.2, zc + Math.cos(a) * 2.2, [Math.sin(a), Math.cos(a)], ot + 1.9, .7, 1.6, .03); }
    cy(white, 2.5, 2.5, .3, AX, ot + 3.6, zc, 8); { const g = new THREE.SphereGeometry(2.3, 16, 8, 0, PI * 2, 0, PI / 2); g.scale(1, .7, 1); g.translate(AX, ot + 3.9, zc); CITYB.put(gold, g); }
    cy(gold, .32, .5, 1.6, AX, ot + 5.4, zc, 10); { const g = new THREE.ConeGeometry(.42, 9, 8); g.translate(AX, ot + 7 + 4.5, zc); CITYB.put(gold, g); } { const g = new THREE.SphereGeometry(.42, 10, 8); g.translate(AX, ot + 16.2, zc); CITYB.put(gold, g); }
    box(gold, .1, 2.2, .1, AX, ot + 16.5, zc); box(gold, 1.1, .1, .1, AX, ot + 18, zc); box(gold, .6, .08, .08, AX, ot + 18.4, zc); box(gold, .7, .08, .08, AX, ot + 17.2, zc, .4);
    sign('СВЯТЫЯ ВРАТА', '#3a1e14', AX, 9.1, z1 + .3, NR.S, 4.2);
    ROOFED.push([79, 93, 96.6, 103.4]); CITY.blds.push({ x0: 79, x1: 93, z0: 97, z1: 103, H: 34, name: 'The Holy Gate' });
    flat(granite, 83.6, 88.4, 97, 103, .13, 2); flat(granite, 82, 90, 103, 112, .13, 2); }
  /* the wings: the Consistory to the west, the cathedral school to the east, three floors each, their porticoes on the high street */
  cls({ x0: 69.4, x1: 79, z0: 98.6, z1: 111, f: 'S', fl: 3, wall: ST('#e8d6a8'), roof: ROOFS.green, rust: true, pil: true, ped: true, sign: ['ДУХОВНОЕ ПРАВЛЕНІЕ', '#2a2a3a', 3.8], name: 'The Consistory', party: ['E'] });
  cls({ x0: 93, x1: 102.6, z0: 98.6, z1: 111, f: 'S', fl: 3, wall: ST('#e8d6a8'), roof: ROOFS.green, rust: true, pil: true, ped: true, sign: ['УЧИЛИЩЕ', '#2a2a3a', 3.2], name: 'The Cathedral School', party: ['W'] });
  hot(AX, 66.4, 'The South Porch', 'The great doors of the Cathedral of the Intercession, under a portico of six columns given by the merchants of Severskoye in the year the town got its charter. The Mother of God of the Sign looks down from over the door. The beggars of the town sit on the steps in two rows, the blind nearest the door, because the blind are given most.', { r: 3 });
  hot(AX, 104, 'The Holy Gate', 'A gate-belfry of the year 1801: an arch high enough for the Easter procession with its banners, a tier of bells above it, an octagon, a gilded dome and a spire that is the first thing a traveller on the Kaluga road sees of Severskoye, and the last.', { r: 3.4 });
  ZONES.square = ['Cathedral Square', 'The square below the Cathedral of the Intercession, from the south porch down between two rows of limes to the Holy Gate on the high street. Paved in granite down the middle, as the merchants paid for; cobbled at the sides, as the town did.'];
  ZONE_FNS.unshift((x, z, y) => y > -1 && x > 69 && x < 103 && z > 60.5 && z < 103.4 ? 'square' : null);
  PLACES.push({ n: 'Cathedral Square', x: AX, z: 82, k: 'e', go: null, to: [AX, 114, 0, .05], t: () => 'From the Holy Gate on the high street up to the south porch of the cathedral.' }); }
/* the poor of the square: the blind, the lame, a holy fool, a widow, and an old soldier's daughter with a tin cup */
{ const P = [['cq_bl1', 'Blind Yermolai, who sings the Lazarus verses', 83.2, 66.2, 0, 'sit', { coat: '#4a4238', legs: 'onuchi', hat: null, beard: 'long', hair: '#a8a090', grey: true }, ['Rich man, rich man, Lazarus lay at thy gate…', 'I was a carter, barin, until the smallpox. Now God carries me, and the carting is slower.']],
  ['cq_bl2', 'a blind woman with a boy to lead her', 89, 66.2, 0, 'sit', { coat: '#3a3a3a', long: '#3a3a3a', legs: 'dark', hair: '#8a8278', bun: true, shawl: '#5a4a3a', grey: true }, ['Christ’s sake, barin. For my eyes, and for his supper.', 'The boy is my grandson. His father is with the militia. His mother is in the ground.']],
  ['cq_fool', 'Fedyushka, a holy fool in chains', 78.5, 70, PI / 2, 'stand', { coat: '#6a6458', legs: 'onuchi', hat: null, beard: 'long', hair: '#6a5a4a' }, ['The Count has a golden spire and a wooden heart! Ha! No, a golden heart and a wooden spire. I forget which.', 'Snow in April, blood in June. Snow in April, blood in June.', 'Give me nothing, barin. Give it to the woman with the boy.']],
  ['cq_wid', 'Matryona, a soldier’s widow from Kamenka', 92.5, 69, -PI / 2, 'beg', { coat: '#5a3a34', long: '#5a3a34', legs: 'dark', hair: '#5a4a3a', bun: true, shawl: '#2a2a2a' }, ['He fell at Borodino, in the Kaluga militia. They sent his cross, and no money.', 'Five children in a room in Kamenka, barin, and the landlord wants the rent on Monday.']]];
  P.forEach(([id, name, x, z, rot, pose, look, lines]) => CAST.push({ id, kind: 'beg', name, x, z, rot, look, o: { pose, fem: !!look.long, up: .05, lines, ops: (b, c) => [['Speak', () => speakTo(b, lines)], ['Give a coin', () => giveCoin(b, .1, () => { allMood(.05); say(b.g, pick(['Christ save you, barin!', 'God keep you, and the battalion!', 'May the Mother of God remember you!']), 3); })],
    ...(id === 'cq_wid' ? [['Pay her rent for the year (12 r.)', () => { if (G.treasury < 12) return toast('Not enough in the treasury.'); handDo('coin', () => { G.treasury -= 12; allMood(.6); say(b.g, 'A year! Barin… a year!', 4); logE('You pay a year’s rent for Matryona, a soldier’s widow with five children in Kamenka. The square sees it, and the town hears of it.'); sendOff(b, 30); save(); }); }]] : [])] } })); }


/* ---- the high street: stone rows wall to wall, three floors on the best plots; the Nobles' Quarter west of the Hay Market ---- */
/* the trees that stood here went with the base's own (patches.py, CITYGONE); their trunks' colliders go now */
for (let i = colliders.length - 1; i >= 0; i--){ const c = colliders[i], x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2; if (c.y1 === 100 && c.y0 === -100 && c.x1 - c.x0 < 1.2 && c.z1 - c.z0 < 1.2 && ((x > -215 && x < -112 && z > 70 && z < 128) || (x > 56 && x < 112 && z > 58 && z < 128) || (x > -215 && x < 185 && z > 94 && z < 128)) && !treeDots.some(t => Math.abs(t[0] - x) < .05 && Math.abs(t[1] - z) < .05)) colliders.splice(i, 1); }
const cityFree = (x0, x1, z0, z1) => !colliders.some(k => k.y1 > -1 && k.x1 - k.x0 < 80 && k.z1 - k.z0 < 80 && x1 > k.x0 + .05 && x0 < k.x1 - .05 && z1 > k.z0 + .05 && z0 < k.z1 - .05);
{ const { box, cy, flat, cls, row, lamp, lime, sign, NR, ST, white, stone, cob, iron, ROOFS } = CITYB;
  const SHOP = [['ЧАЙ И САХАРЪ', '#3a2a1a'], ['СУКНО', '#2a2a4a'], ['АПТЕКА', '#1a3a2a'], ['ЧАСОВЩИКЪ', '#1a1a2a'], ['КНИЖНАЯ ЛАВКА', '#3a1a1a'], ['ВИНА', '#4a1a2a'], ['ШЛЯПНИКЪ', '#3a1a3a'], ['ЗОЛОТЫХЪ ДѢЛЪ МАСТЕРЪ', '#3a3010'], ['КОЛОНІАЛЬНЫЯ ТОВАРЫ', '#2a3a3a'], ['КОНДИТЕРЪ', '#4a2a3a'], ['ПЕРЧАТКИ', '#2a2a2a'], ['МѢХА', '#3a2a10'], ['ТАБАКЪ', '#3a2010'], ['БАНКИРСКАЯ КОНТОРА', '#1a2a3a']];
  let si = 0; const each = k => ({ sign: k % 2 === 0 ? SHOP[si++ % SHOP.length] : null, arc: k % 3 === 1 });
  const rows = (a, b, z0, z1, f, o = {}) => { /* build plot by plot, leaving a gap wherever something already stands */ let p = a; while (b - p > 6){ let q = p; while (q < b && cityFree(q, Math.min(b, q + 1), z0, z1)) q += 1; q = Math.min(q, b); if (q - p > 6) row(p, q, z0, z1, f, { each, ...o }); p = q + 1; while (p < b && !cityFree(p, p + 1, z0, z1)) p += 1; } };
  flat(cob, -206, -112, 112, 125.5); flat(cob, 112, 180, 112, 125.5);
  rows(-112, -61, 99, 111, 'S', { fl: () => rnd() < .55 ? 3 : 2 }); rows(-84, -56, 126, 138, 'N', { fl: 3 }); rows(78.6, 97, 126, 138, 'N'); rows(103, 132.5, 126, 138, 'N'); rows(147.6, 178, 126, 138, 'N'); rows(148, 178, 99, 111, 'S');
  for (let x = -200; x <= 176; x += 16){ if (x > -110 && x < 110) continue; lamp(x, 116); lamp(x + 8, 124); }
  /* the Nobles' Quarter: town houses of the gentry, each behind a forecourt and its railings, with two wings, as the houses on the Kaluga river front */
  const mansion = (cx, side, o) => { const s = side, zs = s < 0 ? 111.5 : 125.8, zf = zs + s * 14, zb = zf + s * 15, wall = ST(o.wall);
    const m = cls({ x0: cx - 13, x1: cx + 13, z0: Math.min(zf, zb), z1: Math.max(zf, zb), f: s < 0 ? 'S' : 'N', fl: 2, gh: 4.4, uh: 4, mez: true, wall, roof: o.roof, rust: true, port: 6, portHi: true, sign: null, name: o.name, bay: 3.6 });
    for (const q of [-1, 1]) cls({ x0: cx + q * 10.5 - 4, x1: cx + q * 10.5 + 4, z0: Math.min(zs + s * 1.5, zf - s * .5), z1: Math.max(zs + s * 1.5, zf - s * .5), f: q < 0 ? 'E' : 'W', fl: 2, gh: 3.6, uh: 3.2, wall, roof: o.roof, name: o.name + ', a wing' });
    /* the forecourt: gravel, a round bed, railings on the street with gate piers */
    flat(mat('#d9cfb6', { roughness: 1 }), cx - 6.5, cx + 6.5, Math.min(zs, zf), Math.max(zs, zf), .1, 3);
    for (const q of [-1, 1]){ const x = cx + q * 3; box(stone, 1, 3, 1, x, 0, zs); box(white, 1.2, .3, 1.2, x, 3, zs); cy(white, .4, .2, .5, x, 3.3, zs, 10); addCol(x - .5, x + .5, zs - .5, zs + .5, -100, 3); }
    for (const [a, b] of [[cx - 14.5, cx - 3.5], [cx + 3.5, cx + 14.5]]){ box(stone, b - a, .5, .5, (a + b) / 2, 0, zs); for (let x = a + .1; x < b; x += .22) box(iron, .035, 1.7, .035, x, .5, zs); box(iron, b - a, .06, .06, (a + b) / 2, 2.1, zs); addCol(a, b, zs - .3, zs + .3, -100, 2.2); }
    hot(cx, zs + s * 2, o.name, o.text, { r: 3 }); };
  mansion(-130, -1, { wall: '#e8dcc0', roof: ROOFS.green, name: 'The Tolstoys’ House', text: 'The town house of the Tolstoys of Kaluga, shut up since the autumn: the family went to Petersburg when the French came to Moscow and has not come back. A steward lives in one wing, and plays the harpsichord badly in the other.' });
  mansion(-162, -1, { wall: '#f0e6c8', roof: ROOFS.grey, name: 'The Marshal’s House', text: 'The house of Ivan Petrovich Kologrivov, marshal of the nobility of the uyezd: balls in winter, cards all year, and a list on his desk of every gentleman of the uyezd who has not sent a man to the militia.' });
  mansion(-194, -1, { wall: '#d8c0b0', roof: ROOFS.red, name: 'The Widow Bakhmeteva’s House', text: 'The widow of a brigadier, who lends money to half the nobility of the province at six per cent, and to the other half at ten.' });
  mansion(-150, 1, { wall: '#c8d4dc', roof: ROOFS.green, name: 'The Governor’s Lodging', text: 'Kept by the town for the Governor when he comes on his rounds, which is once a year, in June, for a dinner of eleven courses. The rest of the year the rooms are let to officers of the Kaluga garrison, at the Governor’s price.' });
  mansion(-184, 1, { wall: '#e8d0a8', roof: ROOFS.grey, name: 'The Merchant Kalugin’s House', text: 'Built by a merchant of the first guild who made his fortune in hemp and his name in the Moscow fire, when he lent his barges to carry the Archive away. He bought the house from a prince, and the coat of arms over the door with it.' });
  ZONES.nobles = ['The Nobles’ Quarter', 'The west end of the high street, where the gentry of the uyezd keep their town houses behind railings: forecourts, porticoes, wings for the servants, and gardens behind for the dogs.'];
  ZONE_FNS.unshift((x, z, y) => y > -1 && x > -212 && x < -114 && z > 80 && z < 158 ? 'nobles' : null);
  PLACES.push({ n: 'The Nobles’ Quarter', x: -160, z: 118, k: 'e', go: null, to: [-112, 118, -PI / 2, 0], t: () => 'Town houses of the gentry on the west end of the high street.' }); }
CITYB.finish();
/* nothing grows on a street, a square or a walk */
{ const _b = bare; bare = function(x, z, r){ for (const q of CITY.paved) if (x > q[0] - .4 && x < q[1] + .4 && z > q[2] - .4 && z < q[3] + .4) return true; return _b(x, z, r); }; }
