/* ------------------------------------------------------------------ the mine and the valley: zones, the deep-ground colliders, snow below ground */
Object.assign(ZONES, {
  adit: ['The Adit', 'A sloping tunnel cut into the hillside at the edge of the village, timbered every arshin and floored with iron rails for the ore carts. It runs west under the park towards the house.'],
  minegal: ['The East Gallery', 'A long timbered drift running downhill beneath the park, with the rails of the ore carts underfoot and miners’ lamps at every second set.'],
  mine1: ['The Great Chamber', 'A pillared hall of iron-bearing limestone directly beneath the manor house, with the veins of ore showing rust-red in the walls.'],
  mine2: ['The Coal Level', 'The second level of the workings: brown coal in black seams, the smell of damp and smoke, galleries running north and south after the seams.'],
  minedrift: ['A Drift', 'A steep timbered drift between two levels of the workings. Water runs down the floor.'],
  mine3: ['The Deep Cavern', 'A natural cavern far below the snow: dripstone, an unsounded black lake, and the old lode of iron that three generations have followed down.'],
  pithead: ['The Pithead', 'The surface works of the Severskoye mine at the western edge of the village: the adit house, the horse gin over the shaft, the ore heaps and the bloomery.'],
  ugra: ['The Ugra Valley', 'Rolling snowfields falling to the frozen Ugra, with woods on the slopes and the burned farm on its hill above the ford. Rebels and deserters have been seen here.'],
  quarter: ['The New Quarter', 'The new street of Severskoye south of the high road, built since the good harvests: log houses with carved window frames and painted gates.']
});
for (const z of ['adit', 'minegal', 'mine1', 'mine2', 'minedrift', 'mine3']) INDOOR.add(z);
ZONE_FNS.unshift((x, z, feet) => {
  if (feet < -1.2 && x > 79 && x < 98 && z > -8 && z < -4) return 'adit';
  if (feet < -4){ if (x > 24 && x <= 80 && z > -8 && z < -4) return 'minegal'; if (feet > -16 && x > -23 && x < 25 && z > -17 && z < 11) return 'mine1';
    if (x > -62 && x <= -22 && z > -5 && z < -1) return 'minedrift'; if (feet > -28 && x > -85 && x < -61 && z > -41 && z < 35) return 'mine2';
    if (x > -120 && x <= -84 && z > -5 && z < -1) return 'minedrift'; if (feet > -42 && x > -166 && x < -119 && z > -29 && z < 23) return 'mine3'; }
  if (x > 66 && x < 103 && z > -36 && z < 12) return 'pithead';
  if (x < BFLD.x1 + 25 && z < BFLD.z1 + 25) return 'ugra';
  return null; });
{ const _bl = blocked; blocked = function(x, z){ if (feetY < -5.5){ const r = .3, b0 = feetY + .35, b1 = feetY + 1.75; for (const c of colliders){ if (c.y0 === -100) continue; if (x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1 && c.y1 > b0 && c.y0 < b1 && !(c.off && c.off())) return true; } return false; } return _bl(x, z); }; }
ANIM.push(() => { snow.visible = feetY > -4.5 && (!SEASON.cur || SEASON.cur === 'winter'); });
{ const lan = new THREE.PointLight(0xffb060, 0, 14, 1.4); lan.userData.dynamic = true; scene.add(lan);
  ANIM.push(() => { const under = feetY < -1.5 && px > -170 && px < 98 && pz > -45 && pz < 40 && !wwDeep(); lan.intensity = under ? 1.3 + Math.sin(t * 7) * .06 : 0; if (under) lan.position.set(px + Math.sin(yaw) * -.4, feetY + 1.3, pz + Math.cos(yaw) * -.4); }); }
/* wind-driven drifts on the open ground, and banks of snow against the fences */
{ const g = [], base = new THREE.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2); let n = 0, tries = 0;
  while (n < 140 && tries < 4000){ tries++; const a = rnd() * PI * 2, d = 40 + Math.sqrt(rnd()) * 330, x = Math.cos(a) * d, z = Math.sin(a) * d - 10; if (Math.abs(x) > 420 || Math.abs(z) > 420 || forbidden(x, z) || (x > 228 && x < 424 && z > -264 && z < 239) || (x > -470 && x < -130 && z > -470 && z < -118)) continue;
    const s = R(3, 9), c = base.clone(); c.scale(s * R(1.2, 2.4), R(.25, .6), s); c.rotateY(rnd() * PI); c.translate(x, -.05, z); if (hqNear(x, z) > 8) g.push(c); n++; }
  const m = new THREE.Mesh(mergeGeos(g), M.snow); m.receiveShadow = true; m.userData.keep = m.userData.dynamic = true; scene.add(m); ANIM.push(() => { m.visible = SEASON.cur === 'winter'; }); }
