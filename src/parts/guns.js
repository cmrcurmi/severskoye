/* ------------------------------------------------------------------ the guns: any field piece the Count walks up to can be laid and fired where he looks, and the gun case (O) gives him any firearm he likes
   CANNONS (base.html) holds every piece: { x, z, y, g }. A roundshot flies in an arc, bowls through what it meets and throws up earth where it lands. */
for (const [x, z] of FKR.guns) CANNONS.push({ x, z, y: FKR.H + 7.5 });
const CNN = { near: null, balls: [], ballM: mat('#1a1a1c', { roughness: .4, metalness: .6 }) };
const cnPos = c => { if (!c.g) return [c.x, c.y, c.z]; const v = new THREE.Vector3(); c.g.getWorldPosition(v); return [v.x, c.y, v.z]; };
hotspots.push({ pos: () => { if (mounted || BATTLE.on) return null; let b = null, bd = 3.4; for (const c of CANNONS){ if (Math.abs(c.x - px) > 4 || Math.abs(c.z - pz) > 4) continue; const l = Math.hypot(c.x - px, c.z - pz); if (l < bd && Math.abs(c.y - feetY) < 3.5){ bd = l; b = c; } } CNN.near = b; return b ? { x: b.x, y: b.y, z: b.z } : null; }, r: 3.2,
  label: 'Fire', title: () => CNN.near && (CNN.near.cd || 0) > 0 ? `The gunners are sponging out and ramming home (${Math.ceil(CNN.near.cd)} s)` : 'Lay the gun where you look, and fire', direct: () => cnFire(CNN.near) });
function cnFire(c){ if (!c || !cbFree()) return; if ((c.cd || 0) > 0){ toast('The piece is still being loaded.'); return; } if (typeof SPYM !== 'undefined' && SPYM.on){ toast('A spy does not announce himself with a field gun.'); return; }
  const dx = -Math.sin(yaw), dz = -Math.cos(yaw), el = clamp(pitch + .06, -.12, .5), [gx, gy, gz] = cnPos(c);
  if (c.g){ let pr = 0; for (let o = c.g.parent; o && o !== scene; o = o.parent) pr += o.rotation.y; c.g.rotation.y = Math.atan2(dx, dz) - pr; c.g.userData.dynamic = true; c.kick = .5; }
  const mx = c.x + dx * 2.2, mz = c.z + dz * 2.2, my = c.y + 1.15; c.cd = 7;
  SMOKE.puff(mx, my, mz, 12, dx * 3, dz * 3); SMOKE.flash(mx, my, mz); gunSound(1, 2, true); CB.shake = .7;
  const v = 165, b = { x: mx, y: my, z: mz, vx: dx * v * Math.cos(el), vy: v * Math.sin(el), vz: dz * v * Math.cos(el), t: 0, hit: new Set(), m: sph(.11, CNN.ballM, mx, my, mz, null, 8) };
  b.m.userData.dynamic = true; CNN.balls.push(b); cbAlarm(); }
function cnLand(b){ const x = b.x, z = b.z, y = floorH(x, z); SMOKE.puff(x, y + .4, z, 9, 0, 0); gunSound(1, Math.hypot(x - px, z - pz), true);
  for (const f of CB.f) if (f.st !== 'down' && !f.keep && Math.hypot(f.x - x, f.z - z) < 4.5) { CB.how = 'blast'; hurtF(f, 70 + 80 * (1 - Math.hypot(f.x - x, f.z - z) / 4.5), ME, { stagger: 1 }); CB.how = null; }
  if (Math.hypot(px - x, pz - z) < 4){ G.body.hp = Math.max(1, G.body.hp - 30); CB.shake = 1; toast('You stood too close to your own fall of shot.'); } }
ANIM.push(dt => { for (const c of CANNONS) if (c.cd > 0){ c.cd -= dt; if (c.g && c.kick > 0){ c.kick = Math.max(0, c.kick - dt); } }
  for (let i = CNN.balls.length - 1; i >= 0; i--){ const b = CNN.balls[i]; let gone = false; for (let s = 0; s < 4 && !gone; s++){ const h = dt / 4; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.vy -= 9.8 * h; b.t += h;
      for (const f of CB.f) if (f.st !== 'down' && !b.hit.has(f) && Math.abs(f.x - b.x) < 1.4 && Math.abs(f.z - b.z) < 1.4 && b.y > f.y - .2 && b.y < f.y + (f.h ? 3 : 2)){ b.hit.add(f); CB.how = 'blast'; hurtF(f, 240, ME, { stagger: 1 }); CB.how = null; b.vx *= .85; b.vz *= .85; }
      if (b.y <= floorH(b.x, b.z) || (b.t > .05 && agentBlocked(b.x, b.z, b.y - 1, .05)) || b.t > 6){ if (b.t <= 6) cnLand(b); gone = true; } }
    b.m.position.set(b.x, b.y, b.z); if (gone){ scene.remove(b.m); b.m.geometry.dispose(); CNN.balls.splice(i, 1); } } });
/* the gun case, on demand */
function gunCase(){ if (!cbFree()) return; if (typeof SPYM !== 'undefined' && SPYM.on){ toast('The agent carries what the agent carries.'); return; } if (G.captive){ toast('Your guns are at Severskoye, and you are not.'); return; }
  openNote({ title: 'The Gun Case', text: 'Mahogany, lined in green baize, carried by a footman who is never more than a whistle away. Choose what you will carry.', choices: () => GUNS.map(id => ({ label: `${ARMS[id].n}${ARMS[id].note ? ' — ' + ARMS[id].note : ''}${G.arms.gun === id ? ' (carried)' : ''}`, fn: () => { G.arms.gun = id; CB.load[id] = 0; CB.ammo[id] = ARMS[id].shots || 1; save(); setTimeout(() => gunHold(id), 50); toast(`The footman hands you ${ARMS[id].n.replace(/^An? /, 'the ').replace(/^A /, 'the ')}, loaded and primed.`); } })).concat(G.arms.gun ? [{ label: 'Carry no gun', fn: () => { gunHold(null); G.arms.gun = null; save(); } }] : []) }); }
addEventListener('keydown', e => { if (e.code === 'KeyO' && !e.repeat && cbFree()) gunCase(); });
