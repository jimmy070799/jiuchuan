// Pure turn-based combat engine. No DOM, no rendering: battle.js plays its events back,
// and the balance simulation runs it thousands of times in Node.
import { SKILLS, ESKILLS, ITEMS, ENEMIES } from './data.js';

export function mkRng(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function enemyUnit(key, idx = 0) {
  const e = ENEMIES[key];
  return {
    id: key + '#' + idx, key, side: 'enemy', name: e.name, boss: !!e.boss,
    hp: e.hp, maxHp: e.hp, mp: 999, maxMp: 999, atk: e.atk, def: e.def, nei: e.nei, spd: e.spd, eva: e.eva || 0, crit: 0.05,
    elem: e.elem || null, eskills: e.skills || [], pattern: e.pattern ? e.pattern.slice() : null, pidx: 0, phase: 0, immune: [], skills: [],
  };
}

export function createBattle(party, enemyKeys, opts = {}) {
  const rng = opts.rng || Math.random;
  const enemies = enemyKeys.map((k, i) => enemyUnit(k, i));
  const B = { units: [...party, ...enemies], rng, over: null, turn: 0, inv: opts.inv || {}, opts, summons: 0, xp: 0, gold: 0 };
  for (const u of B.units) {
    u.status = {}; u.ct = rng() * 40;
    if (u.firstEvade) u.status.evade = { t: 2, v: 25 };
  }
  return B;
}

export const alive = (B, side) => B.units.filter((u) => u.side === side && u.hp > 0);
export const foesOf = (B, u) => alive(B, u.side === 'party' ? 'enemy' : 'party');
export const friendsOf = (B, u) => alive(B, u.side);

export function nextActor(B) {
  let best = null, bt = Infinity;
  for (const u of B.units) {
    if (u.hp <= 0) continue;
    const t = Math.max(0, 100 - u.ct) / u.spd;
    if (t < bt) { bt = t; best = u; }
  }
  for (const u of B.units) if (u.hp > 0) u.ct += u.spd * bt;
  return best;
}

// Predicted order of the next n turns (for the turn bar), without changing B.
export function predictOrder(B, n = 6) {
  const sim = B.units.filter((u) => u.hp > 0).map((u) => ({ u, ct: u.ct }));
  const out = [];
  for (let i = 0; i < n && sim.length; i++) {
    let best = null, bt = Infinity;
    for (const s of sim) { const t = Math.max(0, 100 - s.ct) / s.u.spd; if (t < bt) { bt = t; best = s; } }
    for (const s of sim) s.ct += s.u.spd * bt;
    out.push(best.u); best.ct -= 100;
  }
  return out;
}

export function startTurn(B, u) {
  const ev = [];
  if (u.status.guard) delete u.status.guard;
  for (const st of ['poison', 'bleed']) {
    const s = u.status[st];
    if (!s) continue;
    const pct = st === 'poison' ? (u.boss ? 0.022 : 0.07) : (u.boss ? 0.018 : 0.055);
    const d = Math.max(1, Math.round(u.maxHp * pct));
    u.hp = Math.max(0, u.hp - d);
    ev.push({ k: 'tick', target: u, dmg: d, st });
    if (--s.t <= 0) { delete u.status[st]; ev.push({ k: 'status', target: u, st, on: false }); }
    if (u.hp <= 0) { ev.push({ k: 'ko', target: u }); checkOver(B); return { ev, skip: true }; }
  }
  for (const st of ['seal', 'evade', 'atkUp', 'defUp', 'taunt']) {
    const s = u.status[st];
    if (s && --s.t < 0) { delete u.status[st]; ev.push({ k: 'status', target: u, st, on: false }); }
  }
  if (u.regen && u.mp < u.maxMp) u.mp = Math.min(u.maxMp, u.mp + u.regen);
  // Bosses change pattern when their health crosses a threshold.
  const e = ENEMIES[u.key];
  if (e && e.phases) {
    while (u.phase < e.phases.length && u.hp / u.maxHp < e.phases[u.phase].below) {
      const ph = e.phases[u.phase++];
      u.pattern = ph.pattern.slice(); u.pidx = 0;
      ev.push({ k: 'phase', target: u, say: ph.say });
      if (ph.summon) for (const key of ph.summon) {
        const n = enemyUnit(key, 10 + B.summons++); n.status = {}; n.ct = 50;
        B.units.push(n); ev.push({ k: 'summon', target: n });
      }
    }
  }
  return { ev, skip: false };
}

function elemMult(a, t) {
  if (!a) return 1;
  if (a === 'both') return t.elem ? 1.5 : 1.2;
  if (!t.elem) return 1;
  return a === t.elem ? 0.7 : 1.5;
}

function hitRoll(B, a, t, skill) {
  if (a.side === t.side) return true;
  const ev = t.eva + (t.status.evade ? t.status.evade.v : 0);
  const ch = Math.min(0.99, Math.max(0.35, 0.97 - ev / 100 + (skill ? 0.06 : 0)));
  return B.rng() < ch;
}

export function damage(B, a, t, power, stat = 'atk', elem = null, pierce = 0, lvMul = 1, opts = {}) {
  let A = a[stat];
  if (a.status.atkUp) A *= 1 + a.status.atkUp.v / 100;
  let D = t.def * (t.status.defUp ? 1 + t.status.defUp.v / 100 : 1) * (1 - pierce);
  let d = A * (power / 100) * lvMul * (100 / (100 + D));
  const em = elemMult(elem, t);
  d *= em;
  const crit = !opts.noCrit && B.rng() < a.crit;
  if (crit) d *= 1.6;
  if (t.status.guard) d *= 0.5;
  d *= 0.92 + B.rng() * 0.16;
  return { dmg: Math.max(1, Math.round(d)), crit, weak: em > 1, resist: em < 1 };
}

function applyStatus(B, t, s, ev, a) {
  if (!s || t.hp <= 0) return;
  if (t.immune && t.immune.includes(s.st)) { ev.push({ k: 'immune', target: t, st: s.st }); return; }
  let ch = s.ch;
  if (t.boss) ch *= s.st === 'seal' ? 0.3 : 0.6;
  if (B.rng() < ch) { t.status[s.st] = { t: s.t }; ev.push({ k: 'status', target: t, st: s.st, on: true }); }
}

function hurt(B, t, d, ev, extra = {}) {
  t.hp = Math.max(0, t.hp - d);
  ev.push({ k: 'hit', target: t, dmg: d, ...extra });
  if (t.hp <= 0) { ev.push({ k: 'ko', target: t }); for (const s in t.status) delete t.status[s]; }
}

function healAmt(a, base, lvMul) { return Math.round((base / 100) * (a.nei * 1.2 + 20) * lvMul); }

export function skillDef(id) { return SKILLS[id] || ESKILLS[id]; }
export const lvMulOf = (lv) => 1 + 0.12 * ((lv || 1) - 1);

function resolveTargets(B, u, sk, target) {
  const tg = sk.target;
  const foes = foesOf(B, u), friends = friendsOf(B, u);
  if (tg === 'enemies') return foes;
  if (tg === 'allies' || tg === 'allEnemiesSide') return friends;
  if (tg === 'self') return [u];
  if (tg === 'randEnemies') { const out = []; for (let i = 0; i < (sk.hits || 1); i++) if (foes.length) out.push(foes[Math.floor(B.rng() * foes.length)]); return out; }
  if (tg === 'ally' || tg === 'allyEnemy') {
    if (target && target.hp > 0 && target.side === u.side) return [target];
    return [friends.slice().sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]];
  }
  if (target && target.hp > 0 && target.side !== u.side) return [target];
  return foes.length ? [foes[Math.floor(B.rng() * foes.length)]] : [];
}

export function canUseSkill(B, u, id) {
  const sk = SKILLS[id];
  if (!sk || u.status.seal) return false;
  if (u.mp < sk.mp) return false;
  if (sk.combo) {
    const pid = sk.combo.find((c) => c !== u.id);
    const p = B.units.find((x) => x.id === pid && x.side === 'party');
    if (!p || p.hp <= 0 || p.status.seal || p.mp < sk.partnerMp) return false;
  }
  return true;
}

export function performAction(B, u, act) {
  const ev = [];
  B.turn++;
  if (act.type === 'defend') {
    u.status.guard = { t: 1 };
    const g = Math.round(u.maxMp * 0.06);
    if (u.side === 'party') u.mp = Math.min(u.maxMp, u.mp + g);
    ev.push({ k: 'defend', actor: u });
  } else if (act.type === 'flee') {
    const fs = alive(B, 'enemy').reduce((m, e) => Math.max(m, e.spd), 1);
    const ok = !B.opts.noFlee && B.rng() < Math.min(0.9, 0.5 + (u.spd - fs) * 0.04 + (B.fleeTries || 0) * 0.15);
    B.fleeTries = (B.fleeTries || 0) + 1;
    ev.push({ k: 'flee', actor: u, ok });
    if (ok) B.over = 'fled';
  } else if (act.type === 'item') {
    const it = ITEMS[act.item];
    if (!it || !(B.inv[act.item] > 0)) { ev.push({ k: 'fail', actor: u }); }
    else {
      B.inv[act.item]--; if (B.inv[act.item] <= 0) delete B.inv[act.item];
      ev.push({ k: 'use', actor: u, item: act.item, name: it.name });
      if (it.target === 'enemies') {
        for (const t of foesOf(B, u)) hurt(B, t, Math.round(it.dmg * (0.95 + B.rng() * 0.1)), ev);
      } else {
        const t = act.target || u;
        if (it.revive && t.hp <= 0) { t.hp = Math.round(t.maxHp * it.revive); ev.push({ k: 'revive', target: t, amt: t.hp }); }
        else if (t.hp > 0) {
          if (it.heal) { const a = Math.min(it.heal, t.maxHp - t.hp); t.hp += a; ev.push({ k: 'heal', target: t, amt: a }); }
          if (it.mp) { const a = Math.min(it.mp, t.maxMp - t.mp); t.mp += a; ev.push({ k: 'mpheal', target: t, amt: a }); }
          if (it.cure) for (const c of it.cure) if (t.status[c]) { delete t.status[c]; ev.push({ k: 'status', target: t, st: c, on: false }); }
        }
      }
    }
  } else if (act.type === 'attack') {
    const t = resolveTargets(B, u, { target: 'enemy' }, act.target)[0];
    ev.push({ k: 'attack', actor: u, target: t });
    if (t) {
      if (!hitRoll(B, u, t, false)) ev.push({ k: 'miss', target: t });
      else { const r = damage(B, u, t, 100, 'atk', null); hurt(B, t, r.dmg, ev, r); }
    }
  } else if (act.type === 'skill') {
    const sk = skillDef(act.skill);
    const isParty = u.side === 'party';
    const entry = isParty ? u.skills.find((s) => s.id === act.skill) : null;
    if (isParty && (!entry || !canUseSkill(B, u, act.skill))) {
      // Fall back to a plain attack so a stale choice never wastes the turn.
      return performAction(B, u, { type: 'attack', target: act.target });
    }
    let partner = null;
    if (isParty) {
      u.mp -= sk.mp;
      entry.uses++;
      if (sk.combo) {
        const pid = sk.combo.find((c) => c !== u.id);
        partner = B.units.find((x) => x.id === pid);
        partner.mp -= sk.partnerMp; partner.ct -= 70;
      }
    }
    const lvMul = lvMulOf(entry ? entry.lv : 1);
    const targets = resolveTargets(B, u, sk, act.target);
    ev.push({ k: 'skill', actor: u, skill: act.skill, name: sk.name, targets, partner, fx: sk.fx });
    const stat = sk.stat || 'atk';
    let s2 = stat;
    if (sk.combo) s2 = null;
    for (const t of targets) {
      if (sk.revive) continue;
      if (sk.power) {
        const hits = sk.target === 'randEnemies' ? 1 : (sk.hits || 1);
        for (let h = 0; h < hits; h++) {
          if (t.hp <= 0) break;
          if (!hitRoll(B, u, t, true)) { ev.push({ k: 'miss', target: t }); continue; }
          let r;
          if (sk.combo) {
            // Combos use the stronger of both fighters' best stats.
            const A = Math.max(u.atk, u.nei, partner.atk, partner.nei);
            const fake = { ...u, atk: A, status: u.status };
            r = damage(B, fake, t, sk.power, 'atk', sk.elem || null, sk.pierce || 0, lvMul);
          } else r = damage(B, u, t, sk.power, s2, sk.elem || null, sk.pierce || 0, lvMul);
          hurt(B, t, r.dmg, ev, r);
          if (sk.drain) { const a = Math.min(Math.round(r.dmg * sk.drain), u.maxHp - u.hp); u.hp += a; if (a > 0) ev.push({ k: 'heal', target: u, amt: a }); }
          applyStatus(B, t, sk.status, ev, u);
        }
      }
      if (sk.heal && t.hp > 0) { const a = Math.min(healAmt(u, sk.heal, lvMul), t.maxHp - t.hp); t.hp += a; ev.push({ k: 'heal', target: t, amt: a }); }
      if (sk.cure) for (const c of sk.cure) if (t.status[c]) { delete t.status[c]; ev.push({ k: 'status', target: t, st: c, on: false }); }
      if (sk.buff && t.hp > 0) { t.status[sk.buff.st] = { t: sk.buff.t, v: sk.buff.v }; ev.push({ k: 'status', target: t, st: sk.buff.st, on: true }); }
    }
    if (sk.taunt) { u.status.taunt = { t: sk.taunt }; ev.push({ k: 'status', target: u, st: 'taunt', on: true }); }
  }
  checkOver(B);
  return ev;
}

export function endAction(B, u) { u.ct -= 100; }

export function checkOver(B) {
  if (B.over) return B.over;
  if (!alive(B, 'enemy').length) B.over = 'win';
  else if (!alive(B, 'party').length) B.over = 'lose';
  return B.over;
}

function pickFoe(B, u) {
  const foes = foesOf(B, u);
  const taunt = foes.filter((f) => f.status.taunt);
  if (taunt.length && B.rng() < 0.7) return taunt[0];
  return foes[Math.floor(B.rng() * foes.length)];
}

export function enemyAction(B, u) {
  const sealed = !!u.status.seal;
  let id = null;
  if (u.pattern) {
    id = u.pattern[u.pidx++ % u.pattern.length];
    if (id === 'attack') id = null;
  } else {
    for (const [sid, p] of u.eskills) {
      const sk = ESKILLS[sid];
      if (sk.heal && !friendsOf(B, u).some((f) => f.hp / f.maxHp < 0.6)) continue;
      if (B.rng() < p) { id = sid; break; }
    }
  }
  if (id && sealed) id = null;
  if (id) {
    const sk = ESKILLS[id];
    if (sk.heal && !friendsOf(B, u).some((f) => f.hp / f.maxHp < 0.75)) return { type: 'attack', target: pickFoe(B, u) };
    return { type: 'skill', skill: id, target: sk.target === 'enemy' ? pickFoe(B, u) : null };
  }
  return { type: 'attack', target: pickFoe(B, u) };
}

// Simple, sensible party AI: used for auto-battle and the balance simulation.
export function autoAction(B, u) {
  const friends = friendsOf(B, u), foes = foesOf(B, u);
  const fallen = B.units.filter((x) => x.side === 'party' && x.hp <= 0);
  const has = (id) => u.skills.some((s) => s.id === id) && canUseSkill(B, u, id);
  const inv = B.inv;
  if (fallen.length && inv.incense > 0) return { type: 'item', item: 'incense', target: fallen[0] };
  const low = friends.filter((f) => f.hp / f.maxHp < 0.45).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
  if (low.length >= 2 && has('lotusLight')) return { type: 'skill', skill: 'lotusLight' };
  if (low.length && has('springBreath')) return { type: 'skill', skill: 'springBreath', target: low[0] };
  if (low.length && low[0] === u && u.hp / u.maxHp < 0.3) {
    if (inv.elixir > 0) return { type: 'item', item: 'elixir', target: u };
    if (inv.salve > 0) return { type: 'item', item: 'salve', target: u };
  }
  if (low.length && low[0].hp / low[0].maxHp < 0.25 && !friends.some((f) => f.skills.some((s) => s.id === 'springBreath') && f.mp >= 7 && !f.status.seal)) {
    if (inv.salve > 0) return { type: 'item', item: 'salve', target: low[0] };
  }
  const afflicted = friends.filter((f) => f.status.poison || f.status.seal || f.status.bleed);
  if (afflicted.length >= 2 && has('clearHeart')) return { type: 'skill', skill: 'clearHeart' };
  if (u.status.seal && inv.mend > 0 && B.opts.boss) return { type: 'item', item: 'mend', target: u };
  if (u.mp < 8 && B.opts.boss && inv.qiPill > 0 && u.skills.length) return { type: 'item', item: 'qiPill', target: u };
  // Pick the attack with the best expected damage.
  const boss = foes.find((f) => f.boss);
  const prim = boss || foes.slice().sort((a, b) => a.hp - b.hp)[0];
  let best = { type: 'attack', target: prim }, bestScore = u.atk * 1.0;
  const reserve = u.skills.some((s) => s.id === 'springBreath') ? 7 : 0;
  for (const s of u.skills) {
    const sk = SKILLS[s.id];
    if (!sk.power || !canUseSkill(B, u, s.id)) continue;
    if (u.mp - sk.mp < reserve) continue;
    const stat = sk.combo ? Math.max(u.atk, u.nei) * 1.1 : u[sk.stat || 'atk'];
    let tgt = prim;
    let mult = 1;
    if (sk.elem && sk.target === 'enemy') {
      for (const f of foes) { const m = elemMult(sk.elem, f); if (m > mult || (m === mult && f === prim)) { mult = m; tgt = f; } }
      if (boss) { tgt = boss; mult = elemMult(sk.elem, boss); }
    }
    const n = sk.target === 'enemies' ? foes.length : 1;
    let score = stat * (sk.power / 100) * (sk.hits || 1) * n * mult * lvMulOf(s.lv);
    if (sk.status && sk.status.st === 'poison' && !prim.status.poison) score += prim.maxHp * (prim.boss ? 0.04 : 0.1);
    if (sk.combo) score *= 0.75;
    score -= sk.mp * 0.6;
    if (score > bestScore) { bestScore = score; best = { type: 'skill', skill: s.id, target: tgt }; }
  }
  // Buff once at the start of a hard fight.
  if (B.opts.boss && B.turn < 8) {
    if (has('thunderShout') && !u.status.atkUp) return { type: 'skill', skill: 'thunderShout' };
    if (has('ironShirt') && !u.status.taunt && u.hp / u.maxHp > 0.6) return { type: 'skill', skill: 'ironShirt' };
  }
  return best;
}

// Run a whole battle without presentation (auto-resolve and simulation).
export function runAuto(B, maxTurns = 600, partyPolicy = autoAction) {
  let n = 0;
  while (!B.over && n++ < maxTurns) {
    const u = nextActor(B);
    const st = startTurn(B, u);
    if (B.over) break;
    if (!st.skip) {
      const act = u.side === 'party' ? partyPolicy(B, u) : enemyAction(B, u);
      performAction(B, u, act);
    }
    endAction(B, u);
  }
  if (!B.over) B.over = 'lose';
  return B.over;
}

export function rewards(B) {
  let xp = 0, gold = 0; const drops = [];
  for (const u of B.units) {
    if (u.side !== 'enemy') continue;
    const e = ENEMIES[u.key];
    xp += e.xp; gold += e.gold;
    for (const [it, p] of e.drops || []) if (B.rng() < p) drops.push(it);
  }
  return { xp, gold, drops };
}
