/* ------------------------------------------------------------------ playing the moment: any choice with odds that the Count could do with his own hands may be played instead of rolled
   Each such choice shows "Play it yourself" beside its odds. playKind(c) decides what kind of moment it is, from c.play ('fight' | 'sneak' | 'talk', or false) or from its words:
     fight: men appear round the Count (and his own, if the choice brings them), and it is won when they are down, lost if he falls or the time runs out;
     sneak: a lamp is lit some way off, sentries walk between, and it is won when he reaches it unseen;
     talk:  three exchanges with the man across the table; his manner tells which tone will move him.
   Whatever comes of it goes to fateResult, exactly as if the dice had been thrown, so every choice keeps its own consequences. Never offered in battle, as a spy, or in captivity. */
const PLAY = { on: false, kind: null, c: null, men: [], t: 0, lim: 0, goal: null, hp0: 100, prevFall: null };
function playKind(c){ if (!c || !c.risk || c.war || c.play === false) return null; if (c.play) return c.play.kind || c.play;
  const L = String(val(c.label)).replace(/<[^>]+>/g, '').toLowerCase();
  if (/^(leave|send|let them|hold the ramparts|ask for|beat the drums|wait for)/.test(L)) return null;
  if (/break|bayonet|charge|burn|raid|attack|fight|storm|ambush|lay the|ropes|wait in the dark|go out at|spurring|take the carts|seize|duel|sabre in hand/.test(L)) return 'fight';
  if (/quiet|auger|candle|spirit|count his horses|steal|slip |creep|bore |unseen|by night|papers|orders|counter-mine/.test(L)) return 'sneak';
  return 'talk'; }
const playOk = () => !BATTLE.on && !G.captive && !(typeof SPYM !== 'undefined' && SPYM.on) && !PLAY.on && started;
{ const st = document.createElement('style'); st.textContent = `.fplay{font-family:"Cormorant SC",serif;letter-spacing:.05em;padding:0 9px;border-radius:9px;background:#3a5a7a;color:#f0e8d0;cursor:pointer}.fplay:hover{background:#4a7aa0}
#playHud{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:6;pointer-events:none;font:italic 17px "Cormorant Garamond",Georgia,serif;color:#f4ead2;background:rgba(24,18,12,.72);border:1px solid #8a6a2c;padding:6px 16px;text-align:center;display:none}#playHud b{font-style:normal;font-family:"Cormorant SC",serif;letter-spacing:.06em;color:#e8c870}`; document.head.appendChild(st); }
const PHUD = document.createElement('div'); PHUD.id = 'playHud'; document.body.appendChild(PHUD);
{ const _rn = renderNote; renderNote = function(){ _rn(); const h = curNote; if (!h || !playOk()) return; const box = noteEl.querySelector('.nchoices');
    h.list.forEach((c, k) => { if (!playKind(c) || val(c.disabled)) return; const b = box.children[k]; if (!b || b.tagName !== 'BUTTON') return; const fz = b.querySelector('.fz') || b; const kind = playKind(c);
      fz.insertAdjacentHTML('beforeend', `<span class="fplay" data-k="${k}" title="${kind === 'fight' ? 'Fight it out yourself' : kind === 'sneak' ? 'Do it yourself, unseen' : 'Talk it through yourself'}">▶ Play it yourself</span>`); });
    box.querySelectorAll('.fplay').forEach(s => { const go = e => { e.stopPropagation(); e.preventDefault(); playStart(+s.dataset.k); }; s.addEventListener('click', go); s.addEventListener('pointerdown', e => e.stopPropagation()); }); }; }

function playStart(k){ const h = curNote, c = h && h.list[k]; if (!c || val(c.disabled) || !playOk()) return; const kind = playKind(c); if (!kind) return;
  const ctx = [val(h.title), val(h.text), val(c.label)].map(s => String(s || '').replace(/<[^>]+>/g, '')).join(' ').toLowerCase(), p = riskOf(c).p; closeNote(true);
  Object.assign(PLAY, { on: true, kind, c, men: [], t: 0, goal: null, hp0: G.body.hp, ctx, p });
  if (kind === 'talk') talkStart(); else { if (kind === 'fight') fightStart(); else sneakStart(); lockPointer(); } }
function playEnd(r, why){ if (!PLAY.on) return; const c = PLAY.c, kind = PLAY.kind; PLAY.on = false; PHUD.style.display = 'none'; if (kind === 'fight') CB.onFall = PLAY.prevFall; PLAY.prevFall = null;
  if (PLAY.goal){ scene.remove(PLAY.goal.g); PLAY.goal = null; } const men = PLAY.men; PLAY.men = []; setTimeout(() => men.forEach(f => { if (CB.f.includes(f)) dropFighter(f); }), kind === 'fight' ? 2500 : 600);
  if (why) toast(why); setTimeout(() => fateResult(c, r), kind === 'talk' ? 0 : 1200); }
const playFac = () => { const o = PLAY.c && typeof PLAY.c.play === 'object' ? PLAY.c.play : null; if (o && o.fac) return o.fac; const s = PLAY.ctx; return /pole|polish|lancer|uhlan|poniatowski|kremenki|medyn/.test(s) ? 'poles' : /wolf|outlaw|deserter|ataman|brotherhood|rebel|bandit|pugachev/.test(s) ? 'wolf' : 'french'; };
const playSpot = (r0, r1, a0 = rnd() * 6.3) => { for (let j = 0; j < 40; j++){ const a = a0 + j * 2.399, r = r0 + (r1 - r0) * ((j * .618) % 1), x = px + Math.sin(a) * r, z = pz + Math.cos(a) * r; if (!agentBlocked(x, z, feetY, .5) && Math.abs(floorH(x, z) - feetY) < 2.5) return [x, z]; } return null; };

/* ---- the fight ---- */
function fightStart(){ const fac = playFac(), p = PLAY.p, n = PLAY.c.play && PLAY.c.play.n || clamp(Math.round(2 + (1 - p) * 5), 2, 6), po = typeof PLAY.c.play === 'object' ? PLAY.c.play : {}, allies = po.allies !== undefined ? po.allies : /men|battalion|jäger|jager|cossack|sotnia|company|reserve|miners|sappers|the guard/.test(PLAY.ctx) ? clamp(Math.round(n * .6), 1, 4) : 0;
  const look = fac === 'poles' ? 'poles' : fac === 'wolf' ? 'wolf' : 'french', arm = k => fac === 'poles' ? (k % 2 ? 'lance' : 'briquet') : fac === 'wolf' ? (k % 2 ? 'club' : 'axe') : (k % 3 === 2 ? 'briquet' : 'bayonet'), a0 = yaw + PI + R(-.6, .6);
  for (let k = 0; k < n; k++){ const s = playSpot(9, 16, a0 + (k - n / 2) * .35); if (!s) continue; const off = k === 0 && fac !== 'wolf'; PLAY.men.push(mkFighter({ side: 'foe', look: off && fac === 'french' ? 'frOff' : look, arm: off && fac === 'french' ? 'epee' : arm(k), x: s[0], z: s[1], hp: off ? 110 : 85, skill: .38 + (1 - p) * .25, brave: true, name: off ? 'their officer' : 'one of them', ball: fac === 'french' && k % 3 === 1 ? 1 : 0 })); }
  for (let k = 0; k < allies; k++){ const s = playSpot(2, 5, yaw + (k - allies / 2) * .6); if (s) PLAY.men.push(mkFighter({ side: 'ally', look: 'cossack', arm: k % 2 ? 'lance' : 'briquet', x: s[0], z: s[1], hp: 110, skill: .55, brave: true, name: 'one of yours' })); }
  if (!PLAY.men.some(f => f.side === 'foe')){ PLAY.on = false; toast('There is no room here to play it out.'); return fateStrike(PLAY.c, PLAY.p); }
  if (!SABRE.drawn && !CB.hold && !mounted) toggleSabre();
  PLAY.lim = 100 + n * 10; PLAY.prevFall = CB.onFall; CB.onFall = () => { if (!PLAY.on) return false; G.body.hp = Math.max(G.body.hp, 18); CB.inv = 3; playEnd('lose', 'You go down in the mud, and they are over you.'); return true; };
  toast({ french: 'Blue coats and white cross-belts, coming on at the double.', poles: 'Lancers, and a man with a sabre shouting in Polish.', wolf: 'Men with axes and clubs come out of nowhere.' }[fac]); }
/* ---- the sneak ---- */
function sneakStart(){ const p = PLAY.p, ns = clamp(Math.round(2 + (1 - p) * 3), 2, 4), fac = playFac(), a0 = yaw; let gs = null; for (const r of [36, 30, 24, 18]){ gs = playSpot(r, r + 6, a0); if (gs) break; }
  if (!gs){ PLAY.on = false; toast('There is no room here to play it out.'); return fateStrike(PLAY.c, PLAY.p); }
  const g = new THREE.Group(); g.position.set(gs[0], floorH(gs[0], gs[1]), gs[1]); g.userData.dynamic = true; B(.12, 2.4, .12, M.darkwood, 0, 0, 0, g); const lmp = B(.36, .44, .36, mat('#ffe0a0', { emissive: '#ffb040', emissiveIntensity: 2 }), 0, 2.4, 0, g); B(.7, .45, .02, mat('#c83a2a', { side: THREE.DoubleSide }), .4, 2, 0, g); scene.add(g); PLAY.goal = { g, x: gs[0], z: gs[1], L: pointLight(gs[0], g.position.y + 2.6, gs[1], 1.2, 12, '#ffb860') };
  const mx = (px + gs[0]) / 2, mz = (pz + gs[1]) / 2, dx = gs[0] - px, dz = gs[1] - pz, dl = Math.hypot(dx, dz), sx = -dz / dl, sz = dx / dl, look = fac === 'poles' ? 'poles' : fac === 'wolf' ? 'wolf' : 'french';
  for (let k = 0; k < ns; k++){ const u = (k + 1) / (ns + 1), cx = px + dx * (.25 + u * .6), cz = pz + dz * (.25 + u * .6), w = 6 + (k % 2) * 3, pts = [[cx + sx * w, cz + sz * w], [cx - sx * w, cz - sz * w]].filter(q => !agentBlocked(q[0], q[1], feetY, .4)); if (pts.length < 2) pts.push([cx, cz]);
    PLAY.men.push(mkFighter({ side: 'foe', look, arm: fac === 'wolf' ? 'axe' : 'bayonet', x: pts[0][0], z: pts[0][1], hp: 85, skill: .4, calm: true, brave: true, brain: capBrain, pts, pi: k % 2, wait: R(0, 2), name: 'a sentry', rot: rnd() * 6 })); }
  PLAY.lim = 150; toast(G.cloak ? 'In the grey cloak you are nobody. Keep out of their eyes and reach the lamp.' : 'Reach the lamp without being seen. A cloak (P) would make you harder to see.'); }
ANIM.push(dt => { if (!PLAY.on || PLAY.kind === 'talk' || gamePaused() || noteOpen) return; PLAY.t += dt; const left = Math.max(0, PLAY.lim - PLAY.t), lbl = String(val(PLAY.c.label)).replace(/<[^>]+>/g, '');
  if (PLAY.kind === 'fight'){ const F = PLAY.men.filter(f => f.side === 'foe'), up = F.filter(alive).length; PHUD.style.display = 'block'; PHUD.innerHTML = `<b>Playing the moment</b> · ${lbl}<br>${up} still standing · ${Math.ceil(left)} s`;
    if (!up) return playEnd(G.body.hp >= PLAY.hp0 * .75 || PLAY.t < 45 ? 'triumph' : 'win', 'The last of them is down.'); if (left <= 0) return playEnd('lose', 'It has gone on too long: they draw off, and what they came for goes with them.'); return; }
  const g = PLAY.goal, d = Math.hypot(px - g.x, pz - g.z); PHUD.style.display = 'block'; PHUD.innerHTML = `<b>Playing the moment</b> · ${lbl}<br>Reach the lamp unseen · ${Math.round(d)} m · ${Math.ceil(left)} s`;
  if (d < 1.8) return playEnd(PLAY.t < 60 && !mounted ? 'triumph' : 'win', 'Done, and nobody the wiser.');
  if (left <= 0) return playEnd('lose', 'The light grows, and the chance is gone.');
  const sight = (G.cloak ? 6.5 : 10.5) * (mounted ? 1.6 : 1); for (const f of PLAY.men){ if (!f.calm || !alive(f)) continue; const fx = px - f.x, fz = pz - f.z, fd = Math.hypot(fx, fz); let da = Math.atan2(fx, fz) - f.rot; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (fd < 2.2 || (fd < sight && Math.abs(da) < .85)){ PLAY.men.forEach(m => { m.calm = false; }); say && f.g && say(f.g, { french: 'Qui vive!', poles: 'Stój! Kto idzie?', wolf: 'Hey! Who’s that?' }[playFac()] || 'Halt!', 3); return playEnd('lose', 'A shout, and a lantern swings round at you. You have been seen.'); } } });

/* ---- the talk ---- */
const TEMPER = {
  proud: { tells: ['He looks at you down the length of his nose.', 'He mentions his grandfather, who was at Poltava.', 'He waits to be spoken to first, and lets you notice that he waited.', 'He straightens a cuff that did not need it.'], best: 'flatter', ok: 'reason', bad: 'press' },
  shrewd: { tells: ['He has done the sum in his head before you finish speaking.', 'He listens with his eyes half closed, and misses nothing.', 'He asks what it will cost, and then what it will cost him.', 'He turns his glass slowly and does not drink.'], best: 'reason', ok: 'press', bad: 'jest' },
  afraid: { tells: ['His hands will not keep still.', 'He keeps looking at the door.', 'He agrees too quickly with the last thing anybody said.', 'There is sweat on his lip, and it is not warm.'], best: 'press', ok: 'flatter', bad: 'jest' },
  merry: { tells: ['He laughs before you have finished the sentence.', 'He has had a glass already, perhaps two.', 'He tells a story about a goat and a bishop.', 'He slaps the table at his own joke.'], best: 'jest', ok: 'flatter', bad: 'reason' } };
const TONES = { flatter: ['Flatter him', ['You tell him what all Kaluga says of him, and some things it ought to.', 'You admire his judgement, and leave room for him to use it.', 'You say that a man of his quality will see at once what lesser men miss.']],
  reason: ['Reason with him', ['You lay it out plainly: what is to be gained, and by whom, and when.', 'You give him the figures, and let him find the answer himself.', 'You show him the other road, and where it ends.']],
  press: ['Press him hard', ['You let him see what it will cost him to refuse, without saying it.', 'You lean across the table and lower your voice.', 'You mention, as if by chance, the names of men who refused.']],
  jest: ['Make a jest of it', ['You make him laugh at the French, and then at himself, and then he is yours.', 'You tell the one about the Marshal and the goose.', 'You treat it all as a fine joke between gentlemen.']] };
const REACT = { best: ['That moves him. You can see it land.', 'He sits back and nods, slowly.', 'Something in him gives way, and he smiles.'], ok: ['He hears you out. It neither wins nor loses him.', 'He takes it, and turns it over, and waits for more.', 'A nod, but a careful one.'], bad: ['That was the wrong note. His face shuts like a door.', 'He stiffens. You have lost ground.', 'He looks at you as if you had spat on the floor.'] };
function talkStart(){ const s = PLAY.ctx, keys = Object.keys(TEMPER); let tp = /prince|count|captain|colonel|marshal|general|officer|governor|bishop|baron/.test(s) ? (rnd() < .5 ? 'proud' : 'shrewd') : /sentry|peasant|guard|soldier|sergeant|corporal/.test(s) ? (rnd() < .5 ? 'afraid' : 'merry') : /merchant|trader|buy|roubles|sell|price|sazhen/.test(s) ? 'shrewd' : pick(keys); if (rnd() < .25) tp = pick(keys);
  Object.assign(PLAY, { tp, round: 0, score: 0, used: [] }); talkRound(); }
function talkRound(){ const T = TEMPER[PLAY.tp], lbl = String(val(PLAY.c.label)).replace(/<[^>]+>/g, ''), tell = (rnd() < .82 ? T : TEMPER[pick(Object.keys(TEMPER))]).tells.filter(x => !PLAY.used.includes(x)), tl = pick(tell.length ? tell : T.tells); PLAY.used.push(tl);
  openNote({ title: `Playing the moment: ${lbl}`, mustChoose: true, text: `<i>${PLAY.round === 0 ? 'You begin.' : PLAY.last}</i><br><br>${tl}<br><br><span style="opacity:.75">Exchange ${PLAY.round + 1} of 3. Read his manner, and choose how to answer it.</span>`,
    choices: () => Object.entries(TONES).map(([k, [label, lines]]) => ({ label, fn: () => { const T2 = TEMPER[PLAY.tp], q = k === T2.best ? 'best' : k === T2.ok ? 'ok' : k === T2.bad ? 'bad' : 'meh'; PLAY.score += { best: 2, ok: 1, meh: 0, bad: -1 }[q]; PLAY.last = `${pick(lines)} ${pick(REACT[q === 'meh' ? 'ok' : q])}`; PLAY.round++;
      if (PLAY.round < 3) setTimeout(talkRound, 30); else { const need = PLAY.p >= .6 ? 2 : PLAY.p >= .4 ? 3 : 4, r = PLAY.score >= 5 ? 'triumph' : PLAY.score >= need ? 'win' : 'lose'; setTimeout(() => { toast(PLAY.last); playEnd(r); }, 30); } } })) }); }
