// Procedural art: canvas textures, low-poly props and buildings, characters and beasts.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex, mesh, ensureColor } from './gfx.js';
import { CHARS } from './data.js';

export const BRUSH = '"Ma Shan Zheng", "STKaiti", "KaiTi", "Kaiti SC", serif';

// ---------- small helpers ----------
let seed = 12345;
export function srand(s) { seed = s >>> 0 || 1; }
export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const R = (a, b) => a + (b - a) * rnd();
export function M(x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) {
  const m = new THREE.Matrix4();
  m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  return m;
}
function hex(c) { return '#' + new THREE.Color(c).getHexString(); }
function shade(c, k) { const col = new THREE.Color(c); col.offsetHSL(0, 0, k); return '#' + col.getHexString(); }
function speckle(g, w, h, cols, n) { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1 + Math.floor(rnd() * 2), 1 + Math.floor(rnd() * 2)); } }

// ---------- textures ----------
export const T = {
  grass: (base = '#5f8a3a') => canvasTex('grass' + base, 64, 64, (g, w, h) => {
    srand(11); g.fillStyle = base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, [shade(base, -0.08), shade(base, 0.06), shade(base, -0.14), shade(base, 0.1)], 700);
    for (let i = 0; i < 40; i++) { g.strokeStyle = shade(base, R(-0.12, 0.12)); g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + R(-2, 2), y - R(2, 5)); g.stroke(); }
  }),
  dirt: (base = '#a88a5e') => canvasTex('dirt' + base, 64, 64, (g, w, h) => {
    srand(21); g.fillStyle = base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, [shade(base, -0.07), shade(base, 0.05), shade(base, -0.12)], 600);
    for (let i = 0; i < 14; i++) { g.fillStyle = shade(base, R(-0.15, 0.1)); g.beginPath(); g.ellipse(rnd() * w, rnd() * h, R(1, 3), R(1, 2), 0, 0, 7); g.fill(); }
  }),
  stone: (base = '#8d8a84') => canvasTex('stone' + base, 64, 64, (g, w, h) => {
    srand(31); g.fillStyle = shade(base, -0.18); g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const ox = (y % 2) * 8; g.fillStyle = shade(base, R(-0.06, 0.06));
      g.fillRect(((x * 16 + ox) % w) + 1, y * 16 + 1, 14, 14); g.fillRect(((x * 16 + ox) % w) + 1 - w, y * 16 + 1, 14, 14);
    }
    speckle(g, w, h, [shade(base, -0.1), shade(base, 0.08)], 300);
  }),
  sand: (base = '#d8b878') => canvasTex('sand' + base, 64, 64, (g, w, h) => {
    srand(41); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.strokeStyle = shade(base, -0.06); g.beginPath(); const y = i * 7 + rnd() * 3; g.moveTo(0, y); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.2 + i) * 1.5); g.stroke(); }
    speckle(g, w, h, [shade(base, 0.06), shade(base, -0.05)], 300);
  }),
  snow: () => canvasTex('snow', 64, 64, (g, w, h) => { srand(51); g.fillStyle = '#e6eef5'; g.fillRect(0, 0, w, h); speckle(g, w, h, ['#d2dde8', '#ffffff', '#c8d4e2'], 500); }),
  plank: (base = '#8a6238') => canvasTex('plank' + base, 64, 64, (g, w, h) => {
    srand(61); for (let i = 0; i < 4; i++) { g.fillStyle = shade(base, R(-0.05, 0.05)); g.fillRect(0, i * 16, w, 15); g.fillStyle = shade(base, -0.2); g.fillRect(0, i * 16 + 15, w, 1); }
    for (let i = 0; i < 30; i++) { g.fillStyle = shade(base, -0.1); g.fillRect(rnd() * w, rnd() * h, R(4, 12), 1); }
  }),
  roof: (base = '#4a5560') => canvasTex('roof' + base, 64, 64, (g, w, h) => {
    srand(71); g.fillStyle = shade(base, -0.1); g.fillRect(0, 0, w, h);
    for (let x = 0; x < 8; x++) { g.fillStyle = shade(base, R(-0.02, 0.06)); g.fillRect(x * 8 + 1, 0, 6, h); g.fillStyle = shade(base, 0.12); g.fillRect(x * 8 + 2, 0, 1, h); }
    for (let y = 0; y < 8; y++) { g.fillStyle = shade(base, -0.2); g.fillRect(0, y * 8 + 7, w, 1); }
  }),
  wall: (plaster = '#ece2cc', beam = '#4a2e1e') => canvasTex('wall' + plaster + beam, 64, 64, (g, w, h) => {
    srand(81); g.fillStyle = plaster; g.fillRect(0, 0, w, h); speckle(g, w, h, [shade(plaster, -0.05), shade(plaster, -0.08)], 200);
    g.fillStyle = beam; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 6, w, 6); g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h); g.fillRect(30, 0, 4, h);
    // lattice window
    g.fillStyle = '#2a1a10'; g.fillRect(9, 16, 16, 20); g.fillRect(39, 16, 16, 20);
    g.fillStyle = '#e8c890'; for (const ox of [9, 39]) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) g.fillRect(ox + 1 + i * 4, 17 + j * 4, 2.6, 2.6);
  }),
  wood: (base = '#7a4a2a') => canvasTex('wood' + base, 32, 32, (g, w, h) => { srand(91); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) { g.fillStyle = shade(base, R(-0.12, 0.06)); g.fillRect(Math.floor(rnd() * w), 0, 1, h); } }),
  rock: (base = '#7d7a74') => canvasTex('rock' + base, 64, 64, (g, w, h) => {
    srand(101); g.fillStyle = base; g.fillRect(0, 0, w, h); speckle(g, w, h, [shade(base, -0.1), shade(base, 0.08), shade(base, -0.16)], 900);
    g.strokeStyle = shade(base, -0.22); for (let i = 0; i < 6; i++) { g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += R(-8, 8); y += R(2, 8); g.lineTo(x, y); } g.stroke(); }
  }),
  bamboo: () => canvasTex('bamboo', 16, 64, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, 0); grd.addColorStop(0, '#3f6e2a'); grd.addColorStop(0.45, '#8fbf55'); grd.addColorStop(1, '#2f5a20');
    g.fillStyle = grd; g.fillRect(0, 0, w, h); g.fillStyle = '#d8e8a0'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 2); g.fillStyle = '#2a4a1a'; for (let y = 2; y < h; y += 16) g.fillRect(0, y, w, 1);
  }),
  leaves: (c1 = '#4f8a32', c2 = '#7fb84a', key = 'bam') => canvasTex('leaves' + key + c1, 64, 64, (g, w, h) => {
    srand(111); g.clearRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(R(-1, 1) + (key === 'bam' ? 0.6 : 0));
      g.fillStyle = rnd() < 0.5 ? c1 : c2; g.beginPath(); g.ellipse(0, 0, key === 'bam' ? 9 : 5, key === 'bam' ? 2 : 4, 0, 0, 7); g.fill(); g.restore();
    }
  }),
  strands: () => canvasTex('strands', 64, 64, (g, w, h) => {
    srand(121); g.clearRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const x = rnd() * w; const len = R(30, 64); g.strokeStyle = rnd() < 0.5 ? '#7ea84a' : '#a4c860'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + R(-3, 3), len / 2, x + R(-2, 2), len); g.stroke(); }
  }),
  reeds: () => canvasTex('reeds', 64, 64, (g, w, h) => {
    srand(131); g.clearRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = rnd() * w; g.strokeStyle = rnd() < 0.5 ? '#a8a060' : '#c8b878'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + R(-6, 6), h * 0.5, x + R(-10, 10), R(4, 20)); g.stroke(); }
    for (let i = 0; i < 8; i++) { g.fillStyle = '#8a6a40'; g.beginPath(); g.ellipse(rnd() * w, R(6, 24), 1.6, 5, 0, 0, 7); g.fill(); }
  }),
  water: (c = '#3a6e8a') => canvasTex('water' + c, 64, 64, (g, w, h) => {
    srand(141); g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.strokeStyle = rnd() < 0.5 ? shade(c, 0.16) : shade(c, -0.08); g.lineWidth = 1; g.beginPath(); const x = rnd() * w, y = rnd() * h, l = R(6, 16); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 2, x + l, y); g.stroke(); }
  }),
  cloth: (c = '#b33a2e', key = 'p') => canvasTex('cloth' + c + key, 32, 32, (g, w, h) => { srand(151); g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, [shade(c, -0.05), shade(c, 0.04)], 120); g.fillStyle = shade(c, 0.15); g.fillRect(0, h - 3, w, 2); }),
  sign: (zh, en, bg = '#2a1a12', fg = '#e8c060') => canvasTex('sign' + zh, 128, 48, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `34px ${BRUSH}`; g.fillText(zh, w / 2, h / 2 + 2);
  }, { smooth: false }),
  banner: (zh, c = '#a8282a', fg = '#f0d890') => canvasTex('banner' + zh + c, 32, 96, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = shade(c, -0.12); g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `24px ${BRUSH}`;
    [...zh].forEach((ch, i) => g.fillText(ch, w / 2, 20 + i * 28));
    g.fillStyle = shade(c, -0.2); for (let x = 0; x < w; x += 6) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 3, h - 5); g.lineTo(x + 6, h); g.fill(); }
  }),
  lantern: () => canvasTex('lantern', 32, 32, (g, w, h) => {
    const grd = g.createRadialGradient(16, 16, 2, 16, 16, 18); grd.addColorStop(0, '#ffd890'); grd.addColorStop(0.6, '#e04a2a'); grd.addColorStop(1, '#8a1a10');
    g.fillStyle = grd; g.fillRect(0, 0, w, h); g.fillStyle = '#3a1008'; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 1, h); g.fillStyle = '#1a0a04'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3);
  }),
  floorPalace: () => canvasTex('palacefloor', 64, 64, (g, w, h) => {
    g.fillStyle = '#2a2436'; g.fillRect(0, 0, w, h); srand(161);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = shade('#3a3250', R(-0.03, 0.03)); g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); }
    g.strokeStyle = '#8a7ab8'; g.lineWidth = 1; g.beginPath(); g.arc(32, 32, 10, 0.6, 5.7); g.stroke();
    speckle(g, w, h, ['#4a4262', '#221c2e'], 150);
  }),
  carpet: () => canvasTex('carpet', 32, 32, (g, w, h) => { g.fillStyle = '#7a1a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8a848'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); g.fillStyle = '#9a2a3a'; for (let y = 0; y < h; y += 8) g.fillRect(8, y + 2, 16, 4); }),
  glow: () => canvasTex('glow', 64, 64, (g, w, h) => { const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.35, 'rgba(255,255,255,0.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = grd; g.fillRect(0, 0, w, h); }, { smooth: true }),
  blob: () => canvasTex('blob', 32, 32, (g, w, h) => { const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16); grd.addColorStop(0, 'rgba(0,0,0,0.55)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grd; g.fillRect(0, 0, w, h); }, { smooth: true }),
};

// ---------- builder: merges static geometry per material ----------
export class Builder {
  constructor() { this.parts = new Map(); this.solids = []; }
  add(geo, spec, m, tint) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    ensureColor(g);
    if (tint) { const c = new THREE.Color(tint); const a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * c.r, a.getY(i) * c.g, a.getZ(i) * c.b); }
    if (m) g.applyMatrix4(m);
    if (this.pre) g.applyMatrix4(this.pre);
    const key = JSON.stringify(spec, (k, v) => (v && v.isTexture ? v.uuid : v));
    if (!this.parts.has(key)) this.parts.set(key, { spec, list: [] });
    this.parts.get(key).list.push(g);
  }
  build(parent, opts = {}) {
    for (const { spec, list } of this.parts.values()) {
      const merged = mergeGeometries(list, false);
      const ms = mesh(merged, spec, opts);
      if (spec.transparent || spec.alphaTest) ms.userData.cast = !spec.transparent;
      parent.add(ms);
    }
    this.parts.clear();
  }
}

// Geometry with UVs scaled to world size so textures tile at a constant density.
export function boxUV(w, h, d, tile = 2) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    const sx = nx > 0.5 ? d : w, sy = ny > 0.5 ? d : h;
    uv.setXY(i, uv.getX(i) * sx / tile, uv.getY(i) * sy / tile);
  }
  return g;
}

// Curved hip roof as a heightfield with up-turned corners.
export function roofGeo(W, D, H, curve = 1.6, lift = 0.35, seg = 10) {
  const g = new THREE.PlaneGeometry(W, D, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  const ridge = Math.max(0, (W - D) / 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const mx = Math.max(0, Math.abs(x) - ridge) / (D / 2), mz = Math.abs(z) / (D / 2);
    const m = Math.min(1, Math.max(mx, mz));
    const ex = Math.abs(x) / (W / 2), ez = Math.abs(z) / (D / 2);
    const y = H * Math.pow(1 - m, curve) + lift * Math.pow(ex, 6) * Math.pow(ez, 6) * 3 + lift * 0.3 * Math.pow(m, 4);
    p.setY(i, y);
    uv.setXY(i, x / 1.5, z / 1.5 + y);
  }
  g.computeVertexNormals();
  return g;
}

// ---------- props ----------
const S = {
  wood: () => ({ map: T.wood('#6a3a22') }), darkwood: () => ({ map: T.wood('#3a2416') }), red: () => ({ map: T.wood('#9a2a1e') }),
  wall: (p, b) => ({ map: T.wall(p, b) }), roof: (c) => ({ map: T.roof(c), double: true }), stone: (c) => ({ map: T.stone(c) }), rock: (c) => ({ map: T.rock(c) }),
};

export function addTree(b, kind, x, z, s = 1, theme = {}) {
  const r = R(0, 6.28);
  if (kind === 'pine') {
    b.add(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 1.4 * s, 5), S.darkwood(), M(x, 0.7 * s, z));
    for (let i = 0; i < 3; i++) {
      const y = (1.1 + i * 0.75) * s, rad = (1.25 - i * 0.32) * s;
      b.add(new THREE.ConeGeometry(rad, 1.3 * s, 6), { color: theme.snow ? 0x9fb5b0 : 0xffffff, map: T.leaves('#2f5a3a', '#3f7048', 'pine') }, M(x, y, z, r + i), theme.snow ? 0xc8d8d0 : 0x2f5a35);
      if (theme.snow) b.add(new THREE.ConeGeometry(rad * 0.62, 0.5 * s, 6), { color: 0xffffff }, M(x, y + 0.42 * s, z, r + i), 0xf0f6ff);
    }
  } else if (kind === 'willow') {
    b.add(new THREE.CylinderGeometry(0.16 * s, 0.26 * s, 2.2 * s, 6), S.darkwood(), M(x, 1.1 * s, z, 0, 1, 1, 1, 0.08, 0.05));
    b.add(new THREE.SphereGeometry(1.3 * s, 7, 5, 0, 6.29, 0, 1.6), { map: T.leaves('#6a9a3a', '#8ab850', 'wil') }, M(x, 2.2 * s, z, r, 1, 0.7), 0x8ab858);
    b.add(new THREE.CylinderGeometry(1.25 * s, 1.5 * s, 2.2 * s, 9, 1, true), { map: T.strands(), transparent: false, alphaTest: 0.5, double: true, sway: 1 }, M(x, 1.35 * s, z, r));
  } else if (kind === 'plum') {
    b.add(new THREE.CylinderGeometry(0.1 * s, 0.2 * s, 1.6 * s, 5), S.darkwood(), M(x, 0.8 * s, z, 0, 1, 1, 1, 0.15, 0));
    for (let i = 0; i < 5; i++) b.add(new THREE.IcosahedronGeometry(R(0.45, 0.7) * s, 0), { color: 0xffffff }, M(x + R(-0.7, 0.7) * s, R(1.6, 2.4) * s, z + R(-0.7, 0.7) * s, r), rnd() < 0.5 ? 0xf0a8c0 : 0xe8889e);
  } else if (kind === 'dead') {
    b.add(new THREE.CylinderGeometry(0.08 * s, 0.2 * s, 2 * s, 5), S.darkwood(), M(x, 1 * s, z, r, 1, 1, 1, 0.1, 0.12));
    for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.03 * s, 0.07 * s, 1 * s, 4), S.darkwood(), M(x + R(-0.3, 0.3), R(1.2, 1.9) * s, z + R(-0.3, 0.3), r + i * 2, 1, 1, 1, R(0.6, 1.1), 0));
  } else if (kind === 'bamboo') {
    const n = 4 + Math.floor(rnd() * 4);
    for (let i = 0; i < n; i++) {
      const bx = x + R(-0.7, 0.7), bz = z + R(-0.7, 0.7), h = R(4.5, 7.5) * s, tilt = R(-0.08, 0.08);
      b.add(new THREE.CylinderGeometry(0.07, 0.09, h, 5), { map: T.bamboo() }, M(bx, h / 2, bz, 0, 1, 1, 1, tilt, R(-0.08, 0.08)));
      for (let k = 0; k < 3; k++) {
        const ly = h * R(0.55, 0.98);
        b.add(new THREE.PlaneGeometry(1.6, 1.0), { map: T.leaves(), alphaTest: 0.5, double: true, sway: 1.4 }, M(bx + tilt * ly, ly, bz, R(0, 3.14), 1, 1, 1, 0, R(-0.3, 0.3)));
      }
    }
  } else if (kind === 'shrub') {
    b.add(new THREE.IcosahedronGeometry(0.7 * s, 0), { map: T.leaves('#4a7a32', '#6a9a3a', 'shr') }, M(x, 0.45 * s, z, r, 1, 0.7, 1), 0x6a9a48);
  } else if (kind === 'reeds') {
    for (let i = 0; i < 2; i++) b.add(new THREE.PlaneGeometry(1.8, 1.4), { map: T.reeds(), alphaTest: 0.5, double: true, sway: 2 }, M(x + R(-0.3, 0.3), 0.7, z + R(-0.3, 0.3), r + i * 1.57));
  } else if (kind === 'rock') {
    const g = new THREE.IcosahedronGeometry(0.8 * s, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * R(0.8, 1.2), p.getY(i) * R(0.6, 1), p.getZ(i) * R(0.8, 1.2));
    g.computeVertexNormals();
    b.add(g, S.rock(theme.rock || '#7d7a74'), M(x, 0.35 * s, z, r));
  } else if (kind === 'flowers') {
    for (let i = 0; i < 6; i++) b.add(new THREE.IcosahedronGeometry(0.09, 0), { color: 0xffffff, unlit: false }, M(x + R(-0.8, 0.8), 0.12, z + R(-0.8, 0.8)), [0xf0d040, 0xf08ab0, 0xffffff, 0xc070e0][i % 4]);
  }
}

function lanternMesh(b, x, y, z, s = 1) {
  b.add(new THREE.SphereGeometry(0.22 * s, 8, 6), { map: T.lantern(), emissive: 0x8a3010, unlit: true }, M(x, y, z, 0, 1, 1.25, 1));
  b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 3), { color: 0x201008 }, M(x, y + 0.45 * s, z));
}

// Building kinds. (x,z) is the centre; rot quarter turns; footprint in metres w×d.
export function addBuilding(b, kind, x, z, rot = 0, o = {}) {
  const ry = rot * Math.PI / 2;
  const P = (lx, ly, lz) => { const v = new THREE.Vector3(lx, ly, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); return [x + v.x, ly, z + v.z]; };
  const MM = (lx, ly, lz, sx = 1, sy = 1, sz = 1, ex = 0) => { const [a, bb, c] = P(lx, ly, lz); return M(a, bb, c, ry + ex, sx, sy, sz); };
  const roofC = o.roof || '#4a5560';
  if (kind === 'house' || kind === 'inn' || kind === 'shop' || kind === 'hall' || kind === 'post') {
    const W = o.w || (kind === 'hall' ? 9 : kind === 'inn' ? 6 : 5), D = o.d || (kind === 'hall' ? 6 : 4.2), H = kind === 'hall' ? 3.6 : 2.6;
    const base = kind === 'hall' ? 0.7 : 0.25;
    b.add(boxUV(W + 0.4, base, D + 0.4), S.stone('#9a958c'), MM(0, base / 2, 0));
    b.add(boxUV(W, H, D, 2.6), S.wall(o.plaster || '#ece2cc', o.beam || '#4a2e1e'), MM(0, base + H / 2, 0));
    // front pillars
    for (const px of [-W / 2 + 0.2, W / 2 - 0.2, ...(kind === 'hall' ? [-W / 6, W / 6] : [])]) b.add(new THREE.CylinderGeometry(0.14, 0.16, H, 6), S.red(), MM(px, base + H / 2, D / 2 + 0.35));
    b.add(boxUV(1.1, 1.8, 0.1), S.darkwood(), MM(0, base + 0.9, D / 2 + 0.01));
    let top = base + H;
    if (kind === 'inn' || kind === 'hall') {
      const H2 = 2.0;
      b.add(roofGeo(W + 1.6, D + 1.6, 0.6, 1.3, 0.25), S.roof(roofC), MM(0, top, 0));
      b.add(boxUV(W * 0.8, H2, D * 0.75, 2.6), S.wall(o.plaster || '#ece2cc', o.beam || '#4a2e1e'), MM(0, top + 0.4 + H2 / 2, 0));
      top += 0.4 + H2;
      // balcony rail
      b.add(boxUV(W * 0.84, 0.35, 0.08), S.red(), MM(0, top - H2 + 0.6, D * 0.39));
    }
    b.add(roofGeo(W + 1.8, D + 1.8, kind === 'hall' ? 2.4 : 1.6, 1.6, 0.4), S.roof(roofC), MM(0, top, 0));
    b.add(boxUV(W * 0.5, 0.2, 0.25), S.roof(roofC), MM(0, top + (kind === 'hall' ? 2.4 : 1.6), 0));
    if (o.sign) {
      const t = T.sign(o.sign, o.sign);
      b.add(new THREE.PlaneGeometry(1.8, 0.68), { map: t, unlit: false }, MM(0, base + H - 0.45, D / 2 + 0.06));
    }
    if (kind !== 'house') { lanternMesh(b, ...P(-0.9, base + 2.1, D / 2 + 0.5)); lanternMesh(b, ...P(0.9, base + 2.1, D / 2 + 0.5)); }
    if (kind === 'shop') {
      b.add(boxUV(W * 0.7, 0.9, 0.7), S.wood(), MM(0, base + 0.45, D / 2 + 0.8));
      b.add(new THREE.PlaneGeometry(W * 0.9, 1.4), { map: T.cloth(o.awning || '#c8a050'), double: true }, MM(0, base + 2.4, D / 2 + 0.9, 1, 1, 1));
      for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.15, 0.12, 0.35, 6), { color: 0xffffff }, MM(-W * 0.25 + i * W * 0.17, base + 1.08, D / 2 + 0.8), [0x8a4a2a, 0x3a5a7a, 0xa08040, 0x6a2a2a][i]);
    }
  } else if (kind === 'pagoda') {
    let y = 0.4; b.add(boxUV(5, 0.8, 5), S.stone('#9a958c'), MM(0, 0.4, 0));
    for (let i = 0; i < 5; i++) {
      const w = 3.6 - i * 0.5, h = 1.6 - i * 0.1;
      b.add(boxUV(w, h, w, 2.6), S.wall('#e8dcc4', '#7a1e18'), MM(0, y + h / 2, 0)); y += h;
      b.add(roofGeo(w + 1.6, w + 1.6, 0.7, 1.4, 0.35), S.roof(roofC), MM(0, y, 0)); y += 0.5;
    }
    b.add(new THREE.ConeGeometry(0.2, 1.6, 6), { color: 0xc8a040, metal: 0.6 }, MM(0, y + 0.8, 0));
  } else if (kind === 'gate') {
    const W = o.w || 6;
    for (const px of [-W / 2, W / 2]) { b.add(new THREE.CylinderGeometry(0.22, 0.26, 4.2, 6), S.red(), MM(px, 2.1, 0)); b.add(boxUV(0.7, 0.5, 0.7), S.stone('#8a857c'), MM(px, 0.25, 0)); }
    b.add(boxUV(W + 1.4, 0.35, 0.4), S.red(), MM(0, 3.8, 0));
    b.add(roofGeo(W + 2.2, 1.4, 0.6, 1.4, 0.4), S.roof(roofC), MM(0, 4.1, 0));
    if (o.sign) b.add(new THREE.PlaneGeometry(2.2, 0.8), { map: T.sign(o.sign, o.sign, '#1a2a3a', '#e8d080') }, MM(0, 3.3, 0.22));
  } else if (kind === 'tent') {
    const c = o.color || '#c8b088';
    b.add(new THREE.ConeGeometry(2.0, 2.6, 6), { map: T.cloth(c, 't') }, MM(0, 1.3, 0));
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 4), S.darkwood(), MM(0, 1.6, 0));
  } else if (kind === 'well') {
    b.add(new THREE.CylinderGeometry(0.8, 0.85, 0.8, 8, 1, true), { ...S.stone('#8a857c'), double: true }, MM(0, 0.4, 0));
    b.add(new THREE.CircleGeometry(0.75, 8).rotateX(-Math.PI / 2), { color: 0x10202a }, MM(0, 0.3, 0));
    for (const px of [-0.7, 0.7]) b.add(boxUV(0.12, 1.8, 0.12), S.darkwood(), MM(px, 0.9, 0));
    b.add(roofGeo(2, 1.4, 0.5, 1.3, 0.2), S.roof(roofC), MM(0, 1.8, 0));
  } else if (kind === 'lantern') {
    b.add(new THREE.CylinderGeometry(0.05, 0.07, 2.2, 5), S.darkwood(), MM(0, 1.1, 0));
    b.add(boxUV(0.6, 0.06, 0.06), S.darkwood(), MM(0.25, 2.15, 0));
    lanternMesh(b, ...P(0.45, 1.85, 0));
  } else if (kind === 'stonelamp') {
    b.add(new THREE.CylinderGeometry(0.15, 0.25, 0.9, 6), S.stone('#9a958c'), MM(0, 0.45, 0));
    b.add(boxUV(0.5, 0.4, 0.5), { color: 0xffffff, emissive: 0x6a4a10 }, MM(0, 1.1, 0), 0xe8d8a0);
    b.add(new THREE.ConeGeometry(0.5, 0.35, 4), S.stone('#8a857c'), MM(0, 1.47, 0, 1, 1, 1, Math.PI / 4));
  } else if (kind === 'tower') {
    for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(new THREE.CylinderGeometry(0.12, 0.14, 5, 5), S.darkwood(), MM(px, 2.5, pz));
    b.add(boxUV(2.6, 0.2, 2.6), S.wood(), MM(0, 3.6, 0)); b.add(boxUV(2.6, 0.6, 0.1), S.wood(), MM(0, 3.95, 1.25));
    b.add(roofGeo(3.4, 3.4, 1.2, 1.3, 0.3), S.roof(roofC), MM(0, 5, 0));
  } else if (kind === 'boat') {
    const g = new THREE.CylinderGeometry(0.9, 0.6, 4, 8, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.rotateX(Math.PI);
    b.add(g, { map: T.wood('#6a4a2a'), double: true }, MM(0, 0.35, 0, 1, 0.55, 1));
    b.add(new THREE.CylinderGeometry(0.75, 0.75, 1.6, 8, 1, true, 0, Math.PI), { map: T.cloth('#8a7a5a', 'b'), double: true }, MM(0, 0.6, 0, 1, 0.8, 1, Math.PI / 2).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)));
  } else if (kind === 'arena') {
    const W = o.w || 10;
    b.add(boxUV(W, 1.2, W), S.stone('#a8a090'), MM(0, 0.6, 0));
    b.add(boxUV(W - 1, 0.05, W - 1), { map: T.carpet() }, MM(0, 1.22, 0));
    for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      b.add(new THREE.CylinderGeometry(0.2, 0.22, 4, 6), S.red(), MM(px * (W / 2 - 0.3), 3.2, pz * (W / 2 - 0.3)));
      b.add(new THREE.PlaneGeometry(0.7, 2.2), { map: T.banner('论剑', '#a8282a') , double: true }, MM(px * (W / 2 - 0.3), 3.6, pz * (W / 2 - 0.3) + 0.25));
    }
  } else if (kind === 'altar') {
    b.add(new THREE.CylinderGeometry(3.2, 3.6, 0.8, 12), S.stone('#4a4262'), MM(0, 0.4, 0));
    b.add(new THREE.TorusGeometry(1.6, 0.22, 6, 16, 4.4), { color: 0xd8d0ff, emissive: 0x5040a0 }, MM(0, 2.6, 0, 1, 1, 1, 0));
  } else if (kind === 'crates') {
    for (let i = 0; i < 3; i++) b.add(boxUV(0.8, 0.8, 0.8, 0.8), S.wood(), MM(R(-0.5, 0.5), 0.4 + (i === 2 ? 0.8 : 0), R(-0.5, 0.5), 1, 1, 1, R(0, 1)));
  } else if (kind === 'jars') {
    for (let i = 0; i < 3; i++) b.add(new THREE.SphereGeometry(0.4, 7, 5), { color: 0xffffff }, MM(R(-0.6, 0.6), 0.38, R(-0.6, 0.6), 1, 1.2, 1), [0x7a4a2a, 0x5a3a20, 0x8a6a3a][i]);
  } else if (kind === 'banner') {
    b.add(new THREE.CylinderGeometry(0.05, 0.06, 4, 4), S.darkwood(), MM(0, 2, 0));
    b.add(new THREE.PlaneGeometry(0.8, 2.4), { map: T.banner(o.text || '蚀月', o.color || '#3a2a5a', o.fg || '#d8d0f0'), double: true, sway: 0.6 }, MM(0.45, 2.6, 0));
  } else if (kind === 'fence') {
    const L = o.len || 4;
    for (let i = 0; i <= L; i += 1) b.add(boxUV(0.1, 1, 0.1), S.wood(), MM(i - L / 2, 0.5, 0));
    b.add(boxUV(L, 0.08, 0.06), S.wood(), MM(0, 0.8, 0)); b.add(boxUV(L, 0.08, 0.06), S.wood(), MM(0, 0.4, 0));
  } else if (kind === 'wallseg') {
    const L = o.len || 4;
    b.add(boxUV(L, 2.6, 1), S.wall(o.plaster || '#d8ccb0', o.beam || '#5a4a3a'), MM(0, 1.3, 0));
    b.add(roofGeo(L + 0.4, 1.6, 0.4, 1.2, 0.05), S.roof(roofC), MM(0, 2.6, 0));
  } else if (kind === 'statue') {
    b.add(boxUV(1.2, 1, 1.2), S.stone('#8a857c'), MM(0, 0.5, 0));
    b.add(new THREE.CylinderGeometry(0.3, 0.5, 1.6, 6), S.stone('#9a958c'), MM(0, 1.8, 0));
    b.add(new THREE.SphereGeometry(0.3, 6, 5), S.stone('#9a958c'), MM(0, 2.85, 0));
  } else if (kind === 'table') {
    b.add(boxUV(1.4, 0.08, 1), S.wood(), MM(0, 0.75, 0));
    for (const [px, pz] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]]) b.add(boxUV(0.08, 0.75, 0.08), S.wood(), MM(px, 0.37, pz));
    b.add(new THREE.CylinderGeometry(0.12, 0.1, 0.2, 6), { color: 0xd8d0c0 }, MM(0.2, 0.88, 0));
  } else if (kind === 'campfire') {
    for (let i = 0; i < 5; i++) b.add(boxUV(0.9, 0.12, 0.12), S.darkwood(), MM(0, 0.08, 0, 1, 1, 1, i * 1.25));
    b.add(new THREE.ConeGeometry(0.35, 0.8, 5), { color: 0xffffff, emissive: 0xc05010, unlit: true }, MM(0, 0.45, 0), 0xffb040);
  } else if (kind === 'bones') {
    for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 4), { color: 0xe8e0c8 }, MM(R(-0.5, 0.5), 0.05, R(-0.5, 0.5), 1, 1, 1, R(0, 3), ), 0xe8e0c8);
  } else if (kind === 'bridge') {
    const L = o.len || 6;
    b.add(boxUV(L, 0.25, 2.4), { map: T.plank() }, MM(0, 0.15, 0));
    for (const pz of [-1.15, 1.15]) { b.add(boxUV(L, 0.1, 0.1), S.red(), MM(0, 0.9, pz)); for (let i = 0; i <= L; i += 1.5) b.add(boxUV(0.12, 0.9, 0.12), S.red(), MM(i - L / 2, 0.5, pz)); }
  } else if (kind === 'cave') {
    b.add(new THREE.SphereGeometry(3, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), { ...S.rock(o.rock || '#6a5a4a'), double: true }, MM(0, 0, 0, 1, 0.9, 0.8));
    b.add(new THREE.CircleGeometry(1.4, 8), { color: 0x000000, unlit: true }, MM(0, 1, 2.32, 1, 1.1, 1));
  }
}

// ---------- characters ----------
// Face texture: eyes, brows and mouth on skin; masks replace the lower face.
function faceTex(key, look) {
  return canvasTex('face' + key, 32, 32, (g, w, h) => {
    g.fillStyle = look.skin; g.fillRect(0, 0, w, h);
    g.fillStyle = shade(look.skin, -0.05); g.fillRect(0, 24, w, 8);
    const eye = look.eye || '#1a1410';
    if (look.mask) { g.fillStyle = look.mask; g.fillRect(2, 6, 28, 26); g.fillStyle = '#100810'; g.fillRect(8, 14, 5, 3); g.fillRect(19, 14, 5, 3); return; }
    g.fillStyle = shade(look.hair, 0.05); g.fillRect(7, 10, 6, 2); g.fillRect(19, 10, 6, 2);
    g.fillStyle = '#ffffff'; g.fillRect(8, 13, 5, 4); g.fillRect(19, 13, 5, 4);
    g.fillStyle = eye; g.fillRect(9 + (look.female ? 0 : 1), 13, 3, 4); g.fillRect(20, 13, 3, 4);
    if (look.female) { g.fillStyle = '#000'; g.fillRect(7, 12, 7, 1); g.fillRect(18, 12, 7, 1); }
    g.fillStyle = shade(look.skin, -0.18); g.fillRect(15, 18, 2, 2);
    g.fillStyle = look.female ? '#c0485a' : shade(look.skin, -0.3); g.fillRect(13, 22, 6, 1.5);
    if (look.beard) { g.fillStyle = look.beard; g.fillRect(9, 24, 14, 8); }
  });
}

const geoCache = new Map();
const G = (k, f) => { if (!geoCache.has(k)) geoCache.set(k, f()); return geoCache.get(k); };
const C = (c) => ({ color: new THREE.Color(c).getHex() });

export function makeChar(look, key = 'npc') {
  const g = new THREE.Group();
  const s = look.scale || 1, big = look.big ? 1.22 : 1;
  const body = new THREE.Group(); g.add(body);
  const add = (parent, geo, spec, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(geo, spec); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const robe = C(look.robe), trim = C(look.trim || look.robe), skin = C(look.skin), hair = C(look.hair), pants = C(look.pants || '#2a2a2a'), belt = C(look.belt || '#3a2a1a');
  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(0.1 * sx * big, 0.62, 0); body.add(leg);
    add(leg, G('leg', () => new THREE.BoxGeometry(0.15, 0.6, 0.17)), pants, 0, -0.3, 0);
    add(leg, G('shoe', () => new THREE.BoxGeometry(0.16, 0.1, 0.26)), C('#1a1410'), 0, -0.57, 0.04);
    legs.push(leg);
  }
  const long = look.female || look.longRobe;
  add(body, G('skirt' + long, () => new THREE.CylinderGeometry(0.22, long ? 0.36 : 0.32, long ? 0.78 : 0.5, 8, 1, true)), { ...robe, double: true }, 0, long ? 0.5 : 0.7, 0, big, 1, big);
  add(body, G('torso', () => new THREE.CylinderGeometry(0.25, 0.21, 0.56, 8)), robe, 0, 1.1, 0, big, 1, big * 0.85);
  add(body, G('collar', () => new THREE.CylinderGeometry(0.15, 0.24, 0.1, 8)), trim, 0, 1.38, 0, big, 1, big * 0.85);
  add(body, G('belt', () => new THREE.CylinderGeometry(0.235, 0.235, 0.09, 8)), belt, 0, 0.86, 0, big, 1, big * 0.85);
  add(body, G('trimV', () => new THREE.BoxGeometry(0.06, 0.5, 0.02)), trim, 0.05, 1.1, 0.215 * big * 0.85 + 0.005);
  if (look.fur) add(body, G('fur', () => new THREE.TorusGeometry(0.24, 0.09, 5, 8)), C('#d8c8a0'), 0, 1.36, 0, big, big, big).rotation.x = Math.PI / 2;
  // arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(0.3 * sx * big, 1.32, 0); body.add(arm);
    add(arm, G('arm', () => new THREE.BoxGeometry(0.13, 0.48, 0.14)), robe, 0, -0.22, 0);
    add(arm, G('cuff', () => new THREE.BoxGeometry(0.15, 0.06, 0.16)), trim, 0, -0.44, 0);
    add(arm, G('hand', () => new THREE.BoxGeometry(0.1, 0.11, 0.11)), skin, 0, -0.52, 0);
    arms.push(arm);
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 1.45, 0); body.add(head);
  add(head, G('head', () => new THREE.IcosahedronGeometry(0.2, 1)), skin, 0, 0.17, 0, 1, 1.1, 1);
  const face = add(head, G('face', () => new THREE.PlaneGeometry(0.3, 0.3)), { map: faceTex(key, look) }, 0, 0.16, 0.175);
  face.castShadow = false;
  const hs = look.hs || 'topknot';
  if (hs !== 'bald' && hs !== 'hat') add(head, G('cap', () => new THREE.SphereGeometry(0.215, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.52)), hair, 0, 0.2, -0.02, 1, 1.05, 1.02);
  if (hs === 'ponytail') { add(head, G('tail', () => new THREE.CylinderGeometry(0.05, 0.08, 0.6, 5)), hair, 0, 0.05, -0.22).rotation.x = 0.35; }
  if (hs === 'long') { add(head, G('longback', () => new THREE.BoxGeometry(0.36, 0.7, 0.08)), hair, 0, -0.08, -0.17); add(head, G('bun', () => new THREE.SphereGeometry(0.09, 6, 4)), hair, 0, 0.42, -0.06); }
  if (hs === 'topknot') { add(head, G('knot', () => new THREE.SphereGeometry(0.08, 6, 4)), hair, 0, 0.43, -0.02); add(head, G('pin', () => new THREE.BoxGeometry(0.22, 0.02, 0.02)), C('#d8c070'), 0, 0.44, -0.02); }
  if (hs === 'messy') for (let i = 0; i < 5; i++) { const m = add(head, G('spike', () => new THREE.ConeGeometry(0.06, 0.18, 4)), hair, Math.cos(i * 1.25) * 0.12, 0.36, Math.sin(i * 1.25) * 0.12 - 0.03); m.rotation.set(Math.sin(i * 1.25) * 0.6, 0, -Math.cos(i * 1.25) * 0.6); }
  if (hs === 'bun') add(head, G('bun2', () => new THREE.SphereGeometry(0.1, 6, 4)), hair, 0, 0.34, -0.12);
  if (hs === 'hat') add(head, G('hat', () => new THREE.ConeGeometry(0.46, 0.22, 10, 1, true)), { color: 0xc8a868, double: true }, 0, 0.42, 0);
  if (look.band) add(head, G('band', () => new THREE.CylinderGeometry(0.212, 0.212, 0.05, 8, 1, true)), { ...C(look.band), double: true }, 0, 0.26, 0, 1, 1, 1);
  if (look.beard) add(head, G('beard', () => new THREE.ConeGeometry(0.1, 0.32, 5)), C(look.beard), 0, -0.07, 0.12).rotation.x = Math.PI;
  if (look.tassel) add(body, G('tassel', () => new THREE.BoxGeometry(0.05, 0.3, 0.05)), { ...C(look.tassel), emissive: 0x0a3018 }, 0.2, 0.7, 0.12);
  // weapon in right hand
  const hand = arms[1];
  const wpn = new THREE.Group(); wpn.position.set(0, -0.55, 0.04); hand.add(wpn);
  const w = look.weapon;
  if (w === 'sword' || w === 'saber') {
    add(wpn, G('blade' + w, () => new THREE.BoxGeometry(0.04, w === 'saber' ? 0.8 : 0.95, 0.09)), { color: 0xdfe8f0, metal: 0.8, rough: 0.3 }, 0, -0.5, 0.06).rotation.x = w === 'saber' ? 0.12 : 0;
    add(wpn, G('guard', () => new THREE.BoxGeometry(0.06, 0.04, 0.22)), C('#c8a040'), 0, -0.03, 0.04);
    add(wpn, G('hilt', () => new THREE.CylinderGeometry(0.025, 0.025, 0.18, 4)), C('#4a2a1a'), 0, 0.06, 0.04);
    wpn.rotation.x = -1.35;
  } else if (w === 'fan') {
    add(wpn, G('fan', () => new THREE.CircleGeometry(0.32, 6, 0, 1.9)), { color: 0xf0ece0, double: true }, 0, 0, 0.05).rotation.set(0, Math.PI / 2, 0.6);
  } else if (w === 'staff') {
    add(wpn, G('staff', () => new THREE.CylinderGeometry(0.03, 0.03, 2.0, 5)), C('#7a4a22'), 0, 0, 0.05).rotation.x = Math.PI / 2;
  } else if (w === 'whip') {
    add(wpn, G('whip', () => new THREE.TorusGeometry(0.2, 0.02, 3, 10)), C('#2a3a2a'), 0, -0.15, 0.1);
  } else if (w === 'bow') {
    add(wpn, G('bow', () => new THREE.TorusGeometry(0.45, 0.02, 3, 10, Math.PI)), C('#5a3a1a'), 0, 0, 0.1).rotation.z = Math.PI / 2;
  } else if (w === 'darts') {
    add(wpn, G('dart', () => new THREE.ConeGeometry(0.03, 0.2, 4)), { color: 0xd0d8e0, metal: 0.7 }, 0, -0.05, 0.08).rotation.x = Math.PI / 2;
  }
  // blob shadow for PS1 mode
  const blob = mesh(G('blob', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), { map: T.blob(), transparent: true, unlit: true, depthWrite: false }, { cast: false, receive: false });
  blob.position.y = 0.03; blob.scale.setScalar(0.9 * big); blob.userData.blob = true; blob.renderOrder = -1; g.add(blob);
  g.scale.setScalar(s);
  g.userData.rig = { body, legs, arms, head, wpn, walk: 0 };
  if (look.glow) { const gl = mesh(G('aura', () => new THREE.SphereGeometry(0.9, 8, 6)), { color: new THREE.Color(look.glow).getHex(), transparent: true, opacity: 0.18, unlit: true, additive: true, depthWrite: false }, { cast: false }); gl.position.y = 1; g.add(gl); }
  return g;
}

export function charLook(id) { return CHARS[id].look; }

// Beasts are simple primitive sculptures.
export function makeBeast(kind, color = '#888888') {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const c = C(color), dark = C(shade(color, -0.18)), eye = { color: 0xffe060, emissive: 0x806010, unlit: true };
  const add = (geo, spec, x, y, z, rx = 0, ry = 0, rz = 0, p = body) => { const m = mesh(geo, spec); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); p.add(m); return m; };
  const legs = [];
  if (kind === 'wolf') {
    add(new THREE.BoxGeometry(0.5, 0.45, 1.1), c, 0, 0.75, 0);
    const head = new THREE.Group(); head.position.set(0, 1.0, 0.62); body.add(head);
    add(new THREE.BoxGeometry(0.36, 0.34, 0.4), c, 0, 0, 0, 0, 0, 0, head); add(new THREE.BoxGeometry(0.2, 0.18, 0.3), dark, 0, -0.06, 0.3, 0, 0, 0, head);
    for (const sx of [-1, 1]) { add(new THREE.ConeGeometry(0.07, 0.2, 4), dark, 0.12 * sx, 0.24, -0.05, 0, 0, 0, head); add(new THREE.BoxGeometry(0.05, 0.04, 0.02), eye, 0.1 * sx, 0.06, 0.21, 0, 0, 0, head); }
    add(new THREE.ConeGeometry(0.1, 0.6, 4), c, 0, 0.85, -0.75, -2.2);
    for (const [x, z] of [[-0.18, 0.4], [0.18, 0.4], [-0.18, -0.4], [0.18, -0.4]]) { const l = new THREE.Group(); l.position.set(x, 0.55, z); body.add(l); add(new THREE.BoxGeometry(0.12, 0.55, 0.12), dark, 0, -0.27, 0, 0, 0, 0, l); legs.push(l); }
    g.userData.rig = { body, legs, arms: [], head, quad: true };
  } else if (kind === 'snake') {
    for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.16 - i * 0.012, 6, 5), i % 2 ? dark : c, Math.sin(i * 1.1) * 0.35, 0.14, -i * 0.22 + 0.2);
    const head = new THREE.Group(); head.position.set(0, 0.55, 0.45); body.add(head);
    add(new THREE.CylinderGeometry(0.13, 0.16, 0.5, 6), c, 0, -0.25, -0.1, 0.4); add(new THREE.BoxGeometry(0.26, 0.14, 0.32), c, 0, 0, 0.1, 0, 0, 0, head);
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.04, 0.04, 0.04), eye, 0.1 * sx, 0.05, 0.22, 0, 0, 0, head);
    g.userData.rig = { body, legs: [], arms: [], head, coil: true };
  } else if (kind === 'monkey') {
    add(new THREE.SphereGeometry(0.3, 7, 5), c, 0, 0.75, 0); const head = new THREE.Group(); head.position.set(0, 1.15, 0.1); body.add(head);
    add(new THREE.SphereGeometry(0.2, 7, 5), c, 0, 0, 0, 0, 0, 0, head); add(new THREE.SphereGeometry(0.13, 6, 4), C('#e0b890'), 0, -0.03, 0.12, 0, 0, 0, head);
    for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(0.04, 0.04, 0.02), { color: 0x101010 }, 0.07 * sx, 0.04, 0.18, 0, 0, 0, head); add(new THREE.SphereGeometry(0.07, 5, 4), C('#e0b890'), 0.2 * sx, 0.03, 0, 0, 0, 0, head); }
    for (const sx of [-1, 1]) { const a = new THREE.Group(); a.position.set(0.3 * sx, 0.95, 0); body.add(a); add(new THREE.BoxGeometry(0.09, 0.55, 0.09), c, 0, -0.27, 0, 0, 0, 0, a); legs.push(a); }
    add(new THREE.TorusGeometry(0.3, 0.035, 4, 8, 3.5), c, 0, 0.6, -0.35, 0, 1.57, 0);
    g.userData.rig = { body, legs, arms: [], head };
  } else if (kind === 'moth') {
    add(new THREE.CylinderGeometry(0.08, 0.12, 0.6, 6), dark, 0, 1.3, 0, 1.2);
    const wingT = canvasTex('mothwing' + color, 32, 32, (gg, w, h) => { gg.fillStyle = color; gg.beginPath(); gg.ellipse(16, 16, 15, 12, 0, 0, 7); gg.fill(); gg.fillStyle = '#f0e0a0'; gg.beginPath(); gg.arc(18, 14, 6, 0, 7); gg.fill(); gg.fillStyle = '#201030'; gg.beginPath(); gg.arc(18, 14, 3, 0, 7); gg.fill(); });
    const wings = [];
    for (const sx of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(0, 1.35, 0); body.add(wg); const m = add(new THREE.PlaneGeometry(0.9, 0.8), { map: wingT, alphaTest: 0.5, double: true }, 0.45 * sx, 0, 0, -Math.PI / 2, 0, 0, wg); if (sx < 0) m.scale.x = -1; wings.push(wg); }
    g.userData.rig = { body, legs: [], arms: [], wings, fly: true };
  } else if (kind === 'scorpion') {
    add(new THREE.SphereGeometry(0.45, 7, 5), c, 0, 0.45, 0, 0, 0, 0).scale.set(1, 0.5, 1.4);
    for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.15 - i * 0.015, 6, 4), dark, 0, 0.55 + Math.sin(i * 0.6) * 0.6 * (i / 4), -0.6 - Math.cos(i * 0.5) * 0.22 * i + (i > 2 ? 0.25 * (i - 2) : 0));
    add(new THREE.ConeGeometry(0.07, 0.25, 4), C('#f0d060'), 0, 1.25, -0.4, 2.5);
    for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(0.1, 0.1, 0.5), c, 0.35 * sx, 0.45, 0.6, 0, 0.4 * sx); add(new THREE.BoxGeometry(0.2, 0.12, 0.25), dark, 0.45 * sx, 0.45, 0.9); for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(0.5, 0.05, 0.05), dark, 0.45 * sx, 0.3, -0.2 + k * 0.25, 0, 0, -0.5 * sx); }
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.05, 0.03), eye, 0.1 * sx, 0.62, 0.55);
    g.userData.rig = { body, legs: [], arms: [] };
  }
  const blob = mesh(G('blob', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), { map: T.blob(), transparent: true, unlit: true, depthWrite: false }, { cast: false, receive: false });
  blob.position.y = 0.03; blob.scale.setScalar(1.2); blob.userData.blob = true; g.add(blob);
  return g;
}

export function makeLook(look, key) {
  if (!look) return makeChar({ skin: '#d9a982', hair: '#151213', robe: '#6a6a6a' }, key);
  if (look.k === 'human') return makeChar(look, key);
  if (look.k === 'char') { const l = { ...CHARS[look.id].look, glow: look.glow }; return makeChar(l, look.id + (look.glow ? 'g' : '')); }
  return makeBeast(look.k, look.color);
}

// Walk/idle animation; t is time, moving is speed 0..1.
export function animate(g, t, moving, dt) {
  const r = g.userData.rig; if (!r) return;
  r.walk = (r.walk || 0) + dt * (moving ? 9 : 0);
  const sw = moving ? Math.sin(r.walk) : 0;
  if (r.quad) { r.legs.forEach((l, i) => (l.rotation.x = sw * 0.6 * (i % 2 ? 1 : -1) * (i < 2 ? 1 : -1))); r.body.position.y = Math.abs(Math.sin(t * 2)) * 0.02; return; }
  if (r.fly) { r.wings[0].rotation.z = Math.sin(t * 12) * 0.6; r.wings[1].rotation.z = -Math.sin(t * 12) * 0.6; r.body.position.y = Math.sin(t * 3) * 0.12; return; }
  if (r.coil) { r.body.rotation.y = Math.sin(t * 2) * 0.15; r.head.position.y = 0.55 + Math.sin(t * 3) * 0.05; return; }
  if (r.legs.length === 2 && !r.quad && r.arms.length === 2) {
    r.legs[0].rotation.x = sw * 0.6; r.legs[1].rotation.x = -sw * 0.6;
    if (!r.pose) { r.arms[0].rotation.x = -sw * 0.5; r.arms[1].rotation.x = sw * 0.5 + (moving ? 0 : 0.1); r.arms[0].rotation.z = 0.08; r.arms[1].rotation.z = -0.08; }
    r.body.position.y = moving ? Math.abs(Math.cos(r.walk)) * 0.05 : Math.sin(t * 2.2) * 0.012;
  } else if (r.legs.length) {
    r.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 5 + i) * 0.4)); r.body.position.y = Math.abs(Math.sin(t * 4)) * 0.06;
  }
}

// Battle poses: 'ready', 'strike', 'cast', 'hurt', 'down', 'guard'.
export function pose(g, p) {
  const r = g.userData.rig; if (!r || r.arms.length < 2) { if (r) r.pose = p; if (r && p === 'down') g.rotation.z = 1.3; else if (r) g.rotation.z = 0; return; }
  r.pose = p === 'idle' ? null : p;
  const [aL, aR] = r.arms; g.rotation.z = 0; r.body.rotation.set(0, 0, 0); r.body.position.y = 0;
  aL.rotation.set(0, 0, 0.08); aR.rotation.set(0, 0, -0.08); r.head.rotation.set(0, 0, 0);
  if (p === 'ready') { aR.rotation.set(-0.9, 0, -0.2); aL.rotation.set(-0.4, 0, 0.4); r.body.rotation.x = 0.08; }
  if (p === 'strike') { aR.rotation.set(-2.4, 0, -0.4); aL.rotation.set(0.5, 0, 0.6); r.body.rotation.x = 0.25; }
  if (p === 'slash') { aR.rotation.set(0.6, 0, -1.4); aL.rotation.set(-0.6, 0, 0.5); r.body.rotation.y = -0.5; }
  if (p === 'cast') { aR.rotation.set(-1.5, 0, -0.3); aL.rotation.set(-1.5, 0, 0.3); r.head.rotation.x = -0.15; }
  if (p === 'palm') { aR.rotation.set(-1.6, 0, 0); aL.rotation.set(-0.2, 0, 0.6); r.body.rotation.x = 0.15; }
  if (p === 'hurt') { r.body.rotation.x = -0.3; aR.rotation.set(0.3, 0, -0.5); aL.rotation.set(0.3, 0, 0.5); r.head.rotation.x = -0.3; }
  if (p === 'guard') { aR.rotation.set(-1.2, 0.5, -0.8); aL.rotation.set(-1.2, -0.5, 0.8); r.body.rotation.x = 0.1; }
  if (p === 'down') { g.rotation.z = 0; r.body.rotation.x = -1.35; r.body.position.y = -0.35; }
  if (p === 'victory') { aR.rotation.set(-2.9, 0, -0.2); aL.rotation.set(0, 0, 0.3); }
}
