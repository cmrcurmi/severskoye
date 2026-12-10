/* ------------------------------------------------------------------ weathering: mud, damp, streaks, moss, lichen, wet and puddles
   On the first frame every material in the scene is looked at once (wrTag): if most of what it covers stands out of doors
   (by the zones, INDOOR) and it is not metal, glass, a light or a person, it is marked userData.wx = 'W' (or 'WG' when it is
   mostly flat ground, which may hold puddles). The wear is then worked out in the shader from where each surface stands and
   which way it faces, in the flat logic space (vWxP), so one rule serves every wall, roof and road:
   walls carry a band of mud splash and damp at the foot, rain streaks and moss; slopes carry lichen; flat ground is worn and
   patchy, darker when wet, and holds puddles that mirror the sky after rain (WX.wet). A material may set userData.noWear. */
const WR = { o: { low: 1, med: 2, high: 3 }[GFX.q], rng: mulberry32(1813) };
WX.U.wxSkyC = { value: new THREE.Color() }; WX.U.wxGround = { value: 1 };
THREE.Material.prototype.customProgramCacheKey = function(){ return this.onBeforeCompile.toString() + (this.userData && this.userData.wx || ''); };

WX.surf = function(m, sh){ const k = m.userData && m.userData.wx; if (!k) return; sh.uniforms.wxCamDy = RELIEF.camDy;
  sh.vertexShader = 'varying vec3 vWxN;\n' + sh.vertexShader.replace('vWxP = (modelMatrix * wq).xyz; }', 'vWxP = (modelMatrix * wq).xyz; vWxN = normalize(mat3(modelMatrix) * objectNormal); }');
  const G = k.includes('G');
  sh.fragmentShader = `#define WXO ${WR.o}\n${G ? '#define WX_GND\n' : ''}uniform vec3 wxSkyC; uniform float wxGround, wxCamDy; varying vec3 vWxN;\n` + sh.fragmentShader
    .replace('void main() {', 'void main() {\nfloat wxWetV = 0., wxPud = 0.;')
    .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 P = vWxP, N = normalize(vWxN); float up = N.y, av = abs(up);
  vec2 hz = normalize(vec2(-N.z, N.x) + vec2(1e-4, 0.)), q = av > .7 ? P.xz : vec2(dot(P.xz, hz), P.y);
  float big = wxF(q * .08 + 11., 2), mid = wxF(q * .55 + 3., WXO), fine = wxN(q * 6.);
  vec3 c = diffuseColor.rgb, dirt = vec3(.22, .18, .13);
  c *= .84 + .3 * big; c = mix(c, c * vec3(1.05, 1., .88), big * .5);
  float vert = 1. - smoothstep(.4, .75, av);
  float band = smoothstep(1.15 + .6 * mid, .05, P.y) * step(-.4, P.y) * vert;
  c = mix(c, mix(c * .55, dirt, .45), band * .72);
  c = mix(c, vec3(.15, .19, .09), band * smoothstep(.55, .75, mid) * .5);
  float str = smoothstep(.5, .9, wxN(vec2(q.x * 2.6, q.y * .12 + 5.))) * smoothstep(.35, .7, fine * .4 + mid * .6) * vert * .32;
  c *= 1. - str;
  float slope = smoothstep(.2, .35, up) * (1. - smoothstep(.88, .96, up));
  c = mix(c, vec3(.33, .35, .24) * (.7 + .6 * fine), slope * smoothstep(.56, .72, mid) * .5);
  c *= 1. - slope * smoothstep(.4, .1, big) * .25;
  float wxFl = smoothstep(.85, .95, up);
  c = mix(c, c * (.72 + .5 * fine), wxFl * .5 * wxGround);
  c = mix(c, mix(c, dirt, .4), wxFl * smoothstep(.45, .7, big) * .55 * wxGround);
  wxWetV = wxWet * (wxFl > .5 ? 1. : .7 + .3 * band);
  c *= 1. - .4 * wxWetV;
#ifdef WX_GND
  wxPud = wxFl * smoothstep(.62 - .3 * wxWet, .54 - .3 * wxWet, wxF(P.xz * .2, 2)) * smoothstep(.15, .5, wxWet);
  c = mix(c, c * .3, wxPud);
#endif
  diffuseColor.rgb = c; }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .35, wxWetV * .7); roughnessFactor = mix(roughnessFactor, .04, wxPud);')
    .replace('#include <output_fragment>', `#include <output_fragment>
#ifdef WX_GND
if (wxPud > .01){ vec3 V = normalize(cameraPosition - vec3(0., wxCamDy, 0.) - vWxP); float fr = .2 + .8 * pow(1. - clamp(V.y, 0., 1.), 4.);
  vec2 r = vWxP.xz * 3.; float rip = wxRain * (wxN(r + wxT * 3.) - .5);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, wxSkyC * (1. + rip * .5), wxPud * fr * .8); }
#endif`); };

/* ---- the first frame: which materials stand out of doors */
function wrTag(){ const t0 = performance.now(), S = new Map(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  scene.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
    let dyn = false; for (let p = o; p; p = p.parent) if (p.userData && p.userData.dynamic){ dyn = true; break; }
    for (const m of ms){ if (!m || !m.isMeshStandardMaterial) continue; if (dyn || o.isInstancedMesh || o.isSkinnedMesh) continue; /* what moves (people, horses, crowds) is never sampled, so a material only they wear stays clean */
      let s = S.get(m); if (!s){ s = { out: 0, in: 0, up: 0, all: 0, low: 0 }; S.set(m, s); } if (s.all > 400) continue;
      const g = o.geometry, P = g.attributes.position, I = g.index, nt = (I ? I.count : P.count) / 3 | 0; if (!nt) continue; const step = Math.max(1, nt / 24 | 0);
      for (let t = 0; t < nt; t += step){ const i0 = I ? I.getX(t * 3) : t * 3, i1 = I ? I.getX(t * 3 + 1) : t * 3 + 1, i2 = I ? I.getX(t * 3 + 2) : t * 3 + 2;
        a.fromBufferAttribute(P, i0).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(P, i1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(P, i2).applyMatrix4(o.matrixWorld);
        n.subVectors(b, a).cross(v.subVectors(c, a)); const ar = n.length(); if (ar < 1e-6) continue; n.divideScalar(ar);
        const x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3; let zn = ''; try { zn = zoneAt(x, z, y); } catch (e) {}
        if (INDOOR.has(zn) || y < -1.5) s.in++; else s.out++; if (Math.abs(n.y) > .9) s.up++; if (y < 1.2) s.low++; s.all++; } } });
  let k = 0, kg = 0;
  for (const [m, s] of S){ if (m.userData.noWear || m.transparent || m.metalness > .4 || m.vertexColors || !s.all) continue;
    if (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) * (m.emissiveIntensity || 1) > .15) continue;
    if (m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile && m.onBeforeCompile.toString().indexOf('prototype.onBeforeCompile') < 0) continue;
    if (s.out < s.all * .7) continue;
    const gnd = s.up > s.all * .75 && s.low > s.all * .75; m.userData.wx = gnd ? 'WG' : 'W'; m.needsUpdate = true; k++; if (gnd) kg++; }
  WR.n = k; WR.ng = kg; WR.ms = performance.now() - t0; }
{ const _r = renderer.render.bind(renderer); let done = false; renderer.render = function(sc, cam){ if (!done && sc === scene){ done = true; try { wrTag(); } catch (e) { console.warn('wrTag', e); } } return _r(sc, cam); }; }
ANIM.push(() => { const g = WX.U.wxGrey.value, h = skyUniforms.hor.value; WX.U.wxSkyC.value.setRGB(h.x * (1 - g) + .62 * g, h.y * (1 - g) + .64 * g, h.z * (1 - g) + .67 * g); WX.U.wxGround.value = wxSeason() === 'winter' ? .2 : 1; });

/* ---- the logs and the plaster, painted again at twice the size: weathered grey-brown logs with checks, knots and
   moss-caulked seams; plaster that is mottled, patched and cracked. Their brightness also serves as a bump map. */
{ const r = WR.rng, R2 = (a, b) => a + (b - a) * r();
  const repaint = (tex, w, h, draw) => { const cv = tex.image; cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h); tex.needsUpdate = true; };
  repaint(T.logs, 512, 512, (g, w, h) => { const n = 12, lh = h / n;
    for (let i = 0; i < n; i++){ const y = i * lh, base = [R2(92, 112), R2(80, 94), R2(64, 76)];
      const gr = g.createLinearGradient(0, y, 0, y + lh); const cs = (k, s) => `rgb(${base[0] * s | 0},${base[1] * s | 0},${base[2] * s | 0})`;
      gr.addColorStop(0, cs(0, .42)); gr.addColorStop(.12, cs(0, .8)); gr.addColorStop(.45, cs(0, 1.08)); gr.addColorStop(.8, cs(0, .82)); gr.addColorStop(1, cs(0, .34)); g.fillStyle = gr; g.fillRect(0, y, w, lh);
      for (let k = 0; k < 70; k++){ g.globalAlpha = R2(.06, .2); g.strokeStyle = r() < .5 ? '#2a2018' : '#b8ac98'; g.lineWidth = R2(.6, 1.6); const yy = y + R2(.15, .85) * lh, x0 = R2(0, w); g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + R2(20, 120), yy + R2(-1.5, 1.5)); g.stroke(); }
      for (let k = 0; k < 3; k++){ g.globalAlpha = R2(.35, .6); g.strokeStyle = '#1a140e'; g.lineWidth = R2(1, 2.2); const yy = y + R2(.3, .7) * lh, x0 = R2(0, w); g.beginPath(); g.moveTo(x0, yy); for (let s = 1; s < 6; s++) g.lineTo(x0 + s * R2(8, 20), yy + R2(-2, 2)); g.stroke(); }
      for (let k = 0; k < 2; k++){ const kx = R2(0, w), ky = y + R2(.3, .7) * lh, kr = R2(2.5, 5); const kg = g.createRadialGradient(kx, ky, 0, kx, ky, kr); kg.addColorStop(0, '#20160e'); kg.addColorStop(.6, '#4a3a2a'); kg.addColorStop(1, 'rgba(74,58,42,0)'); g.globalAlpha = .9; g.fillStyle = kg; g.fillRect(kx - kr * 2, ky - kr, kr * 4, kr * 2); }
      g.globalAlpha = .55; for (let x = 0; x < w; x += 3){ if (r() < .55){ g.fillStyle = r() < .6 ? '#4a5a2a' : '#7a6a48'; g.fillRect(x, y + lh - R2(1, 3.5), R2(2, 5), R2(1.5, 3.5)); } }
      g.globalAlpha = 1; }
    speckle(g, w, h, 5000, ['#000', '#c8bca8', '#5a4a38'], .04, .14, 1, 2); });
  T.logs.repeat.set(T.logs.repeat.x || 1, T.logs.repeat.y || 1);
  repaint(T.stucco, 512, 512, (g, w, h) => { g.fillStyle = '#dfb15a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++){ const x = R2(0, w), y = R2(0, h), rr = R2(20, 110), gr = g.createRadialGradient(x, y, 0, x, y, rr), c = r() < .5 ? '240,206,130' : '190,148,72'; gr.addColorStop(0, `rgba(${c},${R2(.12, .3)})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 7; i++){ const x = R2(0, w), y = R2(0, h), pw = R2(20, 70), ph = R2(14, 50); g.fillStyle = `rgba(${r() < .5 ? '228,196,120' : '200,160,90'},.5)`; g.fillRect(x, y, pw, ph); g.strokeStyle = 'rgba(120,90,40,.35)'; g.lineWidth = 1; g.strokeRect(x, y, pw, ph); }
    g.strokeStyle = 'rgba(90,64,30,.45)'; for (let i = 0; i < 14; i++){ let x = R2(0, w), y = R2(0, h); g.lineWidth = R2(.5, 1.3); g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 8; s++){ x += R2(-12, 12); y += R2(3, 14); g.lineTo(x, y); } g.stroke(); }
    speckle(g, w, h, 16000, ['#c99a45', '#f0c878', '#b88a3c', '#8a6a3a'], .05, .2, 1, 3); });
  for (const m of [M.logs, M.ext]) if (m){ m.bumpMap = m.map; m.bumpScale = m === M.logs ? .03 : .008; m.needsUpdate = true; } }
/* foliage is left alone: mud and lichen mean nothing on needles, and woods are where surfaces overlap most */
for (const m of [M.spruce, typeof WLEAF === 'object' ? WLEAF : null, ctyM.leaf, ctyM.bloom]) if (m) m.userData.noWear = true;
