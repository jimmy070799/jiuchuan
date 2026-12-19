// Field maps. Grids are tile maps (2 m tiles); props/NPCs use tile coordinates.
import { L } from './i18n.js';

export const TILE = 2;

// Legend: . ground  , path  : plaza  ~ water  = planks  # cliff  T tree(theme)  P pine  W willow  M plum
// B bamboo  g reeds  f flowers  r rock  h shrub  d dune  ' ' void  X invisible wall  ^ mountain  F ferry  D dead tree
export const THEMES = {
  river: { ground: ['grass', '#6f9c45'], path: ['dirt', '#b39468'], plaza: ['stone', '#9a958c'], water: '#3d7795', rock: '#7d7a74', tree: 'willow', sky: 'day', music: 'town' },
  marsh: { ground: ['grass', '#7d8a4c'], path: ['dirt', '#8a7a58'], plaza: ['dirt', '#6a5a40'], water: '#47685a', rock: '#6a6a5a', tree: 'willow', sky: 'dusk', music: 'dungeon', fog: 0.7 },
  snow: { ground: ['snow'], path: ['stone', '#a8a8ae'], plaza: ['stone', '#b0aeb0'], water: '#6a8aa8', rock: '#7a8088', tree: 'pine', snow: true, sky: 'snow', music: 'sect' },
  peak: { ground: ['snow'], path: ['stone', '#9a9aa2'], plaza: ['stone', '#a0a0a8'], water: '#6a8aa8', rock: '#6a707a', tree: 'pine', snow: true, sky: 'snow', music: 'dungeon', fog: 0.8 },
  bamboo: { ground: ['grass', '#5f7f3a'], path: ['dirt', '#8f7a52'], plaza: ['stone', '#8a8a7a'], water: '#3f6a5a', rock: '#6a6a5a', tree: 'bamboo', sky: 'mist', music: 'bamboo', fog: 0.6 },
  village: { ground: ['grass', '#6a8a40'], path: ['dirt', '#a08a5e'], plaza: ['stone', '#8a8a7a'], water: '#3f6a5a', rock: '#6a6a5a', tree: 'bamboo', sky: 'mist', music: 'town' },
  desert: { ground: ['sand', '#d6b276'], path: ['dirt', '#b8986a'], plaza: ['stone', '#b0a080'], water: '#4a8a9a', rock: '#a8754a', tree: 'dead', sky: 'desert', music: 'desert' },
  canyon: { ground: ['sand', '#b8925e'], path: ['dirt', '#9a7a52'], plaza: ['stone', '#8a7a60'], water: '#4a8a9a', rock: '#8a5a3a', tree: 'dead', sky: 'dusk', music: 'dungeon', fog: 0.8 },
  capital: { ground: ['grass', '#6a944a'], path: ['stone', '#a8a49a'], plaza: ['stone', '#b4aea0'], water: '#3a6a88', rock: '#7d7a74', tree: 'plum', sky: 'day', music: 'capital' },
  palace: { ground: ['palace'], path: ['palace'], plaza: ['palace'], water: '#30284a', rock: '#3a3448', tree: 'dead', sky: 'night', music: 'palace', fog: 0.7, indoor: true },
  world: { ground: ['grass', '#6f9c45'], path: ['dirt', '#b39468'], plaza: ['stone', '#9a958c'], water: '#3d7795', rock: '#7d7a74', tree: 'pine', sky: 'day', music: 'world' },
};

// ---------- World (painted in code) ----------
export const LOCS = {
  qingxi: { tx: 31, tz: 25, name: L('Qingxi Ferry', '青溪渡'), model: 'town' },
  reed: { tx: 36, tz: 21, name: L('Reed Marsh', '芦苇荡'), model: 'reeds', need: 'attack' },
  cloud: { tx: 31, tz: 5, name: L('Cloudridge', '云岭'), model: 'sect' },
  zhuxi: { tx: 9, tz: 22, name: L('Zhuxi Village', '竹溪村'), model: 'village' },
  bamboo: { tx: 4, tz: 26, name: L('Bamboo Sea', '竹海'), model: 'bamboo', need: 'qiao' },
  huangsha: { tx: 8, tz: 8, name: L('Huangsha Pass', '黄沙关'), model: 'fort' },
  den: { tx: 3, tz: 3, name: L('Sand Wolf Den', '沙狼寨'), model: 'den', need: 'niu' },
  capital: { tx: 20, tz: 4, name: L('Capital', '京城'), model: 'city' },
};
// Story gates on the overworld: blocked until the flag is set.
export const BARRIERS = [
  { tx: 24, tz: 23, w: 1, h: 3, flag: 'ch3', kind: 'rocks', msg: L('A landslide blocks the west road. Locals say it will be cleared soon.', '西去的路被塌方堵住了。乡亲说过些日子就能清开。') },
  { tx: 10, tz: 16, w: 2, h: 1, flag: 'ch4', kind: 'guard', msg: L('Soldiers guard the bridge: "No one goes north without the magistrate\'s word."', '官兵守着桥：“没有县令的手令，谁也不许北上。”') },
  { tx: 13, tz: 6, w: 1, h: 4, flag: 'passOpen', kind: 'gate', msg: L('The great gate of Huangsha Pass is shut tight.', '黄沙关的大门紧闭着。') },
  { tx: 25, tz: 3, w: 1, h: 4, flag: 'cleared', kind: 'rocks', msg: L('Rockfall. The mountain road east is impassable for now.', '落石封路，东边的山路暂时走不通。') },
];

export function worldGrid() {
  const W = 40, H = 30;
  const g = [];
  for (let z = 0; z < H; z++) { const row = []; for (let x = 0; x < W; x++) row.push('.'); g.push(row); }
  const set = (x, z, c) => { if (x >= 0 && z >= 0 && x < W && z < H) g[z][x] = c; };
  const get = (x, z) => (x >= 0 && z >= 0 && x < W && z < H ? g[z][x] : '^');
  const rect = (x0, z0, x1, z1, c) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, z, c); };
  let s = 7; const rr = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  // desert north-west
  rect(0, 0, 13, 14, 'd');
  // border mountains
  for (let x = 0; x < W; x++) { set(x, 0, '^'); set(x, H - 1, '^'); }
  for (let z = 0; z < H; z++) { set(0, z, '^'); set(W - 1, z, '^'); }
  // north-east sect mountains with a valley
  for (let z = 1; z < 12; z++) for (let x = 25; x < 39; x++) if (rr() < 0.55 && Math.abs(x - 31) > 1 + (z < 4 ? 2 : 0)) set(x, z, '^');
  rect(29, 3, 33, 7, '.');
  // middle range between capital and sect
  for (let z = 1; z < 13; z++) for (let x = 23; x < 26; x++) if (rr() < 0.8) set(x, z, '^');
  // desert ridges
  for (let z = 1; z < 14; z++) for (let x = 1; x < 13; x++) if (get(x, z) === 'd' && rr() < 0.1) set(x, z, 'r');
  // forests south-west (bamboo) and south-east
  for (let z = 18; z < 29; z++) for (let x = 1; x < 22; x++) if (rr() < 0.32) set(x, z, x < 14 ? 'B' : 'T');
  for (let z = 18; z < 29; z++) for (let x = 22; x < 39; x++) if (rr() < 0.16) set(x, z, 'T');
  for (let z = 8; z < 15; z++) for (let x = 14; x < 23; x++) if (rr() < 0.2) set(x, z, 'T');
  // the great river (z 15-16) and tributaries
  for (let x = 0; x < W; x++) { const zc = 15 + Math.round(Math.sin(x * 0.35) * 0.8); set(x, zc, '~'); set(x, zc + 1, '~'); }
  for (let z = 17; z < 26; z++) set(34 + Math.round(Math.sin(z * 0.6)), z, '~');
  for (let z = 4; z < 15; z++) set(18 + Math.round(Math.sin(z * 0.5) * 1.2), z, '~');
  for (let z = 17; z < 29; z++) set(16 + Math.round(Math.sin(z * 0.7)), z, '~');
  // roads
  const road = (pts) => {
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, z] = pts[i]; const [x1, z1] = pts[i + 1];
      while (x !== x1 || z !== z1) {
        const c = get(x, z);
        set(x, z, c === '~' ? '=' : ',');
        if (x !== x1) x += Math.sign(x1 - x); else z += Math.sign(z1 - z);
      }
      set(x1, z1, get(x1, z1) === '~' ? '=' : ',');
    }
  };
  road([[31, 25], [31, 18]]);
  road([[31, 14], [31, 5]]);
  road([[31, 25], [36, 25], [36, 21]]);
  road([[31, 25], [31, 24], [9, 24], [9, 22]]);
  road([[9, 24], [4, 24], [4, 26]]);
  road([[9, 22], [10, 22], [10, 8], [8, 8]]);
  road([[8, 8], [3, 8], [3, 3]]);
  road([[8, 8], [8, 7], [20, 7], [20, 4]]);
  road([[20, 4], [20, 3], [31, 3], [31, 5]]);
  // ferry crossing replaces the river at the north road
  for (let z = 14; z < 19; z++) if (get(31, z) === '~' || get(31, z) === '=') set(31, z, 'F');
  for (const k in LOCS) set(LOCS[k].tx, LOCS[k].tz, ',');
  return g.map((r) => r.join(''));
}

// Encounter area by world position.
export function worldArea(tx, tz) {
  if (tz >= 17) return tx < 16 ? 'bamboo' : 'river';
  if (tx >= 25) return 'mtn';
  if (tx <= 13) return 'desert';
  return 'capital';
}

// ---------- Local maps ----------
const P = (k, tx, tz, fw, fd, o = {}) => ({ k, tx, tz, fw, fd, ...o });

export const MAPS = {
  qingxi: {
    name: L('Qingxi Ferry', '青溪渡'), theme: 'river', area: null,
    grid: [
      '~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~====~~~~~~~~~~~~~~',
      'WW....,,,,,.........,.WW',
      'W.....,.............,..W',
      '......,.............,...',
      '.,,,,,,,,,,,,,,,,,,,,,,.',
      'W..........,...........W',
      '...........,............',
      'W..........,...........W',
      '..f........,.......f....',
      'W.ff.......,......ff...W',
      '.....M.....,.....M......',
      'W..........,...........W',
      'WW.........,..........WW',
      'WWWWWWWWWW,,,,WWWWWWWWWW',
    ],
    props: [
      P('post', 1, 3, 4, 2, { sign: '驿站', roof: '#4a5a6a' }), P('inn', 14, 3, 4, 2, { sign: '客栈', roof: '#3a4a58' }), P('house', 8, 3, 3, 2, { roof: '#5a5a5a' }),
      P('shop', 1, 7, 3, 2, { sign: '药铺', awning: '#c87a3a' }), P('shop', 14, 7, 3, 2, { sign: '铁匠', awning: '#6a6a7a' }), P('house', 5, 7, 3, 2),
      P('house', 18, 7, 3, 2), P('well', 9, 9, 1, 1), P('lantern', 12, 5, 1, 1, { noBlock: true }), P('lantern', 5, 5, 1, 1, { noBlock: true }),
      P('boat', 10, 1, 2, 1, { water: true }), P('jars', 11, 3, 1, 1), P('crates', 4, 10, 1, 1), P('table', 19, 10, 1, 1),
    ],
    npcs: [
      { id: 'hebo', tx: 3, tz: 5, char: 'hebo', face: 0 },
      { id: 'inn_qx', tx: 16, tz: 5, char: 'innkeeper' },
      { id: 'shop_qx_goods', tx: 2, tz: 9, char: 'auntie' },
      { id: 'shop_qx_arms', tx: 15, tz: 9, char: 'smith' },
      { id: 'ferryman', tx: 7, tz: 3, char: 'ferryman' },
      { id: 'lin', tx: 20, tz: 11, char: 'granny' },
      { id: 'tea', tx: 19, tz: 9, char: 'teaman' },
      { id: 'scholar', tx: 7, tz: 11, char: 'scholar' },
      { id: 'girl', tx: 13, tz: 12, char: 'girl' },
      { id: 'kid_qx', tx: 10, tz: 8, char: 'kid', wander: 1 },
      { id: 'fisher', tx: 9, tz: 2, char: 'fisherman', cond: 'cleared' },
    ],
    chests: [{ id: 'qx1', tx: 22, tz: 7, item: 'salve', n: 2 }],
    exits: [{ tx: 10, tz: 15, w: 4, h: 1, to: 'world', at: 'qingxi', cond: 'attack', msg: L('Letters first! Old He is waiting for you at the post station.', '先送信！何伯还在驿站等你。') }],
    entry: { tx: 11.5, tz: 13, dir: 0 },
  },
  reed: {
    name: L('Reed Marsh', '芦苇荡'), theme: 'marsh', area: 'reed',
    grid: [
      '~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~=====~~~~~~~~~~~~~',
      '~~ggg..,,,,,,,,..gg~~~~~~~',
      '~gg...,.......,...g~~~~~~~',
      '~g....,.......,...gg~~~~~~',
      '~~g...,,,,,,,,,....g~~~~~~',
      '~~~gg.......,.....gg~~~~~~',
      '~~~~~~~~=~~~,~~~~~~~~~~~~~',
      '~~~~~~~~=~~~,~~~~~~~~~~~~~',
      '~~ggg..,,...,..gg~~~~~~~~~',
      '~gg....,....,...g~~ggg~~~~',
      '~g..W..,,,,,,....=====g~~~',
      '~gg....,.........g~~~gg~~~',
      '~~gg...,........gg~~~~~~~~',
      '~~~~~~~=~~~~~~~~~~~~~~~~~~',
      '~~~~~~~=~~~~~~~~~~~~~~~~~~',
      '~~gg...,,,,.....g~~~~~~~~~',
      '~gg........,...gg~~~~~~~~~',
      '~~~gg......,..gg~~~~~~~~~~',
      '~~~~~~~~~~~,~~~~~~~~~~~~~~',
    ],
    props: [
      P('tent', 4, 3, 2, 2, { color: '#4a3a5a' }), P('tent', 15, 3, 2, 2, { color: '#4a3a5a' }), P('banner', 9, 3, 1, 1, { text: '蚀月' }), P('campfire', 10, 4, 1, 1),
      P('boat', 9, 0, 3, 1, { water: true }), P('crates', 17, 5, 1, 1), P('banner', 12, 10, 1, 1, { text: '蚀月' }),
    ],
    npcs: [
      { id: 'heishe_npc', tx: 10, tz: 3, look: 'heishe', cond: '!heishe', face: 2 },
      { id: 'xiaoman', tx: 11, tz: 2, char: 'kid', cond: '!heishe' },
    ],
    chests: [{ id: 'rd1', tx: 2, tz: 11, item: 'q_hairpin', n: 1, cond: 'q_hairpin' }, { id: 'rd2', tx: 21, tz: 10, item: 'qiPill', n: 2 }, { id: 'rd3', tx: 2, tz: 17, item: 'antidote', n: 2 }, { id: 'rd4', tx: 18, tz: 2, item: 'leather', n: 1 }],
    triggers: [{ id: 'reed_boss', tx: 7, tz: 4, w: 8, h: 2 }],
    exits: [{ tx: 11, tz: 19, w: 1, h: 1, to: 'world', at: 'reed' }],
    entry: { tx: 11, tz: 17.5, dir: 0 },
  },
  cloud: {
    name: L('Cloudridge Sect', '云岭派'), theme: 'snow', area: null,
    grid: [
      '################,,####',
      '##P......,,,,...,,.P##',
      '#P..................P#',
      '#....................#',
      '#P...:::::::::::....P#',
      '#....:::::::::::.....#',
      '#P...:::::::::::....P#',
      '#.........,,.........#',
      '#P........,,........P#',
      '#....,,,,,,,,,,,,....#',
      '#P.......,,,,.......P#',
      '##.......,,,,.......##',
      '##P......,,,,......P##',
      '###......,,,,......###',
      '###P.....,,,,.....P###',
      '#########,,,,#########',
    ],
    props: [
      P('hall', 7, 1, 8, 3, { roof: '#2f4a5a', w: 12, d: 5.4, sign: '云岭' }), P('house', 1, 7, 3, 2, { sign: '客舍', roof: '#2f4a5a' }), P('shop', 17, 7, 3, 2, { sign: '经阁', roof: '#2f4a5a', awning: '#5a7a9a' }),
      P('shop', 1, 10, 3, 2, { sign: '兵器', roof: '#2f4a5a', awning: '#6a6a7a' }), P('house', 17, 10, 3, 2, { roof: '#2f4a5a' }),
      P('gate', 9, 13, 4, 1, { sign: '云岭派', roof: '#2f4a5a', w: 6, noBlock: true }), P('stonelamp', 8, 9, 1, 1), P('stonelamp', 13, 9, 1, 1), P('pagoda', 18, 3, 2, 2, { roof: '#2f4a5a' }),
      P('statue', 2, 3, 1, 1),
    ],
    npcs: [
      { id: 'yun', tx: 11, tz: 4, char: 'yun', face: 0 },
      { id: 'han', tx: 13, tz: 6, char: 'han', cond: '!hanGone' },
      { id: 'gate_d', tx: 9, tz: 12, char: 'disciple' }, { id: 'gate_d2', tx: 12, tz: 12, char: 'disciple' },
      { id: 'inn_cr', tx: 2, tz: 9, char: 'disciple2' }, { id: 'shop_cr_goods', tx: 18, tz: 9, char: 'disciple2' }, { id: 'shop_cr_arms', tx: 3, tz: 12, char: 'smith' },
      { id: 'cook', tx: 16, tz: 12, char: 'cook' }, { id: 'disc_a', tx: 6, tz: 5, char: 'disciple', wander: 1 }, { id: 'disc_b', tx: 15, tz: 5, char: 'disciple2', wander: 1 },
    ],
    chests: [{ id: 'cr1', tx: 4, tz: 2, item: 'qiPill', n: 1 }],
    exits: [{ tx: 9, tz: 15, w: 4, h: 1, to: 'world', at: 'cloud' }, { tx: 16, tz: 0, w: 2, h: 1, to: 'peak', cond: 'raid', msg: L('The back peak path. Only senior disciples may climb it.', '后山小径，只有资深弟子才可上山。') }],
    entry: { tx: 11, tz: 13.5, dir: 0 },
  },
  peak: {
    name: L('Cloudridge Back Peak', '云岭后山'), theme: 'peak', area: 'peak',
    grid: [
      '##########,,############',
      '#######...,,...#########',
      '######.P..::...P########',
      '######....::....########',
      '#######..,,,,..#########',
      '##########.,############',
      '#########..,.P##########',
      '########...,,...########',
      '#####P....#.,,...P######',
      '#####...###..,,...######',
      '####..r.##....,...######',
      '####.,,,,,,,,,,..r######',
      '####.,..P####....#######',
      '###..,...#####..P#######',
      '###P.,....####..########',
      '####.,,,,,,,,,,.########',
      '#####.P.....P.,#########',
      '##############,#########',
    ],
    props: [P('pagoda', 10, 1, 2, 1, { roof: '#2f4a5a', noBlock: true }), P('stonelamp', 9, 3, 1, 1), P('stonelamp', 12, 3, 1, 1)],
    npcs: [{ id: 'ironmask_npc', tx: 10, tz: 3, look: 'ironmask', cond: '!ironmask' }],
    chests: [{ id: 'pk1', tx: 5, tz: 9, item: 'q_lotus', n: 1, cond: 'q_lotus' }, { id: 'pk2', tx: 5, tz: 14, item: 'softMail', n: 1 }, { id: 'pk3', tx: 16, tz: 8, item: 'salve', n: 3 }, { id: 'pk4', tx: 7, tz: 1, item: 'mend', n: 2 }],
    triggers: [{ id: 'peak_boss', tx: 9, tz: 3, w: 4, h: 2 }],
    exits: [{ tx: 14, tz: 17, w: 1, h: 1, to: 'cloud', at: { tx: 16.5, tz: 1.5, dir: 2 } }],
    entry: { tx: 14, tz: 16, dir: 0 },
  },
  zhuxi: {
    name: L('Zhuxi Village', '竹溪村'), theme: 'village', area: null,
    grid: [
      'BBBBBBBBBBBBBBBBBBBB',
      'BB......,,,.......BB',
      'B.......,........B.B',
      'B.......,..........B',
      'B..,,,,,,,,,,,,,...B',
      'B.......,..........B',
      'B~~~~~~~=~~~~~~~~~~B',
      'B.......,..........B',
      'B.......,......f...B',
      'B..f....,..........B',
      'BB......,.........BB',
      'BBBBBBBB,,BBBBBBBBBB',
    ],
    props: [P('inn', 1, 1, 4, 2, { sign: '客栈', roof: '#3a5a3a' }), P('shop', 11, 1, 3, 2, { sign: '杂货', roof: '#3a5a3a', awning: '#8a9a4a' }), P('house', 14, 7, 3, 2, { sign: '药庐', roof: '#4a5a3a' }), P('house', 2, 7, 3, 2, { roof: '#4a5a3a' }), P('shop', 15, 1, 3, 2, { sign: '兵器', roof: '#3a5a3a', awning: '#6a6a7a' })],
    npcs: [
      { id: 'inn_zx', tx: 3, tz: 3, char: 'innkeeper' }, { id: 'shop_zx_goods', tx: 12, tz: 3, char: 'auntie' }, { id: 'shop_zx_arms', tx: 16, tz: 3, char: 'smith' },
      { id: 'qiao', tx: 15, tz: 9, char: 'herbalist' }, { id: 'villager_zx', tx: 6, tz: 9, char: 'villager', wander: 1 },
    ],
    chests: [],
    exits: [{ tx: 8, tz: 11, w: 2, h: 1, to: 'world', at: 'zhuxi' }],
    entry: { tx: 8.5, tz: 10, dir: 0 },
  },
  bamboo: {
    name: L('Bamboo Sea', '竹海'), theme: 'bamboo', area: 'bamboo',
    grid: [
      'BBBBBBBBBBBBBBBBBBBBBBBB',
      'BBBBBBBBB::::::BBBBBBBBB',
      'BBBBBBBB.::::::.BBBBBBBB',
      'BBBBBBBB..,,,,..BBBBBBBB',
      'BBBBBBBBBB.,,.BBBBBBBBBB',
      'B....BBBBB..,.BBBB....BB',
      'B.,,..BBBB..,..BB..,,.BB',
      'B.,BB..BB..,,...B.,BB.BB',
      'B.,BBB....,,.....,,BBB.B',
      'B.,,,,,,,,,BBBB.,BBBB..B',
      'BB...BBB..BBBBBB,,,....B',
      'BBB.BBBBB.BBBBBBBB,BB.BB',
      'B...BBB.....~~~~..,..BBB',
      'B.,,,,,,,,,,====,,,..BBB',
      'B.BBBB..BB..~~~~.BB...BB',
      'B..BBBB.BBB......BBB..BB',
      'BB.....BBBBBB,BBBBB...BB',
      'BBBB......,,,,.......BBB',
      'BBBBBBBBBB,BBBBBBBBBBBBB',
    ],
    props: [P('house', 9, 1, 6, 2, { sign: '夜萝', roof: '#4a2a5a', plaster: '#d8c8d8', beam: '#3a1a3a', w: 8 }), P('lantern', 8, 3, 1, 1, { noBlock: true }), P('lantern', 15, 3, 1, 1, { noBlock: true }), P('bridge', 12, 12, 4, 3, { len: 8, noBlock: true })],
    npcs: [
      { id: 'moqi_npc', tx: 9, tz: 9, char: 'mo', cond: '!moqi' },
      { id: 'nightshade_npc', tx: 12, tz: 3, look: 'nightshade', cond: '!nightshade' },
      { id: 'xiaoshi', tx: 21, tz: 6, char: 'kid', cond: '!q_grandson_found' },
    ],
    chests: [{ id: 'bm1', tx: 1, tz: 5, item: 'q_ink', n: 1, cond: 'q_ink' }, { id: 'bm2', tx: 21, tz: 14, item: 'elixir', n: 1 }, { id: 'bm3', tx: 2, tz: 15, item: 'qiPill', n: 2 }, { id: 'bm4', tx: 3, tz: 6, item: 'm_clear', n: 1 }, { id: 'bm5', tx: 22, tz: 9, item: 'antidoteBead', n: 1 }],
    triggers: [{ id: 'bamboo_mo', tx: 9, tz: 9, w: 3, h: 1 }, { id: 'bamboo_boss', tx: 9, tz: 3, w: 6, h: 1 }],
    exits: [{ tx: 10, tz: 18, w: 1, h: 1, to: 'world', at: 'bamboo' }],
    entry: { tx: 10.5, tz: 17, dir: 0 },
  },
  huangsha: {
    name: L('Huangsha Pass', '黄沙关'), theme: 'desert', area: null,
    grid: [
      '######################',
      '#XXXXXXXXX,,XXXXXXXXX#',
      '#.........,,.........#',
      '#...................d#',
      '#..,,,,,,,,,,,,,,,...#',
      '#d.......,,.........d#',
      '#........,,..........#',
      '#........,,....d.....#',
      '#..d.....,,..........#',
      '#........,,..........#',
      '#........,,.......d..#',
      '##########,,##########',
    ],
    props: [
      P('wallseg', 1, 1, 9, 1, { len: 18, roof: '#6a4a3a', noBlock: true }), P('wallseg', 12, 1, 9, 1, { len: 18, roof: '#6a4a3a', noBlock: true }), P('gate', 10, 1, 2, 1, { sign: '黄沙关', roof: '#6a4a3a', w: 4, noBlock: true }),
      P('tower', 2, 2, 1, 1), P('tower', 19, 2, 1, 1), P('inn', 2, 5, 4, 2, { sign: '客栈', roof: '#6a4a3a', plaster: '#e0c8a0' }),
      P('shop', 13, 5, 3, 2, { sign: '杂货', roof: '#6a4a3a', plaster: '#e0c8a0', awning: '#c8a050' }), P('shop', 17, 5, 3, 2, { sign: '兵器', roof: '#6a4a3a', plaster: '#e0c8a0', awning: '#a85a3a' }),
      P('tent', 3, 8, 2, 2, { color: '#c8a070' }), P('tent', 14, 8, 2, 2, { color: '#a8603a' }), P('well', 7, 8, 1, 1), P('crates', 17, 9, 1, 1), P('jars', 6, 6, 1, 1),
    ],
    npcs: [
      { id: 'inn_hs', tx: 4, tz: 7, char: 'innkeeper' }, { id: 'shop_hs_goods', tx: 14, tz: 7, char: 'merchant' }, { id: 'shop_hs_arms', tx: 18, tz: 7, char: 'smith' },
      { id: 'captain', tx: 11, tz: 2, char: 'captain' }, { id: 'niu', tx: 7, tz: 6, char: 'niu', cond: '!niuJoined' }, { id: 'herder', tx: 16, tz: 10, char: 'girl' },
      { id: 'caravan', tx: 12, tz: 9, char: 'merchant' },
    ],
    chests: [],
    exits: [{ tx: 10, tz: 11, w: 2, h: 1, to: 'world', at: 'huangsha' }],
    entry: { tx: 10.5, tz: 10, dir: 0 },
  },
  den: {
    name: L('Sand Wolf Den', '沙狼寨'), theme: 'canyon', area: 'den',
    grid: [
      '########################',
      '########..::::..########',
      '#######...::::...#######',
      '#######....,,....#######',
      '##########.,.###########',
      '#####r.....,.....r######',
      '####......,,,......#####',
      '###...##..,..##.....####',
      '###.,,##,,,..####...####',
      '###.,.##,....####.,,####',
      '###.,,,,,..r.....,,.####',
      '####...##.....##.,..####',
      '#####..###.,.###...#####',
      '######.....,.....#######',
      '###########,############',
    ],
    props: [P('tent', 8, 1, 2, 2, { color: '#7a4a2a' }), P('tent', 14, 1, 2, 2, { color: '#7a4a2a' }), P('campfire', 11, 3, 1, 1), P('bones', 5, 6, 1, 1, { noBlock: true }), P('bones', 16, 10, 1, 1, { noBlock: true }), P('banner', 9, 3, 1, 1, { text: '沙狼', color: '#7a2a1a', fg: '#f0d8a0' })],
    npcs: [{ id: 'wolfking_npc', tx: 11, tz: 2, look: 'wolfking', cond: '!wolfking' }],
    chests: [{ id: 'dn1', tx: 4, tz: 8, item: 'q_bell', n: 1, cond: 'q_bell' }, { id: 'dn2', tx: 19, tz: 8, item: 'elixir', n: 2 }, { id: 'dn3', tx: 6, tz: 12, item: 'chainMail', n: 1 }, { id: 'dn4', tx: 19, tz: 11, item: 'thunder', n: 3 }],
    triggers: [{ id: 'den_boss', tx: 9, tz: 3, w: 6, h: 1 }],
    exits: [{ tx: 11, tz: 14, w: 1, h: 1, to: 'world', at: 'den' }],
    entry: { tx: 11, tz: 13, dir: 0 },
  },
  capital: {
    name: L('The Capital', '京城'), theme: 'capital', area: null,
    grid: [
      '############################',
      '#..........,,,,............#',
      '#.M......:::::::::......M..#',
      '#........:::::::::.........#',
      '#........:::::::::.........#',
      '#........:::::::::.........#',
      '#........:::::::::.........#',
      '#..........,,,,............#',
      '#,,,,,,,,,,,,,,,,,,,,,,,,,,#',
      '#..........,,,,............#',
      '#..........,,,,............#',
      '#~~~~~~~~~~====~~~~~~~~~~~~#',
      '#..........,,,,............#',
      '#.M........,,,,........M...#',
      '#..........,,,,............#',
      '############,,##############',
    ],
    props: [
      P('arena', 9, 2, 9, 5, { w: 12 }), P('inn', 1, 9, 4, 1, { sign: '客栈', roof: '#8a6a2a', d: 3.4 }), P('shop', 6, 9, 3, 1, { d: 3.2, sign: '药铺', roof: '#8a6a2a', awning: '#c87a3a' }),
      P('shop', 16, 9, 3, 1, { d: 3.2, sign: '书肆', roof: '#8a6a2a', awning: '#4a6a8a' }), P('shop', 21, 9, 3, 1, { d: 3.2, sign: '兵器', roof: '#8a6a2a', awning: '#6a6a7a' }),
      P('house', 1, 2, 3, 2, { roof: '#8a6a2a' }), P('house', 21, 3, 3, 2, { roof: '#8a6a2a' }), P('pagoda', 24, 12, 2, 2, { roof: '#8a6a2a' }), P('house', 2, 12, 3, 2, { roof: '#8a6a2a' }),
      P('gate', 11, 14, 4, 1, { sign: '京城', roof: '#8a6a2a', w: 5, noBlock: true }), P('lantern', 10, 8, 1, 1, { noBlock: true }), P('lantern', 16, 8, 1, 1, { noBlock: true }),
      P('house', 18, 12, 3, 2, { roof: '#8a6a2a' }), P('banner', 8, 7, 1, 1, { text: '论剑', color: '#a8282a', fg: '#f0d890' }), P('banner', 18, 7, 1, 1, { text: '论剑', color: '#a8282a', fg: '#f0d890' }),
    ],
    npcs: [
      { id: 'registrar', tx: 13, tz: 7, char: 'official' }, { id: 'inn_cp', tx: 3, tz: 10, char: 'innkeeper' }, { id: 'shop_cp_goods', tx: 7, tz: 10, char: 'auntie' },
      { id: 'shop_cp_books', tx: 17, tz: 10, char: 'scholar' }, { id: 'shop_cp_arms', tx: 22, tz: 10, char: 'smith' }, { id: 'calligrapher', tx: 5, tz: 4, char: 'scholar2' },
      { id: 'storyteller', tx: 20, tz: 14, char: 'teaman' }, { id: 'baiyi', tx: 24, tz: 6, look: 'baiyi', cond: 'r2' }, { id: 'han_cp', tx: 15, tz: 1, char: 'han', cond: 'hanArrived&!final' },
      { id: 'sluice', tx: 26, tz: 12, char: 'none', cond: 'final&!palaceIn' }, { id: 'kid_cp', tx: 8, tz: 13, char: 'kid', wander: 1 }, { id: 'guard_cp', tx: 4, tz: 14, char: 'captain' },
    ],
    chests: [{ id: 'cp1', tx: 26, tz: 1, item: 'rootPill', n: 1 }],
    exits: [{ tx: 12, tz: 15, w: 2, h: 1, to: 'world', at: 'capital' }],
    entry: { tx: 12.5, tz: 14, dir: 0 },
  },
  palace: {
    name: L('Moon Palace', '蚀月殿'), theme: 'palace', area: 'palace',
    grid: [
      '######################',
      '######..::::::..######',
      '#####...::::::...#####',
      '#####...::::::...#####',
      '########..::..########',
      '#########.::.#########',
      '###...###.::.###...###',
      '###.:.....::.....:.###',
      '###...###.::.###...###',
      '#########.::.#########',
      '######....::....######',
      '######.##.::.##.######',
      '######....::....######',
      '#########.::.#########',
      '#########.::.#########',
      '##########::##########',
    ],
    props: [P('altar', 9, 1, 4, 2, { noBlock: true }), P('banner', 7, 4, 1, 1, { text: '蚀月' }), P('banner', 14, 4, 1, 1, { text: '蚀月' }), P('stonelamp', 9, 9, 1, 1), P('stonelamp', 12, 9, 1, 1), P('stonelamp', 9, 13, 1, 1), P('stonelamp', 12, 13, 1, 1), P('statue', 4, 7, 1, 1), P('statue', 17, 7, 1, 1)],
    npcs: [{ id: 'han_npc', tx: 10, tz: 5, char: 'han', cond: '!han_e' }, { id: 'yue_npc', tx: 10.5, tz: 2, look: 'yue', cond: '!yue' }],
    chests: [{ id: 'pl1', tx: 3, tz: 6, item: 'elixir', n: 2 }, { id: 'pl2', tx: 18, tz: 7, item: 'qiPill2', n: 2 }, { id: 'pl3', tx: 7, tz: 10, item: 'incense', n: 2 }, { id: 'pl4', tx: 15, tz: 12, item: 'goldSilk', n: 1 }],
    triggers: [{ id: 'palace_han', tx: 9, tz: 6, w: 4, h: 1 }, { id: 'palace_yue', tx: 8, tz: 3, w: 6, h: 1 }],
    exits: [{ tx: 10, tz: 15, w: 2, h: 1, to: 'capital', at: { tx: 25, tz: 12.5, dir: 3 } }],
    entry: { tx: 10.5, tz: 14, dir: 0 },
  },
};
MAPS.world = { name: L('The Jianghu', '江湖'), theme: 'world', world: true, grid: null, props: [], npcs: [], chests: [], exits: [], entry: { tx: 31, tz: 24, dir: 0 } };

// NPC looks for townsfolk and named characters who are not party members.
export const NPC_LOOKS = {
  hebo: { skin: '#e0b896', hair: '#b8b4ac', hs: 'bun', robe: '#6b5a45', trim: '#c8b890', belt: '#3a2a1a', pants: '#3a3028', beard: '#c8c4bc' },
  innkeeper: { skin: '#e8c0a0', hair: '#2a2020', hs: 'topknot', robe: '#8a4a2a', trim: '#e8d8b0', belt: '#2a1a10', pants: '#3a2a20', band: '#e8e0d0' },
  auntie: { skin: '#f0c8a8', hair: '#2a1a18', hs: 'bun', robe: '#a85a6a', trim: '#f0d8c0', belt: '#5a2a3a', pants: '#4a2a3a', female: true },
  smith: { skin: '#c08860', hair: '#1a1410', hs: 'bald', robe: '#5a4a3a', trim: '#2a2018', belt: '#1a1410', pants: '#2a2a2a', big: true },
  ferryman: { skin: '#c89870', hair: '#3a3028', hs: 'hat', robe: '#5a6a6a', trim: '#c8c0a0', belt: '#2a3030', pants: '#3a4040' },
  granny: { skin: '#e8c8b0', hair: '#d8d4cc', hs: 'bun', robe: '#6a5a7a', trim: '#d8c8e0', belt: '#3a2a4a', pants: '#3a3040', female: true, scale: 0.9 },
  teaman: { skin: '#e0b090', hair: '#2a2020', hs: 'topknot', robe: '#4a6a4a', trim: '#d8e0c0', belt: '#2a3a2a', pants: '#2a3020' },
  scholar: { skin: '#f0d0b0', hair: '#151213', hs: 'topknot', robe: '#d8d0b8', trim: '#5a6a8a', belt: '#4a5a7a', pants: '#8a8a8a' },
  scholar2: { skin: '#e8c8a8', hair: '#c8c4bc', hs: 'topknot', robe: '#3a4a6a', trim: '#e0d8c0', belt: '#2a2a3a', pants: '#2a2a3a', beard: '#d0ccc4' },
  girl: { skin: '#f6d6bd', hair: '#1a1214', hs: 'bun', robe: '#e07a8a', trim: '#f8e0c0', belt: '#a04050', pants: '#c06070', female: true, scale: 0.85 },
  kid: { skin: '#f0c8a0', hair: '#1a1214', hs: 'topknot', robe: '#d8a040', trim: '#f0e0b0', belt: '#8a4a20', pants: '#5a4a3a', scale: 0.72 },
  yun: { skin: '#ecd0b8', hair: '#f0f0f0', hs: 'topknot', robe: '#dfe6ea', trim: '#4a6a8a', belt: '#2a4a6a', pants: '#c0c8d0', beard: '#f4f4f4', longRobe: true },
  disciple: { skin: '#ecc8a8', hair: '#151213', hs: 'topknot', robe: '#dfe6ea', trim: '#7a9ab8', belt: '#3f6385', pants: '#c9d6de', weapon: 'sword' },
  disciple2: { skin: '#f0d0b8', hair: '#151213', hs: 'long', robe: '#dfe6ea', trim: '#7a9ab8', belt: '#3f6385', pants: '#c9d6de', female: true },
  cook: { skin: '#e0b890', hair: '#151213', hs: 'bald', robe: '#e8e0d0', trim: '#a08060', belt: '#6a4a2a', pants: '#8a7a6a', big: true },
  herbalist: { skin: '#e0c0a0', hair: '#c8c4bc', hs: 'bun', robe: '#5a7a4a', trim: '#d8e0b0', belt: '#3a4a2a', pants: '#3a4a2a', female: true, scale: 0.9 },
  villager: { skin: '#d8a882', hair: '#2a2020', hs: 'hat', robe: '#7a8a5a', trim: '#d8d0b0', belt: '#3a3a2a', pants: '#4a4a3a' },
  merchant: { skin: '#c89870', hair: '#1a1410', hs: 'hat', robe: '#b87a3a', trim: '#f0d890', belt: '#6a3a1a', pants: '#5a3a2a', band: '#c83a2a' },
  captain: { skin: '#d0a07a', hair: '#151213', hs: 'topknot', robe: '#7a2a24', trim: '#d8b060', belt: '#2a1a10', pants: '#2a2020', weapon: 'saber', fur: false },
  official: { skin: '#ecc8a8', hair: '#151213', hs: 'hat', robe: '#3a5a8a', trim: '#e8d890', belt: '#1a2a4a', pants: '#2a3a5a', longRobe: true },
  fisherman: { skin: '#c8a080', hair: '#e0e0e0', hs: 'hat', robe: '#7a7a6a', trim: '#d8d0b0', belt: '#3a3a30', pants: '#4a4a40', beard: '#e8e8e8', weapon: 'staff' },
};
