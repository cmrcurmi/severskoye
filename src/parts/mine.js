/* ------------------------------------------------------------------ the mine: a pithead in the village, galleries running west beneath the house, and the deep workings */
const MINE = { veins: [], fires: [], carts: [], miners: [], lamps: [] }; const MN0 = scene.children.length;
G.mine = G.mine || { ore: 0, coal: 0, stone: 0, crews: 4, sold: 0, finds: [] };
{
  const rockT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a5048'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, ['#4a4038', '#6a6058', '#3a322c', '#786a5a', '#2a2420']); for (let k = 0; k < 40; k++){ g.strokeStyle = 'rgba(30,24,20,.5)'; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(rnd() * w, rnd() * h); g.lineTo(rnd() * w, rnd() * h); g.stroke(); } });
  const rockM = mat('#ffffff', { map: rockT, roughness: 1 }), floorM = mat('#ffffff', { map: rockT, roughness: 1, color: '#8a7a6a' }), timber = mat('#6a5038', { roughness: .9 });
  const GEO = { rock: [], floor: [], timber: [], rail: [] };
  const box = (list, w, h, d, x, y, z, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); worldUV(g, 0, 0, 0, 3); list.push(g); };
  const yAt = (s, a, b, ya, yb) => ya + (yb - ya) * (s - a) / (b - a);
  /* a sloping gallery along x or z: floor, ceiling, walls, timber sets, rails, colliders, and a walking surface */
  function gallery(ax, a, b, c0, c1, ya, yb, opts = {}){
    const L = b - a, W = c1 - c0, cm = (c0 + c1) / 2, H = 3.3, n = Math.ceil(L / 2.4), ang = Math.atan2(yb - ya, L);
    for (let k = 0; k < n; k++){ const s0 = a + k * L / n, s1 = a + (k + 1) * L / n, sm = (s0 + s1) / 2, y = yAt(sm, a, b, ya, yb), seg = L / n + .05;
      if (ax === 'x'){ box(GEO.floor, seg, .3, W, sm, y - .15, cm, 0, ang); box(GEO.rock, seg, .4, W + .8, sm, y + H + .2, cm, 0, ang); box(GEO.rock, seg, H + .6, .4, sm, y + H / 2, c0 - .2, 0, ang); box(GEO.rock, seg, H + .6, .4, sm, y + H / 2, c1 + .2, 0, ang);
        if (k % 1 === 0){ box(GEO.timber, .22, H, .22, sm, y + H / 2, c0 + .15); box(GEO.timber, .22, H, .22, sm, y + H / 2, c1 - .15); box(GEO.timber, .24, .24, W, sm, y + H - .12, cm); }
        if (opts.rails){ box(GEO.rail, seg, .06, .06, sm, y + .03, cm - .45, 0, ang); box(GEO.rail, seg, .06, .06, sm, y + .03, cm + .45, 0, ang); } }
      else { box(GEO.floor, W, .3, seg, cm, y - .15, sm, -ang); box(GEO.rock, W + .8, .4, seg, cm, y + H + .2, sm, -ang); box(GEO.rock, .4, H + .6, seg, c0 - .2, y + H / 2, sm, -ang); box(GEO.rock, .4, H + .6, seg, c1 + .2, y + H / 2, sm, -ang);
        box(GEO.timber, .22, H, .22, c0 + .15, y + H / 2, sm); box(GEO.timber, .22, H, .22, c1 - .15, y + H / 2, sm); box(GEO.timber, W, .24, .24, cm, y + H - .12, sm); } }
    const ylo = Math.min(ya, yb) - 1, yhi = Math.max(ya, yb) + H + .5;
    if (ax === 'x'){ addCol(a, b, c0 - .5, c0, ylo, yhi); addCol(a, b, c1, c1 + .5, ylo, yhi); SURF.push({ r: [Math.min(a, b), Math.max(a, b), c0, c1], h: x => yAt(clampN(x, a, b), a, b, ya, yb) }); }
    else { addCol(c0 - .5, c0, a, b, ylo, yhi); addCol(c1, c1 + .5, a, b, ylo, yhi); SURF.push({ r: [c0, c1, Math.min(a, b), Math.max(a, b)], h: (x, z) => yAt(clampN(z, a, b), a, b, ya, yb) }); }
    for (let s = a + 6; s < b - 2; s += 12){ const y = yAt(s, a, b, ya, yb) + 2.6; const p = ax === 'x' ? [s, y, c0 + .35] : [c0 + .35, y, s]; MINE.lamps.push(p); }
  }
  /* a chamber: floor, ceiling, walls with openings, pillars */
  function chamber(x0, x1, z0, z1, y, H, openings, pillars = []){
    box(GEO.floor, x1 - x0, .3, z1 - z0, (x0 + x1) / 2, y - .15, (z0 + z1) / 2); box(GEO.rock, x1 - x0 + 1, .5, z1 - z0 + 1, (x0 + x1) / 2, y + H + .25, (z0 + z1) / 2);
    const wallX = (z, a, b, ops) => { let c = a; for (const [o0, o1] of ops.sort((p, q) => p[0] - q[0])){ if (o0 > c){ box(GEO.rock, o0 - c, H + .5, .6, (c + o0) / 2, y + H / 2, z); addCol(c, o0, z - .3, z + .3, y - 1, y + H + .5); } c = o1; } if (b > c){ box(GEO.rock, b - c, H + .5, .6, (c + b) / 2, y + H / 2, z); addCol(c, b, z - .3, z + .3, y - 1, y + H + .5); } };
    const wallZ = (x, a, b, ops) => { let c = a; for (const [o0, o1] of ops.sort((p, q) => p[0] - q[0])){ if (o0 > c){ box(GEO.rock, .6, H + .5, o0 - c, x, y + H / 2, (c + o0) / 2); addCol(x - .3, x + .3, c, o0, y - 1, y + H + .5); } c = o1; } if (b > c){ box(GEO.rock, .6, H + .5, b - c, x, y + H / 2, (c + b) / 2); addCol(x - .3, x + .3, c, b, y - 1, y + H + .5); } };
    wallX(z0, x0, x1, openings.n || []); wallX(z1, x0, x1, openings.s || []); wallZ(x0, z0, z1, openings.w || []); wallZ(x1, z0, z1, openings.e || []);
    for (const [px2, pz2] of pillars){ box(GEO.rock, 1.6, H, 1.6, px2, y + H / 2, pz2); box(GEO.timber, 1.9, .3, 1.9, px2, y + H - .2, pz2); addCol(px2 - .8, px2 + .8, pz2 - .8, pz2 + .8, y - 1, y + H); }
    SURF.push({ r: [x0, x1, z0, z1], h: () => y });
    for (let x = x0 + 5; x < x1; x += 11) for (let z = z0 + 5; z < z1; z += 11) MINE.lamps.push([x, y + H - .8, z]);
  }
  /* the plan: adit, east gallery, the Great Chamber under the house, the coal level, the deep cavern */
  MINE.L1 = -14; MINE.L2 = -26; MINE.L3 = -40;
  gallery('x', 80, 97, -7.8, -4.2, -4.8, 0, { rails: true });
  gallery('x', 24, 80, -7.8, -4.2, MINE.L1, -4.8, { rails: true });
  chamber(-22, 24, -16, 10, MINE.L1, 3.6, { e: [[-7.8, -4.2]], w: [[-4.8, -1.2]] }, [[-10, -8], [2, -8], [12, -8], [-10, 3], [2, 3], [12, 3]]);
  gallery('x', -62, -22, -4.8, -1.2, MINE.L2, MINE.L1);
  chamber(-84, -62, -14, 8, MINE.L2, 3.4, { e: [[-4.8, -1.2]], w: [[-4.8, -1.2]], n: [[-76, -72]], s: [[-76, -72]] }, [[-73, -9], [-73, 3]]);
  gallery('z', -40, -14, -76, -72, MINE.L2, MINE.L2); box(GEO.rock, 4.6, 3.8, .6, -74, MINE.L2 + 1.7, -40.2); addCol(-76.5, -71.5, -40.6, -40, MINE.L2 - 1, MINE.L2 + 4);
  gallery('z', 8, 34, -76, -72, MINE.L2, MINE.L2); box(GEO.rock, 4.6, 3.8, .6, -74, MINE.L2 + 1.7, 34.2); addCol(-76.5, -71.5, 34, 34.6, MINE.L2 - 1, MINE.L2 + 4);
  gallery('x', -120, -84, -4.8, -1.2, MINE.L3, MINE.L2);
  chamber(-165, -120, -28, 22, MINE.L3, 10, { e: [[-4.8, -1.2]] }, [[-140, -14], [-130, 12]]);
  HOLES_G.push([79.5, 97, -7.8, -4.2]);
  /* the surface works: the adit house over the descent, a horse gin and shaft, the ore heaps, a bloomery, the miners' barrack */
  { const g = grp(88, -6, 0, 0); for (const s of [-1, 1]){ B(18, 3.4, .25, M.logs, 0, 0, s * 2.05, g, true); } const r = prism(5.6, 1.9, 18.6, M.snowCap); r.position.y = 3.4; g.add(r); B(.3, 3.4, 4.4, M.logs, -8.9, 0, 0, g); 
    /* the portal: ashlar piers, a heavy oak frame, the year over it, lamps, and the rails coming out to the tip */
    for (const s of [-1, 1]){ B(1.5, 4.3, 1.3, M.stone, 9.3, 0, s * 2.75, g, true); B(1.7, .25, 1.5, M.trim, 9.3, 4.3, s * 2.75, g); B(.42, 3.0, .42, M.darkwood, 9.75, 0, s * 1.85, g, true); const br = B(.2, 1.3, .2, M.darkwood, 9.75, 2.2, s * 1.45, g); br.rotation.x = s * .75; B(.3, .4, .3, M.windowGlow, 10.2, 2.5, s * 2.75, g); B(.4, .06, .4, M.black, 10.2, 2.9, s * 2.75, g); B(.5, .05, .06, M.black, 10.0, 2.95, s * 2.75, g); }
    B(.55, .5, 4.9, M.darkwood, 9.75, 3.0, 0, g, true); B(1.5, 1.1, 4.4, M.stone, 9.3, 3.5, 0, g, true); B(.06, .7, 2.6, M.darkwood, 10.08, 3.65, 0, g);
    { const tx = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#2a1d14'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8b860'; c.font = '600 64px Georgia'; c.textAlign = 'center'; c.fillText('СЕВЕРСКАЯ · 1792', w / 2, 86); }); plane(2.5, .62, mat('#ffffff', { map: tx, roughness: .8 }), 10.12, 4.0, 0, PI / 2, g); }
    for (const s of [-.45, .45]) B(9, .07, .07, M.iron || M.black, 13.5, .03, s, g); for (let k = 0; k < 11; k++) B(.2, .05, 1.5, M.darkwood, 9.4 + k * .82, .005, 0, g); B(.25, .6, 1.7, M.darkwood, 18, 0, 0, g); addCol(105.8, 106.2, -6.9, -5.1, 0, .7);
    for (const s of [-1, 1]) addCol(96.5, 98.1, -6 + s * 2.75 - .65, -6 + s * 2.75 + .65, 0, 5);
    pointLight(98.5, 2.6, -6, 1.1, 10, '#ffb060');
    addCol(79, 97, -8.3, -7.8, 0, 3.4); addCol(79, 97, -4.2, -3.7, 0, 3.4); }
  GROUND_FNS.push((x, z) => (x > 79.5 && x < 97 && z > -7.8 && z < -4.2) ? -100 : undefined);
  roadP(97, 103, -7.8, -4.2); roadP(70, 101, -34, -9, M.trampled, 5);
  const ginG = grp(84, -21, 0, 0); cyl(1.6, 1.6, 1.4, M.darkwood, 0, 0, 0, ginG, 12); cyl(.25, .25, 4.2, M.darkwood, 0, 0, 0, ginG, 8); const arms = new THREE.Group(); arms.position.y = 3.6; ginG.add(arms); B(9, .2, .2, M.darkwood, 0, 0, 0, arms); B(.2, .2, 9, M.darkwood, 0, 0, 0, arms);
  const ginH = makeHorseStatic(1); ginH.position.set(4.2, -3.6, 0); arms.add(ginH); arms.userData.dynamic = true; ANIM.push(dt => { arms.rotation.y += dt * .25; });
  B(3, 1.2, 3, M.logs, 78, 0, -21); B(3.4, .2, .4, M.darkwood, 78, 3.6, -21); for (const s of [-1, 1]) B(.25, 3.8, .25, M.darkwood, 78 + s * 1.6, 0, -21); addCol(76.3, 79.7, -22.7, -19.3); addCol(82.2, 85.8, -22.8, -19.2, 0, 1.5);
  hot(84, -17, 'The Horse Gin', 'A horse walks round and round under the great timber arms, winding the rope that lifts kibbles of ore and coal up the shaft and lowers timber down it. In the spring, when the water rises in the workings, the same horse works the pumps day and night.', { r: 3 });
  MINE.heaps = {}; [['ore', 74, -30, '#7a3a24'], ['coal', 80, -31, '#1a1818'], ['stone', 86, -30, '#d8d2c4']].forEach(([k, x, z, c]) => { const h = new THREE.Mesh(new THREE.ConeGeometry(2.8, 2.4, 9), mat(c, { roughness: 1 })); h.position.set(x, 1.2, z); h.castShadow = true; h.userData.dynamic = true; scene.add(h); MINE.heaps[k] = h; });
  const blo = grp(96, -30, 0, 0); cyl(1.4, 1.8, 3.2, brickM, 0, 0, 0, blo, 10); cyl(.5, .6, 3, brickM, 0, 3.2, 0, blo, 8); B(.7, .6, .1, mat('#ff7a2a', { emissive: '#ff5a1a' }), 0, .3, 1.75, blo); addColObj(blo); smokeSources.push([96, 6.4, -30]); MINE.lamps.push([96, 1.2, -28]);
  hot(96, -27.5, 'The Bloomery', 'A small blast furnace of brick, charged with charcoal and the estate’s own ore, from which the village smith draws a spongy bloom of iron every few days. The rest of the ore goes by sledge to the Maltsov ironworks at Lyudinovo, which will buy as much as Severskoye can dig.', { r: 3 });
  const mb = grp(74, 6, 0, 0); B(12, 3, 6, M.logs, 0, 0, 0, mb, true); const mr = prism(7, 2, 12.6, M.snowCap); mr.position.y = 3; mr.rotation.y = 0; mb.add(mr); addColObj(mb); smokeSources.push([78, 5.5, 6]);
  /* merged geometry, and its lanterns */
  for (const [k, m] of [['rock', rockM], ['floor', floorM], ['timber', timber], ['rail', M.iron || M.black]]){ if (!GEO[k].length) continue; const o = new THREE.Mesh(mergeGeos(GEO[k]), m); o.castShadow = k !== 'floor'; o.receiveShadow = true; scene.add(o); }
  for (const p of MINE.lamps){ pointLight(p[0], p[1], p[2], .75, 11, '#ffb060'); const lg = new THREE.Group(); lg.position.set(p[0], p[1], p[2]); scene.add(lg); B(.18, .26, .18, M.glass, 0, 0, 0, lg); B(.22, .04, .22, M.black, 0, .26, 0, lg); }
}
/* the veins: iron ore, brown coal and limestone, which the miners work and which grow back */
const VEINT = { ore: { name: 'A Vein of Iron Ore', c: '#7a3a24', em: '#2a0a04', y: 40, text: 'Reddish-brown siderite and bog ore in a band through the limestone: the iron of the Kaluga country, which has fed the furnaces of the province since Peter’s day.' },
  coal: { name: 'A Seam of Brown Coal', c: '#1c1a18', em: '#000000', y: 60, text: 'Soft black-brown coal, the lignite of the Moscow basin, crumbling and smoky. It burns well enough in the house stoves, and will save a great deal of firewood. It also burns well where it lies, which the miners never forget.' },
  stone: { name: 'A Bed of Limestone', c: '#d8d2c4', em: '#101010', y: 50, text: 'White Carboniferous limestone, full of the shells of creatures that lived in a sea that once covered all of Russia. Burned in a kiln it makes lime for mortar and whitewash; cut, it makes steps and doorsills.' },
  rich: { name: 'The Old Vein', c: '#8a5a2a', em: '#3a2a08', y: 130, text: 'A rich lode of iron ore glittering with pyrite, the miners’ fool’s gold, found by the Count’s grandfather and worked by three generations. The deeper it goes the richer it gets.' } };
function addVein(type, x, y, z){ const T2 = VEINT[type], g = new THREE.Group(); g.position.set(x, y, z); g.userData.dynamic = true; scene.add(g); const m = mat(T2.c, { roughness: type === 'coal' ? .35 : .8, metalness: type === 'rich' ? .4 : 0, emissive: T2.em });
  for (let k = 0; k < 9; k++){ const r = new THREE.Mesh(new THREE.DodecahedronGeometry(R(.25, .55)), m); r.position.set(R(-.9, .9), R(.2, 2.2), R(-.9, .9)); r.rotation.set(rnd() * 3, rnd() * 3, 0); r.castShadow = true; g.add(r); }
  const v = { type, x, y, z, g, a: 1, fired: false, burning: 0 }; MINE.veins.push(v); return v; }
[['ore', -21, MINE.L1, -12], ['ore', 23.2, MINE.L1, 6], ['ore', -4, MINE.L1, -15.2], ['stone', 10, MINE.L1, 9.2], ['stone', -20, MINE.L1, 7],
 ['coal', -74, MINE.L2, -39.2], ['coal', -74, MINE.L2, 33.2], ['coal', -83.2, MINE.L2, -11], ['coal', -63, MINE.L2, 6.5], ['coal', -75.2, MINE.L2, -25],
 ['rich', -164, MINE.L3, -20], ['rich', -150, MINE.L3, -27.2], ['stone', -121, MINE.L3, 15], ['ore', -164.2, MINE.L3, 2]].forEach(([t2, x, y, z]) => addVein(t2, x, y, z));
/* the deep cavern: an underground lake, dripstone, a mammoth, and a hidden chapel */
{
  const L = MINE.L3, wm = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), new THREE.MeshStandardMaterial({ color: LIN('#0a1a22'), roughness: .05, metalness: .6 })); wm.rotation.x = -PI / 2; wm.position.set(-150, L - .3, 13); scene.add(wm); addCol(-159, -141, 6, 20, L - 2, L + 2);
  const boat = grp(-146, 10, .4, L - .25); B(.9, .3, 2.6, M.darkwood, 0, 0, 0, boat); B(.08, .05, 1.8, M.darkwood, .5, .5, 0, boat).rotation.z = .4;
  const drip = []; for (let k = 0; k < 70; k++){ const x = R(-164, -121), z = R(-27, 21), h = R(.6, 2.6), c = new THREE.ConeGeometry(R(.12, .35), h, 6); c.rotateX(PI); c.translate(x, L + 10 - h / 2, z); drip.push(c); if (k % 3 === 0){ const c2 = new THREE.ConeGeometry(R(.15, .4), h * .6, 6); c2.translate(x, L + h * .3, z); drip.push(c2); } }
  scene.add(new THREE.Mesh(mergeGeos(drip), mat('#c8bca8', { roughness: .7 })));
  const bone = mat('#d8ccb0', { roughness: .8 }); const mg = grp(-132, -22, .6, L); for (const s of [-1, 1]){ const tk = new THREE.Mesh(new THREE.TorusGeometry(1.4, .12, 6, 14, PI * .9), bone); tk.position.set(s * .5, .5, .6); tk.rotation.set(0, PI / 2, 0); mg.add(tk); } sph(.7, bone, 0, .5, -.6, mg, 8).scale.set(1, .8, 1.2); for (let k = 0; k < 6; k++) B(.12, .08, 1.6, bone, -1 + k * .4, .1, -2.4, mg).rotation.y = .3;
  hot(-132, -19.5, 'The Bones of a Mammoth', 'Two great curved tusks and a skull the size of a cart, found when the deep cavern was broken into in the Count’s grandfather’s time. The miners call it the Underground Bull and leave it bread at Easter. Mammoth bones turned up all over Russia, in river banks and quarries, and were sold by the pood to the bone-carvers of Kholmogory.', { y: L, r: 3 });
  const ch = grp(-163, 18, PI / 2, L); B(3, 2.6, .2, mat('#2a1e14', { roughness: 1 }), 0, 0, -1, ch); for (let k = 0; k < 3; k++) plane(.4, .52, new THREE.MeshStandardMaterial({ map: T.icon, roughness: .4 }), -.6 + k * .6, 1.6, -.88, 0, ch); for (let k = 0; k < 5; k++) candle(ch, -.8 + k * .4, .9, -.6, 1.2); B(2.4, .9, .5, M.darkwood, 0, 0, -.6, ch); pointLight(-162, L + 1.8, 18, .9, 8, '#ffb060');
  hot(-160.5, 18, 'A Hidden Chapel', 'Icons painted in the old manner, with two fingers raised in blessing, and candles that someone keeps lit. Old Believers, who will not worship in the reformed churches, have prayed in secret places like this since the Schism of 1666. Some of the miners are of the old faith; the Count has never asked which.', { y: L, r: 3 });
  const bg = grp(-21.3, 0, PI / 2, MINE.L1); B(1.4, 1.8, .2, M.darkwood, 0, .8, 0, bg); plane(.6, .8, new THREE.MeshStandardMaterial({ map: T.icon, roughness: .4 }), 0, 1.8, .12, 0, bg); candle(bg, 0, .9, .3, 1.2);
  hot(-20.4, 0, 'The Great Chamber', 'Directly beneath the manor house: the Count’s cellars are a dozen sazhens over your head. The chamber was cut out of the iron-bearing limestone by the Count’s grandfather, and timbered with oak from the park. An icon of the Great-martyr Barbara, patron of miners, hangs by the western drift, with a lamp before it that is never let go out.', { y: MINE.L1, r: 3.5 });
  hot(-142, -3, 'The Deep Workings', () => `Forty arshins below the snow: a natural cavern the miners broke into while following the Old Vein, with a black lake at one end that has never been sounded. It is perfectly silent except for the drip of water.`, { y: L, r: 4, choices: () => [{ label: 'Shout into the dark', fn: () => toast('<i>Hallo… allo… llo… o…</i> The cavern takes a long time to give your voice back.') }, { label: 'Listen', fn: () => toast('Water dripping. Far off, the thud of a pick. Something, perhaps, moving on the lake.') }] });
}
/* working a vein, fire-setting, and fires in the coal */
function veinYield(v, mult){ const T2 = VEINT[v.type], y = Math.round(T2.y * v.a * mult * (v.fired ? 2 : 1)); const k = v.type === 'rich' ? 'ore' : v.type; G.mine[k] += y; v.a = Math.max(0, v.a - (mult >= 1 ? 1 : .45)); v.fired = false; return [y, k]; }
const UNIT = { ore: 'poods of iron ore', coal: 'poods of brown coal', stone: 'poods of limestone' };
function setFire(v){ v.burning = 12; v.fireT = 0; const fl = new THREE.PointLight(0xff7a2a, 3.2, 14, 1.4); fl.position.set(v.x, v.y + 1.2, v.z); fl.userData.dynamic = true; scene.add(fl); v.light = fl;
  const n = 90, pos = new Float32Array(n * 3), seed = new Float32Array(n); for (let k = 0; k < n; k++){ pos[k * 3] = v.x + R(-1, 1); pos[k * 3 + 1] = v.y + R(0, 2); pos[k * 3 + 2] = v.z + R(-1, 1); seed[k] = rnd(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: .9, map: T.dot, color: LIN('#ff8a2a'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; pts.userData.dynamic = true; scene.add(pts); v.pts = pts; v.pos = pos; v.seed = seed; }
ANIM.push(dt => {
  for (const v of MINE.veins){ if (v.a < 1 && !(v.burning > 0)) v.a = Math.min(1, v.a + dt / 45); const s = .35 + .65 * v.a; v.g.scale.setScalar(s);
    if (v.burning > 0){ v.burning -= dt; v.light.intensity = 2.6 + Math.sin(t * 13) * .8; for (let k = 0; k < 90; k++){ const j = k * 3; v.pos[j + 1] += (1.2 + v.seed[k] * 2) * dt; if (v.pos[j + 1] > v.y + 2.8){ v.pos[j] = v.x + R(-1, 1); v.pos[j + 1] = v.y; v.pos[j + 2] = v.z + R(-1, 1); } } v.pts.geometry.attributes.position.needsUpdate = true;
      if (v.burning <= 0){ scene.remove(v.pts); scene.remove(v.light); if (v.seamFire){ v.seamFire = false; v.a = 0; logE('The fire in the coal seam has burned itself out at last. The gallery stinks of smoke for a day, and the seam is already showing fresh coal behind the ash.'); } else { v.fired = true; toast('The fire burns down. The miners throw water on the hot rock, which cracks with a sound like a musket shot: the face will give twice as much now.'); } } } }
});
VEINT && MINE.veins.forEach((v, k) => hotspots.push({ x: v.x, z: v.z, y: v.y, r: 2.4, label: 'Work', title: VEINT[v.type].name,
  text: () => `${VEINT[v.type].text}${v.seamFire ? '<br><br><b>The seam is on fire.</b> Smoke rolls along the roof of the gallery, and the coal glows red behind the timbering.' : v.fired ? '<br><br>The face has been fired and quenched, and is cracked through: it will give twice as much.' : ''}`,
  stats: () => `<b>Richness</b><span>${Math.round(v.a * 100)}%${v.a < 1 ? ' (growing back)' : ''}</span><b>In store</b><span>${Math.round(G.mine.ore)} ore, ${Math.round(G.mine.coal)} coal, ${Math.round(G.mine.stone)} stone (poods)</span>`,
  choices: () => v.burning > 0 ? (v.seamFire ? [{ label: 'Have the gallery walled off and flooded', fn: () => { v.burning = .01; toast('The miners wall off the gallery with clay and turn the pump water into it. The fire dies with a long hiss.'); } }, { label: 'Let it burn', fn: () => {} }] : []) : [
    { label: 'Set the miners to work it', disabled: () => v.a < .15, fn: () => { const [y, k] = veinYield(v, 1); logE(`The miners work the face: ${y} ${UNIT[k]} go up the shaft in kibbles.`); save(); } },
    { label: 'Take a pick to it yourself', disabled: () => v.a < .1, fn: () => { const [y, k] = veinYield(v, .4); toast(`You swing the pick for half an hour, to the miners’ quiet amusement, and break out ${y} ${UNIT[k]}.`); } },
    { label: 'Set a fire against the face (fire-setting)', disabled: () => v.fired, fn: () => { setFire(v); if (v.type === 'coal' && rnd() < .4){ v.seamFire = true; v.burning = 55; logE('The fire against the face catches the coal seam itself. Within minutes the whole gallery is full of smoke, and the miners come running out with their shirts over their faces. A seam fire can burn for weeks.'); } else toast('The miners stack brushwood and logs against the rock and set it alight. In a while the face will be hot enough to crack when the water goes on.'); } }] }));
/* the miners at the faces, and the carts on the rails */
for (let k = 0; k < 8; k++){ const v = MINE.veins[k * 2 % MINE.veins.length], fg = makeFigure({ coat: '#4a4038', legs: 'onuchi', hat: 'cap', beard: 'short' }); fg.g.position.set(v.x + (v.x > 0 ? -1.4 : 1.4) * (Math.abs(v.z) > 20 ? 0 : 1), v.y, v.z + (Math.abs(v.z) > 20 ? (v.z > 0 ? -1.6 : 1.6) : 0)); fg.g.lookAt(v.x, v.y, v.z); scene.add(fg.g);
  const pk = new THREE.Group(); fg.P.armR.add(pk); pbox(.04, .8, .04, PMAT.wood, 0, -.95, 0, pk); pbox(.04, .06, .5, PMAT.iron, 0, -1.3, 0, pk); MINE.miners.push(fg); }
for (let k = 0; k < 3; k++){ const c = new THREE.Group(); scene.add(c); c.userData.dynamic = true; B(1.1, .7, 1.4, M.darkwood, 0, .25, 0, c); for (const [a, b] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]){ const w = cyl(.16, .16, .08, M.black, a, .16, b, c, 10); w.rotation.z = PI / 2; } const ld = sph(.5, mat(k === 1 ? '#1a1818' : '#7a3a24', { roughness: 1 }), 0, .95, 0, c, 7); ld.scale.y = .5; MINE.carts.push({ c, ph: k * 2.1 }); }
ANIM.push(dt => { const under = feetY < -4 && px > -170 && px < 100 && pz > -45 && pz < 40;
  MINE.miners.forEach((m, k) => { m.g.visible = under; if (under) m.P.armR.rotation.x = -2 + Math.abs(Math.sin(t * 2.2 + k)) * 1.6; });
  MINE.carts.forEach(q => { const u = (Math.sin(t * .12 + q.ph) + 1) / 2, x = 26 + u * 68, y = x < 80 ? MINE.L1 + (MINE.L1 * -1 - 4.8) * (x - 24) / 56 : -4.8 + 4.8 * (x - 80) / 17; q.c.position.set(x, y, -6); q.c.rotation.z = -Math.atan2(9.2, 56) * (x < 80 ? 1 : 0); });
});
/* what lies below ground is drawn only when the master is below ground */
{ mergeStatic(MN0); const ug = underGround(MN0).filter(o => !MINE.miners.some(m => m.g === o)); MINE.ug = ug; let lv = null; ANIM.push(() => { const v = ((feetY < -1 && px > -175 && px < 100 && pz > -50 && pz < 45) || (px > 76 && px < 125 && Math.abs(pz + 6) < 14)) && !wwDeep(); if (v !== lv){ lv = v; ug.forEach(o => { o.visible = v; }); } }); }
/* darkness below ground */
const LIGHT0 = { hemi: hemi.intensity, sun: sun.intensity, exp: renderer.toneMappingExposure, fogC: scene.fog.color.clone() };
ANIM.push(dt => { const ww = wwDeep(), under = (ww || (feetY < -4.5 && px > -170 && px < 98 && pz > -45 && pz < 40)) && !BATTLE.on; const k = Math.min(1, dt * 3);
  hemi.intensity += ((under ? (ww ? .3 : .05) : LIGHT0.hemi) - hemi.intensity) * k; sun.intensity += ((under ? 0 : LIGHT0.sun) - sun.intensity) * k;
  if (under){ scene.fog.near = 4; scene.fog.far = ww ? 120 : MINE.veins.some(v => v.seamFire && Math.hypot(v.x - px, v.z - pz) < 40) ? 22 : 70; scene.fog.color.setRGB(.02, .018, .015); } else if (scene.fog.near === 4){ scene.fog.near = 40; scene.fog.far = 260; scene.fog.color.copy(LIGHT0.fogC); } });
/* the master miner at the pithead */
hotspots.push({ x: 99, z: -2.6, r: 2.6, label: 'Speak with', title: 'Yefim Lukich, the Master Miner',
  text: () => `An Old Believer from the Urals, with a beard to his belt and a lantern that never leaves his hand, who has run the Count’s mine for twenty years. The adit runs west from here under the park and the house, and down by drifts to the coal and the deep cavern. ${G.mine.crews ? `${G.mine.crews} households of the village work below on the master’s days.` : 'No village men are working below at present.'}`,
  stats: () => `<b>Iron ore</b><span>${Math.round(G.mine.ore)} poods</span><b>Brown coal</b><span>${Math.round(G.mine.coal)} poods</span><b>Limestone</b><span>${Math.round(G.mine.stone)} poods</span>`,
  choices: () => [
    { label: `Sell the ore and limestone to the Maltsov works (about ${fmt(G.mine.ore * .15 + G.mine.stone * .06)})`, disabled: () => G.mine.ore + G.mine.stone < 1, fn: () => { const s = G.mine.ore * .15 + G.mine.stone * .06; G.treasury += s; logE(`${Math.round(G.mine.ore)} poods of ore and ${Math.round(G.mine.stone)} of limestone go by sledge to the Maltsov ironworks at Lyudinovo: ${fmt(s)}.`); G.mine.ore = G.mine.stone = 0; save(); } },
    { label: 'Burn the coal in the house stoves instead of firewood', fn: () => { G.mine.burnCoal = !G.mine.burnCoal; toast(G.mine.burnCoal ? 'The house stoves will burn coal while there is coal to burn. The cook complains of the smell.' : 'The house goes back to burning birch.'); } },
    ...[0, 4, 8, 12].map(n => ({ label: `Send ${n ? n + ' households' : 'no one'} from the village to the mine on the master’s days`, cur: G.mine.crews === n, fn: () => { G.mine.crews = n; save(); } })),
    { label: 'Go down with a lantern', fn: () => { px = 95; pz = -6; yaw = PI / 2; feetY = -.5; camY = feetY + 1.62; toast('Yefim Lukich hands you a lantern, crosses himself in the old manner, and points down the adit.'); } }] });
{ const _ro = rollover; rollover = function(){ _ro(); const lord = WORK_DAYS[G.steward.work].includes(G.day % 7);
    if (lord && G.mine.crews){ const ore = G.mine.crews * 22, coal = G.mine.crews * 30, st = G.mine.crews * 12; G.mine.ore += ore; G.mine.coal += coal; G.mine.stone += st; logE(`The village crews below ground bring up ${ore} poods of ore, ${coal} of coal and ${st} of limestone.`, true); }
    if (G.mine.burnCoal && G.mine.coal >= 40){ G.mine.coal -= 40; G.firewood += FIRE_USE; }
    for (const k of ['ore', 'coal', 'stone']){ const h = MINE.heaps[k], s = .4 + Math.min(1.6, G.mine[k] / 400); h.scale.set(s, s, s); h.position.y = 1.2 * s; }
    save(); }; }
{ const _st = stewardPlan; stewardPlan = function(){ _st(); if (!G.steward.auto || !G.mine.crews || !WORK_DAYS[G.steward.work].includes(G.day % 7)) return; let n = 0; G.hh.forEach((h, i) => { if (n < G.mine.crews && (h.task === 'thresh' || h.task === 'fell') && !h.gone){ h.mining = true; n++; } else h.mining = false; }); }; }
