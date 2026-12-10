/* ------------------------------------------------------------------ the picture graded like a photograph (GFX 'med' and 'high'; nothing at 'low')
   The main scene is drawn into a render target (multisampled on WebGL2, already tone-mapped and sRGB-encoded by the materials, since r128 tone-maps into targets too),
   then one full-screen pass grades it: a gentle film curve, colours a little quieter and greyer under cloud, warm highlights and cool shadows, a vignette and a fine grain.
   At 'high' the brightest parts (sky near the sun, flames, wet glints) bloom: bright pass and blur at a quarter of the size.
   Any other render (the passes themselves, other cameras) goes straight through. renderer.info counts the whole frame: it is reset once per main render. */
const GRADE = { on: GFX.q !== 'low', bloom: GFX.q === 'high' };
if (GRADE.on){
  const gl2 = renderer.capabilities.isWebGL2, sz = new THREE.Vector2();
  const mkRT = (w, h, ms) => { const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, encoding: THREE.sRGBEncoding, depthBuffer: !!ms };
    const t = ms && gl2 ? new THREE.WebGLMultisampleRenderTarget(w, h, o) : new THREE.WebGLRenderTarget(w, h, o); if (ms && gl2) t.samples = 4; return t; };
  const main = mkRT(4, 4, true), bA = mkRT(4, 4, false), bB = mkRT(4, 4, false);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); quad.frustumCulled = false; sc.add(quad);
  const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const sm = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false });
  const bright = sm(`uniform sampler2D tex; varying vec2 vUv; void main(){ vec3 c = texture2D(tex, vUv).rgb; float l = dot(c, vec3(.299, .587, .114)); gl_FragColor = vec4(c * smoothstep(.72, .98, l), 1.); }`, { tex: { value: null } });
  const blur = sm(`uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 s = texture2D(tex, vUv).rgb * .227;
    s += (texture2D(tex, vUv + dir * 1.385).rgb + texture2D(tex, vUv - dir * 1.385).rgb) * .316; s += (texture2D(tex, vUv + dir * 3.231).rgb + texture2D(tex, vUv - dir * 3.231).rgb) * .07; gl_FragColor = vec4(s, 1.); }`, { tex: { value: null }, dir: { value: new THREE.Vector2() } });
  const U = { tex: { value: main.texture }, bl: { value: bB.texture }, bOn: { value: GRADE.bloom ? 1 : 0 }, res: { value: new THREE.Vector2(1, 1) }, gt: { value: 0 }, grey: { value: 0 }, deep: { value: 0 } };
  const grade = sm(`uniform sampler2D tex, bl; uniform float bOn, gt, grey, deep; uniform vec2 res; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec3 c = texture2D(tex, vUv).rgb;
      if (bOn > .5) c += texture2D(bl, vUv).rgb * .32;
      float l = dot(c, vec3(.299, .587, .114));
      c = mix(vec3(l), c, .86 - .14 * grey);                              /* quieter colours, greyer under cloud */
      c = mix(c, c * vec3(1.04, 1.0, .93), smoothstep(.45, 1., l) * (1. - grey));   /* warm light */
      c = mix(c, c * vec3(.94, .98, 1.05), (1. - smoothstep(0., .4, l)) * .8);      /* cool shade */
      c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), .22);       /* a soft film curve */
      vec2 q = vUv - .5; q.x *= res.x / res.y; c *= 1. - (.24 + .14 * deep) * smoothstep(.35, 1.05, length(q));
      c += (h(vUv * res + gt) - .5) * .022;
      gl_FragColor = vec4(c, 1.); }`, U);
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(sc, cam); };
  renderer.info.autoReset = false;
  const _r = renderer.render.bind(renderer);
  renderer.render = function(s, c){ if (s !== scene || c !== camera || renderer.getRenderTarget() !== null){ return _r(s, c); }
    renderer.info.reset(); renderer.getDrawingBufferSize(sz); const w = sz.x | 0, h = sz.y | 0;
    if (main.width !== w || main.height !== h){ main.setSize(w, h); bA.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); bB.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); U.res.value.set(w, h); }
    renderer.setRenderTarget(main); _r(s, c);
    if (GRADE.bloom){ bright.uniforms.tex.value = main.texture; pass(bright, bA); blur.uniforms.tex.value = bA.texture; blur.uniforms.dir.value.set(1.6 / bA.width, 0); pass(blur, bB); blur.uniforms.tex.value = bB.texture; blur.uniforms.dir.value.set(0, 1.6 / bA.height); pass(blur, bA); blur.uniforms.tex.value = bA.texture; blur.uniforms.dir.value.set(2.6 / bA.width, 2.6 / bA.height * .0); pass(blur, bB); }
    U.gt.value = (t * 37.1) % 113; U.grey.value = typeof WX !== 'undefined' && WX.cur ? clamp(WX.cur.grey || 0, 0, 1) : 0; U.deep.value = (typeof wwDeep === 'function' && wwDeep()) || camY < -1.5 ? 1 : 0;
    pass(grade, null); };
}
