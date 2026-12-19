import { L } from './i18n.js';

export const TITLE = L('Sword of the Nine Rivers', '九川剑录');

// ---------- Party ----------
export const CHARS = {
  lu: {
    name: L('Lu Chuan', '陆川'), title: L('Orphan Courier', '孤儿信差'), weapon: 'sword', elem: null,
    base: { hp: 120, mp: 30, atk: 14, def: 8, nei: 9, spd: 12, eva: 8 },
    grow: { hp: 21, mp: 4.5, atk: 3.1, def: 1.2, nei: 2.0, spd: 0.6, eva: 0.35 },
    start: ['riverCut', 'swallowStep'],
    look: { skin: '#f1c9a5', hair: '#1d1a1c', hs: 'ponytail', robe: '#35688c', trim: '#eadfb9', belt: '#8a3a2c', pants: '#2b2f3a', band: '#b8352a', weapon: 'sword', eye: '#1a1410' },
    bio: L('Raised by old He at the Qingxi post station. Fast legs, quick tongue, no idea who his parents were.', '在青溪驿站被何伯养大。腿快嘴快，却不知自己的父母是谁。'),
  },
  su: {
    name: L('Su Wanqing', '苏晚晴'), title: L('Cloudridge Disciple', '云岭弟子'), weapon: 'fan', elem: 'yin',
    base: { hp: 100, mp: 44, atk: 10, def: 7, nei: 15, spd: 11, eva: 10 },
    grow: { hp: 17, mp: 6.5, atk: 1.9, def: 1.0, nei: 3.3, spd: 0.55, eva: 0.4 },
    start: ['frostPalm', 'springBreath'],
    look: { skin: '#f6d8c0', hair: '#141015', hs: 'long', robe: '#e8eef0', trim: '#6f9cc4', belt: '#3f6385', pants: '#c9d6de', band: null, weapon: 'fan', eye: '#1a1418', female: true },
    bio: L('Healer of Cloudridge. Calm, exact, and much less patient than she looks.', '云岭派的医者。冷静、严谨，耐心远没有看上去那么好。'),
  },
  mo: {
    name: L('Mo Qi', '墨七'), title: L('Gentleman Thief', '梁上君子'), weapon: 'darts', elem: 'yang',
    base: { hp: 96, mp: 34, atk: 12, def: 6, nei: 10, spd: 16, eva: 15 },
    grow: { hp: 16.5, mp: 4.8, atk: 2.8, def: 0.9, nei: 2.0, spd: 0.85, eva: 0.5 },
    start: ['plumDarts', 'venomNeedle', 'smokeStep'],
    look: { skin: '#e2b38c', hair: '#2a1d17', hs: 'messy', robe: '#3b3b48', trim: '#c9a24a', belt: '#8a2f3b', pants: '#25252e', band: '#8a2f3b', weapon: 'darts', eye: '#20160f' },
    bio: L('Seventh-best thief in the capital, by his own count. Steals from the rich, mostly.', '自称京城第七号神偷。专偷富人——大部分时候。'),
  },
  niu: {
    name: L('Tie Niu', '铁牛'), title: L('Caravan Guard', '驼队镖师'), weapon: 'staff', elem: 'yang',
    base: { hp: 160, mp: 24, atk: 15, def: 11, nei: 7, spd: 9, eva: 4 },
    grow: { hp: 27, mp: 3.6, atk: 3.3, def: 1.7, nei: 1.4, spd: 0.45, eva: 0.2 },
    start: ['mountainStaff', 'ironShirt'],
    look: { skin: '#c48a5f', hair: '#121010', hs: 'topknot', robe: '#8b5a2c', trim: '#d9a441', belt: '#3c2a1c', pants: '#4a3a2a', band: '#c8a050', weapon: 'staff', eye: '#140e0a', big: true },
    bio: L('A desert guard with a voice like a landslide. Owes money to half the caravans on the pass.', '嗓门像山崩的沙漠镖师。欠了关上一半驼队的钱。'),
  },
  han: {
    name: L('Han Qing', '韩青'), title: L('Senior Brother', '云岭大师兄'), weapon: 'sword', elem: 'yin',
    base: { hp: 130, mp: 40, atk: 16, def: 9, nei: 13, spd: 13, eva: 9 },
    grow: { hp: 20, mp: 5.5, atk: 3.0, def: 1.2, nei: 2.6, spd: 0.6, eva: 0.35 },
    start: ['coldStar', 'cloudFold'],
    look: { skin: '#efcfb2', hair: '#121212', hs: 'topknot', robe: '#2f5d50', trim: '#cfd8cf', belt: '#1d2f2a', pants: '#24302c', band: null, weapon: 'sword', eye: '#141210', tassel: '#3fbf7f' },
    bio: L('First disciple of Cloudridge. Admired by all, and quietly in pain.', '云岭首徒，人人敬仰，却暗藏隐痛。'),
  },
};
export const CHAR_ORDER = ['lu', 'su', 'mo', 'niu', 'han'];

// ---------- Skills ----------
// power is % of the user's stat; stat 'nei' for palm/inner arts.
export const SKILLS = {
  // Lu
  riverCut: { name: L('River-Cutting Sword', '断流剑'), style: 'sword', mp: 6, power: 155, target: 'enemy', fx: 'slash', desc: L('A single cut fast enough to part a stream.', '一剑快得足以截断溪流。') },
  swallowStep: { name: L('Swallow Step', '掠燕步'), style: 'qinggong', mp: 5, target: 'self', buff: { st: 'evade', t: 3, v: 40 }, fx: 'buff', desc: L('Qinggong. Raises evasion for 3 turns.', '轻功。三回合内闪避大增。') },
  cloudFold: { name: L('Cloudridge Triple Fold', '云岭三叠'), style: 'sword', mp: 12, power: 72, hits: 3, target: 'enemy', fx: 'slash3', desc: L('Three folding cuts of the Cloudridge school.', '云岭派三叠剑，连斩三次。') },
  mistSweep: { name: L('Misty Wave Sweep', '烟波横扫'), style: 'sword', mp: 14, power: 105, target: 'enemies', fx: 'sweep', desc: L('A wide arc that strikes every foe.', '横扫一弧，击中所有敌人。') },
  pierceMoon: { name: L('Moon-Splitting Line', '破月一线'), style: 'sword', elem: 'yang', mp: 18, power: 220, pierce: 0.5, target: 'enemy', fx: 'pierce', desc: L('Yang thrust that ignores half of defence.', '阳刚一刺，无视一半防御。') },
  ninefold: { name: L('Nine Rivers as One', '九川归一'), style: 'sword', mp: 36, power: 430, pierce: 0.3, target: 'enemy', fx: 'ultimate', desc: L('The final verse of the Record. Nine currents become one blade.', '剑录最后一章。九道水势，合为一剑。') },
  // Su
  frostPalm: { name: L('Frost Palm', '寒霜掌'), style: 'palm', stat: 'nei', elem: 'yin', mp: 6, power: 140, target: 'enemy', status: { st: 'seal', ch: 0.2, t: 2 }, fx: 'palm', desc: L('Yin palm. May seal acupoints.', '阴寒掌力，可能封住穴道。') },
  springBreath: { name: L('Spring-Return Art', '回春诀'), style: 'neigong', stat: 'nei', mp: 7, heal: 165, target: 'ally', fx: 'heal', desc: L('Restores one ally\'s HP.', '回复一名同伴的气血。') },
  sealPoint: { name: L('Acupoint Strike', '点穴手'), style: 'palm', stat: 'nei', mp: 8, power: 80, target: 'enemy', status: { st: 'seal', ch: 0.75, t: 2 }, fx: 'needle', desc: L('Seals the foe\'s acupoints: no martial arts for 2 turns.', '封穴：两回合内无法施展武功。') },
  lotusLight: { name: L('Lotus Light', '莲华普照'), style: 'neigong', stat: 'nei', mp: 16, heal: 100, target: 'allies', fx: 'healAll', desc: L('Restores the whole party\'s HP.', '回复全队气血。') },
  moonTide: { name: L('Moon-Tide Palm', '月潮掌'), style: 'palm', stat: 'nei', elem: 'yin', mp: 15, power: 100, target: 'enemies', fx: 'moon', desc: L('Yin palm wave over all foes.', '阴柔掌潮，席卷全体敌人。') },
  clearHeart: { name: L('Clear-Heart Mantra', '清心咒'), style: 'neigong', stat: 'nei', mp: 9, target: 'allies', cure: ['poison', 'bleed', 'seal'], heal: 40, fx: 'healAll', desc: L('Cures poison, bleeding and sealed points for all.', '为全队解毒、止血、解穴。') },
  // Mo
  plumDarts: { name: L('Plum-Blossom Darts', '梅花镖'), style: 'hidden', mp: 5, power: 55, hits: 3, target: 'randEnemies', fx: 'darts', desc: L('Three darts at random foes.', '三枚飞镖，随机打向敌人。') },
  venomNeedle: { name: L('Green Hornet Needle', '青蜂针'), style: 'hidden', mp: 6, power: 85, target: 'enemy', status: { st: 'poison', ch: 0.85, t: 3 }, fx: 'needle', desc: L('Poisons the target.', '令目标中毒。') },
  smokeStep: { name: L('Smoke Vanish', '烟遁'), style: 'qinggong', mp: 8, target: 'allies', buff: { st: 'evade', t: 3, v: 22 }, fx: 'smoke', desc: L('Qinggong. Raises everyone\'s evasion.', '轻功。全队闪避提升。') },
  tendonCut: { name: L('Tendon-Cutting Blade', '断筋刃'), style: 'hidden', mp: 9, power: 120, target: 'enemy', status: { st: 'bleed', ch: 0.9, t: 3 }, fx: 'slash', desc: L('Causes bleeding.', '令目标流血。') },
  starRain: { name: L('Sky Full of Stars', '满天星雨'), style: 'hidden', elem: 'yang', mp: 16, power: 62, hits: 2, target: 'enemies', fx: 'darts', desc: L('A storm of darts over every foe, twice.', '漫天暗器，两轮覆盖全体敌人。') },
  // Niu
  mountainStaff: { name: L('Mountain-Splitting Staff', '开山棍'), style: 'staff', elem: 'yang', mp: 6, power: 160, target: 'enemy', fx: 'staff', desc: L('A crushing yang blow.', '刚猛一棍。') },
  ironShirt: { name: L('Iron Shirt', '铁布衫'), style: 'neigong', mp: 6, target: 'self', buff: { st: 'defUp', t: 3, v: 60 }, taunt: 3, fx: 'buff', desc: L('Hardens the body and draws enemy attacks.', '硬功护体，并吸引敌人攻击。') },
  whirlStaff: { name: L('Whirlwind Staff', '风车棍'), style: 'staff', mp: 13, power: 100, target: 'enemies', fx: 'whirl', desc: L('Spinning staff that hits every foe.', '旋棍横扫全体敌人。') },
  thunderShout: { name: L('Heaven-Shaking Shout', '震天喝'), style: 'neigong', mp: 12, target: 'allies', buff: { st: 'atkUp', t: 3, v: 30 }, fx: 'shout', desc: L('Raises the party\'s attack.', '全队攻击提升。') },
  tigerFist: { name: L('Tiger-Taming Fist', '伏虎拳'), style: 'fist', elem: 'yang', mp: 10, power: 195, target: 'enemy', fx: 'palm', desc: L('A heavy yang fist.', '刚猛重拳。') },
  // Han (guest)
  coldStar: { name: L('Cold Star Sword', '寒星剑'), style: 'sword', elem: 'yin', mp: 7, power: 160, target: 'enemy', fx: 'pierce', desc: L('A yin thrust like a falling star.', '阴寒一刺，如寒星坠落。') },
  // Combos: both members act; partner's next turn is delayed.
  twinCurrents: { name: L('Twin Currents', '阴阳双流'), style: 'combo', combo: ['lu', 'su'], mp: 12, partnerMp: 10, power: 330, target: 'enemy', elem: 'both', fx: 'combo', desc: L('Lu + Su. Yin and yang together: always hits weakness.', '陆川 + 苏晚晴。阴阳合流，必中弱点。') },
  fallingStars: { name: L('Stars into the River', '星落江心'), style: 'combo', combo: ['lu', 'mo'], mp: 12, partnerMp: 10, power: 175, target: 'enemies', fx: 'combo', desc: L('Lu + Mo Qi. Blade and darts rain on all foes.', '陆川 + 墨七。剑与暗器齐落，攻击全体。') },
  mountainRiver: { name: L('Mountains and Rivers', '山河一击'), style: 'combo', combo: ['lu', 'niu'], mp: 14, partnerMp: 10, power: 420, target: 'enemy', fx: 'combo', desc: L('Lu + Tie Niu. A blow with the weight of a landscape.', '陆川 + 铁牛。一击挟山河之势。') },
};

// ---------- Enemy skills ----------
export const ESKILLS = {
  e_slash: { name: L('Crescent Slash', '弯月斩'), power: 130, target: 'enemy', fx: 'slash' },
  e_bite: { name: L('Venom Bite', '毒牙'), power: 100, target: 'enemy', status: { st: 'poison', ch: 0.5, t: 3 }, fx: 'bite' },
  e_maul: { name: L('Maul', '撕咬'), power: 120, target: 'enemy', status: { st: 'bleed', ch: 0.35, t: 3 }, fx: 'claw' },
  e_kick: { name: L('Whirl Kick', '旋风腿'), power: 125, target: 'enemy', fx: 'palm' },
  e_club: { name: L('Club Swing', '棒击'), power: 140, target: 'enemy', fx: 'staff' },
  e_venomWhip: { name: L('Venom Whip', '毒蛇鞭'), power: 115, target: 'enemy', status: { st: 'poison', ch: 0.8, t: 3 }, fx: 'whip' },
  e_coil: { name: L('Serpent Coil', '蛇缠身'), target: 'self', buff: { st: 'defUp', t: 2, v: 50 }, fx: 'buff' },
  e_fang: { name: L('Thousand Fangs', '千蛇噬'), power: 85, target: 'enemies', status: { st: 'poison', ch: 0.4, t: 3 }, fx: 'whip' },
  e_spar: { name: L('Sparring Cut', '试剑'), power: 110, target: 'enemy', fx: 'slash' },
  e_ironPalm: { name: L('Iron Mask Palm', '铁面掌'), power: 175, stat: 'nei', target: 'enemy', fx: 'palm' },
  e_sealStrike: { name: L('Pressure-Point Jab', '截脉指'), power: 80, target: 'enemy', status: { st: 'seal', ch: 0.7, t: 2 }, fx: 'needle' },
  e_ironWall: { name: L('Iron Wall', '铁壁'), target: 'self', buff: { st: 'defUp', t: 2, v: 80 }, fx: 'buff' },
  e_quake: { name: L('Ground Breaker', '裂地击'), power: 105, target: 'enemies', fx: 'whirl' },
  e_dart: { name: L('Poison Dart', '毒镖'), power: 95, target: 'enemy', status: { st: 'poison', ch: 0.55, t: 3 }, fx: 'darts' },
  e_steal: { name: L('Quick Jab', '快手'), power: 90, hits: 2, target: 'enemy', fx: 'darts' },
  e_spores: { name: L('Toxic Dust', '毒粉'), power: 55, target: 'enemies', status: { st: 'poison', ch: 0.45, t: 3 }, fx: 'smoke' },
  e_needleRain: { name: L('Nightshade Rain', '夜萝针雨'), power: 75, target: 'enemies', status: { st: 'poison', ch: 0.6, t: 3 }, fx: 'darts' },
  e_charm: { name: L('Silk Strangle', '缠丝'), power: 120, stat: 'nei', target: 'enemy', status: { st: 'seal', ch: 0.55, t: 2 }, fx: 'whip' },
  e_mend: { name: L('Herbal Mending', '草药疗伤'), heal: 160, target: 'allyEnemy', fx: 'heal' },
  e_howl: { name: L('Pack Howl', '群狼嚎'), target: 'allEnemiesSide', buff: { st: 'atkUp', t: 3, v: 30 }, fx: 'shout' },
  e_wolfFang: { name: L('Sand Wolf Fang', '沙狼牙'), power: 150, target: 'enemy', status: { st: 'bleed', ch: 0.7, t: 3 }, fx: 'claw' },
  e_sandstorm: { name: L('Sandstorm Saber', '黄沙刀'), power: 95, target: 'enemies', fx: 'sweep' },
  e_arrow: { name: L('Arrow Volley', '乱箭'), power: 70, hits: 2, target: 'randEnemies', fx: 'darts' },
  e_sting: { name: L('Tail Sting', '毒尾'), power: 130, target: 'enemy', status: { st: 'poison', ch: 0.7, t: 3 }, fx: 'needle' },
  e_bronze: { name: L('Bronze Fist', '铜拳'), power: 150, target: 'enemy', fx: 'palm' },
  e_whiteCounter: { name: L('Snow-White Riposte', '白雪回锋'), power: 170, target: 'enemy', fx: 'slash3' },
  e_bloodMoon: { name: L('Blood Moon Blade', '血月刀'), power: 150, target: 'enemy', status: { st: 'bleed', ch: 0.7, t: 3 }, fx: 'slash' },
  e_bloodWave: { name: L('Crimson Tide', '赤潮'), power: 100, target: 'enemies', status: { st: 'bleed', ch: 0.4, t: 3 }, fx: 'moon' },
  e_eclipseSword: { name: L('Eclipse Sword', '蚀月剑'), power: 165, stat: 'nei', elem: 'yin', target: 'enemy', fx: 'pierce' },
  e_drain: { name: L('Moon-Eating Palm', '噬月掌'), power: 140, stat: 'nei', elem: 'yin', target: 'enemy', drain: 0.5, fx: 'moon' },
  e_eclipse: { name: L('Total Eclipse', '天狗食月'), power: 120, stat: 'nei', elem: 'yin', target: 'enemies', status: { st: 'seal', ch: 0.35, t: 2 }, fx: 'moon' },
  e_shadow: { name: L('Shade Step', '影步'), target: 'self', buff: { st: 'evade', t: 2, v: 40 }, fx: 'smoke' },
  e_darkHeal: { name: L('Moon Rite', '月祭'), heal: 220, target: 'allyEnemy', fx: 'heal' },
  e_wave: { name: L('Old River Wave', '老河浪'), power: 140, target: 'enemies', fx: 'sweep' },
  e_hook: { name: L('Fishing Hook', '钓线'), power: 230, target: 'enemy', status: { st: 'seal', ch: 0.5, t: 2 }, fx: 'whip' },
};

// ---------- Items ----------
export const ITEMS = {
  salve: { name: L('Wound Salve', '金创药'), kind: 'med', price: 30, heal: 110, target: 'ally', desc: L('Restores 110 HP.', '回复110点气血。') },
  elixir: { name: L('Life-Binding Pill', '续命丹'), kind: 'med', price: 120, heal: 360, target: 'ally', desc: L('Restores 360 HP.', '回复360点气血。') },
  qiPill: { name: L('Qi Pill', '回气丹'), kind: 'med', price: 45, mp: 30, target: 'ally', desc: L('Restores 30 内力.', '回复30点内力。') },
  qiPill2: { name: L('Spirit Pill', '凝神丹'), kind: 'med', price: 140, mp: 90, target: 'ally', desc: L('Restores 90 内力.', '回复90点内力。') },
  antidote: { name: L('Antidote Powder', '解毒散'), kind: 'med', price: 20, cure: ['poison'], target: 'ally', desc: L('Cures poison.', '解除中毒。') },
  mend: { name: L('Blood-Mending Paste', '活血膏'), kind: 'med', price: 25, cure: ['bleed', 'seal'], target: 'ally', desc: L('Cures bleeding and sealed points.', '止血并解开穴道。') },
  incense: { name: L('Soul-Return Incense', '还魂香'), kind: 'med', price: 160, revive: 0.5, target: 'fallen', desc: L('Revives a fallen ally with half HP.', '令倒下的同伴以半数气血复苏。') },
  thunder: { name: L('Thunder Pellet', '霹雳火弹'), kind: 'med', price: 70, dmg: 90, target: 'enemies', desc: L('Explodes for 90 damage on all foes.', '爆炸，对全体敌人造成90点伤害。') },
  rootPill: { name: L('Origin Pill', '培元丹'), kind: 'med', price: 600, point: 1, target: 'ally', field: true, desc: L('Grants 1 内功 point.', '获得1点内功点数。') },
  // manuals
  m_mist: { name: L('Manual: Misty Wave Sweep', '秘籍·烟波剑谱'), kind: 'manual', price: 260, teach: 'mistSweep', who: ['lu'], desc: L('Teaches Lu Chuan "Misty Wave Sweep".', '陆川可习得「烟波横扫」。') },
  m_pierce: { name: L('Manual: Moon-Splitting Line', '秘籍·破月剑谱'), kind: 'manual', price: 700, teach: 'pierceMoon', who: ['lu'], desc: L('Teaches Lu Chuan "Moon-Splitting Line".', '陆川可习得「破月一线」。') },
  m_seal: { name: L('Manual: Acupoint Strike', '秘籍·点穴手'), kind: 'manual', price: 220, teach: 'sealPoint', who: ['su'], desc: L('Teaches Su Wanqing "Acupoint Strike".', '苏晚晴可习得「点穴手」。') },
  m_tide: { name: L('Manual: Moon-Tide Palm', '秘籍·月潮掌谱'), kind: 'manual', price: 480, teach: 'moonTide', who: ['su'], desc: L('Teaches Su Wanqing "Moon-Tide Palm".', '苏晚晴可习得「月潮掌」。') },
  m_clear: { name: L('Manual: Clear-Heart Mantra', '秘籍·清心咒'), kind: 'manual', price: 380, teach: 'clearHeart', who: ['su'], desc: L('Teaches Su Wanqing "Clear-Heart Mantra".', '苏晚晴可习得「清心咒」。') },
  m_tendon: { name: L('Manual: Tendon-Cutting Blade', '秘籍·断筋刃诀'), kind: 'manual', price: 420, teach: 'tendonCut', who: ['mo'], desc: L('Teaches Mo Qi "Tendon-Cutting Blade".', '墨七可习得「断筋刃」。') },
  m_stars: { name: L('Manual: Sky Full of Stars', '秘籍·满天星雨图'), kind: 'manual', price: 760, teach: 'starRain', who: ['mo'], desc: L('Teaches Mo Qi "Sky Full of Stars".', '墨七可习得「满天星雨」。') },
  m_whirl: { name: L('Manual: Whirlwind Staff', '秘籍·风车棍法'), kind: 'manual', price: 520, teach: 'whirlStaff', who: ['niu'], desc: L('Teaches Tie Niu "Whirlwind Staff".', '铁牛可习得「风车棍」。') },
  m_shout: { name: L('Manual: Heaven-Shaking Shout', '秘籍·震天喝'), kind: 'manual', price: 640, teach: 'thunderShout', who: ['niu'], desc: L('Teaches Tie Niu "Heaven-Shaking Shout".', '铁牛可习得「震天喝」。') },
  // key items
  k_letter: { name: L('Sealed Letter', '密封信函'), kind: 'key', desc: L('He Bo\'s letter for Master Yun of Cloudridge.', '何伯写给云岭云掌门的密信。') },
  k_jade: { name: L('Nine Rivers Jade', '九川玉牌'), kind: 'key', desc: L('A token carved with nine winding rivers. Warm to the touch.', '刻着九条蜿蜒河流的玉牌，触手生温。') },
  k_bamboo: { name: L('Thousand-Year Bamboo Heart', '千年竹心'), kind: 'key', desc: L('A green core that smells of rain. Cures the worst poisons.', '散发雨水气息的青色竹心，能解奇毒。') },
  k_ledger: { name: L('Bandit Ledger', '沙狼账簿'), kind: 'key', desc: L('Payments from the Eclipse Moon Cult, stamped with a jade tassel.', '蚀月教的付款记录，盖着一枚玉穗印。') },
  k_pass: { name: L('Tournament Token', '论剑令'), kind: 'key', desc: L('Entry token for the Nine Rivers Tournament.', '九川论剑大会的参赛令牌。') },
  q_hairpin: { name: L('Silver Hairpin', '银发簪'), kind: 'key', desc: L('Grandma Lin\'s hairpin. Found in the reeds.', '林婆婆的发簪，在芦苇里找到的。') },
  q_wine: { name: L('Jar of Osmanthus Wine', '桂花酒'), kind: 'key', desc: L('For the ferryman.', '给船夫的酒。') },
  q_lotus: { name: L('Snow Lotus', '雪莲'), kind: 'key', desc: L('A rare flower from the back peak.', '后山稀有的花。') },
  q_ink: { name: L('Pine Soot Ink', '松烟墨'), kind: 'key', desc: L('Fine ink for the calligrapher.', '给书法家的好墨。') },
  q_bell: { name: L('Camel Bell', '驼铃'), kind: 'key', desc: L('A brass bell with a red tassel.', '系着红穗的铜铃。') },
};

// ---------- Equipment ----------
export const EQUIP = {
  // swords (Lu, Han)
  woodSword: { name: L('Wooden Sword', '木剑'), slot: 'weapon', kind: 'sword', price: 0, atk: 3 },
  steelSword: { name: L('Blue Steel Sword', '青钢剑'), slot: 'weapon', kind: 'sword', price: 150, atk: 8 },
  autumnSword: { name: L('Autumn Water Sword', '秋水剑'), slot: 'weapon', kind: 'sword', price: 480, atk: 15 },
  coldRiver: { name: L('Cold River Sword', '寒江剑'), slot: 'weapon', kind: 'sword', price: 1100, atk: 24, spd: 1 },
  ninefoldSword: { name: L('Nine Rivers Blade', '九川古剑'), slot: 'weapon', kind: 'sword', price: 0, atk: 34, nei: 6, spd: 2 },
  // fans (Su)
  bambooFan: { name: L('Bamboo Fan', '竹扇'), slot: 'weapon', kind: 'fan', price: 0, atk: 2, nei: 3 },
  silkFan: { name: L('Plain Silk Fan', '素绢扇'), slot: 'weapon', kind: 'fan', price: 170, atk: 4, nei: 7 },
  jadeFan: { name: L('Frost Jade Fan', '寒玉扇'), slot: 'weapon', kind: 'fan', price: 520, atk: 8, nei: 13 },
  moonFan: { name: L('Moonlight Fan', '月华扇'), slot: 'weapon', kind: 'fan', price: 1150, atk: 12, nei: 20, mp: 15 },
  // darts (Mo)
  caltrops: { name: L('Iron Caltrops', '铁蒺藜'), slot: 'weapon', kind: 'darts', price: 0, atk: 9 },
  willowKnives: { name: L('Willow-Leaf Knives', '柳叶飞刀'), slot: 'weapon', kind: 'darts', price: 540, atk: 15, spd: 1 },
  meteorDarts: { name: L('Meteor Darts', '流星镖'), slot: 'weapon', kind: 'darts', price: 1150, atk: 24, spd: 2 },
  // staves (Niu)
  dateStaff: { name: L('Jujube Staff', '枣木棍'), slot: 'weapon', kind: 'staff', price: 0, atk: 11 },
  bronzeStaff: { name: L('Bronze Staff', '熟铜棍'), slot: 'weapon', kind: 'staff', price: 560, atk: 18 },
  goldStaff: { name: L('Black-Gold Staff', '乌金棍'), slot: 'weapon', kind: 'staff', price: 1200, atk: 27, def: 3 },
  // armour (anyone)
  cloth: { name: L('Traveller\'s Robe', '行脚布衣'), slot: 'armor', price: 0, def: 2 },
  leather: { name: L('Leather Vest', '皮甲'), slot: 'armor', price: 120, def: 5 },
  softMail: { name: L('Soft Mail', '软甲'), slot: 'armor', price: 360, def: 9 },
  chainMail: { name: L('Chain Robe', '锁子袍'), slot: 'armor', price: 780, def: 14, hp: 30 },
  goldSilk: { name: L('Gold-Silk Vest', '金丝甲'), slot: 'armor', price: 1500, def: 20, hp: 60 },
  // accessories
  amulet: { name: L('Peace Amulet', '平安符'), slot: 'acc', price: 90, hp: 40 },
  jadePendant: { name: L('Jade Pendant', '玉佩'), slot: 'acc', price: 160, mp: 15 },
  windSash: { name: L('Wind Sash', '疾风带'), slot: 'acc', price: 320, spd: 3, eva: 4 },
  ironRing: { name: L('Iron Ring', '铁指环'), slot: 'acc', price: 300, atk: 5 },
  antidoteBead: { name: L('Antidote Bead', '辟毒珠'), slot: 'acc', price: 420, immune: ['poison'], def: 2 },
  clearBell: { name: L('Clear-Heart Bell', '清心铃'), slot: 'acc', price: 520, immune: ['seal'], nei: 4 },
  riverCharm: { name: L('Nine-River Charm', '九川护符'), slot: 'acc', price: 0, hp: 80, mp: 20, atk: 4, nei: 4 },
};

// ---------- Enemies ----------
// look.k: 'human' uses the character builder; others are beast builders.
const H = (robe, trim, hs = 'topknot', weapon = 'sword', extra = {}) => ({ k: 'human', skin: '#d9a982', hair: '#151213', hs, robe, trim, belt: '#2a2020', pants: '#2a2a2a', weapon, ...extra });
export const ENEMIES = {
  ruffian: { name: L('Masked Ruffian', '蒙面恶徒'), hp: 52, atk: 13, def: 3, nei: 6, spd: 8, eva: 2, xp: 18, gold: 10, skills: [['e_club', 0.2]], look: H('#3a3448', '#2a2418', 'messy', 'staff', { mask: '#c8c8d0' }) },
  thug: { name: L('River Thug', '河匪'), hp: 140, atk: 39, def: 5, nei: 14, spd: 9, eva: 3, xp: 16, gold: 12, skills: [['e_club', 0.3]], look: H('#6b5a3a', '#3a2f20', 'messy', 'staff'), drops: [['salve', 0.25]] },
  dog: { name: L('Wild Dog', '野狗'), hp: 100, atk: 36, def: 3, nei: 6, spd: 14, eva: 8, xp: 13, gold: 4, skills: [['e_maul', 0.3]], look: { k: 'wolf', color: '#8a6a48' } },
  snake: { name: L('Reed Viper', '芦苇蝮蛇'), hp: 110, atk: 36, def: 4, nei: 17, spd: 13, eva: 10, xp: 15, gold: 6, skills: [['e_bite', 0.45]], look: { k: 'snake', color: '#5f7a32' }, drops: [['antidote', 0.25]] },
  grunt: { name: L('Eclipse Grunt', '蚀月喽啰'), elem: 'yin', hp: 190, atk: 48, def: 7, nei: 22, spd: 11, eva: 5, xp: 22, gold: 18, skills: [['e_slash', 0.35]], look: H('#3a2f4a', '#9a90b8', 'topknot', 'sword', { mask: '#c8c8d0' }), drops: [['salve', 0.2]] },
  heishe: { name: L('Hei She, the Black Serpent', '黑蛇'), boss: true, elem: 'yin', hp: 860, atk: 42, def: 12, nei: 30, spd: 16, eva: 6, xp: 170, gold: 220, look: H('#1f2a22', '#5a8a4a', 'long', 'whip', { scale: 1.1, mask: '#2a3a2a' }),
    pattern: ['attack', 'e_venomWhip', 'attack', 'e_coil'],
    phases: [{ below: 0.5, pattern: ['e_venomWhip', 'e_fang', 'attack'], say: L('You little courier... taste the Thousand Fangs!', '小小信差……尝尝千蛇噬！') }], drops: [['antidote', 1]] },
  // ch2
  disciple: { name: L('Cloudridge Disciple', '云岭弟子'), hp: 360, atk: 50, def: 9, nei: 28, spd: 11, eva: 6, xp: 29, gold: 0, skills: [['e_spar', 0.35]], look: H('#dfe6ea', '#7a9ab8', 'topknot', 'sword') },
  wolf: { name: L('Snow Wolf', '雪狼'), hp: 350, atk: 59, def: 7, nei: 11, spd: 15, eva: 9, xp: 31, gold: 8, skills: [['e_maul', 0.35]], look: { k: 'wolf', color: '#d8dde2' } },
  brigand: { name: L('Mountain Brigand', '山贼'), hp: 440, atk: 62, def: 9, nei: 17, spd: 10, eva: 4, xp: 34, gold: 26, skills: [['e_club', 0.35]], look: H('#5a4a30', '#2a2418', 'messy', 'staff', { band: '#8a2a20' }), drops: [['salve', 0.25], ['qiPill', 0.1]] },
  blade: { name: L('Eclipse Blade', '蚀月刀客'), elem: 'yin', hp: 480, atk: 70, def: 10, nei: 28, spd: 12, eva: 6, xp: 41, gold: 30, skills: [['e_slash', 0.4], ['e_sealStrike', 0.15]], look: H('#2e2540', '#b0a6d0', 'topknot', 'sword', { mask: '#c8c8d0' }), drops: [['mend', 0.25]] },
  ironmask: { name: L('Iron Mask Envoy', '铁面使'), boss: true, elem: 'yang', hp: 3300, atk: 74, def: 18, nei: 63, spd: 17, eva: 4, xp: 384, gold: 360, look: H('#3a3030', '#a08a60', 'topknot', 'none', { mask: '#7a7a80', scale: 1.25 }),
    pattern: ['attack', 'e_sealStrike', 'e_ironPalm', 'e_ironWall'],
    phases: [{ below: 0.5, pattern: ['e_quake', 'e_ironPalm', 'e_sealStrike', 'attack'], say: L('Enough. The mask comes off for no one.', '够了。这面具，谁也摘不下来。') }], drops: [['mend', 1], ['qiPill', 1]] },
  // ch3
  viper: { name: L('Bamboo Viper', '竹叶青'), hp: 500, atk: 132, def: 8, nei: 53, spd: 16, eva: 12, xp: 58, gold: 10, skills: [['e_bite', 0.5]], look: { k: 'snake', color: '#6fbf4a' }, drops: [['antidote', 0.3]] },
  monkey: { name: L('Bamboo Monkey', '竹林猕猴'), hp: 480, atk: 121, def: 7, nei: 32, spd: 19, eva: 16, xp: 54, gold: 22, skills: [['e_steal', 0.4]], look: { k: 'monkey', color: '#8a6a40' } },
  moth: { name: L('Ghost-Eye Moth', '鬼眼蛾'), hp: 400, atk: 106, def: 6, nei: 74, spd: 14, eva: 14, xp: 51, gold: 6, skills: [['e_spores', 0.45]], look: { k: 'moth', color: '#7a6aa8' } },
  assassin: { name: L('Green Bamboo Assassin', '青竹刺客'), elem: 'yin', hp: 700, atk: 148, def: 11, nei: 63, spd: 15, eva: 10, xp: 71, gold: 38, skills: [['e_dart', 0.35], ['e_slash', 0.25]], look: H('#2f5a32', '#a8d08a', 'topknot', 'darts', { mask: '#1a2a1a' }), drops: [['salve', 0.25], ['qiPill', 0.15]] },
  moqi_duel: { name: L('Mo Qi', '墨七'), boss: true, elem: 'yang', hp: 2460, atk: 43, def: 12, nei: 20, spd: 24, eva: 18, xp: 374, gold: 120, look: { k: 'char', id: 'mo' },
    pattern: ['e_steal', 'attack', 'e_dart', 'e_shadow'], phases: [{ below: 0.4, pattern: ['e_dart', 'e_steal', 'e_shadow'], say: L('Fine, fine! No more holding back!', '好好好！不让着你们了！') }] },
  maid: { name: L('Nightshade Maid', '夜萝侍女'), elem: 'yin', hp: 550, atk: 78, def: 10, nei: 60, spd: 13, eva: 8, xp: 102, gold: 40, skills: [['e_mend', 0.35], ['e_dart', 0.3]], look: H('#5a3a6a', '#d8b0e0', 'long', 'darts', { female: true }) },
  nightshade: { name: L('Lady Nightshade', '夜萝夫人'), boss: true, elem: 'yin', hp: 4214, atk: 72, def: 15, nei: 77, spd: 22, eva: 10, xp: 884, gold: 600, look: H('#3a1a4a', '#e070b0', 'long', 'fan', { female: true, scale: 1.1 }),
    pattern: ['e_needleRain', 'attack', 'e_charm', 'e_dart'],
    phases: [{ below: 0.5, pattern: ['e_needleRain', 'e_charm', 'e_needleRain', 'e_mend'], say: L('My flowers bloom best on the dying.', '我的花，开在将死之人身上最美。') }], drops: [['qiPill2', 1]] },
  // ch4
  sandwolf: { name: L('Sand Wolf', '沙狼'), hp: 1050, atk: 248, def: 11, nei: 48, spd: 17, eva: 10, xp: 88, gold: 12, skills: [['e_maul', 0.4]], look: { k: 'wolf', color: '#c8a060' } },
  raider: { name: L('Dune Raider', '沙匪'), hp: 1330, atk: 264, def: 13, nei: 64, spd: 12, eva: 6, xp: 104, gold: 46, skills: [['e_sandstorm', 0.25], ['e_slash', 0.2]], look: H('#a8845a', '#5a3a20', 'hat', 'saber', { band: '#a0302a' }), drops: [['salve', 0.3], ['elixir', 0.05]] },
  archer: { name: L('Bandit Archer', '沙匪弓手'), hp: 1050, atk: 240, def: 10, nei: 64, spd: 14, eva: 8, xp: 96, gold: 40, skills: [['e_arrow', 0.45]], look: H('#8a6a4a', '#3a2a1a', 'hat', 'bow') },
  scorpion: { name: L('Giant Scorpion', '巨蝎'), hp: 1820, atk: 272, def: 18, nei: 80, spd: 11, eva: 4, xp: 128, gold: 20, skills: [['e_sting', 0.45]], look: { k: 'scorpion', color: '#7a3a20' }, drops: [['antidote', 0.4]] },
  wolfking: { name: L('Sand Wolf King', '沙狼王'), boss: true, elem: 'yang', hp: 3300, atk: 73, def: 19, nei: 35, spd: 26, eva: 8, xp: 1800, gold: 900, look: H('#6a4a2a', '#d8b070', 'messy', 'saber', { scale: 1.3, band: '#d8c8a0', fur: true }),
    pattern: ['e_wolfFang', 'attack', 'e_howl', 'e_sandstorm'],
    phases: [{ below: 0.5, pattern: ['e_sandstorm', 'e_wolfFang', 'e_howl', 'e_wolfFang'], summon: ['sandwolf'], say: L('Brothers! To me! Leave nothing but bones!', '兄弟们！上！连骨头都别留！') }], drops: [['elixir', 1]] },
  // ch5
  ronin: { name: L('Wandering Blade', '游侠刀客'), hp: 1380, atk: 380, def: 15, nei: 120, spd: 14, eva: 8, xp: 158, gold: 55, skills: [['e_slash', 0.35]], look: H('#5a6a7a', '#2a3a4a', 'hat', 'saber') },
  bronzeA: { name: L('Bronze Fist Elder', '铜拳大哥'), hp: 3720, atk: 448, def: 18, nei: 157, spd: 11, eva: 4, xp: 330, gold: 120, skills: [['e_bronze', 0.45]], look: H('#a07030', '#f0c060', 'bald', 'none', { scale: 1.15 }) },
  bronzeB: { name: L('Bronze Fist Younger', '铜拳二弟'), hp: 3360, atk: 426, def: 16, nei: 157, spd: 13, eva: 6, xp: 330, gold: 120, skills: [['e_bronze', 0.35], ['e_kick', 0.3]], look: H('#a07030', '#f0c060', 'bald', 'none', { scale: 1.05 }) },
  baiyi: { name: L('Bai Yi, White-Robed Swordsman', '白衣剑客 白屹'), boss: true, hp: 7180, atk: 242, def: 18, nei: 116, spd: 32, eva: 14, xp: 1050, gold: 400, look: H('#f4f4f0', '#a0a8b0', 'long', 'sword', { scale: 1.05 }),
    pattern: ['attack', 'e_whiteCounter', 'e_shadow', 'e_whiteCounter'], phases: [{ below: 0.4, pattern: ['e_whiteCounter', 'attack', 'e_whiteCounter'], say: L('Good. Now I fight seriously.', '好。现在我认真了。') }] },
  bloodmoon: { name: L('Blood Moon Envoy', '血月使'), boss: true, elem: 'yin', hp: 9230, atk: 202, def: 20, nei: 126, spd: 29, eva: 8, xp: 1350, gold: 500, look: H('#5a1018', '#e04040', 'long', 'saber', { mask: '#c03030', scale: 1.15 }),
    pattern: ['e_bloodMoon', 'attack', 'e_bloodWave', 'e_shadow'], phases: [{ below: 0.5, pattern: ['e_bloodWave', 'e_bloodMoon', 'e_bloodMoon', 'e_darkHeal'], say: L('The moon drinks tonight!', '今夜，月亮要饮血！') }] },
  han_t: { name: L('Han Qing', '韩青'), boss: true, elem: 'yin', hp: 6610, atk: 240, def: 20, nei: 182, spd: 31, eva: 10, xp: 1350, gold: 0, look: { k: 'char', id: 'han' },
    pattern: ['e_eclipseSword', 'attack', 'e_drain', 'e_eclipseSword', 'e_shadow'], phases: [{ below: 0.5, pattern: ['e_eclipse', 'e_eclipseSword', 'e_drain'], say: L('Do you know what it is to have your meridians burn every night?', '你可知经脉夜夜如焚是什么滋味？') }] },
  moonguard: { name: L('Moon Palace Guard', '月宫卫'), elem: 'yin', hp: 1800, atk: 440, def: 19, nei: 180, spd: 13, eva: 6, xp: 202, gold: 60, skills: [['e_slash', 0.3], ['e_ironWall', 0.1]], look: H('#2a2440', '#c0c4e0', 'topknot', 'saber', { mask: '#e0e0f0' }), drops: [['salve', 0.3], ['elixir', 0.08]] },
  shade: { name: L('Shade Assassin', '影刺'), elem: 'yin', hp: 1380, atk: 460, def: 14, nei: 180, spd: 20, eva: 16, xp: 192, gold: 70, skills: [['e_dart', 0.3], ['e_shadow', 0.15]], look: H('#16141e', '#6a5a8a', 'topknot', 'darts', { mask: '#16141e' }), drops: [['qiPill', 0.25]] },
  priest: { name: L('Eclipse Priest', '蚀月祭司'), elem: 'yin', hp: 1560, atk: 360, def: 14, nei: 320, spd: 12, eva: 6, xp: 206, gold: 80, skills: [['e_darkHeal', 0.35], ['e_drain', 0.3]], look: H('#3a2a5a', '#e0d0a0', 'hat', 'fan'), drops: [['qiPill2', 0.15]] },
  han_e: { name: L('Han Qing, Eclipsed', '韩青·蚀月'), boss: true, elem: 'yin', hp: 7700, atk: 167, def: 22, nei: 136, spd: 34, eva: 10, xp: 1950, gold: 0, look: { k: 'char', id: 'han', glow: '#8060ff' },
    pattern: ['e_eclipseSword', 'e_drain', 'e_eclipse', 'attack', 'e_shadow'], phases: [{ below: 0.5, pattern: ['e_eclipse', 'e_drain', 'e_eclipseSword', 'e_eclipseSword'], say: L('The moon eats... and I am still hungry!', '月在吞噬……而我仍然饥渴！') }] },
  yue: { name: L('Yue Wuxiang, Moon Without Face', '月无相'), boss: true, elem: 'yin', hp: 8910, atk: 268, def: 24, nei: 231, spd: 36, eva: 10, xp: 0, gold: 0, look: H('#231a33', '#c8cce0', 'long', 'sword', { hair: '#e8e8f0', mask: '#e0e4f0', scale: 1.25 }),
    pattern: ['e_eclipseSword', 'e_eclipse', 'attack', 'e_drain', 'e_shadow'],
    phases: [
      { below: 0.66, pattern: ['e_eclipse', 'e_drain', 'e_eclipseSword', 'e_darkHeal'], say: L('The Record was never yours. It was always the moon\'s.', '剑录从来不属于你。它一直属于月亮。') },
      { below: 0.33, pattern: ['e_eclipse', 'e_eclipseSword', 'e_eclipse', 'e_drain'], say: L('Fifteen years ago your parents knelt here too.', '十五年前，你的父母也跪在这里。') },
    ] },
  yue_duel: { name: L('Yue Wuxiang', '月无相'), boss: true, elem: 'yin', hp: 3860, atk: 138, def: 22, nei: 114, spd: 26, eva: 8, xp: 0, gold: 0, look: H('#231a33', '#c8cce0', 'long', 'sword', { hair: '#e8e8f0', scale: 1.25 }),
    pattern: ['e_eclipseSword', 'attack', 'e_drain', 'e_eclipseSword'], phases: [] },
  fisher: { name: L('The Nameless Fisherman', '无名老渔翁'), boss: true, hp: 12960, atk: 365, def: 28, nei: 331, spd: 44, eva: 14, xp: 3000, gold: 3000, look: H('#7a7a6a', '#d8d0b0', 'hat', 'staff', { hair: '#e0e0e0', scale: 1.0 }),
    pattern: ['e_hook', 'e_wave', 'attack', 'e_shadow', 'e_wave'], phases: [{ below: 0.5, pattern: ['e_wave', 'e_hook', 'e_wave', 'e_hook'], say: L('Hah! The river remembers your father\'s sword.', '哈！这条河还记得你父亲的剑。') }], drops: [['riverCharm', 1]] },
};

// ---------- Encounter tables ----------
export const AREAS = {
  river: { troops: [['thug', 'thug'], ['dog', 'dog'], ['snake', 'thug'], ['dog', 'snake']], stage: 'river' },
  reed: { troops: [['grunt', 'snake'], ['grunt', 'thug'], ['snake', 'snake', 'thug'], ['grunt', 'dog']], stage: 'reed' },
  mtn: { troops: [['wolf', 'wolf'], ['brigand', 'brigand'], ['wolf', 'brigand']], stage: 'snow' },
  peak: { troops: [['wolf', 'wolf', 'wolf'], ['blade', 'brigand'], ['blade', 'wolf']], stage: 'snow' },
  bamboo: { troops: [['viper', 'monkey'], ['assassin', 'viper'], ['moth', 'moth', 'viper'], ['monkey', 'moth', 'assassin']], stage: 'bamboo' },
  desert: { troops: [['sandwolf', 'sandwolf'], ['raider', 'archer'], ['scorpion', 'sandwolf'], ['raider', 'raider']], stage: 'desert' },
  den: { troops: [['raider', 'raider', 'archer'], ['scorpion', 'sandwolf'], ['sandwolf', 'sandwolf', 'raider']], stage: 'cave' },
  capital: { troops: [['ronin', 'ronin'], ['ronin', 'shade']], stage: 'road' },
  palace: { troops: [['moonguard', 'priest'], ['shade', 'shade', 'moonguard'], ['moonguard', 'moonguard', 'priest']], stage: 'palace' },
};

// ---------- 内功 cultivation tree (same shape for everyone) ----------
export const TREE = [
  { id: 'c1', branch: 0, tier: 1, cost: 1, name: L('Small Circulation', '小周天'), bonus: { hp: 45 }, desc: L('+45 max HP', '气血上限 +45') },
  { id: 'c2', branch: 0, tier: 2, cost: 2, req: 'c1', name: L('Great Circulation', '大周天'), bonus: { mp: 18, hp: 40 }, desc: L('+18 内力, +40 HP', '内力 +18，气血 +40') },
  { id: 'c3', branch: 0, tier: 3, cost: 3, req: 'c2', name: L('Endless Spring', '生生不息'), bonus: { regen: 3, hp: 60 }, desc: L('Recover 3 内力 each turn, +60 HP', '每回合回复3点内力，气血 +60') },
  { id: 'f1', branch: 1, tier: 1, cost: 1, name: L('Rooted Stance', '马步扎根'), bonus: { atk: 4, nei: 3 }, desc: L('+4 attack, +3 inner power', '攻击 +4，内劲 +3') },
  { id: 'f2', branch: 1, tier: 2, cost: 2, req: 'f1', name: L('Hidden Edge', '藏锋'), bonus: { crit: 0.08, def: 4 }, desc: L('+8% critical, +4 defence', '暴击 +8%，防御 +4') },
  { id: 'f3', branch: 1, tier: 3, cost: 3, req: 'f2', name: L('Iron and Water', '刚柔并济'), bonus: { atk: 9, nei: 9 }, desc: L('+9 attack and inner power', '攻击、内劲 +9') },
  { id: 'b1', branch: 2, tier: 1, cost: 1, name: L('Light Breath', '轻息'), bonus: { spd: 2 }, desc: L('+2 speed', '速度 +2') },
  { id: 'b2', branch: 2, tier: 2, cost: 2, req: 'b1', name: L('Floating Reed', '浮苇'), bonus: { eva: 6, spd: 1 }, desc: L('+6 evasion, +1 speed', '闪避 +6，速度 +1') },
  { id: 'b3', branch: 2, tier: 3, cost: 3, req: 'b2', name: L('Wind Over Water', '风行水上'), bonus: { spd: 3, firstEvade: 1 }, desc: L('+3 speed; start battles evasive', '速度 +3；开战时闪避提升') },
  { id: 'cap', branch: 1, tier: 4, cost: 4, reqAll: 2, name: L('Return to Origin', '归元'), bonus: { pct: 0.1 }, desc: L('+10% to all stats (needs two tier-3 arts)', '全属性 +10%（需两项第三层心法）') },
];
export const BRANCHES = [L('Circulation', '周天'), L('Force', '刚劲'), L('Breath', '灵息')];

export const XP_NEXT = (lv) => 6 * lv * lv + 8 * lv;
export const SKILL_LV = [0, 6, 16, 32, 56]; // uses needed for lv1..5
export const STATUS_NAMES = {
  poison: L('Poison', '中毒'), bleed: L('Bleeding', '流血'), seal: L('Sealed', '封穴'),
  guard: L('Guard', '防御'), evade: L('Evasive', '身轻'), atkUp: L('Attack up', '攻击提升'), defUp: L('Defence up', '防御提升'), taunt: L('Provoke', '挑衅'),
};
export const STYLE_NAMES = {
  sword: L('Sword', '剑法'), palm: L('Palm', '掌法'), fist: L('Fist', '拳法'), staff: L('Staff', '棍法'), hidden: L('Hidden weapon', '暗器'),
  qinggong: L('Qinggong', '轻功'), neigong: L('Inner art', '内功'), combo: L('Combo', '合击'),
};
export const ELEM_NAMES = { yin: L('Yin', '阴'), yang: L('Yang', '阳'), both: L('Yin-Yang', '阴阳') };
