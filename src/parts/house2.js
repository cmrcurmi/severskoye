/* ------------------------------------------------------------------ the house made splendid: dome, balustrade, statues, lions, fountain, garden colonnade; and the family of the house */
const FAM_FLAG = { m: null }; // the flag on the dome
const H2N0 = scene.children.length;
function statue(o, x, y, z, ry, s = 1){ const fg = makeFigure(o); fg.g.traverse(c => { if (c.isMesh) c.material = M.marble; }); fg.g.position.set(x, y, z); fg.g.rotation.y = ry; fg.g.scale.setScalar(s); scene.add(fg.g); mergeDeep(fg.g); fg.g.traverse(c => { c.userData.dynamic = false; }); fg.g.userData.dynamic = false; return fg.g; }
{
  /* the great dome over the ballroom, on a drum ringed with columns */
  const by = EXT_H + 1.5, R0 = 4.6;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 4.2, 48, 1, true), M.drum); drum.position.set(0, by + 2.1, 0); drum.castShadow = true; scene.add(drum);
  cyl(R0 + .6, R0 + .6, .45, M.trim, 0, by, 0, null, 48, true); cyl(R0 + .5, R0 + .5, .5, M.trim, 0, by + 4.2, 0, null, 48, true);
  for (let i = 0; i < 16; i++){ const a = i / 16 * PI * 2; column(Math.cos(a) * (R0 + .35), Math.sin(a) * (R0 + .35), by + .45, by + 4.2, .19, M.white, M.trim); }
  for (let i = 0; i < 8; i++){ const a = i / 8 * PI * 2 + PI / 16; const w = plane(1.0, 2.0, M.windowGlow, Math.cos(a) * (R0 + .02), by + 2.3, Math.sin(a) * (R0 + .02), PI / 2 - a); w.material = M.windowGlow; }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R0 + .2, 48, 16, 0, PI * 2, 0, PI / 2), M.dome); dome.position.set(0, by + 4.7, 0); dome.scale.y = 1.15; dome.castShadow = true; scene.add(dome);
  for (let i = 0; i < 16; i++){ const rib = new THREE.Mesh(new THREE.TorusGeometry(R0 + .22, .06, 4, 24, PI / 2), M.gilt); rib.position.set(0, by + 4.7, 0); rib.rotation.y = i / 16 * PI * 2; rib.scale.y = 1.15; scene.add(rib); }
  const ly = by + 4.7 + (R0 + .2) * 1.15; cyl(.9, 1.0, 1.6, M.white, 0, ly - .2, 0, null, 16); for (let i = 0; i < 8; i++){ const a = i / 8 * PI * 2; cyl(.07, .07, 1.3, M.gilt, Math.cos(a) * .95, ly, Math.sin(a) * .95, null, 6); }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1.05, 20, 8, 0, PI * 2, 0, PI / 2), M.gilt); cap.position.set(0, ly + 1.4, 0); scene.add(cap); sph(.35, M.gilt, 0, ly + 2.7, 0); cyl(.05, .05, 2.4, M.gilt, 0, ly + 2.7, 0, null, 6);
  const fl = plane(2.2, 1.4, mat('#ffffff', { map: canvasTex(128, 80, (g, w, h) => { g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#2a4aa0'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#c8282a'; g.fillRect(0, h * 2 / 3, w, h / 3); }), side: THREE.DoubleSide, roughness: .8 }), 1.15, ly + 4.4, 0, 0); fl.userData.dynamic = true; FAM_FLAG.m = fl; ANIM.push(() => { fl.rotation.y = Math.sin(t * 1.1) * .25; });
  /* the roof balustrade, with urns at every pier and statues of the Muses along the front */
  const bal = [], rail = [], urnG = [];
  const bg = new THREE.CylinderGeometry(.07, .1, .7, 6), ug = new THREE.SphereGeometry(.28, 10, 8), ub = new THREE.CylinderGeometry(.14, .2, .35, 8);
  const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / .36); for (let k = 0; k <= n; k++){ const u = k / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; bal.push(bg.clone().translate(x, EXT_H + .35, z)); if (k % 14 === 0){ urnG.push(ub.clone().translate(x, EXT_H + .9, z)); urnG.push(ug.clone().translate(x, EXT_H + 1.25, z)); } }
    const rg = new THREE.BoxGeometry(L + .1, .14, .26); rg.rotateY(-Math.atan2(z1 - z0, x1 - x0)); rg.translate((x0 + x1) / 2, EXT_H + .76, (z0 + z1) / 2); rail.push(rg); };
  run(-15.4, 10.4, 15.4, 10.4); run(-15.4, -10.4, 15.4, -10.4); run(-15.4, -10.4, -15.4, 10.4); run(15.4, -10.4, 15.4, 10.4);
  for (const [l, m] of [[bal, M.white], [rail, M.trim], [urnG, M.marble]]){ const o = new THREE.Mesh(mergeGeos(l), m); o.castShadow = true; scene.add(o); }
  const muse = i => ({ coat: '#fff', long: '#fff', gown: true, legs: 'dark', hair: '#fff', bun: i % 2 === 0 });
  [-13, -9.5, 9.5, 13].forEach((x, i) => statue(muse(i), x, EXT_H + .8, 10.4, 0, 1.15));
  [-13, 13].forEach((x, i) => statue(muse(i + 1), x, EXT_H + .8, -10.4, PI, 1.15));
  /* the perron: stone lions guarding the portico steps */
  const lion = (x, z, ry) => { const g = grp(x, z, ry, 0); B(1.4, 1.0, 2.2, M.stone, 0, 0, 0, g, true); B(1.5, .12, 2.3, M.trim, 0, 1.0, 0, g); const lm = M.marble;
    B(.7, .6, 1.4, lm, 0, 1.12, -.15, g, true); sph(.42, lm, 0, 1.95, .55, g, 10).scale.set(1.15, 1.15, .9); sph(.3, lm, 0, 1.95, .82, g, 10); for (const s of [-1, 1]) B(.2, .55, .22, lm, s * .22, 1.12, .62, g); addColObj(g); };
  lion(-7.3, 16.4, 0); lion(7.3, 16.4, 0);
  const HEDGEM2 = mat('#2e5a28', { roughness: 1 });
  /* the forecourt: a fountain, frozen for the winter, and lanterns round the carriage sweep */
  { const fx = 0, fz = 30.5, ring = new THREE.Mesh(new THREE.TorusGeometry(3.0, .3, 8, 40), M.marble); ring.rotation.x = PI / 2; ring.position.set(fx, .5, fz); scene.add(ring); cyl(3.0, 3.1, .5, M.marble, fx, 0, fz, null, 40);
    const ice = new THREE.Mesh(new THREE.CircleGeometry(2.8, 32), M.ice || M.glass); ice.rotation.x = -PI / 2; ice.position.set(fx, .62, fz); scene.add(ice);
    cyl(.45, .6, 1.8, M.marble, fx, .5, fz, null, 16); cyl(1.4, .5, .35, M.marble, fx, 2.2, fz, null, 24); cyl(.25, .35, 1.0, M.marble, fx, 2.5, fz, null, 12); cyl(.8, .3, .25, M.marble, fx, 3.4, fz, null, 20); sph(.32, M.gilt, fx, 3.95, fz, null, 12);
    const ic = []; for (let k = 0; k < 24; k++){ const a = k / 24 * PI * 2, c = new THREE.ConeGeometry(.05, R(.3, .8), 5); c.rotateX(PI); c.translate(fx + Math.cos(a) * 1.35, 2.0, fz + Math.sin(a) * 1.35); ic.push(c); } scene.add(new THREE.Mesh(mergeGeos(ic), M.ice || M.glass));
    addCol(fx - 3.1, fx + 3.1, fz - 3.1, fz + 3.1, 0, 2);
    hot(fx, fz + 4, 'The Fountain of Neptune', 'Carrara marble, carved in Rome and dragged from Petersburg on sledges in the winter of 1791, at a cost the Count’s father never admitted to anyone. In summer it throws water higher than the portico; in winter it wears a beard of icicles, and the village children slide on its basin when the steward is not looking.', { r: 4 }); }
  { /* a ring of lawn and clipped box about the fountain, with a stone kerb, and an outer kerb round the gravel */
    const ringG = (a, b, m, y) => { const g = new THREE.RingGeometry(a, b, 72); g.rotateX(-PI / 2); g.translate(0, y, 30.5); worldUV(g, 0, 0, 0, 4); const o = new THREE.Mesh(g, m); o.receiveShadow = true; scene.add(o); };
    ringG(3.1, 6.2, M.snow, .03); ringG(6.2, 6.55, M.trim, .05); ringG(4.1, 4.5, M.trim, .045);
    for (let k = 0; k < 16; k++){ const a = (k + .5) / 16 * PI * 2; sph(.42, HEDGEM2, Math.cos(a) * 5.45, .34, 30.5 + Math.sin(a) * 5.45, null, 10); }
    addCol(-6.2, 6.2, 28.2, 32.8, 0, .8); addCol(-4.4, 4.4, 26.1, 34.9, 0, .8); addCol(-2.3, 2.3, 24.3, 36.7, 0, .8); }
  for (const [x, z] of Array.from({ length: 12 }, (_, k) => { const a = (k + .5) / 12 * PI * 2; return [Math.cos(a) * 16.2, 30.5 + Math.sin(a) * 16.2]; }).filter(([x, z]) => Math.abs(x) > 5 && !(x < -10 && z < 30))){ B(.12, 3.0, .12, M.black, x, 0, z); B(.32, .42, .32, M.windowGlow, x, 3.0, z); B(.42, .06, .42, M.black, x, 3.42, z); pointLight(x, 3.2, z, .9, 10, '#ffc878'); addCol(x - .1, x + .1, z - .1, z + .1); }
  for (const s of [-1, 1]){ const ox = s * 7.2, oz = 46.2; B(1.4, .6, 1.4, M.stone, ox, 0, oz); const ob = new THREE.Mesh(new THREE.ConeGeometry(.75, 7, 4), M.marble); ob.position.set(ox, 4.1, oz); ob.rotation.y = PI / 4; ob.castShadow = true; scene.add(ob); sph(.22, M.gilt, ox, 7.7, oz, null, 8); addCol(ox - .7, ox + .7, oz - .7, oz + .7); }
  /* the garden front: a colonnade two storeys high, with a pediment */
  const CX = [-4.7, -3.2, -1.6, 1.6, 3.2, 4.7];
  for (const x of CX){ column(x, -11.85, F, EXT_H - 1.1, .3, M.white, M.trim); addCol(x - .3, x + .3, -12.15, -11.55, 0, 12); }
  B(10.4, .7, 1.2, M.trim, 0, EXT_H - 1.1, -11.6, null, true); { const pd = prism(10.4, 2.0, 1.2, M.trim); pd.position.set(0, EXT_H - .4, -11.6); pd.rotation.y = PI / 2; scene.add(pd); }
  for (const [x, z, i] of [[-5.8, -19, 0], [5.8, -19, 1], [-5.8, -28, 2], [5.8, -28, 3], [-5.8, -37, 4], [5.8, -37, 5]]){ B(.9, 1.2, .9, M.stone, x, 0, z); statue(i % 2 ? muse(i) : { coat: '#fff', legs: 'dark', hair: '#fff', beard: i === 2 ? 'long' : 'short' }, x, 1.2, z, x < 0 ? PI / 2 : -PI / 2, .9); addCol(x - .5, x + .5, z - .5, z + .5); }
  hot(0, -13.6, 'The Garden Colonnade', 'Six columns rising the full height of the house, added by the Count in 1806 after a visit to Prince Kurakin’s Nadezhdino: the most expensive single thing on the estate, and, in the Count’s opinion, worth every kopeck. Statues of the Muses and the Philosophers line the walk to the pond.', { r: 4 });
}
mergeStatic(H2N0);
/* the family of the house */
const FAM = {};
FAM.dowager = makeFigure({ coat: '#1e1e24', long: '#1e1e24', gown: true, legs: 'dark', hat: 'bonnet', shawl: '#5a2a3a' }); FAM.dowager.g.position.set(-12.6, F, 7.4); FAM.dowager.g.rotation.y = PI * .75; FAM.dowager.g.scale.setScalar(.95); scene.add(FAM.dowager.g);
pbox(.03, 1.0, .03, M.darkwood, .1, -.55, .15, FAM.dowager.P.armR); { const dog = grp(-11.9, 6.6, .4, F); sph(.16, mat('#e8e0d0', { roughness: 1 }), 0, .16, 0, dog, 8).scale.set(1, .8, 1.5); sph(.1, mat('#e8e0d0', { roughness: 1 }), 0, .3, .2, dog, 8); }
FAM.natalya = makeFigure({ coat: '#5a2a4a', long: '#5a2a4a', gown: true, legs: 'dark', hair: '#4a2e1a', bun: true, shawl: '#c8a050', hat: 'tiara' }); FAM.natalya.g.position.set(-10.5, F2, -4.2); FAM.natalya.g.rotation.y = PI / 2; scene.add(FAM.natalya.g);
FAM.prince = makeFigure({ coat: '#1e2a4a', legs: 'breeches', epaulettes: true, band: '#2a5aa8', hair: '#3a2a1a', sash: '#c8a040' }); FAM.prince.g.position.set(11.6, F, -6.4); FAM.prince.g.rotation.y = PI * .8; scene.add(FAM.prince.g);
FAM.kolya = makeFigure({ coat: '#2a3a6a', legs: 'breeches', hair: '#b8884a' }); FAM.kolya.g.scale.setScalar(.62); scene.add(FAM.kolya.g);
FAM.masha = makeFigure({ coat: '#e8c8d0', long: '#e8c8d0', gown: true, legs: 'dark', hair: '#c89a5a', bun: true }); FAM.masha.g.scale.setScalar(.56); scene.add(FAM.masha.g);
let kidsFollow = 0;
ANIM.push(dt => { const nearHouse = Math.abs(px) < 40 && Math.abs(pz) < 40;
  if (kidsFollow > t){ ['kolya', 'masha'].forEach((k, i) => { const c = TRAIL[Math.max(0, TRAIL.length - 3 - i * 2)]; if (!c) return; const g = FAM[k].g.position, dx = c.x + (i ? .5 : -.5) - g.x, dz = c.z - g.z, d = Math.hypot(dx, dz); if (d > 30) g.set(c.x, c.f, c.z); else if (d > .3){ g.x += dx / d * Math.min(d, 5 * dt); g.z += dz / d * Math.min(d, 5 * dt); FAM[k].g.rotation.y = Math.atan2(dx, dz); walkAnim(FAM[k].P, true, t * 1.6 + i); } g.y += (c.f - g.y) * Math.min(1, dt * 6); }); }
  else if (nearHouse){ const a = t * .7; FAM.kolya.g.position.set(-2 + Math.cos(a) * 2.6, F, -4.5 + Math.sin(a) * 2.6); FAM.kolya.g.rotation.y = -a; walkAnim(FAM.kolya.P, true, t * 1.8); FAM.masha.g.position.set(-2 + Math.cos(a - .7) * 2.6, F, -4.5 + Math.sin(a - .7) * 2.6); FAM.masha.g.rotation.y = -a + .7; walkAnim(FAM.masha.P, true, t * 1.8 + 1); }
  FAM.natalya.P.armR.rotation.x = -.5 + Math.sin(t * .9) * .15; FAM.prince.P.armR.rotation.x = -.7 + Math.sin(t * .6) * .1; });
G.fam = G.fam || {};
hotspots.push({ pos: () => ({ x: -12.2, y: F, z: 6.9 }), r: 2.1, label: 'Wait upon', title: 'Countess Anna Petrovna, the Dowager',
  text: 'The Count’s mother: eighty-two, tiny, upright, in black silk since 1796, with a lapdog called Bijou and a memory that reaches back to the Empress Elizabeth. She danced with Potemkin, buried a husband and two sons, and has opinions on everyone in the province, most of them correct. The household fears her more than the Count.',
  choices: () => [
    { label: 'Kiss her hand and ask her blessing', fn: () => { G.fam.blessing = G.day; allMood(1); toast('She makes the sign of the cross over you, slowly, as she did when you were a boy. ‘Go with God, Nikolasha. And keep your men in good order.’'); save(); } },
    { label: 'Ask her opinion of the village', fn: () => { const d = G.hh.map((h, i) => i).filter(i => G.hh[i].dissent && !G.hh[i].gone).map(i => HH[i].head); openNote({ title: 'The Dowager’s Opinion', text: d.length ? `‘Your people are good people, Nikolasha, and they love you, which is more than your father could say. But watch ${d.join(', ')}. ${d.length > 1 ? 'They are' : 'That one is'} trouble, and the village knows it as well as I do. Deal with ${d.length > 1 ? 'them' : 'him'} firmly and the rest will thank you for it.’` : '‘Your village is in good order. I have not seen it so quiet since the old Empress died.’' }); } },
    { label: 'Ask her about the Pugachev year', fn: () => openNote({ title: '1774', text: '‘I was twenty-four. Your grandfather had the silver buried under the orangery and the peasants given vodka, and we sat up every night that summer listening for bells. The rebels came within a hundred versts. On the Volga they hanged masters from their own gates. Ours stayed loyal, because your grandfather was a just man and they knew it. Remember that, Nikolasha. Severity they will forgive. Injustice they never forget.’' }) }] });
hotspots.push({ pos: () => ({ x: FAM.natalya.g.position.x + .6, y: F2, z: FAM.natalya.g.position.z }), r: 2.1, label: 'Speak with', title: 'Princess Natalya Nikolaevna Kurbatova',
  text: 'The Count’s elder daughter, thirty, married to Prince Kurbatov, chamberlain at the court of Petersburg. She fled Moscow with her children three days before the French came in, with nothing but her jewels and her husband’s papers, and has been running her father’s household with alarming efficiency ever since.',
  choices: () => [
    { label: G.fam.natalyaHouse ? 'She is already keeping the household' : 'Ask her to take the household in hand', disabled: () => G.fam.natalyaHouse, fn: () => { G.fam.natalyaHouse = true; logE('Princess Natalya takes over the keys of the house from the housekeeper. Within a week the household wages are a quarter lower and nobody is quite sure how.'); save(); } },
    { label: 'Give a ball for the nobility of the district (80 roubles)', disabled: () => G.treasury < 80 || G.fam.ball === G.day, fn: () => { G.treasury -= 80; G.fam.ball = G.day; G.fam.prestige = (G.fam.prestige || 0) + 1; allMood(2); if (G.royal) G.royal.favour += 1; logE('Princess Natalya gives a ball at Severskoye for the nobility of the district: forty sledges in the forecourt, the dome lit from within, the serf orchestra in the gallery and dancing until four. It will be talked of in Kaluga all winter.'); save(); } },
    { label: 'Ask after the children', fn: () => toast('‘Kolya wants to be a hussar and Masha wants to be a Cossack. I blame Pavel.’') }] });
hotspots.push({ pos: () => ({ x: 11.4, y: F, z: -5.8 }), r: 2.1, label: 'Speak with', title: 'Prince Dmitry Pavlovich Kurbatov, Chamberlain',
  text: 'The Count’s son-in-law: a chamberlain of the Imperial court, with the gold key of his office embroidered on the back of his coat, a seat on the Senate commission for the relief of Moscow, and friends in every ministry in Petersburg. He finds the country dull, the Count’s cook excellent and the Count’s whist alarming.',
  choices: () => [
    { label: 'Ask him to use his influence at court on the estate’s behalf', disabled: () => G.fam.court, fn: () => { G.fam.court = true; G.treasury += 150; if (G.royal) G.royal.favour += 2; logE('Prince Kurbatov writes to his friends in the Commissariat. Within the week a contract arrives for Severskoye to supply the Kaluga magazines with rye at the army price, and a gracious word about the Count reaches the Grand Duchess.'); save(); } },
    { label: 'Play a rubber of whist with him', fn: () => { const w = rnd() < .5; G.treasury += w ? 5 : -5; toast(w ? 'You take five roubles off the Prince, who pays with exquisite bad grace.' : 'The Prince takes five roubles off you, and is gracious about it.'); } },
    { label: 'Ask him for the news from Petersburg', fn: () => openNote({ title: 'From Petersburg', text: '‘The Emperor has said he will not make peace while a single Frenchman remains on Russian soil, and he means it. The English ambassador is very pleased. Speransky is still in exile at Perm. And they say Kutuzov is to be made a Prince of Smolensk, which he will enjoy far more than the campaign.’' }) }] });
hotspots.push({ pos: () => ({ x: FAM.kolya.g.position.x, y: FAM.kolya.g.position.y, z: FAM.kolya.g.position.z }), r: 1.9, label: 'Play with', title: 'Kolya and Masha, the Grandchildren',
  text: 'Eight and six, and the only people at Severskoye who are not in the least afraid of the Count. Kolya has a wooden sabre and Masha has a hobby horse called Kutuzov.',
  choices: () => [{ label: 'Let them come with you for a while', fn: () => { kidsFollow = t + 90; toast('Kolya takes your hand and Masha takes your coat-tails. ‘Show us the soldiers, Grandpapa!’'); } }, { label: 'Give them each a silver rouble', fn: () => { G.treasury -= 2; toast('Two silver roubles vanish into two small pockets.'); } }] });
{ const _ro = rollover; rollover = function(){ _ro(); if (G.fam.natalyaHouse && G.court && G.day % 7 === 0 && G.court.members.length){ const back = G.court.members.reduce((a, id) => a + COURTIERS.find(c => c.id === id).wage, 0) * .25; G.treasury += back; } }; }
