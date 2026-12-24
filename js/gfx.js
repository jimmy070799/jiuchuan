// Renderer with two looks: 'ps1' (low-res target, vertex snap, affine UVs, 5-bit colour with
// ordered dither, optional CRT) and 'modern' (full-res PBR, soft shadows, bloom).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const GFX = { mode: 'ps1', crt: true, renderer: null, w: 1, h: 1, low: new THREE.Vector2(320, 240) };

// Shared uniforms for every PS1 material; each scene sets them from its environment before drawing.
export const U = {
  uRes: { value: new THREE.Vector2(320, 240) },
  uSnap: { value: 1 }, uAffine: { value: 1 },
  uFogColor: { value: new THREE.Color(0.8, 0.8, 0.8) }, uFogNear: { value: 30 }, uFogFar: { value: 90 },
  uSunDir: { value: new THREE.Vector3(0.4, 0.85, 0.3).normalize() }, uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
  uSky: { value: new THREE.Color(0.55, 0.6, 0.7) }, uGround: { value: new THREE.Color(0.3, 0.27, 0.22) },
  uTime: { value: 0 },
  uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, // see-through hole over the hero: screen x, y (0..1), radius, distance from camera
  uAspect: { value: 1.5 },
  uLamp: { value: new THREE.Vector4(0, 0, 0, 0) }, // warm lantern light round the hero at night: view position, strength
};

const VS = `
uniform vec2 uRes; uniform float uSnap; uniform float uAffine;
uniform vec4 uLamp; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform vec3 uSky; uniform vec3 uGround;
uniform float uFogNear; uniform float uFogFar; uniform float uFogOn; uniform float uUnlit;
uniform vec3 uColor; uniform vec3 uEmissive; uniform vec2 uUvOff; uniform float uTime; uniform float uSway;
varying vec3 vUvw; varying vec3 vCol; varying float vFog; varying float vDist;
void main(){
  vec3 p = position;
  if (uSway > 0.0) { float h = max(p.y, 0.0); vec4 wp = modelMatrix * vec4(p,1.0); p.x += sin(uTime*1.7 + wp.x*0.7 + wp.z*0.5) * uSway * h * 0.05; }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 cp = projectionMatrix * mv;
  if (uSnap > 0.5) { vec2 g = uRes * 0.5; cp.xy = floor(cp.xy / cp.w * g + 0.5) / g * cp.w; }
  gl_Position = cp; vDist = -mv.z;
  vec3 c = uColor;
  #ifdef USE_COLOR
  c *= color;
  #endif
  if (uUnlit > 0.5) { vCol = c + uEmissive; }
  else {
    vec3 n = normalize(normalMatrix * normal);
    vec3 sd = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);
    vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    float nd = max(dot(n, sd), 0.0);
    float hemi = dot(n, up) * 0.5 + 0.5;
    vCol = c * (mix(uGround, uSky, hemi) + uSunColor * nd) + uEmissive;
    if (uLamp.w > 0.0) { vec3 lv = uLamp.xyz - mv.xyz; float ld = length(lv); vCol += c * vec3(1.0, 0.72, 0.42) * uLamp.w * max(dot(n, lv / ld) * 0.6 + 0.4, 0.0) / (1.0 + ld * ld * 0.09); }
  }
  float w = uAffine > 0.5 ? cp.w : 1.0;
  vUvw = vec3((uv + uUvOff) * w, w);
  vFog = uFogOn * clamp((length(mv.xyz) - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
}`;
// Trees, roofs and rocks that stand between the camera and the hero get a dotted hole, so the hero is never hidden.
const CUT = `
uniform vec4 uCut; uniform float uAspect;
void cutHole(vec2 sc, float dist){
  if (uCut.z <= 0.0 || dist > uCut.w - 0.9) return;
  float d = length((sc - uCut.xy) * vec2(uAspect, 1.0)) / uCut.z;
  vec2 q = mod(floor(gl_FragCoord.xy), 2.0); float dither = (q.x * 2.0 + q.y * 3.0 - q.x * q.y * 4.0 + 0.5) / 4.0;
  if (smoothstep(1.0, 0.55, d) * 1.05 > dither) discard;
}`;
const FS = CUT + `
uniform float uCutOn; uniform vec2 uRes; varying float vDist;
uniform sampler2D map; uniform float uHasMap; uniform float uAlphaTest; uniform float uOpacity; uniform vec3 uFogColor;
varying vec3 vUvw; varying vec3 vCol; varying float vFog;
void main(){
  if (uCutOn > 0.5) cutHole(gl_FragCoord.xy / uRes, vDist);
  vec2 uv = vUvw.xy / vUvw.z;
  vec4 t = uHasMap > 0.5 ? texture2D(map, uv) : vec4(1.0);
  if (t.a < uAlphaTest) discard;
  vec3 c = mix(t.rgb * vCol, uFogColor, vFog);
  gl_FragColor = vec4(c, t.a * uOpacity);
}`;

// ---------- Textures ----------
const TEX = new Map();
export function canvasTex(key, w, h, draw, opts = {}) {
  if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.userData.pixel = !opts.smooth;
  setTexFilter(t);
  TEX.set(key, t);
  return t;
}
function setTexFilter(t) {
  const ps1 = GFX.mode === 'ps1' && t.userData.pixel;
  t.magFilter = ps1 ? THREE.NearestFilter : THREE.LinearFilter;
  t.minFilter = ps1 ? THREE.NearestFilter : THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = !ps1;
  t.anisotropy = ps1 ? 1 : 4;
  t.needsUpdate = true;
}

// ---------- Materials ----------
// A spec is a plain description; each look builds its own material from it.
const MATS = new Map();
const SCREEN = { value: new THREE.Vector2(1, 1) };
function specKey(s) { return JSON.stringify(s, (k, v) => (v && v.isTexture ? v.uuid : v)); }
export function mat(spec) {
  const key = GFX.mode + specKey(spec);
  let m = MATS.get(key);
  if (m) return m;
  const col = new THREE.Color(spec.color ?? 0xffffff);
  const em = new THREE.Color(spec.emissive ?? 0x000000);
  if (GFX.mode === 'ps1' || spec.ps1Only) {
    m = new THREE.ShaderMaterial({
      vertexShader: VS, fragmentShader: FS, vertexColors: true,
      uniforms: {
        ...U, map: { value: spec.map || null }, uHasMap: { value: spec.map ? 1 : 0 }, uAlphaTest: { value: spec.alphaTest ?? (spec.transparent ? 0.01 : 0.5) },
        uOpacity: { value: spec.opacity ?? 1 }, uColor: { value: col }, uEmissive: { value: em }, uUnlit: { value: spec.unlit ? 1 : 0 },
        uFogOn: { value: spec.fog === false ? 0 : 1 }, uUvOff: { value: spec.uvOff || new THREE.Vector2() }, uSway: { value: spec.sway || 0 }, uCutOn: { value: spec.cut ? 1 : 0 },
      },
      transparent: !!spec.transparent, side: spec.back ? THREE.BackSide : spec.double ? THREE.DoubleSide : THREE.FrontSide, depthWrite: spec.depthWrite ?? !spec.transparent,
      blending: spec.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
  } else if (spec.unlit) {
    m = new THREE.MeshBasicMaterial({ map: spec.map || null, color: col, vertexColors: true, transparent: !!spec.transparent, opacity: spec.opacity ?? 1,
      alphaTest: spec.alphaTest ?? (spec.transparent ? 0.01 : 0.5), side: spec.back ? THREE.BackSide : spec.double ? THREE.DoubleSide : THREE.FrontSide, fog: spec.fog !== false,
      depthWrite: spec.depthWrite ?? !spec.transparent, blending: spec.additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    if (spec.emissive) m.color.add(em);
  } else {
    m = new THREE.MeshStandardMaterial({ map: spec.map || null, color: col, vertexColors: true, roughness: spec.rough ?? 0.85, metalness: spec.metal ?? 0,
      emissive: em, emissiveIntensity: spec.emissive ? 1.6 : 0, transparent: !!spec.transparent, opacity: spec.opacity ?? 1,
      alphaTest: spec.alphaTest ?? (spec.transparent ? 0.01 : 0.5), side: spec.double ? THREE.DoubleSide : THREE.FrontSide,
      depthWrite: spec.depthWrite ?? !spec.transparent, fog: spec.fog !== false, flatShading: !!spec.flat });
    if (spec.uvOff && spec.map) { m.userData.uvOff = spec.uvOff; }
    if (spec.sway || spec.cut) {
      m.onBeforeCompile = (sh) => {
        if (spec.sway) {
          sh.uniforms.uTime = U.uTime;
          sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
            `#include <begin_vertex>\n{ vec4 wp = modelMatrix * vec4(position,1.0); transformed.x += sin(uTime*1.7 + wp.x*0.7 + wp.z*0.5) * ${spec.sway.toFixed(2)} * max(position.y,0.0) * 0.05; }`);
        }
        if (spec.cut) {
          sh.uniforms.uCut = U.uCut; sh.uniforms.uAspect = U.uAspect; sh.uniforms.uScreen = SCREEN;
          sh.fragmentShader = CUT + 'uniform vec2 uScreen;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  cutHole(gl_FragCoord.xy / uScreen, vViewPosition.z);');
        }
      };
      m.customProgramCacheKey = () => 'sway' + (spec.sway || 0) + (spec.cut ? 'cut' : '');
    }
  }
  m.userData.spec = spec;
  MATS.set(key, m);
  return m;
}

export function ensureColor(geo) {
  if (!geo.attributes.color) {
    const n = geo.attributes.position.count;
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  }
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  return geo;
}
export function mesh(geo, spec, opts = {}) {
  ensureColor(geo);
  const m = new THREE.Mesh(geo, mat(spec));
  m.userData.spec = spec;
  m.castShadow = opts.cast ?? !spec.unlit;
  m.receiveShadow = opts.receive ?? !spec.unlit;
  return m;
}

// Swap every material in a scene to the current look.
export function refreshScene(root) {
  root.traverse((o) => {
    if (o.isMesh || o.isPoints) {
      const s = o.userData.spec;
      if (s) o.material = mat(s);
      // Points must never cast: the shadow pass gives them no size, and Safari then draws them as giant squares.
      if (o.isPoints) o.castShadow = o.receiveShadow = false;
      else if (GFX.mode === 'modern') { o.castShadow = o.userData.cast ?? !(s && (s.unlit || s.transparent)); o.receiveShadow = !(s && s.unlit); }
    }
    if (o.userData.blob) o.visible = GFX.mode === 'ps1';
  });
}

// ---------- Renderer ----------
let lowRT, postScene, postCam, postMat, composer, bloom, renderPass;
export function initGfx(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  r.outputColorSpace = THREE.SRGBColorSpace;
  GFX.renderer = r;
  lowRT = new THREE.WebGLRenderTarget(320, 240, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  postMat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: lowRT.texture }, uLow: { value: new THREE.Vector2(320, 240) }, uCrt: { value: 1 }, uTime: U.uTime, uFlash: { value: new THREE.Vector4(0, 0, 0, 0) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform vec2 uLow; uniform float uCrt; uniform float uTime; uniform vec4 uFlash; varying vec2 vUv;
      const float B[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
      vec3 toSRGB(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
      void main(){
        vec2 uv = vUv;
        if (uCrt > 0.5) { vec2 cc = uv - 0.5; uv = 0.5 + cc * (1.0 + 0.045 * dot(cc, cc) * 4.0) * 0.985; }
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
        vec2 px = floor(uv * uLow);
        vec3 c = toSRGB(texture2D(tDiffuse, (px + 0.5) / uLow).rgb);
        c = mix(c, uFlash.rgb, uFlash.a);
        int bi = int(mod(px.x, 4.0)) + int(mod(px.y, 4.0)) * 4;
        float d = (B[bi] / 16.0 - 0.47) / 31.0 * 1.6;
        c = floor((c + d) * 31.0 + 0.5) / 31.0;
        if (uCrt > 0.5) {
          float row = fract(uv.y * uLow.y);
          c *= 0.80 + 0.26 * smoothstep(0.0, 0.35, row) * smoothstep(1.0, 0.65, row);
          float m = mod(gl_FragCoord.x, 3.0);
          c *= vec3(m < 1.0 ? 1.06 : 0.96, (m >= 1.0 && m < 2.0) ? 1.06 : 0.96, m >= 2.0 ? 1.06 : 0.96);
          vec2 cc = uv - 0.5; c *= 1.0 - dot(cc, cc) * 0.9;
        }
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  postScene = new THREE.Scene();
  postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat); q.frustumCulled = false;
  postScene.add(q);
  composer = new EffectComposer(r);
  renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.5, 0.82);
  composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass());
  setMode(GFX.mode);
  return r;
}

export function setMode(mode) {
  GFX.mode = mode;
  const r = GFX.renderer;
  r.shadowMap.enabled = mode === 'modern';
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = mode === 'modern' ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
  r.toneMappingExposure = 1.05;
  for (const t of TEX.values()) setTexFilter(t);
  resize(GFX.w, GFX.h);
}

export function resize(w, h) {
  GFX.w = w; GFX.h = h;
  const r = GFX.renderer; if (!r) return;
  const pr = GFX.mode === 'modern' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
  r.setPixelRatio(pr);
  r.setSize(w, h, false);
  // The short side is 240 pixels, as on the original hardware.
  const asp = w / h;
  const lw = asp >= 1 ? Math.round(240 * asp) : 240, lh = asp >= 1 ? 240 : Math.round(240 / asp);
  GFX.low.set(lw, lh);
  lowRT.setSize(lw, lh);
  U.uRes.value.set(lw, lh);
  postMat.uniforms.uLow.value.set(lw, lh);
  composer.setPixelRatio(pr); composer.setSize(w, h);
  SCREEN.value.set(Math.floor(w * pr), Math.floor(h * pr)); U.uAspect.value = asp;
}

const FP = new THREE.Vector3(), FV = new THREE.Vector3();
export const flash = { r: 1, g: 1, b: 1, a: 0 };
export function render(scene, camera) {
  const r = GFX.renderer;
  const env = scene.userData.env;
  if (env) {
    U.uFogColor.value.copy(env.fog); U.uFogNear.value = env.near; U.uFogFar.value = env.far;
    U.uSunDir.value.copy(env.sunDir); U.uSunColor.value.copy(env.sun); U.uSky.value.copy(env.sky); U.uGround.value.copy(env.ground);
  }
  // tall phone screens: keep the landscape horizontal field of view so the stage isn't cropped
  const aspect = GFX.w / GFX.h;
  if (camera.userData.baseFov == null) camera.userData.baseFov = camera.fov;
  const base = camera.userData.baseFov, keep = 1.25;
  const fov = aspect < keep ? Math.min(100, 2 * Math.atan(Math.tan(base * Math.PI / 360) * keep / aspect) * 180 / Math.PI) : base;
  if (camera.aspect !== aspect || camera.fov !== fov) { camera.aspect = aspect; camera.fov = fov; camera.updateProjectionMatrix(); }
  const focus = scene.userData.focus; // the hero, in the field
  if (focus && focus.visible !== false) {
    camera.updateMatrixWorld(); FP.copy(focus.position); FP.y += 0.95; const dist = -(FV.copy(FP).applyMatrix4(camera.matrixWorldInverse).z); FP.project(camera);
    U.uCut.value.set(FP.x * 0.5 + 0.5, FP.y * 0.5 + 0.5, 1.75 * focus.scale.y / (dist * Math.tan(camera.fov * Math.PI / 360) * 2) , dist);
  } else U.uCut.value.set(0, 0, 0, 0);
  const lamp = scene.userData.lamp || 0;
  if (focus && lamp) { FV.copy(focus.position); FV.y += 1.9; FV.applyMatrix4(camera.matrixWorldInverse); U.uLamp.value.set(FV.x, FV.y, FV.z, lamp); if (scene.userData.lampLight) scene.userData.lampLight.position.set(focus.position.x, 2.4, focus.position.z); } else U.uLamp.value.set(0, 0, 0, 0);
  if (GFX.mode === 'ps1') {
    U.uSnap.value = 1; U.uAffine.value = 1;
    r.setRenderTarget(lowRT); r.render(scene, camera); r.setRenderTarget(null);
    postMat.uniforms.uCrt.value = GFX.crt ? 1 : 0;
    postMat.uniforms.uFlash.value.set(flash.r, flash.g, flash.b, flash.a);
    r.render(postScene, postCam);
  } else {
    renderPass.scene = scene; renderPass.camera = camera;
    bloom.strength = 0.32 + flash.a * 1.5;
    composer.render();
  }
}
// A small picture of one object, for menus. Returns a canvas.
export function snapshot(obj, camera, size = 96, bg = '#2a2420') {
  const r = GFX.renderer, rt = new THREE.WebGLRenderTarget(size, size, { colorSpace: THREE.NoColorSpace }), sc = new THREE.Scene();
  sc.add(obj, new THREE.HemisphereLight(0xffffff, 0x8a7a60, 2.2)); const sun = new THREE.DirectionalLight(0xfff2dc, 2.6); sun.position.set(-3, 5, 4); sc.add(sun);
  const old = { snap: U.uSnap.value, near: U.uFogNear.value, far: U.uFogFar.value, lamp: U.uLamp.value.w, cut: U.uCut.value.z };
  U.uSnap.value = 0; U.uFogNear.value = 900; U.uFogFar.value = 1000; U.uLamp.value.w = 0; U.uCut.value.z = 0;
  const cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); r.setClearColor(bg, 1); r.setRenderTarget(rt); r.clear(); r.render(sc, camera);
  const px = new Uint8Array(size * size * 4); r.readRenderTargetPixels(rt, 0, 0, size, size, px); r.setRenderTarget(null); r.setClearColor(cc, ca); rt.dispose();
  U.uSnap.value = old.snap; U.uFogNear.value = old.near; U.uFogFar.value = old.far; U.uLamp.value.w = old.lamp; U.uCut.value.z = old.cut;
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const a = ((size - 1 - y) * size + x) * 4, b = (y * size + x) * 4; for (let k = 0; k < 3; k++) im.data[b + k] = 255 * Math.pow(px[a + k] / 255, 1 / 2.2); im.data[b + 3] = 255; }
  g.putImageData(im, 0, 0); return c;
}
export function pixelRatioForScreen() { return GFX.mode === 'ps1' ? GFX.w / GFX.low.x : 1; }
