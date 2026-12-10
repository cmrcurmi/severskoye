rep("const CAMP = { x0: -160, x1: -98, z0: -40, z1: 14,","const CAMP = { x0: -205, x1: -98, z0: -85, z1: 14,")
rep("  barrack(-157, -38,","  CAMP.barrack = barrack; barrack(-157, -38,")
rep("  if (CINE.on) cineUpdate(dt); else update(dt);","  if (CINE.on) cineUpdate(dt); else if (BATTLE.on) battleUpdate(dt); else update(dt);")
rep("  keys[e.code] = true;\n","  keys[e.code] = true;\n  if (typeof BATTLE !== 'undefined' && BATTLE.on){ battleKey(e); if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault(); return; }\n")
rep("document.addEventListener('mousemove', e => {\n","document.addEventListener('mousemove', e => {\n  if (typeof BATTLE !== 'undefined' && BATTLE.on) return;\n")
rep("canvas.addEventListener('click', () => { if (started &&","canvas.addEventListener('click', () => { if (typeof BATTLE !== 'undefined' && BATTLE.on) return; if (started &&")
rep("canvas.addEventListener('mousedown', e => { if (!isTouch)","canvas.addEventListener('mousedown', e => { if (typeof BATTLE !== 'undefined' && BATTLE.on) return; if (!isTouch)")
rep("canvas.addEventListener('touchstart', e => { for (const t of e.changedTouches){","canvas.addEventListener('touchstart', e => { if (typeof BATTLE !== 'undefined' && BATTLE.on) return; for (const t of e.changedTouches){")
rep("function gamePaused(){ return !started ||","function gamePaused(){ return (typeof BATTLE !== 'undefined' && BATTLE.on) || !started ||")
rep("['Militia Cantonment', -129, -45]","['Militia Cantonment', -150, -90], ['Drill ground', -150, -52], ['Butts', -196, -24], ['Magazine', -192, 17], ['Hospital', -183, -38]")
rep("      <b>G</b><span>Orders for the household guard:","      <b>U</b><span>The battalion: take command, drill the men yourself, musketry, field days, pickets, the Sergeant-Major’s report, and marching out against the rebels on the Ugra (a battle you command from above)</span>\n      <b>G</b><span>Orders for the household guard:")
rep("  const X0 = -230, X1 = 430, Z0 = -265, Z1 = 340,","  const X0 = -440, X1 = 430, Z0 = -440, Z1 = 340,")
rep("  bctx.save(); drawPlan(bctx, toX, toY, s, false); bctx.restore();","""  bctx.save(); drawPlan(bctx, toX, toY, s, false); bctx.restore();
  bctx.save(); bctx.strokeStyle = 'rgba(120,160,190,.9)'; bctx.lineWidth = Math.max(2, s * 8); bctx.beginPath(); for (let x = BFLD.x0 - 30; x <= BFLD.x1 + 30; x += 5){ const z = BFLD.riverZ + 8 * Math.sin(x * .02); if (x === BFLD.x0 - 30) bctx.moveTo(toX(x), toY(z)); else bctx.lineTo(toX(x), toY(z)); } bctx.stroke();
  bctx.fillStyle = 'rgba(40,70,50,.35)'; for (const [x, z, r] of BFLD.woods){ bctx.beginPath(); bctx.arc(toX(x), toY(z), r * s, 0, PI * 2); bctx.fill(); }
  bctx.fillStyle = '#6a3a2a'; bctx.fillRect(toX(BFLD.farm.x) - 4, toY(BFLD.farm.z) - 3, 8, 6); bctx.fillStyle = '#5a4030'; bctx.fillRect(toX(BFLD.bridgeX) - 2, toY(BFLD.riverZ) - 8, 4, 16);
  bctx.fillStyle = 'rgba(60,40,20,.6)'; bctx.fillRect(toX(79), toY(-8), (97 - 79) * s, 4 * s); bctx.restore();""")
rep("function lockPointer(){ if (isTouch) return;","function lockPointer(){ if (isTouch || (typeof BATTLE !== 'undefined' && BATTLE.on)) return;")
rep("px = clampN(px, -430, 430); pz = clampN(pz, -430, 430);","px = clampN(px, -895, 430); pz = clampN(pz, -430, 645);")
rep("const gg = new THREE.PlaneGeometry(1100, 1100);","const gg = new THREE.PlaneGeometry(2400, 2400);")
rep("['The Burned Farm (rebel hill)', -300, -362, yawTo(0, -1)],","['The Burned Farm (rebel hill)', -300, -362, yawTo(0, -1)], ['The Picket before the Wolf\\u2019s Nest', -540, 288, yawTo(-140, 142)],")
rep("['New quarter', 130, 198], ","['New quarter', 130, 198], ['\\u2199 To the Wolf\\u2019s Nest, 6 versts', -330, 318], ")
rep("const trees = { birch: [], dark: [], spruce: [], cap: [] }; const treeDots = [];", open(os.path.join(SRC, 'parts', 'world0.js')).read() + "\nconst trees = { birch: [], dark: [], spruce: [], cap: [] }; const treeDots = [];")
rep("""  const lean = new THREE.Vector3((rnd() - .5) * .12, 1, (rnd() - .5) * .12).normalize(); const r0 = H * .018 + .05;
  pushCyl(list, new THREE.Vector3(x, 0, z), lean, H, r0, r0 * .35, 8);""", """  const lean = new THREE.Vector3((rnd() - .5) * .12, 1, (rnd() - .5) * .12).normalize(); const r0 = H * .018 + .05, gy = BASEH(x, z) - .15;
  pushCyl(list, new THREE.Vector3(x, gy, z), lean, H, r0, r0 * .35, 8);""")
rep("const t = .4 + .55 * (i / n); const bp = new THREE.Vector3(x, 0, z).add(","const t = .4 + .55 * (i / n); const bp = new THREE.Vector3(x, gy, z).add(")
rep("""  pushCyl(trees.dark, new THREE.Vector3(x, 0, z), UP, H * .3, .22, .16, 7); const tiers = 5;""","""  const gy = BASEH(x, z) - .15; pushCyl(trees.dark, new THREE.Vector3(x, gy, z), UP, H * .3, .22, .16, 7); const tiers = 5;""")
rep("const c = new THREE.ConeGeometry(r, h, 9); c.rotateY(rnd() * PI); c.translate(x, y + h / 2, z); trees.spruce.push(c);","const c = new THREE.ConeGeometry(r, h, 9); c.rotateY(rnd() * PI); c.translate(x, gy + y + h / 2, z); trees.spruce.push(c);")
rep("const s = new THREE.ConeGeometry(r * .7, h * .35, 9); s.translate(x, y + h * .65 + h * .175, z); trees.cap.push(s); }","const s = new THREE.ConeGeometry(r * .7, h * .35, 9); s.translate(x, gy + y + h * .65 + h * .175, z); trees.cap.push(s); }")
rep("const mesh = new THREE.Mesh(mergeGeos(trees[k]), m); mesh.castShadow = true; mesh.receiveShadow = k !== 'cap'; scene.add(mesh); }","const mesh = new THREE.Mesh(mergeGeos(trees[k]), m); mesh.castShadow = true; mesh.receiveShadow = k !== 'cap'; if (k === 'cap') mesh.userData.treecap = true; scene.add(mesh); }")
rep("ANIM.push(() => { if (SCOPE.on && (keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD || keys.ArrowUp || keys.ArrowDown || Math.hypot(joy.x, joy.y) > .2 || noteOpen)){ SCOPE.on = false; }","ANIM.push(() => { if (SCOPE.on || (typeof BATTLE !== 'undefined' && BATTLE.on)) return;")
rep("px = clampN(px, -895, 430); pz = clampN(pz, -430, 645);","px = clampN(px, WORLD.x0, WORLD.x1); pz = clampN(pz, WORLD.z0, WORLD.z1);")
import re as _re
_a = s.index("const MAPLABELS = ["); _b = s.index("let mapMode")
s = s[:_a] + """const MAPLABELS = [['Severskoye House', -5, 2], ['Belvedere Tower', 80, -16], ['Church', 88, 64], ['Village', 152, -45], ['New Quarter', 130, 207], ['Kamenka', KAM.x, KAM.z1 + 10], ['Cantonment', -150, -95], ['Pithead', 82, -60], ['Fields', 330, 100],
  ['Krasnaya Gorka', -70, -232], ['Lysaya Gora', -20, -372], ['The Ugra', -300, -318], ['North Redoubt', 48, -296], ['Kamenka Redoubt', -115, 332], ['Medyn Redoubt \\u2192', 360, 40],
  ['\\u2199 The Wolf\\u2019s Nest', -230, 285], ['\\u2191 The French at Dobroye', 40, -420], ['\\u2192 The Poles at Kremenki', 330, 165]];
""" + s[_b:]
_a = s.index("const DEST = ["); _b = s.index("];\n{\n  const dest = $('dest');")
s = s[:_a] + """const DEST = [
  ['The House', null], ['The Vestibule', 0, 8.6, yawTo(0, -1)], ['The Ballroom', 0, .8, yawTo(0, -1)], ['The Count\\u2019s Study', 5.9, 7.4, yawTo(6.7, -1.4)], ['The Upper Hall', -.5, 9.0, yawTo(0, -1), F2],
  ['The Grounds', null], ['The Portico', 0, 18, 0], ['The Parterres', 18.5, -12.5, yawTo(0, -1)], ['The Foot of the Tower', TWR.x - 9, TWR.z, yawTo(1, 0)], ['The Top of the Tower', TWR.x - 1.5, TWR.z + 1.5, yawTo(1, -.4), TWR.H], ['Krasnaya Gorka', -70, -163, yawTo(0, -1)],
  ['The Estate', null], ['The Village Gate', SX - 28, 23, yawTo(1, 0)], ['The New Quarter', 112, 185, yawTo(1, 0)], ['Kamenka', KAM.x, 128, yawTo(0, 1)], ['The Cantonment', -128, 19.5, yawTo(0, -1)], ['The Pithead', 100, -6, yawTo(-1, 0)], ['The Great Chamber (the mine)', 20, -6, yawTo(-1, 0), -14],
  ['The Fortress', null], ['The Fortress', -330, 120, yawTo(-1, 0)], ['The Parade of the Fortress', -488, 120, yawTo(1, 0)],
  ['The Frontier', null], ['The North Redoubt', -23.1, -278.3, yawTo(.17, -.985)], ['The Kamenka Redoubt', -97.5, 296, yawTo(-.974, .224)], ['The Medyn Road Redoubt', 437.3, 56.7, yawTo(.983, .181)], ['The Ugra Valley', -175, -165, yawTo(-1, -1)],
  ['Before the Wolf\\u2019s Nest', -840, 348, yawTo(-140, 142)], ['Before Dobroye (the French)', 40, -820, yawTo(0, -1)], ['Before Kremenki (the Poles)', 840, 120, yawTo(1, 0)],
""" + s[_b:]
rep("""  bctx.textAlign = 'center'; bctx.font = `italic ${Math.round(s * 6.4)}px ${SERIF}`;
  for (const [txt, x, z] of MAPLABELS){ bctx.lineWidth = 3.5;""", """  bctx.save(); for (const [hx, hz, hr] of HILLS){ for (let k = 1; k <= 3; k++){ bctx.strokeStyle = 'rgba(120,90,50,.35)'; bctx.lineWidth = 1.5; bctx.beginPath(); bctx.arc(toX(hx), toY(hz), hr * s * k / 3, 0, PI * 2); bctx.stroke(); } }
  bctx.strokeStyle = 'rgba(60,40,20,.8)'; bctx.lineWidth = Math.max(2, s * .6); bctx.setLineDash([6, 4]); bctx.strokeRect(toX(GRD.x0), toY(GRD.z0), (GRD.x1 - GRD.x0) * s, (GRD.z1 - GRD.z0) * s); bctx.setLineDash([]);
  for (const r of DEF.redoubts){ bctx.save(); bctx.translate(toX(r.x), toY(r.z)); bctx.rotate(PI / 4); bctx.fillStyle = G.def.level >= 3 ? '#4a4c52' : '#7a5a30'; bctx.fillRect(-9, -9, 18, 18); bctx.restore(); } bctx.restore();
  bctx.textAlign = 'center'; bctx.font = `600 ${Math.max(22, Math.round(s * 9))}px ${SERIF}`;
  for (const [txt, x, z] of MAPLABELS){ bctx.lineWidth = 6;""")
# relief.js: the ground sheet is replaced by a finer one, and cutscenes say what they are looking at
rep("const ground = new THREE.Mesh(gg, M.snow); ground.receiveShadow = true; scene.add(ground);","const ground = new THREE.Mesh(gg, M.snow); ground.receiveShadow = true; scene.add(ground); GROUND = ground;")
rep("const SURF = [];","const SURF = []; let GROUND = null;")
rep("camera.position.set(...c.p); camera.lookAt(...c.l); }","camera.position.set(...c.p); camera.lookAt(...c.l); CINE.look = c.l; }")
# H calls Orlik to wherever you stand, and puts you in the saddle
rep("else toast('Orlik waits at the hitching rail in the stable yard, west of the forecourt.'); }", "else callHorse(); }")
rep("function dismount(stay){\n", """function callHorse(){
  if (mounted || !started || noteOpen || CINE.on || BATTLE.on || SCOPE.on) return;
  if (feetY < -1 || INDOOR.has(zoneAt(px, pz, feetY))){ toast('Orlik cannot come to you in here. Step outside and call again.'); return; }
  let spot = null; mounted = true; for (let r = 0; r <= 4 && !spot; r++) for (let k = 0; k < (r ? 12 : 1); k++){ const x = px + Math.cos(k * PI / 6) * r, z = pz + Math.sin(k * PI / 6) * r; if (!blocked(x, z) && Math.abs(floorH(x, z) - feetY) < .7){ spot = [x, z]; break; } } mounted = false;
  if (!spot){ toast('There is no room for Orlik here. Step into the open and call again.'); return; }
  horse.g.position.set(spot[0], floorAt(spot[0], spot[1], feetY), spot[1]); horse.g.rotation.y = yaw + PI; mount();
}
function dismount(stay){
""")
rep("Mount or dismount Orlik, the Count’s horse, who waits in the stable yard", "Call Orlik, the Count’s horse, to you and mount, wherever you are out of doors; again to dismount")
rep('<button id="sabreBtn">Sabre</button>', '<button id="horseBtn">Horse</button><button id="sabreBtn">Sabre</button>')
rep("$('sabreBtn').addEventListener('click',", "$('horseBtn').addEventListener('click', () => { if (!started || mapOpen || ledgerOpen) return; if (mounted) dismount(); else callHorse(); });\n$('sabreBtn').addEventListener('click',")

# ---- the warm months: coloured leaves survive merging, and the sky belongs to the season
rep("m.computeBoundingSphere(); return m;\n}\nconst UP =", "if (ni.length && ni.every(g => g.attributes.color)){ const c = new Float32Array(total * 3); let q = 0; for (const g of ni){ c.set(g.attributes.color.array, q * 3); q += g.attributes.position.count; } m.setAttribute('color', new THREE.BufferAttribute(c, 3)); } m.computeBoundingSphere(); return m;\n}\nconst UP =")
rep("const skyUniforms = { sunDir: { value: new THREE.Vector3(-0.62, 0.2, 0.76).normalize() } };", "const skyUniforms = { sunDir: { value: new THREE.Vector3(-0.62, 0.2, 0.76).normalize() }, zen: { value: new THREE.Vector3(.16, .20, .40) }, mid: { value: new THREE.Vector3(.50, .50, .70) }, hor: { value: new THREE.Vector3(.84, .70, .70) }, glow: { value: 1 } };")
rep("fragmentShader: `uniform vec3 sunDir; varying vec3 vDir;", "fragmentShader: `uniform vec3 sunDir, zen, mid, hor; uniform float glow; varying vec3 vDir;")
rep("      vec3 zen = vec3(0.16,0.20,0.40), mid = vec3(0.50,0.50,0.70), hor = vec3(0.84,0.70,0.70);\n", "")
rep("col = mix(hor, vec3(0.78,0.72,0.76), smoothstep", "col = mix(hor, hor * .95, smoothstep")
rep("pow(s, 6.0) * 0.45", "pow(s, 6.0) * 0.45 * glow")

# ---- the war works: an opening in the storeroom's north wall, no trees on the headquarters, and quick travel
rep("openings: [hole(.9, 1.2)] })","openings: [hole(-3.9, 2.6, 2.45), hole(.9, 1.2)] })")
rep("  for (let i = 0; i < 5; i++){ const sk = sph(.35, mat('#b9a27a', { roughness: 1 }), -9 + i * .8,","  for (let i = 0; i < 5; i++){ const sk = sph(.35, mat('#b9a27a', { roughness: 1 }), -12.5 + i * .8,")
rep("for (const [k, m] of [['birch', M.birch]","""{ /* cleared for the headquarters and the road to it: done afterwards, so that every other tree stays where it was */
  const gone = (x, z) => (x > -47 && x < 49 && z > -89 && z < 47) || hqNear(x, z) < 5 || (x > 46 && x < 74 && z < -1208 && z > -1290) || (x > -35 && x < -5 && z > -163 && z < -88) || (x > 21 && x < 59 && z > -143 && z < -92) || (x > -59 && x < -35 && z > -118 && z < -88) || inFK(x, z) || (x > -78 && x < -43 && z > -42 && z < 26) || (z > -176 && z < -86 && Math.abs(x - (14 - 17.2 * ((z) => z * z * (3 - 2 * z))((z + 180.5) / 94))) < 5), v = new THREE.Vector3();
  for (const k in trees) trees[k] = trees[k].filter(g => { if (g.tree) return !gone(g.tree[0], g.tree[1]); g.computeBoundingBox(); g.boundingBox.getCenter(v); return !gone(v.x, v.z); });
  const remT = []; for (let i = treeDots.length - 1; i >= 0; i--) if (gone(treeDots[i][0], treeDots[i][1])){ remT.push(treeDots[i]); treeDots.splice(i, 1); }
  for (let i = colliders.length - 1; i >= 0; i--){ const c = colliders[i], cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2; if (cx > -47 && cx < 49 && cz > -89 && cz < 47 && c.x1 - c.x0 < 2 && remT.some(q => Math.abs(q[0] - cx) < .05 && Math.abs(q[1] - cz) < .05)) colliders.splice(i, 1); }
  for (let i = colliders.length - 1; i >= 0; i--){ const c = colliders[i]; if (c.x1 - c.x0 < 2 && c.z1 - c.z0 < 2 && gone((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2) && (c.z1 < -87 || inFK(c.x0, c.z0) || (c.x1 < -45 && c.x0 > -78 && c.z1 < 20))) colliders.splice(i, 1); } }
for (const [k, m] of [['birch', M.birch]""")
rep("  ['The Frontier', null],","  ['The War Works', null], ['The War Vaults', -3.9, -30, yawTo(0, -1), -11], ['The Headquarters', 14, -172, yawTo(0, -1)], ['The War Room', 14, -293, yawTo(0, -1), -14],\n  ['The Frontier', null],")
# the floor of the old passage begins inside the cellar: there was a gap at the wall, and the Count could fall through it into the mine
rep("SURF.push({ r: [.3, 1.5, -60.6, -10.25], h: () => BF });","SURF.push({ r: [.3, 1.5, -60.6, -9.8], h: () => BF });")

# ---- the church of the Intercession is rebuilt as a cathedral of five domes on the same spot
def part(n): return open(os.path.join(SRC, 'parts', n + '.js'), encoding='utf-8').read()
def cut(a, b, new):
    global s
    assert s.count(a) == 1 and s.count(b) == 1, (a, b); i = s.index(a); j = s.index(b); assert i < j; s = s[:i] + new + s[j:]
cut("  B(26, flY, 12, M.stone, 74, 0, 46);", "  const iconoTex = canvasTex(1024, 1024,", part('church0'))
cut("  B(.45, 7.4, 9.4, M.gilt, 85.45", "ZONE_FNS.push((x, z) => x > CAMP.x0", part('church1'))
rep("(x > 62 && x < 68 && z > 43 && z < 49) ? 'belltower' : (x > 68 && x < 86 && z > 41 && z < 51) ? 'church'", "(x > 61 && x < 68 && z > 46.5 && z < 53.5) ? 'belltower' : (x > 68 && x < 96 && z > 40 && z < 60 && (x > 76 || z > 43 && z < 57)) ? 'church'")
for a, b in [("83.2, .3, 47.4, -PI / 2)", "87.9, .3, 46, -PI / 2)"), ("83.8, .3, 43.4, -PI / 2.6)", "87.6, .3, 43, -PI / 2.6)"), ("84.3, .3, 49.7, -PI / 2)", "87.6, .3, 56.4, -PI / 2)"),
             ("({ x: 83.2, y: .3, z: 47.4 })", "({ x: 87.9, y: .3, z: 46 })"), ("({ x: 83.8, y: .3, z: 43.4 })", "({ x: 87.6, y: .3, z: 43 })"), ("({ x: 84.3, y: .3, z: 49.7 })", "({ x: 87.6, y: .3, z: 56.4 })")]: rep(a, b)

# ---- the militia cantonment moves north, behind the gardens and the knoll: everything built in its block is shifted by CAMP.dx, CAMP.dz
rep("gate: [-131, -125], cx: -129, cz: -13 };",
    "gate: [-131, -125], cx: -129, cz: -13, dx: 268, dz: -190 };\n"
    "function campMark(){ return { n: scene.children.length, c: colliders.length, s: SURF.length, h: hotspots.length, a: ANCHORS.length, w: wallSegs.length, r: ROOFED.length, g: GROUND_FNS.length, zf: ZONE_FNS.length, sm: smokeSources.length, cn: CANNONS.length, mr: MAPROADS.length }; }\n"
    "function campShift(m, sub){ const dx = CAMP.dx, dz = CAMP.dz, wrap = (L, i0) => { for (let i = i0; i < L.length; i++){ const f = L[i]; L[i] = (x, z, ...r) => f(x - dx, z - dz, ...r); } };\n"
    "  for (const o of scene.children.slice(m.n)){ o.position.x += dx; o.position.z += dz; o.updateMatrixWorld(true); }\n"
    "  for (const c of colliders.slice(m.c)){ c.x0 += dx; c.x1 += dx; c.z0 += dz; c.z1 += dz; }\n"
    "  for (const s of SURF.slice(m.s)){ s.r = [s.r[0] + dx, s.r[1] + dx, s.r[2] + dz, s.r[3] + dz]; if (typeof s.h === 'function'){ const h = s.h; s.h = (x, z, ...r) => h(x - dx, z - dz, ...r); } }\n"
    "  for (const h of hotspots.slice(m.h)) if (typeof h.x === 'number'){ h.x += dx; h.z += dz; }\n"
    "  for (const a of ANCHORS.slice(m.a)){ a.x += dx; a.z += dz; }\n"
    "  for (const w of wallSegs.slice(m.w)){ const ax = w.axis === 'x'; w.c += ax ? dz : dx; w.a += ax ? dx : dz; w.b += ax ? dx : dz; for (const o of w.ops) o.at += ax ? dx : dz; }\n"
    "  for (const r of ROOFED.slice(m.r)){ r[0] += dx; r[1] += dx; r[2] += dz; r[3] += dz; }\n"
    "  for (const r of MAPROADS.slice(m.mr)){ r[0] += dx; r[1] += dx; r[2] += dz; r[3] += dz; }\n"
    "  for (const s of smokeSources.slice(m.sm)){ s[0] += dx; s[2] += dz; } for (const c of CANNONS.slice(m.cn)){ c.x += dx; c.z += dz; }\n"
    "  wrap(GROUND_FNS, m.g); wrap(ZONE_FNS, m.zf); if (sub) return;\n"
    "  for (const s of CAMP.switches) { s.x += dx; s.z += dz; }\n"
    "  CAMP.x0 += dx; CAMP.x1 += dx; CAMP.z0 += dz; CAMP.z1 += dz; CAMP.gate = CAMP.gate.map(g => g + dx); CAMP.cx += dx; CAMP.cz += dz;\n"
    "  roadP(CAMP.gate[0], 150, CAMP.z1 + 2.6, CAMP.z1 + 6.6); roadP(144, 150, CAMP.z1 + 2.6, -33); roadP(121, 150, -37, -33); }")
rep("roadP(-131, -11, 16.5, 20.5); roadP(CAMP.gate[0]", "roadP(-131, -11, 16.5, 20.5); const CMK = campMark(); roadP(CAMP.gate[0]")
rep("  for (let k = 0; k < 10; k++) sw(-40 - k * 5.5, 22.2);\n", "")
rep("  hot(-62, 24, 'Willow Switches", "  campShift(CMK); for (let k = 0; k < 10; k++) sw(-40 - k * 5.5, 22.2);\n  hot(-62, 24, 'Willow Switches")
rep("gd.home = { x: CAMP.gate[0] - 1 + j * 1.6, z: 17.8,", "gd.home = { x: CAMP.gate[0] - 1 + j * 1.6, z: CAMP.z1 + 3.8,")
rep("path: [[-142, -22], [-116, -22], [-116, 0], [-142, 0]], head: 0 };", "path: [[-142, -22], [-116, -22], [-116, 0], [-142, 0]].map(p => [p[0] + CAMP.dx, p[1] + CAMP.dz]), head: 0 };")
rep("fg.g.position.set(x, 0, z); fg.g.rotation.y = r; scene.add(fg.g); CAMPFOLK.push", "fg.g.position.set(x + CAMP.dx, 0, z + CAMP.dz); fg.g.rotation.y = r; scene.add(fg.g); CAMPFOLK.push")
rep("COLONEL.g.position.set(-151.5, .4, -17)", "COLONEL.g.position.set(-151.5 + CAMP.dx, .4, -17 + CAMP.dz)")
rep("hotspots.push({ x: -150.6, z: -17, y: .4,", "hotspots.push({ x: -150.6 + CAMP.dx, z: -17 + CAMP.dz, y: .4,")
rep("{ name: 'The North Field', r: [150, 222, -230, -45],", "{ name: 'The North Field', r: [152, 222, -170, -45],")
rep("const gone = (x, z) => (x > -47 && x < 49 && z > -89 && z < 47) ||", "const gone = (x, z) => (x > -47 && x < 49 && z > -89 && z < 47) || (x > 56 && x < 182 && z > -284 && z < -170) || (x > 141 && x < 153 && z > -178 && z < -30) ||")
rep("&& (c.z1 < -87 || inFK(c.x0, c.z0)", "&& (c.z1 < -30 || inFK(c.x0, c.z0)")

# the telescope: the fog is not pulled back in every frame while the glass is up, the tower glass uses scopeOn, and WASD turns the glass rather than dropping it
rep("const top = feetY > 15; const far = top ? 480 : 260; if (scene.fog.far !== far){", "const top = feetY > 15; const far = top ? 480 : 260; if (!SCOPE.on && scene.fog.far !== far){")
rep("SCOPE.on = true; camera.fov = 14; camera.updateProjectionMatrix();", "scopeOn(true); SCOPE.fov = 14;")
# the sky is drawn first and never hides anything: it is a 500 m sphere, and the glass sees further than that
rep("const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat); sky.userData.dynamic = true; scene.add(sky);", "const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat); sky.userData.dynamic = true; skyMat.depthTest = false; sky.renderOrder = -1000; scene.add(sky);")

# ---- the haystacks in front of the cathedral give way to Cathedral Square (city.js)
rep("[205, -35], [70, 74], [88, 96], [60, 100], [-170, 60]", "[205, -35], [-170, 60]")
# ---- no trees in the city's streets, squares and forecourts (city.js)
rep("  const gone = (x, z) => (x > -47 && x < 49 && z > -89 && z < 47)", "  const CITYGONE = (x, z) => (x > -215 && x < -112 && z > 70 && z < 128) || (x > 56 && x < 112 && z > 58 && z < 128) || (x > -215 && x < 185 && z > 94 && z < 128);\n  const gone = (x, z) => CITYGONE(x, z) || (x > -47 && x < 49 && z > -89 && z < 47)")

# ---- bodies: better people and horses (src/parts/bodies.js), by the graphics setting ----
rep("function mergeDeep(g){", open(os.path.join(SRC, 'parts', 'bodies.js')).read() + "\nfunction mergeDeep(g){")
# makeFigure: legs, coat, head, arms
rep("""pbox(.13, .8, .14, legM, 0, -.42, 0, hip);
    if (o.legs === 'breeches') pbox(.135, .42, .145, FM.boots, 0, -.62, 0, hip); pbox(.13, .08, .25, o.legs === 'boots' || o.legs === 'breeches' || o.legs === 'dark' ? FM.boots : PMAT.lapti, 0, -.82, .04, hip);""",
"""if (GFX.hi) P[s < 0 ? 'kneeL' : 'kneeR'] = bkLegOn(hip, o.legs === 'boots' || o.legs === 'breeches' ? 'boot' : o.legs === 'dark' ? 'shoe' : 'lapti', legM); else { pbox(.13, .8, .14, legM, 0, -.42, 0, hip);
    if (o.legs === 'breeches') pbox(.135, .42, .145, FM.boots, 0, -.62, 0, hip); pbox(.13, .08, .25, o.legs === 'boots' || o.legs === 'breeches' || o.legs === 'dark' ? FM.boots : PMAT.lapti, 0, -.82, .04, hip); }""")
rep("""  if (o.long){ const sk = new THREE.Mesh(new THREE.CylinderGeometry(.2, o.gown ? .42 : .34, o.gown ? 1.2 : 1.0, 14), mat(o.long, { roughness: .9 })); sk.position.y = o.gown ? .6 : .52; sk.castShadow = true; fig.add(sk); }
  else { const sk = new THREE.Mesh(new THREE.CylinderGeometry(.26, .3, .3, 10), coat); sk.position.y = .78; fig.add(sk); }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.19, o.gown ? .2 : .25, .7, 10), coat); body.position.y = 1.22; body.castShadow = true; fig.add(body);""",
"""  if (GFX.hi){ if (o.long){ bkTorsoOn(fig, mat(o.long, { roughness: .9 }), { gown: !!o.gown, long: !o.gown }); bkTorsoOn(fig, coat, { short: true, collar: true }); } else bkTorsoOn(fig, coat, { collar: true }); } else {
  if (o.long){ const sk = new THREE.Mesh(new THREE.CylinderGeometry(.2, o.gown ? .42 : .34, o.gown ? 1.2 : 1.0, 14), mat(o.long, { roughness: .9 })); sk.position.y = o.gown ? .6 : .52; sk.castShadow = true; fig.add(sk); }
  else { const sk = new THREE.Mesh(new THREE.CylinderGeometry(.26, .3, .3, 10), coat); sk.position.y = .78; fig.add(sk); }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.19, o.gown ? .2 : .25, .7, 10), coat); body.position.y = 1.22; body.castShadow = true; fig.add(body); }""")
rep("""  if (o.sash){ const sh = new THREE.Mesh(new THREE.CylinderGeometry(.21, .23, .07, 10), mat(o.sash, { roughness: .8 })); sh.position.y = o.gown ? 1.2 : .97; fig.add(sh); }""",
"""  if (o.sash){ const sh = new THREE.Mesh(new THREE.CylinderGeometry(.21, .23, .07, 10), mat(o.sash, { roughness: .8 })); sh.position.y = o.gown ? 1.2 : .97; if (GFX.hi) sh.scale.set(1.15, 1, .82); fig.add(sh); }""")
rep("""  const head = new THREE.Mesh(new THREE.SphereGeometry(.125, 12, 10), skin); head.position.y = 1.7; fig.add(head);""",
"""  if (GFX.hi) bkHeadOn(fig); else { const head = new THREE.Mesh(new THREE.SphereGeometry(.125, 12, 10), skin); head.position.y = 1.7; fig.add(head); }""")
rep("""fig.add(sh); pbox(.11, .58, .12, coat, 0, -.29, 0, sh); const hd = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), skin); hd.position.y = -.62; sh.add(hd); P[s < 0 ? 'armL' : 'armR'] = sh;""",
"""fig.add(sh); if (GFX.hi) bkArmOn(sh, coat); else { pbox(.11, .58, .12, coat, 0, -.29, 0, sh); const hd = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), skin); hd.position.y = -.62; sh.add(hd); } P[s < 0 ? 'armL' : 'armR'] = sh;""")
rep("""  for (const k of ['fig', 'hipL', 'hipR', 'armL', 'armR']) if (P[k]) mergeGroup(P[k]);
  g.traverse(c => { c.userData.dynamic = true; });
  return { g, P };
}
function walkAnim(P, moving, ph){ const s = moving ? Math.sin(ph * 7) : 0; P.hipL.rotation.x = s * .55; P.hipR.rotation.x = -s * .55;""",
"""  for (const k of ['fig', 'hipL', 'hipR', 'armL', 'armR', 'kneeL', 'kneeR']) if (P[k]) mergeGroup(P[k]);
  g.traverse(c => { c.userData.dynamic = true; });
  return { g, P };
}
function walkAnim(P, moving, ph){ const s = moving ? Math.sin(ph * 7) : 0; P.hipL.rotation.x = s * .55; P.hipR.rotation.x = -s * .55; if (P.kneeL){ P.kneeL.rotation.x = moving ? .12 + Math.max(0, s) * .75 : 0; P.kneeR.rotation.x = moving ? .12 + Math.max(0, -s) * .75 : 0; }""")
# makePeasant: the household heads
rep("""pbox(.13, .8, .14, o.female ? coat : PMAT.onuchi, 0, -.42, 0, hip); pbox(.13, .08, .25, PMAT.lapti, 0, -.82, .04, hip); P[s < 0 ? 'hipL' : 'hipR'] = hip; }""",
"""if (GFX.hi) P[s < 0 ? 'kneeL' : 'kneeR'] = bkLegOn(hip, 'lapti', o.female ? coat : PMAT.onuchi); else { pbox(.13, .8, .14, o.female ? coat : PMAT.onuchi, 0, -.42, 0, hip); pbox(.13, .08, .25, PMAT.lapti, 0, -.82, .04, hip); } P[s < 0 ? 'hipL' : 'hipR'] = hip; }""")
rep("""  const skirt = new THREE.Mesh(o.female ? new THREE.CylinderGeometry(.19, .36, .9, 12) : new THREE.CylinderGeometry(.26, .31, .34, 10), coat); skirt.position.y = o.female ? .5 : .76; skirt.castShadow = true; fig.add(skirt);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.19, o.female ? .22 : .26, .7, 10), coat); body.position.y = 1.22; body.castShadow = true; fig.add(body);
  if (!o.female){ const sh = new THREE.Mesh(new THREE.CylinderGeometry(.215, .24, .07, 10), PMAT.sash); sh.position.y = .97; fig.add(sh); }
  const head = new THREE.Mesh(new THREE.SphereGeometry(.125, 12, 10), PMAT.skin); head.position.y = 1.7; fig.add(head);""",
"""  if (GFX.hi) bkTorsoOn(fig, coat, o.female ? { gown: true } : {}); else {
  const skirt = new THREE.Mesh(o.female ? new THREE.CylinderGeometry(.19, .36, .9, 12) : new THREE.CylinderGeometry(.26, .31, .34, 10), coat); skirt.position.y = o.female ? .5 : .76; skirt.castShadow = true; fig.add(skirt);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.19, o.female ? .22 : .26, .7, 10), coat); body.position.y = 1.22; body.castShadow = true; fig.add(body); }
  if (!o.female){ const sh = new THREE.Mesh(new THREE.CylinderGeometry(.215, .24, .07, 10), PMAT.sash); sh.position.y = .97; if (GFX.hi) sh.scale.set(1.18, 1, .84); fig.add(sh); }
  if (GFX.hi) bkHeadOn(fig); else { const head = new THREE.Mesh(new THREE.SphereGeometry(.125, 12, 10), PMAT.skin); head.position.y = 1.7; fig.add(head); }""")
rep("""fig.add(sh); pbox(.11, .58, .12, coat, 0, -.29, 0, sh); const hd = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), PMAT.skin); hd.position.y = -.62; sh.add(hd); P[s < 0 ? 'armL' : 'armR'] = sh; }""",
"""fig.add(sh); if (GFX.hi) bkArmOn(sh, coat); else { pbox(.11, .58, .12, coat, 0, -.29, 0, sh); const hd = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), PMAT.skin); hd.position.y = -.62; sh.add(hd); } P[s < 0 ? 'armL' : 'armR'] = sh; }""")
rep("""flail.visible = axe.visible = false; for (const k of ['fig', 'hipL', 'hipR', 'armL', 'armR']) mergeGroup(P[k]);""",
"""flail.visible = axe.visible = false; for (const k of ['fig', 'hipL', 'hipR', 'armL', 'armR', 'kneeL', 'kneeR']) if (P[k]) mergeGroup(P[k]);""")
# the cart horse of a household head
rep("""  pbox(.5, .6, 1.5, PMAT.horse, 0, 1.2, 0, horse); const nk = pbox(.28, .75, .32, PMAT.horse, 0, 1.62, .78, horse); nk.rotation.x = .55; const hh = pbox(.22, .26, .58, PMAT.horse, 0, 1.92, 1.1, horse); hh.rotation.x = .45;
  const mn = pbox(.06, .6, .2, PMAT.mane, 0, 1.78, .64, horse); mn.rotation.x = .55; const tl = new THREE.Mesh(new THREE.ConeGeometry(.09, .7, 6), PMAT.mane); tl.position.set(0, 1.05, -.85); tl.rotation.x = -.4; horse.add(tl);""",
"""  if (GFX.hi){ bkMesh(bkG('hbody', bkHorseBody), PMAT.horse, horse, 0, 1.2, 0); bkMesh(bkG('hneck', bkHorseNeck), PMAT.horse, horse, 0, 1.62, .78).rotation.x = .55; bkMesh(bkG('hhead', bkHorseHead), PMAT.horse, horse, 0, 1.92, 1.1).rotation.x = .45; } else {
  pbox(.5, .6, 1.5, PMAT.horse, 0, 1.2, 0, horse); const nk = pbox(.28, .75, .32, PMAT.horse, 0, 1.62, .78, horse); nk.rotation.x = .55; const hh = pbox(.22, .26, .58, PMAT.horse, 0, 1.92, 1.1, horse); hh.rotation.x = .45;
  const mn = pbox(.06, .6, .2, PMAT.mane, 0, 1.78, .64, horse); mn.rotation.x = .55; const tl = new THREE.Mesh(new THREE.ConeGeometry(.09, .7, 6), PMAT.mane); tl.position.set(0, 1.05, -.85); tl.rotation.x = -.4; horse.add(tl); }""")
rep("""const lg = new THREE.Group(); lg.position.set(x, .92, z); horse.add(lg); pbox(.12, .92, .12, PMAT.horse, 0, -.46, 0, lg); P.hlegs.push(lg); }""",
"""const lg = new THREE.Group(); lg.position.set(x, .92, z); horse.add(lg); if (GFX.hi) bkMesh(bkG('hleg92', () => bkHorseLeg(.92)), PMAT.horse, lg); else pbox(.12, .92, .12, PMAT.horse, 0, -.46, 0, lg); P.hlegs.push(lg); }""")
# standing horses
rep("""function makeHorseStatic(k){ const g = new THREE.Group(), cm = mat(['#5a3a24', '#2a2220', '#8a6a4a', '#a8a39c'][k % 4], { roughness: .8 });
""", """function makeHorseStatic(k){ const g = new THREE.Group(), cm = mat(['#5a3a24', '#2a2220', '#8a6a4a', '#a8a39c'][k % 4], { roughness: .8 }); if (GFX.hi){ g.add(bkHorseMesh(['#5a3a24', '#2a2220', '#8a6a4a', '#a8a39c'][k % 4])); return g; }
""")
# Orlik: rounder legs and a horse's head
rep("""  add(new THREE.BoxGeometry(.24, .28, .66), HM.coat, 0, 1.98, 1.58, .95);""",
"""  if (GFX.hi){ const hg = bkG('ohead', () => { const h = bkHorseHead(); h.scale(1.12, 1.1, 1.14); return h; }); add(hg, bkVC(HM.coat), 0, 1.98, 1.58, .95); } else add(new THREE.BoxGeometry(.24, .28, .66), HM.coat, 0, 1.98, 1.58, .95);""")
rep("""    add(new THREE.BoxGeometry(.15, .62, .18), HM.coat, 0, -.3, 0, 0, lg); add(new THREE.BoxGeometry(.1, .5, .1), HM.coat, 0, -.85, 0, 0, lg); add(new THREE.BoxGeometry(.13, .1, .15), HM.hoof, 0, -1.1, .01, 0, lg); legs.push(lg); }""",
"""    if (GFX.hi) add(bkG('oleg', () => { const l = bkHorseLeg(1.15); l.scale(1.25, 1, 1.2); return l; }), bkVC(HM.coat), 0, 0, 0, 0, lg); else { add(new THREE.BoxGeometry(.15, .62, .18), HM.coat, 0, -.3, 0, 0, lg); add(new THREE.BoxGeometry(.1, .5, .1), HM.coat, 0, -.85, 0, 0, lg); add(new THREE.BoxGeometry(.13, .1, .15), HM.hoof, 0, -1.1, .01, 0, lg); } legs.push(lg); }""")

# ---- spruce tiers: jagged, drooping branch skirts in place of smooth cones (deterministic: the world's random stream is untouched)
rep("function spruce(x, z, H){", """function spruceTier(r, h, sd){ const g = new THREE.ConeGeometry(r, h, 16, 2), p = g.attributes.position, a = sd * 12.9898;
  for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rr = Math.hypot(x, z); if (rr < 1e-4) continue; const t = Math.atan2(z, x);
    if (y < -h * .49){ const k = 1 + .2 * Math.sin(t * 7 + a) + .12 * Math.sin(t * 13 + a * 1.7) + .07 * Math.sin(t * 23 + a * 2.3); p.setXYZ(i, x * k, y - h * .2 * Math.max(0, k - .75), z * k); }
    else if (Math.abs(y) < h * .01){ const k = .92 + .1 * Math.sin(t * 5 + a * .7); p.setXYZ(i, x * k, y - h * .05, z * k); } }
  g.computeVertexNormals(); return g; }
function spruce(x, z, H){""")
rep("const c = new THREE.ConeGeometry(r, h, 9); c.rotateY(rnd() * PI);", "const c = spruceTier(r, h, x * .37 + z * .71 + i); c.rotateY(rnd() * PI);")
rep("const s = new THREE.ConeGeometry(r * .7, h * .35, 9); s.translate(x, gy +", "const s = spruceTier(r * .72, h * .35, x * .37 + z * .71 + i); s.translate(x, gy +")
