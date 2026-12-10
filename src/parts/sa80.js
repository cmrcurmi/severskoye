/* ------------------------------------------------------------------ the SA80: an L85A2 rifle out of its century, at the user's wish
   9 takes it up or puts it away (F, Z or the gun case put it away too). Left button or X fires, K (or the right button) raises the SUSAT (4×) and K again lowers it, R reloads, V switches between R (single shots) and A (automatic).
   5.56 mm, a 30-round magazine and one in the chamber; about 650 rounds a minute on automatic. The magazines never run out, but each one must be changed:
   with a round still chambered it is a quick change (2.3 s, 30 + 1); empty, the bolt has locked back and the cocking handle must be pulled as well (3.1 s).
   It works anywhere the Count is in his own body: at home, below ground, on horseback, in battle (B in battle), as a captive. Not while another man is being played (SPYM) or in a cutscene.
   The view is a model in the camera (SA.g): the gun, the SUSAT, a gloved hand on the grip and one on the handguard, which goes to the magazine and the cocking handle to reload.
   Hits: the same people the other guns reach (foes in CB.f, the street crowd, actors, the household heads, field hands); in battle, the men of the battle (menNear, killMan).
   Spent cases fly out to the right and lie on the ground for a while; empty magazines drop at his feet. */
const SA = { out: false, mag: 30, ch: 1, mode: 'A', ads: 0, aim: false, trig: false, cd: 0, rl: null, kick: 0, bloom: 0, flash: 0, tip: false, fov0: 70, rec: 0 };
const saOK = () => started && !CINE.on && !CB.dying && !(typeof SPYM !== 'undefined' && SPYM.on) && (!BATTLE.on || (typeof faOn === 'function' && faOn()));
const saFree = () => saOK() && !noteOpen && !mapOpen && !ledgerOpen && !(typeof SCOPE !== 'undefined' && SCOPE.on);
{ /* ---- the model: metres, the bore along -z at y 0, the SUSAT's axis at y .085 ---- */
  const g = SA.g = new THREE.Group(), body = new THREE.Group(); g.add(body); SA.body = body;
  const blk = mat('#1b1c1d', { roughness: .55, metalness: .35 }), plas = mat('#141414', { roughness: .75, metalness: 0 }), dark = mat('#070707', { roughness: .9 }), park = mat('#2a2b2b', { roughness: .45, metalness: .6 }),
    rub = mat('#0d0d0d', { roughness: .95 }), glass = mat('#1a2a3a', { roughness: .05, metalness: .9 }), glove = mat('#2a221c', { roughness: .85 }), sleeve = mat('#1f3328', { roughness: .9 }), cuff = mat('#a8282a', { roughness: .8 });
  for (const m of [blk, plas, dark, park, rub, glass, glove, sleeve, cuff]) m.userData.noWear = true;
  const bx = (w, h, d, m, x, y, z, p = body, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; };
  const cy = (r0, r1, l, m, x, y, z, p = body, seg = 14) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, l, seg), m); o.rotation.x = PI / 2; o.position.set(x, y, z); p.add(o); return o; };
  /* the receiver, pressed steel, with the butt behind and below it */
  bx(.056, .075, .5, blk, 0, -.002, .15); bx(.05, .058, .2, blk, 0, -.066, .3); bx(.052, .13, .022, rub, 0, -.03, .405);
  bx(.058, .01, .48, park, 0, .037, .15); for (let i = 0; i < 9; i++) bx(.059, .004, .006, dark, 0, .02, .36 - i * .045);
  bx(.04, .018, .12, plas, 0, -.098, .32, body, -.12); /* the lower edge of the butt sweeping up */
  bx(.004, .022, .09, dark, .029, .006, .175); SA.port = new THREE.Vector3(.04, .006, .175); /* the ejection port, right side */
  const cockP = new THREE.Group(); cockP.position.set(.03, .018, .06); body.add(cockP); SA.cock = cockP; cy(.007, .007, .03, park, .012, 0, 0, cockP, 8).rotation.set(0, 0, PI / 2); bx(.01, .012, .016, park, .026, 0, 0, cockP);
  bx(.002, .01, .11, dark, .0285, .018, .08); /* the slot it runs in */
  /* magazine well, the magazine (STANAG, thirty rounds, curving forward) */
  bx(.034, .03, .085, blk, 0, -.052, .135);
  const mag = SA.magM = new THREE.Group(); mag.position.set(0, -.066, .135); body.add(mag);
  for (let i = 0; i < 5; i++){ const a = i * .07, s = bx(.024, .042, .066, park, 0, -.02 - i * .04, -i * i * .0028 - i * .004, mag, -a); } bx(.026, .012, .07, plas, 0, -.215, -.07, mag, -.32);
  bx(.006, .01, .012, park, -.03, -.045, .1); /* the magazine release */ bx(.004, .014, .02, park, -.03, -.03, .065); /* the bolt release */
  /* the pistol grip, the big trigger guard, the trigger, the selector, the cross-bolt safety */
  bx(.03, .11, .042, plas, 0, -.085, .055, body, -.32); for (let i = 0; i < 4; i++) bx(.031, .004, .036, dark, 0, -.06 - i * .022, .047 + i * .007, body, -.32);
  bx(.018, .006, .1, blk, 0, -.098, -.02); bx(.018, .06, .008, blk, 0, -.07, -.068); bx(.006, .03, .006, park, 0, -.06, -.005, body, .3);
  bx(.006, .016, .022, park, -.031, -.02, .02); cy(.0055, .0055, .064, park, 0, -.02, .04, body, 8).rotation.set(0, 0, PI / 2);
  /* the handguard, ribbed and vented, and the barrel and bird-cage flash hider */
  bx(.064, .07, .23, plas, 0, -.008, -.185); for (let i = 0; i < 7; i++){ bx(.065, .008, .014, dark, 0, -.02, -.1 - i * .028); bx(.065, .008, .014, dark, 0, .005, -.1 - i * .028); }
  bx(.05, .04, .03, blk, 0, .0, -.31); cy(.009, .009, .07, park, 0, 0, -.33); const fh = cy(.0115, .0115, .055, blk, 0, 0, -.385);
  for (let i = 0; i < 4; i++) bx(.024, .003, .03, dark, 0, 0, -.392, body, 0, 0, i * PI / 4);
  bx(.008, .02, .012, park, 0, -.04, -.31); bx(.006, .015, .03, park, 0, .028, -.3); /* sling loop, gas plug */
  SA.muzzle = new THREE.Vector3(0, 0, -.415);
  /* the SUSAT on its mount: the 4× sight of the British infantry, rubber eyepiece behind, a pointer inside */
  bx(.03, .02, .12, blk, 0, .052, .085); cy(.022, .022, .13, blk, 0, .085, .07); cy(.027, .024, .035, blk, 0, .085, -.005); cy(.025, .025, .04, rub, 0, .085, .155);
  const lensF = new THREE.Mesh(new THREE.CircleGeometry(.023, 16), glass); lensF.position.set(0, .085, -.0235); lensF.rotation.y = PI; body.add(lensF);
  bx(.006, .016, .012, blk, 0, .115, .02); bx(.016, .006, .025, blk, 0, .112, .12); cy(.008, .008, .014, park, .025, .085, .07).rotation.set(0, 0, PI / 2); cy(.008, .008, .014, park, 0, .108, .07).rotation.set(0, 0, 0);
  /* the hands: gloved, in the sleeves of the Count's coat with its red cuffs */
  const hand = (x, y, z) => { const h = new THREE.Group(); h.position.set(x, y, z); body.add(h); const p = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 9), glove); p.scale.set(.85, 1.15, 1.25); h.add(p);
    for (let i = 0; i < 4; i++){ const f = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .06, 6), glove); f.position.set(-.022 + i * .0145, -.02, -.035); f.rotation.x = 1.3; h.add(f); }
    const th = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .05, 6), glove); th.position.set(-.035, .01, -.02); th.rotation.set(1, 0, .6); h.add(th);
    const cf = new THREE.Mesh(new THREE.CylinderGeometry(.05, .052, .05, 12), cuff); cf.position.set(0, -.02, .06); cf.rotation.x = 1.25; h.add(cf);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(.052, .065, .5, 12), sleeve); sl.position.set(0, -.12, .3); sl.rotation.x = 1.1; h.add(sl); return h; };
  SA.rh = hand(.004, -.1, .06); SA.rh.rotation.set(-.3, 0, 0); SA.lh = hand(-.004, -.05, -.17); SA.lh.rotation.set(-.2, 0, .2); SA.lh0 = SA.lh.position.clone();
  /* the flash: a four-pointed star of light at the muzzle */
  const ft = canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(.25, 'rgba(255,200,90,.9)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = gr; c.beginPath(); for (let i = 0; i < 8; i++){ const a = i * PI / 4, r = i % 2 ? 9 : 32; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.fill(); });
  const fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  SA.fl = new THREE.Group(); SA.fl.position.copy(SA.muzzle); body.add(SA.fl); for (const r of [0, PI / 2]){ const q = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), fm); q.rotation.z = r; SA.fl.add(q); } const side = new THREE.Mesh(new THREE.PlaneGeometry(.22, .07), fm); side.rotation.y = PI / 2; side.position.z = -.06; SA.fl.add(side); SA.fl.visible = false;
  g.traverse(o => { o.userData.dynamic = true; o.frustumCulled = false; if (o.isMesh) o.castShadow = false; }); g.visible = false; camera.add(g);
  /* the world's share of it: brass cases, dropped magazines, dust where the rounds strike */
  const brass = mat('#c89a3a', { roughness: .3, metalness: .9 }); brass.userData.noWear = true; const cg = new THREE.CylinderGeometry(.0048, .0048, .045, 6);
  SA.cases = []; for (let i = 0; i < 60; i++){ const m = new THREE.Mesh(cg, brass); m.visible = false; m.userData.dynamic = true; scene.add(m); SA.cases.push({ m, v: new THREE.Vector3(), t: 0, rest: false, s: new THREE.Vector3() }); } SA.ci = 0;
  SA.drops = []; for (let i = 0; i < 6; i++){ const m = mag.clone(); m.visible = false; m.traverse(o => o.userData.dynamic = true); scene.add(m); SA.drops.push({ m, v: new THREE.Vector3(), t: 0, rest: false }); } SA.di = 0; }

/* ---- the sight picture: the SUSAT's black ring and its pointer, a post from below with a lit tip ---- */
{ const st = document.createElement('style'); st.textContent = '#susat{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 0,rgba(0,0,0,0) 37vh,rgba(0,0,0,.55) 38.5vh,#000 40vh)}#susat:before{content:"";position:absolute;left:50%;top:50%;width:1.1vh;height:38vh;margin-left:-.55vh;background:linear-gradient(#111,#000);clip-path:polygon(50% 0,100% 6%,100% 100%,0 100%,0 6%)}#susat:after{content:"";position:absolute;left:50%;top:50%;width:.7vh;height:.7vh;margin:-.35vh 0 0 -.35vh;border-radius:50%;background:#ff8a2a;box-shadow:0 0 .6vh #ff8a2a}#saHud{position:absolute;right:26px;bottom:200px;font-family:"Cormorant SC",serif;color:#f3e7cb;text-shadow:0 1px 3px #000;font-size:17px;letter-spacing:.06em;text-align:right;display:none}#saHud b{font-size:24px;font-family:Georgia,serif}#saHud i{display:block;font-size:13px;color:#e0cfa4;font-style:normal}';
  document.head.appendChild(st); SA.ov = document.createElement('div'); SA.ov.id = 'susat'; hud.appendChild(SA.ov); SA.hud = document.createElement('div'); SA.hud.id = 'saHud'; hud.appendChild(SA.hud); }

/* ---- sounds: the report, and the small sounds of the mechanism ---- */
function saNoise(len){ const b = actx.createBuffer(1, Math.ceil(actx.sampleRate * len), actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = actx.createBufferSource(); s.buffer = b; return s; }
function saSnd(kind){ if (!soundOn || !ensureAudio()) return; const t0 = actx.currentTime, out = actx.createGain(); out.connect(master);
  const burst = (at, len, f, q, v, type = 'bandpass') => { const s = saNoise(len), fl = actx.createBiquadFilter(), gn = actx.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); fl.connect(gn); gn.connect(out); gn.gain.setValueAtTime(v, t0 + at); gn.gain.exponentialRampToValueAtTime(.001, t0 + at + len); s.start(t0 + at); s.stop(t0 + at + len + .02); };
  if (kind === 'shot'){ burst(0, .05, 2600, .5, 1.1, 'highpass'); burst(0, .14, 900, .7, .9); burst(.01, .55, 380, .6, .35, 'lowpass');
    const o = actx.createOscillator(), gn = actx.createGain(); o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(40, t0 + .14); o.connect(gn); gn.connect(out); gn.gain.setValueAtTime(.9, t0); gn.gain.exponentialRampToValueAtTime(.001, t0 + .16); o.start(t0); o.stop(t0 + .18);
    burst(.06, .08, 4200, 3, .08); /* the bolt carrier going home */ }
  else if (kind === 'dry'){ burst(0, .02, 3200, 4, .35); }
  else if (kind === 'out'){ burst(0, .02, 2800, 5, .4); burst(.06, .05, 1200, 3, .3); }
  else if (kind === 'in'){ burst(0, .03, 1800, 4, .5); burst(.035, .02, 3000, 5, .4); }
  else if (kind === 'cock'){ burst(0, .05, 1500, 3, .45); burst(.14, .04, 2400, 4, .5); }
  else if (kind === 'sel'){ burst(0, .015, 3500, 6, .3); }
  else if (kind === 'case'){ burst(0, .03, 5200 + Math.random() * 1500, 8, .05); } }

/* ---- taking it up and putting it away ---- */
function saTake(on){ if (on && !saOK()) return; SA.out = !!on; SA.aim = SA.trig = false; if (on){ if (SABRE.drawn) toggleSabre(); if (CB.hold) gunHold(null); saSnd('cock');
    if (!SA.tip){ SA.tip = true; toast('The SA80. <b>Click</b> or <b>X</b> fires · <b>K</b> (or the right button) the SUSAT sight · <b>R</b> reloads · <b>V</b> single shots or automatic · <b>9</b> puts it away.'); } }
  else if (SA.rl){ SA.rl = null; SA.mag = 30; SA.magM.visible = true; } }
{ const _ts = toggleSabre; toggleSabre = function(){ _ts(); if (SABRE.drawn && SA.out) saTake(false); }; }
{ const _gh = gunHold; gunHold = function(id){ if (id && SA.out) saTake(false); return _gh(id); }; }
function saReload(){ if (SA.rl || SA.mag === 30) return; const empty = SA.ch === 0; SA.rl = { u: 0, d: empty ? 3.1 : 2.3, empty, out: false, in: false, cocked: false }; SA.trig = false; }

/* ---- the shot ---- */
const saV = new THREE.Vector3(), saQ = new THREE.Quaternion();
function saFire(){ if (SA.rl || SA.cd > 0) return; if (!SA.ch){ saSnd('dry'); SA.trig = false; CB.nameT = 1; if (!SA.dryTip){ SA.dryTip = true; toast('Click. The bolt has locked back on an empty magazine: <b>R</b> to change it.'); } return; }
  SA.ch = 0; if (SA.mag > 0){ SA.mag--; SA.ch = 1; } SA.cd = 60 / 650; SA.flash = .05; SA.kick = 1; saSnd('shot'); if (typeof cbAlarm === 'function') cbAlarm();
  const mv = BATTLE.on ? (FA.v || 0) : (CB.v || 0), aimed = SA.ads > .8, sp = (aimed ? .0011 : .016) + (mv > 1 ? (aimed ? .004 : .012) : 0) + SA.bloom * (aimed ? .25 : 1);
  SA.bloom = Math.min(.03, SA.bloom + (SA.mode === 'A' ? .0035 : .0015));
  const a = yaw + (Math.random() - .5) * 2 * sp * (mounted ? 1.6 : 1), p = pitch + (Math.random() - .5) * 2 * sp * (mounted ? 1.6 : 1), d = [-Math.sin(a) * Math.cos(p), Math.sin(p), -Math.cos(a) * Math.cos(p)];
  /* the muzzle climbs, a little to one side: the shooter's own recoil, which he must hold down */
  const rk = aimed ? .0045 : .009; pitch = Math.min(1.45, pitch + rk * (SA.mode === 'A' ? 1 : .7)); yaw += (Math.random() - .35) * rk * .5; SA.rec += rk;
  /* the case: out of the port on the right, forward and up */
  { SA.g.updateMatrixWorld(true); const c = SA.cases[SA.ci++ % SA.cases.length]; c.m.position.copy(SA.port).applyMatrix4(SA.body.matrixWorld); camera.getWorldQuaternion(saQ);
    c.v.set(2.4 + Math.random(), 1.6 + Math.random() * .8, -.4 + Math.random() * .5).applyQuaternion(saQ); c.t = 0; c.rest = false; c.m.visible = true; c.s.set(Math.random() * 20, Math.random() * 20, Math.random() * 20); }
  if (BATTLE.on) return saBattleHit(d);
  const o = [px, camY, pz]; let best = null, bl = 600;
  const test = (x, y, z, r, h, v) => { const hl = Math.hypot(d[0], d[2]), s = ((x - o[0]) * d[0] + (z - o[2]) * d[2]) / (hl * hl || 1); if (s < .3 || s > bl) return; const ex = o[0] + d[0] * s - x, ez = o[2] + d[2] * s - z, ey = o[1] + d[1] * s - y; if (Math.hypot(ex, ez) < r && ey > -.1 && ey < h){ bl = s; best = v; best.ey = ey; } };
  for (const f of CB.f) if (f.side === 'foe' && f.st !== 'down') test(f.x, f.y, f.z, f.h ? .5 : .3, f.h ? 2.9 : 1.9, { f, horse: !!f.h });
  if (FOLK.crowd.legs.visible) for (const f of FOLK.list) if (!f.down && !f.away) test(f.q.x, f.q.y, f.q.z, .28, 1.85, { folk: f });
  if (typeof ACT === 'object') for (const q of ACT.list) if (!q.fell && !q.dead && !q.child && !q.held && q.g && q.g.visible !== false) test(q.x, q.y || floorH(q.x, q.z), q.z, .28, 1.8, { act: q });
  peasants.forEach((q, i) => { if (q.g.visible && !['away', 'gone', 'down', 'held', 'acted'].includes(q.state) && !G.hh[i].gone && !G.hh[i].wounded) test(q.x, floorH(q.x, q.z), q.z, .28, 1.8, { hh: q }); });
  if (typeof WORK === 'object') for (const g of WORK.groups) if (g.on) for (const H of g.parts) if (H instanceof Hands) for (const q of H.p) if (!q.hide) test(q.x, floorH(q.x, q.z), q.z, .28, 1.8, { hand: q, H });
  /* the round flies until it meets a wall or the ground */
  let hit = null; for (let s = .5; s < bl; s += s < 40 ? .35 : 1){ const x = o[0] + d[0] * s, y = o[1] + d[1] * s, z = o[2] + d[2] * s; if (agentBlocked(x, z, y - 1, .02) || y < floorH(x, z)){ hit = [x, y, z]; best = null; break; } if (s > 600) break; }
  if (hit){ SMOKE.puff(hit[0], Math.max(hit[1], floorH(hit[0], hit[2])), hit[2], 1, 0, 0); return; }
  if (!best) return;
  if (best.folk) woundFolk(best.folk); else if (best.act) actStruck(best.act, 'ball'); else if (best.hh) actStruck(promote({ k: 'hh', p: best.hh }), 'ball'); else if (best.hand) handShot(best.hand, best.H);
  else if (best.f){ const head = !best.horse && best.ey > 1.5; CB.how = 'ball'; hurtF(best.f, head ? 300 : R(48, 72), ME, { stagger: .9 }); CB.how = null; } }
function saBattleHit(d){ const L = BATTLE.lord, eye = camera.position.y, dx = d[0], dz = d[2], hl = Math.hypot(dx, dz), ux = dx / hl, uz = dz / hl, tp = d[1] / hl; let best = null, bs = 1e9;
  for (const v of menNear(L.cx, L.cz, 450)){ const vx = v.q.x - L.cx, vz = v.q.z - L.cz, along = vx * ux + vz * uz; if (along < 1) continue; const off = Math.abs(vx * uz - vz * ux), w = v.u.T.horse ? .9 : .4;
    if (off < w + along * .0015 && along < bs){ const ty = FH(v.q.x, v.q.z) + (v.u.T.horse ? 1.9 : 1.1), py = eye + tp * along; if (Math.abs(py - ty) < (v.u.T.horse ? 1.2 : .95) + along * .002){ bs = along; best = v; } } }
  if (!best) return; if (rnd() < clamp(1 - bs / 900, .5, .97)){ killMan(best.u, best.m); if (rnd() < .12) bSay(`The Count’s strange rifle drops a man of ${best.u.name} at ${Math.round(bs)} paces.`); } }

/* ---- input: before anything else hears it, while the rifle is out ---- */
addEventListener('keydown', e => { if (e.repeat){ if (SA.out && ['KeyX', 'KeyR', 'KeyV', 'KeyK', 'Digit9'].includes(e.code)) e.stopImmediatePropagation(); return; }
  if (e.code === 'Digit9' && saFree()){ e.stopImmediatePropagation(); saTake(!SA.out); return; }
  if (!SA.out || !saFree()) return;
  if (e.code === 'KeyK'){ e.stopImmediatePropagation(); SA.aim = !SA.aim; }
  else if (e.code === 'KeyR'){ e.stopImmediatePropagation(); saReload(); }
  else if (e.code === 'KeyV'){ e.stopImmediatePropagation(); SA.mode = SA.mode === 'A' ? 'R' : 'A'; saSnd('sel'); CB.nameT = 1.5; }
  else if (e.code === 'KeyX'){ e.stopImmediatePropagation(); SA.trig = true; saFire(); } }, true);
addEventListener('keyup', e => { if (e.code === 'KeyX' && SA.out) SA.trig = false; }, true);
addEventListener('mousedown', e => { if (!SA.out || !saFree() || document.pointerLockElement !== canvas) return; if (e.button === 0){ e.stopImmediatePropagation(); SA.trig = true; saFire(); } else if (e.button === 2){ e.stopImmediatePropagation(); SA.aim = true; SA.rmb = true; } }, true);
addEventListener('mouseup', e => { if (e.button === 0) SA.trig = false; else if (e.button === 2 && SA.rmb) { SA.aim = false; SA.rmb = false; } }, true);
document.addEventListener('mousemove', e => { if (SA.ads <= .01 || document.pointerLockElement !== canvas || (typeof SCOPE !== 'undefined' && SCOPE.on)) return; const k = camera.fov / 70 - 1; yaw -= e.movementX * .0022 * k; pitch -= e.movementY * .0022 * k; });
if (isTouch){ for (const [id, txt, b, dn, up] of [['saBtn', 'SA80', 580, () => saTake(!SA.out), null], ['saFire', 'Fire', 670, () => { if (SA.out){ SA.trig = true; saFire(); } }, () => { SA.trig = false; }], ['saRl', 'Reload', 760, () => { if (SA.out) saReload(); }, null], ['saAim', 'Sight', 850, () => { SA.aim = !SA.aim; }, null]]){
  const d = document.createElement('button'); d.id = id; d.textContent = txt; d.style.cssText = `position:absolute;right:26px;bottom:${b}px;width:72px;height:72px;border-radius:50%;background:rgba(20,16,14,.6);color:var(--ink);border:1px solid rgba(201,162,74,.8);font-size:14px;pointer-events:auto`; hud.appendChild(d); d.addEventListener('touchstart', e => { e.preventDefault(); dn(); }); if (up) d.addEventListener('touchend', up); } }

/* ---- every frame: fire, reload, the sight, the pose of the gun and hands, brass and magazines ---- */
const eio2 = u => u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2, sm2 = (a, b, u) => { const k = clamp((u - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
ANIM.push(dt => { dt = Math.min(dt, .05);
  if (SA.out && !saOK()){ SA.g.visible = false; SA.ov.style.opacity = 0; SA.hud.style.display = 'none'; if (SA.ads > 0){ SA.ads = 0; camera.fov = SA.fov0; camera.updateProjectionMatrix(); } if (!started || (typeof SPYM !== 'undefined' && SPYM.on)) saTake(false); }
  else if (SA.out){
    if (SA.cd > 0) SA.cd -= dt; if (SA.trig && SA.mode === 'A' && SA.cd <= 0 && saFree()) saFire();
    SA.bloom = Math.max(0, SA.bloom - dt * (SA.trig ? .01 : .05)); SA.kick = Math.max(0, SA.kick - dt * 14); SA.flash -= dt; SA.fl.visible = SA.flash > 0; if (SA.fl.visible) SA.fl.rotation.z = Math.random() * 3;
    /* the eye brings the climb back down a little when the trigger is let go */
    if (!SA.trig && SA.rec > 0){ const b = Math.min(SA.rec, dt * .05); pitch -= b * .6; SA.rec -= b; } if (SA.trig) SA.rec = Math.min(SA.rec, .08);
    /* the sight */
    const wantAds = SA.aim && !SA.rl && saFree(); if (SA.ads === 0 && wantAds) SA.fov0 = camera.fov; SA.ads = clamp(SA.ads + (wantAds ? dt * 5 : -dt * 6), 0, 1);
    if (SA.ads > 0 || camera.fov !== SA.fov0){ const f = SA.fov0 + (19.9 - SA.fov0) * eio2(sm2(.15, 1, SA.ads)); if (Math.abs(camera.fov - f) > .01){ camera.fov = f; camera.updateProjectionMatrix(); } }
    SA.ov.style.opacity = sm2(.75, .95, SA.ads); SA.g.visible = SA.ads < .93;
    /* the reload: the hand to the magazine, out, a fresh one in, and if the bolt is back the hand over to the cocking handle */
    let roll = 0, dip = 0, lh = SA.lh0.clone(), cockX = 0; SA.magM.visible = true;
    if (SA.rl){ const R2 = SA.rl; R2.u += dt / R2.d; const u = R2.u, k = R2.empty ? .74 : 1, U = u / k;
      roll = sm2(0, .14, u) * (1 - sm2(.88, 1, u)); dip = roll;
      if (U < .2) lh.lerp(new THREE.Vector3(-.03, -.14, .12), sm2(.04, .18, U));
      else if (U < .34){ lh.set(-.03, -.14, .12); if (!R2.out && U > .22){ R2.out = true; saSnd('out'); const D = SA.drops[SA.di++ % SA.drops.length]; SA.g.updateMatrixWorld(true); SA.magM.getWorldPosition(D.m.position); SA.magM.getWorldQuaternion(D.m.quaternion); camera.getWorldQuaternion(saQ); D.v.set(-.2, -.6, 0).applyQuaternion(saQ); D.t = 0; D.rest = false; D.m.visible = true; } }
      if (U >= .22 && U < .78) SA.magM.visible = false;
      if (U >= .34 && U < .62){ const w = sm2(.34, .62, U); lh.set(-.03 - Math.sin(w * PI) * .06, -.14 - Math.sin(w * PI) * .22, .12 + Math.sin(w * PI) * .05); }
      if (U >= .62 && U < .9){ const w = sm2(.62, .82, U); lh.set(-.03, -.26 + w * .12, .14); SA.magM.visible = true; SA.magM.position.y = -.066 - (1 - w) * .12; if (!R2.in && U > .8){ R2.in = true; saSnd('in'); } }
      if (U >= .9 && U <= 1){ SA.magM.position.y = -.066; lh.lerp(SA.lh0, sm2(.9, 1, U)); }
      if (R2.empty && u > k){ const w = (u - k) / (1 - k); lh.set(.06 * sm2(0, .3, w), .03, .08 + sm2(.35, .6, w) * .09 * (1 - sm2(.65, .8, w))); cockX = sm2(.35, .6, w) * (1 - sm2(.6, .7, w)); if (!R2.cocked && w > .5){ R2.cocked = true; saSnd('cock'); } if (w > .8) lh.lerp(SA.lh0, sm2(.8, 1, w)); }
      if (u >= 1){ SA.mag = 30; SA.ch = 1; SA.rl = null; SA.magM.position.y = -.066; } }
    else SA.magM.position.y = -.066;
    SA.lh.position.copy(lh); SA.cock.position.z = .06 + cockX * .08 + (SA.ch ? 0 : .0);
    /* the pose: easy at the hip, up to the eye, kicked back by each round */
    const a = eio2(SA.ads), sw = Math.sin(t * 1.3) * .004 * (1 - a * .8), sw2 = Math.cos(t * 1.05) * .003 * (1 - a * .8), mvb = (CB.v > .5 || (BATTLE.on && FA.v > .5)) ? Math.sin(bob) * .012 * (1 - a * .7) : 0, kk = SA.kick;
    SA.g.position.set(.15 * (1 - a) + sw2 + roll * .03, -.19 * (1 - a) - .085 * a + sw + mvb - dip * .07, -.52 * (1 - a) - .36 * a + kk * .045);
    SA.g.rotation.set(.03 * (1 - a) + kk * .05 + dip * .15, .05 * (1 - a), roll * .55 + kk * (Math.random() - .5) * .02);
    /* the counter */
    const tx = `L85A2 · <b>${SA.rl ? '–' : SA.mag}</b> + ${SA.ch} · ${SA.mode === 'A' ? 'automatic' : 'single shots'}${SA.rl ? '<i>reloading</i>' : !SA.ch ? '<i>empty: R</i>' : ''}`; if (SA.hudT !== tx){ SA.hudT = tx; SA.hud.innerHTML = tx; } SA.hud.style.display = ''; }
  else { SA.g.visible = false; SA.ov.style.opacity = 0; SA.hud.style.display = 'none'; if (SA.ads > 0){ SA.ads = 0; camera.fov = SA.fov0; camera.updateProjectionMatrix(); } }
  /* brass and magazines in the world */
  const flo = (x, z) => BATTLE.on ? FH(x, z) : floorH(x, z);
  for (const c of SA.cases){ if (!c.m.visible) continue; c.t += dt; if (!c.rest){ c.v.y -= 9.8 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.s.x * dt; c.m.rotation.z += c.s.z * dt; const f = flo(c.m.position.x, c.m.position.z) + .005; if (c.m.position.y < f){ c.m.position.y = f; if (c.v.y < -1.2){ c.v.y *= -.3; c.v.x *= .5; c.v.z *= .5; if (c.t < 2) saSnd('case'); } else { c.rest = true; c.m.rotation.set(PI / 2, Math.random() * 6, 0); } } } if (c.t > 25) c.m.visible = false; }
  for (const D of SA.drops){ if (!D.m.visible) continue; D.t += dt; if (!D.rest){ D.v.y -= 9.8 * dt; D.m.position.addScaledVector(D.v, dt); const f = flo(D.m.position.x, D.m.position.z) + .02; if (D.m.position.y < f){ D.m.position.y = f; D.rest = true; D.m.rotation.set(PI / 2, Math.random() * 6, 0); saSnd('in'); } } if (D.t > 40) D.m.visible = false; } });
/* ---- the gun case (O) offers it too, at the top ---- */
{ const _gc = gunCase; gunCase = function(){ const _on = openNote; openNote = function(h){ openNote = _on; const c = h.choices; h.choices = () => [{ label: `The SA80 (L85A2), with the SUSAT — 5.56 mm, thirty rounds, single shots or automatic${SA.out ? ' (in your hands)' : ''}`, fn: () => { setTimeout(() => saTake(true), 50); toast('The footman hands you the SA80 and a bandolier of magazines that never empties. He does not ask where it came from.'); } }, ...c()]; return _on(h); }; try { _gc(); } finally { openNote = _on; } }; }
