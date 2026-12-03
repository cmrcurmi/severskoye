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
rep("px = clampN(px, -895, 430); pz = clampN(pz, -430, 645);","px = clampN(px, -900, 1000); pz = clampN(pz, -960, 650);")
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
  ['The Frontier', null], ['The North Redoubt', -23.1, -278.3, yawTo(.17, -.985)], ['The Kamenka Redoubt', -97.5, 296, yawTo(-.974, .224)], ['The Medyn Road Redoubt', 437.3, 56.7, yawTo(.983, .181)], ['The Ugra Valley', -175, -165, yawTo(-1, -1)],
  ['Before the Wolf\\u2019s Nest', -540, 288, yawTo(-140, 142)], ['Before Dobroye (the French)', 40, -520, yawTo(0, -1)], ['Before Kremenki (the Poles)', 540, 120, yawTo(1, 0)],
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
  horse.g.position.set(spot[0], 0, spot[1]); horse.g.rotation.y = yaw + PI; mount();
}
function dismount(stay){
""")
rep("Mount or dismount Orlik, the Count’s horse, who waits in the stable yard", "Call Orlik, the Count’s horse, to you and mount, wherever you are out of doors; again to dismount")
rep('<button id="sabreBtn">Sabre</button>', '<button id="horseBtn">Horse</button><button id="sabreBtn">Sabre</button>')
rep("$('sabreBtn').addEventListener('click',", "$('horseBtn').addEventListener('click', () => { if (!started || mapOpen || ledgerOpen) return; if (mounted) dismount(); else callHorse(); });\n$('sabreBtn').addEventListener('click',")
