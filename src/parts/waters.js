/* ------------------------------------------------------------------ waters: the ponds and streams take the weather's sky, rain rings
   them, and standing water lies in the roads of the village, the town and the country (one mesh, WATERM, hidden with the
   rest of the water when it freezes). The puddles of the ground shader (weathering.js) come and go with the rain; these stay. */
{ const _o = WATERM.onBeforeCompile; WATERM.onBeforeCompile = sh => { _o(sh);
    const fn = `uniform vec3 wxSkyC;
vec2 wRip(vec2 p){ vec2 g = vec2(0.); for (int k = 0; k < 2; k++){ vec2 s = p * 1.7 + float(k) * .5, c = floor(s), f = fract(s) - .5; float h = wxH(c + float(k) * 7.), ph = fract(wxT * .8 + h);
  vec2 d = f - (vec2(wxH(c + 3.1), wxH(c + 5.7)) - .5) * .5; float r = length(d), R = ph * .45; g += d / max(r, 1e-3) * sin((r - R) * 70.) * smoothstep(R + .07, R, r) * smoothstep(R - .09, R, r) * (1. - ph); } return g * .5; }
vec3 wRefl(vec3 r, vec3 sky, vec3 hor){ vec3 s = mix(hor, sky, smoothstep(0., .55, r.y)); s = mix(s, wxSkyC, wxGrey);
  if (r.y > 0.){ vec2 q = r.xz * (900. / (r.y + .05)) + cameraPosition.xz; float d = wxCloud(q, 3) * smoothstep(0., .14, r.y); s = mix(s, mix(vec3(.96, .93, .88), wxSkyC * .9, wxGrey), d * .75); } return s; }
`; sh.fragmentShader = sh.fragmentShader.replace('void main() {', fn + 'void main() {').replace('vec2 wg = wG(vW.xz - vD.yz * wT)', 'vec2 wg = (wG(vW.xz - vD.yz * wT) + wxRain * wRip(vW.xz))').replace('mix(wHor, wSky, smoothstep(0., .55, wr.y))', 'wRefl(wr, wSky, wHor)').replace('gl_FragColor.rgb += wf * .14;', 'gl_FragColor.rgb += wf * .14 * step(-.5, vD.z); /* puddles (vD.z < 0) have no foam */'); }; WATERM.needsUpdate = true; }

/* ---- standing water in the roads */
{ const r = mulberry32(4012), R2 = (a, b) => a + (b - a) * r(), P = [], I = [], D = [], spots = [];
  const ok = (x, z) => { if (ROOFED.some(q => x > q[0] - .5 && x < q[1] + .5 && z > q[2] - .5 && z < q[3] + .5)) return false; let zn = ''; try { zn = zoneAt(x, z, 0); } catch (e) {} if (INDOOR.has(zn)) return false; return !WATERS.some(w => Math.hypot((x - w.x) / (w.a + 3), (z - w.z) / (w.b + 3)) < 1); };
  const pav = (x, z) => [...SVT.paved, ...CITY.paved].some(q => x > q[0] && x < q[1] && z > q[2] && z < q[3]);
  /* above the road (relief.js raises roads 6 cm) and the setts */
  const pud = (x, z, a, b, rot, lift = .1) => { if (pav(x, z)) lift = Math.max(lift, .19); if (!ok(x, z)) return; const y = floorH(x, z); if (y === undefined || !isFinite(y) || Math.abs(y - floorH(x + a, z)) > .25 || Math.abs(y - floorH(x, z + b)) > .25) return;
    const S = 24, Q = 3, base = P.length / 3, ph = R2(0, 9), wob = []; for (let s = 0; s < S; s++){ const t = s / S * PI * 2; wob.push(.72 + .22 * Math.sin(t * 2 + ph) + .12 * Math.sin(t * 3 + ph * 1.7) + .08 * Math.sin(t * 7 + ph * 2) + R2(-.05, .05)); }
    const c = Math.cos(rot), sn = Math.sin(rot); for (let q = 0; q <= Q; q++) for (let s = 0; s < S; s++){ const t = s / S * PI * 2, k = q / Q * wob[s], lx = Math.cos(t) * a * k, lz = Math.sin(t) * b * k; P.push(x + lx * c - lz * sn, y + lift, z + lx * sn + lz * c); D.push(.42 * (1 - q / Q) + .02, 0, -1);
      if (q){ const n = (s + 1) % S, u = base + q * S, v = u - S; I.push(v + s, v + n, u + s, v + n, u + n, u + s); } } spots.push([x, z]); };
  /* the village roads: ruts near the edges */
  for (const [x0, x1, z0, z1, k] of MAPROADS){ if (k !== 'road') continue; const w = x1 - x0, d = z1 - z0, along = w > d, n = Math.round(w * d / (along ? 70 : 70)); for (let i = 0; i < n; i++){ const u = r(), e = r() < .5 ? R2(.15, .32) : R2(.68, .85);
      const x = along ? x0 + u * w : x0 + e * w, z = along ? z0 + e * d : z0 + u * d; pud(x, z, R2(.5, 1.7), R2(.35, .9), along ? R2(-.25, .25) : PI / 2 + R2(-.25, .25)); } }
  /* the country roads, within reach of the estate and the towns */
  for (const Rd of CTY.roads){ const L = Rd.L; for (let i = 0; i < L.length - 1; i++){ const [ax, az] = L[i], [bx, bz] = L[i + 1], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
      for (let s = R2(4, 20); s < len; s += R2(12, 34)){ if (r() < .35) continue; const off = (r() < .5 ? -1 : 1) * R2(.6, 1.7); pud(ax + ux * s - uz * off, az + uz * s + ux * off, R2(.6, 2.1), R2(.4, 1.1), Math.atan2(uz, ux) + R2(-.3, .3), .15); } } }
  /* the paved streets of the town: fewer, in the hollows of the setts */
  for (const [x0, x1, z0, z1] of [...SVT.paved, ...CITY.paved]){ const n = Math.round((x1 - x0) * (z1 - z0) / 260); for (let i = 0; i < n; i++) pud(R2(x0 + 1, x1 - 1), R2(z0 + 1, z1 - 1), R2(.4, 1.2), R2(.3, .8), R2(0, PI), .19); }
  if (I.length){ const o = waterMesh(P, I, D); o.userData.puddles = true; WATERS.PUD = o; }
  WATERS.spots = spots; }
