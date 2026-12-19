// Pure game-state rules: party, stats, levels, items, equipment, 内功 tree, saving.
import { CHARS, SKILLS, ITEMS, EQUIP, TREE, XP_NEXT, SKILL_LV } from './data.js';

const START_EQUIP = {
  lu: { weapon: 'woodSword', armor: 'cloth', acc: null },
  su: { weapon: 'bambooFan', armor: 'cloth', acc: null },
  mo: { weapon: 'caltrops', armor: 'leather', acc: null },
  niu: { weapon: 'dateStaff', armor: 'leather', acc: null },
  han: { weapon: 'autumnSword', armor: 'softMail', acc: 'jadePendant' },
};

export function newGame() {
  const s = {
    v: 1, chapter: 1, flags: {}, gold: 60, playTime: 0,
    party: [], members: {},
    inv: { salve: 3, antidote: 1 }, gear: {},
    quests: {}, chests: {}, map: 'qingxi', pos: { x: 0, z: 0 }, dir: 0,
    steps: 0, battles: 0, cleared: false,
  };
  addMember(s, 'lu', 1);
  return s;
}

export function addMember(s, id, lv) {
  if (!s.members[id]) {
    const c = CHARS[id];
    const m = { lv: 1, xp: 0, hp: 1, mp: 1, skills: {}, equip: { ...START_EQUIP[id] }, tree: {}, pts: 0 };
    for (const k of c.start) m.skills[k] = 0;
    s.members[id] = m;
    setLevel(s, id, Math.max(1, lv || 1));
    const d = derive(s, id); m.hp = d.maxHp; m.mp = d.maxMp;
  }
  if (!s.party.includes(id)) s.party.push(id);
}
export function removeMember(s, id) { s.party = s.party.filter((p) => p !== id); }

function setLevel(s, id, lv) {
  const m = s.members[id];
  while (m.lv < lv) { m.lv++; m.pts++; }
}

export function treeBonus(m) {
  const b = { hp: 0, mp: 0, atk: 0, def: 0, nei: 0, spd: 0, eva: 0, crit: 0, regen: 0, firstEvade: 0, pct: 0 };
  for (const n of TREE) if (m.tree[n.id]) for (const k in n.bonus) b[k] += n.bonus[k];
  return b;
}

export function derive(s, id) {
  const c = CHARS[id], m = s.members[id];
  const lv = m.lv - 1;
  const t = treeBonus(m);
  const st = {};
  for (const k of ['hp', 'mp', 'atk', 'def', 'nei', 'spd', 'eva']) st[k] = c.base[k] + c.grow[k] * lv + (t[k] || 0);
  const immune = [];
  for (const slot of ['weapon', 'armor', 'acc']) {
    const e = EQUIP[m.equip[slot]];
    if (!e) continue;
    for (const k of ['hp', 'mp', 'atk', 'def', 'nei', 'spd', 'eva']) if (e[k]) st[k] += e[k];
    if (e.immune) immune.push(...e.immune);
  }
  const mul = 1 + t.pct;
  const r = (v) => Math.round(v * mul);
  return {
    maxHp: r(st.hp), maxMp: r(st.mp), atk: r(st.atk), def: r(st.def), nei: r(st.nei), spd: r(st.spd), eva: Math.round(st.eva),
    crit: 0.06 + t.crit, regen: t.regen, firstEvade: t.firstEvade, immune, elem: c.elem,
  };
}

export function skillLevel(uses) {
  let lv = 1;
  for (let i = 1; i < SKILL_LV.length; i++) if (uses >= SKILL_LV[i]) lv = i + 1;
  return lv;
}

export function gainXp(s, amount) {
  const ups = [];
  for (const id of s.party) {
    const m = s.members[id];
    m.xp += amount;
    const from = m.lv;
    while (m.xp >= XP_NEXT(m.lv)) {
      m.xp -= XP_NEXT(m.lv);
      const before = derive(s, id);
      m.lv++; m.pts++;
      const after = derive(s, id);
      m.hp += after.maxHp - before.maxHp; m.mp += after.maxMp - before.maxMp;
    }
    if (m.lv > from) ups.push({ id, from, to: m.lv });
  }
  return ups;
}

// Party members who join late catch up to the leader, so they are never dead weight.
export function catchUpLevel(s) { return Math.max(1, s.members.lu.lv - 1); }

export function learnSkill(s, id, skill) {
  const m = s.members[id];
  if (!m || m.skills[skill] !== undefined) return false;
  m.skills[skill] = 0; return true;
}
export const knows = (s, id, skill) => s.members[id] && s.members[id].skills[skill] !== undefined;

export function addItem(s, id, n = 1) {
  if (EQUIP[id]) { s.gear[id] = (s.gear[id] || 0) + n; return; }
  s.inv[id] = (s.inv[id] || 0) + n;
  if (s.inv[id] <= 0) delete s.inv[id];
}
export function removeItem(s, id, n = 1) {
  if (EQUIP[id]) { s.gear[id] = (s.gear[id] || 0) - n; if (s.gear[id] <= 0) delete s.gear[id]; return; }
  s.inv[id] = (s.inv[id] || 0) - n; if (s.inv[id] <= 0) delete s.inv[id];
}
export const count = (s, id) => (EQUIP[id] ? s.gear[id] || 0 : s.inv[id] || 0);

export function canEquip(id, eqId) {
  const e = EQUIP[eqId]; if (!e) return false;
  if (e.slot !== 'weapon') return true;
  return CHARS[id].weapon === e.kind;
}
export function equip(s, id, eqId, slot) {
  const m = s.members[id];
  if (eqId && !canEquip(id, eqId)) return false;
  if (eqId && !(s.gear[eqId] > 0)) return false;
  slot = slot || EQUIP[eqId].slot;
  const old = m.equip[slot];
  if (old) addItem(s, old);
  m.equip[slot] = eqId || null;
  if (eqId) removeItem(s, eqId);
  const d = derive(s, id);
  m.hp = Math.min(m.hp, d.maxHp); m.mp = Math.min(m.mp, d.maxMp);
  return true;
}

export function canLearnNode(s, id, nodeId) {
  const m = s.members[id], n = TREE.find((x) => x.id === nodeId);
  if (!n || m.tree[nodeId] || m.pts < n.cost) return false;
  if (n.req && !m.tree[n.req]) return false;
  if (n.reqAll) {
    const t3 = TREE.filter((x) => x.tier === 3 && m.tree[x.id]).length;
    if (t3 < n.reqAll) return false;
  }
  return true;
}
export function learnNode(s, id, nodeId) {
  if (!canLearnNode(s, id, nodeId)) return false;
  const m = s.members[id], n = TREE.find((x) => x.id === nodeId);
  const before = derive(s, id);
  m.pts -= n.cost; m.tree[nodeId] = true;
  const after = derive(s, id);
  m.hp += after.maxHp - before.maxHp; m.mp += after.maxMp - before.maxMp;
  return true;
}

export function restAll(s) {
  for (const id in s.members) { const d = derive(s, id); s.members[id].hp = d.maxHp; s.members[id].mp = d.maxMp; }
}

// Battle units built from the party (first 4 members fight).
export function partyUnits(s) {
  return s.party.slice(0, 4).map((id) => {
    const m = s.members[id], d = derive(s, id);
    return {
      id, side: 'party', name: CHARS[id].name, lv: m.lv,
      hp: Math.min(m.hp, d.maxHp), maxHp: d.maxHp, mp: Math.min(m.mp, d.maxMp), maxMp: d.maxMp,
      atk: d.atk, def: d.def, nei: d.nei, spd: d.spd, eva: d.eva, crit: d.crit, regen: d.regen, elem: d.elem,
      immune: d.immune, firstEvade: d.firstEvade,
      skills: Object.keys(m.skills).filter((k) => SKILLS[k]).map((k) => ({ id: k, lv: skillLevel(m.skills[k]), uses: m.skills[k] })),
    };
  });
}
export function applyUnits(s, units) {
  for (const u of units) {
    if (u.side !== 'party' || !s.members[u.id]) continue;
    const m = s.members[u.id];
    m.hp = Math.max(u.hp, 0); m.mp = u.mp;
    for (const sk of u.skills) if (m.skills[sk.id] !== undefined) m.skills[sk.id] = sk.uses;
  }
}
// After a battle, fallen members get back up with 1 HP.
export function reviveFallen(s) { for (const id of s.party) if (s.members[id].hp <= 0) s.members[id].hp = 1; }

export const SAVE_KEY = 'wx_save_v1';
export function serialize(s) { return JSON.stringify(s); }
export function deserialize(str) {
  const s = JSON.parse(str);
  if (!s || s.v !== 1 || !s.members || !s.members.lu) throw new Error('bad save');
  return s;
}
export function itemDef(id) { return ITEMS[id] || EQUIP[id]; }
