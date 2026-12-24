// Blender-made model parts (assets/*.glb, built by tools/build_*.py). Everything here is optional:
// if a file cannot be loaded, geo() returns null and models.js draws its built-in simple shapes.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const FILES = [['chars', 343], ['beasts', 233], ['world', 2339]]; // name, rough size in KB (for the progress bar only)
const GEO = new Map();
export const ASSETS = { loaded: [], failed: [], ready: false };

export const geo = (name) => GEO.get(name) || null;
export const names = (prefix) => [...GEO.keys()].filter((k) => k.startsWith(prefix));

async function fetchBuf(url, onBytes) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); onBytes(b.byteLength); return b; }
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onBytes(value.length); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out.buffer;
}

export async function loadAssets(onProgress = () => {}, stall = 15000) {
  const total = FILES.reduce((s, f) => s + f[1] * 1024, 0); let got = 0, last = performance.now();
  const tick = (n) => { got += n; last = performance.now(); onProgress(Math.min(1, got / total)); };
  const loader = new GLTFLoader();
  const one = async ([name]) => {
    try {
      const buf = await fetchBuf(new URL(`../assets/${name}.glb`, import.meta.url).href, tick);
      const gltf = await loader.parseAsync(buf, '');
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        let g = o.geometry; if (g.index) g = g.toNonIndexed();
        const c = g.attributes.color, n = g.attributes.position.count, col = new Float32Array(n * 3).fill(1);
        if (c) for (let i = 0; i < n; i++) { col[i * 3] = c.getX(i); col[i * 3 + 1] = c.getY(i); col[i * 3 + 2] = c.getZ(i); }
        const out = new THREE.BufferGeometry();
        const f3 = (at) => { const v = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v[i * 3] = at.getX(i); v[i * 3 + 1] = at.getY(i); v[i * 3 + 2] = at.getZ(i); } return new THREE.BufferAttribute(v, 3); }; // files hold packed numbers
        out.setAttribute('position', f3(g.attributes.position));
        out.setAttribute('normal', f3(g.attributes.normal));
        out.setAttribute('color', new THREE.BufferAttribute(col, 3));
        out.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
        out.applyMatrix4(o.matrixWorld);
        GEO.set(o.name.replace('__', '.'), out);
      });
      ASSETS.loaded.push(name);
    } catch (e) { ASSETS.failed.push(name); console.warn('Model pack not loaded, using simple shapes:', name, e.message || e); }
  };
  // Slow connections may take their time; give up only when nothing has arrived for a while.
  let watch; const stalled = new Promise((r) => { watch = setInterval(() => { if (performance.now() - last > stall) r(); }, 500); });
  await Promise.race([Promise.all(FILES.map(one)), stalled]); clearInterval(watch);
  ASSETS.ready = true; onProgress(1);
}

// Box projection so textures keep an even size on any shape. Returns a new geometry.
export function boxMap(g, scale = 1) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i += 3) {
    let nx = 0, ny = 0, nz = 0; for (let k = 0; k < 3; k++) { nx += Math.abs(n.getX(i + k)); ny += Math.abs(n.getY(i + k)); nz += Math.abs(n.getZ(i + k)); }
    for (let k = i; k < i + 3; k++) {
      const x = p.getX(k) * scale, y = p.getY(k) * scale, z = p.getZ(k) * scale;
      if (ny > nx && ny > nz) uv.setXY(k, x, z); else if (nx > nz) uv.setXY(k, z, y); else uv.setXY(k, x, y);
    }
  }
  return g;
}
