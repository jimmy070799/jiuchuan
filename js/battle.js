// Battle presentation: 3D stage, camera swoops, move effects. Rules live in combat.js.
import * as THREE from 'three';
import { refreshScene, GFX } from './gfx.js';
import { T, Builder, addTree, addBuilding, M, srand, rnd, makeChar, makeLook, animate, pose } from './models.js';
import { makeSky, envFor, applyLights } from './field.js';
import { createBattle, nextActor, startTurn, performAction, endAction, enemyAction, autoAction, runAuto, rewards, predictOrder, skillDef, alive, mkRng } from './combat.js';
import { CHARS, ENEMIES, SKILLS, ESKILLS, ITEMS } from './data.js';
import { partyUnits, applyUnits } from './state.js';
import { L, tr, fmt } from './i18n.js';
import { sfx, playMusic, jingle } from './audio.js';

const STAGES = {
  river: { ground: () => T.grass('#6f9c45'), sky: 'day', props: 'willow' },
  reed: { ground: () => T.grass('#7d8a4c'), sky: 'dusk', props: 'reeds' },
  snow: { ground: () => T.snow(), sky: 'snow', props: 'pine', snow: true },
  bamboo: { ground: () => T.grass('#5f7f3a'), sky: 'mist', props: 'bamboo' },
  desert: { ground: () => T.sand('#d6b276'), sky: 'desert', props: 'desert' },
  cave: { ground: () => T.sand('#b8925e'), sky: 'dusk', props: 'cave' },
  road: { ground: () => T.dirt('#a89470'), sky: 'day', props: 'plum' },
  palace: { ground: () => T.floorPalace(), sky: 'night', props: 'palace' },
  arena: { ground: () => T.stone('#a8a49a'), sky: 'day', props: 'arena' },
};

const FXCOL = { slash: 0xbfe0ff, slash3: 0xa0d8ff, pierce: 0xfff0a0, sweep: 0xc8f0ff, palm: 0x90c8ff, moon: 0xb090ff, whirl: 0xf0d090, staff: 0xffc060, darts: 0xf0f0f0, needle: 0x80ff90, heal: 0x90ffb0, healAll: 0x90ffb0, buff: 0xffe080, smoke: 0xc0c0c0, shout: 0xff9050, claw: 0xff6060, bite: 0x80ff60, whip: 0x60ff80, ultimate: 0x9fe8ff, combo: 0xffffff };
const MELEE = new Set(['slash', 'slash3', 'pierce', 'sweep', 'whirl', 'staff', 'palm', 'claw', 'bite', 'whip', 'combo', 'ultimate', 'attack']);

export class Battle {
  constructor(G) { this.G = G; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(48, 1, 0.3, 1000); this.objs = new Map(); this.fx = []; this.t = 0; }

  build(stageKind, B) {
    const st = STAGES[stageKind] || STAGES.river;
    this.scene = new THREE.Scene(); this.objs.clear(); this.fx = [];
    srand(stageKind.length * 77);
    const b = new Builder();
    const g = new THREE.PlaneGeometry(132, 132, 44, 44); g.rotateX(-Math.PI / 2); // wide enough that its edge is lost in the haze
    const uv = g.attributes.uv, gp = g.attributes.position, gc = []; for (let i = 0; i < uv.count; i++) { uv.setXY(i, uv.getX(i) * 66, uv.getY(i) * 66); const k = ['palace', 'arena'].includes(stageKind) ? 1 : 0.96 + 0.08 * Math.sin(gp.getX(i) * 0.4 + Math.sin(gp.getZ(i) * 0.3) * 2) + 0.05 * Math.cos(gp.getZ(i) * 0.5); gc.push(k, k, k); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3));
    b.add(g, { map: st.ground() });
    if (stageKind === 'arena') { b.add(new THREE.CircleGeometry(60, 24).rotateX(-Math.PI / 2), { map: T.stone('#a8a49a') }, M(0, -0.02, 0)); addBuilding(b, 'arena', 0, 0, 0, { w: 16 }); }
    const ring = (n, r0, r1, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd() * 0.3, r = r0 + rnd() * (r1 - r0); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 6 && x > -2) continue; f(x, z); } };
    const p = st.props;
    if (p === 'willow') { ring(10, 12, 20, (x, z) => addTree(b, rnd() < 0.6 ? 'willow' : 'plum', x, z, 1.1, { near: true })); ring(14, 9, 14, (x, z) => addTree(b, 'flowers', x, z)); }
    if (p === 'reeds') { ring(26, 9, 18, (x, z) => addTree(b, 'reeds', x, z, 1.3)); ring(5, 14, 20, (x, z) => addTree(b, 'willow', x, z, 1, { near: true })); }
    if (p === 'pine') { ring(16, 11, 22, (x, z) => addTree(b, 'pine', x, z, 1.2 + rnd() * 0.4, { snow: true, near: true })); ring(6, 10, 16, (x, z) => addTree(b, 'rock', x, z, 1.5, { rock: '#7a8088' })); }
    if (p === 'bamboo') ring(26, 9, 20, (x, z) => addTree(b, 'bamboo', x, z, 1, { near: true }));
    if (p === 'desert') { ring(8, 11, 20, (x, z) => addTree(b, 'rock', x, z, 2 + rnd() * 2, { rock: '#a8754a' })); ring(5, 12, 18, (x, z) => addTree(b, 'dead', x, z, 1.2)); }
    if (p === 'cave') { ring(18, 11, 16, (x, z) => { const h = 6 + rnd() * 5; b.add(new THREE.ConeGeometry(2.2, h, 5), { map: T.rock('#8a5a3a') }, M(x, h / 2 - 0.5, z, rnd() * 3)); }); ring(4, 9, 12, (x, z) => addBuilding(b, 'campfire', x, z)); }
    if (p === 'plum') { ring(10, 12, 20, (x, z) => addTree(b, 'plum', x, z, 1.2, { near: true })); ring(4, 14, 18, (x, z) => addBuilding(b, 'house', x, z, Math.floor(rnd() * 4), { roof: '#8a6a2a' })); }
    if (p === 'palace') { ring(12, 11, 13, (x, z) => { b.add(new THREE.CylinderGeometry(0.5, 0.6, 9, 8), { map: T.wood('#3a2050') }, M(x, 4.5, z)); addBuilding(b, 'stonelamp', x * 0.85, z * 0.85); }); addBuilding(b, 'altar', -14, -6, 0); }
    if (p === 'arena') { ring(14, 16, 24, (x, z) => addTree(b, 'plum', x, z, 1.3, { near: true })); ring(6, 18, 24, (x, z) => addBuilding(b, 'banner', x, z, 0, { text: '论剑', color: '#a8282a', fg: '#f0d890' })); }
    const statics = new THREE.Group(); b.build(statics); this.scene.add(statics);
    this.sky = makeSky(st.sky, st.snow); this.scene.add(this.sky);
    const env = envFor(st.sky, null); env.near = 18; env.far = 90;
    if (st.sky === 'night') { env.sky.multiplyScalar(2.1); env.ground.multiplyScalar(2.2); env.sun.multiplyScalar(1.6); }
    applyLights(this.scene, env);
    const sun = this.scene.userData.sun; sun.position.copy(env.sunDir).multiplyScalar(30); sun.target.position.set(0, 0, 0);
    this.floorY = stageKind === 'arena' ? 1.22 : 0;
    // Units
    const party = B.units.filter((u) => u.side === 'party'), foes = B.units.filter((u) => u.side === 'enemy');
    party.forEach((u, i) => this.addUnit(u, i, party.length));
    foes.forEach((u, i) => this.addUnit(u, i, foes.length));
    // Target cursor
    const cur = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 4), new THREE.MeshBasicMaterial({ color: 0xffd040, fog: false }));
    cur.rotation.x = Math.PI; cur.visible = false; this.scene.add(cur); this.cursor = cur;
    refreshScene(this.scene);
  }

  homeOf(u, i, n) {
    const y = this.floorY;
    if (u.side === 'party') { const z = (i - (n - 1) / 2) * 1.9; return new THREE.Vector3(4.2 + Math.abs(z) * 0.25, y, z + 0.6); }
    const z = (i - (n - 1) / 2) * 2.3; return new THREE.Vector3(-4.2 - (i % 2) * 1.1, y, z);
  }
  addUnit(u, i, n) {
    let m;
    if (u.side === 'party') m = makeChar(CHARS[u.id].look, u.id);
    else m = makeLook(ENEMIES[u.key].look, u.key);
    const e = ENEMIES[u.key];
    if (u.side === 'enemy') m.scale.multiplyScalar((e.look && e.look.scale) || (e.boss ? 1.2 : 1));
    const home = this.homeOf(u, i, n);
    m.position.copy(home); m.rotation.y = u.side === 'party' ? -Math.PI / 2 : Math.PI / 2;
    this.scene.add(m);
    const o = { u, m, home, rot: m.rotation.y };
    this.objs.set(u, o);
    if (u.hp <= 0) pose(m, 'down'); else pose(m, 'ready');
    refreshScene(m);
    return o;
  }

  // ---------- camera ----------
  camDefault(t = 0.6) {
    const port = GFX.w / GFX.h < 1;
    const pos = port ? new THREE.Vector3(12, 5.9, 6.8) : new THREE.Vector3(8.2, 4.8, 10.4);
    return this.camTo(pos, port ? new THREE.Vector3(-0.2, 0.4 + this.floorY, -0.25) : new THREE.Vector3(-0.4, 1 + this.floorY, 0), t); // tall screens look along the line of battle, so both sides fit
  }
  camTo(pos, look, t) {
    const from = this.camera.position.clone(), fl = (this.camLook || look).clone();
    this.camAnim = { from, fl, pos: pos.clone(), look: look.clone(), t, k: t > 0 ? 0 : 1 };
    if (t <= 0 || this.G.fast) { this.camAnim.k = 1; this.applyCam(); return Promise.resolve(); }
    return this.G.sleep(t);
  }
  applyCam() {
    const a = this.camAnim; if (!a) return;
    const k = a.k, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    this.camera.position.lerpVectors(a.from, a.pos, e);
    this.camLook = a.fl.clone().lerp(a.look, e);
    this.camera.lookAt(this.camLook);
  }
  shake(s = 0.4) { this.shakeT = s; }

  // ---------- FX ----------
  addFx(obj, life, upd) { this.scene.add(obj); this.fx.push({ obj, life, age: 0, upd }); }
  additive(color, opacity = 1) { return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); }
  slashArc(pos, color, tilt = 0, scale = 1.6) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 24, 1, 0, Math.PI * 1.1), this.additive(color));
    m.position.copy(pos); m.lookAt(this.camera.position); m.rotateZ(tilt); m.scale.setScalar(scale * 0.6);
    this.addFx(m, 0.32, (f, k) => { m.scale.setScalar(scale * (0.6 + k * 0.7)); m.material.opacity = 1 - k; m.rotateZ(0.05); });
  }
  burst(pos, color, n = 26, speed = 5, size = 0.22, life = 0.7) {
    const geo = new THREE.BufferGeometry(); const p = new Float32Array(n * 3), v = [];
    for (let i = 0; i < n; i++) { p.set([pos.x, pos.y, pos.z], i * 3); const d = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random())); v.push(d); }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const mt = new THREE.PointsMaterial({ color, size, map: T.glow(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const pts = new THREE.Points(geo, mt); pts.frustumCulled = false;
    this.addFx(pts, life, (f, k, dt) => { const a = geo.attributes.position; for (let i = 0; i < n; i++) { v[i].y -= dt * 6; a.setXYZ(i, a.getX(i) + v[i].x * dt, Math.max(this.floorY, a.getY(i) + v[i].y * dt), a.getZ(i) + v[i].z * dt); } a.needsUpdate = true; mt.opacity = 1 - k; });
  }
  ring(pos, color, r = 2.5, life = 0.6) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 32), this.additive(color)); m.rotation.x = -Math.PI / 2; m.position.copy(pos); m.position.y += 0.05;
    this.addFx(m, life, (f, k) => { m.scale.setScalar(0.3 + k * r); m.material.opacity = 1 - k; });
  }
  pillar(pos, color, h = 4, life = 0.9) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.75, h, 16, 1, true), this.additive(color, 0.3)); m.position.copy(pos); m.position.y += h / 2;
    this.addFx(m, life, (f, k) => { m.scale.set(1 + k * 0.8, 1 - k * 0.3, 1 + k * 0.8); m.material.opacity = 0.3 * (1 - k); m.rotation.y += 0.1; });
  }
  streak(a, b, color, life = 0.35, w = 0.18) {
    const len = a.distanceTo(b); const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), this.additive(color));
    m.position.copy(a).lerp(b, 0.5);
    m.quaternion.copy(this.camera.quaternion);
    const pa = a.clone().project(this.camera), pb = b.clone().project(this.camera);
    m.rotateZ(Math.atan2((pb.y - pa.y) * GFX.h, (pb.x - pa.x) * GFX.w));
    this.addFx(m, life, (f, k) => { m.material.opacity = 1 - k; m.scale.y = 1 - k * 0.8; });
  }
  async projectile(a, b, color, dur = 0.25, size = 0.5) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color, map: T.glow(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    m.position.copy(a);
    this.addFx(m, dur, (f, k) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * 0.6; m.quaternion.copy(this.camera.quaternion); });
    await this.G.sleep(dur);
  }
  aura(o, color) { const p = o.m.position.clone(); this.pillar(p, color, 3.2, 0.8); this.ring(p, color, 3, 0.7); this.burst(p.clone().add(new THREE.Vector3(0, 0.5, 0)), color, 30, 2.5, 0.2, 0.9); }

  point(u, y = 1.1) { const o = this.objs.get(u); return o.m.position.clone().add(new THREE.Vector3(0, y * (o.m.scale.y || 1), 0)); }
  screen(u, y = 1.9) {
    const v = this.point(u, y).project(this.camera);
    return { x: (v.x + 1) / 2 * GFX.w, y: (1 - v.y) / 2 * GFX.h };
  }

  async moveTo(o, target, dur) {
    const from = o.m.position.clone();
    if (this.G.fast) { o.m.position.copy(target); return; }
    this.tweens = this.tweens || [];
    await new Promise((res) => this.tweens.push({ o, from, to: target.clone(), dur, k: 0, res }));
  }

  update(dt) {
    this.t += dt;
    if (this.camAnim && this.camAnim.k < 1) { this.camAnim.k = Math.min(1, this.camAnim.k + dt / this.camAnim.t); this.applyCam(); }
    if (this.idleOrbit && (!this.camAnim || this.camAnim.k >= 1)) { const a = this.t * 0.25; this.camera.position.set(Math.cos(a) * 9, 4, Math.sin(a) * 9 + 2); this.camera.lookAt(0, 1, 0); }
    if (this.shakeT > 0) { this.shakeT -= dt; this.camera.position.x += (Math.random() - 0.5) * this.shakeT; this.camera.position.y += (Math.random() - 0.5) * this.shakeT * 0.6; }
    for (const tw of this.tweens || []) {
      tw.k = Math.min(1, tw.k + dt / tw.dur);
      const e = 1 - Math.pow(1 - tw.k, 3);
      tw.o.m.position.lerpVectors(tw.from, tw.to, e);
      if (tw.k >= 1) tw.res();
    }
    if (this.tweens) this.tweens = this.tweens.filter((t) => t.k < 1);
    for (const f of this.fx) { f.age += dt; const k = Math.min(1, f.age / f.life); f.upd(f, k, dt); if (k >= 1) { this.scene.remove(f.obj); f.obj.geometry && f.obj.geometry.dispose(); } }
    this.fx = this.fx.filter((f) => f.age < f.life);
    for (const o of this.objs.values()) {
      const r = o.m.userData.rig;
      if (r && (r.quad || r.fly || r.coil || r.arms.length < 2)) animate(o.m, this.t + o.home.z, false, dt);
      else if (r && !r.pose) animate(o.m, this.t + o.home.z, false, dt);
      else if (r && o.u.hp > 0 && r.pose === 'ready') r.body.position.y = Math.sin(this.t * 3 + o.home.z) * 0.03;
    }
    if (this.cursor.visible && this.cursorUnit) { const p = this.point(this.cursorUnit, 2.4); p.y += Math.sin(this.t * 6) * 0.12; this.cursor.position.copy(p); this.cursor.rotation.y += dt * 3; }
    if (this.sky) this.sky.position.set(this.camera.position.x, 0, this.camera.position.z);
  }

  setCursor(u) { this.cursorUnit = u; this.cursor.visible = !!u; }

  // ---------- flow ----------
  async run(troop, opts = {}) {
    const G = this.G, s = G.state;
    let units = partyUnits(s);
    if (opts.solo) units = units.filter((u) => u.id === opts.solo);
    if (opts.solo && !units.length) units = partyUnits({ ...s, party: [opts.solo] });
    const B = createBattle(units, troop, { rng: G.rng, boss: !!opts.boss, noFlee: !!opts.noFlee, inv: s.inv });
    this.B = B;
    if (G.instantBattle) {
      const res = G.forceResult || runAuto(B);
      if (G.forceResult === 'win') { for (const u of B.units) if (u.side === 'enemy') u.hp = 0; B.over = 'win'; }
      return this.finish(B, res === 'win' ? 'win' : res, opts, true);
    }
    this.build(opts.stage || 'river', B);
    G.mode = 'battle';
    G.ui.clearWipe && G.ui.clearWipe();
    playMusic(opts.music || (opts.boss ? 'boss' : 'battle'));
    // Opening sweep across the enemies, then to the party.
    this.camera.position.set(-1, 2.2, 6); this.camLook = new THREE.Vector3(-4.5, 1.2, 0); this.camera.lookAt(this.camLook);
    await G.ui.battleIntro(B, opts);
    await this.camTo(new THREE.Vector3(-0.5, 2.6, 7.5), new THREE.Vector3(-4.5, 1.4, 0), 0.9);
    await this.camDefault(0.8);
    G.ui.battleHud(B, this);
    if (opts.tutorial) await G.ui.tutorial();
    let guard = 0;
    while (!B.over && guard++ < 2000) {
      const u = nextActor(B);
      G.ui.turnOrder(predictOrder(B, 7), u);
      const st = startTurn(B, u);
      await this.play(u, null, st.ev);
      if (B.over) break;
      if (st.skip) { endAction(B, u); continue; }
      let act;
      if (u.side === 'party') {
        pose(this.objs.get(u).m, 'ready');
        act = (G.autoBattle || G.ui.auto) ? autoAction(B, u) : await G.ui.command(u, B, this);
        if (G.ui.auto && !G.autoBattle) await G.sleep(0.15);
      } else { await G.sleep(0.25); act = enemyAction(B, u); }
      const ev = performAction(B, u, act);
      await this.play(u, act, ev);
      endAction(B, u);
      G.ui.battleHud(B, this);
    }
    return this.finish(B, B.over || 'lose', opts, false);
  }

  async finish(B, res, opts, instant) {
    const G = this.G, s = G.state;
    const party = B.units.filter((u) => u.side === 'party');
    G.ui.hideBattle && G.ui.hideBattle();
    if (res === 'win') {
      const rw = rewards(B);
      applyUnits(s, party);
      const before = {}; for (const u of party) before[u.id] = u.skills.map((k) => ({ id: k.id, lv: k.lv }));
      const out = G.awardBattle(rw, party, before);
      s.battles++;
      if (!instant) {
        for (const u of party) if (u.hp > 0) pose(this.objs.get(u).m, 'victory');
        this.idleOrbit = true;
        jingle('victory');
        await G.ui.results(out);
        this.idleOrbit = false;
      }
      return 'win';
    }
    if (res === 'fled') { applyUnits(s, party); G.reviveFallen(); return 'fled'; }
    // Lost
    return 'lose';
  }

  // Play back a list of events from the engine with camera work and effects.
  async play(actor, act, ev) {
    const G = this.G;
    if (!ev.length) return;
    const fast = G.fast;
    const first = ev[0];
    const ao = actor && this.objs.get(actor);
    if (first.k === 'skill' || first.k === 'attack') {
      const sk = first.k === 'skill' ? skillDef(first.skill) : null;
      const fx = sk ? sk.fx : 'attack';
      const col = FXCOL[fx] || 0xffffff;
      const targets = first.k === 'skill' ? first.targets : [first.target];
      const enemySide = actor.side === 'enemy';
      if (sk) {
        // Swoop in on the user and flash the move's name.
        const fwd = enemySide ? 1 : -1;
        const p = ao.m.position;
        await this.camTo(new THREE.Vector3(p.x + fwd * 3.4, p.y + 1.1, p.z + 3.1), new THREE.Vector3(p.x - fwd * 0.4, p.y + 1.25, p.z), fast ? 0 : 0.35);
        pose(ao.m, fx === 'heal' || fx === 'healAll' || fx === 'buff' || fx === 'shout' || fx === 'smoke' ? 'cast' : 'ready');
        this.aura(ao, col); sfx('qi');
        if (first.partner) { const po = this.objs.get(first.partner); pose(po.m, 'cast'); this.aura(po, col); }
        G.ui.banner(first.name, sk.style ? sk : null, actor.side);
        await G.sleep(fx === 'ultimate' ? 1.4 : 0.75);
      }
      const hits = ev.filter((e) => e.k === 'hit' || e.k === 'miss');
      if (MELEE.has(fx) && targets.length && targets[0] && targets[0].side !== actor.side) {
        const tgt = targets.length > 1 ? null : targets[0];
        const tp = tgt ? this.objs.get(tgt).m.position.clone() : new THREE.Vector3(enemySide ? 4.2 : -4.2, this.floorY, 0);
        const dir = enemySide ? -1 : 1;
        const stand = tp.clone().add(new THREE.Vector3(dir * 1.3, 0, 0));
        // A tall screen cannot hold both ends of the field, so it frames the place where the blow lands.
        const tall = GFX.w / GFX.h < 1, mx = tall ? tp.x + dir * 0.9 : (ao.m.position.x + tp.x) / 2, mz = tall ? tp.z * 0.7 : 0;
        await this.camTo(new THREE.Vector3(mx, 3.2 + this.floorY, 7.2 + mz), new THREE.Vector3(mx, 1 + this.floorY, mz), fast ? 0 : 0.25);
        sfx('whoosh');
        const partnerO = first.partner && this.objs.get(first.partner);
        const pm = partnerO ? this.moveTo(partnerO, stand.clone().add(new THREE.Vector3(0, 0, 1.4)), 0.25) : null;
        await this.moveTo(ao, stand, fast ? 0 : 0.22);
        if (pm) await pm;
        await this.hitSequence(actor, fx, col, ev, targets, partnerO);
        await this.moveTo(ao, ao.home, fast ? 0 : 0.25);
        if (partnerO) await this.moveTo(partnerO, partnerO.home, 0.2);
      } else if (sk && (fx === 'darts' || fx === 'needle')) {
        await this.camDefault(0.25);
        pose(ao.m, 'strike');
        for (const e of hits) {
          const tp = this.point(e.target, 1.1);
          sfx('whoosh');
          await this.projectile(this.point(actor, 1.3), tp, col, fast ? 0 : 0.16, 0.5);
          this.applyEvent(e, col, fx);
          await G.sleep(0.08);
        }
        this.applyRest(ev, col);
        await G.sleep(0.4);
      } else if (sk && (fx === 'moon' || fx === 'fire' || fx === 'smoke' && targets[0] && targets[0].side !== actor.side)) {
        await this.camDefault(0.25);
        pose(ao.m, 'palm');
        for (const t of targets) { const p = this.point(t, 0); this.ring(p, col, 3); this.pillar(p, col, 5, 0.8); }
        sfx('ult'); this.shake(0.4); G.flash(0.6, 0.5, 1, 0.35);
        await G.sleep(0.35);
        for (const e of hits) this.applyEvent(e, col, fx);
        this.applyRest(ev, col);
        await G.sleep(0.6);
      } else {
        // Support arts and items.
        await this.camDefault(0.25);
        for (const t of targets) { if (!t) continue; const p = this.point(t, 0); this.ring(p, col, 2); this.burst(p.clone().add(new THREE.Vector3(0, 0.3, 0)), col, 24, 3, 0.25, 0.9); }
        sfx(fx === 'heal' || fx === 'healAll' ? 'heal' : 'buff');
        for (const e of hits) this.applyEvent(e, col, fx);
        this.applyRest(ev, col);
        await G.sleep(0.7);
      }
      pose(ao.m, actor.hp > 0 ? 'ready' : 'down');
      await this.camDefault(fast ? 0 : 0.35);
      return;
    }
    if (first.k === 'defend') {
      pose(ao.m, 'guard'); this.ring(ao.m.position.clone(), 0xa0c8ff, 1.6); sfx('buff');
      G.ui.popText(this.screen(actor), tr(L('Guard', '防御')), 'info');
      await G.sleep(0.5); return;
    }
    if (first.k === 'flee') {
      G.ui.message(first.ok ? L('Escaped!', '成功脱身！') : L('Could not escape!', '逃跑失败！'));
      if (first.ok) { for (const u of this.B.units) if (u.side === 'party' && u.hp > 0) this.moveTo(this.objs.get(u), this.objs.get(u).home.clone().add(new THREE.Vector3(10, 0, 0)), 0.6); sfx('whoosh'); }
      await G.sleep(0.8); return;
    }
    if (first.k === 'use') {
      await this.camDefault(0.2);
      pose(ao.m, 'cast');
      G.ui.message(first.name);
      const it = ITEMS[first.item];
      if (it.target === 'enemies') { for (const u of alive(this.B, actor.side === 'party' ? 'enemy' : 'party')) { this.burst(this.point(u, 0.6), 0xffa040, 30, 6); this.ring(this.point(u, 0), 0xff8030, 3); } sfx('crit'); this.shake(0.5); }
      else sfx('heal');
      await G.sleep(0.3);
      for (const e of ev.slice(1)) this.applyEvent(e, 0x90ffb0, 'heal');
      await G.sleep(0.6);
      pose(ao.m, 'ready');
      return;
    }
    // Turn-start ticks, phases, summons.
    for (const e of ev) {
      if (e.k === 'phase') {
        const o = this.objs.get(e.target);
        await this.camTo(o.m.position.clone().add(new THREE.Vector3(3, 1.6, 2.5)), o.m.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0.5);
        this.aura(o, 0xb060ff); sfx('ult'); this.shake(0.5);
        if (e.say) await G.say(null, e.say, { speakerName: e.target.name, enemy: e.target.key });
        await this.camDefault(0.4);
      } else if (e.k === 'summon') {
        const n = this.B.units.filter((u) => u.side === 'enemy').length;
        const o = this.addUnit(e.target, n - 1, n);
        o.home.set(-6.5, this.floorY, (Math.random() - 0.5) * 5); o.m.position.copy(o.home).add(new THREE.Vector3(-8, 0, 0));
        await this.moveTo(o, o.home, 0.5);
        G.ui.battleHud(this.B, this);
      } else this.applyEvent(e, 0xffffff, 'tick');
    }
    if (ev.some((e) => e.k === 'tick')) await G.sleep(0.5);
  }

  async hitSequence(actor, fx, col, ev, targets, partnerO) {
    const G = this.G, ao = this.objs.get(actor);
    const hits = ev.filter((e) => e.k === 'hit' || e.k === 'miss');
    const per = Math.max(1, hits.length);
    const big = fx === 'ultimate' || fx === 'combo';
    if (big) {
      // Nine streaks of light converge, then the blow lands.
      const c = targets.length === 1 ? this.point(targets[0], 1.1) : new THREE.Vector3(actor.side === 'party' ? -4.5 : 4.5, 1.1 + this.floorY, 0);
      const port = GFX.w / GFX.h < 1;
      await this.camTo(c.clone().add(new THREE.Vector3(actor.side === 'party' ? 5 : -5, 2.5, port ? 9 : 6)), c, 0.3);
      for (let i = 0; i < (fx === 'ultimate' ? 9 : 5); i++) {
        const a = (i / 9) * Math.PI * 2; const from = c.clone().add(new THREE.Vector3(Math.cos(a) * 4, 2 + Math.sin(a * 2), Math.sin(a) * 4));
        this.streak(from, c, fx === 'ultimate' ? [0x9fe8ff, 0x80a0ff, 0xffffff][i % 3] : col, 0.45, 0.25);
        sfx('slash'); pose(ao.m, i % 2 ? 'slash' : 'strike'); if (partnerO) pose(partnerO.m, i % 2 ? 'strike' : 'slash');
        await G.sleep(0.07);
      }
      G.flash(1, 1, 1, 0.9); this.shake(0.9); sfx('ult');
      this.burst(c, 0xffffff, 60, 9, 0.3, 1);
      this.ring(c.clone().setY(this.floorY), col, 5, 0.8);
      await G.sleep(0.2);
      for (const e of hits) this.applyEvent(e, col, fx, true);
      this.applyRest(ev, col);
      await G.sleep(0.9);
      return;
    }
    for (let i = 0; i < hits.length; i++) {
      const e = hits[i];
      pose(ao.m, i % 2 ? 'slash' : (fx === 'palm' || fx === 'staff' ? 'palm' : 'strike'));
      const tp = this.point(e.target, 1.1);
      if (fx === 'sweep' || fx === 'whirl') { if (i === 0) { this.ring(tp.clone().setY(this.floorY), col, 6); this.slashArc(tp, col, 0, 3.5); } }
      else if (fx === 'palm') { this.burst(tp, col, 20, 4); this.ring(tp, col, 1.2, 0.3); }
      else this.slashArc(tp, col, (i * 1.1) % 3, fx === 'pierce' ? 1.2 : 1.6);
      sfx(e.k === 'miss' ? 'miss' : e.crit ? 'crit' : (fx === 'palm' || fx === 'staff' ? 'hit' : 'slash'));
      this.applyEvent(e, col, fx);
      await G.sleep(per > 1 ? 0.16 : 0.3);
    }
    this.applyRest(ev, col);
    await G.sleep(0.3);
  }

  applyRest(ev, col) {
    for (const e of ev) if (!['hit', 'miss', 'skill', 'attack', 'use'].includes(e.k) && !e.done) this.applyEvent(e, col, null);
  }

  applyEvent(e, col, fx, big) {
    const G = this.G;
    e.done = true;
    const u = e.target; if (!u) return;
    const o = this.objs.get(u); if (!o) return;
    const sp = this.screen(u);
    if (e.k === 'hit' || e.k === 'tick') {
      G.ui.popNumber(sp, e.dmg, e.k === 'tick' ? e.st : e.crit ? 'crit' : e.weak ? 'weak' : big ? 'big' : 'dmg');
      if (e.k === 'hit') { this.burst(this.point(u, 1.1), col, e.crit ? 30 : 14, e.crit ? 6 : 4, 0.18, 0.5); if (e.crit) { this.shake(0.4); G.flash(1, 1, 0.8, 0.35); } }
      if (e.k === 'tick') this.burst(this.point(u, 1), e.st === 'poison' ? 0x80ff60 : 0xff3030, 12, 2, 0.15, 0.6);
      if (u.hp > 0) { pose(o.m, 'hurt'); const back = u.side === 'party' ? 0.4 : -0.4; o.m.position.x = o.home.x + back; setTimeout(() => { }, 0); this.G.later(0.25, () => { if (u.hp > 0) { pose(o.m, 'ready'); o.m.position.x = o.home.x; } }); }
      if (e.weak) G.ui.popText({ x: sp.x, y: sp.y - 34 }, tr(L('WEAK!', '克制！')), 'weak');
    } else if (e.k === 'miss') {
      G.ui.popText(sp, tr(L('Miss', '闪避')), 'miss');
      const side = u.side === 'party' ? 1 : -1; o.m.position.z = o.home.z + 0.8 * side; this.G.later(0.3, () => { o.m.position.z = o.home.z; });
    } else if (e.k === 'heal' || e.k === 'revive') {
      G.ui.popNumber(sp, e.amt, 'heal'); this.burst(this.point(u, 0.5), 0x90ffb0, 16, 2.5, 0.2, 0.8);
      if (e.k === 'revive') { pose(o.m, 'ready'); o.m.visible = true; }
    } else if (e.k === 'mpheal') {
      G.ui.popNumber(sp, e.amt, 'mp');
    } else if (e.k === 'status') {
      if (e.on) G.ui.popText({ x: sp.x, y: sp.y - 20 }, tr(STATUS_TXT[e.st] || L(e.st, e.st)), ['poison', 'bleed', 'seal'].includes(e.st) ? 'bad' : 'good');
    } else if (e.k === 'immune') {
      G.ui.popText(sp, tr(L('Immune', '免疫')), 'info');
    } else if (e.k === 'ko') {
      pose(o.m, 'down');
      if (u.side === 'enemy') { const m = o.m; this.G.later(0.35, () => { this.burst(m.position.clone().add(new THREE.Vector3(0, 0.6, 0)), 0x302040, 30, 3, 0.3, 0.8); m.visible = false; }); }
    }
  }
}
const STATUS_TXT = {
  poison: L('Poisoned!', '中毒！'), bleed: L('Bleeding!', '流血！'), seal: L('Sealed!', '封穴！'), guard: L('Guard', '防御'),
  evade: L('Evasion up', '身轻如燕'), atkUp: L('Attack up', '攻击提升'), defUp: L('Defence up', '防御提升'), taunt: L('Provoke', '挑衅'),
};
