// DOM user interface: dialogue with painted portraits, menus, shops, battle HUD.
import { L, tr, fmt, I18N } from './i18n.js';
import { CHARS, SKILLS, ITEMS, EQUIP, TREE, BRANCHES, STATUS_NAMES, STYLE_NAMES, ELEM_NAMES, XP_NEXT, ENEMIES } from './data.js';
import { derive, skillLevel, canEquip, equip, learnNode, canLearnNode, count, learnSkill, knows } from './state.js';
import { canUseSkill, autoAction } from './combat.js';
import { NPC_LOOKS } from './maps.js';
import { SPEAKERS, QUESTS, objective } from './story.js';
import { sfx } from './audio.js';
import { IN } from './input.js';
import * as THREE from 'three';
import { BRUSH, makeBeast } from './models.js';
import { snapshot } from './gfx.js';

const $ = (s, r = document) => r.querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const T = (en, zh) => tr(L(en, zh));

// ---------- portraits ----------
const PCACHE = new Map();
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; const f = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * k))); return `rgb(${f(r)},${f(g)},${f(b)})`; }
export function portrait(look, key) {
  if (PCACHE.has(key)) return PCACHE.get(key);
  const S = 128, c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d');
  const bg = g.createRadialGradient(64, 50, 10, 64, 64, 90); bg.addColorStop(0, '#f4ead2'); bg.addColorStop(1, '#c8b48a'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
  // ink wash hills behind
  g.fillStyle = 'rgba(60,70,80,0.18)'; g.beginPath(); g.moveTo(0, 90); g.quadraticCurveTo(30, 60, 60, 85); g.quadraticCurveTo(90, 55, 128, 80); g.lineTo(128, 128); g.lineTo(0, 128); g.fill();
  const skin = look.skin || '#e0b090', hair = look.hair || '#202020', robe = look.robe || '#666', trim = look.trim || '#ddd';
  const big = look.big ? 1.15 : 1;
  // shoulders
  g.fillStyle = robe; g.beginPath(); g.moveTo(64 - 52 * big, 128); g.quadraticCurveTo(64 - 46 * big, 92, 64, 90); g.quadraticCurveTo(64 + 46 * big, 92, 64 + 52 * big, 128); g.fill();
  g.fillStyle = trim; g.beginPath(); g.moveTo(50, 92); g.lineTo(64, 116); g.lineTo(78, 92); g.lineTo(72, 92); g.lineTo(64, 106); g.lineTo(56, 92); g.fill();
  if (look.fur) { g.fillStyle = '#d8c8a0'; g.beginPath(); g.ellipse(64, 96, 40, 10, 0, 0, 7); g.fill(); }
  // neck & long hair back
  if (look.hs === 'long') { g.fillStyle = hair; g.beginPath(); g.moveTo(34, 40); g.quadraticCurveTo(28, 90, 40, 104); g.lineTo(88, 104); g.quadraticCurveTo(100, 90, 94, 40); g.fill(); }
  g.fillStyle = shade(skin, -0.08); g.fillRect(56, 76, 16, 16);
  // face
  g.fillStyle = skin; g.beginPath(); g.ellipse(64, 56, 24 * big, 29, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(42, 62); g.quadraticCurveTo(50, 86, 64, 88); g.quadraticCurveTo(78, 86, 86, 62); g.fill();
  if (look.mask) {
    g.fillStyle = look.mask; g.beginPath(); g.ellipse(64, 58, 25 * big, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#120a14'; g.beginPath(); g.ellipse(54, 54, 6, 3, 0.2, 0, 7); g.ellipse(74, 54, 6, 3, -0.2, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.moveTo(64, 34); g.lineTo(64, 84); g.stroke();
  } else {
    // eyes
    const eye = look.eye || '#1a1410', fem = look.female;
    for (const sx of [-1, 1]) {
      const ex = 64 + sx * 10;
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, 56, 6, fem ? 4.5 : 3.6, 0, 0, 7); g.fill();
      g.fillStyle = eye; g.beginPath(); g.ellipse(ex + sx * 0.5, 56.5, 3.2, fem ? 4 : 3.4, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.fillRect(ex - 1, 54, 1.6, 1.6);
      g.strokeStyle = '#1a1010'; g.lineWidth = fem ? 2 : 1.5; g.beginPath(); g.moveTo(ex - 6, fem ? 52 : 52.5); g.quadraticCurveTo(ex, fem ? 49.5 : 51, ex + 6, 53); g.stroke();
      g.strokeStyle = shade(hair, 0.05); g.lineWidth = look.big ? 3.2 : 2.2; g.beginPath(); g.moveTo(ex - 6 * sx * -1 - (sx > 0 ? 0 : 0), 46); g.lineTo(ex + 6 * sx, sx > 0 ? 45 + (look.big ? -1 : 1) : 45 + (look.big ? -1 : 1)); g.stroke();
    }
    g.strokeStyle = shade(skin, -0.22); g.lineWidth = 1.3; g.beginPath(); g.moveTo(64, 60); g.lineTo(62, 68); g.lineTo(65, 68); g.stroke();
    g.strokeStyle = fem ? '#b0405a' : shade(skin, -0.32); g.lineWidth = fem ? 2 : 1.6; g.beginPath(); g.moveTo(58, 76); g.quadraticCurveTo(64, look.big ? 80 : 78, 70, 76); g.stroke();
    if (fem) { g.fillStyle = 'rgba(240,120,130,0.25)'; g.beginPath(); g.ellipse(50, 66, 5, 3, 0, 0, 7); g.ellipse(78, 66, 5, 3, 0, 0, 7); g.fill(); }
    if (look.beard) { g.fillStyle = look.beard; g.beginPath(); g.moveTo(50, 74); g.quadraticCurveTo(64, 112, 78, 74); g.quadraticCurveTo(64, 84, 50, 74); g.fill(); g.fillRect(54, 72, 20, 3); }
  }
  // hair
  g.fillStyle = hair;
  const hs = look.hs || 'topknot';
  if (hs === 'hat') { g.fillStyle = '#c8a868'; g.beginPath(); g.moveTo(14, 44); g.lineTo(64, 14); g.lineTo(114, 44); g.quadraticCurveTo(64, 50, 14, 44); g.fill(); g.strokeStyle = '#8a6a38'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(64, 15); g.lineTo(18 + i * 11.5, 44); g.stroke(); } }
  else if (hs !== 'bald') {
    g.beginPath(); g.ellipse(64, 40, 26 * big, 18, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.moveTo(38, 42); g.quadraticCurveTo(44, 50, 52, 40); g.quadraticCurveTo(60, 48, 66, 38); g.quadraticCurveTo(74, 48, 80, 40); g.quadraticCurveTo(86, 50, 90, 42); g.lineTo(90, 36); g.lineTo(38, 36); g.fill();
    if (hs === 'topknot' || hs === 'bun') { g.beginPath(); g.ellipse(64, 20, 9, 8, 0, 0, 7); g.fill(); g.fillStyle = '#d8b850'; g.fillRect(52, 19, 24, 2.5); g.fillStyle = hair; }
    if (hs === 'ponytail') { g.beginPath(); g.moveTo(86, 30); g.quadraticCurveTo(110, 50, 100, 92); g.quadraticCurveTo(96, 60, 84, 40); g.fill(); }
    if (hs === 'long') { g.beginPath(); g.ellipse(64, 22, 10, 9, 0, 0, 7); g.fill(); g.fillStyle = '#7fb0d8'; g.fillRect(70, 18, 12, 3); g.fillStyle = hair; g.beginPath(); g.moveTo(40, 40); g.quadraticCurveTo(36, 66, 40, 80); g.lineTo(44, 44); g.fill(); g.beginPath(); g.moveTo(88, 40); g.quadraticCurveTo(92, 66, 88, 80); g.lineTo(84, 44); g.fill(); }
    if (hs === 'messy') for (let i = 0; i < 7; i++) { g.beginPath(); const x = 40 + i * 8; g.moveTo(x, 34); g.lineTo(x + 6 - (i % 2) * 10, 16 + (i % 3) * 4); g.lineTo(x + 8, 32); g.fill(); }
  } else { g.fillStyle = shade(skin, 0.05); g.beginPath(); g.ellipse(64, 38, 24 * big, 16, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(58, 30, 8, 4, -0.3, 0, 7); g.fill(); }
  if (look.band) { g.fillStyle = look.band; g.fillRect(40, 38, 48, 5); g.beginPath(); g.moveTo(88, 40); g.lineTo(104, 50); g.lineTo(100, 54); g.lineTo(86, 44); g.fill(); }
  if (look.tassel) { g.fillStyle = look.tassel; g.fillRect(96, 96, 4, 24); }
  // frame
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.strokeRect(2, 2, S - 4, S - 4);
  const url = c.toDataURL();
  PCACHE.set(key, url);
  return url;
}
export function lookOfSpeaker(id) {
  const sp = SPEAKERS[id]; if (!sp) return null;
  if (sp.char) return [CHARS[sp.char].look, 'c_' + sp.char];
  if (sp.npc) return [NPC_LOOKS[sp.npc], 'n_' + sp.npc];
  if (sp.enemy) { const l = ENEMIES[sp.enemy].look; if (l.k === 'char') return [CHARS[l.id].look, 'c_' + l.id]; if (l.k === 'human') return [l, 'e_' + sp.enemy]; return [{ skin: '#7a6a5a', hair: '#3a2a1a', robe: l.color || '#555' }, 'e_' + sp.enemy]; }
  return null;
}
function enemyPortrait(key) {
  const l = ENEMIES[key].look;
  if (l.k === 'char') return portrait(CHARS[l.id].look, 'c_' + l.id);
  if (l.k === 'human') return portrait(l, 'e_' + key);
  if (PCACHE.has('b_' + key)) return PCACHE.get('b_' + key);
  // Beasts pose for their own picture.
  const m = makeBeast(l.k, l.color); m.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(m), mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  const R = Math.max(size.y, size.x * 0.8, size.z * 0.62) * 0.5, cam = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
  cam.position.copy(mid).add(new THREE.Vector3(0.75, 0.35, 1).normalize().multiplyScalar(R / Math.tan(Math.PI / 12) * 1.05)); cam.lookAt(mid); cam.updateMatrixWorld();
  const c = snapshot(m, cam);
  const u = c.toDataURL(); PCACHE.set('b_' + key, u); return u;
}

// ---------- list widget ----------
class List {
  constructor(el, items, opts = {}) {
    this.el = el; this.items = items; this.sel = Math.min(opts.sel || 0, Math.max(0, items.length - 1)); this.opts = opts; this.cols = opts.cols || 1;
    this.render();
  }
  render() {
    this.el.innerHTML = '';
    this.items.forEach((it, i) => {
      const li = h('div', 'li' + (it.disabled ? ' dis' : '') + (i === this.sel ? ' sel' : '') + (it.cls ? ' ' + it.cls : ''), it.html);
      li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && this.sel !== i) { this.sel = i; this.mark(); } });
      li.addEventListener('click', (e) => { e.stopPropagation(); this.sel = i; this.mark(); this.choose(); });
      this.el.appendChild(li);
    });
    this.mark(true);
  }
  mark(quiet) {
    [...this.el.children].forEach((c, i) => c.classList.toggle('sel', i === this.sel));
    const c = this.el.children[this.sel]; if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest' });
    if (this.opts.onFocus) this.opts.onFocus(this.items[this.sel], this.sel);
    if (!quiet) sfx('cursor');
  }
  choose() { const it = this.items[this.sel]; if (!it || it.disabled) { sfx('cancel'); if (it && this.opts.onDisabled) this.opts.onDisabled(it); return; } sfx('ok'); this.opts.onSelect && this.opts.onSelect(it, this.sel); }
  handle(k) {
    const n = this.items.length; if (!n && k !== 'cancel') return;
    if (k === 'up') { this.sel = (this.sel - this.cols + n) % n; this.mark(); }
    else if (k === 'down') { this.sel = (this.sel + this.cols) % n; this.mark(); }
    else if (k === 'left' && (this.cols > 1 || this.opts.lr)) { if (this.opts.lr) this.opts.lr(-1); else { this.sel = (this.sel - 1 + n) % n; this.mark(); } }
    else if (k === 'right' && (this.cols > 1 || this.opts.lr)) { if (this.opts.lr) this.opts.lr(1); else { this.sel = (this.sel + 1) % n; this.mark(); } }
    else if (k === 'ok') this.choose();
    else if (k === 'cancel' && this.opts.onCancel) { sfx('cancel'); this.opts.onCancel(); }
  }
}

// ---------- UI ----------
export class UI {
  constructor(G) {
    this.G = G; this.stack = []; this.root = $('#ui');
    this.typing = null; this.auto = false;
    this.el = {
      dlg: $('#dlg'), dname: $('#dlg .name'), dtext: $('#dlg .text'), dport: $('#dlg .portrait img'), dnext: $('#dlg .next'), choices: $('#choices'),
      narr: $('#narr'), toast: $('#toast'), hud: $('#hud'), loc: $('#loc'), obj: $('#obj'), menu: $('#menu'), shop: $('#shop'), fade: $('#fade'), flash: $('#flash'),
      bui: $('#bui'), pops: $('#pops'), banner: $('#banner'), chapter: $('#chapter'), title: $('#title'), credits: $('#credits'), wipe: $('#wipe'),
    };
    this.el.dlg.addEventListener('click', () => this.handle('ok'));
    this.el.narr.addEventListener('click', () => this.handle('ok'));
  }
  push(layer) { this.stack.push(layer); return layer; }
  pop(layer) { const i = this.stack.lastIndexOf(layer); if (i >= 0) this.stack.splice(i, 1); }
  get busy() { return this.stack.length > 0; }
  handle(k) { const top = this.stack[this.stack.length - 1]; if (top) { top.handle(k); return true; } return false; }

  update(dt) {
    if (this.typing) {
      const t = this.typing; t.k += dt * (I18N.lang === 'zh' ? 34 : 60) * (this.G.fast ? 1000 : 1);
      const n = Math.min(t.full.length, Math.floor(t.k));
      if (n !== t.shown) { t.shown = n; t.el.textContent = t.full.slice(0, n); }
      if (n >= t.full.length) { this.typing = null; this.el.dnext.style.visibility = 'visible'; }
    }
  }

  // ---------- dialogue ----------
  say(who, text, opts = {}) {
    const G = this.G;
    const sp = who ? SPEAKERS[who] : null;
    const name = opts.speakerName ? tr(opts.speakerName) : sp ? tr(sp.name) : '';
    let pl = who ? lookOfSpeaker(who) : null;
    if (opts.enemy) pl = null;
    const src = pl ? portrait(pl[0], pl[1]) : opts.enemy ? enemyPortrait(opts.enemy) : null;
    const d = this.el;
    d.dlg.classList.remove('hidden'); d.dlg.classList.toggle('noport', !src);
    if (src) d.dport.src = src;
    d.dname.textContent = name; d.dname.style.display = name ? '' : 'none';
    const full = tr(text);
    d.dnext.style.visibility = 'hidden';
    this.typing = { full, k: 0, shown: 0, el: d.dtext }; d.dtext.textContent = '';
    if (G.autoDialog) { this.typing = null; d.dlg.classList.add('hidden'); G.log && G.log.push('[' + name + '] ' + full); return Promise.resolve(); }
    return new Promise((res) => {
      const layer = this.push({ handle: (k) => {
        if (k !== 'ok' && k !== 'cancel') return;
        if (this.typing) { this.typing.k = 1e9; this.update(0); return; }
        this.pop(layer); d.dlg.classList.add('hidden'); sfx('cursor'); res();
      } });
    });
  }
  narrate(text) {
    const G = this.G, n = this.el.narr; const full = tr(text);
    n.querySelector('.text').textContent = full; n.classList.remove('hidden');
    if (G.autoDialog) { n.classList.add('hidden'); G.log && G.log.push('[narr] ' + full); return Promise.resolve(); }
    return new Promise((res) => { const layer = this.push({ handle: (k) => { if (k !== 'ok' && k !== 'cancel') return; this.pop(layer); n.classList.add('hidden'); res(); } }); });
  }
  choice(opts, cancelIdx = opts.length - 1) {
    const G = this.G;
    if (G.autoDialog) return Promise.resolve(G.autoChoice ?? 0);
    const box = this.el.choices; box.classList.remove('hidden');
    return new Promise((res) => {
      const done = (i) => { this.pop(layer); box.classList.add('hidden'); res(i); };
      const list = new List(box, opts.map((o) => ({ html: esc(tr(o)) })), { onSelect: (it, i) => done(i), onCancel: () => done(cancelIdx) });
      const layer = this.push({ handle: (k) => list.handle(k) });
    });
  }
  toast(text, dur = 3.2) {
    const t = h('div', 'toast', esc(tr(text))); this.el.toast.appendChild(t);
    this.G.later(dur, () => { t.classList.add('out'); this.G.later(0.5, () => t.remove()); });
  }
  showLoc(name) { const l = this.el.loc; l.innerHTML = `<div>${esc(name.zh)}</div>${I18N.lang === 'en' ? `<small>${esc(name.en)}</small>` : ''}`; l.classList.remove('show'); void l.offsetWidth; l.classList.add('show'); }
  hud(on) {
    this.el.hud.classList.toggle('hidden', !on);
    if (on) { const o = objective(this.G.state); this.el.obj.innerHTML = `<b>${T('Goal', '目标')}</b> ${esc(tr(o.text))}`; }
  }
  async chapterCard(n, title) {
    const c = this.el.chapter;
    c.innerHTML = `<div class="ch-n">${esc(tr(title)).split('·')[0]}</div><div class="ch-t">${esc((tr(title).split('·')[1] || '').trim())}</div>`;
    c.classList.remove('hidden'); c.classList.add('show');
    await this.G.sleep(this.G.fast ? 0 : 2.8);
    c.classList.remove('show'); c.classList.add('hidden');
  }

  // ---------- fades ----------
  fade(to, dur) { const f = this.el.fade; f.style.transition = `opacity ${this.G.fast ? 0 : dur}s`; f.style.opacity = to; return this.G.sleep(this.G.fast ? 0 : dur); }
  flash(r, g, b, a) { const f = this.el.flash; f.style.transition = 'none'; f.style.background = `rgba(${r * 255 | 0},${g * 255 | 0},${b * 255 | 0},${a})`; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity .45s'; f.style.opacity = 0; }
  async wipe() { const w = this.el.wipe; w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); await this.G.sleep(this.G.fast ? 0 : 0.9); }
  clearWipe() { this.el.wipe.classList.remove('go'); }

  // ---------- inn & shop ----------
  async inn(price) {
    const G = this.G, s = G.state;
    await this.say('inn', price ? L(`A warm bed and a hot meal: ${price} coins. Stay the night?`, `热饭一顿，暖床一张：${price}文。住一晚吗？`) : L('Rest in the guest quarters? It\'s free for friends of the sect.', '在客舍歇息吗？本派朋友分文不取。'));
    const c = await this.choice([L('Rest', '歇息'), L('No thanks', '不用了')]);
    if (c !== 0) return;
    if (s.gold < price) { await this.say('inn', L('Hm. Come back when your purse is heavier.', '嗯，等钱袋鼓了再来吧。')); return; }
    s.gold -= price;
    await this.fade(1, 0.6); G.restAll(); sfx('heal'); await G.sleep(0.6); await this.fade(0, 0.6);
    this.toast(L('HP and 内力 fully restored.', '气血与内力已完全恢复。'));
    const c2 = await this.choice([L('Save progress', '保存进度'), L('Don\'t save', '不保存')]);
    if (c2 === 0) { G.save(); this.toast(L('Progress saved.', '进度已保存。')); }
  }
  shop(list, kind) {
    const G = this.G, s = G.state;
    const box = this.el.shop; box.classList.remove('hidden');
    return new Promise((res) => {
      let mode = 'buy';
      const desc = h('div', 'desc'), gold = h('div', 'gold'), tabs = h('div', 'tabs'), lst = h('div', 'list');
      box.innerHTML = ''; box.append(tabs, gold, lst, desc);
      let list0;
      const fill = () => {
        tabs.innerHTML = `<span class="${mode === 'buy' ? 'on' : ''}">${T('Buy', '买')}</span><span class="${mode === 'sell' ? 'on' : ''}">${T('Sell', '卖')}</span><span class="hint">◀ ▶</span>`;
        [...tabs.children].forEach((sp, i) => { if (i < 2) sp.onclick = () => { mode = i ? 'sell' : 'buy'; fill(); }; });
        gold.textContent = `${T('Coins', '铜钱')}: ${s.gold}`;
        const ids = mode === 'buy' ? list : [...Object.keys(s.inv).filter((k) => ITEMS[k] && ITEMS[k].kind !== 'key' && ITEMS[k].price), ...Object.keys(s.gear).filter((k) => EQUIP[k].price)];
        const items = ids.map((id) => {
          const d = ITEMS[id] || EQUIP[id];
          const price = mode === 'buy' ? d.price : Math.floor(d.price / 2);
          const owned = count(s, id);
          const known = d.kind === 'manual' && d.who.every((w) => knows(s, w, d.teach));
          return { id, d, price, html: `<span>${esc(tr(d.name))}</span><span class="r">${owned ? '×' + owned + ' ' : ''}${price}${T('c', '文')}</span>`, disabled: mode === 'buy' ? s.gold < price || known : false };
        });
        list0 = new List(lst, items.length ? items : [{ html: T('(nothing)', '（无）'), disabled: true }], { sel: list0 ? list0.sel : 0, lr: (d) => { mode = mode === 'buy' ? 'sell' : 'buy'; list0.sel = 0; fill(); }, onFocus: (it) => { desc.innerHTML = it && it.d ? this.itemDesc(it.id) : ''; }, onSelect: (it) => {
          if (!it.id) return;
          if (mode === 'buy') { s.gold -= it.price; G.give(it.id, 1, true); sfx('coin'); }
          else { s.gold += it.price; G.take(it.id, 1); sfx('coin'); }
          fill();
        }, onCancel: () => { this.pop(layer); box.classList.add('hidden'); res(); } });
      };
      const layer = this.push({ handle: (k) => list0.handle(k) });
      fill();
    });
  }
  itemDesc(id) {
    const s = this.G.state, d = ITEMS[id] || EQUIP[id]; if (!d) return '';
    let out = d.desc ? esc(tr(d.desc)) : '';
    if (EQUIP[id]) {
      const st = ['atk', 'def', 'nei', 'spd', 'eva', 'hp', 'mp'].filter((k) => d[k]).map((k) => `${statName(k)} +${d[k]}`).join('  ');
      out += st;
      if (d.immune) out += '  ' + d.immune.map((x) => T('Immune: ', '免疫：') + tr(STATUS_NAMES[x])).join(' ');
      const who = s.party.filter((m) => canEquip(m, id));
      out += '<div class="who">' + who.map((m) => {
        const cur = EQUIP[s.members[m].equip[d.slot]];
        const key = d.slot === 'weapon' ? (d.nei && !d.atk ? 'nei' : 'atk') : d.slot === 'armor' ? 'def' : null;
        let diff = '';
        if (key) { const v = (d[key] || 0) - ((cur && cur[key]) || 0); diff = ` <span class="${v > 0 ? 'up' : v < 0 ? 'down' : ''}">${v >= 0 ? '+' : ''}${v}</span>`; }
        return `${esc(tr(CHARS[m].name))}${diff}`;
      }).join(' · ') + '</div>';
    }
    return out;
  }

  // ---------- pause menu ----------
  openMenu() {
    const G = this.G, s = G.state, m = this.el.menu;
    m.classList.remove('hidden');
    sfx('ok');
    const side = h('div', 'side'), main = h('div', 'main'), foot = h('div', 'foot');
    m.innerHTML = ''; m.append(side, main, foot);
    const close = () => { this.pop(layer); m.classList.add('hidden'); this.hud(true); };
    const entries = [
      [L('Status', '状态'), () => this.mStatus(main)], [L('Arts', '武功'), () => this.mArts(main)], [L('Items', '物品'), () => this.mItems(main)],
      [L('Equip', '装备'), () => this.mEquip(main)], [L('Inner Arts', '内功'), () => this.mTree(main)], [L('Party', '队伍'), () => this.mParty(main)],
      [L('Journal', '任务'), () => this.mJournal(main)], [L('Save', '存档'), () => this.mSave(main)], [L('Settings', '设置'), () => this.mSettings(main)],
    ];
    const upd = () => { foot.innerHTML = `${T('Coins', '铜钱')} <b>${s.gold}</b> · ${T('Chapter', '章')} <b>${s.chapter}</b> · ${T('Time', '时间')} <b>${fmtTime(s.playTime)}</b>`; };
    upd();
    let list;
    const layer = this.push({ handle: (k) => list.handle(k) });
    list = new List(side, entries.map(([n]) => ({ html: esc(tr(n)) })), {
      onFocus: (it, i) => this.preview(main, i),
      onSelect: async (it, i) => { await entries[i][1](); upd(); this.preview(main, list.sel); },
      onCancel: close,
    });
    this.menuClose = close;
  }
  preview(main, i) {
    const s = this.G.state;
    if (i === 0 || i === 3 || i === 4 || i === 5) main.innerHTML = s.party.map((id) => this.charCard(id)).join('');
    else if (i === 6) this.journalHtml(main);
    else main.innerHTML = `<div class="hintbig">${T('Press Z / Enter / Ⓐ to open', '按 Z / 回车 / Ⓐ 打开')}</div>`;
  }
  charCard(id, full) {
    const s = this.G.state, m = s.members[id], d = derive(s, id), c = CHARS[id];
    const bar = (v, mx, cls) => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, v / mx * 100))}%"></i><span>${v}/${mx}</span></div>`;
    const guest = id === 'han' ? ` <em>${T('Guest', '客')}</em>` : '';
    let html = `<div class="card"><img src="${portrait(c.look, 'c_' + id)}"><div class="info"><div class="nm">${esc(tr(c.name))}${guest} <small>${esc(tr(c.title))}</small></div>
      <div class="lv">${T('Lv', '级')} ${m.lv} <small>${T('next', '升级')} ${XP_NEXT(m.lv) - m.xp}</small> ${c.elem ? `<span class="el ${c.elem}">${esc(tr(ELEM_NAMES[c.elem]))}</span>` : ''} ${m.pts ? `<span class="pts">${T('内功 pts', '内功点')} ${m.pts}</span>` : ''}</div>
      ${bar(m.hp, d.maxHp, 'hp')}${bar(m.mp, d.maxMp, 'mp')}</div></div>`;
    if (full) {
      html += `<div class="stats">${['atk', 'def', 'nei', 'spd', 'eva'].map((k) => `<div>${statName(k)}<b>${d[k]}</b></div>`).join('')}<div>${T('Crit', '暴击')}<b>${Math.round(d.crit * 100)}%</b></div></div>
      <div class="eq">${['weapon', 'armor', 'acc'].map((sl) => `<div><small>${slotName(sl)}</small> ${m.equip[sl] ? esc(tr(EQUIP[m.equip[sl]].name)) : '—'}</div>`).join('')}</div>
      <div class="bio">${esc(tr(c.bio))}</div>`;
    }
    return html;
  }
  pickMember(main, render, extra = {}) {
    const s = this.G.state;
    return new Promise((res) => {
      let sel = extra.sel || 0;
      const draw = () => { main.innerHTML = `<div class="tabs mem">${s.party.map((id, i) => `<span class="${i === sel ? 'on' : ''}">${esc(tr(CHARS[id].name))}</span>`).join('')}<span class="hint">◀ ▶</span></div><div class="body"></div>`; [...main.querySelectorAll('.tabs span')].forEach((sp, i) => { if (i < s.party.length) sp.onclick = () => { sel = i; draw(); }; }); inner = render(main.querySelector('.body'), s.party[sel], () => draw()); };
      let inner;
      const layer = this.push({ handle: (k) => {
        if (k === 'left' || k === 'right') { sel = (sel + (k === 'left' ? -1 : 1) + s.party.length) % s.party.length; sfx('cursor'); draw(); return; }
        if (k === 'cancel' && (!inner || !inner.handle || inner.cancelBubbles)) { this.pop(layer); sfx('cancel'); res(); return; }
        if (inner && inner.handle) inner.handle(k); else if (k === 'cancel') { this.pop(layer); res(); }
      } });
      draw();
    });
  }
  mStatus(main) { return this.pickMember(main, (body, id) => { body.innerHTML = this.charCard(id, true); return null; }); }
  mArts(main) {
    const s = this.G.state;
    return this.pickMember(main, (body, id) => {
      const m = s.members[id];
      const ids = Object.keys(m.skills).filter((k) => SKILLS[k]);
      const desc = h('div', 'desc'); const lst = h('div', 'list');
      body.append(lst, desc);
      const items = ids.map((k) => { const sk = SKILLS[k], lv = skillLevel(m.skills[k]); return { k, html: `<span>${esc(tr(sk.name))} <small class="lvl">${lvName(lv)}</small></span><span class="r"><small>${esc(tr(STYLE_NAMES[sk.style]))}</small> ${sk.mp}</span>` }; });
      const l = new List(lst, items, { onFocus: (it) => { if (!it) return; const sk = SKILLS[it.k]; const u = m.skills[it.k]; desc.innerHTML = `${esc(tr(sk.desc))}<br><small>${T('内力 cost', '耗内力')} ${sk.mp}${sk.partnerMp ? ' + ' + sk.partnerMp : ''} · ${T('Uses', '使用')} ${u}${skillLevel(u) < 5 ? ' · ' + T('next level at', '下一重') + ' ' + [0, 6, 16, 32, 56][skillLevel(u)] : ''}${sk.elem ? ' · ' + esc(tr(ELEM_NAMES[sk.elem])) : ''}</small>`; }, onCancel: () => {} });
      return { handle: (k) => l.handle(k), cancelBubbles: true };
    });
  }
  mItems(main) {
    const G = this.G, s = G.state;
    return new Promise((res) => {
      const lst = h('div', 'list'), desc = h('div', 'desc');
      main.innerHTML = `<div class="tabs"><span class="on">${T('Items', '物品')}</span></div>`; main.append(lst, desc);
      let l;
      const fill = () => {
        const ids = Object.keys(s.inv).filter((k) => ITEMS[k]);
        ids.sort((a, b) => (ITEMS[a].kind === 'key') - (ITEMS[b].kind === 'key'));
        const items = ids.map((k) => ({ k, html: `<span>${esc(tr(ITEMS[k].name))}</span><span class="r">${ITEMS[k].kind === 'key' ? T('key', '要物') : '×' + s.inv[k]}</span>`, disabled: !(ITEMS[k].kind === 'manual' || (ITEMS[k].kind === 'med' && ITEMS[k].target !== 'enemies')) }));
        l = new List(lst, items.length ? items : [{ html: T('(empty)', '（空）'), disabled: true }], { sel: l ? l.sel : 0, onFocus: (it) => { desc.innerHTML = it && it.k ? this.itemDesc(it.k) : ''; }, onSelect: async (it) => {
          const d = ITEMS[it.k];
          const who = await this.pickPartyMember(d.kind === 'manual' ? d.who.filter((w) => s.party.includes(w)) : s.party, d);
          if (who == null) return;
          if (d.kind === 'manual') { if (learnSkill(s, who, d.teach)) { G.take(it.k, 1); sfx('buff'); this.toast(L(`${tr(CHARS[who].name)} learned ${tr(SKILLS[d.teach].name)}!`, `${tr(CHARS[who].name)}习得「${tr(SKILLS[d.teach].name)}」！`)); } else this.toast(L('Already known.', '已经学会了。')); }
          else G.useItemField(it.k, who);
          fill();
        }, onCancel: () => { this.pop(layer); res(); } });
      };
      const layer = this.push({ handle: (k) => l.handle(k) });
      fill();
    });
  }
  pickPartyMember(ids, d) {
    const s = this.G.state;
    if (!ids.length) { this.toast(L('Nobody can use that.', '没有人能使用。')); return Promise.resolve(null); }
    const box = this.el.choices; box.classList.remove('hidden');
    return new Promise((res) => {
      const done = (v) => { this.pop(layer); box.classList.add('hidden'); res(v); };
      const items = ids.map((id) => { const m = s.members[id], dd = derive(s, id); return { id, html: `<span>${esc(tr(CHARS[id].name))}</span><span class="r">${m.hp}/${dd.maxHp} · ${m.mp}/${dd.maxMp}</span>` }; });
      const l = new List(box, items, { onSelect: (it) => done(it.id), onCancel: () => done(null) });
      const layer = this.push({ handle: (k) => l.handle(k) });
    });
  }
  mEquip(main) {
    const G = this.G, s = G.state;
    return this.pickMember(main, (body, id, redraw) => {
      const m = s.members[id];
      const slots = ['weapon', 'armor', 'acc'];
      const lst = h('div', 'list'), desc = h('div', 'desc'); body.append(lst, desc);
      let sub = null;
      const l = new List(lst, slots.map((sl) => ({ sl, html: `<span><small>${slotName(sl)}</small> ${m.equip[sl] ? esc(tr(EQUIP[m.equip[sl]].name)) : '—'}</span>` })), {
        onFocus: (it) => { desc.innerHTML = m.equip[it.sl] ? this.itemDesc(m.equip[it.sl]) : ''; },
        onSelect: (it) => {
          const opts = Object.keys(s.gear).filter((k) => EQUIP[k].slot === it.sl && canEquip(id, k));
          const items = [...opts.map((k) => ({ k, html: `<span>${esc(tr(EQUIP[k].name))}</span><span class="r">×${s.gear[k]}</span>` })), ...(it.sl === 'acc' && m.equip.acc ? [{ k: null, html: T('(remove)', '（卸下）') }] : [])];
          if (!items.length) { this.toast(L('No equipment for that slot.', '没有可换的装备。')); return; }
          const box = this.el.choices; box.classList.remove('hidden');
          sub = new List(box, items, { onFocus: (x) => { desc.innerHTML = x.k ? this.itemDesc(x.k) : ''; }, onSelect: (x) => { if (x.k) equip(s, id, x.k); else { G.give(m.equip.acc, 1, true); m.equip.acc = null; } box.classList.add('hidden'); sub = null; redraw(); }, onCancel: () => { box.classList.add('hidden'); sub = null; } });
        },
      });
      return { handle: (k) => (sub ? sub.handle(k) : l.handle(k)), get cancelBubbles() { return !sub; } };
    });
  }
  mTree(main) {
    const G = this.G, s = G.state;
    return this.pickMember(main, (body, id, redraw) => {
      const m = s.members[id];
      body.innerHTML = `<div class="treehead">${T('Points', '内功点')}: <b>${m.pts}</b> <small>${T('(1 per level; Origin Pills give more)', '（每升一级得1点，培元丹可额外获得）')}</small></div>`;
      const grid = h('div', 'tree'); const desc = h('div', 'desc'); body.append(grid, desc);
      const items = TREE.map((n) => { const have = m.tree[n.id], can = canLearnNode(s, id, n.id); return { n, cls: 'node b' + n.branch + ' t' + n.tier + (have ? ' have' : can ? ' can' : ''), html: `<b>${esc(tr(n.name))}</b><small>${have ? '✓' : n.cost + T('pt', '点')}</small>`, disabled: !can }; });
      const order = [0, 3, 6, 1, 4, 7, 2, 5, 8, 9];
      const l = new List(grid, order.map((i) => items[i]), { cols: 3, onFocus: (it) => { if (!it) return; desc.innerHTML = `<b>${esc(tr(BRANCHES[it.n.branch]))}·${esc(tr(it.n.name))}</b> — ${esc(tr(it.n.desc))}`; }, onSelect: (it) => { if (learnNode(s, id, it.n.id)) { sfx('buff'); redraw(); } } });
      return { handle: (k) => l.handle(k), cancelBubbles: true };
    });
  }
  mParty(main) {
    const s = this.G.state;
    return new Promise((res) => {
      let pick = null;
      const lst = h('div', 'list'); const note = h('div', 'desc', T('Choose two members to swap. The first four fight.', '选择两人交换位置。前四人出战。'));
      main.innerHTML = ''; main.append(lst, note);
      let l;
      const fill = () => {
        l = new List(lst, s.party.map((id, i) => ({ id, i, html: `<span>${i < 4 ? '⚔ ' : '· '}${esc(tr(CHARS[id].name))}${pick === i ? ' ◆' : ''}</span><span class="r">${T('Lv', '级')} ${s.members[id].lv}</span>` })), { sel: l ? l.sel : 0, onSelect: (it) => {
          if (pick == null) pick = it.i; else { const a = s.party[pick]; s.party[pick] = s.party[it.i]; s.party[it.i] = a; pick = null; this.G.refreshFollowers(); }
          fill();
        }, onCancel: () => { if (pick != null) { pick = null; fill(); return; } this.pop(layer); res(); } });
      };
      const layer = this.push({ handle: (k) => l.handle(k) });
      fill();
    });
  }
  journalHtml(main) {
    const s = this.G.state, o = objective(s);
    const qs = Object.keys(QUESTS).filter((q) => s.quests[q]);
    main.innerHTML = `<div class="journal"><h3>${T('Current goal', '当前目标')}</h3><p>${esc(tr(o.text))}</p><h3>${T('Quests', '任务')}</h3>${qs.map((q) => `<p class="${s.quests[q]}"><b>${s.quests[q] === 'done' ? '✓' : '○'} ${esc(tr(QUESTS[q].name))}</b><br><small>${esc(tr(QUESTS[q].desc))}</small></p>`).join('') || '<p>—</p>'}</div>`;
  }
  mJournal(main) { this.journalHtml(main); return new Promise((res) => { const layer = this.push({ handle: (k) => { if (k === 'cancel' || k === 'ok') { this.pop(layer); res(); } } }); }); }
  async mSave(main) {
    const G = this.G;
    if (!G.canSave()) { this.toast(L('You cannot save here.', '此处无法存档。')); return; }
    G.save(); this.toast(L('Progress saved.', '进度已保存。'));
  }
  mSettings(main) { return this.settingsList(main); }
  settingsList(container, onClose) {
    const G = this.G;
    return new Promise((res) => {
      const lst = h('div', 'list'); container.innerHTML = ''; container.append(lst);
      let l;
      const fill = () => {
        const S = G.settings;
        const items = [
          { k: 'lang', html: `<span>${T('Language', '语言')}</span><span class="r">${I18N.lang === 'zh' ? '中文' : 'English'}</span>` },
          { k: 'gfx', html: `<span>${T('Graphics', '画面')}</span><span class="r">${S.gfx === 'ps1' ? T('PS1 retro', 'PS1 复古') : T('Modern', '现代')}</span>` },
          { k: 'crt', html: `<span>${T('CRT filter', 'CRT 扫描线')}</span><span class="r">${S.crt ? T('On', '开') : T('Off', '关')}</span>`, disabled: S.gfx !== 'ps1' },
          { k: 'music', html: `<span>${T('Music', '音乐')}</span><span class="r">${S.music ? T('On', '开') : T('Off', '关')}</span>` },
          { k: 'sfx', html: `<span>${T('Sound effects', '音效')}</span><span class="r">${S.sfx ? T('On', '开') : T('Off', '关')}</span>` },
          { k: 'enc', html: `<span>${T('Encounters', '遇敌频率')}</span><span class="r">${[T('Normal', '正常'), T('Low', '较少')][S.enc || 0]}</span>` },
        ];
        if (G.mode === 'field' && G.canSave()) items.push({ k: 'title', html: `<span>${T('Return to title', '返回标题')}</span>` });
        l = new List(lst, items, { sel: l ? l.sel : 0, onSelect: (it) => { G.toggleSetting(it.k); if (it.k !== 'title') fill(); }, lr: (d) => { const it = l.items[l.sel]; if (it.k !== 'title') { G.toggleSetting(it.k); fill(); } }, onCancel: () => { this.pop(layer); res(); } });
      };
      const layer = this.push({ handle: (k) => l.handle(k) });
      fill();
    });
  }

  // ---------- title ----------
  title(hasSave) {
    const G = this.G, t = this.el.title;
    t.classList.remove('hidden');
    return new Promise((res) => {
      let l;
      const draw = () => {
        t.innerHTML = `<div class="tt"><div class="logo">九川剑录</div><div class="sub">${I18N.lang === 'zh' ? 'SWORD OF THE NINE RIVERS' : 'Sword of the Nine Rivers'}</div><div class="seal">剑</div></div><div class="tmenu"></div><div class="tfoot">${IN.touch ? T('Stick to walk · A confirm / talk · B back · you can also tap the ground, people and menus', '摇杆移动 · A 确认/对话 · B 返回 · 也可直接点地面、人物和菜单') : T('Arrows/WASD move · Z confirm · X cancel · Q/E or right-drag turn camera · wheel zoom · R reset view', '方向键/WASD 移动 · Z 确认 · X 取消 · Q/E 或右键拖动 转视角 · 滚轮缩放 · R 复位视角')}</div>`;
        const items = [
          { k: 'new', html: T('New Game', '新的旅程') },
          { k: 'cont', html: T('Continue', '继续游戏'), disabled: !hasSave() },
          { k: 'lang', html: `${T('Language', '语言')}: <b>${I18N.lang === 'zh' ? '中文' : 'English'}</b>` },
          { k: 'gfx', html: `${T('Graphics', '画面')}: <b>${G.settings.gfx === 'ps1' ? T('PS1 retro', 'PS1 复古') : T('Modern', '现代')}</b>` },
          { k: 'crt', html: `${T('CRT filter', 'CRT 扫描线')}: <b>${G.settings.crt ? T('On', '开') : T('Off', '关')}</b>`, disabled: G.settings.gfx !== 'ps1' },
          { k: 'music', html: `${T('Music', '音乐')}: <b>${G.settings.music ? T('On', '开') : T('Off', '关')}</b>` },
          { k: 'sfx', html: `${T('Sound effects', '音效')}: <b>${G.settings.sfx ? T('On', '开') : T('Off', '关')}</b>` },
        ];
        l = new List(t.querySelector('.tmenu'), items, { sel: l ? l.sel : hasSave() ? 1 : 0, onSelect: (it) => {
          if (it.k === 'new' || it.k === 'cont') { this.pop(layer); t.classList.add('hidden'); res(it.k); return; }
          G.toggleSetting(it.k); draw();
        }, lr: (d) => { const it = l.items[l.sel]; if (['lang', 'gfx', 'crt', 'music', 'sfx'].includes(it.k)) { G.toggleSetting(it.k); draw(); } } });
      };
      const layer = this.push({ handle: (k) => l.handle(k) });
      draw();
    });
  }
  async credits(list) {
    const c = this.el.credits; c.classList.remove('hidden');
    c.innerHTML = '<div class="roll">' + list.map(([a, b]) => `<div class="cr"><div class="a">${esc(tr(a))}</div><div class="b">${esc(tr(b))}</div></div>`).join('') + '</div>';
    const roll = c.querySelector('.roll');
    const dur = this.G.fast ? 0.1 : 24;
    roll.style.animationDuration = dur + 's';
    let skip = false;
    const layer = this.push({ handle: (k) => { if (k === 'ok' || k === 'cancel') skip = true; } });
    let t = 0; while (t < dur && !skip) { await this.G.sleep(0.25); t += 0.25; }
    this.pop(layer);
    c.classList.add('hidden');
  }

  // ---------- battle HUD ----------
  battleIntro(B, opts) {
    const bui = this.el.bui; bui.classList.remove('hidden'); this.el.loc.classList.remove('show');
    bui.innerHTML = `<div id="border"></div><div id="benemy"></div><div id="bparty"></div><div id="bcmd" class="panel hidden"></div><div id="bsub" class="panel hidden"><div class="list"></div><div class="desc"></div></div><div id="bmsg"></div><div id="btgt" class="hidden"></div>
      <div id="bauto" class="${this.auto ? 'on' : ''}">${T('AUTO', '自动')}</div>`;
    bui.querySelector('#bauto').onclick = () => { this.auto = !this.auto; bui.querySelector('#bauto').classList.toggle('on', this.auto); };
    const boss = B.units.find((u) => u.boss);
    this.message(boss ? L(`${tr(boss.name)} blocks your way!`, `${tr(boss.name)} 挡住了去路！`) : L('Enemies appear!', '遭遇敌人！'));
    return this.G.sleep(0.6);
  }
  hideBattle() { this.el.bui.classList.add('hidden'); this.el.banner.classList.remove('show'); }
  battleHud(B, battle) {
    const bp = $('#bparty'), be = $('#benemy'); if (!bp) return;
    const party = B.units.filter((u) => u.side === 'party');
    bp.innerHTML = party.map((u) => `<div class="pm ${u.hp <= 0 ? 'ko' : ''} ${this.active === u ? 'act' : ''}" data-id="${u.id}"><img src="${portrait(CHARS[u.id].look, 'c_' + u.id)}"><div class="pi"><div class="nm">${esc(tr(CHARS[u.id].name))}<span class="sts">${stChips(u)}</span></div>
      <div class="bar hp"><i style="width:${u.hp / u.maxHp * 100}%"></i><span>${u.hp}<small>/${u.maxHp}</small></span></div><div class="bar mp"><i style="width:${u.mp / u.maxMp * 100}%"></i><span>${u.mp}<small>/${u.maxMp}</small></span></div></div></div>`).join('');
    const foes = B.units.filter((u) => u.side === 'enemy' && u.hp > 0);
    be.innerHTML = foes.map((u) => `<div class="en ${u.boss ? 'boss' : ''}"><div class="nm">${esc(tr(u.name))}${u.elem ? ` <span class="el ${u.elem}">${esc(tr(ELEM_NAMES[u.elem]))}</span>` : ''}<span class="sts">${stChips(u)}</span></div><div class="bar ehp"><i style="width:${u.hp / u.maxHp * 100}%"></i></div></div>`).join('');
  }
  turnOrder(list, cur) {
    const el = $('#border'); if (!el) return;
    this.active = cur;
    el.innerHTML = `<span class="lbl">${T('Turn', '顺序')}</span>` + list.map((u, i) => `<img class="${u.side} ${i === 0 ? 'now' : ''}" src="${u.side === 'party' ? portrait(CHARS[u.id].look, 'c_' + u.id) : enemyPortrait(u.key)}">`).join('');
  }
  message(text) { const m = $('#bmsg'); if (!m) return; m.textContent = tr(text); m.classList.add('show'); const id = (this.msgId = (this.msgId || 0) + 1); this.G.later(1.8, () => { if (this.msgId === id) m.classList.remove('show'); }); }
  banner(name, sk, side) {
    const b = this.el.banner;
    const zh = name.zh, en = name.en;
    b.className = 'banner ' + (side === 'enemy' ? 'foe' : 'ally');
    b.innerHTML = `<div class="big">${esc(zh)}</div>${I18N.lang === 'zh' ? '' : `<div class="small">${esc(en)}</div>`}`;
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    this.G.later(this.G.fast ? 0 : 1.6, () => b.classList.remove('show'));
  }
  popNumber(p, n, kind) {
    const d = h('div', 'pop num ' + kind, (kind === 'heal' || kind === 'mp' ? '+' : '') + n);
    d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; this.el.pops.appendChild(d);
    this.G.later(1.3, () => d.remove());
  }
  popText(p, text, kind) {
    const d = h('div', 'pop txt ' + kind, esc(text)); d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; this.el.pops.appendChild(d);
    this.G.later(1.3, () => d.remove());
  }
  async tutorial() {
    await this.say('su', L('(A voice from the rooftop) Your turn order is shown at the top. Choose Attack, or an art from 武功 — arts cost 内力.', '（屋顶上传来一个声音）上方显示出手顺序。选择攻击，或从「武功」里施展招式——招式消耗内力。'));
  }

  command(u, B, battle) {
    const G = this.G;
    this.active = u; this.battleHud(B, battle);
    const cmd = $('#bcmd'), sub = $('#bsub'), subl = sub.querySelector('.list'), desc = sub.querySelector('.desc');
    return new Promise((res) => {
      let stage = 'cmd', list; this.lastCmd = this.lastCmd || {}; let cmdSel = this.lastCmd[u.id] || 0;
      const finish = (act) => { this.pop(layer); cmd.classList.add('hidden'); sub.classList.add('hidden'); $('#btgt').classList.add('hidden'); battle.setCursor(null); this.lastCmd[u.id] = cmdSel; res(act); };
      const sealed = !!u.status.seal;
      const showCmd = () => {
        stage = 'cmd'; sub.classList.add('hidden'); cmd.classList.remove('hidden'); $('#btgt').classList.add('hidden'); battle.setCursor(null);
        const items = [
          { k: 'attack', html: `<b>攻击</b><small>${T('Attack', '攻击')}</small>` },
          { k: 'arts', html: `<b>武功</b><small>${T('Arts', '武功')}</small>`, disabled: sealed || !u.skills.length },
          { k: 'items', html: `<b>物品</b><small>${T('Items', '物品')}</small>` },
          { k: 'defend', html: `<b>防御</b><small>${T('Defend', '防御')}</small>` },
          { k: 'flee', html: `<b>逃跑</b><small>${T('Flee', '逃跑')}</small>`, disabled: B.opts.noFlee },
        ];
        cmd.innerHTML = `<div class="who">${esc(tr(u.name))}</div><div class="list"></div>`;
        list = new List(cmd.querySelector('.list'), items, { sel: cmdSel, onDisabled: (it) => { if (it.k === 'arts' && sealed) this.message(L('Acupoints sealed! No martial arts.', '穴道被封，无法施展武功！')); }, onSelect: (it, i) => {
          cmdSel = i;
          if (it.k === 'attack') pickTarget(B.units.filter((x) => x.side === 'enemy' && x.hp > 0), (t) => finish({ type: 'attack', target: t }), showCmd);
          if (it.k === 'defend') finish({ type: 'defend' });
          if (it.k === 'flee') finish({ type: 'flee' });
          if (it.k === 'arts') showArts();
          if (it.k === 'items') showItems();
        } });
      };
      const showArts = () => {
        stage = 'sub'; sub.classList.remove('hidden');
        const items = u.skills.map((s) => {
          const sk = SKILLS[s.id]; const ok = canUseSkill(B, u, s.id);
          let why = '';
          if (sk.combo) { const pid = sk.combo.find((c) => c !== u.id); const p = B.units.find((x) => x.id === pid && x.side === 'party'); if (!p) return null; why = ` <small class="cb">+${esc(tr(CHARS[pid].name))}</small>`; }
          return { s, sk, html: `<span>${esc(tr(sk.name))}${why} <small class="lvl">${lvName(s.lv)}</small></span><span class="r">${sk.mp}</span>`, disabled: !ok };
        }).filter(Boolean);
        this.lastArt = this.lastArt || {};
        list = new List(subl, items, { sel: this.lastArt[u.id] || 0, onFocus: (it) => { if (it) desc.innerHTML = `<small>${esc(tr(STYLE_NAMES[it.sk.style]))}${it.sk.elem ? ' · ' + esc(tr(ELEM_NAMES[it.sk.elem])) : ''} · ${T('内力', '内力')} ${it.sk.mp}${it.sk.partnerMp ? '+' + it.sk.partnerMp : ''}</small> ${esc(tr(it.sk.desc))}`; },
          onSelect: (it, i) => { this.lastArt[u.id] = i; target(it.sk, (t) => finish({ type: 'skill', skill: it.s.id, target: t }), showArts); }, onCancel: showCmd });
      };
      const showItems = () => {
        stage = 'sub'; sub.classList.remove('hidden');
        const ids = Object.keys(B.inv).filter((k) => ITEMS[k] && ITEMS[k].kind === 'med' && !ITEMS[k].field && B.inv[k] > 0);
        const items = ids.map((k) => ({ k, d: ITEMS[k], html: `<span>${esc(tr(ITEMS[k].name))}</span><span class="r">×${B.inv[k]}</span>` }));
        list = new List(subl, items.length ? items : [{ html: T('(no usable items)', '（没有可用物品）'), disabled: true }], { onFocus: (it) => { desc.innerHTML = it && it.d ? esc(tr(it.d.desc)) : ''; }, onSelect: (it) => target(it.d, (t) => finish({ type: 'item', item: it.k, target: t }), showItems), onCancel: showCmd });
      };
      const target = (def, done, back) => {
        const tg = def.target;
        if (tg === 'enemy') return pickTarget(B.units.filter((x) => x.side === 'enemy' && x.hp > 0), done, back);
        if (tg === 'ally') return pickTarget(B.units.filter((x) => x.side === 'party' && x.hp > 0), done, back, true);
        if (tg === 'fallen') { const f = B.units.filter((x) => x.side === 'party' && x.hp <= 0); if (!f.length) { this.message(L('No one has fallen.', '没有人倒下。')); return; } return pickTarget(f, done, back, true); }
        done(null);
      };
      const pickTarget = (cands, done, back, ally) => {
        stage = 'tgt';
        const tg = $('#btgt'); tg.classList.remove('hidden');
        let i = 0;
        if (ally) { i = cands.reduce((bi, c, k) => (c.hp / c.maxHp < cands[bi].hp / cands[bi].maxHp ? k : bi), 0); }
        const draw = () => { battle.setCursor(cands[i]); tg.innerHTML = cands.map((c, k) => `<span class="${k === i ? 'on' : ''}">${esc(tr(c.name))} <small>${c.hp}/${c.maxHp}</small></span>`).join(''); [...tg.children].forEach((sp, k) => (sp.onclick = (e) => { e.stopPropagation(); if (k === i) { sfx('ok'); done(cands[i]); } else { i = k; draw(); } })); };
        draw();
        list = { handle: (k) => {
          if (k === 'left' || k === 'up') { i = (i - 1 + cands.length) % cands.length; sfx('cursor'); draw(); }
          if (k === 'right' || k === 'down') { i = (i + 1) % cands.length; sfx('cursor'); draw(); }
          if (k === 'ok') { sfx('ok'); done(cands[i]); }
          if (k === 'cancel') { sfx('cancel'); tg.classList.add('hidden'); battle.setCursor(null); back(); }
        } };
      };
      const layer = this.push({ handle: (k) => { if (this.auto && k === 'ok') return; list && list.handle(k); } });
      showCmd();
      // Auto toggled mid-choice: take the AI's action.
      const poll = () => { if (this.stack.includes(layer)) { if (this.auto || G.autoBattle) finish(autoAction(B, u)); else G.later(0.2, poll); } };
      G.later(0.2, poll);
    });
  }

  results(out) {
    const G = this.G, bui = this.el.bui; bui.classList.remove('hidden');
    const box = h('div', 'results');
    box.innerHTML = `<div class="vic">${I18N.lang === 'zh' ? '胜' : 'Victory'}</div>
      <div class="row">${T('Experience', '经验')} <b>+${out.xp}</b> · ${T('Coins', '铜钱')} <b>+${out.gold}</b></div>
      ${out.drops.length ? `<div class="row">${T('Found', '获得')}: ${out.drops.map((d) => esc(tr((ITEMS[d] || EQUIP[d]).name))).join('、')}</div>` : ''}
      ${out.ups.map((u) => `<div class="row up">${esc(tr(CHARS[u.id].name))} ${T('reached level', '升至')} <b>${u.to}</b>${T('', '级')}！</div>`).join('')}
      ${out.skillUps.map((u) => `<div class="row sk">${esc(tr(CHARS[u.id].name))} · ${esc(tr(SKILLS[u.skill].name))} → ${lvName(u.lv)}</div>`).join('')}
      ${out.learned.map((u) => `<div class="row sk">${esc(tr(CHARS[u.id].name))} ${T('learned', '领悟了')} ${esc(tr(SKILLS[u.skill].name))}!</div>`).join('')}
      <div class="next">▼</div>`;
    bui.innerHTML = ''; bui.appendChild(box);
    if (out.ups.length) sfx('buff');
    if (G.autoDialog) { bui.classList.add('hidden'); return Promise.resolve(); }
    return new Promise((res) => {
      let ready = false; G.later(0.6, () => { ready = true; });
      const layer = this.push({ handle: (k) => { if ((k === 'ok' || k === 'cancel') && ready) { this.pop(layer); bui.classList.add('hidden'); res(); } } });
      box.onclick = () => layer.handle('ok');
    });
  }
  defeat() {
    const bui = this.el.bui; bui.classList.remove('hidden');
    const box = h('div', 'results defeat');
    box.innerHTML = `<div class="vic">${I18N.lang === 'zh' ? '败' : 'Defeat'}</div><div class="row">${T('Victory and defeat are common in the jianghu. Try again?', '胜败乃兵家常事。再来一次？')}</div><div class="list"></div>`;
    bui.innerHTML = ''; bui.appendChild(box);
    if (this.G.autoDialog) { bui.classList.add('hidden'); return Promise.resolve(0); }
    return new Promise((res) => {
      const l = new List(box.querySelector('.list'), [{ html: T('Retry the battle', '重新挑战') }, { html: T('Load last save', '读取存档') }, { html: T('Return to title', '返回标题') }], { onSelect: (it, i) => { this.pop(layer); bui.classList.add('hidden'); res(i); } });
      const layer = this.push({ handle: (k) => l.handle(k) });
    });
  }
}

function stChips(u) { return Object.keys(u.status || {}).filter((k) => STATUS_NAMES[k]).map((k) => `<i class="st ${k}">${esc(tr(STATUS_NAMES[k])).slice(0, I18N.lang === 'zh' ? 2 : 6)}</i>`).join(''); }
function statName(k) { return tr({ atk: L('ATK', '攻击'), def: L('DEF', '防御'), nei: L('INNER', '内劲'), spd: L('SPD', '速度'), eva: L('EVA', '闪避'), hp: L('HP', '气血'), mp: L('内力', '内力') }[k]); }
function slotName(sl) { return tr({ weapon: L('Weapon', '兵器'), armor: L('Armour', '护甲'), acc: L('Charm', '饰物') }[sl]); }
function lvName(lv) { return I18N.lang === 'zh' ? ['', '一重', '二重', '三重', '四重', '五重'][lv] : 'Lv' + lv; }
function fmtTime(s) { s = Math.floor(s); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`; }
