/* ------------------------------------------------------------------ the Great Garden: the grounds laid out in the French manner, symmetrical about the axis of the house
   gravel walks, a pleached lime allée down each side, yew cones along the main walk, two fountains on the cross walk, four hedged garden rooms behind the rotunda, and flower borders on the front lawns.
   Everything is merged into a few meshes. Nothing is placed where something already stands (gdFree). */
const GDN = { fount: [] };
{ const gravelT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9cfb6'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['#c4b898', '#ece4d0', '#b8ac8c', '#a89c80'], .5, 1, .6, 1.8); }); gravelT.wrapS = gravelT.wrapT = THREE.RepeatWrapping;
  const gravelM = mat('#ffffff', { map: gravelT, roughness: 1 }), leafM = mat('#3e6a2e', { roughness: .95 }), yewM = mat('#24452a', { roughness: .95 }), barkM = mat('#5a4a3a', { roughness: 1 }), waterM = mat('#5d8ea6', { roughness: .08, metalness: .25 }), jetM = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, transparent: true, opacity: .55, roughness: .1 });
  const G0 = [], LEAF = [], YEW = [], BARK = [], STONE = [], TRIM = [], WAT = [], JET = [], MARB = [], FLOW = [];
  const big = c => c.x1 - c.x0 > 40 || c.z1 - c.z0 > 40;
  const gdFree = (x0, x1, z0, z1) => { for (const c of colliders) if (!big(c) && c.y1 > -1 && x1 > c.x0 && x0 < c.x1 && z1 > c.z0 && z0 < c.z1) return false; return true; };
  const flat = (list, x0, x1, z0, z1, y = .025, tile = 3) => { const p = new THREE.PlaneGeometry(x1 - x0, z1 - z0); p.rotateX(-PI / 2); p.translate((x0 + x1) / 2, y, (z0 + z1) / 2); worldUV(p, 0, 0, 0, tile); list.push(p); };
  const bx = (list, w, h, d, x, y, z, ry = 0) => { const b = new THREE.BoxGeometry(w, h, d); if (ry) b.rotateY(ry); b.translate(x, y + h / 2, z); list.push(b); };
  const cy = (list, rt, rb, h, x, y, z, seg = 12) => { const c = new THREE.CylinderGeometry(rt, rb, h, seg); c.translate(x, y + h / 2, z); list.push(c); };
  /* the walks */
  flat(G0, -3, 3, -38.5, -12.5); flat(G0, -44, 44, -37.5, -34.5); for (const s of [-1, 1]) flat(G0, s * 36 - 2.5, s * 36 + 2.5, -84, -14); flat(G0, -38.5, 38.5, -83, -80); flat(G0, -2.5, 2.5, -80, -70);
  { const r = new THREE.RingGeometry(1, 1.22, 64); r.rotateX(-PI / 2); r.scale(15, 1, 11); r.translate(0, .03, -50); worldUV(r, 0, 0, 0, 3); G0.push(r); }
  /* yew cones along the main walk */
  for (let z = -14; z > -37; z -= 4.5) for (const s of [-1, 1]){ const x = s * 4.3; if (!gdFree(x - .6, x + .6, z - .6, z + .6)) continue; const c = new THREE.ConeGeometry(.75, 3.2, 10); c.translate(x, 1.95, z); YEW.push(c); cy(STONE, .55, .65, .35, x, 0, z, 10); addCol(x - .5, x + .5, z - .5, z + .5, -3, 3.5); }
  /* a pleached lime allée down each side walk: trunks, and crowns clipped into one long hedge on stilts */
  for (const s of [-1, 1]) for (const e of [-1, 1]){ const x = s * 36 + e * 3.4; let z0 = null; for (let z = -16; z >= -82; z -= 4.4){ if (!gdFree(x - .3, x + .3, z - .3, z + .3)){ continue; } cy(BARK, .13, .17, 2.6, x, 0, z, 7); addCol(x - .2, x + .2, z - .2, z + .2, -3, 2.6); if (z0 === null) z0 = z; }
    const ze = -82, zs = -16; bx(LEAF, 1.6, 2.2, zs - ze + 1.6, x, 2.5, (zs + ze) / 2); }
  /* two fountains where the cross walk meets the side walks... set into the lawn just inside them */
  for (const s of [-1, 1]){ const x = s * 22, z = -42; if (!gdFree(x - 4, x + 4, z - 4, z + 4)) continue; const ring = new THREE.TorusGeometry(3.4, .28, 6, 40); ring.rotateX(PI / 2); ring.translate(x, .45, z); TRIM.push(ring); cy(STONE, 3.55, 3.7, .4, x, 0, z, 40); const w = new THREE.CircleGeometry(3.3, 40); w.rotateX(-PI / 2); w.translate(x, .42, z); WAT.push(w);
    cy(MARB, .5, .9, .9, x, .4, z, 16); cy(MARB, 1.4, .3, .25, x, 1.3, z, 20); cy(MARB, .18, .3, 1.1, x, 1.5, z, 12); cy(MARB, .8, .2, .18, x, 2.6, z, 18);
    const j = new THREE.CylinderGeometry(.05, .14, 2.2, 8, 1, true); j.translate(x, 3.8, z); JET.push(j); const f2 = new THREE.CylinderGeometry(.8, .3, 1.1, 16, 1, true); f2.translate(x, 2.2, z); JET.push(f2);
    addCol(x - 3.7, x + 3.7, z - 3.7, z + 3.7, -3, .7); GDN.fount.push([x, z]); hot(x, z + 4.6, s < 0 ? 'The Fountain of Flora' : 'The Fountain of Pomona', 'A basin of Tarusa stone and a tazza of Carrara marble, fed by a pipe from the spring on Krasnaya Gorka. The water is turned on for guests and turned off for the household, which saves it, and the household knows it.', { r: 3 }); }
  /* four garden rooms of clipped hornbeam behind the rotunda, each with a statue */
  for (const sx of [-1, 1]) for (const zc of [-74]){ for (const k of [0, 1]){ const xc = sx * (12 + k * 12), w = 9, d = 9, x0 = xc - w / 2, x1 = xc + w / 2, z0 = zc - d / 2, z1 = zc + d / 2; if (!gdFree(x0, x1, z0, z1)) continue;
      const hedge = (a, b, c, e) => { const L = Math.hypot(b - a, e - c) || .1; bx(LEAF, Math.abs(b - a) || .9, 2.1, Math.abs(e - c) || .9, (a + b) / 2, 0, (c + e) / 2); addCol(Math.min(a, b) - .45, Math.max(a, b) + .45, Math.min(c, e) - .45, Math.max(c, e) + .45, -3, 2.1); };
      hedge(x0, x1, z0, z0); hedge(x0, x0, z0, z1); hedge(x1, x1, z0, z1); hedge(x0, xc - 1.2, z1, z1); hedge(xc + 1.2, x1, z1, z1);
      flat(G0, x0 + .6, x1 - .6, z0 + .6, z1 - .6, .028); bx(STONE, 1, 1.1, 1, xc, 0, zc - 1.5); for (const q of [-1, 1]) flat(FLOW, xc + q * 2.6 - 1, xc + q * 2.6 + 1, zc - 3.4, zc + 3.4, .04);
      const st = statue({ coat: '#fff', legs: 'dark', long: '#fff' }, xc, 1.1, zc - 1.5, 0, 1.05); addCol(xc - .55, xc + .55, zc - 2.05, zc - .95, -3, 3); } }
  /* the front lawns: panels of turf in a frame of gravel, with borders of flowers and urns at the corners */
  for (const [xa, xb, za, zb] of [[-42, -28, 19, 30], [-42, -28, 31.5, 42.5], [21, 43, 18.5, 27.4]]){ { if (!gdFree(xa - .5, xb + .5, za - .5, zb + .5)) continue;
      flat(G0, xa, xb, za, za + 1); flat(G0, xa, xb, zb - 1, zb); flat(G0, xa, xa + 1, za + 1, zb - 1); flat(G0, xb - 1, xb, za + 1, zb - 1); flat(FLOW, xa + 1, xb - 1, za + 1, za + 2.2, .04); flat(FLOW, xa + 1, xb - 1, zb - 2.2, zb - 1, .04);
      for (const [x, z] of [[xa + .5, za + .5], [xb - .5, za + .5], [xa + .5, zb - .5], [xb - .5, zb - .5]]){ bx(STONE, .7, .8, .7, x, 0, z); cy(TRIM, .32, .2, .55, x, .8, z, 10); addCol(x - .4, x + .4, z - .4, z + .4, -3, 1.4); }
      const xc = (xa + xb) / 2, zc = (za + zb) / 2, c = new THREE.ConeGeometry(.9, 3.4, 10); c.translate(xc, 2.05, zc); YEW.push(c); cy(STONE, .7, .8, .35, xc, 0, zc, 10); addCol(xc - .6, xc + .6, zc - .6, zc + .6, -3, 3.6); } }
  for (const [list, m, sh] of [[G0, gravelM, false], [LEAF, leafM, true], [YEW, yewM, true], [BARK, barkM, true], [STONE, M.stone, true], [TRIM, M.trim, true], [WAT, waterM, false], [JET, jetM, false], [MARB, M.marble, true], [FLOW, GRD.flowerM, false]]){ if (!list.length) continue; const o = new THREE.Mesh(mergeGeos(list), m); o.castShadow = sh; o.receiveShadow = true; scene.add(o); if (m === jetM){ o.userData.dynamic = true; GDN.jet = o; } }
  ZONES.grounds[1] = 'The house, its two wings and the gardens within their railings of gilded iron: parterres, a lime allée down either side, two fountains, the pond, the rotunda and four garden rooms of hornbeam.'; }
ANIM.push(() => { if (GDN.jet) GDN.jet.material.opacity = .45 + Math.sin(t * 9) * .08; });
