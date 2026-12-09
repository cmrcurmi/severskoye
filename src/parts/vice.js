/* ------------------------------------------------------------------ what a count does of an evening: drinks (comma) and smokes (full stop)
   G.vice (market.js): stocks of vodka, wine, champagne, tobacco and cigars, whether he owns a pipe, how drunk he is (0 to 10) and how long the pipe has left.
   Drink sways and blurs the picture and makes the feet wander; past 8 he goes down where he stands and wakes at home with a head. Drunk in the street is a scandal. */
const VICE = { blur: -1, puffT: 0, hic: 0 };
const DRUNKW = ['A warmth goes down to the boots.', 'The world is a friendlier place, and slightly further away.', 'Everything is very funny, and some of it is true.', 'The floor has opinions.', 'You are perfectly sober. You say so to a post.'];
function vDrink(kind){ const v = ensureVice(); if (G.captive || (typeof SPYM !== 'undefined' && SPYM.on)) return toast('Not now.'); const k = kind || (v.vod > 0 ? 'vod' : v.wine > 0 ? 'wine' : v.champ > 0 ? 'champ' : null);
  if (!k || !(v[k] > 0) && !kind) return toast('The flask is empty. Depré in the trading rows sells wine and vodka, and so does any tavern.');
  if (!kind) v[k]--; v.drunk = clamp(v.drunk + { vod: 1.3, wine: .9, champ: .7, toast: .7 }[k] || 1, 0, 10); G.body.hp = Math.min(100, G.body.hp + 2); cbTone([[300, 180, .6], [240, 150, .4]], .25, .05, 'sine');
  toast(`${{ vod: 'A glass of vodka from the flask, in one, as it is meant to be drunk.', wine: 'A long pull of Crimean red from the bottle.', champ: 'Clicquot, from the neck. It goes up your nose.', toast: 'The glass goes up, and down, and over your shoulder.' }[k]} ${DRUNKW[Math.min(4, Math.floor(v.drunk / 2))]}`);
  if (v.drunk >= 4 && ['market', 'village', 'street', 'avenue', 'quarter', 'town'].includes(curZone) && G.vice.seen !== G.day){ G.vice.seen = G.day; try { const s = ensureSoc(); s.scandal = clamp((s.scandal || 0) + 3, 0, 100); s.rep = clamp(s.rep - 1, 0, 100); } catch (e) {} allMood(-.5); toast('People in the street stop to watch the master. Some of them are smiling.'); }
  if (v.drunk >= 8) setTimeout(passOut, 2500); save(); }
function passOut(){ const v = ensureVice(); if (v.drunk < 8 || BATTLE.on) return; toast('The sky turns over slowly, like a pancake.'); fadeJump(() => { cbHome(Math.max(35, G.body.hp - 12)); v.drunk = 0; v.hang = 90; logE(pick(['The Count wakes at noon in his own bed, in his boots, with no memory of how he got there. The valet says it was four footmen and a wheelbarrow.', 'The Count is carried home from the street at dusk. The village will talk about it until the harvest.', 'You wake on the sofa in the library with your head in a gilt frame and a ringing in your ears that is not the bells.'])); save(); }); }
function vSmoke(){ const v = ensureVice(); if (G.captive || (typeof SPYM !== 'undefined' && SPYM.on)) return toast('Not now.'); if (v.smoke > 0){ v.smoke = 0; return toast('You knock out the pipe on your heel.'); }
  if (v.pipe && v.tob > 0){ v.tob--; v.smoke = 50; v.with = 'pipe'; toast('You fill the meerschaum with Zhukov’s and light it with a spill. The smoke smells of honey and Petersburg.'); }
  else if (v.cig > 0){ v.cig--; v.smoke = 35; v.with = 'cigar'; toast('You bite the end off a Hamburg cigar, as the hussars do, and light it.'); }
  else return toast(v.pipe ? 'The tobacco pouch is empty. Zhukov in the trading rows will fill it.' : 'You have no pipe and no cigars. Zhukov in the trading rows sells both.');
  save(); }
addEventListener('keydown', e => { if (e.repeat || !cbFree() || mounted && e.code === 'Period' && false) return; if (e.code === 'Comma') vDrink(); else if (e.code === 'Period') vSmoke(); });
/* how it looks and feels */
{ const _up = update; update = function(dt){ _up(dt); const v = G.vice; if (!v || BATTLE.on) return; const d = v.drunk || 0;
    if (d > 1.5 && !(typeof CAP !== 'undefined' && CAP.mv)){ const a = (d - 1.5) / 8.5; camera.rotation.z = Math.sin(t * .9) * .05 * a; camera.position.y += Math.sin(t * 1.7) * .06 * a; if (!noteOpen && !mapOpen){ yaw += Math.sin(t * .7) * dt * .25 * a; const s = Math.sin(t * .45) * dt * .9 * a, nx = px + Math.cos(yaw) * s, nz = pz - Math.sin(yaw) * s; if (!blocked(nx, nz)){ px = nx; pz = nz; } } } }; }
ANIM.push(dt => { const v = G.vice; if (!v || !started) return; if (!gamePaused()){ v.drunk = Math.max(0, (v.drunk || 0) - dt / 45); if (v.hang > 0) v.hang -= dt; }
  const b = Math.round(Math.max(0, (v.drunk || 0) - 3) * 3 + (v.hang > 0 ? 3 : 0)) / 6; if (b !== VICE.blur){ VICE.blur = b; renderer.domElement.style.filter = b > 0 ? `blur(${b.toFixed(2)}px)${v.hang > 0 ? ' saturate(.7)' : ''}` : ''; }
  if (v.drunk > 4.5 && rnd() < dt * .05 && !noteOpen){ toast('*hic*'); }
  if (v.smoke > 0 && !gamePaused()){ v.smoke -= dt; VICE.puffT -= dt; if (VICE.puffT <= 0){ VICE.puffT = rnd() < .3 ? 2.2 : 3.4; const fx = -Math.sin(yaw), fz = -Math.cos(yaw); SMOKE.puff(px + fx * .9, camY - .15, pz + fz * .9, 1, fx * .3, fz * .3); G.body.hp = Math.min(100, G.body.hp + .5); } if (v.smoke <= 0) toast(v.with === 'cigar' ? 'The cigar is down to your fingers.' : 'The pipe goes out.'); } });
{ const _ro = rollover; rollover = function(){ _ro(); const v = ensureVice(); v.drunk = Math.max(0, v.drunk - 3); }; }
/* a glass with the people at the tavern counters, too */
