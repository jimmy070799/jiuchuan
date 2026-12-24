import { IN } from './input.js';
// Exploration: builds a map scene, moves the hero, NPCs, chests, exits, encounters.
import * as THREE from 'three';
import { mesh, canvasTex, refreshScene, GFX } from './gfx.js';
import { T, Builder, addTree, addBuilding, putModel, hasModel, GRAIN, M, srand, rnd, boxUV, makeChar, makeLook, animate } from './models.js';
import { MAPS, THEMES, TILE, worldGrid, LOCS, BARRIERS, worldArea, NPC_LOOKS } from './maps.js';
import { CHARS, ENEMIES } from './data.js';
import { tr } from './i18n.js';

const BLOCK = new Set(['~', '#', 'T', 'P', 'W', 'M', 'B', 'r', ' ', 'X', '^', 'h', 'D']);

// ---------- sky & environment ----------
const ENVS = {
  day: { top: '#7fa8d2', hor: '#ece6d2', fog: '#dcdfd2', near: 26, far: 115, sun: [1.15, 1.06, 0.92], sunDir: [0.45, 0.8, 0.4], sky: '#a8bcd0', ground: '#7a6a50', amb: 0.62, mt: ['#5a6a7c', '#7d8c9c', '#a2aebb'] },
  dusk: { top: '#3c3c5e', hor: '#e49a6a', fog: '#b8907a', near: 16, far: 80, sun: [1.2, 0.8, 0.55], sunDir: [-0.6, 0.45, 0.4], sky: '#8a7a9a', ground: '#5a4a3a', amb: 0.55, mt: ['#3a3048', '#5a4a5a', '#8a6a6a'] },
  snow: { top: '#98aec4', hor: '#eef2f6', fog: '#dfe6ec', near: 18, far: 95, sun: [1.0, 1.0, 1.05], sunDir: [0.3, 0.85, 0.4], sky: '#b8c8d8', ground: '#8a909a', amb: 0.7, mt: ['#6a7a8c', '#90a0b0', '#c0ccd8'] },
  mist: { top: '#8aa898', hor: '#dce4d4', fog: '#c4d2c0', near: 8, far: 62, sun: [0.95, 1.0, 0.88], sunDir: [0.35, 0.85, 0.3], sky: '#a8c0a8', ground: '#5a6a4a', amb: 0.66, mt: ['#4a6050', '#6a8070', '#98aa98'] },
  desert: { top: '#5a90cc', hor: '#f2dcaa', fog: '#e8d2a2', near: 26, far: 120, sun: [1.25, 1.1, 0.85], sunDir: [0.5, 0.75, 0.35], sky: '#b0c0d0', ground: '#a07a4a', amb: 0.6, mt: ['#a0704a', '#c09068', '#dab890'] },
  night: { top: '#080a1c', hor: '#2a2a4c', fog: '#181a30', near: 14, far: 70, sun: [0.42, 0.48, 0.75], sunDir: [0.3, 0.8, -0.4], sky: '#3a4270', ground: '#1a1a2a', amb: 0.55, mt: ['#141628', '#20223a', '#30324e'], moon: true },
};

function mountainTex(col, seedN, snow) {
  return canvasTex('mtn' + col + seedN + (snow ? 's' : ''), 512, 128, (g, w, h) => {
    srand(seedN * 97 + 3);
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, col); grd.addColorStop(1, col + '00');
    g.fillStyle = grd; g.beginPath(); g.moveTo(0, h);
    let y = h * 0.6;
    const peaks = [];
    for (let x = 0; x <= w; x += 4) {
      const n = Math.sin(x * 0.013 + seedN) * 0.22 + Math.sin(x * 0.041 + seedN * 2) * 0.1 + Math.sin(x * 0.11) * 0.03;
      y = h * (0.52 - n * (0.9 + seedN * 0.1));
      g.lineTo(x, y); if (x % 64 === 0) peaks.push([x, y]);
    }
    g.lineTo(w, h); g.closePath(); g.fill();
    // ink strokes along ridges
    g.globalAlpha = 0.25; g.strokeStyle = '#000'; g.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const x = rnd() * w; g.beginPath(); g.moveTo(x, h * 0.35 + rnd() * h * 0.3); g.lineTo(x + rnd() * 8 - 4, h * 0.7); g.stroke(); }
    g.globalAlpha = 1;
    if (snow) { g.fillStyle = 'rgba(255,255,255,0.75)'; for (const [x, py] of peaks) { g.beginPath(); g.moveTo(x - 10, py + 10); g.lineTo(x, py); g.lineTo(x + 10, py + 10); g.fill(); } }
  }, { smooth: true, clamp: false });
}
function cloudTex() {
  return canvasTex('cloud', 128, 64, (g, w, h) => {
    srand(5); for (let i = 0; i < 18; i++) { const x = 20 + rnd() * 88, y = 24 + rnd() * 16, r = 10 + rnd() * 14; const grd = g.createRadialGradient(x, y, 0, x, y, r); grd.addColorStop(0, 'rgba(255,255,255,0.8)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = grd; g.fillRect(0, 0, w, h); }
  }, { smooth: true, clamp: true });
}

export function makeSky(kind, themeSnow) {
  const E = ENVS[kind];
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(420, 16, 10);
  const top = new THREE.Color(E.top), hor = new THREE.Color(E.hor);
  const col = [];
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 420; const k = Math.pow(Math.max(0, y), 0.55); const c = hor.clone().lerp(top, k); if (y < 0) c.copy(hor).multiplyScalar(0.9); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const sky = mesh(geo, { unlit: true, fog: false, back: true }, { cast: false, receive: false });
  g.add(sky);
  E.mt.forEach((c, i) => {
    const r = 330 - i * 55;
    const cyl = new THREE.CylinderGeometry(r, r, 120 - i * 15, 24, 1, true);
    const m = mesh(cyl, { map: mountainTex(c, i + 1, themeSnow || kind === 'snow'), unlit: true, fog: false, transparent: true, double: true, depthWrite: false }, { cast: false, receive: false });
    m.position.y = 25 - i * 6; m.rotation.y = i * 1.3; m.renderOrder = -10 + i;
    g.add(m);
  });
  if (E.moon) {
    const moon = mesh(new THREE.CircleGeometry(16, 16), { color: 0xf0ecd8, unlit: true, fog: false, emissive: 0x605a40 }, { cast: false, receive: false });
    moon.position.set(120, 150, -300); moon.lookAt(0, 0, 0); g.add(moon);
  } else if (kind !== 'mist') {
    const sun = mesh(new THREE.CircleGeometry(12, 16), { map: T.glow(), color: 0xfff0c8, unlit: true, fog: false, transparent: true, additive: true, depthWrite: false }, { cast: false, receive: false });
    sun.position.set(E.sunDir[0] * 300, Math.max(40, E.sunDir[1] * 200), -280); sun.lookAt(0, 0, 0); sun.scale.setScalar(2.4); g.add(sun);
  }
  for (let i = 0; i < 7; i++) {
    const c = mesh(new THREE.PlaneGeometry(90, 40), { map: cloudTex(), unlit: true, fog: false, transparent: true, depthWrite: false, opacity: kind === 'night' ? 0.25 : 0.7, double: true }, { cast: false, receive: false });
    const a = i * 0.9 + 0.3; c.position.set(Math.cos(a) * 260, 70 + (i % 3) * 18, Math.sin(a) * 260); c.lookAt(0, c.position.y, 0); g.add(c);
  }
  g.renderOrder = -20;
  return g;
}

export function envFor(kind, theme) {
  const E = ENVS[kind];
  const env = {
    fog: new THREE.Color(E.fog), near: E.near * (theme && theme.fog ? theme.fog : 1), far: E.far * (theme && theme.fog ? theme.fog : 1),
    sun: new THREE.Color(...E.sun), sunDir: new THREE.Vector3(...E.sunDir).normalize(),
    sky: new THREE.Color(E.sky).multiplyScalar(E.amb), ground: new THREE.Color(E.ground).multiplyScalar(E.amb * 0.9), kind,
  };
  return env;
}
export function applyLights(scene, env) {
  for (const o of scene.children.filter((c) => c.isLight)) scene.remove(o);
  const hemi = new THREE.HemisphereLight(env.sky.clone().multiplyScalar(2.2), env.ground.clone().multiplyScalar(2.2), 1.0);
  if (env.kind === 'night') hemi.intensity = 2.6; // keep dark halls readable
  const sun = new THREE.DirectionalLight(env.sun.clone(), env.kind === 'night' ? 3.4 : 2.6);
  sun.position.copy(env.sunDir).multiplyScalar(40);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 120;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  scene.add(hemi, sun, sun.target);
  scene.userData.lamp = env.kind === 'night' ? 1.5 : 0; scene.userData.lampLight = null;
  if (env.kind === 'night') { const l = new THREE.PointLight(0xffb870, 26, 16, 1.6); scene.add(l); scene.userData.lampLight = l; l.position.set(0, 5, 0); }
  scene.userData.sun = sun;
  scene.fog = new THREE.Fog(env.fog, env.near, env.far * 1.15);
  scene.background = env.fog.clone();
  scene.userData.env = env;
}

// ---------- particles ----------
function particles(kind, count = 260) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { pos[i * 3] = (Math.random() - 0.5) * 40; pos[i * 3 + 1] = Math.random() * 14; pos[i * 3 + 2] = (Math.random() - 0.5) * 40; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const color = { snow: 0xffffff, petals: 0xf4a8c0, leaves: 0x9ac860, dust: 0xe8d0a0, motes: 0xb8a8ff, fireflies: 0xf8f080 }[kind];
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: kind === 'dust' ? 0.12 : 0.16, map: T.glow(), transparent: true, depthWrite: false, opacity: 0.9, blending: kind === 'motes' || kind === 'fireflies' ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.userData.kind = kind; m.frustumCulled = false;
  return m;
}
function updateParticles(p, dt, t, center) {
  const a = p.geometry.attributes.position; const k = p.userData.kind;
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    if (k === 'snow') { y -= dt * 1.2; x += Math.sin(t + i) * dt * 0.4; }
    else if (k === 'petals' || k === 'leaves') { y -= dt * 0.7; x += dt * 0.8 + Math.sin(t * 2 + i) * dt * 0.5; }
    else if (k === 'dust') { x += dt * 3.5; y += Math.sin(t + i) * dt * 0.2; }
    else { y += Math.sin(t * 1.5 + i) * dt * 0.3; x += Math.cos(t + i * 2) * dt * 0.3; }
    if (y < 0) y += 14; if (x - center.x > 20) x -= 40; if (x - center.x < -20) x += 40; if (z - center.z > 20) z -= 40; if (z - center.z < -20) z += 40;
    a.setXYZ(i, x, y, z);
  }
  a.needsUpdate = true;
}

// ---------- Field ----------
export class Field {
  constructor(G) { this.G = G; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(50, 1, 0.3, 1000); this.npcs = new Map(); this.t = 0; this.encAcc = 0; this.encNext = 20; this.inside = new Set(); this.camOverride = null; this.night = false; }

  tileAt(tx, tz) { const r = this.grid[tz]; if (!r) return ' '; return r[tx] ?? ' '; }
  blockedTile(tx, tz) {
    if (this.extraBlock.has(tx + ',' + tz)) return true;
    const c = this.tileAt(tx, tz);
    if (c === 'F') return !this.G.has('ferry');
    return BLOCK.has(c);
  }
  blockedAt(x, z, ignore) {
    const tx = Math.floor(x / TILE), tz = Math.floor(z / TILE);
    if (this.blockedTile(tx, tz)) return true;
    for (const n of this.npcs.values()) if (n !== ignore && n.solid && n.mesh.visible && Math.hypot(n.mesh.position.x - x, n.mesh.position.z - z) < 0.75) return true;
    for (const c of this.chestObjs) if (c.mesh.visible && Math.hypot(c.mesh.position.x - x, c.mesh.position.z - z) < 0.7) return true;
    return false;
  }

  load(mapId, at) {
    const G = this.G, s = G.state;
    const def = MAPS[mapId];
    this.def = def; this.id = mapId;
    const theme = THEMES[def.theme];
    this.theme = theme;
    // Clear scene.
    this.scene = new THREE.Scene();
    this.npcs.clear(); this.chestObjs = []; this.inside.clear(); this.extraBlock = new Set();
    this.grid = def.world ? worldGrid() : def.grid.map((r) => r);
    const W = Math.max(...this.grid.map((r) => r.length)), H = this.grid.length;
    this.grid = this.grid.map((r) => r.padEnd(W, ' '));
    this.W = W; this.H = H;
    srand(mapId.length * 131 + W * 7);
    const b = new Builder();
    this.buildTerrain(b, theme, def);
    this.buildProps(b, def, theme);
    if (def.world) this.buildWorldFeatures(b);
    const statics = new THREE.Group(); b.build(statics, { chunk: 26 }); this.scene.add(statics);
    this.water = null;
    if (this.hasWater) {
      const wt = T.water(theme.water);
      const wg = new THREE.PlaneGeometry((W + 16) * TILE, (H + 16) * TILE, W + 16, H + 16); wg.rotateX(-Math.PI / 2);
      const uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (W + 16), uv.getY(i) * (H + 16));
      this.waterOff = new THREE.Vector2();
      const w = mesh(wg, { map: wt, transparent: true, opacity: 0.86, uvOff: this.waterOff, rough: 0.15, metal: 0.1 }, { cast: false, receive: true });
      w.position.set(W * TILE / 2, -0.32, H * TILE / 2); this.scene.add(w); this.water = w; this.waterTex = wt;
    }
    // Sky / environment.
    this.envKind = this.night || theme.sky === 'night' ? 'night' : theme.sky;
    this.sky = makeSky(this.envKind, theme.snow); this.scene.add(this.sky);
    this.env = envFor(this.envKind, theme);
    applyLights(this.scene, this.env);
    // Particles
    const pk = theme.snow ? 'snow' : def.theme === 'capital' || def.theme === 'river' ? 'petals' : def.theme === 'bamboo' || def.theme === 'village' ? 'leaves' : def.theme === 'desert' || def.theme === 'canyon' ? 'dust' : def.theme === 'palace' ? 'motes' : null;
    this.parts = pk && !def.world ? particles(this.night && pk === 'petals' ? 'fireflies' : pk) : null;
    if (this.parts) this.scene.add(this.parts);
    // NPCs & chests
    for (const n of def.npcs || []) if (this.cond(n.cond)) this.spawn(n.id, n);
    for (const c of def.chests || []) this.addChest(c);
    // Hero (party leader).
    this.hero = makeChar(CHARS[s.party[0] || 'lu'].look, s.party[0] || 'lu');
    this.scene.add(this.hero); this.scene.userData.focus = this.hero;
    if (def.world) this.hero.scale.setScalar(0.85);
    // Followers walk in a trail behind the hero.
    this.followers = [];
    this.trail = [];
    for (const id of s.party.slice(1, 4)) { const f = makeChar(CHARS[id].look, id); if (def.world) f.scale.setScalar(0.85); this.scene.add(f); this.followers.push(f); }
    let tx = def.entry.tx, tz = def.entry.tz, dir = def.entry.dir ?? 0;
    if (at) { tx = at.tx ?? tx; tz = at.tz ?? tz; dir = at.dir ?? dir; }
    this.place(tx, tz, dir);
    refreshScene(this.scene);
    this.camSnap = true;
  }

  place(tx, tz, dir = 0) {
    const x = tx * TILE + TILE / 2, z = tz * TILE + TILE / 2;
    this.hero.position.set(x, 0, z); this.hero.rotation.y = [Math.PI, Math.PI / 2, 0, -Math.PI / 2][dir] ?? Math.PI;
    this.trail = []; for (let i = 0; i < 40; i++) this.trail.push([x, z]);
    this.followers.forEach((f) => { f.position.set(x, 0, z); f.rotation.y = this.hero.rotation.y; });
    this.camSnap = true;
  }

  cond(c) {
    if (!c) return true;
    return c.split('&').every((p) => (p[0] === '!' ? !this.G.has(p.slice(1)) : this.G.has(p)));
  }

  vh(vx, vz) {
    // Height of a tile corner: dips toward water, gentle noise elsewhere.
    let water = false;
    for (const [dx, dz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const c = this.tileAt(vx + dx, vz + dz); if (c === '~' || c === 'F') water = true; }
    if (water) return -0.75;
    if (this.theme.indoor) return 0;
    return Math.sin(vx * 0.9) * Math.cos(vz * 0.7) * 0.12 + Math.sin(vx * 0.33 + vz * 0.5) * 0.08;
  }

  // Impassable '#' tiles: craggy rock (outdoors), city wall (capital) or dark hall wall (indoors).
  cliff(b, X, Z, theme, def, inside, th, low = 1) {
    if (theme.indoor) {
      const hgt = 5.5;
      b.add(boxUV(TILE + 0.02, hgt, TILE + 0.02, 2), { map: T.rock('#4a3e68'), cut: true }, M(X, hgt / 2 - 0.2, Z));
      b.add(new THREE.PlaneGeometry(TILE + 0.05, TILE + 0.05).rotateX(-Math.PI / 2), { color: 0x141024, unlit: true, cut: true }, M(X, hgt - 0.18, Z));
      if (rnd() < 0.25) b.add(new THREE.CylinderGeometry(0.28, 0.32, hgt, 8), { map: T.wood('#5a1e2a'), cut: true }, M(X + (rnd() - 0.5), hgt / 2, Z + 1.05));
      return;
    }
    if (def.theme === 'capital') {
      if (!inside) { if (rnd() < 0.25) addTree(b, rnd() < 0.5 ? 'plum' : 'pine', X, Z, 1, th); return; }
      const hgt = 3.4 * (low < 1 ? 0.75 : 1);
      b.add(boxUV(TILE + 0.02, hgt, TILE + 0.02, 2), { map: T.stone('#8a8478'), cut: true }, M(X, hgt / 2 - 0.2, Z));
      b.add(boxUV(TILE + 0.5, 0.35, TILE + 0.5, 2), { map: T.roof('#8a6a2a'), cut: true }, M(X, hgt - 0.05, Z));
      if (Math.round(X + Z) % 4 === 1) b.add(boxUV(TILE * 0.5, 0.5, TILE * 0.5, 1), { map: T.stone('#9a948a') }, M(X, hgt + 0.3, Z));
      return;
    }
    const hgt = (2.4 + rnd() * 3.2 * (inside ? 1 : 1.4)) * low;
    if (hasModel('crag0')) {
      const v = Math.floor(rnd() * 3), sp = [{ map: GRAIN.rock(), rough: 0.95 }, new THREE.Color(theme.rock).offsetHSL(0, 0, 0.1).getHex()];
      putModel(b, 'crag' + v, M(X + (rnd() - 0.5) * 0.4, 0, Z + (rnd() - 0.5) * 0.4, rnd() * 6, 1.05, hgt / 1.05, 1.05), {}, { stone: sp, snowstone: sp }, [theme.snow ? 'snowstone' : 'stone']);
    } else {
    const g = new THREE.DodecahedronGeometry(1.3, 0);
    const pos = g.attributes.position, jit = new Map();
    for (let i = 0; i < pos.count; i++) {
      const k = pos.getX(i).toFixed(3) + ',' + pos.getY(i).toFixed(3) + ',' + pos.getZ(i).toFixed(3);
      if (!jit.has(k)) jit.set(k, [(rnd() - 0.5) * 0.5, (rnd() - 0.3) * 0.4, (rnd() - 0.5) * 0.5]);
      const j = jit.get(k); pos.setXYZ(i, pos.getX(i) + j[0], pos.getY(i) + j[1], pos.getZ(i) + j[2]);
    }
    g.scale(1.1, hgt / 2.3, 1.1); g.computeVertexNormals();
    b.add(g, { map: T.rock(theme.rock) }, M(X + (rnd() - 0.5) * 0.4, hgt * 0.42, Z + (rnd() - 0.5) * 0.4, rnd() * 6));
    if (theme.snow && hgt > 3.2) b.add(new THREE.ConeGeometry(0.8, hgt * 0.25, 5), { map: T.snow() }, M(X, hgt * 0.86, Z, rnd() * 6));
    }
    if (rnd() < 0.5) addTree(b, 'rock', X + (rnd() - 0.5) * 1.6, Z + (rnd() - 0.5) * 1.6, 0.8 + rnd() * 0.6, th);
    const deco = theme.snow ? 'pine' : def.theme === 'desert' || def.theme === 'canyon' ? (rnd() < 0.3 ? 'dead' : null) : def.theme === 'marsh' ? 'willow' : theme.tree;
    if (deco && rnd() < 0.3) addTree(b, deco, X + (rnd() - 0.5), Z + (rnd() - 0.5), 0.9 + rnd() * 0.3, th);
  }

  groundSpec(c, theme) {
    const t = (arr) => {
      const [k, col] = arr;
      if (k === 'grass') return { map: T.grass(col) };
      if (k === 'dirt') return { map: T.dirt(col) };
      if (k === 'stone') return { map: T.stone(col) };
      if (k === 'sand') return { map: T.sand(col) };
      if (k === 'snow') return { map: T.snow() };
      if (k === 'palace') return { map: T.floorPalace() };
      return { map: T.grass() };
    };
    if (c === ',') return t(theme.path);
    if (c === ':') return t(theme.plaza);
    if (c === 'd') return { map: T.sand('#d8b478') };
    if (c === '=' ) return { map: T.plank() };
    return t(theme.ground);
  }

  buildTerrain(b, theme, def) {
    const W = this.W, H = this.H, R = def.world ? 3 : 6;
    this.hasWater = false;
    const quad = (x0, z0, h00, h10, h01, h11) => {
      const g = new THREE.BufferGeometry();
      const p = [x0, h00, z0, x0, h01, z0 + TILE, x0 + TILE, h10, z0, x0 + TILE, h10, z0, x0, h01, z0 + TILE, x0 + TILE, h11, z0 + TILE];
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0], 2));
      g.computeVertexNormals();
      return g;
    };
    for (let tz = -R; tz < H + R; tz++) for (let tx = -R; tx < W + R; tx++) {
      const inside = tx >= 0 && tz >= 0 && tx < W && tz < H;
      const cx = Math.min(W - 1, Math.max(0, tx)), cz = Math.min(H - 1, Math.max(0, tz));
      let c = this.tileAt(cx, cz);
      if (!inside && (c === ',' || c === ':' || c === '=' || c === 'F')) c = '.';
      if (!inside && c === ' ') c = '#';
      const wet = (x, z) => { const k = this.tileAt(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, z))); return k === '~' || (k === 'F' && x >= 0 && z >= 0 && x < W && z < H); };
      const x0 = tx * TILE, z0 = tz * TILE;
      if (c === '~' || c === 'F') {
        this.hasWater = true;
        b.add(quad(x0, z0, -0.75, -0.75, -0.75, -0.75), { map: T.dirt('#5a5040') });
        if (c === 'F' && inside) addBuilding(b, 'boat', x0 + 1, z0 + 1, 1);
        continue;
      }
      const sp = this.groundSpec(c, theme);
      // one height per corner, shared by inside and border tiles, so no cracks show the sky
      const h = (dx, dz) => { const vx = tx + dx, vz = tz + dz; return wet(vx - 1, vz - 1) || wet(vx, vz - 1) || wet(vx - 1, vz) || wet(vx, vz) ? -0.75 : this.theme.indoor ? 0 : Math.sin(vx * 0.9) * Math.cos(vz * 0.7) * 0.12 + Math.sin(vx * 0.33 + vz * 0.5) * 0.08; };
      const gq = quad(x0, z0, h(0, 0), h(1, 0), h(0, 1), h(1, 1));
      if (!theme.indoor) { // broad light and dark patches so large fields do not look flat
        const n = (vx, vz) => 0.97 + 0.09 * Math.sin(vx * 0.53 + Math.sin(vz * 0.31) * 2) + 0.07 * Math.cos(vz * 0.47 - vx * 0.21), c4 = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]].flatMap(([a, d]) => { const k = n(tx + a, tz + d); return [k, k, k * 0.97]; });
        gq.setAttribute('color', new THREE.Float32BufferAttribute(c4, 3));
      }
      b.add(gq, sp);
      const X = x0 + TILE / 2, Z = z0 + TILE / 2;
      const far = inside ? 1 : 1.15;
      const th = { snow: theme.snow, rock: theme.rock };
      if (c === '=') { b.add(boxUV(TILE, 0.15, TILE), { map: T.plank() }, M(X, 0.05, Z)); continue; }
      if (c === '#' || c === ' ') { this.cliff(b, X, Z, theme, def, inside, th, tz >= H - 2 ? 0.5 : 1); continue; }
      const tk = c === 'T' ? theme.tree : c === 'P' ? 'pine' : c === 'W' ? 'willow' : c === 'M' ? 'plum' : c === 'B' ? 'bamboo' : c === 'D' ? 'dead' : c === 'h' ? 'shrub' : null;
      if (tk) { addTree(b, tk, X + (rnd() - 0.5) * 0.5, Z + (rnd() - 0.5) * 0.5, (def.world ? 0.75 : 1) * far * (0.85 + rnd() * 0.3), th); if (tk === 'bamboo' && rnd() < 0.5) addTree(b, 'bamboo', X + 0.6, Z - 0.5, 0.8, th); }
      if (c === 'r') addTree(b, 'rock', X, Z, 1 + rnd() * 0.5, th);
      if (c === 'g') addTree(b, 'reeds', X, Z, 1, th);
      if (c === 'f') addTree(b, 'flowers', X, Z, 1, th);
      if (c === '^') {
        const hgt = 4 + rnd() * 4;
        if (hasModel('peak0')) {
          const snowy = (tz < 12 && tx > 22) || hgt > 7, sp = [{ map: GRAIN.rock(), rough: 0.95 }, tz < 14 && tx < 14 ? '#c08a5c' : '#8c9088'];
          putModel(b, 'peak' + Math.floor(rnd() * 3), M(X + (rnd() - 0.5), -0.1, Z + (rnd() - 0.5), rnd() * 6, 3.3, hgt, 3.3), {}, { stone: sp, snowstone: sp }, [snowy ? 'snowstone' : 'stone']);
          continue;
        }
        const cone = new THREE.ConeGeometry(1.7, hgt, 6, 2);
        const p = cone.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < hgt / 2 - 0.01) { p.setX(i, p.getX(i) * (0.8 + rnd() * 0.5)); p.setZ(i, p.getZ(i) * (0.8 + rnd() * 0.5)); } }
        cone.computeVertexNormals();
        const snowy = tz < 12 && tx > 22;
        b.add(cone, { map: T.rock(tz < 14 && tx < 14 ? '#a8754a' : '#7a7e78') }, M(X + (rnd() - 0.5), hgt / 2 - 0.2, Z + (rnd() - 0.5), rnd() * 6));
        if (snowy || hgt > 7) b.add(new THREE.ConeGeometry(0.75, hgt * 0.32, 6), { map: T.snow() }, M(X, hgt * 0.86 - 0.2, Z));
      }
      const green = theme.ground[0] === 'grass' && inside && !def.world;
      if (green && c === '.' && hasModel('tuft')) {
        const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, d]) => ',:='.includes(this.tileAt(tx + a, tz + d)));
        for (const [a, d] of edge) for (let i = 0; i < 2; i++) { const off = (rnd() - 0.5) * 1.8, k = 0.9 + rnd() * 0.12; putModel(b, 'tuft', M(X + a * k + d * off, h(0.5, 0.5) * 0, Z + d * k + a * off, rnd() * 6, 0.6 + rnd() * 0.5)); }
        if (rnd() < 0.3) putModel(b, 'tuft', M(X + (rnd() - 0.5) * 1.6, 0, Z + (rnd() - 0.5) * 1.6, rnd() * 6, 0.8 + rnd() * 0.5));
      } else if (inside && c === ',' && hasModel('rock0') && !theme.indoor && !def.world && rnd() < 0.25) addTree(b, 'rock', X + (rnd() < 0.5 ? -0.8 : 0.8), Z + (rnd() - 0.5) * 1.4, 0.13 + rnd() * 0.12, th);
      // Scatter small details on open ground.
      if (inside && c === '.' && !theme.indoor && rnd() < 0.08) addTree(b, theme.ground[0] === 'grass' ? 'flowers' : 'rock', X + (rnd() - 0.5), Z + (rnd() - 0.5), theme.ground[0] === 'grass' ? 0.4 : 0.22, th);
    }
  }

  buildProps(b, def, theme) {
    for (const p of def.props || []) {
      const cx = (p.tx + p.fw / 2) * TILE, cz = (p.tz + p.fd / 2) * TILE;
      if (['inn', 'shop', 'house', 'post', 'hall', 'pagoda', 'gate', 'tent', 'well', 'lantern', 'stonelamp', 'tower', 'boat', 'arena', 'altar', 'crates', 'jars', 'banner', 'wallseg', 'statue', 'table', 'campfire', 'bones', 'bridge', 'fence', 'cave'].includes(p.k)) {
        const k = p.k === 'post' ? 'house' : p.k;
        addBuilding(b, k, cx, cz + (p.k === 'boat' ? 0 : 0), p.rot || 0, { ...p, w: p.w || (['inn', 'shop', 'house', 'post', 'hall'].includes(p.k) ? p.fw * TILE - 0.6 : p.w), d: p.d || (['inn', 'shop', 'house', 'post', 'hall'].includes(p.k) ? p.fd * TILE - 0.4 : p.d) });
      }
      if (!p.noBlock && !p.water) for (let z = p.tz; z < p.tz + p.fd; z++) for (let x = p.tx; x < p.tx + p.fw; x++) this.extraBlock.add(x + ',' + z);
    }
  }

  buildWorldFeatures(b) {
    const G = this.G;
    for (const k in LOCS) {
      const L0 = LOCS[k]; const x = L0.tx * TILE + 1, z = L0.tz * TILE + 1;
      b.pre = new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeScale(0.42, 0.42, 0.42)).multiply(new THREE.Matrix4().makeTranslation(-x, 0, -z));
      const m = L0.model;
      if (m === 'town') { addBuilding(b, 'inn', x - 2.5, z - 3, 0, { roof: '#3a4a58' }); addBuilding(b, 'house', x + 3.5, z - 3, 0); addTree(b, 'willow', x - 5, z + 2, 1); }
      if (m === 'sect') { addBuilding(b, 'hall', x, z - 4, 0, { roof: '#2f4a5a' }); addBuilding(b, 'pagoda', x + 6, z - 2, 0, { roof: '#2f4a5a' }); addBuilding(b, 'gate', x, z + 2, 0, { roof: '#2f4a5a' }); }
      if (m === 'village') { addBuilding(b, 'house', x - 2.5, z - 3, 0, { roof: '#3a5a3a' }); addBuilding(b, 'house', x + 3, z - 2, 1, { roof: '#3a5a3a' }); addTree(b, 'bamboo', x + 5, z + 3, 1); }
      if (m === 'bamboo') { for (let i = 0; i < 4; i++) addTree(b, 'bamboo', x + Math.cos(i * 1.6) * 3, z + Math.sin(i * 1.6) * 3, 1); addBuilding(b, 'gate', x, z + 1, 0, { roof: '#4a2a5a' }); }
      if (m === 'fort') { addBuilding(b, 'wallseg', x, z - 3, 0, { len: 12, roof: '#6a4a3a' }); addBuilding(b, 'tower', x - 6, z - 3, 0, { roof: '#6a4a3a' }); addBuilding(b, 'tower', x + 6, z - 3, 0, { roof: '#6a4a3a' }); addBuilding(b, 'tent', x, z + 1.5, 0, { color: '#c8a070' }); }
      if (m === 'den') { addBuilding(b, 'cave', x, z - 1, 0, { rock: '#8a5a3a' }); addBuilding(b, 'banner', x + 3, z + 1, 0, { text: '沙狼', color: '#7a2a1a', fg: '#f0d8a0' }); }
      if (m === 'city') { addBuilding(b, 'hall', x, z - 5, 0, { roof: '#c8a030', w: 14 }); addBuilding(b, 'gate', x, z + 2, 0, { roof: '#8a6a2a', w: 6 }); addBuilding(b, 'wallseg', x - 7, z, 1, { len: 8, roof: '#8a6a2a' }); addBuilding(b, 'wallseg', x + 7, z, 1, { len: 8, roof: '#8a6a2a' }); addBuilding(b, 'pagoda', x + 6, z - 6, 0, { roof: '#8a6a2a' }); }
      if (m === 'reeds') { for (let i = 0; i < 6; i++) addTree(b, 'reeds', x + Math.cos(i) * 2.5, z + Math.sin(i) * 2.5, 1.5); addBuilding(b, 'tent', x, z, 0, { color: '#4a3a5a' }); }
      b.pre = null;
    }
    this.barrierObjs = [];
    for (const br of BARRIERS) {
      if (G.has(br.flag)) continue;
      for (let z = br.tz; z < br.tz + br.h; z++) for (let x = br.tx; x < br.tx + br.w; x++) {
        this.extraBlock.add(x + ',' + z);
        const X = x * TILE + 1, Z = z * TILE + 1;
        if (br.kind === 'rocks') { addTree(b, 'rock', X - 0.4, Z, 1.3); addTree(b, 'rock', X + 0.5, Z + 0.3, 1); }
        if (br.kind === 'gate') addBuilding(b, 'wallseg', X, Z, 1, { len: 2, roof: '#6a4a3a' });
        if (br.kind === 'guard') addBuilding(b, 'fence', X, Z, 0, { len: 2 });
      }
    }
  }

  addChest(c) {
    if (c.cond && !this.G.has(c.cond)) return;
    const opened = !!this.G.state.chests[c.id];
    const g = new THREE.Group();
    if (hasModel('chest')) return this.fineChest(c, g, opened);
    const base = mesh(boxUV(0.9, 0.55, 0.6, 0.9), { map: T.wood('#8a2a1e') }); base.position.y = 0.28; g.add(base);
    const lid = mesh(boxUV(0.92, 0.2, 0.62, 0.9), { map: T.wood('#9a3a24') }); lid.position.set(0, 0.62, 0); g.add(lid);
    const band = mesh(new THREE.BoxGeometry(0.94, 0.08, 0.64), { color: 0xd8b040, metal: 0.6, rough: 0.4 }); band.position.y = 0.5; g.add(band);
    if (opened) { lid.rotation.x = -1.2; lid.position.set(0, 0.75, -0.25); }
    g.position.set(c.tx * TILE + 1, 0, c.tz * TILE + 1);
    this.scene.add(g);
    this.chestObjs.push({ def: c, mesh: g, lid, opened });
  }

  fineChest(c, g, opened) {
    const put = (parent, model, m) => { const b = new Builder(); putModel(b, model, m, { red: '#9a3226' }); b.build(parent); };
    put(g, 'chest', M()); const lid = new THREE.Group(); lid.position.set(0, 0.52, -0.31); g.add(lid); put(lid, 'chestlid', M());
    lid.userData.hinge = true; if (opened) lid.rotation.x = -1.25;
    g.position.set(c.tx * TILE + 1, 0, c.tz * TILE + 1);
    this.scene.add(g);
    this.chestObjs.push({ def: c, mesh: g, lid, opened });
  }

  spawn(id, n) {
    if (this.npcs.has(id)) this.despawn(id);
    let m;
    if (n.char === 'none') { m = new THREE.Group(); const mk = mesh(new THREE.TorusGeometry(0.6, 0.08, 4, 12), { color: 0x80a0ff, emissive: 0x3050c0, unlit: true }); mk.rotation.x = Math.PI / 2; mk.position.y = 0.1; m.add(mk); m.userData.marker = mk; }
    else if (n.char && CHARS[n.char]) m = makeChar(CHARS[n.char].look, n.char);
    else if (n.char && NPC_LOOKS[n.char]) m = makeChar(NPC_LOOKS[n.char], n.char);
    else if (n.look) m = makeLook(ENEMIES[n.look].look, n.look);
    else m = makeChar(NPC_LOOKS.villager, 'villager');
    m.position.set(n.tx * TILE + TILE / 2, 0, n.tz * TILE + TILE / 2);
    m.rotation.y = n.face === 2 ? 0 : Math.PI * 0 + (n.face === 0 ? 0 : 0);
    m.rotation.y = 0;
    if (n.look && ENEMIES[n.look] && ENEMIES[n.look].boss) m.scale.multiplyScalar(1);
    this.scene.add(m);
    refreshScene(m);
    const o = { id, def: n, mesh: m, solid: n.char !== 'none', home: m.position.clone(), wander: n.wander, wt: Math.random() * 3, target: null };
    this.npcs.set(id, o);
    return o;
  }
  despawn(id) { const n = this.npcs.get(id); if (n) { this.scene.remove(n.mesh); this.npcs.delete(id); } }

  setNight(on) { this.night = on; }

  heroTile() { return [Math.floor(this.hero.position.x / TILE), Math.floor(this.hero.position.z / TILE)]; }

  // Find what the hero is facing within reach.
  facing() {
    const h = this.hero, dir = new THREE.Vector3(Math.sin(h.rotation.y), 0, Math.cos(h.rotation.y));
    let best = null, bd = 2.2;
    for (const n of this.npcs.values()) {
      const d = n.mesh.position.clone().sub(h.position); d.y = 0; const dist = d.length();
      if (dist < bd && (dist < 1.1 || d.normalize().dot(dir) > 0.3)) { best = { type: 'npc', o: n }; bd = dist; }
    }
    for (const c of this.chestObjs) {
      if (c.opened) continue;
      const d = c.mesh.position.clone().sub(h.position); d.y = 0; const dist = d.length();
      if (dist < Math.min(bd, 1.9) && (dist < 1.1 || d.normalize().dot(dir) > 0.3)) { best = { type: 'chest', o: c }; bd = dist; }
    }
    return best;
  }

  update(dt, ax, az, running) {
    this.t += dt;
    const h = this.hero;
    let moving = false;
    if (ax || az) {
      const len = Math.hypot(ax, az); const sp = (this.def.world ? 5.2 : 4.4) * (running ? 1.35 : 1) * Math.min(1, len);
      const vx = (ax / len) * sp * dt, vz = (az / len) * sp * dt;
      const r = 0.35;
      const free = (x, z) => !this.blockedAt(x + r, z + r) && !this.blockedAt(x - r, z + r) && !this.blockedAt(x + r, z - r) && !this.blockedAt(x - r, z - r);
      const x0 = h.position.x, z0 = h.position.z;
      if (free(x0 + vx, z0)) h.position.x += vx;
      if (free(h.position.x, z0 + vz)) h.position.z += vz;
      const moved = Math.hypot(h.position.x - x0, h.position.z - z0);
      const target = Math.atan2(ax, az);
      let d = target - h.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      h.rotation.y += d * Math.min(1, dt * 14);
      moving = moved > 0.0005;
      if (moving) {
        this.G.onStep(moved);
        const last = this.trail[0];
        if (Math.hypot(last[0] - h.position.x, last[1] - h.position.z) > 0.25) { this.trail.unshift([h.position.x, h.position.z]); this.trail.length = 40; }
      }
    }
    animate(h, this.t, moving, dt);
    this.followers.forEach((f, i) => {
      const p = this.trail[Math.min(this.trail.length - 1, (i + 1) * 5)];
      const dx = p[0] - f.position.x, dz = p[1] - f.position.z, dist = Math.hypot(dx, dz);
      const mv = dist > 0.05;
      if (mv) { f.position.x += dx * Math.min(1, dt * 8); f.position.z += dz * Math.min(1, dt * 8); f.rotation.y = Math.atan2(dx, dz); }
      animate(f, this.t, mv && dist > 0.1, dt);
    });
    for (const n of this.npcs.values()) {
      if (n.wander && !this.G.busy) {
        n.wt -= dt;
        if (n.wt <= 0) { n.wt = 2 + Math.random() * 3; n.target = Math.random() < 0.5 ? null : n.home.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4)); }
        let mv = false;
        if (n.target) {
          const d = n.target.clone().sub(n.mesh.position); d.y = 0;
          if (d.length() > 0.2) { d.normalize().multiplyScalar(dt * 1.4); const nx = n.mesh.position.x + d.x, nz = n.mesh.position.z + d.z; if (!this.blockedAt(nx, nz, n) && Math.hypot(nx - h.position.x, nz - h.position.z) > 0.9) { n.mesh.position.x = nx; n.mesh.position.z = nz; n.mesh.rotation.y = Math.atan2(d.x, d.z); mv = true; } else n.target = null; }
        }
        animate(n.mesh, this.t + n.wt, mv, dt);
      } else animate(n.mesh, this.t + (n.home.x % 3), !!n.walking, dt);
      if (n.mesh.userData.marker) n.mesh.userData.marker.rotation.z += dt;
    }
    if (this.waterOff) { this.waterOff.set(this.t * 0.03, this.t * 0.015); if (this.waterTex && GFX.mode === 'modern') this.waterTex.offset.copy(this.waterOff); }
    if (this.parts) updateParticles(this.parts, dt, this.t, h.position);
    this.updateCamera(dt);
  }

  // Tiles the hero stands on: exits, triggers, world locations.
  checkTiles() {
    const [tx, tz] = this.heroTile();
    const hits = [];
    for (const e of this.def.exits || []) if (tx >= e.tx && tx < e.tx + e.w && tz >= e.tz && tz < e.tz + e.h) hits.push({ type: 'exit', e });
    for (const t of this.def.triggers || []) {
      const inT = tx >= t.tx && tx < t.tx + t.w && tz >= t.tz && tz < t.tz + t.h;
      if (inT && !this.inside.has(t.id)) { this.inside.add(t.id); hits.push({ type: 'trigger', id: t.id }); }
      if (!inT) this.inside.delete(t.id);
    }
    if (this.def.world) {
      for (const k in LOCS) { const L0 = LOCS[k]; if (L0.tx === tx && L0.tz === tz) { if (!this.inside.has('loc' + k)) { this.inside.add('loc' + k); hits.push({ type: 'loc', id: k }); } } else this.inside.delete('loc' + k); }
      for (const br of BARRIERS) {
        if (this.G.has(br.flag)) continue;
        const near = tx >= br.tx - 1 && tx <= br.tx + br.w && tz >= br.tz - 1 && tz <= br.tz + br.h;
        if (near && !this.inside.has('br' + br.flag)) { this.inside.add('br' + br.flag); hits.push({ type: 'barrier', br }); }
        if (!near) this.inside.delete('br' + br.flag);
      }
    }
    return hits;
  }

  area() {
    if (this.def.world) { const [tx, tz] = this.heroTile(); return worldArea(tx, tz); }
    return this.def.area;
  }
  onRoad() { const [tx, tz] = this.heroTile(); const c = this.tileAt(tx, tz); return c === ',' || c === '=' || c === 'F'; }

  updateCamera(dt) {
    const h = this.hero;
    if (this.camOverride) {
      const o = this.camOverride;
      o.k = Math.min(1, o.k + (o.t > 0 ? dt / o.t : 1));
      const e = o.k < 0.5 ? 2 * o.k * o.k : 1 - Math.pow(-2 * o.k + 2, 2) / 2;
      this.camera.position.lerpVectors(o.fromPos, o.pos, e);
      const look = o.fromLook.clone().lerp(o.look, e);
      this.camera.lookAt(look); this.camLook = look;
    } else {
      const port = GFX.w / GFX.h < 1;
      const off = this.def.world ? new THREE.Vector3(0, 15, 12.5) : new THREE.Vector3(0, 13, 8.5);
      if (port) off.multiplyScalar(1.3);
      const Y = new THREE.Vector3(0, 1, 0);
      off.multiplyScalar(IN.cam.zoom).applyAxisAngle(Y, IN.cam.yaw);
      const want = h.position.clone().add(off);
      const look = h.position.clone().add(new THREE.Vector3(0, 0.9, this.def.world ? -1.5 : -0.6).applyAxisAngle(Y, IN.cam.yaw));
      if (this.camSnap) { this.camera.position.copy(want); this.camLook = look.clone(); this.camSnap = false; }
      this.camera.position.lerp(want, Math.min(1, dt * 5));
      this.camLook.lerp(look, Math.min(1, dt * 6));
      this.camera.lookAt(this.camLook);
    }
    if (this.shakeT > 0) { this.shakeT -= dt; this.camera.position.x += (Math.random() - 0.5) * this.shakeT * 0.6; this.camera.position.y += (Math.random() - 0.5) * this.shakeT * 0.6; }
    // Keep sky centred and the shadow box on the hero.
    if (this.sky) this.sky.position.set(this.camera.position.x, 0, this.camera.position.z);
    const sun = this.scene.userData.sun;
    if (sun) { sun.target.position.copy(h.position); sun.position.copy(h.position).add(this.env.sunDir.clone().multiplyScalar(40)); }
  }
  // Cutscene camera: positions in metres relative to map origin.
  camTo(pos, look, t) {
    const fromPos = this.camera.position.clone(), fromLook = this.camLook ? this.camLook.clone() : look.clone();
    this.camOverride = { fromPos, fromLook, pos, look, t, k: t > 0 ? 0 : 1 };
  }
  camReset() { this.camOverride = null; }
}
