// Game context (G): state, scripts, field/battle switching, and the dev hook window.__wx.
import * as THREE from 'three';
import { GFX, U, initGfx, setMode, resize, render, refreshScene, flash } from './gfx.js';
import { I18N, L, tr, setLang } from './i18n.js';
import { CHARS, SKILLS, ITEMS, EQUIP, AREAS, TITLE } from './data.js';
import { newGame, addMember, removeMember, gainXp, catchUpLevel, learnSkill, addItem, removeItem, count, equip, canEquip, restAll, reviveFallen, SAVE_KEY, serialize, deserialize, itemDef, derive, skillLevel, learnNode, knows } from './state.js';
import { mkRng } from './combat.js';
import { MAPS, LOCS, TILE, THEMES } from './maps.js';
import { CHAPTERS, SHOPS, INNS, QUESTS, objective, intro, TALK, TRIGGERS, CREDITS } from './story.js';
import { Field, makeSky, envFor, applyLights } from './field.js';
import { Battle } from './battle.js';
import { UI } from './ui.js';
import { IN, initInput, tickInput, axes, clearHeld, emit, turnCam, zoomCam } from './input.js';
import { AU, initAudio, installUnlock, playMusic, jingle, sfx, setMusic, setSfx } from './audio.js';
import { makeChar } from './models.js';
import { loadAssets, ASSETS } from './assets.js';

const ABORT = { abort: true };
// Arts a member works out on their own at a level (no manual or master needed).
const LEARN_AT = { niu: [[16, 'tigerFist']], mo: [[14, 'tendonCut']], su: [[7, 'sealPoint']] };
function levelLearn(s) {
  const out = [];
  for (const id of s.party) for (const [lv, sk] of LEARN_AT[id] || []) if (s.members[id].lv >= lv && learnSkill(s, id, sk)) out.push({ id, skill: sk });
  return out;
}
const SETTINGS_KEY = 'wx_settings';

function loadSettings() {
  const d = { gfx: 'ps1', crt: true, music: true, sfx: true, enc: 0 };
  try { return { ...d, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; } catch (e) { return d; }
}

const G = {
  state: newGame(), settings: loadSettings(), mode: 'boot', time: 0,
  fast: false, instantBattle: false, forceResult: null, autoBattle: false, autoDialog: false, autoChoice: 0,
  log: [], errors: [], timers: [], scriptDepth: 0, rng: mkRng((Date.now() & 0xffff) + 1),
  enc: { acc: 0, next: 30, pending: false }, moveTarget: null, prevPos: null,
};
window.G = undefined; // the game object is reached through __wx only

// ---------- time ----------
G.later = (t, fn) => { G.timers.push({ at: G.time + Math.max(0, t), fn }); };
G.sleep = (t) => (G.fast || !(t > 0) ? Promise.resolve() : new Promise((res) => G.later(t, res)));
Object.defineProperty(G, 'busy', { get: () => G.scriptDepth > 0 || G.ui.busy || G.mode !== 'field' || G.enc.pending });

// ---------- state helpers used by scripts ----------
G.flag = (k, v = true) => { G.state.flags[k] = v; };
G.has = (k) => k === 'cleared' ? !!(G.state.cleared || G.state.flags.cleared) : !!G.state.flags[k];
G.give = (id, n = 1) => { if (n > 0) addItem(G.state, id, n); };
G.take = (id, n = 1) => removeItem(G.state, id, n);
G.count = (id) => count(G.state, id);
G.gold = (n) => { G.state.gold += n; sfx('coin'); G.toast(L(`Received ${n} coins.`, `获得 ${n} 文钱。`)); };
G.quest = (id, st) => {
  const prev = G.state.quests[id]; G.state.quests[id] = st;
  if (st === 'active' && !prev) G.toast(L(`New quest: ${QUESTS[id].name.en}`, `新任务：${QUESTS[id].name.zh}`));
  if (st === 'done' && prev !== 'done') { G.toast(L(`Quest complete: ${QUESTS[id].name.en}`, `任务完成：${QUESTS[id].name.zh}`)); jingle('level'); }
};
G.questState = (id) => G.state.quests[id];
G.learn = (id, sk) => { if (learnSkill(G.state, id, sk)) { sfx('buff'); G.toast(L(`${CHARS[id].name.en} learned ${SKILLS[sk].name.en}!`, `${CHARS[id].name.zh}习得「${SKILLS[sk].name.zh}」！`)); } };
G.join = (id) => { addMember(G.state, id, catchUpLevel(G.state)); levelLearn(G.state); const m = G.state.members[id], d = derive(G.state, id); m.hp = d.maxHp; m.mp = d.maxMp; G.refreshFollowers(); };
G.leave = (id) => { removeMember(G.state, id); G.refreshFollowers(); };
G.equipForce = (id, eq) => { if (!(G.state.gear[eq] > 0)) addItem(G.state, eq, 1); equip(G.state, id, eq); };
G.healAll = () => restAll(G.state);
G.restAll = () => restAll(G.state);
G.reviveFallen = () => reviveFallen(G.state);
G.toast = (t, d) => G.ui.toast(t, d);
G.say = (who, text, opts) => G.ui.say(who, text, opts);
G.narrate = (text) => G.ui.narrate(text);
G.choice = (opts) => G.ui.choice(opts);
G.fadeIn = (d = 0.6) => G.ui.fade(0, d);
G.fadeOut = (d = 0.6) => G.ui.fade(1, d);
G.sfx = (n) => sfx(n);
G.shake = (s = 0.5) => { if (G.mode === 'battle') G.battleView.shake(s); else G.field.shakeT = s; };
G.flash = (r, g, b, a) => { flash.r = r; flash.g = g; flash.b = b; flash.a = a; };
G.spawn = (id, n) => G.field.spawn(id, n);
G.despawn = (id) => G.field.despawn(id);
G.cam = ({ pos, look, t = 1 }) => { G.field.camTo(new THREE.Vector3(...pos), new THREE.Vector3(...look), G.fast ? 0 : t); return G.sleep(t); };
G.camReset = () => G.field.camReset();
G.night = (on) => { G.field.setNight(on); if (G.field.def) G.applyEnv(); };
G.applyEnv = () => {
  const f = G.field;
  if (f.sky) f.scene.remove(f.sky);
  f.envKind = f.night || f.theme.sky === 'night' ? 'night' : f.theme.sky;
  f.sky = makeSky(f.envKind, f.theme.snow); f.scene.add(f.sky);
  f.env = envFor(f.envKind, f.theme); applyLights(f.scene, f.env);
  refreshScene(f.scene);
};
G.chapter = async (n) => {
  G.state.chapter = Math.max(G.state.chapter, n);
  jingle('chapter');
  await G.ui.chapterCard(n, CHAPTERS[n].title);
  G.music();
};
G.credits = async () => { playMusic('ending'); await G.ui.credits(CREDITS); };
G.useItemField = (id, who) => {
  const s = G.state, it = ITEMS[id], m = s.members[who], d = derive(s, who);
  if (it.point) { m.pts += it.point; removeItem(s, id, 1); sfx('buff'); G.toast(L(`${CHARS[who].name.en} gains a 内功 point.`, `${CHARS[who].name.zh}获得1点内功点。`)); return; }
  if (it.revive && m.hp <= 0) { m.hp = Math.round(d.maxHp * it.revive); }
  else if (m.hp > 0) {
    if ((it.heal && m.hp >= d.maxHp && !it.mp) || (it.mp && m.mp >= d.maxMp && !it.heal) || (!it.heal && !it.mp)) { G.toast(L('It would have no effect.', '没有效果。')); return; }
    if (it.heal) m.hp = Math.min(d.maxHp, m.hp + it.heal);
    if (it.mp) m.mp = Math.min(d.maxMp, m.mp + it.mp);
  } else { G.toast(L('It would have no effect.', '没有效果。')); return; }
  removeItem(s, id, 1); sfx('heal');
};

// ---------- scripts ----------
G.run = async (fn) => {
  G.scriptDepth++;
  G.ui.hud(false);
  clearHeld(); G.moveTarget = null;
  try { await fn(G); }
  catch (e) { if (e !== ABORT) { console.error(e); G.errors.push(String(e && e.stack || e)); } }
  finally { G.scriptDepth--; G.ui.hud(G.scriptDepth === 0 && G.mode === 'field'); }
};

// ---------- maps ----------
G.music = () => {
  if (G.mode === 'battle') return;
  const f = G.field; if (!f.def) return;
  let m = THEMES[f.def.theme].music;
  if (f.id === 'palace' && G.has('han_e')) m = 'final';
  playMusic(m);
};
G.warp = async (mapId, tx, tz, dir) => {
  const s = G.state;
  let at = null;
  if (typeof tx === 'string') { const l = LOCS[tx]; at = { tx: l.tx, tz: l.tz, dir: 2 }; }
  else if (tx != null) at = { tx, tz, dir };
  G.field.load(mapId, at);
  if (typeof tx === 'string') G.field.inside.add('loc' + tx);
  s.map = mapId;
  G.camReset();
  G.enc.acc = 0; G.enc.next = encGap();
  G.music();
  G.ui.showLoc(MAPS[mapId].name);
  G.ui.hud(G.scriptDepth === 0);
  await G.sleep(0);
};
G.warpLocal = async (tx, tz, dir = 0) => { G.field.place(tx, tz, dir); };
G.refreshFollowers = () => {
  const f = G.field; if (!f.hero) return;
  const s = G.state, pos = f.hero.position.clone(), rot = f.hero.rotation.y, sc = f.hero.scale.x;
  f.scene.remove(f.hero); for (const x of f.followers) f.scene.remove(x);
  f.hero = makeChar(CHARS[s.party[0]].look, s.party[0]); f.hero.position.copy(pos); f.hero.rotation.y = rot; f.hero.scale.setScalar(sc); f.scene.add(f.hero); f.scene.userData.focus = f.hero;
  f.followers = s.party.slice(1, 4).map((id) => { const c = makeChar(CHARS[id].look, id); c.position.copy(pos); c.scale.setScalar(sc); f.scene.add(c); return c; });
  refreshScene(f.scene);
};
function encGap() { return (G.settings.enc ? 2 : 1) * (26 + G.rng() * 26); }

// ---------- battle ----------
G.battle = async (troop, opts = {}) => {
  const snap = JSON.stringify(G.state);
  for (;;) {
    const prevMode = G.mode;
    clearHeld();
    if (!G.instantBattle) {
      sfx('encounter');
      G.ui.hud(false);
      await G.ui.wipe();
    }
    G.battleView = G.battleView || new Battle(G);
    const res = await G.battleView.run(troop, opts);
    G.mode = 'field';
    if (!G.instantBattle) { G.ui.clearWipe(); G.flash(1, 1, 1, 0.5); }
    if (res === 'win' || res === 'fled') { G.music(); return res; }
    if (G.instantBattle || G.autoDialog) { reviveFallen(G.state); for (const id of G.state.party) G.state.members[id].hp = Math.max(1, G.state.members[id].hp); G.music(); return 'lose'; }
    playMusic('sad');
    G.mode = 'defeat';
    const c = await G.ui.defeat();
    G.mode = prevMode === 'battle' ? 'field' : prevMode;
    if (c === 0) { G.state = JSON.parse(snap); continue; }
    if (c === 1) { try { sessionStorage.setItem('wx_autocontinue', '1'); } catch (e) { /* ignore */ } }
    location.reload();
    throw ABORT;
  }
};
G.awardBattle = (rw, party, before) => {
  const s = G.state;
  s.gold += rw.gold;
  for (const d of rw.drops) addItem(s, d, 1);
  const ups = gainXp(s, rw.xp);
  const skillUps = [];
  for (const u of party) for (const sk of u.skills) { const b = (before[u.id] || []).find((x) => x.id === sk.id); const lv = skillLevel(sk.uses); if (b && lv > b.lv) skillUps.push({ id: u.id, skill: sk.id, lv }); }
  reviveFallen(s);
  const learned = levelLearn(s);
  if (ups.length) jingle('level');
  return { xp: rw.xp, gold: rw.gold, drops: rw.drops, ups, skillUps, learned };
};
async function encounter() {
  const f = G.field, area = AREAS[f.area()];
  if (!area) return;
  const troop = area.troops[Math.floor(G.rng() * area.troops.length)];
  await G.battle(troop, { stage: area.stage });
}

// ---------- saving ----------
G.canSave = () => G.mode === 'field' && G.scriptDepth === 0 && !!G.field.hero;
G.snapshotPos = () => {
  const f = G.field, s = G.state; if (!f.hero) return;
  s.map = f.id; s.pos = { x: f.hero.position.x, z: f.hero.position.z }; s.rot = f.hero.rotation.y;
};
G.save = () => { G.snapshotPos(); try { localStorage.setItem(SAVE_KEY, serialize(G.state)); return true; } catch (e) { G.toast(L('Could not save (storage blocked).', '无法存档（存储被禁用）。')); return false; } };
G.hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
G.loadSave = async () => {
  G.state = deserialize(localStorage.getItem(SAVE_KEY));
  const s = G.state;
  G.field.night = false;
  await G.warp(s.map, s.pos.x / TILE - 0.5, s.pos.z / TILE - 0.5, 0);
  if (s.rot != null) G.field.hero.rotation.y = s.rot;
};

// ---------- settings ----------
G.saveSettings = () => { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(G.settings)); } catch (e) { /* ignore */ } };
G.applySettings = () => {
  const S = G.settings;
  GFX.crt = !!S.crt;
  if (GFX.mode !== S.gfx) { setMode(S.gfx); if (G.field.scene) refreshScene(G.field.scene); if (G.battleView) refreshScene(G.battleView.scene); }
  document.body.classList.toggle('modern', S.gfx === 'modern');
  setMusic(S.music); setSfx(S.sfx);
};
G.toggleSetting = (k) => {
  const S = G.settings;
  if (k === 'lang') { setLang(I18N.lang === 'zh' ? 'en' : 'zh'); document.documentElement.lang = I18N.lang === 'zh' ? 'zh-CN' : 'en'; document.title = tr(TITLE); if (G.ui.el.menu.classList.contains('hidden')) G.ui.hud(G.mode === 'field' && G.scriptDepth === 0); return; }
  if (k === 'gfx') S.gfx = S.gfx === 'ps1' ? 'modern' : 'ps1';
  if (k === 'crt') S.crt = !S.crt;
  if (k === 'music') S.music = !S.music;
  if (k === 'sfx') S.sfx = !S.sfx;
  if (k === 'enc') S.enc = S.enc ? 0 : 1;
  if (k === 'title') { location.reload(); return; }
  G.saveSettings(); G.applySettings();
};

// ---------- field interaction ----------
async function interact() {
  const f = G.field, hit = f.facing();
  if (!hit) return;
  if (hit.type === 'chest') {
    const c = hit.o; c.opened = true; G.state.chests[c.def.id] = true;
    c.lid.rotation.x = -1.2; if (!c.lid.userData.hinge) c.lid.position.set(0, 0.75, -0.25);
    sfx('chest'); G.give(c.def.item, c.def.n || 1);
    const d = itemDef(c.def.item);
    G.toast(L(`Found ${d.name.en}${(c.def.n || 1) > 1 ? ' ×' + c.def.n : ''}.`, `获得 ${d.name.zh}${(c.def.n || 1) > 1 ? ' ×' + c.def.n : ''}。`));
    return;
  }
  const n = hit.o, id = n.id;
  // Face each other.
  const h = f.hero, dx = n.mesh.position.x - h.position.x, dz = n.mesh.position.z - h.position.z;
  h.rotation.y = Math.atan2(dx, dz); if (!n.def.look) n.mesh.rotation.y = Math.atan2(-dx, -dz);
  await G.run(async () => {
    if (SHOPS[id]) { await G.ui.shop(SHOPS[id]); return; }
    if (INNS[id] !== undefined) { await G.ui.inn(INNS[id]); return; }
    if (TALK[id]) await TALK[id](G);
  });
}
G.interact = interact;

function handleHits(hits) {
  const f = G.field;
  for (const h of hits) {
    if (h.type === 'exit') {
      const e = h.e;
      if (e.cond && !G.has(e.cond)) { if (G.prevPos) { f.hero.position.copy(G.prevPos); } G.toast(e.msg || L('You can\'t go that way yet.', '暂时不能往那边走。')); return; }
      G.run(async () => { await G.fadeOut(0.35); if (typeof e.at === 'string') await G.warp(e.to, e.at); else if (e.at) await G.warp(e.to, e.at.tx, e.at.tz, e.at.dir); else await G.warp(e.to); await G.fadeIn(0.35); });
      return;
    }
    if (h.type === 'trigger') { const fn = TRIGGERS[h.id]; if (fn) { G.run(fn); return; } }
    if (h.type === 'loc') {
      const l = LOCS[h.id];
      if (l.need && !G.has(l.need)) { G.toast(L(`${l.name.en}: you have no reason to go there yet.`, `${l.name.zh}：现在还没有理由去那里。`)); continue; }
      G.run(async () => { await G.fadeOut(0.35); await G.warp(h.id); await G.fadeIn(0.35); });
      return;
    }
    if (h.type === 'barrier') G.toast(h.br.msg);
  }
}

G.onStep = (moved) => {
  const f = G.field; G.state.steps += moved;
  if (G.busy || G.noEnc) return;
  const area = f.area(); if (!area || !AREAS[area]) return;
  if (G.has('cleared') && f.def.world && G.settings.enc) return;
  G.enc.acc += moved * (f.onRoad() ? 0.45 : 1);
  if (G.enc.acc >= G.enc.next) { G.enc.acc = 0; G.enc.next = encGap(); G.enc.pending = true; }
};

// ---------- loop ----------
function step(dt) {
  G.time += dt;
  if (document.body.dataset.mode !== G.mode) document.body.dataset.mode = G.mode;
  // talking needs only A/B; the d-pad would sit on top of the dialogue box
  const talking = G.mode !== 'battle' && G.mode !== 'title' && G.scriptDepth > 0;
  if (document.body.classList.contains('talking') !== talking) document.body.classList.toggle('talking', talking);
  if (G.timers.length) {
    const due = G.timers.filter((t) => t.at <= G.time); G.timers = G.timers.filter((t) => t.at > G.time);
    for (const t of due) t.fn();
  }
  tickInput(dt);
  G.ui.update(dt);
  if (flash.a > 0) flash.a = Math.max(0, flash.a - dt * 1.6);
  const s = G.state;
  if (G.field.hero && (G.mode === 'field' || G.mode === 'title')) {
    let ax = 0, az = 0, run = false;
    if (G.mode === 'field' && !G.busy) {
      const a = axes(); ax = a.x; az = a.z; run = a.run;
      if (!ax && !az && G.moveTarget) {
        const t = G.moveTarget, p = G.field.hero.position;
        const tp = t.npc ? t.npc.mesh.position : t.p;
        const dx = tp.x - p.x, dz = tp.z - p.z, d = Math.hypot(dx, dz);
        if (d < (t.npc || t.chest ? 1.5 : 0.25) || G.time > t.until) { G.moveTarget = null; if (t.npc || t.chest) { G.field.hero.rotation.y = Math.atan2(dx, dz); interact(); } }
        else { ax = dx / d; az = dz / d; }
      } else if (ax || az) G.moveTarget = null;
    }
    G.prevPos = G.field.hero.position.clone();
    G.field.update(dt, ax, az, run);
    if (G.mode === 'field') { s.playTime += dt; if (!G.busy) handleHits(G.field.checkTiles()); }
    if (G.mode === 'title') { const t = G.time * 0.04; G.field.camera.position.set(24 + Math.sin(t) * 14, 15, 50); G.field.camera.lookAt(24 + Math.sin(t) * 6, 1, 14); }
    if (G.mode === 'field' && G.enc.pending && G.scriptDepth === 0 && !G.ui.busy) { G.enc.pending = false; G.run(encounter); }
    // Talk prompt.
    if (G.mode === 'field' && !G.busy) { const fc = G.field.facing(); setPrompt(fc ? fc.type : null); } else setPrompt(null);
  } else setPrompt(null);
  if (G.mode === 'battle' && G.battleView) { G.battleView.update(dt); s.playTime += dt; }
}
let promptKind = null;
function setPrompt(k) {
  if (k === promptKind) return; promptKind = k;
  const el = document.getElementById('prompt');
  el.classList.toggle('hidden', !k);
  if (k) el.textContent = tr(k === 'chest' ? L('Ⓐ Open', 'Ⓐ 打开') : L('Ⓐ Talk', 'Ⓐ 交谈'));
  document.getElementById('tc-a').classList.toggle('hot', !!k);
}
function draw() {
  if (G.mode === 'battle' && G.battleView) render(G.battleView.scene, G.battleView.camera);
  else if (G.field.scene && G.field.hero) render(G.field.scene, G.field.camera);
  U.uTime.value = G.time;
  updateCompass();
}

function updateCompass() {
  const el = document.getElementById('compass');
  const f = G.field;
  if (G.mode !== 'field' || !f.def || !f.def.world || G.busy) { el.classList.add('hidden'); return; }
  const o = objective(G.state); const l = o.map && LOCS[o.map === 'peak' ? 'cloud' : o.map === 'palace' ? 'capital' : o.map];
  if (!l) { el.classList.add('hidden'); return; }
  const p = f.hero.position, dx = l.tx * TILE + 1 - p.x, dz = l.tz * TILE + 1 - p.z;
  el.classList.remove('hidden');
  el.querySelector('i').style.transform = `rotate(${Math.atan2(dx, -dz)}rad)`;
  el.querySelector('span').textContent = tr(l.name) + ' · ' + Math.round(Math.hypot(dx, dz) / TILE);
}

let paused = false, last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - (last || now)) / 1000)); last = now;
  if (!paused) step(dt);
  if (!paused || needDraw) { draw(); needDraw = false; }
}
let needDraw = false;

// ---------- input ----------
function onAction(a) {
  if (a !== 'up' && a !== 'down' && a !== 'left' && a !== 'right') initAudio();
  if (G.ui.handle(a)) return;
  if (G.mode === 'battle' && a === 'menu') { G.ui.auto = !G.ui.auto; const b = document.getElementById('bauto'); if (b) b.classList.toggle('on', G.ui.auto); return; }
  if (G.mode !== 'field' || G.busy) return;
  if (a === 'ok') interact();
  else if (a === 'cancel' || a === 'menu') { G.ui.hud(false); G.ui.openMenu(); }
}
// Right-drag (or middle-drag) turns the camera; the wheel zooms. Left click still walks.
let camDrag = null;
function onCamDown(e) { if (e.pointerType === 'mouse' && (e.button === 2 || e.button === 1)) { camDrag = e.clientX; e.preventDefault(); } }
function onCamMove(e) { if (camDrag === null) return; turnCam((e.clientX - camDrag) * 0.008); camDrag = e.clientX; }
function onPointer(e) {
  initAudio();
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  // While someone is talking, a tap or click anywhere turns the page.
  const el = G.ui.el; if (!el.dlg.classList.contains('hidden') && el.choices.classList.contains('hidden') && el.menu.classList.contains('hidden') && el.shop.classList.contains('hidden')) { G.ui.handle('ok'); return; }
  if (G.mode === 'battle' && document.querySelector('#bui:not(.hidden) .results:not(.defeat)')) { G.ui.handle('ok'); return; }
  if (G.mode !== 'field' || G.busy || !G.field.hero) return;
  const r = e.target.getBoundingClientRect();
  const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  const ray = new THREE.Raycaster(); ray.setFromCamera(v, G.field.camera);
  const p = new THREE.Vector3();
  if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return;
  let npc = null, bd = 1.3;
  for (const n of G.field.npcs.values()) { const d = Math.hypot(n.mesh.position.x - p.x, n.mesh.position.z - p.z); if (d < bd) { bd = d; npc = n; } }
  let chest = null; for (const c of G.field.chestObjs) if (!c.opened && Math.hypot(c.mesh.position.x - p.x, c.mesh.position.z - p.z) < 1.1) chest = c;
  G.moveTarget = { p, npc: npc || (chest ? { mesh: chest.mesh } : null), chest: !!chest, until: G.time + 6 };
}

// ---------- boot ----------
async function boot() {
  const canvas = document.getElementById('cv');
  const models = loadAssets((k) => { const i = document.querySelector('#loadbar i'); if (i) i.style.width = Math.max(4, k * 100) + '%'; });
  try { await Promise.race([document.fonts.load('40px "Ma Shan Zheng"', '九川剑录'), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* fallback fonts */ }
  await models; // Blender models; simple shapes are used if they cannot be loaded
  initGfx(canvas);
  GFX.mode = G.settings.gfx; GFX.crt = G.settings.crt;
  setMode(G.settings.gfx);
  document.body.classList.toggle('modern', G.settings.gfx === 'modern');
  document.documentElement.lang = I18N.lang === 'zh' ? 'zh-CN' : 'en';
  document.title = tr(TITLE);
  const onResize = () => { resize(window.innerWidth, window.innerHeight); document.body.classList.toggle('portrait', innerHeight > innerWidth); };
  window.addEventListener('resize', onResize); onResize();
  G.field = new Field(G);
  G.ui = new UI(G);
  initInput(document.body);
  IN.handler = onAction;
  document.body.classList.toggle('touch', IN.touch);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointerdown', onCamDown);
  window.addEventListener('pointermove', onCamMove);
  window.addEventListener('pointerup', () => { camDrag = null; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { if (G.mode !== 'field') return; e.preventDefault(); zoomCam(e.deltaY > 0 ? 1.08 : 1 / 1.08); }, { passive: false });
  installUnlock();
  setMusic(G.settings.music); setSfx(G.settings.sfx);
  requestAnimationFrame(frame);
  document.getElementById('loading').classList.add('hidden');
  let auto = false; try { auto = sessionStorage.getItem('wx_autocontinue') === '1'; sessionStorage.removeItem('wx_autocontinue'); } catch (e) { /* ignore */ }
  if (auto && G.hasSave()) { G.mode = 'field'; G.ui.fade(1, 0); await G.loadSave(); await G.fadeIn(0.6); return; }
  await titleScreen();
}
async function titleScreen() {
  G.mode = 'title';
  G.field.night = false;
  const tmp = G.state; G.state = newGame();
  G.field.load('qingxi'); G.field.camReset();
  playMusic('title');
  G.ui.hud(false);
  G.ui.fade(0, 0.8);
  const choice = await G.ui.title(() => G.hasSave());
  initAudio();
  await G.ui.fade(1, 0.6);
  G.mode = 'field';
  if (choice === 'cont') { await G.loadSave(); await G.fadeIn(0.6); return; }
  G.state = newGame();
  G.state.flags.started = true;
  await G.warp('qingxi', 3, 6, 0);
  G.run(intro);
}

// ---------- dev hook ----------
const yieldTask = () => new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
window.__wx = {
  AU, ASSETS,
  get G() { return G; },
  pause(on = true) { paused = on; },
  async step(n = 1, dt = 1 / 30) { for (let i = 0; i < n; i++) { step(dt); await yieldTask(); } },
  render() { draw(); },
  state: () => G.state,
  get: (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), G.state),
  set(path, v) { const ks = path.split('.'); const last = ks.pop(); const o = ks.reduce((o, k) => (o[k] = o[k] || {}), G.state); o[last] = v; },
  setFlags(list) { for (const f of list) G.flag(f); },
  key(a) { emit(a); },
  hold(dir, on = true) { if (on) IN.held.add(dir); else IN.held.delete(dir); },
  auto(on = true) { G.fast = on; G.autoDialog = on; G.instantBattle = on; G.autoBattle = on; },
  set fast(v) { G.fast = v; }, set autoDialog(v) { G.autoDialog = v; }, set instantBattle(v) { G.instantBattle = v; }, set autoBattle(v) { G.autoBattle = v; }, set forceResult(v) { G.forceResult = v; }, set noEnc(v) { G.noEnc = v; },
  seed(n) { G.rng = mkRng(n); },
  get mode() { return G.mode; }, get busy() { return G.busy; }, get scriptDepth() { return G.scriptDepth; },
  get errors() { return G.errors; }, get log() { return G.log; },
  objective: () => { const o = objective(G.state); return { text: tr(o.text), map: o.map, target: o.target }; },
  warp: (m, tx, tz, d) => G.warp(m, tx, tz, d),
  mapId: () => G.field.id,
  heroTile: () => G.field.heroTile(),
  npcs: () => [...G.field.npcs.keys()],
  interact: () => interact(),
  save: () => G.save(), load: () => G.loadSave(), hasSave: () => G.hasSave(),
  toggle: (k) => G.toggleSetting(k),
  settings: () => ({ ...G.settings, lang: I18N.lang }),
  async idle(max = 4000) { for (let i = 0; i < max; i++) { if (!G.busy && G.timers.length === 0) return true; step(1 / 30); await yieldTask(); } return false; },
  // Walk up to an NPC (teleport beside it) and talk.
  async talk(id) {
    const n = G.field.npcs.get(id); if (!n) throw new Error('no npc ' + id + ' on ' + G.field.id);
    const p = n.mesh.position, f = G.field;
    const spots = [[0, 1.2], [0, -1.2], [1.2, 0], [-1.2, 0], [0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9]];
    const ok = spots.find(([dx, dz]) => !f.blockedTile(Math.floor((p.x + dx) / TILE), Math.floor((p.z + dz) / TILE))) || spots[0];
    f.hero.position.set(p.x + ok[0], 0, p.z + ok[1]); f.hero.rotation.y = Math.atan2(-ok[0], -ok[1]);
    await interact();
  },
  async trigger(id) { const t = (G.field.def.triggers || []).find((x) => x.id === id); if (!t) throw new Error('no trigger ' + id); G.field.place(t.tx, t.tz, 0); G.field.inside.add(id); await G.run(TRIGGERS[id]); },
  // Advance the main story by one objective (travel is done by warping straight to the map).
  async advance() {
    const o = objective(G.state);
    if (!o.map) return false;
    if (G.field.id !== o.map) await G.warp(o.map);
    if (o.target.startsWith('trigger:')) await this.trigger(o.target.slice(8));
    else await this.talk(o.target);
    await this.idle();
    return true;
  },
  async jumpChapter(n) {
    const was = [G.fast, G.autoDialog, G.instantBattle, G.autoBattle];
    this.auto(true);
    let guard = 0;
    let last = '';
    while (G.state.chapter < n && guard++ < 300) {
      const t = objective(G.state).text.en;
      if (t === last) { await this.grind(3); } else if (G.field.def && !G.field.def.world && G.field.id !== objective(G.state).map) await this.grind(2, AREAS[objective(G.state).map] ? objective(G.state).map : null);
      this.optimize();
      last = t;
      await this.advance();
    }
    [G.fast, G.autoDialog, G.instantBattle, G.autoBattle] = was;
    return G.state.chapter;
  },
  battle: (troop, opts) => G.run(() => G.battle(troop, opts)),
  // Fight n random encounters of an area (the play-test's stand-in for walking around).
  async grind(n = 1, areaKey) {
    const key = areaKey || G.field.area() || ({ qingxi: 'river', cloud: 'mtn', zhuxi: 'bamboo', huangsha: 'desert', capital: 'capital' })[G.field.id];
    const a = AREAS[key]; if (!a) return 0; let w = 0;
    for (let i = 0; i < n; i++) { const r = await G.battle(a.troops[Math.floor(G.rng() * a.troops.length)], { stage: a.stage }); if (r === 'win') w++; }
    return w;
  },
  rest() { restAll(G.state); },
  // What a sensible player does in town: spend 内功 points, buy better gear, manuals and medicine.
  optimize() {
    const s = G.state, ch = s.chapter;
    for (const id of s.party) for (const n of ['c1', 'f1', 'b1', 'c2', 'f2', 'c3', 'f3', 'b2', 'b3', 'cap']) learnNode(s, id, n);
    const open = Object.keys(SHOPS).filter((k) => ({ qx: 1, cr: 2, zx: 3, hs: 4, cp: 5 })[k.split('_')[1]] <= ch);
    const stock = [...new Set(open.flatMap((k) => SHOPS[k]))];
    const score = (e) => (e.atk || 0) * 1.2 + (e.nei || 0) + (e.def || 0) * 1.3 + (e.hp || 0) / 8 + (e.mp || 0) / 4 + (e.spd || 0) * 2 + (e.eva || 0) * 1.5;
    const bought = [];
    for (const id of s.party.slice(0, 4)) for (const slot of ['weapon', 'armor', 'acc']) {
      const cur = s.members[id].equip[slot], cs = cur ? score(EQUIP[cur]) : 0;
      const owned = Object.keys(s.gear).filter((k) => EQUIP[k].slot === slot && canEquip(id, k));
      const cand = [...owned, ...stock.filter((k) => EQUIP[k] && EQUIP[k].slot === slot && canEquip(id, k) && EQUIP[k].price <= s.gold * 0.5)];
      cand.sort((a, b) => score(EQUIP[b]) - score(EQUIP[a]));
      const best = cand[0];
      if (best && score(EQUIP[best]) > cs) { if (!(s.gear[best] > 0)) { s.gold -= EQUIP[best].price; addItem(s, best); bought.push(best); } equip(s, id, best); }
    }
    for (const k of stock) { const it = ITEMS[k]; if (it && it.kind === 'manual' && it.who.some((w) => s.party.includes(w) && !knows(s, w, it.teach)) && it.price <= s.gold * 0.6) { s.gold -= it.price; const w = it.who.find((x) => s.party.includes(x)); learnSkill(s, w, it.teach); bought.push(k); } }
    for (const k of Object.keys(s.inv)) { const it = ITEMS[k]; if (it && it.kind === 'manual') for (const w of it.who) if (s.party.includes(w) && learnSkill(s, w, it.teach)) removeItem(s, k, 1); }
    const want = { salve: 6, qiPill: 3, antidote: 2, mend: 2, elixir: 3, incense: 1, qiPill2: 2 };
    for (const [k, n] of Object.entries(want)) while (stock.includes(k) && (s.inv[k] || 0) < n && s.gold >= ITEMS[k].price) { s.gold -= ITEMS[k].price; addItem(s, k); }
    restAll(s);
    return bought;
  },
  get battleState() { const B = G.battleView && G.battleView.B; return B && { over: B.over, units: B.units.map((u) => ({ id: u.id || u.key, side: u.side, hp: u.hp, mp: u.mp })) }; },
  newGame: async () => { G.state = newGame(); G.mode = 'field'; await G.warp('qingxi', 3, 6, 0); },
  titleChoose: (k) => emit(k),
};

boot().catch((e) => { console.error(e); G.errors.push(String(e.stack || e)); });
