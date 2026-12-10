/* ------------------------------------------------------------------ weather: clouds, cloud shadows, overcast, rain
   WX.K holds the kinds of weather; G.wx the weather now (a eases into b over WX.EASE seconds, then b lasts `left` seconds).
   Everything here is applied while the main scene is drawn and put back afterwards (sun, hemisphere, fog, exposure), so the
   seasons (ui8), the mine's darkness and the telescope keep their own values. The sky's clouds and the shadows they throw on
   the ground come from one noise (WX_GLSL), so a cloud overhead is the shadow on the field. WXHOOK is called by relief.js for
   every lit material; weathering.js adds the wear of surfaces to it (WX.surf). */
const WX = {
  K: { clear: { cov: .06, grey: 0, sun: 1, hemi: 1, fog: 1, exp: 1, rain: 0, snow: 0, wet: 0 },
    fair: { cov: .34, grey: .06, sun: .97, hemi: 1, fog: .95, exp: 1, rain: 0, snow: 0, wet: 0 },
    cloudy: { cov: .6, grey: .34, sun: .78, hemi: 1.2, fog: .82, exp: 1, rain: 0, snow: 0, wet: 0 },
    overcast: { cov: .9, grey: .8, sun: .3, hemi: 1.65, fog: .62, exp: 1.08, rain: 0, snow: .3, wet: .15 },
    rain: { cov: 1, grey: 1, sun: .18, hemi: 1.5, fog: .46, exp: 1.04, rain: 1, snow: 0, wet: 1 },
    snow: { cov: .97, grey: .9, sun: .24, hemi: 1.6, fog: .4, exp: 1.06, rain: 0, snow: 1, wet: 0 } },
  ODDS: { spring: { clear: .14, fair: .3, cloudy: .24, overcast: .12, rain: .2 }, summer: { clear: .34, fair: .34, cloudy: .16, overcast: .05, rain: .11 },
    autumn: { clear: .07, fair: .16, cloudy: .25, overcast: .26, rain: .26 }, winter: { clear: .18, fair: .18, cloudy: .2, overcast: .22, snow: .22 } },
  NAMES: { clear: 'Clear', fair: 'Fair, with clouds', cloudy: 'Cloudy', overcast: 'Overcast', rain: 'Rain', snow: 'Snow' },
  EASE: 40, cur: {}, wet: 0, out: true, wind: new THREE.Vector2(), oct: GFX.q === 'high' ? 3 : 2 };
WX.U = { wxT: { value: 0 }, wxCov: { value: .3 }, wxGrey: { value: 0 }, wxWind: { value: WX.wind }, wxShade: { value: .7 }, wxSun: skyUniforms.sunDir, wxWet: { value: 0 }, wxRain: { value: 0 }, wxFog: { value: new THREE.Color() } };
const WX_GLSL = `uniform float wxT, wxCov, wxGrey, wxShade, wxWet, wxRain; uniform vec2 wxWind; uniform vec3 wxSun;
float wxH(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float wxN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wxH(i), wxH(i + vec2(1., 0.)), f.x), mix(wxH(i + vec2(0., 1.)), wxH(i + vec2(1., 1.)), f.x), f.y); }
float wxF(vec2 p, int o){ float s = 0., a = .5, t = 0.; for (int i = 0; i < 6; i++){ if (i >= o) break; s += a * wxN(p); t += a; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s / t; }
float wxCloud(vec2 xz, int o){ float n = wxF(xz * .0021 + wxWind, o); float th = mix(.74, .12, wxCov); return smoothstep(th, th + .2, n); }
float wxShadow(vec3 p){ float k = (900. - p.y) / max(wxSun.y, .1); return 1. - wxShade * wxCloud(p.xz + wxSun.xz * k, ${WX.oct}); }
`;

/* ---- the sky, with clouds */
Object.assign(skyUniforms, WX.U);
skyMat.fragmentShader = `uniform vec3 sunDir, zen, mid, hor; uniform float glow; uniform vec3 wxFog; varying vec3 vDir;
${WX_GLSL}
void main(){ vec3 d = normalize(vDir); float h = d.y;
  vec3 col = mix(hor, mid, smoothstep(0.0, 0.25, h)); col = mix(col, zen, smoothstep(0.25, 0.85, h));
  if (h < 0.0) col = mix(hor, vec3(0.78,0.72,0.76), smoothstep(0.0, -0.15, h));
  vec3 grey = mix(vec3(.74,.75,.77), vec3(.6,.61,.64), smoothstep(0., .7, h)) * (1. - wxRain * .22); col = mix(col, grey, wxGrey);
  float s = max(dot(d, sunDir), 0.0);
  vec3 halo = vec3(1.0,0.55,0.25) * pow(s, 6.0) * 0.45 * glow + vec3(1.0,0.75,0.45) * pow(s, 60.0) * 0.5, disc = vec3(1.0,0.9,0.7) * pow(s, 900.0) * 2.5;
  float cl = 0.; vec3 cc = vec3(0.);
  if (h > 0.0){ vec2 q = d.xz * (900. / (h + .05)) + cameraPosition.xz;
    float den = wxCloud(q, ${GFX.q === 'low' ? 4 : 5}), toward = wxCloud(q + sunDir.xz * 260., 3), thin = wxCloud(q * 1.9 + 50., 3);
    float lit = clamp(1.15 - toward * 1.2, 0., 1.);
    vec3 top = mix(vec3(1., .94, .86), vec3(1., .82, .66), glow * .5), und = mix(vec3(.56, .57, .63), vec3(.5, .51, .54), wxGrey) * (1. - wxRain * .2);
    cc = mix(und, top, lit * (1. - wxGrey * .65)) + vec3(1., .8, .55) * pow(s, 10.) * (1. - den) * (1. - wxGrey) * 1.4;
    cc = mix(cc, col, .25 * (1. - den) + wxGrey * .45);
    cl = max(den, thin * .35 * (1. - wxGrey)) * smoothstep(0., .14, h) * (1. - .5 * smoothstep(.0, .1, -h)); }
  col += halo * (1. - wxGrey * .85) * (1. - cl * .6);
  col = mix(col, cc, cl);
  col += disc * (1. - cl * .97) * (1. - wxGrey);
  col = mix(col, wxFog, (1. - smoothstep(-.02, .22, h)) * wxGrey * .85);
  gl_FragColor = vec4(col, 1.0); }`;
skyMat.needsUpdate = true;

/* ---- every lit surface: the sun is shaded where a cloud passes over */
function WXHOOK(m, sh){ if (!sh.vertexShader.includes('#include <project_vertex>') || !sh.fragmentShader.includes('#include <lights_fragment_begin>')) return;
  Object.assign(sh.uniforms, WX.U);
  sh.vertexShader = 'varying vec3 vWxP;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 wq = vec4(transformed, 1.);
#ifdef USE_INSTANCING
  wq = instanceMatrix * wq;
#endif
  vWxP = (modelMatrix * wq).xyz; }`);
  const lf = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );', '$& directLight.color *= wxSh;');
  sh.fragmentShader = WX_GLSL + 'varying vec3 vWxP;\n' + sh.fragmentShader.replace('#include <lights_fragment_begin>', 'float wxSh = wxShadow(vWxP);\n' + lf);
  if (WX.surf) WX.surf(m, sh); }

/* ---- rain: streaks round the eye, one draw call */
{ const n = { low: 1800, med: 3600, high: 6000 }[GFX.q], rr = mulberry32(5), pos = new Float32Array(n * 6), sd = new Float32Array(n * 6);
  for (let i = 0; i < n; i++){ const a = rr(), b = rr(), c = rr(); for (let e = 0; e < 2; e++){ sd.set([a, b, c], i * 6 + e * 3); pos[i * 6 + e * 3 + 1] = e; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(sd, 3));
  WX.rainU = { rT: { value: 0 }, rA: { value: 0 }, rW: { value: new THREE.Vector2(1.2, .5) } };
  const m = new THREE.ShaderMaterial({ uniforms: WX.rainU, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute vec3 seed; uniform float rT; uniform vec2 rW; varying float vA;
      void main(){ vec3 b = vec3(36., 22., 36.); vec3 p = seed * b; p.y = mod(p.y - rT * (11. + seed.x * 3.), b.y); p.xz += rW * (b.y - p.y) * .08;
        p.xz = mod(p.xz - cameraPosition.xz + b.xz * .5, b.xz) - b.xz * .5; vec3 w = vec3(cameraPosition.x, cameraPosition.y - 8., cameraPosition.z) + p;
        w += position.y * vec3(rW.x * .04, .55, rW.y * .04); vA = position.y * .7 + .3; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: 'uniform float rA; varying float vA; void main(){ gl_FragColor = vec4(.82, .85, .9, rA * vA); }' });
  WX.rain = new THREE.LineSegments(g, m); WX.rain.frustumCulled = false; WX.rain.userData.dynamic = true; WX.rain.renderOrder = 5; WX.rain.visible = false; scene.add(WX.rain); }

/* ---- the sound of it */
function wxSound(dt){ if (!actx) return; if (!WX.snd){ const len = actx.sampleRate * 2, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = actx.createBufferSource(); s.buffer = buf; s.loop = true; const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .5; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); WX.snd = g; }
  const tg = soundOn ? WX.cur.rain * (WX.out ? .22 : .05) : 0; WX.snd.gain.value += (tg - WX.snd.gain.value) * Math.min(1, dt * 1.5); }

/* ---- choosing the next weather */
function wxSeason(){ return (typeof SEASON === 'object' && SEASON.cur) || 'spring'; }
function wxPick(){ const o = WX.ODDS[wxSeason()] || WX.ODDS.spring, r = Math.random(); let a = 0; for (const k in o){ a += o[k]; if (r < a) return k; } return 'fair'; }
function wxState(){ if (!G.wx || !WX.K[G.wx.a] || !WX.K[G.wx.b]) G.wx = { a: 'fair', b: 'fair', k: 1, left: 240, wet: 0 }; return G.wx; }
function wxSet(k, now){ const S = wxState(); if (!WX.K[k]) return false; S.a = now ? k : wxMix(); S.b = k; S.k = now ? 1 : 0; S.left = 180 + Math.random() * 300; if (now) S.wet = WX.K[k].wet; return true; }
function wxMix(){ /* the weather of the moment, as a kind: the nearer of the two */ const S = wxState(); return S.k < .5 ? S.a : S.b; }
ANIM.push(dt => { const S = wxState(); if (S.k < 1) S.k = Math.min(1, S.k + dt / WX.EASE); else if ((S.left -= dt) <= 0){ let n = wxPick(); if (n === 'snow' && wxSeason() !== 'winter') n = 'overcast'; if (n === 'rain' && wxSeason() === 'winter') n = 'snow'; S.a = S.b; S.b = n; S.k = 0; S.left = 180 + Math.random() * 300; }
  const A = WX.K[S.a], B = WX.K[S.b], e = S.k * S.k * (3 - 2 * S.k); for (const k in A) WX.cur[k] = A[k] + (B[k] - A[k]) * e;
  const C = WX.cur; S.wet = clamp(S.wet + (C.wet > S.wet ? dt / 90 : -dt / 400), 0, 1); /* wet in a minute and a half, dry in seven */ WX.wet = S.wet;
  WX.wind.x += dt * (.004 + C.grey * .004); WX.wind.y += dt * .0016;
  const U = WX.U; U.wxT.value += dt; U.wxCov.value = C.cov; U.wxGrey.value = C.grey; U.wxShade.value = .72 * (1 - C.grey * .85); U.wxWet.value = S.wet; U.wxRain.value = C.rain;
  const under = feetY < -1.2 || wwDeep(), roofed = ROOFED.some(r => px > r[0] && px < r[1] && pz > r[2] && pz < r[3]);
  WX.out = !under && !INDOOR.has(curZone) && !roofed;
  WX.rainU.rT.value += dt; WX.rainU.rA.value += ((WX.out && !CINE.on ? C.rain * .7 : 0) - WX.rainU.rA.value) * Math.min(1, dt * 2); WX.rain.visible = WX.rainU.rA.value > .01;
  if (snow.visible){ snow.material.opacity = .9 * Math.max(.04, C.snow); if (C.snow < .05) snow.visible = false; }
  wxSound(dt); });

/* ---- applied while the scene is drawn */
{ const sv = { sc: new THREE.Color(), hc: new THREE.Color(), hg: new THREE.Color(), fc: new THREE.Color() }, GREY = { sun: LIN('#cfd3da'), sky: LIN('#b2b8c0'), gnd: LIN('#76726c'), fog: LIN('#a4a9ae'), rain: LIN('#8c9297') };
  const _r = renderer.render.bind(renderer);
  renderer.render = function(sc, cam){ if (sc !== scene || !WX.cur.sun) return _r(sc, cam); const C = WX.cur, f = scene.fog, g = C.grey, deep = f.near === 4;
    const s0 = sun.intensity, h0 = hemi.intensity, n0 = f.near, f0 = f.far, x0 = renderer.toneMappingExposure; sv.sc.copy(sun.color); sv.hc.copy(hemi.color); sv.hg.copy(hemi.groundColor); sv.fc.copy(f.color);
    sun.intensity *= C.sun; hemi.intensity *= C.hemi; sun.color.lerp(GREY.sun, g * .8); hemi.color.lerp(GREY.sky, g * .7); hemi.groundColor.lerp(GREY.gnd, g * .45); renderer.toneMappingExposure *= C.exp;
    if (!deep){ f.near *= .4 + .6 * C.fog; f.far *= C.fog; f.color.lerp(C.rain > .3 ? GREY.rain : GREY.fog, g * .85); }
    WX.U.wxFog.value.copy(deep ? sv.fc : f.color);
    try { _r(sc, cam); } finally { sun.intensity = s0; hemi.intensity = h0; f.near = n0; f.far = f0; renderer.toneMappingExposure = x0; sun.color.copy(sv.sc); hemi.color.copy(sv.hc); hemi.groundColor.copy(sv.hg); f.color.copy(sv.fc); } }; }

/* ---- no rain in winter and no snow out of it */
{ const _as = applySeason; applySeason = function(f){ _as(f); const S = wxState(); if (wxSeason() !== 'winter' && (S.a === 'snow' || S.b === 'snow')){ S.a = S.b = 'overcast'; } if (wxSeason() === 'winter' && (S.a === 'rain' || S.b === 'rain')){ S.a = S.b = 'snow'; } }; }
/* ---- the weather in the corner panel */
{ const _rs = renderStats; renderStats = function(){ _rs(); const e = $('stats'); if (e && G.wx) e.insertAdjacentHTML('beforeend', `<div class="row"><span>The weather</span><span>${WX.NAMES[wxMix()]}</span></div>`); };
  let last = ''; ANIM.push(() => { const k = wxMix(); if (k !== last){ last = k; try { renderStats(); } catch (e) {} } }); }
