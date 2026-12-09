/* ------------------------------------------------------------------ the town: what the estate has grown into below its gate
   The high road (z 117 to 123) is the high street, paved from x -112 to 112. North of it, between the estate wall and the road, is the Gate Square,
   with the Town Hall and its fire tower on the west side and the Merchants' Club on the east. South of it stands the Gostiny Dvor (market.js),
   with paved streets round it and two-storey houses facing them. Crooked Lane (SVT.lane) runs from the high street down to the New Quarter's
   main street between the Dvor's east houses and the Quarter: a dram-shop, a pawnbroker, a bath-house, lodgings, and the two brothels (TAV.green, TAV.lantern).
   Everything static is merged by material; every house has a collider and a ROOFED plot so relief.js levels the ground under it. */
const SVT = { houses: [], paved: [], lane: { x0: 62, x1: 66, z0: 123.5, z1: 182 } };
{ const L = new Map(), put = (m, g) => { if (!L.has(m)) L.set(m, []); L.get(m).push(g); };
  const box = (m, w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); worldUV(g, x, y + h / 2, z, 2); g.translate(x, y + h / 2, z); put(m, g); };
  const cy = (m, rt, rb, h, x, y, z, seg = 12) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y + h / 2, z); put(m, g); };
  const flat = (m, x0, x1, z0, z1, y, tile = 3) => { SVT.paved.push([x0, x1, z0, z1]); for (let z = z0; z < z1 - .01; z += 2) for (let x = x0; x < x1 - .01; x += 2){ const w = Math.min(2, x1 - x), d = Math.min(2, z1 - z), g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); g.translate(x + w / 2, y, z + d / 2); worldUV(g, 0, 0, 0, tile); put(m, g); } };
  const cob = mat('#ffffff', { map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5e574c'; g.fillRect(0, 0, w, h); for (let r = 0; r < 17; r++) for (let c = 0; c < 17; c++){ g.fillStyle = pick(['#9a9284', '#8a8274', '#a49c8c', '#7e776a', '#948a78', '#a8a090']); g.beginPath(); g.ellipse(c * 16 + (r % 2) * 8 + rnd() * 2, r * 16 + rnd() * 2, 6.6, 5.6, rnd(), 0, PI * 2); g.fill(); } }), roughness: .95 });
  const mud = mat('#4e3f2e', { roughness: 1 }), puddle = mat('#39414a', { roughness: .05, metalness: .35 }), white = M.trim, stone = mat('#a8a294', { roughness: .95 }), glass = mat('#2a3440', { roughness: .15, metalness: .3, emissive: 0x3a2a10 }), doorM = M.doorWood || M.darkwood, brickM = mat('#8a4a34', { roughness: 1 });
  const lampM = mat('#ffe0a0', { emissive: '#d09040', emissiveIntensity: .7 }), iron = mat('#1e1e20', { roughness: .6, metalness: .5 }), planks = mat('#ffffff', { map: T.plankMid, roughness: .9, color: '#b09070' });
  const ST = c => mat(c, { roughness: .9, map: T.stucco }), WALLS = ['#e2c27a', '#ecd9a0', '#dcb0a0', '#b8c8d8', '#c4d0a8', '#ece6d6', '#e8c8a0', '#d0c0d8'].map(ST), ROOFS = [mat('#4e6e52', { roughness: .6, metalness: .2 }), mat('#8a3a2a', { roughness: .7, metalness: .1 }), mat('#5e6266', { roughness: .6, metalness: .3 })];
  const logs = M.logs, darkRoof = mat('#5a4a3a', { roughness: .95 }), shut = [mat('#2a5a3a', { roughness: .8 }), mat('#3a4a7a', { roughness: .8 }), mat('#7a2a2a', { roughness: .8 })];
  /* signs share one canvas: each is a row of it */
  const SIGNS = [], signM = mat('#ffffff', { roughness: .8 }), sign = (word, bg, x, y, z, n, w = 3) => { const r = SIGNS.length; SIGNS.push([word, bg]); const g = new THREE.PlaneGeometry(w, .62), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (r + 1 - uv.getY(i)) / 24); g.rotateY(Math.atan2(n[0], n[1])); g.translate(x + n[0] * .09, y, z + n[1] * .09); put(signM, g); };
  const NR = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
  const pane = (m, x, z, n, y, w, h, e) => { const g = new THREE.PlaneGeometry(w, h); g.rotateY(Math.atan2(n[0], n[1])); g.translate(x + n[0] * e, y, z + n[1] * e); put(m, g); };
  const fwin = (x, z, n, y, w, h, sh) => { pane(white, x, z, n, y, w + .28, h + .28, .04); pane(glass, x, z, n, y, w, h, .07); if (sh){ const sx = n[1] ? 1 : 0, sz = n[0] ? 1 : 0; for (const q of [-1, 1]) pane(sh, x + sx * q * (w / 2 + .32), z + sz * q * (w / 2 + .32), n, y, .5, h + .1, .06); } };
  /* a town house: o = {x0, x1, z0, z1, f (the side the door is on), fl (floors), wall, base, roof, sign: [word, colour], sh (shutters), gh, uh} */
  const tb = o => { const { x0, x1, z0, z1, f = 'S', fl = 2, gh = 3.6, uh = 3.2 } = o, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = gh + uh * (fl - 1);
    box(o.base || o.wall, w, gh, d, cx, 0, cz); if (fl > 1) box(o.wall, w, H - gh, d, cx, gh, cz);
    box(o.trim || white, w + .3, .3, d + .3, cx, H - .05, cz); if (fl > 1) box(o.trim || white, w + .12, .16, d + .12, cx, gh - .08, cz); box(stone, w + .14, .5, d + .14, cx, 0, cz);
    const along = w >= d, rw = (along ? d : w) + 1, rl = (along ? w : d) + .7, rf = prism(rw, Math.min(3.4, rw * .34), rl, o.roof); if (!along) rf.rotation.y = PI / 2; rf.position.set(cx, H + .25, cz); rf.updateMatrix(); put(o.roof, rf.geometry.clone().applyMatrix4(rf.matrix));
    box(brickM, .7, 2, .7, cx + (along ? w * .24 : 0), H + .5, cz + (along ? 0 : d * .24)); if (o.smoke) smokeSources.push([cx + (along ? w * .24 : 0), H + 2.6, cz + (along ? 0 : d * .24)]);
    for (const s of ['N', 'S', 'W', 'E']){ const n = NR[s], ns = s === 'N' || s === 'S', len = ns ? w : d; if (len < 6 && s !== f) continue; const c = Math.max(1, Math.floor(len / 3.1)), fx = s === 'W' ? x0 : s === 'E' ? x1 : cx, fz = s === 'N' ? z0 : s === 'S' ? z1 : cz;
      for (let k = 0; k < c; k++){ const off = (k + .5 - c / 2) * (len / c), x = ns ? cx + off : fx, z = ns ? fz : cz + off;
        for (let q = 0; q < fl; q++){ if (!q && s === f && Math.abs(off) < 1.3) continue; fwin(x, z, n, q ? gh + (q - 1) * uh + uh * .5 : gh * .48, o.small ? .8 : .95, q ? (o.small ? 1.2 : 1.6) : (o.small ? 1.1 : 1.5), o.sh); } } }
    const n = NR[f], fx = f === 'W' ? x0 : f === 'E' ? x1 : cx, fz = f === 'N' ? z0 : f === 'S' ? z1 : cz, along2 = !!n[1];
    pane(doorM, fx, fz, n, 1.25, 1.4, 2.5, .06); box(white, along2 ? 2.1 : .7, .14, along2 ? .7 : 2.1, fx + n[0] * .35, 2.65, fz + n[1] * .35); box(stone, along2 ? 2 : .8, .22, along2 ? .8 : 2, fx + n[0] * .4, 0, fz + n[1] * .4);
    if (o.sign) sign(o.sign[0], o.sign[1], fx, gh - .52, fz, n, o.sign[2] || 3.2);
    addCol(x0, x1, z0, z1, -100, H); ROOFED.push([x0 - .6, x1 + .6, z0 - .6, z1 + .6]); SVT.houses.push({ x0, x1, z0, z1, f, door: [fx + n[0] * 1.2, fz + n[1] * 1.2] }); return { H, fx, fz, n }; };
  let wi = 0; const W2 = () => WALLS[(wi = (wi * 5 + 3) % WALLS.length)], R2 = k => ROOFS[k % ROOFS.length];

  /* paving: the high street, the Gate Square, the streets round the Dvor; mud and a boardwalk in Crooked Lane */
  flat(cob, -112, 112, 112, 125.5, .12); flat(cob, -60, 56, 96, 112, .1); flat(cob, -39, 37, 125.5, 180.5, .1);
  flat(mud, 61.5, 66.5, 125.5, 182.5, .1, 4); box(planks, 1.1, .12, 57, 62.15, .08, 153); for (const [x, z, r] of [[64.6, 135, 1.3], [65, 146.5, .9], [64.2, 162, 1.6], [64.8, 174, 1.1]]){ const g = new THREE.CircleGeometry(r, 14); g.scale(1, 1.5, 1); g.rotateX(-PI / 2); g.translate(x, .13, z); put(puddle, g); }

  /* the Gate Square: the Town Hall with its fire tower, and the Merchants' Club, facing each other across the avenue */
  { const th = tb({ x0: -54, x1: -28, z0: 99, z1: 112, f: 'E', wall: ST('#e8cc80'), roof: ROOFS[0], sign: ['РАТУША', '#2a3a2a', 2.6] }), H = th.H;
    for (const dz of [-4.5, -1.5, 1.5, 4.5]){ cy(white, .3, .36, H - .4, -25.8, .4, 105.5 + dz, 14); addCol(-26.2, -25.4, 105.1 + dz, 105.9 + dz, -100, H); } box(stone, 3.6, .4, 12.4, -26.4, 0, 105.5); box(white, 3, .7, 11.4, -26.6, H - .2, 105.5);
    { const p = prism(11.4, 2, 3, white); p.position.set(-26.6, H + .5, 105.5); p.updateMatrix(); put(white, p.geometry.clone().applyMatrix4(p.matrix)); }
    const x = -41, z = 105.5, b = H + 2.8; box(planks, 3.2, 6.4, 3.2, x, b - 1, z); box(M.darkwood, 4.6, .2, 4.6, x, b + 5.4, z); for (const [dx, dz, w, d] of [[0, 2.2, 4.6, .08], [0, -2.2, 4.6, .08], [2.2, 0, .08, 4.6], [-2.2, 0, .08, 4.6]]) box(M.darkwood, w, .9, d, x + dx, b + 5.6, z + dz);
    box(ST('#e8cc80'), 2.6, 2.4, 2.6, x, b + 5.6, z); for (const n of Object.values(NR)) fwin(x + n[0] * 1.3, z + n[1] * 1.3, n, b + 6.9, .8, 1);
    { const g = new THREE.CylinderGeometry(.08, 2.3, 2.6, 4); g.rotateY(PI / 4); g.translate(x, b + 9.3, z); put(ROOFS[0], g); } cy(M.darkwood, .05, .06, 4.2, x, b + 10.4, z, 6); box(M.darkwood, 2.2, .08, .08, x, b + 13.4, z); for (const q of [-1, 1]) { const g = new THREE.SphereGeometry(.3, 10, 8); g.translate(x + q * .9, b + 12.9, z); put(iron, g); }
    hot(-27, 105.5, 'The Town Hall', 'The ratusha of Severskoye, built when the village became a posad and the Count’s peasants who traded became townsmen who paid for it. The burgomaster, Merchant Trofimov of the third guild, sits upstairs with two ratmen and a clerk who can write. The fire watch walks the gallery of the tower day and night: one black ball on the mast for a fire in the town, two for a fire on the estate.', { r: 3 });
    PLACES.push({ n: 'The Town Hall', x: -41, z: 105.5, k: 'e', go: null, to: [-12, 108, -PI / 2, 0], t: () => 'The ratusha and its fire tower, on the Gate Square.' }); }
  { const cl = tb({ x0: 24, x1: 50, z0: 99, z1: 112, f: 'W', wall: ST('#b8c8d8'), roof: ROOFS[2], sign: ['КУПЕЧЕСКIЙ КЛУБЪ', '#3a2a1a', 3.6] });
    box(white, 1.6, .22, 7, 23.2, 3.7, 105.5); for (const dz of [-3.3, 3.3]) cy(white, .14, .16, 3.7, 22.7, 0, 105.5 + dz, 10); for (let k = -3; k <= 3; k++) box(iron, .04, .8, .04, 22.5, 3.9, 105.5 + k); box(iron, .05, .05, 7, 22.5, 4.7, 105.5); addCol(22.5, 23, 102, 102.4, -100, 3.7); addCol(22.5, 23, 108.6, 109, -100, 3.7);
    hot(23, 105.5, 'The Merchants’ Club', 'Where the merchants of Severskoye and Kaluga play whist for high stakes, read the Moscow papers a week late and decide the price of rye before the market does. Gentlemen are admitted as guests. The Count is always a guest, and always pays.', { r: 3 }); }

  /* the high street, north side, facing the road */
  const SHOPW = [['ЧАЙ И САХАРЪ', '#3a2a1a'], ['ПОРТНОЙ', '#2a2a4a'], ['ЦИРЮЛЬНЯ', '#4a1a1a'], ['САПОЖНИКЪ', '#2a3a2a'], ['ЧАСЫ', '#1a1a2a'], ['ШЛЯПЫ', '#3a1a3a'], ['МУКА И КРУПА', '#3a3020'], ['СКОБЯНАЯ ЛАВКА', '#2a2a2a'], ['ХЛѢБЪ', '#4a3010']];
  let si = 0; const shop = () => SHOPW[si++ % SHOPW.length];
  [[-108, -97], [-95, -84], [-82, -70], [62, 74], [76, 88], [90, 101]].forEach(([a, b], k) => tb({ x0: a, x1: b, z0: 100, z1: 111, f: 'S', wall: W2(), roof: R2(k), sign: k % 2 ? shop() : null, fl: k === 2 ? 3 : 2 }));
  /* the high street, south side, facing the road */
  [[-110, -98], [-75, -66], [80, 95]].forEach(([a, b], k) => tb({ x0: a, x1: b, z0: 126, z1: 137, f: 'N', wall: W2(), roof: R2(k + 1), sign: shop() }));
  /* the streets round the Dvor */
  tb({ x0: -54, x1: -40, z0: 126, z1: 136, f: 'E', wall: W2(), roof: R2(0), sign: shop() }); tb({ x0: -54, x1: -40, z0: 138, z1: 148, f: 'E', wall: W2(), roof: R2(1) });
  [[125, 135], [137, 147], [149, 159], [161, 171]].forEach(([a, b], k) => tb({ x0: 37, x1: 50, z0: a, z1: b, f: 'W', wall: W2(), roof: R2(k), sign: k % 2 ? null : shop() }));
  [[-34, -23], [-21, -10], [12, 23], [25, 36]].forEach(([a, b], k) => tb({ x0: a, x1: b, z0: 181, z1: 191, f: 'N', wall: W2(), roof: R2(k + 2), sign: k === 1 ? ['ТРАКТИРЪ', '#5a2a1a'] : null }));
  /* limes between the Kamenka fence and the west street */
  for (let z = 152; z < 178; z += 6.5){ cy(M.bark || M.darkwood, .18, .24, 2.6, -39.5, 0, z, 7); const g = new THREE.SphereGeometry(1.7, 9, 7); g.scale(1, 1.3, 1); g.translate(-39.5, 3.9, z); put(mat('#3e6a34', { roughness: 1 }), g); addCol(-39.8, -39.2, z - .3, z + .3, -100, 3); }

  /* Crooked Lane: timber houses, older than the town, leaning over the mud */
  const lane = [{ x0: 52, x1: 62, z0: 139, z1: 149, f: 'E', sign: ['ЗАКЛАДЫ', '#2a2010'] }, { x0: 52, x1: 62, z0: 151, z1: 161, f: 'E', sign: ['ПИТЕЙНЫЙ ДОМЪ', '#4a1010', 3.4], smoke: 1 }, { x0: 52, x1: 62, z0: 163, z1: 171, f: 'E', sign: ['НОЧЛЕГЪ', '#2a2a2a'] },
    { x0: 66, x1: 78, z0: 125, z1: 140, f: 'W', sign: ['БАНИ', '#1a2a3a'], fl: 1, smoke: 1 }, { x0: 66, x1: 77, z0: 160, z1: 171, f: 'W', sign: ['ПОРТОМОЙНЯ', '#2a3a3a'] }];
  lane.forEach((o, k) => tb({ ...o, wall: logs, base: k % 2 ? logs : ST('#cfc2a8'), roof: darkRoof, trim: M.darkwood, small: true, sh: shut[k % 3], uh: 2.9, gh: 3.3 }));
  sign('КРИВОЙ ПЕРЕУЛОКЪ', '#1e1e1e', 62, 4.2, 124.6, NR.N, 2.8);
  /* across the lane: washing lines, and what hangs from them */
  const cloth = ['#e8e2d4', '#c84a3a', '#d8d0b8', '#4a6a8a', '#e8e0c8', '#a87a4a'].map(c => mat(c, { roughness: 1, side: THREE.DoubleSide }));
  for (const z of [141.5, 155.5, 167]){ box(M.darkwood, 4.2, .03, .03, 64, 4.6, z); for (let k = 0; k < 4; k++){ if (rnd() < .2) continue; const g = new THREE.PlaneGeometry(R(.5, .8), R(.6, 1)), h = g.parameters.height; g.translate(62.6 + k * .95, 4.58 - h / 2, z); put(cloth[(k + Math.round(z)) % cloth.length], g); } }
  for (const [x, z] of [[62.6, 137.6], [62.4, 150], [65.5, 159.6], [62.6, 172]]){ cy(M.walnut, .36, .3, .85, x, 0, z, 10); addCol(x - .38, x + .38, z - .38, z + .38, -100, .85); }
  for (const [x, z, s] of [[65.6, 141.8, .7], [65.4, 142.6, .5], [62.5, 162.4, .8]]){ box(M.darkwood, s, s, s, x, 0, z); addCol(x - s / 2, x + s / 2, z - s / 2, z + s / 2, -100, s); }
  /* a lamp on a bracket over each door in the lane, and oil lamps on posts in the streets */
  const lamp = (x, z) => { box(iron, .13, 3.5, .13, x, 0, z); box(iron, .46, .07, .46, x, 3.5, z); box(lampM, .34, .46, .34, x, 3.57, z); { const g = new THREE.ConeGeometry(.32, .3, 4); g.rotateY(PI / 4); g.translate(x, 4.18, z); put(iron, g); } addCol(x - .12, x + .12, z - .12, z + .12, -100, 3.5); };
  const lampOk = x => Math.abs(x) > 6 && Math.abs(x - 64) > 4; for (let x = -104; x <= 104; x += 16){ if (lampOk(x)) lamp(x, 116); if (lampOk(x + 8)) lamp(x + 8, 124); }
  for (let z = 134; z <= 174; z += 13){ lamp(-37.5, z); lamp(36.2, z); } for (let x = -24; x <= 24; x += 16) lamp(x, 179.6); for (const [x, z] of [[-20, 100], [16, 100]]) lamp(x, z);
  for (const [x, z, n] of [[62, 144, 'E'], [62, 156, 'E'], [62, 167, 'E'], [66, 132.5, 'W'], [66, 165.5, 'W']]){ const v = NR[n]; box(iron, Math.abs(v[0]) * .7 + .05, .05, Math.abs(v[1]) * .7 + .05, x + v[0] * .35, 3.1, z + v[1] * .35); box(lampM, .26, .36, .26, x + v[0] * .7, 2.75, z + v[1] * .7); }

  /* the signs' canvas, now that all of them are known */
  signM.map = canvasTex(512, 1536, (q, Wd) => { SIGNS.forEach(([word, bg], r) => { const y = r * 64; q.fillStyle = bg; q.fillRect(0, y, Wd, 64); q.strokeStyle = '#c8a24a'; q.lineWidth = 5; q.strokeRect(5, y + 5, Wd - 10, 54); q.fillStyle = '#ecd8a0'; q.font = `700 ${word.length > 11 ? 30 : 38}px Georgia, serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(word, Wd / 2, y + 34); }); }); signM.needsUpdate = true;
  for (const [m, list] of L){ const o = new THREE.Mesh(mergeGeos(list), m); o.castShadow = m !== cob && m !== mud && m !== puddle && m !== signM && m !== lampM; o.receiveShadow = true; scene.add(o); }

  ZONES.town = ['The Town of Severskoye', 'A posad of some two thousand souls below the Count’s gate: merchants, carters, artisans, clerks, a garrison of invalids, and more taverns than churches.'];
  ZONES.lane = ['Crooked Lane', 'A lane of old timber houses between the high street and the New Quarter, too narrow for a cart. The town comes here at night, and does not say so in the morning.'];
  ZONE_FNS.unshift((x, z, y) => y > -1 && x > SVT.lane.x0 - .5 && x < SVT.lane.x1 + .5 && z > SVT.lane.z0 && z < SVT.lane.z1 ? 'lane' : null);
  ZONE_FNS.push((x, z, y) => y > -1 && x > -114 && x < 114 && z > 95.8 && z < 192 ? 'town' : null);
  PLACES.push({ n: 'Crooked Lane', x: 64, z: 150, k: 'e', go: null, to: [64, 121, PI, 0], t: () => 'The old lane off the high street: the dram-shop, the pawnbroker, the bath-house and the two houses with lamps over the door.' }); }

/* the people of Crooked Lane */
CAST.push({ id: 'cl_dram', kind: 'trade', name: 'Savely Kuzmich, who keeps the dram-shop', x: 62.9, z: 154.5, rot: PI / 2, look: { coat: '#5a3a2a', legs: 'onuchi', hat: 'cap', beard: 'long', hair: '#5a4030' },
  o: { lines: ['The state sells the vodka and I pour it. The state keeps the money and I keep the drunks.', 'Your Excellency drinks at the door? An honour. Mind the step, everybody else falls up it.', 'Payday at the Dvor is Saturday. Sunday the lane is very quiet, and very sorry.'],
    ops: (b, c) => [['Speak', () => speakTo(b, c.o.lines)], ['A glass of vodka at the door (10 kop.)', () => { b.rot = toMe(b); handDo('coin', () => { G.treasury -= .1; vDrink('vod'); save(); }); }], ['Stand the house a round (3 r.)', () => { b.rot = toMe(b); handDo('coin', () => { G.treasury -= 3; allMood(.6); toast('A cheer goes up inside, and somebody begins a song about the Count that is nearly respectful.'); save(); }); }]] } });
CAST.push({ id: 'cl_pawn', kind: 'trade', name: 'Afanasy Lukich, who lends on pledges', x: 62.9, z: 145.5, rot: PI / 2, look: { coat: '#2a2a2a', legs: 'dark', hat: 'top', hair: '#8a8070', grey: true },
  o: { lines: ['A sword, a samovar, a wedding ring, a Bible. I lend on all of them and read none of them.', 'Officers pledge their epaulettes before a campaign and redeem them after, if they come back.', 'Interest is a sin, your Excellency. I charge for my time.'],
    ops: (b, c) => [['Speak', () => speakTo(b, c.o.lines)], ['Look over the pledges', () => toast(pick(['A militiaman’s wife pledged her samovar on Monday: three roubles, to send him boots.', 'A lieutenant of the Tarutino garrison has pledged his father’s watch, and will not be back for it.', 'A silver chalice that has been in no church the Bishop would admit to.', 'The cross of St Anne, fourth class, pledged by a captain who says he will win it back at faro.']))],
      ['Redeem the soldier’s wife’s samovar and send it home (3 r.)', () => { b.rot = toMe(b); handDo('coin', () => { G.treasury -= 3; allMood(.5); logE('The Count redeems a militiaman’s wife’s samovar from the pawnbroker in Crooked Lane and sends it back to her. The village hears of it by supper.'); save(); }); }]] } });
CAST.push({ id: 'cl_vet', kind: 'trade', name: 'Kondraty, an old soldier of the Fanagoria regiment', x: 65.4, z: 127.5, rot: -PI / 2, look: { coat: '#3a4632', legs: 'onuchi', hat: null, beard: 'short', hair: '#8a8070', grey: true },
  o: { pose: 'sit', lines: ['I was at Izmail with Suvorov, barin. He ate what we ate. Not every general does.', 'Twenty-five years under the colours, and they gave me a paper and a coat. The coat was warmer.', 'God keep your Excellency. And the battalion. Mostly the battalion.'],
    ops: (b, c) => [['Speak', () => speakTo(b, c.o.lines)], ['Give him a rouble', () => { b.rot = toMe(b); handDo('coin', () => { G.treasury -= 1; toast('He tries to stand to attention, and nearly manages it.'); allMood(.15); save(); }); }], ['Take him on at the estate as a gate-keeper', () => { if (G.vetKept) return toast('He keeps the gate already, and keeps it like a fortress.'); G.vetKept = 1; G.treasury -= 2; toast('He weeps, and then pretends he has not. He will keep the Lower Gate as if Napoleon himself were coming up the road.'); allMood(.4); save(); }]] } });
hotspots.push({ x: 65.4, z: 132.5, r: 2.4, label: 'Steam', title: 'The Bath-House in Crooked Lane', text: 'Two rooms of steam, a cold tub, birch switches and an old woman who takes the money. Men on Saturdays, women on Fridays, and the rest of the week whoever pays.', choices: () => [
  { label: 'Take a steam and a birch switch (20 kop.)', fn: () => { G.treasury -= .2; G.body.hp = Math.min(100, G.body.hp + 15); try { const v = ensureVice(); v.drunk = Math.max(0, v.drunk - 3); v.hang = 0; } catch (e) {} if (G.wet) G.wet = 0; logE('An hour in the steam, beaten with birch until the skin sings, and a tub of cold water to finish. The head is clear and the body new.'); save(); } },
  { label: 'Leave', fn: () => {} }] });
/* nothing grows through the cobbles, nor in the mud of the Hay Market */
SVT.paved.push([KBK.x - 11, KBK.x + 30, KBK.z - 7, KBK.z + 11.2]);
{ const _b = bare; bare = function(x, z, r){ for (const q of SVT.paved) if (x > q[0] - .3 && x < q[1] + .3 && z > q[2] - .3 && z < q[3] + .3) return true; return _b(x, z, r); }; }
