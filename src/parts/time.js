/* ------------------------------------------------------------------ the pace of time: an accelerator for the weeks when nothing is on fire */
const TIME = { k: 1, until: false, log: [], day: 0, from: 0, STEPS: [1, 5, 30] };
{ const st = document.createElement('style'); st.textContent = `#timeBar{position:absolute;right:16px;top:54px;display:flex;gap:4px;pointer-events:auto}#timeBar button{background:var(--panel);color:var(--ink);border:1px solid rgba(201,162,74,.6);padding:4px 10px;font-size:14px;min-width:40px}#timeBar button.on{background:#c9a24a;color:#2a1d14}#stats{top:88px}
body.touch #timeBar{top:190px}body.touch #stats{top:224px}#timeBar.fast::after{content:'';position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 90px rgba(201,162,74,.35)}`; document.head.appendChild(st);
  const b = document.createElement('div'); b.id = 'timeBar'; b.innerHTML = '<button data-k="1" title="Ordinary time (key: ,)">1×</button><button data-k="5" title="Five times as fast (key: .)">5×</button><button data-k="30" title="A month in little more than a minute (key: .)">30×</button><button data-k="next" title="Hurry on until something happens (key: /)">Next event ⏭</button>'; b.firstChild.className = 'on'; $('hud').insertBefore(b, $('stats'));
  b.addEventListener('click', e => { const k = e.target.dataset.k; if (!k) return; e.stopPropagation(); e.target.blur(); if (k === 'next') timeSet(30, true); else timeSet(+k); }); }
/* what stands in the way of hurrying: an enemy on the road, a chase, a battle */
function timeBusy(){ return BATTLE.on || CINE.on || SCOPE.on || !!OUT.pending || eventQueue.length > 0 || Object.keys(CAMPS).some(k => CAMPS[k].lv > 0); }
function timeSet(k, until){ if (!started) return; if (k > 1 && timeBusy()){ toast('This is no moment to hurry.'); return; } const was = TIME.k; if (was === 1 && k > 1){ TIME.from = G.day; TIME.log = []; TIME.gold = G.treasury; } TIME.k = k; TIME.until = !!until;
  const b = $('timeBar'); b.classList.toggle('fast', k > 1); for (const q of b.children) q.classList.toggle('on', q.dataset.k === (until ? 'next' : String(k))); if (was > 1 && k === 1) timeDigest(); }
/* what went by while the days were hurrying */
function timeDigest(){ const n = G.day - TIME.from; if (n < 1) return; const d = Math.round(G.treasury - TIME.gold), L = TIME.log; TIME.log = [];
  toast(`<b>${n === 1 ? 'A day' : n + ' days'} went by.</b> It is ${dateStr(G.day)}. The treasury is ${d === 0 ? 'where it was' : (d > 0 ? 'up ' : 'down ') + Math.abs(d) + ' roubles'}.${L.length ? ' ' + L.slice(-2).join(' ') : ''}${L.length > 2 ? ` The daybook (L) has ${L.length - 2} more.` : ''}`); }
let timeMute = false;
{ const _t = toast; toast = function(m){ if (timeMute){ if (/^<b>\w+day,|obrok falls due/.test(m)) return; TIME.log.push(m); if (TIME.log.length > 60) TIME.log.shift(); return; } _t(m); }; }
{ const _gu = gameUpdate; gameUpdate = function(dt){ if (TIME.k === 1 || gamePaused()){ _gu(dt); return; } let left = dt * TIME.k; timeMute = true;
    try { while (left > 0 && !noteOpen){ if (timeBusy()) break; const s = Math.min(left, .12); left -= s; _gu(s); } } finally { timeMute = false; }
    if (noteOpen || timeBusy()){ timeSet(1); if (!noteOpen) _gu(0); } }; }
addEventListener('keydown', e => { if (!started || mapOpen || ledgerOpen || noteOpen || BATTLE.on || CINE.on || SCOPE.on || (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) return; const i = TIME.STEPS.indexOf(TIME.k);
  if (e.code === 'Period') timeSet(TIME.STEPS[Math.min(2, i + 1)]); else if (e.code === 'Comma') timeSet(TIME.STEPS[Math.max(0, i - 1)]); else if (e.code === 'Slash' && !e.shiftKey){ e.preventDefault(); timeSet(30, true); } });
/* the year on the land: fewer fires in the warm months, and a harvest in August */
{ const _ro = rollover; rollover = function(){ const [m] = addDays(3, 5, G.day); if (m >= 4 && m <= 8) G.firewood += FIRE_USE * .65; _ro();
    const [m2, d2] = addDays(3, 5, G.day); if (m2 === 7 && d2 === 1 && G.harvest !== G.day){ G.harvest = G.day; const n = Math.round(liveHH().reduce((a, h) => a + h.tyagla, 0) * 5 * moodF({ mood: avgMood(), cowed: 0 })); G.sheaves += n; G.grain += 20; logE(`The rye is cut and carried: ${n} chetverts in the sheaf go into the barn, and the first twenty are threshed at once. Men reap with a musket at the end of the row.`); } }; }
/* the last page of the story is turned by the war, not by the calendar */
const FINALE = EVENTS[37]; delete EVENTS[37];
