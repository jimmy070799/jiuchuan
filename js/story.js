// Story, NPC dialogue, quests, shops. Scripts are async functions over the game API (G).
import { L } from './i18n.js';
import { IN } from './input.js';

export const CHAPTERS = [
  null,
  { title: L('Chapter One · A Letter at the Ferry', '第一章 · 渡口来信') },
  { title: L('Chapter Two · Snow on Cloudridge', '第二章 · 云岭雪') },
  { title: L('Chapter Three · Lost in the Bamboo Sea', '第三章 · 竹海迷踪') },
  { title: L('Chapter Four · The Lonely Pass', '第四章 · 黄沙孤关') },
  { title: L('Chapter Five · The Nine Rivers Tournament', '第五章 · 九川论剑') },
];

export const SPEAKERS = {
  lu: { name: L('Lu Chuan', '陆川'), char: 'lu' }, su: { name: L('Su Wanqing', '苏晚晴'), char: 'su' }, mo: { name: L('Mo Qi', '墨七'), char: 'mo' },
  niu: { name: L('Tie Niu', '铁牛'), char: 'niu' }, han: { name: L('Han Qing', '韩青'), char: 'han' },
  hebo: { name: L('Old He', '何伯'), npc: 'hebo' }, yun: { name: L('Master Yun Heting', '云鹤亭'), npc: 'yun' },
  ferry: { name: L('Ferryman Zhou', '周老大'), npc: 'ferryman' }, lin: { name: L('Grandma Lin', '林婆婆'), npc: 'granny' },
  tea: { name: L('Teahouse Bao', '茶馆老鲍'), npc: 'teaman' }, scholar: { name: L('Scholar Wen', '温秀才'), npc: 'scholar' }, girl: { name: L('Ah Hua', '阿花'), npc: 'girl' },
  kid: { name: L('Child', '小孩'), npc: 'kid' }, xiaoman: { name: L('Little Man', '周小满'), npc: 'kid' },
  heishe: { name: L('Hei She', '黑蛇'), enemy: 'heishe' }, grunt: { name: L('Masked Thug', '蒙面人'), enemy: 'grunt' },
  disciple: { name: L('Gate Disciple', '守门弟子'), npc: 'disciple' }, cook: { name: L('Brother Cook', '伙房师兄'), npc: 'cook' },
  ironmask: { name: L('Iron Mask', '铁面使'), enemy: 'ironmask' }, qiao: { name: L('Granny Qiao', '乔婆婆'), npc: 'herbalist' },
  xiaoshi: { name: L('Xiaoshi', '小石'), npc: 'kid' }, nightshade: { name: L('Lady Nightshade', '夜萝夫人'), enemy: 'nightshade' },
  captain: { name: L('Captain Gao', '高校尉'), npc: 'captain' }, ayi: { name: L('Caravan Mistress Ayigu', '阿依古'), npc: 'merchant' }, herder: { name: L('Camel Girl Duoduo', '朵朵'), npc: 'girl' },
  wolfking: { name: L('Sand Wolf King', '沙狼王'), enemy: 'wolfking' }, registrar: { name: L('Tournament Registrar', '论剑司仪'), npc: 'official' },
  baiyi: { name: L('Bai Yi', '白屹'), enemy: 'baiyi' }, bloodmoon: { name: L('Blood Moon Envoy', '血月使'), enemy: 'bloodmoon' },
  yue: { name: L('Yue Wuxiang', '月无相'), enemy: 'yue' }, calli: { name: L('Calligrapher Lu Mo', '书家卢墨'), npc: 'scholar2' },
  story: { name: L('Storyteller', '说书人'), npc: 'teaman' }, fisher: { name: L('Old Fisherman', '老渔翁'), npc: 'fisherman' },
  inn: { name: L('Innkeeper', '掌柜'), npc: 'innkeeper' }, shop: { name: L('Shopkeeper', '店家'), npc: 'auntie' }, smith: { name: L('Smith', '铁匠'), npc: 'smith' },
  guard: { name: L('Guard', '守卫'), npc: 'captain' }, villager: { name: L('Villager', '村民'), npc: 'villager' },
};

export const SHOPS = {
  shop_qx_goods: ['salve', 'antidote', 'qiPill', 'mend'],
  shop_qx_arms: ['steelSword', 'silkFan', 'leather', 'amulet'],
  shop_cr_goods: ['salve', 'antidote', 'qiPill', 'mend', 'incense', 'm_seal'],
  shop_cr_arms: ['steelSword', 'silkFan', 'leather', 'softMail', 'amulet', 'jadePendant'],
  shop_zx_goods: ['salve', 'antidote', 'qiPill', 'mend', 'incense', 'thunder', 'm_mist', 'm_seal'],
  shop_zx_arms: ['autumnSword', 'jadeFan', 'willowKnives', 'softMail', 'ironRing', 'antidoteBead'],
  shop_hs_goods: ['salve', 'elixir', 'qiPill', 'antidote', 'mend', 'incense', 'thunder', 'm_tide', 'm_tendon', 'm_whirl', 'm_clear'],
  shop_hs_arms: ['autumnSword', 'bronzeStaff', 'willowKnives', 'jadeFan', 'chainMail', 'windSash', 'clearBell'],
  shop_cp_goods: ['salve', 'elixir', 'qiPill', 'qiPill2', 'antidote', 'mend', 'incense', 'thunder'],
  shop_cp_books: ['m_pierce', 'm_stars', 'm_shout', 'm_tide', 'm_whirl', 'rootPill'],
  shop_cp_arms: ['coldRiver', 'moonFan', 'meteorDarts', 'goldStaff', 'chainMail', 'goldSilk', 'windSash', 'ironRing', 'antidoteBead', 'clearBell'],
};
export const INNS = { inn_qx: 10, inn_cr: 0, inn_zx: 20, inn_hs: 40, inn_cp: 60 };

export const QUESTS = {
  q_letters: { name: L('Three Letters', '三封信'), desc: L('Deliver letters to Teahouse Bao, Scholar Wen and little Ah Hua.', '把信送给茶馆老鲍、温秀才和小阿花。') },
  q_hairpin: { name: L('Grandma Lin\'s Hairpin', '林婆婆的发簪'), desc: L('Find the silver hairpin lost in the Reed Marsh.', '在芦苇荡找回丢失的银发簪。') },
  q_lotus: { name: L('A Snow Lotus for the Cook', '伙房的雪莲'), desc: L('Bring a snow lotus from the Back Peak to the Cloudridge cook.', '从后山带一朵雪莲给云岭伙房师兄。') },
  q_grandson: { name: L('The Lost Grandson', '走失的孙儿'), desc: L('Find Granny Qiao\'s grandson Xiaoshi in the Bamboo Sea.', '在竹海里找到乔婆婆的孙子小石。') },
  q_ink: { name: L('Pine Soot Ink', '松烟墨'), desc: L('The calligrapher in the capital wants pine-soot ink from the Bamboo Sea.', '京城书家想要竹海里的松烟墨。') },
  q_bell: { name: L('The Camel Bell', '驼铃'), desc: L('Duoduo\'s camel bell was taken to the Sand Wolf Den.', '朵朵的驼铃被抢到了沙狼寨。') },
  q_fisher: { name: L('The Nameless Fisherman', '无名老渔翁'), desc: L('An old man at the Qingxi dock wants to test your sword.', '青溪渡口的老人想试试你的剑。') },
};

// Objective shown in the HUD and menu, and used by the play-test.
export function objective(s) {
  const f = s.flags;
  const o = (en, zh, map, target) => ({ text: L(en, zh), map, target });
  if (s.cleared) return o('Wander the jianghu. (The story is complete.)', '逍遥江湖。（主线已完成）', null);
  if (!f.lettersDone) {
    const n = ['l_tea', 'l_scholar', 'l_girl'].filter((k) => f[k]).length;
    const next = !f.l_tea ? 'tea' : !f.l_scholar ? 'scholar' : 'girl';
    return o(`Deliver the letters around town (${n}/3).`, `在镇上送信（${n}/3）。`, 'qingxi', next);
  }
  if (!f.attack) return o('Report back to Old He at the post station.', '回驿站向何伯复命。', 'qingxi', 'hebo');
  if (!f.ferryTalk) return o('Ask Ferryman Zhou at the dock about a boat north.', '去码头找周老大打听北上的船。', 'qingxi', 'ferryman');
  if (!f.heishe) return o('Free the ferry from the cult in the Reed Marsh (east of town).', '去镇东的芦苇荡，从蚀月教手里夺回渡船。', 'reed', 'trigger:reed_boss');
  if (!f.ferry) return o('Return to Ferryman Zhou at Qingxi.', '回青溪渡找周老大。', 'qingxi', 'ferryman');
  if (!f.gate) return o('Cross the river and climb to Cloudridge in the north.', '渡河北上，前往云岭。', 'cloud', 'gate_d');
  if (!f.raid) return o('Deliver the letter to Master Yun in the great hall.', '把信交给大殿里的云掌门。', 'cloud', 'yun');
  if (!f.ironmask) return o('Chase the masked man up the Back Peak.', '追上后山的蒙面人。', 'peak', 'trigger:peak_boss');
  if (!f.ch3) return o('Return to Master Yun.', '回去见云掌门。', 'cloud', 'yun');
  if (!f.qiao) return o('Find Granny Qiao in Zhuxi Village (south-west, past Qingxi).', '去西南的竹溪村找乔婆婆（经青溪渡）。', 'zhuxi', 'qiao');
  if (!f.moqi) return o('Track the thief into the Bamboo Sea.', '追踪小偷进入竹海。', 'bamboo', 'trigger:bamboo_mo');
  if (!f.nightshade) return o('Reach Lady Nightshade\'s pavilion deep in the Bamboo Sea.', '深入竹海，找到夜萝夫人的楼阁。', 'bamboo', 'trigger:bamboo_boss');
  if (!f.ch4) return o('Bring the Bamboo Heart to Master Yun at Cloudridge.', '把千年竹心送回云岭交给云掌门。', 'cloud', 'yun');
  if (!f.niuJoined) return o('Head north to Huangsha Pass and find a way through.', '北上黄沙关，设法过关。', 'huangsha', 'niu');
  if (!f.wolfking) return o('Defeat the Sand Wolf King in his den (north-west).', '前往西北的沙狼寨，击败沙狼王。', 'den', 'trigger:den_boss');
  if (!f.passOpen) return o('Show the ledger to Captain Gao at the pass.', '把账簿交给关口的高校尉。', 'huangsha', 'captain');
  if (!f.registered) return o('Register for the tournament in the Capital.', '在京城报名参加论剑大会。', 'capital', 'registrar');
  if (!f.final) {
    const r = !f.r1 ? 1 : !f.r2 ? 2 : !f.r3 ? 3 : 4;
    return o(`Fight in the tournament: round ${r} of 4. (Talk to the registrar.)`, `论剑大会：第${r}轮（共4轮）。（找司仪）`, 'capital', 'registrar');
  }
  if (!f.han_e) return o('Follow Han Qing through the canal sluice into the Moon Palace.', '从运河水闸追入蚀月殿。', 'palace', 'trigger:palace_han');
  return o('Face Yue Wuxiang at the moon altar.', '在月坛前直面月无相。', 'palace', 'trigger:palace_yue');
}

// ---------- shared bits ----------
const say = (G, who, en, zh) => G.say(who, L(en, zh));
async function generic(G, who, lines) { for (const [en, zh] of lines) await say(G, who, en, zh); }

// ---------- intro ----------
export async function intro(G) {
  G.night(true);
  await G.cam({ pos: [30, 16, 44], look: [20, 0, 12], t: 0 });
  await G.fadeIn(1.2);
  await G.narrate(L('The jianghu has nine great rivers. Every swordsman knows the saying:', '江湖有九川。凡是拿剑的人，都听过一句话：'));
  G.cam({ pos: [8, 7, 22], look: [6, 1, 9], t: 4 });
  await G.narrate(L('"Whoever reads the Sword Record of the Nine Rivers will stand above them all."', '“得九川剑录者，可立于九川之上。”'));
  await G.narrate(L('Fifteen years ago, on a night like this, a couple left a baby at the Qingxi post station...', '十五年前，也是这样一个夜晚，一对夫妇把一个婴儿留在了青溪驿站……'));
  await G.narrate(L('...and walked into the river mist. Nobody saw them again.', '……然后走进了江雾里，再也没有回来。'));
  await G.fadeOut(1);
  G.night(false);
  G.camReset();
  await G.chapter(1);
  await G.fadeIn(0.8);
  await say(G, 'hebo', 'Chuan! Up, up! The sun is over the willows and the letters won\'t carry themselves.', '小川！起来起来！太阳都过柳梢了，信可不会自己长腿跑。');
  await say(G, 'lu', 'Coming, Old He! Fastest legs in Qingxi, at your service.', '来了来了，何伯！青溪第一飞毛腿，听候差遣。');
  await say(G, 'hebo', 'Three letters today: Teahouse Bao, Scholar Wen, and little Ah Hua. Then come straight back — I have something to tell you.', '今天三封信：茶馆老鲍、温秀才，还有小阿花。送完直接回来——我有话跟你说。');
  G.quest('q_letters', 'active');
  if (IN.touch) G.toast(L('Tip: Walk with the stick, or tap where you want to go. Ⓐ talks, ☰ opens the menu.', '提示：用摇杆移动，也可直接点地面。Ⓐ 对话，☰ 打开菜单。'), 6);
  else G.toast(L('Tip: Walk with arrows / WASD, or click the ground. Talk with Z / Enter. Menu with X / Esc.', '提示：方向键 / WASD 移动，也可点击地面。Z / 回车 对话，X / Esc 打开菜单。'), 6);
}

async function letter(G, key, who, en, zh, en2, zh2) {
  if (G.has(key)) return generic(G, who, [[en2, zh2]]);
  await say(G, who, en, zh);
  G.flag(key);
  const n = ['l_tea', 'l_scholar', 'l_girl'].filter((k) => G.has(k)).length;
  G.toast(L(`Letter delivered (${n}/3).`, `信已送达（${n}/3）。`));
  if (n === 3) { G.flag('lettersDone'); G.quest('q_letters', 'done'); G.gold(30); }
}

// ---------- NPC talk ----------
export const TALK = {
  async hebo(G) {
    if (!G.has('lettersDone')) return generic(G, 'hebo', [['Letters first, chatter later! Bao, Wen and Ah Hua.', '先送信，再闲聊！老鲍、温秀才、阿花。']]);
    if (G.has('attack')) {
      if (!G.has('ferry')) return generic(G, 'hebo', [['Don\'t worry about me. Old bones mend. Go — Cloudridge, north across the river.', '别管我，老骨头死不了。去吧——过河往北，去云岭。']]);
      return generic(G, 'hebo', [['Whatever you learn up there... you are still my boy, Chuan.', '不管你在外面知道了什么……你永远是我的孩子，小川。']]);
    }
    await say(G, 'hebo', 'Good lad. Sit. Chuan... you are fifteen now. There is something your parents left for you.', '好孩子，坐。小川……你今年十五了。你爹娘留了样东西给你。');
    await say(G, 'lu', 'My parents? You always said you found me in a laundry basket!', '我爹娘？您不是一直说我是从洗衣篮里捡来的吗！');
    await say(G, 'hebo', 'I lied. They were—', '我骗了你。他们是——');
    G.shake(0.6); G.sfx('hit');
    await G.narrate(L('Crash! The door of the post station splinters.', '砰！驿站的大门被一脚踹碎。'));
    G.spawn('thug1', { look: 'grunt', tx: 4, tz: 6.5 }); G.spawn('thug2', { look: 'grunt', tx: 2, tz: 6.5 });
    await G.cam({ pos: [6, 4, 18], look: [6, 1, 11], t: 1.2 });
    await say(G, 'grunt', 'Old man. The jade token. Hand it over and nobody gets wet.', '老头。玉牌交出来，谁也不用下河喂鱼。');
    await say(G, 'lu', 'Hey! This is a post station, not a pawnshop. Out!', '喂！这里是驿站，不是当铺。滚出去！');
    G.camReset();
    const r = await G.battle(['ruffian', 'ruffian'], { tutorial: true, noFlee: true, stage: 'river' });
    if (r !== 'win') return;
    G.despawn('thug1'); G.despawn('thug2');
    await say(G, 'grunt', 'Ugh... the moon will remember this...', '呃……月亮会记住这笔账的……');
    await G.narrate(L('A third thug lunges from behind with a poisoned blade — and is struck down by a flash of white.', '第三个蒙面人从背后举着毒刃扑来——一道白影闪过，他应声倒地。'));
    G.spawn('su_npc', { char: 'su', tx: 6, tz: 6.5 });
    G.sfx('slash'); G.flash(1, 1, 1, 0.6);
    await say(G, 'su', 'Three men against one boy and an old man. The Eclipse Moon Cult has grown bold.', '三个大汉欺负一个少年和一位老人。蚀月教越发猖狂了。');
    await say(G, 'lu', 'Thanks... who are you?', '多谢……你是？');
    await say(G, 'su', 'Su Wanqing, of Cloudridge. I came down the mountain for medicine. Your grandfather is hurt — let me see.', '云岭苏晚晴，下山采药。你爷爷受伤了——让我看看。');
    await say(G, 'hebo', 'Not... my grandson. Chuan. Take this.', '他不是……我孙子。小川，拿着。');
    G.give('k_jade', 1); G.give('k_letter', 1);
    await G.narrate(L('Received the Nine Rivers Jade and a sealed letter.', '获得 九川玉牌 和 一封密信。'));
    await say(G, 'hebo', 'Your parents were Keepers of the Nine Rivers. Take the letter to Master Yun Heting of Cloudridge. He knew them. He will tell you the rest.', '你爹娘是九川的守护人。把信交给云岭的云鹤亭掌门，他认识他们。剩下的，他会告诉你。');
    await say(G, 'su', 'Cloudridge is my sect. I\'ll take you. But the river is the only road north, and those men came by boat.', '云岭正是我的师门，我带你去。不过北上只有水路，那些人是坐船来的。');
    G.despawn('su_npc');
    G.join('su');
    await G.narrate(L('Su Wanqing joined the party!', '苏晚晴 加入了队伍！'));
    G.flag('attack');
    G.toast(L('Tip: In battle, Su can heal with Spring-Return Art. Rest at inns to recover.', '提示：战斗中苏晚晴可以用「回春诀」治疗。在客栈休息可恢复。'));
  },
  async tea(G) { return letter(G, 'l_tea', 'tea', 'A letter for me? From my brother in the capital! "The tournament is coming, the city is full of swords." Hmph, he always exaggerates.', '我的信？京城我兄弟寄来的！“论剑大会将至，满城都是剑客。”哼，他总爱夸张。', 'Tea\'s on the house, courier. Just don\'t spill it on my letters.', '茶管够，小信差。别洒在我的信上就行。'); },
  async scholar(G) { return letter(G, 'l_scholar', 'scholar', 'Ah, my exam results... "Failed. Again." Hm. At least the paper is good quality.', '啊，我的科举成绩……“落第，又一次。”嗯，至少这纸不错。', 'Do you know a rhyme for "failed"? I am writing a very sad poem.', '你知道什么字和“落第”押韵吗？我在写一首很悲伤的诗。'); },
  async girl(G) { return letter(G, 'l_girl', 'girl', 'From Papa! He is guarding caravans in the desert. He says the sand sings at night. I want to hear it!', '是爹爹的信！他在沙漠里给驼队当镖师。他说夜里沙子会唱歌，我也想听！', 'When I grow up I will be a courier too. Faster than you!', '等我长大了也要当信差，比你还快！'); },
  async ferryman(G) {
    if (!G.has('attack')) return generic(G, 'ferry', [['Morning, Chuan. River\'s calm today. Calm rivers make me nervous.', '早啊小川。今天江面很平。江面太平，我心里反而发慌。']]);
    if (!G.has('ferryTalk')) {
      await say(G, 'ferry', 'Cross the river? Hah! Those masked devils took my boat AND my boy Xiaoman. They\'re camped in the Reed Marsh, east of town.', '过河？哈！那帮蒙面鬼抢了我的船，还抓了我儿子小满。他们就扎在镇东的芦苇荡。');
      await say(G, 'su', 'Then we take back both. The cult wants to stop anyone from reaching Cloudridge.', '那就把船和人都抢回来。蚀月教是想截断去云岭的路。');
      await say(G, 'lu', 'Leave it to us, Uncle Zhou.', '交给我们吧，周叔。');
      G.flag('ferryTalk');
      G.toast(L('The Reed Marsh is now marked on the map, east of Qingxi.', '芦苇荡已标在地图上，在青溪渡东边。'));
      return;
    }
    if (!G.has('heishe')) return generic(G, 'ferry', [['Please... bring my Xiaoman home.', '求你们……把小满带回来。']]);
    if (!G.has('ferry')) {
      await say(G, 'ferry', 'Xiaoman! You\'re safe! And my boat! Chuan, from today you ride my ferry free, as often as you like.', '小满！你没事！还有我的船！小川，从今天起，你坐我的船分文不取，想坐几回坐几回。');
      await say(G, 'su', 'Then take us north. Master Yun must read that letter.', '那就送我们北上。师父必须看到那封信。');
      await G.fadeOut(0.8);
      G.flag('ferry'); G.flag('ch2'); G.state.chapter = 2;
      await G.chapter(2);
      await G.warp('world', 31, 13, 0);
      await G.fadeIn(0.8);
      await say(G, 'su', 'Cloudridge is up that valley, to the north. Watch for snow wolves.', '云岭就在北边那条山谷上面。小心雪狼。');
      return;
    }
    return generic(G, 'ferry', [['Need a crossing? Just walk onto the ferry landing on the big road.', '要过河？走到大路上的渡口就行。']]);
  },
  async lin(G) {
    const q = G.questState('q_hairpin');
    if (!q) {
      await say(G, 'lin', 'Young man... I lost my silver hairpin washing clothes in the Reed Marsh. It was my wedding gift.', '小伙子……我在芦苇荡洗衣服时丢了银发簪。那是我出嫁时的嫁妆。');
      if (!G.has('attack')) return generic(G, 'lin', [['But the marsh is no place for a boy. Never mind, never mind.', '不过芦苇荡太危险了，算了算了。']]);
      G.quest('q_hairpin', 'active'); G.flag('q_hairpin'); return;
    }
    if (q === 'active' && G.count('q_hairpin') > 0) {
      G.take('q_hairpin', 1); G.quest('q_hairpin', 'done'); G.give('amulet', 1); G.gold(50);
      await say(G, 'lin', 'My hairpin! Take this amulet, child. It kept my husband safe for forty years.', '我的发簪！孩子，这个平安符你拿着，它保佑了我老伴四十年。');
      return G.toast(L('Received Peace Amulet and 50 coins.', '获得 平安符 和 50文。'));
    }
    if (q === 'active') return generic(G, 'lin', [['It\'s somewhere in the marsh, near the west bank, I think.', '应该在芦苇荡西岸附近。']]);
    return generic(G, 'lin', [['You\'re a good boy. Your mother would be proud.', '你是个好孩子。你娘一定会为你骄傲。']]);
  },
  async kid_qx(G) { return generic(G, 'kid', [['Brother Chuan! Can you really run from here to the river and back before the bell?', '川哥哥！你真的能在钟响之前跑到江边再跑回来吗？']]); },
  async xiaoman(G) { return generic(G, 'xiaoman', [['Chuan! They tied me to the boat! Their boss has a whip like a snake!', '川哥！他们把我绑在船上！他们老大的鞭子像蛇一样！']]); },
  async heishe_npc(G) { return TRIGGERS.reed_boss(G); },
  // Cloudridge
  async gate_d(G) {
    if (G.has('gate')) return generic(G, 'disciple', [['Welcome back, Senior Sister Su. Brother Lu.', '苏师姐，陆兄弟，欢迎回来。']]);
    if (!G.has('ferry')) return generic(G, 'disciple', [['Cloudridge receives no visitors today.', '云岭今日不见客。']]);
    await say(G, 'disciple', 'Halt! Since the cult appeared in the valley, nobody enters without proving their sword.', '站住！自从山谷里出现蚀月教，谁要进山门，得先过我们的剑。');
    await say(G, 'su', 'It\'s me, Su Wanqing! ...They never listen. Fine — a quick spar, Chuan. Don\'t hurt them too much.', '是我，苏晚晴！……他们从来不听。好吧——切磋两招，小川，别下手太重。');
    const r = await G.battle(['disciple', 'disciple'], { noFlee: true, stage: 'snow', spar: true });
    if (r !== 'win') return;
    await say(G, 'disciple', 'Good footwork! Please, go in. Master is in the great hall.', '好身法！请进，掌门在大殿。');
    G.flag('gate');
  },
  gate_d2(G) { return TALK.gate_d(G); },
  async yun(G) {
    if (!G.has('gate')) return;
    if (!G.has('raid')) {
      await G.cam({ pos: [22, 3.4, 15], look: [22, 1.6, 8], t: 1.5 });
      await say(G, 'yun', 'Wanqing, you\'re back. And this young man... those eyes. Come closer.', '晚晴，你回来了。还有这位少年……这双眼睛。走近些。');
      await say(G, 'lu', 'Master Yun, Old He of Qingxi sent this letter. And this jade.', '云掌门，青溪渡的何伯让我送来这封信，还有这块玉。');
      await G.narrate(L('Master Yun reads for a long time. His hands tremble.', '云掌门读了很久，双手微微发抖。'));
      await say(G, 'yun', 'Lu Feng and Qiu Lan. Your parents, child. The last Keepers of the Nine Rivers.', '陆枫与秋岚。孩子，那是你的父母。最后的九川守护人。');
      await say(G, 'yun', 'The Sword Record was never a book. It is a sword art split in two: half carved into that jade, half hidden in the Imperial Archive.', '九川剑录从来不是一本书。它是一套剑法，一分为二：一半刻在这块玉里，另一半藏在京城的皇家书库。');
      await say(G, 'yun', 'Fifteen years ago the Eclipse Moon Cult hunted your parents for it. They hid you, and drew the cult away. I... arrived too late.', '十五年前，蚀月教为了它追杀你的父母。他们藏好了你，把追兵引开。我……去晚了。');
      await say(G, 'lu', '...', '……');
      await say(G, 'su', 'Chuan...', '小川……');
      await say(G, 'lu', 'Then I\'ll learn to use it. So no one else has to hide their children.', '那我就要学会它。让以后再也没人需要把孩子藏起来。');
      await say(G, 'yun', 'Hah. Lu Feng said the same words once. Then learn this first: Cloudridge Triple Fold.', '哈。陆枫当年也说过一模一样的话。那就先学这个：云岭三叠。');
      G.learn('lu', 'cloudFold');
      await say(G, 'yun', 'Wanqing. Your inner breath is yin, his sword is quick. Practise together — yin and yang make a current.', '晚晴。你的内息属阴，他的剑快。你们一起练——阴阳相合，便成激流。');
      G.learn('lu', 'twinCurrents'); G.learn('su', 'twinCurrents');
      G.toast(L('Combo arts appear in the 武功 list when both partners can act.', '当双方都能行动时，合击技会出现在武功列表中。'));
      await say(G, 'han', 'Master. Is this the boy everyone is whispering about?', '师父，这就是大家都在议论的那个少年？');
      await say(G, 'yun', 'Han Qing, my first disciple. Han, look after them tonight.', '韩青，我的大弟子。韩青，今晚照应好他们。');
      await say(G, 'han', 'Of course. Welcome to Cloudridge, Brother Lu. ...That jade. May I see it? Just for a moment.', '当然。欢迎来到云岭，陆兄弟。……那块玉，能让我看看吗？就一眼。');
      await say(G, 'su', 'Senior Brother, it\'s late. Tomorrow.', '师兄，天色晚了，明天吧。');
      G.camReset();
      await G.fadeOut(1);
      G.night(true);
      await G.fadeIn(1);
      await G.narrate(L('That night. A bell. A scream from the great hall.', '当夜。钟声骤响，大殿中传来一声惨叫。'));
      G.spawn('mask_npc', { look: 'ironmask', tx: 11, tz: 6 });
      await G.cam({ pos: [22, 4, 20], look: [22, 1, 12], t: 1.0 });
      await say(G, 'ironmask', 'Nightshade needle in the old man\'s heart. He has seven days. Bring the jade to the Back Peak if you want the antidote.', '夜萝针已入老头心脉。他只有七天。想要解药，就带玉牌上后山。');
      G.sfx('whoosh'); G.despawn('mask_npc');
      await say(G, 'han', 'Master! ...Brother Lu, I\'m coming with you. Wanqing, stay— no. We go together.', '师父！……陆兄弟，我跟你去。晚晴，你留下——不，我们一起去。');
      G.join('han');
      await G.narrate(L('Han Qing joined the party as a guest!', '韩青 暂时加入了队伍！'));
      G.camReset();
      G.flag('raid');
      return;
    }
    if (!G.has('ironmask')) return generic(G, 'yun', [['...the back peak... go...', '……后山……快去……']]);
    if (!G.has('ch3')) {
      await say(G, 'su', 'Master! The masked man had no antidote. Only this needle.', '师父！蒙面人身上没有解药，只有这根针。');
      await say(G, 'yun', 'Nightshade... I know this poison. Only a Thousand-Year Bamboo Heart can draw it out. Granny Qiao of Zhuxi Village keeps one.', '夜萝……我认得这毒。只有千年竹心能拔除它。竹溪村的乔婆婆藏着一颗。');
      await say(G, 'han', 'I\'ll stay and guard Master. The cult may come again. Go, both of you.', '我留下守着师父，蚀月教可能会卷土重来。你们去吧。');
      G.leave('han'); G.flag('hanGone');
      await say(G, 'yun', 'Zhuxi lies south-west of Qingxi. The landslide on the west road has just been cleared.', '竹溪村在青溪渡西南。西边路上的塌方刚刚清开了。');
      G.flag('ch3'); G.state.chapter = 3;
      G.night(false);
      await G.chapter(3);
      return;
    }
    if (!G.has('nightshade')) return generic(G, 'yun', [['I can hold the poison back with inner breath... for a while. Hurry, children.', '我能用内力压住毒性……撑一阵子。孩子们，快些。']]);
    if (!G.has('ch4')) {
      G.take('k_bamboo', 1);
      await G.narrate(L('Su grinds the Bamboo Heart and Master Yun drinks. Black blood, then colour returns to his face.', '苏晚晴把竹心研碎，云掌门服下。吐出一口黑血，脸色渐渐红润。'));
      await say(G, 'yun', 'I owe you my life. Now listen. The cult wants both halves of the Record to complete their Eclipse art — an art that eats other people\'s inner strength.', '我欠你们一条命。听好。蚀月教要凑齐剑录两半，炼成他们的蚀月功——一门吞噬他人内力的邪功。');
      await say(G, 'yun', 'The other half is in the Imperial Archive. In one month the Nine Rivers Tournament crowns a champion — and the champion may enter the Archive.', '另一半在皇家书库。一个月后九川论剑大会将选出盟主——盟主可以进入书库。');
      await say(G, 'mo', 'So the cult will try to win a tournament. How very respectable of them.', '所以蚀月教要去参加比武。真是体面啊。');
      await say(G, 'yun', 'The river road to the capital is watched. Go by the desert, through Huangsha Pass. I will send word to the magistrate to let you north.', '去京城的水路被盯上了。走沙漠，过黄沙关。我会修书给县令，让他放你们北上。');
      await say(G, 'yun', 'Wanqing — this is the Lotus Light. Your hands are ready for it.', '晚晴——这是莲华普照。你的双手已经能用它了。');
      G.learn('su', 'lotusLight');
      await say(G, 'han', 'I\'ll come to the capital later, as Cloudridge\'s representative. Save me a seat in the final, Brother Lu.', '我稍后作为云岭代表去京城。陆兄弟，决赛给我留个位置。');
      G.flag('ch4'); G.state.chapter = 4;
      await G.chapter(4);
      return;
    }
    return generic(G, 'yun', [['A sword that protects is heavier than a sword that kills. Carry it well.', '护人的剑，比杀人的剑更重。好好拿着它。']]);
  },
  async han(G) {
    if (!G.has('raid')) return generic(G, 'han', [['Master says you\'re Lu Feng\'s son. I grew up hearing stories about him.', '师父说你是陆枫的儿子。我是听着他的故事长大的。'], ['...Do you ever feel a pain that never stops, Brother Lu? Never mind. Strange question.', '……陆兄弟，你可曾有过一种从不停歇的痛？算了，问得奇怪。']]);
    return generic(G, 'han', [['I\'ll guard Master with my life.', '我会拼死守护师父。']]);
  },
  async cook(G) {
    const q = G.questState('q_lotus');
    if (!q) {
      await say(G, 'cook', 'Master needs strength. Snow lotus soup would help, but they only grow on the Back Peak, and I\'m... not a climber.', '师父需要补身子。雪莲汤最好，可雪莲只长在后山，我……爬不动。');
      G.quest('q_lotus', 'active'); G.flag('q_lotus'); return;
    }
    if (q === 'active' && G.count('q_lotus') > 0) {
      G.take('q_lotus', 1); G.quest('q_lotus', 'done'); G.give('jadePendant', 1); G.give('qiPill', 2);
      await say(G, 'cook', 'A perfect bloom! Here, a jade pendant from my own savings. Don\'t tell anyone I had savings.', '开得真好！这块玉佩是我攒的私房钱买的。别告诉别人我有私房钱。');
      return G.toast(L('Received Jade Pendant and 2 Qi Pills.', '获得 玉佩 和 回气丹×2。'));
    }
    if (q === 'active') return generic(G, 'cook', [['The Back Peak lotus grows by the rocks on the west ledge.', '后山的雪莲长在西边岩壁旁。']]);
    return generic(G, 'cook', [['Soup\'s on! Master had two bowls.', '汤好了！师父喝了两碗。']]);
  },
  async disc_a(G) { return generic(G, 'disciple', [['Senior Sister Su is the best healer on the mountain. And the scariest when you skip practice.', '苏师姐是山上最好的医者。你要是偷懒不练功，她也是最可怕的。']]); },
  async disc_b(G) { return generic(G, 'disciple', [['Senior Brother Han practises alone at night. His breathing sounds... painful.', '韩师兄夜里总一个人练功。他的呼吸声听着……很痛苦。']]); },
  async ironmask_npc(G) { return TRIGGERS.peak_boss(G); },
  // Zhuxi
  async qiao(G) {
    if (!G.has('qiao')) {
      await say(G, 'qiao', 'The Bamboo Heart? Gone! A thief in black came last night, quick as a cat. Ran into the Bamboo Sea, south-west.', '竹心？没了！昨晚来了个黑衣小贼，快得像猫，跑进西南的竹海里去了。');
      await say(G, 'qiao', 'And my grandson Xiaoshi ran after him, the silly boy. If you see him, send him home!', '我那傻孙子小石还追了进去。要是看见他，让他回家！');
      G.flag('qiao'); G.quest('q_grandson', 'active');
      return;
    }
    const q = G.questState('q_grandson');
    if (q === 'active' && G.has('q_grandson_found')) {
      G.quest('q_grandson', 'done'); G.give('rootPill', 1); G.give('elixir', 2);
      await say(G, 'qiao', 'Xiaoshi came home all muddy and talking about "the brave courier". Take these — an Origin Pill strengthens the meridians.', '小石满身泥巴地回来，嘴里一直念叨“勇敢的信差哥哥”。拿着——培元丹能强健经脉。');
      return G.toast(L('Received Origin Pill and 2 Life-Binding Pills.', '获得 培元丹 和 续命丹×2。'));
    }
    if (!G.has('nightshade')) return generic(G, 'qiao', [['The pavilion of that poison woman is at the heart of the bamboo. Be careful.', '那个用毒女人的楼阁就在竹海深处。千万小心。']]);
    return generic(G, 'qiao', [['A bamboo heart takes a thousand years to grow and one bad person to steal. Funny world.', '竹心要长一千年，偷走却只要一个坏人。这世道真好笑。']]);
  },
  async villager_zx(G) { return generic(G, 'villager', [['Bamboo grows a whole finger in one night after rain. You can hear it creak if you listen.', '雨后的竹子一夜能长一指。仔细听，还能听见它吱吱响。']]); },
  async xiaoshi(G) {
    if (G.has('q_grandson_found')) return;
    await say(G, 'xiaoshi', 'I wasn\'t scared! I was... guarding this tree. Okay, I\'m going home now.', '我才没害怕！我是在……守着这棵竹子。好吧，我这就回家。');
    G.flag('q_grandson_found'); G.despawn('xiaoshi');
    G.toast(L('Xiaoshi ran home. Tell Granny Qiao.', '小石跑回家了。去告诉乔婆婆吧。'));
  },
  async moqi_npc(G) { return TRIGGERS.bamboo_mo(G); },
  async nightshade_npc(G) { return TRIGGERS.bamboo_boss(G); },
  // Huangsha
  async captain(G) {
    if (G.has('passOpen')) return generic(G, 'captain', [['The road to the capital is open. Ride safe.', '京城的路通了，一路平安。']]);
    if (G.has('wolfking')) {
      await say(G, 'lu', 'Captain, the Sand Wolf King is finished. And look — his ledger. Payments from the Eclipse Moon Cult.', '校尉，沙狼王已经伏法。您看——他的账簿，蚀月教给他的银子。');
      await say(G, 'captain', 'Paid to close the pass... so only the cult\'s people reach the tournament. And this seal — a jade tassel?', '花钱封关……好让只有他们的人能去论剑。这个印——是玉穗？');
      await say(G, 'su', 'A green jade tassel... I\'ve seen one like it. No. It can\'t be.', '青玉穗……我见过一样的。不，不可能。');
      await say(G, 'captain', 'Open the gate! You have the thanks of Huangsha.', '开关！黄沙关上下谢过诸位。');
      G.flag('passOpen'); G.flag('ch5'); G.state.chapter = 5;
      await G.chapter(5);
      return;
    }
    return generic(G, 'captain', [['The pass is shut. The Sand Wolf bandits strike any caravan that leaves. Until their den falls, the gate stays closed.', '关已封了。沙狼匪见商队就抢。不拔掉他们的寨子，关门不开。']]);
  },
  async niu(G) {
    if (G.has('niuJoined')) return;
    await say(G, 'niu', 'HAH! You lot want to fight the Sand Wolves? Everyone else here just wants to drink!', '哈！你们几个想去打沙狼？这儿其他人只想喝酒！');
    await say(G, 'mo', 'Ow. My ears.', '哎哟，我的耳朵。');
    await say(G, 'niu', 'Tie Niu. Guard of the Ayigu caravan. The wolves took our goods and my staff-brother\'s life. I go with you!', '铁牛，阿依古驼队的镖师。沙狼抢了我们的货，还杀了我的兄弟。我跟你们去！');
    await say(G, 'lu', 'Welcome, Brother Niu. The den is north-west of here.', '欢迎，牛大哥。他们的寨子就在西北边。');
    G.join('niu'); G.flag('niuJoined'); G.despawn('niu');
    await G.narrate(L('Tie Niu joined the party!', '铁牛 加入了队伍！'));
    G.learn('lu', 'mountainRiver'); G.learn('niu', 'mountainRiver');
    G.toast(L('Party has 4 fighters. Change the battle order in Menu → Party.', '队伍满4人。可在菜单→队伍中调整出战顺序。'));
  },
  async caravan(G) { return generic(G, 'ayi', [['If Tie Niu is with you, keep him away from the wine. And from my camels. He sings to them.', '要是铁牛跟着你们，别让他碰酒，也别靠近我的骆驼——他会给骆驼唱歌。']]); },
  async herder(G) {
    const q = G.questState('q_bell');
    if (!q) { await say(G, 'herder', 'The bandits took my camel\'s bell. Now she won\'t walk without it. She just sulks.', '强盗抢走了我骆驼的铃铛。现在它不肯走路，一直在生闷气。'); G.quest('q_bell', 'active'); G.flag('q_bell'); return; }
    if (q === 'active' && G.count('q_bell') > 0) {
      G.take('q_bell', 1); G.quest('q_bell', 'done'); G.give('windSash', 1);
      await say(G, 'herder', 'Ding-ding! She\'s walking! Take my father\'s wind sash. He said it makes your feet lighter.', '叮叮！它走了！这是我爹的疾风带，他说系上脚步会变轻。');
      return G.toast(L('Received Wind Sash.', '获得 疾风带。'));
    }
    if (q === 'active') return generic(G, 'herder', [['It\'s brass with a red tassel. The wolves keep their loot in the den.', '是个系着红穗的铜铃。沙狼把赃物都藏在寨子里。']]);
    return generic(G, 'herder', [['Listen! The sand is singing tonight.', '听！今晚沙子在唱歌。']]);
  },
  async wolfking_npc(G) { return TRIGGERS.den_boss(G); },
  // Capital
  async registrar(G) {
    const f = (k) => G.has(k);
    if (!f('registered')) {
      await say(G, 'registrar', 'Name and sect for the Nine Rivers Tournament?', '九川论剑大会，报上姓名门派。');
      await say(G, 'lu', 'Lu Chuan. Courier of Qingxi... and son of Lu Feng.', '陆川。青溪渡信差……陆枫之子。');
      await G.narrate(L('The square goes quiet. Somewhere, a cup breaks.', '广场一下子安静了。不知哪里有茶杯摔碎。'));
      await say(G, 'registrar', 'Ahem. Teams of four are allowed. Four rounds. The champion may enter the Imperial Archive. Your token.', '咳。允许四人组队。共四轮。盟主可入皇家书库。这是你们的令牌。');
      G.give('k_pass', 1); G.flag('registered');
      await say(G, 'han', 'Brother Lu! Wanqing! I made it. Cloudridge enters too — if we meet in the final, I won\'t go easy.', '陆兄弟！晚晴！我赶上了。云岭也参赛——要是决赛遇上，我可不会手下留情。');
      G.flag('hanArrived');
      await say(G, 'su', '(That tassel on his sword... it\'s green jade.)', '（他剑上的穗子……是青玉的。）');
      return;
    }
    const rounds = [
      ['r1', ['bronzeA', 'bronzeB'], L('Round one! The Bronze Fist Brothers of the Eastern Docks!', '第一轮！东码头铜拳兄弟！')],
      ['r2', ['baiyi'], L('Round two! Bai Yi, the White-Robed Swordsman, undefeated in thirty duels!', '第二轮！三十战不败的白衣剑客白屹！')],
      ['r3', ['bloodmoon'], L('Semi-final! The masked Blood Moon Envoy!', '半决赛！戴面具的血月使！')],
      ['final', ['han_t'], L('The final! Han Qing of Cloudridge!', '决赛！云岭韩青！')],
    ];
    const next = rounds.find(([k]) => !f(k));
    if (!next) return generic(G, 'registrar', [['The tournament is... well. Nobody knows what it is any more.', '这届大会……唉，没人说得清算什么了。']]);
    await say(G, 'registrar', 'Ready for your next bout? Rest at the inn first if you need it.', '准备好下一场了吗？需要的话先去客栈歇息。');
    const c = await G.choice([L('Fight now', '现在上台'), L('Not yet', '稍后再来')]);
    if (c !== 0) return;
    await G.fadeOut(0.5);
    await G.warpLocal(13, 5.2, 2);
    G.toast(next[2]);
    await G.fadeIn(0.5);
    if (next[0] === 'r3') await say(G, 'bloodmoon', 'Courier boy. The moon has watched you since Qingxi.', '小信差。月亮从青溪渡起就在看着你。');
    if (next[0] === 'final') {
      await say(G, 'han', 'Brother Lu. Whatever happens — I was glad to know you.', '陆兄弟。不管发生什么——认识你，我很高兴。');
    }
    const r = await G.battle(next[1], { noFlee: true, boss: next[0] !== 'r1', stage: 'arena', music: next[0] === 'final' ? 'boss' : 'battle' });
    if (r !== 'win') return;
    G.flag(next[0]);
    if (next[0] === 'r2') await say(G, 'baiyi', 'Your sword is honest. I lose gladly. Watch the masked one in the semi-final — he does not fight like a man.', '你的剑很坦荡，我输得心服。小心半决赛那个戴面具的——他打起来不像人。');
    if (next[0] === 'r3') await say(G, 'bloodmoon', 'Hah... win the final, then. The final is the point.', '哈……那就去赢决赛吧。决赛才是重点。');
    if (next[0] === 'final') return betrayal(G);
    await G.narrate(L('The crowd roars. The registrar raises your token.', '人群欢呼，司仪高举你们的令牌。'));
  },
  async han_cp(G) { return generic(G, 'han', [['The capital is loud. I prefer the mountain wind.', '京城太吵了。我更喜欢山上的风。'], ['My meridians? Old injury. It\'s nothing.', '我的经脉？旧伤罢了，不碍事。']]); },
  async baiyi(G) { return generic(G, 'baiyi', [['Win it for those of us who fight honestly.', '替我们这些堂堂正正比武的人赢下来。']]); },
  async calligrapher(G) {
    const q = G.questState('q_ink');
    if (!q) { await say(G, 'calli', 'I must write the champion\'s banner, but city ink is grey mud. Real pine-soot ink is made in the Bamboo Sea, at the burnt kiln on the west side.', '我要为盟主写匾，可城里的墨都是灰泥。真正的松烟墨产自竹海西边的旧窑。'); G.quest('q_ink', 'active'); G.flag('q_ink'); return; }
    if (q === 'active' && G.count('q_ink') > 0) { G.take('q_ink', 1); G.quest('q_ink', 'done'); G.give('clearBell', 1); G.give('m_stars', 1); await say(G, 'calli', 'Black as a crow\'s wing! Take this bell, and this old dart manual a guest left behind.', '黑如鸦羽！这个铃铛给你，还有这本客人落下的暗器图谱。'); return G.toast(L('Received Clear-Heart Bell and a manual.', '获得 清心铃 和 一本秘籍。')); }
    if (q === 'active') return generic(G, 'calli', [['The kiln is on the far west edge of the Bamboo Sea.', '窑在竹海最西边。']]);
    return generic(G, 'calli', [['Your name will look very good in pine-soot ink.', '用松烟墨写你的名字，一定很好看。']]);
  },
  async storyteller(G) { return generic(G, 'story', [['...and so the swordsman Lu Feng crossed nine rivers in one night! Clack! Come back tomorrow for the next part!', '……话说剑客陆枫一夜连渡九川！啪！欲知后事如何，且听下回分解！'], ['The Eclipse Moon Cult? A story for frightening children. Probably.', '蚀月教？吓唬小孩的故事罢了。大概吧。']]); },
  async kid_cp(G) { return generic(G, 'kid', [['I bet on the courier! Mama says that\'s a waste of a copper.', '我押那个信差赢！娘说那是浪费铜板。']]); },
  async guard_cp(G) { return generic(G, 'guard', [['No swords drawn inside the city walls. Except at the arena, of course.', '城里不许拔剑。当然，擂台上除外。']]); },
  async sluice(G) {
    await say(G, 'mo', 'The sluice grate has been forced. Fresh footprints — and blood. Han went this way.', '水闸的铁栅被撬开了。新鲜的脚印——还有血。韩青往这边走了。');
    const c = await G.choice([L('Enter the Moon Palace', '进入蚀月殿'), L('Prepare first', '先做准备')]);
    if (c !== 0) return;
    G.flag('palaceIn');
    await G.fadeOut(0.6); await G.warp('palace'); await G.fadeIn(0.6);
    await say(G, 'niu', 'A palace under the canal. Who builds a palace UNDER a canal?', '运河底下的宫殿。谁会在运河底下盖宫殿？');
    await say(G, 'mo', 'People who don\'t pay taxes.', '不交税的人。');
  },
  async han_npc(G) { return TRIGGERS.palace_han(G); },
  async yue_npc(G) { return TRIGGERS.palace_yue(G); },
  async fisher(G) {
    if (G.questState('q_fisher') === 'done') return generic(G, 'fisher', [['The river still remembers. So will I.', '江水记得。我也记得。']]);
    await say(G, 'fisher', 'So. Lu Feng\'s boy beat the moon. Show an old fisherman your sword, eh?', '原来陆枫的儿子打败了月亮。给老渔夫看看你的剑，嗯？');
    G.quest('q_fisher', 'active');
    const c = await G.choice([L('Accept the challenge', '接受挑战'), L('Another time', '改日')]);
    if (c !== 0) return;
    const r = await G.battle(['fisher'], { boss: true, noFlee: true, stage: 'river', music: 'boss' });
    if (r !== 'win') return;
    G.quest('q_fisher', 'done');
    await say(G, 'fisher', 'Hah! Good! I taught your father to fish, you know. He was terrible at it.', '哈！好！你爹的钓鱼是我教的，你知道吗？他钓得烂透了。');
  },
};

// ---------- triggers & boss scenes ----------
export const TRIGGERS = {
  async reed_boss(G) {
    if (G.has('heishe')) return;
    await G.cam({ pos: [21, 5, 16], look: [21, 1, 7], t: 1.2 });
    await say(G, 'heishe', 'The courier and the Cloudridge girl. The jade crawls to me by itself.', '信差和云岭的丫头。玉牌自己爬到我手里来了。');
    await say(G, 'xiaoman', 'Brother Chuan! Watch out for her whip!', '川哥！小心她的鞭子！');
    await say(G, 'su', 'Poison whip. If you\'re poisoned, use an Antidote Powder — or let me heal you.', '毒鞭。中了毒就用解毒散——或者让我来治。');
    G.camReset();
    const r = await G.battle(['heishe', 'grunt'], { boss: true, noFlee: true, stage: 'reed', music: 'boss' });
    if (r !== 'win') return;
    G.flag('heishe');
    await say(G, 'heishe', 'You... think this is over? The Moon has many fangs...', '你们……以为结束了？月亮的毒牙多着呢……');
    await G.narrate(L('Hei She dives into the reeds and is gone. Xiaoman is free.', '黑蛇钻进芦苇丛，不见了踪影。小满获救了。'));
    G.despawn('heishe_npc'); G.despawn('xiaoman');
  },
  async peak_boss(G) {
    if (G.has('ironmask')) return;
    await G.cam({ pos: [22, 6, 14], look: [21, 1.5, 6], t: 1.2 });
    await say(G, 'ironmask', 'You came. And brought the jade. Clever boy, or stupid boy?', '你来了，还带着玉牌。是聪明，还是蠢？');
    await say(G, 'han', 'Give us the antidote!', '把解药交出来！');
    await say(G, 'ironmask', 'There is none. There was never any. Only the jade matters.', '没有解药。从来就没有。只有玉牌才重要。');
    G.camReset();
    const r = await G.battle(['ironmask', 'blade'], { boss: true, noFlee: true, stage: 'snow', music: 'boss' });
    if (r !== 'win') return;
    G.flag('ironmask');
    await say(G, 'ironmask', 'Heh... the mask... stays on...', '呵……面具……不会摘……');
    await G.narrate(L('The Iron Mask Envoy throws himself from the cliff into the clouds.', '铁面使纵身跃下悬崖，没入云海。'));
    await say(G, 'han', 'He... jumped. Brother Lu, let\'s get back to Master.', '他……跳下去了。陆兄弟，我们快回去见师父。');
    G.despawn('ironmask_npc');
  },
  async bamboo_mo(G) {
    if (G.has('moqi')) return;
    await say(G, 'mo', 'Ah! Visitors! Welcome to my bamboo. Admission is one coin. Or one jade.', '啊！来客人了！欢迎光临我的竹林。门票一文钱。或者一块玉。');
    await say(G, 'su', 'You\'re the thief. Give back Granny Qiao\'s Bamboo Heart.', '你就是那个小偷。把乔婆婆的竹心还回来。');
    await say(G, 'mo', 'Thief? I prefer "redistributor". And no. Let\'s dance first!', '小偷？我更喜欢“劫富济贫的”。不还。先跳支舞吧！');
    const r = await G.battle(['moqi_duel'], { boss: true, noFlee: true, stage: 'bamboo', music: 'boss' });
    if (r !== 'win') return;
    await say(G, 'mo', 'Okay! Okay! Truce! I don\'t even have it any more!', '好好好！停战！东西早就不在我这儿了！');
    await say(G, 'mo', 'I stole it to sell, yes. But that Nightshade woman\'s girls took it off me, and they killed old Fang, the only fence who ever paid me fairly.', '我偷它是想卖钱，没错。可那夜萝女人的侍女从我手里抢走了，还杀了老方——唯一一个给我公道价的买家。');
    await say(G, 'mo', 'So. You want the Heart, I want revenge. Mo Qi, seventh-best thief in the capital. Let\'s go together.', '所以，你们要竹心，我要报仇。墨七，京城第七号神偷。一起走吧。');
    G.join('mo'); G.flag('moqi'); G.despawn('moqi_npc');
    await G.narrate(L('Mo Qi joined the party!', '墨七 加入了队伍！'));
    G.learn('lu', 'fallingStars'); G.learn('mo', 'fallingStars');
  },
  async bamboo_boss(G) {
    if (G.has('nightshade') || !G.has('moqi')) return;
    await G.cam({ pos: [24, 5, 14], look: [24, 1.5, 6], t: 1.2 });
    await say(G, 'nightshade', 'Visitors in my garden. And the little thief who smells of my handmaids\' anger.', '花园里来了客人。还有那个满身都是我侍女怒气的小贼。');
    await say(G, 'mo', 'Old Fang sends his regards. From the grave.', '老方向你问好。从坟里。');
    await say(G, 'nightshade', 'The Bamboo Heart is the only cure for my needles. I keep it to keep people... obedient.', '竹心是我夜萝针唯一的解药。我留着它，好让人……听话。');
    G.camReset();
    const r = await G.battle(['maid', 'nightshade', 'maid'], { boss: true, noFlee: true, stage: 'bamboo', music: 'boss' });
    if (r !== 'win') return;
    G.flag('nightshade'); G.give('k_bamboo', 1);
    await say(G, 'nightshade', 'The moon... will eat... your little sect...', '月亮……会吞掉……你们的小门派……');
    await G.narrate(L('Obtained the Thousand-Year Bamboo Heart!', '获得 千年竹心！'));
    await say(G, 'su', 'Master doesn\'t have long. Back to Cloudridge — now.', '师父撑不了多久了。回云岭——马上。');
    G.despawn('nightshade_npc');
  },
  async den_boss(G) {
    if (G.has('wolfking')) return;
    await G.cam({ pos: [22, 5, 14], look: [22, 1.5, 4], t: 1.2 });
    await say(G, 'wolfking', 'Tie Niu! Came back to die with your caravan brothers?', '铁牛！回来跟你那些驼队兄弟作伴吗？');
    await say(G, 'niu', 'I came back to break your teeth, you mangy dog!', '我回来敲碎你的狗牙，你这癞皮狗！');
    G.camReset();
    const r = await G.battle(['sandwolf', 'wolfking'], { boss: true, noFlee: true, stage: 'cave', music: 'boss' });
    if (r !== 'win') return;
    G.flag('wolfking'); G.give('k_ledger', 1);
    await say(G, 'mo', 'Ooh, a ledger. Bandits are terrible bookkeepers... "Eclipse Moon: 3000 taels to keep the pass shut." Stamped with a green jade tassel.', '哟，账簿。土匪记账真烂……“蚀月：三千两，封关。”盖着一枚青玉穗印。');
    await say(G, 'niu', 'Let\'s show the captain. Then he opens that gate or I open it for him.', '拿给校尉看。他不开门，我就替他开。');
    G.despawn('wolfking_npc');
  },
  async palace_han(G) {
    if (G.has('han_e')) return;
    await G.cam({ pos: [21, 4, 16], look: [21, 1.5, 10], t: 1.2 });
    await say(G, 'han', 'You followed me. Of course you did.', '你们追来了。当然会追来。');
    await say(G, 'su', 'Why, Senior Brother? Master raised you!', '为什么，师兄？师父把你养大的！');
    await say(G, 'han', 'And Master watched my meridians burn for ten years and could do nothing! The Eclipse art can fix them. Yue Wuxiang promised.', '师父眼睁睁看着我的经脉烧了十年，什么也做不了！蚀月功能治好它。月无相答应过我。');
    await say(G, 'han', 'The needle in Master\'s heart... the iron mask... that was me, Wanqing. I\'m sorry. I\'m not stopping.', '师父心口那根针……那副铁面具……都是我，晚晴。对不起。我不会停手。');
    await say(G, 'lu', 'Then we\'ll stop you. And then we\'ll find another way to heal you.', '那我们就拦住你。然后，我们再找别的法子治好你。');
    G.camReset();
    const r = await G.battle(['priest', 'han_e', 'shade'], { boss: true, noFlee: true, stage: 'palace', music: 'boss' });
    if (r !== 'win') return;
    G.flag('han_e');
    await say(G, 'han', '...Another way. You really believe that. Like your father.', '……别的法子。你真的这么想。跟你父亲一样。');
    await G.narrate(L('A cold voice falls from the altar above. Han Qing\'s breath is pulled from him like thread from a spool.', '一个冰冷的声音从上方月坛落下。韩青的气息像线头一样被抽离。'));
    await say(G, 'yue', 'Useful to the end, Han Qing. Rest now. Your inner strength is mine.', '直到最后都很有用，韩青。歇着吧。你的内力归我了。');
    await say(G, 'han', 'Brother Lu... the jade... I hid it... in your bag... in the arena... I couldn\'t...', '陆兄弟……玉牌……我在擂台上……塞回了你的行囊……我做不到……');
    await G.narrate(L('Han Qing collapses, alive but empty. In Lu\'s bag: the Nine Rivers Jade, warm as ever.', '韩青倒下了，尚有气息，内力却已空空。陆川的行囊里，九川玉牌依旧温热。'));
    G.give('k_jade', 1);
    G.despawn('han_npc');
  },
  async palace_yue(G) {
    if (!G.has('han_e') || G.has('yue')) return;
    await G.cam({ pos: [21, 5, 11], look: [21, 2.5, 3], t: 1.5 });
    await say(G, 'yue', 'Lu Chuan. You have your mother\'s stubbornness and your father\'s terrible timing.', '陆川。你有你母亲的倔强，和你父亲糟糕的时机。');
    await say(G, 'yue', 'I took the Archive half of the Record three years ago. All I lacked was the jade. And you carried it to my door.', '书库里那半部剑录，我三年前就拿到了。只差玉牌。而你亲自把它送到了我门口。');
    await say(G, 'lu', 'You killed my parents.', '是你杀了我爹娘。');
    await say(G, 'yue', 'I ate them. Their inner strength still runs in me. Would you like to meet them?', '我吃了他们。他们的内力至今还在我体内流淌。想见见他们吗？');
    await say(G, 'niu', 'Enough talk! TIE NIU SMASH!', '少废话！铁牛来也！');
    G.camReset();
    const r = await G.battle(['yue'], { boss: true, noFlee: true, stage: 'palace', music: 'final' });
    if (r !== 'win') return;
    await G.cam({ pos: [21, 5, 11], look: [21, 2.5, 3], t: 0 });
    await G.narrate(L('Yue Wuxiang staggers — then pulls the moonlight itself into his body. The party is thrown aside. Only Lu stands.', '月无相踉跄后退——随即把月光吸入体内。众人被震飞出去，只剩陆川一人站着。'));
    await say(G, 'su', 'Chuan... the jade... it\'s glowing...', '小川……玉牌……在发光……');
    G.flash(0.7, 0.9, 1, 0.9); G.sfx('ult');
    await G.narrate(L('The jade grows hot. The stolen pages on the altar answer it. Nine currents of light pour into Lu Chuan\'s sword.', '玉牌滚烫。祭坛上被盗的书页与之呼应。九道光流涌入陆川的剑中。'));
    await G.narrate(L('He hears two voices he has never heard, and knows them at once.', '他听见两个从未听过的声音，却一下子就认出了他们。'));
    await G.narrate(L('"Not to stand above the rivers, child. To let them flow."', '“孩子，不是为了立于九川之上。是为了让江河奔流。”'));
    G.learn('lu', 'ninefold'); G.give('ninefoldSword', 1);
    G.equipForce('lu', 'ninefoldSword');
    G.healAll();
    await say(G, 'lu', 'Yue Wuxiang. This is the last verse. One on one.', '月无相。这是最后一章。一对一。');
    G.camReset();
    const r2 = await G.battle(['yue_duel'], { boss: true, noFlee: true, stage: 'palace', music: 'final', solo: 'lu' });
    if (r2 !== 'win') return;
    G.flag('yue');
    await say(G, 'yue', 'The moon... was always... going to be eaten... by something...', '月亮……终究……会被什么……吞掉的……');
    await G.narrate(L('The altar cracks. Moonlight drains back into the sky. The Eclipse Moon Cult is finished.', '祭坛崩裂，月光回归夜空。蚀月教，就此覆灭。'));
    await ending(G);
  },
};

async function betrayal(G) {
  await say(G, 'han', 'Good... you\'re strong. Strong enough to forgive me, I hope.', '好……你很强。强到能原谅我，我希望。');
  G.sfx('ult'); G.flash(0.6, 0.4, 1, 0.8); G.shake(0.8);
  await G.narrate(L('Han Qing\'s palm turns black as an eclipse. He strikes Su Wanqing in the chest and snatches the jade from Lu\'s belt.', '韩青的手掌黑如日食。他一掌击中苏晚晴胸口，从陆川腰间夺走玉牌。'));
  G.take('k_jade', 1);
  await say(G, 'su', 'Senior... Brother...', '师……兄……');
  await say(G, 'han', 'The moon needs the jade. I need the moon. Forgive me — or don\'t.', '月需要这块玉。我需要月。原谅我——或者别原谅。');
  await G.narrate(L('He vanishes over the arena wall towards the canal. The crowd screams.', '他翻过擂台围墙，朝运河方向消失了。人群尖叫起来。'));
  await say(G, 'mo', 'The canal sluice by the pagoda. Every thief in the capital knows there\'s something under it.', '宝塔边的运河水闸。京城里每个贼都知道那下面有东西。');
  await say(G, 'su', 'I\'m... fine. Yin palm, yin body — it can\'t freeze me. Go. I\'m coming too.', '我……没事。阴掌打阴身——冻不住我。走，我也去。');
  G.flag('final');
  G.toast(L('A new path: the canal sluice, east side of the Capital.', '新的路径：京城东边的运河水闸。'));
}

async function ending(G) {
  await G.fadeOut(1.5);
  G.state.cleared = true; G.flag('cleared');
  await G.warp('cloud', 11, 9, 0);
  G.night(false);
  await G.fadeIn(1.5);
  await G.cam({ pos: [22, 5, 24], look: [22, 2, 10], t: 3 });
  await G.narrate(L('Spring comes to Cloudridge.', '云岭，春天到了。'));
  await say(G, 'yun', 'Han Qing will live. His meridians are quiet now — the cult\'s art burned out with its master. He will sweep the stairs here for a long, long time.', '韩青保住了性命。蚀月功随它的主人一同熄灭，他的经脉也安静了。他会在这里扫很久、很久的台阶。');
  await say(G, 'su', 'And I\'ll make him do it properly.', '我会盯着他扫干净的。');
  await say(G, 'mo', 'The Imperial Archive wants the Record pages back. I may have... lost one or two on the way. Purely by accident.', '皇家书库要把剑录书页收回去。我可能……路上不小心弄丢了一两页。纯属意外。');
  await say(G, 'niu', 'The caravans are moving again! Ayigu says I can sing to the camels as much as I want!', '驼队又能走了！阿依古说我想给骆驼唱多少歌都行！');
  await say(G, 'yun', 'And you, Lu Chuan? Champion of the Nine Rivers. The Archive, the sects, the emperor — everyone wants you.', '那你呢，陆川？九川盟主。书库、各大门派、皇上——人人都想要你。');
  await say(G, 'lu', 'Me? I\'m a courier. Old He is waiting for his letters. Then... I think I\'ll walk the nine rivers. All of them. Slowly.', '我？我是个信差。何伯还等着他的信呢。然后……我想把九条江都走一遍。慢慢走。');
  await say(G, 'su', 'Then I\'m coming. Someone has to heal you when you fall in.', '那我也去。你掉进河里总得有人救。');
  G.camReset();
  await G.fadeOut(1.5);
  await G.credits();
  await G.warp('qingxi', 11.5, 8, 0);
  await G.fadeIn(1);
  await G.narrate(L('Thank you for playing. The jianghu is yours to wander — and a strange old fisherman waits at the Qingxi dock.', '感谢游玩。江湖任你逍遥——青溪渡口有位古怪的老渔翁在等你。'));
  G.quest('q_fisher', 'active');
}

export const CREDITS = [
  [L('Sword of the Nine Rivers', '九川剑录'), ''],
  [L('An original wuxia tale', '一部原创武侠故事'), ''],
  [L('Story, code, art and music', '故事、程序、美术与音乐'), L('Made procedurally in the browser', '全部在浏览器中程序生成')],
  [L('Engine', '引擎'), 'three.js (MIT)'],
  [L('Calligraphy font', '书法字体'), 'Ma Shan Zheng (OFL)'],
  [L('Cast', '登场人物'), L('Lu Chuan · Su Wanqing · Mo Qi · Tie Niu · Han Qing', '陆川 · 苏晚晴 · 墨七 · 铁牛 · 韩青')],
  [L('With', '友情出演'), L('Old He · Master Yun · Granny Qiao · Captain Gao · Bai Yi', '何伯 · 云鹤亭 · 乔婆婆 · 高校尉 · 白屹')],
  [L('And the villains', '以及反派'), L('Hei She · Lady Nightshade · the Sand Wolf King · Yue Wuxiang', '黑蛇 · 夜萝夫人 · 沙狼王 · 月无相')],
  [L('The End', '全剧终'), L('...the rivers flow on.', '……江河依旧奔流。')],
];
