(function(){
/* ============================================================
 *  孵化吧！理化獸 — 遊戲規則（伺服器與示範版共用）
 *  作者：辛巴王
 * ============================================================ */
var GAME = {
  DAILY: 10,            // 每天題數
  XP_RIGHT: 10,         // 答對經驗
  XP_WRONG: 2,          // 答錯也給一點參與經驗
  XP_FINISH: 20,        // 完成當日訓練獎勵
  HATCH_RIGHT: 6,       // 蛋：答對孵化 +6%
  HATCH_WRONG: 2,
  HATCH_FINISH: 10,
  BATTLES_PER_DAY: 5,     // 理化獸 PK（挑戰同學、一對一真人 PK）每天最多次數（台灣時間 00:00 重置；按下「開始戰鬥」才扣）
  LGPK_PER_DAY: 5,      // 聯盟跨班即時 PK：每人每天最多場數（不算每天的理化獸 PK 次數）
  CC_PER_DAY: 5,        // 色塊對決：每天前幾場有經驗（之後照玩，不加經驗；null = 不限）
  GS_PER_DAY: 5,        // Go shoot 單機對戰：每天前幾場有經驗（之後照玩，不加經驗）
  GSPK_PER_DAY: 5,      // Go shoot 真人 PK：每天前幾場有經驗（同一位對手仍最多 3 場）
  FPK_PER_DAY: 5,       // 童話勇者大亂鬥（練習賽＋真人分隊合計）：每天前幾場有經驗
  TEAM_PER_DAY: 5,      // 私人組隊對戰：每天前幾場有經驗
  BOSS_PER_DAY: 5,      // 單機挑戰理化大魔王：每天場數上限（null = 不限）；開放時間見 config.js 的 BOSS_OPEN_AT
  BOSS_WIN: { easy: 15, norm: 30, hard: 60 },   // 勝利經驗（地獄模式是標準的 2 倍）
  BOSS_LOSE: { easy: 5, norm: 5, hard: 10 },
  XP_WIN: 15,
  XP_LOSE: 5,
  REVIEW_PER_DAY: 3,    // 每天最多放幾題錯題複習
  STAGE2: 10,           // Lv10 進化成長體
  STAGE3: 20,           // Lv20 進化進化體
  LV_MAX: 40,           // 等級上限；滿級後經驗繼續累積，可到培育中心換屬性
  SWAP_COST: 1000,      // 換屬性要扣的滿級後經驗（等級保留）
  MAX_MONS: 3,          // 每人最多 3 隻理化獸
  EGG_LV: [0, 5, 10],   // 第 2 顆蛋：任一隻 Lv5；第 3 顆蛋：任一隻 Lv10
  ISLE_XP_Q: 5,         // 科學島：新答對一題
  ISLE_XP_LAB: 10,      // 科學島：完成一個實驗
  ISLE_XP_STAMP: 20,    // 科學島：蓋到一枚印章
  ISLE_DAY_CAP: 500,    // 科學島練功每天最多換到的經驗（超過的留到隔天）；0 = 不設上限
  ISLE_MAX_CHARS: 600000,
  PIN_TRIES: 8,         // 學生 PIN 連錯幾次就暫停 10 分鐘
  STAFF_TRIES: 5,       // 網管密碼、老師 PIN 連錯幾次就暫停 15 分鐘
  TOKEN_SEC: 21600      // 網管、老師登入一次可用 6 小時
};

/* 理化獸對戰聯盟：統一等級、每天場數、防守隊隻數、每場對手數、班級計分人數、盟主每日經驗、隊名字數 */
var LEAGUE = { LV: 20, PER_DAY: 5, DEF: 5, FOES: 3, TOP: 10, CHAMP_XP: 100, NAME: 12 };

var ORDER = ['fire', 'water', 'wood', 'earth', 'elec'];

/* 五系數值與說明：與自然科學島「理化獸競技島」相同 */
var ELEMENTS = {
  fire:  { name: '火', trait: '範圍輸出', row: 'back', stages: ['火羽雛', '炎翼鳥', '炎鷹獸'], beats: 'wood',  why: '火能燃燒木材',
           hp: 108, atk: 37, def: 10, spd: 15, intro: '攻擊力最高，一次燒一整排。血少防低，適合躲在後排。' },
  water: { name: '水', trait: '平衡', row: 'mid', stages: ['小水滴獸', '水靈龍獸', '潮汐龍王'], beats: 'fire',  why: '水能吸熱滅火',
           hp: 130, atk: 28, def: 24, spd: 12, intro: '攻守平均，最好上手。大招打一整排，還會讓對手下次防守變難。' },
  wood:  { name: '木', trait: '治療', row: 'back', stages: ['小芽精靈', '花葉精靈', '森林花神'], beats: 'earth', why: '植物的根能鑽開土壤',
           hp: 125, atk: 30, def: 26, spd: 10, intro: '每次攻擊都順便幫隊友補血，大招全隊回血。隊伍裡有它會很耐打。' },
  earth: { name: '土', trait: '坦克', row: 'front', stages: ['小岩狼', '晶甲狼', '晶甲狼王'], beats: 'elec',  why: '土能把電導入地下',
           hp: 136, atk: 30, def: 28, spd: 10, intro: '皮厚血多，站最前排替隊友擋攻擊。大招讓全隊一整輪都擋下一半以上的傷害。' },
  elec:  { name: '電', trait: '速度', row: 'mid', stages: ['小雷獸', '雷鬃獸', '雷霆神獸'], beats: 'water', why: '電能把水電解成氫和氧',
           hp: 100, atk: 32, def: 15, spd: 22, intro: '速度最快、總是先出手，可以打任何位置。血比較少，要注意防守。' },
  /* 第四隻：風系嵐羽。全破童話勇者才送，不在 ORDER 裡（不會隨機送蛋、不能換屬性）；沒有相剋 */
  wind:  { name: '風', trait: '機動', row: 'mid', stages: ['風羽芽', '嵐翼精靈', '暴風女王'], beats: '', why: '風系不剋誰，也不被誰剋',
           hp: 118, atk: 30, def: 18, spd: 19, intro: '速度僅次於電系，可以打任何位置。大招颯風之舞先用旋風打一隻，再讓全隊加速、下一次被打有機會閃開。' }
};
var WIND = 'wind';
function isWind_(m) { return !!m && m.element === WIND; }
function nrm_(ms) { return ms.filter(function (m) { return !isWind_(m); }).length; }

/* 出題範圍裡章節的排列順序（依課本章次；題庫裡沒列到的章節排在後面） */
var CH_ORDER = {
  '第一冊': ['生命世界與科學方法', '生物體的組成', '生物體的營養', '生物體的運輸作用', '生物體的協調作用', '生物體的恆定性'],
  '第二冊': ['生殖', '遺傳', '演化與生物分類', '生物與環境', '人類與環境'],
  '第三冊': ['基本測量', '物質的世界', '波動與聲音', '光', '溫度與熱', '物質的基本結構'],
  '第四冊': ['化學反應', '氧化與還原', '酸、鹼、鹽', '反應速率與平衡', '有機化合物', '力與壓力'],
  '第五冊': ['直線運動', '力與運動', '功與能', '基本的靜電現象與電路', '水與陸地', '板塊運動與地球歷史', '運動中的天體'],
  '第六冊': ['電流的效應', '電流與磁現象', '千變萬化的天氣', '全球氣候變遷與因應']
};

var EGG_COLORS = ['#F28B82', '#F6B85F', '#F2D46B', '#9BCB8D', '#71C7C4', '#79B8E8', '#9A9BE2', '#C49BD8', '#E9A9C8', '#D5B7A0', '#A9C5B8', '#F1A77C'];

/* ---------- 小工具 ---------- */
function rnd_(n) { return Math.floor(Math.random() * n); }
function shuffle_(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd_(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pad2_(n) { n = String(n); return n.length < 2 ? '0' + n : n; }
function fail_(msg) { throw new Error(msg); }
/* 現在時間：用 Firebase 伺服器時間校正，學生改平板日期也不會讓每天的次數重來 */
function now_() { return window.fbNow ? window.fbNow() : Date.now(); }
function needXp(level) { return 60 + 15 * level; }
function stageOf(level) { return level >= GAME.STAGE3 ? 3 : level >= GAME.STAGE2 ? 2 : 1; }
function monsterId(code, seat) { return String(code) + pad2_(seat); }

/* 已取消的屬性（例如舊的風系）依座號改成五系之一，並在下次存檔時寫回 */
function elOf_(st) { if (!ELEMENTS[st.element]) st.element = ORDER[(Number(st.seat) || 0) % ORDER.length]; return st.element; }

/* 能力值：與競技島對戰的算法相同 */
function statsOf(m) {
  var e = ELEMENTS[m.element] || ELEMENTS.fire, k = 1 + 0.015 * ((m.level || 1) - 1);
  return { hp: Math.round(e.hp * k * 1.275), atk: Math.round(e.atk * k), def: e.def, spd: Math.round(e.spd + (m.level || 1) * 0.1) };
}

/* ---------- 每人最多 3 隻：第 1 隻沿用原本的欄位，第 2、3 隻存在 ext.mons（舊資料完全不用搬） ---------- */
function ext_(st) {
  if (!st.ext || typeof st.ext !== 'object' || Array.isArray(st.ext)) st.ext = {};
  var x = st.ext;
  if (!Array.isArray(x.mons)) x.mons = [];
  if (typeof x.lead !== 'number') x.lead = 0;
  return x;
}
function monsOf_(st) {
  elOf_(st);
  var x = ext_(st);
  var m0 = { element: st.element, eggColor: st.eggColor, hatch: Number(st.hatch) || 0, hatched: !!st.hatched, level: Number(st.level) || 1, xp: Number(st.xp) || 0, seenHatch: st.seenHatch !== false };
  return [m0].concat(x.mons.map(function (m) { if (!ELEMENTS[m.element]) m.element = ORDER[0]; return m; }));
}
function setMons_(st, ms) {
  var m0 = ms[0];
  st.element = m0.element; st.eggColor = m0.eggColor; st.hatch = m0.hatch; st.hatched = m0.hatched; st.level = m0.level; st.xp = m0.xp; st.seenHatch = m0.seenHatch;
  var x = ext_(st); x.mons = ms.slice(1);
  if (x.lead >= ms.length) x.lead = 0;
}
function leadOf_(st, ms) { var i = ext_(st).lead; return i < ms.length ? i : 0; }
/* 孵化點數給還沒孵化的蛋（最舊的那顆） */
function eggIndex_(ms) { for (var i = 0; i < ms.length; i++) if (!ms[i].hatched) return i; return -1; }
/* 達到等級就送下一顆蛋（屬性挑還沒有的） */
function grantEgg_(st, ms, force) {
  var nn = nrm_(ms);
  if (nn >= GAME.MAX_MONS || eggIndex_(ms) >= 0) return -1;
  var top = ms.reduce(function (a, m) { return Math.max(a, m.hatched ? m.level : 0); }, 0);
  if (!force && top < GAME.EGG_LV[nn]) return -1;
  var have = {}; ms.forEach(function (m) { have[m.element] = 1; });
  var pool = ORDER.filter(function (k) { return !have[k]; }); if (!pool.length) pool = ORDER;
  ms.push({ element: pool[rnd_(pool.length)], eggColor: EGG_COLORS[rnd_(EGG_COLORS.length)], hatch: 0, hatched: false, level: 1, xp: 0, seenHatch: true, born: Date.now() });
  return ms.length - 1;
}

/* 全破童話勇者（第 25 關 5-5 糊塗巨人有星）就送風系嵐羽：Lv1、已孵化，下次進研究室播孵化動畫 */
function fairyDone_(raw) {
  try { var d = typeof raw === 'string' ? JSON.parse(raw) : raw; var f = d && d['sciIsles.fairy']; f = typeof f === 'string' ? JSON.parse(f) : f;
    return !!(f && Array.isArray(f.stars) && Number(f.stars[24]) > 0); } catch (e) { return false; }
}
function grantWind_(st, ms, raw) {
  if (ms.some(isWind_) || !fairyDone_(raw)) return -1;
  ms.push({ element: WIND, eggColor: '#bff3e6', hatch: 100, hatched: true, level: 1, xp: 0, seenHatch: false, born: Date.now(), fy: 1 });
  return ms.length - 1;
}
/* 出戰陣形：ext.form = [前排, 中排, 後排] 的理化獸編號（-1 = 空著）。沒設過就自動挑等級最高的 3 隻、照屬性排 */
var FORM_ROWS = ['front', 'mid', 'back'];
function autoForm_(ms) {
  var hs = ms.map(function (m, i) { return { m: m, i: i }; }).filter(function (x) { return x.m.hatched; })
    .sort(function (a, b) { return (b.m.level - a.m.level) || (isWind_(a.m) - isWind_(b.m)) || (a.i - b.i); }).slice(0, 3);
  var best = null, bs = -1;
  [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].forEach(function (p) {
    var sc = 0; hs.forEach(function (x, k) { if ((ELEMENTS[x.m.element] || {}).row === FORM_ROWS[p[k]]) sc++; });
    if (sc > bs) { bs = sc; best = p; }
  });
  var f = [-1, -1, -1]; hs.forEach(function (x, k) { f[best[k]] = x.i; });
  return f;
}
function formOf_(st, ms) {
  var f = ext_(st).form;
  if (Array.isArray(f) && f.length === 3) {
    var seen = {}, ok = 0, g = f.map(function (i) { i = Number(i); if (i >= 0 && ms[i] && ms[i].hatched && !seen[i]) { seen[i] = 1; ok++; return i; } return -1; });
    if (ok) return g;
  }
  return autoForm_(ms);
}

function newStudent_(code, seat) {
  return {
    key: code + '-' + seat, code: String(code), seat: seat, name: '', pin: String(1000 + rnd_(9000)),
    element: ORDER[rnd_(ORDER.length)], eggColor: EGG_COLORS[rnd_(EGG_COLORS.length)],
    hatch: 0, hatched: false, level: 1, xp: 0, totalXp: 0, answered: 0, correct: 0,
    streak: 0, lastDay: '', todayDate: '', todayQs: [], todayAns: {}, mastered: [], wrong: [],
    battleDate: '', battleCount: 0, wins: 0, losses: 0, seenHatch: true, ext: { mons: [], lead: 0 }
  };
}

function applyXp_(m, amt) {
  m.xp += amt;
  var ups = 0;
  while (m.level < GAME.LV_MAX && m.xp >= needXp(m.level)) { m.xp -= needXp(m.level); m.level++; ups++; }   /* 滿級後不再升級，經驗留著換屬性用 */
  return ups;
}
function applyHatch_(m, amt) {
  if (!m || m.hatched) return false;
  m.hatch = Math.min(100, m.hatch + amt);
  if (m.hatch >= 100) { m.hatched = true; m.seenHatch = false; return true; }
  return false;
}

/* ---------- 同一位學生在兩台裝置（家裡、學校）都有登入時的合併 ----------
 * base＝這台動作之前看到的資料、mine＝這台動作之後、cur＝雲端現在的資料。
 * 只把這台「這次有變的部分」加到雲端現在的資料上：經驗用加的、其他欄位只換有改到的。
 * 以前是整份寫回去，放著沒關的平板會用舊資料把別台練的等級蓋掉。 */
function mgE_(v) { return v === undefined || v === null || (typeof v === 'object' && !Object.keys(v).some(function (k) { return !mgE_(v[k]); })); }
function mgEq_(a, b) {
  if (a === b) return true; if (mgE_(a) && mgE_(b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  var k = {}, x; for (x in a) k[x] = 1; for (x in b) k[x] = 1;
  return Object.keys(k).every(function (q) { return mgEq_(a[q], b[q]); });
}
function mgArr_(v) { return Array.isArray(v) ? v.filter(function (x) { return x !== undefined && x !== null; }) : v && typeof v === 'object' ? Object.keys(v).map(function (k) { return v[k]; }) : []; }
function mgTot_(m) { var s = Number(m.xp) || 0; for (var l = 1; l < (Number(m.level) || 1); l++) s += needXp(l); return s; }
function mgSetTot_(m, t) { m.level = 1; m.xp = Math.max(0, t); while (m.level < GAME.LV_MAX && m.xp >= needXp(m.level)) { m.xp -= needXp(m.level); m.level++; } }
function mgMon_(b, m, c) {
  var o = {}, k; for (k in c) o[k] = c[k];
  for (k in m) if (k !== 'level' && k !== 'xp' && k !== 'hatch' && !mgEq_(m[k], b[k])) o[k] = m[k];
  mgSetTot_(o, mgTot_(c) + mgTot_(m) - mgTot_(b));
  o.hatch = Math.max(0, Math.min(100, (Number(c.hatch) || 0) + (Number(m.hatch) || 0) - (Number(b.hatch) || 0)));
  if (c.hatched || m.hatched) { o.hatched = true; o.hatch = 100; }
  return o;
}
function mgMons_(b, m, c) {
  b = mgArr_(b); m = mgArr_(m); c = mgArr_(c);
  var o = c.map(function (x, i) { return b[i] && m[i] ? mgMon_(b[i], m[i], x) : x; });
  m.slice(b.length).forEach(function (x) {   /* 這台剛拿到的新蛋：別台已經拿過同一顆就不重複給 */
    var w = x.element === WIND, dup = w ? o.some(isWind_) : c.filter(function (y) { return !isWind_(y); }).length > b.filter(function (y) { return !isWind_(y); }).length;
    if (!dup) o.push(x);
  });
  return o;
}
function mgList_(b, m, c) { b = mgArr_(b); m = mgArr_(m); c = mgArr_(c); var o = c.filter(function (x) { return !(b.indexOf(x) >= 0 && m.indexOf(x) < 0); }); m.forEach(function (x) { if (b.indexOf(x) < 0 && o.indexOf(x) < 0) o.push(x); }); return o; }
/* 每天重算的次數：{ d: 日期, n: 次數 } */
function mgDay_(b, m, c) {
  b = b || {}; c = c || {}; if (!m) return c; if (mgE_(c) || String(m.d) > String(c.d)) return m; if (String(c.d) > String(m.d)) return c;
  var o = {}, k, same = b.d === m.d; for (k in c) o[k] = c[k];
  for (k in m) if (typeof m[k] === 'number') o[k] = (Number(c[k]) || 0) + m[k] - (same ? Number(b[k]) || 0 : 0); else if (!mgEq_(m[k], same ? b[k] : undefined)) o[k] = m[k];
  return o;
}
function mgAny_(b, m, c) {
  if (mgEq_(b, m)) return c; if (mgEq_(b, c)) return m;
  if (m && c && typeof m === 'object' && typeof c === 'object' && !Array.isArray(m) && !Array.isArray(c)) {
    var o = {}, k, B = b && typeof b === 'object' ? b : {}; for (k in c) o[k] = c[k];
    for (k in m) o[k] = mgAny_(B[k], m[k], c[k]);
    for (k in B) if (mgE_(m[k])) delete o[k];
    return o;
  }
  return m;
}
function mergeStu_(b, m, c) {
  if (mgE_(b) || mgEq_(b, c)) return m;
  if (mgEq_(b, m)) return c;
  /* 科學島換經驗：兩台都把同一批答對的題目換掉時，只算一次 */
  var iE = function (r) { return Number(((r.ext || {}).isle || {}).e) || 0; }, dup = Math.min(iE(m), iE(c)) - iE(b);
  if (dup > 0) {
    b = JSON.parse(JSON.stringify(b)); b.ext = b.ext || {}; b.totalXp = (Number(b.totalXp) || 0) + dup;
    var li = Number((m.ext || {}).lead) || 0, lm = li ? (b.ext.mons || [])[li - 1] : b; if (lm && lm.hatched) lm.xp = (Number(lm.xp) || 0) + dup;
    if (b.ext.isle && m.ext.isle && b.ext.isle.d === m.ext.isle.d) b.ext.isle.x = (Number(b.ext.isle.x) || 0) + dup;
  }
  var o = {}, k, T = { ext: 1, element: 1, eggColor: 1, hatch: 1, hatched: 1, level: 1, xp: 1, seenHatch: 1, todayDate: 1, todayQs: 1, todayAns: 1, battleDate: 1, battleCount: 1, mastered: 1, wrong: 1, streak: 1, lastDay: 1 };
  for (k in c) o[k] = c[k];
  for (k in m) if (!T[k]) o[k] = mgAny_(b[k], m[k], c[k]);
  ['totalXp', 'answered', 'correct', 'wins', 'losses'].forEach(function (f) { o[f] = Math.max(0, (Number(c[f]) || 0) + (Number(m[f]) || 0) - (Number(b[f]) || 0)); });
  /* 第一隻理化獸存在最外層 */
  var F = ['element', 'eggColor', 'hatch', 'hatched', 'level', 'xp', 'seenHatch'], pk = function (r) { var x = {}; F.forEach(function (f) { if (r[f] !== undefined) x[f] = r[f]; }); return x; }, m0 = mgMon_(pk(b), pk(m), pk(c));
  F.forEach(function (f) { if (m0[f] !== undefined) o[f] = m0[f]; });
  o.mastered = mgList_(b.mastered, m.mastered, c.mastered); o.wrong = mgList_(b.wrong, m.wrong, c.wrong);
  /* 每日訓練：同一天兩台都出了題，就以雲端那份題目為準，答過的合在一起 */
  if (String(m.todayDate || '') > String(c.todayDate || '')) { o.todayDate = m.todayDate; o.todayQs = m.todayQs; o.todayAns = m.todayAns; }
  else if (m.todayDate === c.todayDate) { var a = {}, qs = mgArr_(c.todayQs); [m.todayAns, c.todayAns].forEach(function (x) { for (var q in x || {}) if (qs.indexOf(q) >= 0) a[q] = x[q]; }); o.todayAns = a; }
  if (String(m.lastDay || '') > String(c.lastDay || '')) { o.lastDay = m.lastDay; o.streak = m.streak; }
  var bd = mgDay_({ d: b.battleDate || '', n: b.battleCount || 0 }, { d: m.battleDate || '', n: m.battleCount || 0 }, { d: c.battleDate || '', n: c.battleCount || 0 }); o.battleDate = bd.d; o.battleCount = bd.n;
  var be = b.ext || {}, me = m.ext || {}, ce = c.ext || {}, e = {}; for (k in ce) e[k] = ce[k];
  for (k in me) {
    if (k === 'mons') continue;
    if (mgEq_(be[k], me[k])) continue;
    if (k === 'isle') { var I = mgDay_(be.isle, me.isle, ce.isle); I.e = Math.max(Number(me.isle.e) || 0, Number((ce.isle || {}).e) || 0); e.isle = I; }
    else if (me[k] && typeof me[k] === 'object' && me[k].d !== undefined && !me[k].id) e[k] = mgDay_(be[k], me[k], ce[k]);
    else e[k] = mgAny_(be[k], me[k], ce[k]);
  }
  for (k in be) if (mgE_(me[k]) && !mgE_(be[k])) delete e[k];
  e.mons = mgMons_(be.mons, me.mons, ce.mons);
  o.ext = e;
  return o;
}

function inScope_(q, scope) {
  if (!scope || !scope.length) return true;
  for (var i = 0; i < scope.length; i++) {
    if (scope[i] === q.book || scope[i] === q.book + '/' + q.chapter) return true;
  }
  return false;
}

/* 公開給畫面的怪獸資料（不含 PIN、不含未孵化的屬性） */
function pubMon_(m, i) {
  var o = { i: i, wind: isWind_(m) || undefined, eggColor: m.eggColor, hatch: m.hatch, hatched: !!m.hatched, level: m.level, xp: m.xp, need: m.level >= GAME.LV_MAX ? GAME.SWAP_COST : needXp(m.level), stage: stageOf(m.level) };
  if (m.level >= GAME.LV_MAX) { o.max = true; o.swapCost = GAME.SWAP_COST; }
  if (m.hatched) {
    var e = ELEMENTS[m.element];
    o.element = m.element; o.elementName = e.name; o.trait = e.trait; o.monName = e.stages[o.stage - 1];
    o.stats = statsOf(m); o.beats = e.beats; o.why = e.why;
  }
  return o;
}
/* ---------- 課堂任務：老師設定範圍、目標、獎賞與時限；學生在時限內答對指定題數就自動拿獎賞 ---------- */
function duelOn_(cls) { var d = cls && cls.duel; return !!(d && (d.always || Number(d.until) > now_())); }
function misOn_(cls) { var m = cls && cls.mission; return !!(m && m.id && Number(m.ends) > now_()); }
function misOf_(st, cls) { var x = ext_(st), m = cls.mission; if (!x.mis || x.mis.id !== m.id) x.mis = { id: m.id, ok: 0, n: 0, done: false, asked: [], cur: '' }; return x.mis; }
function misPub_(st, cls) {
  if (!misOn_(cls)) return null;
  var m = cls.mission, x = ext_(st), me = x.mis && x.mis.id === m.id ? x.mis : { ok: 0, n: 0, done: false };
  var o = { id: m.id, title: m.title, goal: m.goal, ends: m.ends, reward: m.reward, ok: me.ok, n: me.n, done: !!me.done };
  if (m.type === 'isle') {
    var ts = misTargets_(m), hv = me.t || [];
    o.type = 'isle'; o.where = misWhere_(m); o.isle = ts[0].isle; o.unit = ts[0].unit;
    o.targets = ts.map(function (t, i) { return { isle: t.isle, unit: t.unit, need: t.need, have: Math.min(t.need, hv[i] || 0), name: tgtName_(t) }; });
  }
  return o;
}
/* ---------- 本節任務（參觀科學島）：老師可以多選主題島和次主題，學生到島上把每個目標的章都蓋到就完成 ----------
 * 次主題：蓋到那一枚章（島上的蓋章條件：做完實驗＋答對 4 題）。整座島：在那座島蓋到老師指定的枚數。
 * 任務開始前就蓋過的章也算，一樣拿獎賞。
 * k：島上存檔在 localStorage 的名稱；u：次主題（順序就是印章編號 1、2、3…） */
var ISLE_CAT = {"A":{"n":"A 物質組成島","k":"sciIsles.v1","u":["原子模型","原子量","元素與化合物","週期表","化學式","粒子與三態","溫度與狀態","物理／化學性質","分離混合物"]},"B":{"n":"B 能量島","k":"sciIsles.B.v1","u":["能量轉換","功與功率","動能位能","力學能守恆","化學能","溫度與熱量","比熱","熱的傳播","熱與物質","光合作用","酵素","呼吸作用","生態系能量"]},"C":{"n":"C 結構功能島","k":"sciIsles.C.v1","u":["過濾法","結晶法","色層分析","化合物鑑定","分子與原子","同素異形體","同分異構物"]},"D":{"n":"D 生物構造島","k":"sciIsles.D.v1","u":["顯微鏡","細胞構造","擴散滲透","組成層次","細胞分裂","消化吸收","心臟血管","血液循環","呼吸系統","維管束與莖","蒸散與氣孔","花的構造","神經構造","刺激與反應","內分泌","恆定性","植物感應","免疫防禦"]},"E":{"n":"E 物質系統島","k":"sciIsles.E.v1","u":["測量","尺度","力的作用","摩擦力","力矩","簡單機械","壓力","浮力","位移與速度","加速度","運動圖形","圓周運動","慣性","運動定律","作用力與反作用力","氣壓","星系","萬有引力"]},"F":{"n":"F 地球環境島","k":"sciIsles.F.v1","u":["地球三圈","地球的水","礦物","三大岩類","岩石循環","大氣組成","大氣分層","太陽系","類地行星","月相","日食月食"]},"G":{"n":"G 演化島","k":"sciIsles.G.v1","u":["無性生殖","減數分裂","動物生殖","植物生殖","生殖系統","孟德爾","基因遺傳","性別血型","突變","生物技術","化石演化","分類與學名","植物分類","動物分類","五界病毒","微生物"]},"H":{"n":"H 地球歷史島","k":"sciIsles.H.v1","u":["化石形成","化石種類","指相化石","地質年代","地層形成","褶皺","斷層","岩脈與侵蝕面","剖面判讀","地層對比"]},"I":{"n":"I 變動的地球島","k":"sciIsles.I.v1","u":["內外營力","地球分層","張裂型交界","聚合與錯動","地震火山","晝夜長短","照射角度","四季成因","氣壓與等壓線","高低氣壓","氣團鋒面","季風","颱風","梅雨寒乾","波浪海流","潮汐"]},"J":{"n":"J 化學反應島","k":"sciIsles.J.v1","u":["反應現象","質量守恆","反應式與莫耳","燃燒與活性","氧化還原","生活氧化還原","電解質","酸與鹼","pH值","中和沉澱","濃度與接觸面積","溫度與催化劑","化學平衡","有機化合物","酯化皂化","常見塑膠"]},"K":{"n":"K 聲光島","k":"sciIsles.K.v1","u":["波的特徵","聲音傳播","聲音三要素","光的直進","光的反射","光的折射","透鏡成像","光學儀器","色散顏色"]},"L":{"n":"L 生態島","k":"sciIsles.L.v1","u":["生態系","族群","非生物因子","交互作用","食物網","能量塔","碳循環","分解者","陸域生態系","水域生態系","演替","人類影響","生物累積","保育行動"]},"M":{"n":"M 科技人文島","k":"sciIsles.M.v1","u":["科學史","生物技術","人造材料","生物處理","電力輸送","用電安全","電費計算","颱風","地震","山崩","空氣汙染","水汙染","重金屬","感官汙染"]},"N":{"n":"N 永續島","k":"sciIsles.N.v1","u":["生物資源","節約能源","5R","廢棄物","生態足跡","溫室效應","暖化與生物","氣候衝擊","減緩調適","化石燃料","再生能源","生質能","新興科技","臺灣能源"]},"Q":{"n":"K2 電磁島","k":"sciIsles.Q.v1","u":["靜電","電流與電壓","歐姆定律","電流熱效應","磁鐵與磁場","電流磁效應","電動機","電磁感應"]}};
if (typeof window !== 'undefined') window.ISLE_CAT = ISLE_CAT;
/* 任務目標清單：[{ isle: 'B', unit: 2, need: 1 }, { isle: 'E', unit: 0, need: 3 }]（unit 0 = 整座島）；舊版單一目標也轉成清單 */
function misTargets_(m) { return m.targets || (m.isle ? [{ isle: m.isle, unit: m.unit || 0, need: m.unit ? 1 : m.goal }] : []); }
function tgtName_(t) { var c = ISLE_CAT[t.isle]; if (!c) return ''; return c.n + (t.unit ? '・' + c.u[t.unit - 1] : t.need >= c.u.length ? '（全島 ' + c.u.length + ' 枚章）' : '（' + t.need + ' 枚章）'); }
function misWhere_(m) { return misTargets_(m).map(tgtName_).join('、'); }
/* 從島上的存檔整理出每座島蓋到的章：{ B: [1, 2, 5], ... } */
function stampsFromData_(data) {
  var out = {};
  Object.keys(ISLE_CAT).forEach(function (L) {
    var c = ISLE_CAT[L], raw = data && data[c.k], o; if (!raw) return;
    try { o = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return; }
    var sp = o && o.stamps; if (!sp || typeof sp !== 'object') return;
    var a = Object.keys(sp).filter(function (k) { return sp[k]; }).map(Number).filter(function (n) { return n >= 1 && n <= c.u.length; }).sort(function (x, y) { return x - y; });
    if (a.length) out[L] = a;
  });
  return out;
}
/* 學生自己的裝置有完整的島上存檔；老師的白板沒有，就用學生紀錄裡的印章摘要 */
function stampsOf_(S, st) {
  var sv = S.getIsle ? S.getIsle(st.key || (st.code + '-' + st.seat)) : null;
  if (sv && sv.data) { var d = null; try { d = typeof sv.data === 'string' ? JSON.parse(sv.data) : sv.data; } catch (e) {} if (d) return stampsFromData_(d); }
  return ext_(st).stp || null;
}
/* 發任務獎賞（答題任務和參觀任務共用） */
function misGrant_(st, cls) {
  var res = {}, ms = monsOf_(st), li = leadOf_(st, ms), ei = eggIndex_(ms), r = cls.mission.reward;
  if (r.kind === 'hatch' && ei >= 0) { res.hatchedNow = applyHatch_(ms[ei], r.amount); res.hatchedIdx = ei; }
  else { var pre = stageOf(ms[li].level), was = ms[li].hatched; res.levelUps = applyXp_(ms[li], r.amount); st.totalXp = (Number(st.totalXp) || 0) + r.amount; res.evolved = was && stageOf(ms[li].level) > pre; res.evolvedIdx = li; }
  res.newEgg = grantEgg_(st, ms); setMons_(st, ms);
  return res;
}
/* 檢查參觀任務的進度；有變化才回傳（呼叫的人負責存檔） */
function misCheck_(S, st, cls, stamps) {
  if (!misOn_(cls) || cls.mission.type !== 'isle') return null;
  var m = cls.mission, mi = misOf_(st, cls); if (mi.done) return null;
  var sp = stamps || stampsOf_(S, st); if (!sp) return null;
  var hv = misTargets_(m).map(function (t) { var a = sp[t.isle] || []; return Math.min(t.need, t.unit ? (a.indexOf(t.unit) >= 0 ? 1 : 0) : a.length); });
  var have = hv.reduce(function (x, y) { return x + y; }, 0);
  var res = { changed: have !== mi.ok || JSON.stringify(hv) !== JSON.stringify(mi.t || []), finished: false, reward: m.reward };
  mi.ok = have; mi.t = hv;
  if (have >= m.goal) { mi.done = true; res.finished = true; var g = misGrant_(st, cls); for (var k in g) res[k] = g[k]; }
  return res.changed || res.finished ? res : null;
}
/* 學生頁面顯示「今天有經驗的場數」：k 代號、u 今天已用、n 每天場數（null＝不限） */
function xpDay_(st, cls) {
  var td = cls && cls._today; if (!td) return null;
  var x = ext_(st), used = function (o, k) { return o && o.d === td ? Number(o[k || 'n']) || 0 : 0; };
  return [
    ['pk', st.battleDate === td ? Number(st.battleCount) || 0 : 0, GAME.BATTLES_PER_DAY],
    ['bs', used(x.bs), gLimit_('bs')], ['cc', used(x.cc), GAME.CC_PER_DAY], ['gs', used(x.gs), GAME.GS_PER_DAY],
    ['gspk', used(x.gsp, 't'), GAME.GSPK_PER_DAY], ['fpk', used(x.fpd), GAME.FPK_PER_DAY], ['team', used(x.tmd), GAME.TEAM_PER_DAY],
    ['lgpk', used(x.lpk), GAME.LGPK_PER_DAY], ['lg', used(x.lg), LEAGUE.PER_DAY]
  ].map(function (r) { return { k: r[0], u: r[1], n: r[2] }; });
}
function pub_(st, cls) {
  var ms = monsOf_(st), lead = leadOf_(st, ms), x = ext_(st);
  var o = {
    id: monsterId(st.code, st.seat), code: st.code, seat: st.seat, name: st.name || '',
    totalXp: st.totalXp, answered: st.answered, correct: st.correct,
    streak: st.streak, wins: st.wins, losses: st.losses,
    todayCount: st.todayDate === (cls && cls._today) ? Object.keys(st.todayAns || {}).length : 0,
    todayTotal: st.todayDate === (cls && cls._today) ? (st.todayQs || []).length : GAME.DAILY,
    mons: ms.map(pubMon_).map(function (o, i) { if (o.max && o.hatched) o.maxNew = !(x.mxs && x.mxs[i]); return o; }), lead: lead,
    nextEgg: nrm_(ms) < GAME.MAX_MONS ? GAME.EGG_LV[nrm_(ms)] : 0,
    form: formOf_(st, ms), formSet: Array.isArray(x.form), hasWind: ms.some(isWind_),
    mission: misPub_(st, cls),
    isle: { today: x.isle && cls && x.isle.d === cls._today ? x.isle.x : 0, cap: GAME.ISLE_DAY_CAP, q: GAME.ISLE_XP_Q, lab: GAME.ISLE_XP_LAB, stamp: GAME.ISLE_XP_STAMP },
    xpd: xpDay_(st, cls)
  };
  /* 夥伴（帶在身邊的那隻）的資料也放在最上層，白板與排行榜直接用 */
  var L = o.mons[lead];
  ['eggColor', 'hatch', 'hatched', 'level', 'xp', 'need', 'stage', 'element', 'elementName', 'trait', 'monName', 'stats', 'beats', 'why'].forEach(function (k) { if (L[k] !== undefined) o[k] = L[k]; });
  o.hatchedCount = o.mons.filter(function (m) { return m.hatched; }).length;
  return o;
}

/* ---------- 驗證 ---------- */
function hashPin_(S, id, pin) { return S.hash('sciHatch:' + String(id).toLowerCase() + ':' + pin); }
/* 網管與老師登入後拿到一張通行證（tok），之後每個動作只送通行證 */
function authStaff_(S, p, needAdmin) {
  var who = p.tok ? S.tokGet(String(p.tok)) : null;
  if (!who) fail_('登入已過期，請重新登入。');
  if (who.role === 'teacher') {
    var t = S.getTeacher(who.id);
    if (!t || !t.active) fail_('這個老師帳號已停用，請洽網管。');
    who.name = t.name;
  }
  if (needAdmin && who.role !== 'admin') fail_('只有網管可以做這件事。');
  return who;
}
function myClass_(S, who, code) {
  var cls = getClass_(S, code);
  if (who.role !== 'admin' && String(cls.owner || '') !== who.id && (cls._co || []).indexOf(who.id) < 0) fail_('這不是你的班級。');
  return cls;
}
function newPin6_() { return String(100000 + rnd_(900000)); }
function classesFor_(S, who) {
  var names = {}; S.listTeachers().forEach(function (t) { names[t.id] = t.name; });
  return S.listClasses().filter(function (c) { return who.role === 'admin' || String(c.owner || '') === who.id || (c._co || []).indexOf(who.id) >= 0; }).map(function (c) {
    c._today = S.today();
    var b = board_(S, c);
    return { code: c.code, name: c.name, count: c.count, hatched: b.hatched, doneToday: b.doneToday, scope: c.scope || [], owner: c.owner || '', ownerName: names[c.owner] || '',
      mine: who.role === 'admin' || String(c.owner || '') === who.id, co: (c._co || []).slice() };
  });
}
function getClass_(S, code) {
  var cls = S.getClass(String(code || '').trim());
  if (!cls) fail_('找不到班級代碼「' + code + '」。');
  cls._today = S.today();
  return cls;
}
function authStudent_(S, p) {
  var cls = getClass_(S, p.code);
  var seat = Number(p.seat);
  var st = S.getStudent(cls.code, seat);
  if (!st) fail_('這個班級沒有 ' + p.seat + ' 號。');
  var lk = 'pin:' + cls.code + '-' + seat;
  if (S.lockCheck && S.lockCheck(lk) >= GAME.PIN_TRIES) fail_('PIN 錯太多次，請 10 分鐘後再試，或請老師確認 PIN。');
  if (String(st.pin) !== String(p.pin || '').trim()) { if (S.lockFail) S.lockFail(lk); fail_('PIN 碼不正確，請向老師確認。'); }
  return { cls: cls, st: st };
}

/* ---------- 每日題目 ---------- */
function ensureDaily_(S, cls, st) {
  var today = S.today();
  if (st.todayDate === today && st.todayQs && st.todayQs.length) return false;
  var index = S.questionIndex();
  var pool = index.filter(function (q) { return inScope_(q, cls.scope); });
  if (!pool.length) pool = index;
  if (!pool.length) fail_('題庫是空的，請老師先匯入題目。');
  var mastered = {}, wrong = {};
  (st.mastered || []).forEach(function (id) { mastered[id] = 1; });
  (st.wrong || []).forEach(function (id) { wrong[id] = 1; });
  var review = shuffle_(pool.filter(function (q) { return wrong[q.id]; })).slice(0, GAME.REVIEW_PER_DAY);
  var fresh = shuffle_(pool.filter(function (q) { return !mastered[q.id] && !wrong[q.id]; }));
  var picks = review.concat(fresh).slice(0, GAME.DAILY);
  if (picks.length < GAME.DAILY) {
    var taken = {}; picks.forEach(function (q) { taken[q.id] = 1; });
    picks = picks.concat(shuffle_(pool.filter(function (q) { return !taken[q.id]; }))).slice(0, GAME.DAILY);
  }
  st.todayDate = today;
  st.todayQs = shuffle_(picks.map(function (q) { return q.id; }));
  st.todayAns = {};
  return true;
}

/* ---------- 對戰共用 ---------- */
/* 出戰隊伍 = 學生在研究室排好的陣形（每排一隻，最多 3 隻），row 告訴戰鬥畫面站哪一排 */
function monUnit_(st, ms, i, row) {
  var m = ms[i], stg = stageOf(m.level), u = { mi: i, seat: st.seat, sname: st.name || '', el: m.element, lv: m.level, stage: stg, mon: ELEMENTS[m.element].stages[stg - 1] };
  if (row) u.row = row; return u;
}
/* 結算時只算真的能出戰的理化獸（開戰時記下的隊伍；沒記到就用目前陣形＋夥伴），避免把沒上場的也算進經驗 */
function usedOk_(st, ms, used, allow, max) {
  if (!Array.isArray(allow) || !allow.length) { allow = teamOf_(st).map(function (u) { return u.mi; }); allow.push(leadOf_(st, ms)); }
  return (used || []).map(Number).filter(function (i, k, arr) { return i >= 0 && i < ms.length && ms[i].hatched && arr.indexOf(i) === k && allow.indexOf(i) >= 0; }).slice(0, max || 6);
}
function teamOf_(st) {
  var ms = monsOf_(st), f = formOf_(st, ms), out = [];
  f.forEach(function (i, r) { if (i >= 0) out.push(monUnit_(st, ms, i, FORM_ROWS[r])); });
  return out;
}
/* 老師端單隻出戰：用夥伴（已孵化），否則用陣形裡等級最高的 */
function pickOne_(st, t) {
  var ms = monsOf_(st), li = leadOf_(st, ms), r = t.filter(function (u) { return u.mi === li; })[0];
  if (r) return r;
  if (ms[li] && ms[li].hatched) return monUnit_(st, ms, li);
  return t.slice().sort(function (a, b) { return b.lv - a.lv; })[0];
}
/* ---------- 服裝加成：讀學生在科學島的穿搭（學校網站版才有），算法與島上相同 ---------- */
function gearOn_(cls) { return String(cls && cls.gear) !== '0'; }
function gearFromData_(data) {
  if (typeof GEAR_SRV === 'undefined' || !data) return null;
  var d; try { d = JSON.parse(data); } catch (e) { return null; }
  var av = null; try { av = JSON.parse(d['sciIsles.avatar'] || 'null'); } catch (e) {}
  var qm = {}; try { qm = JSON.parse(d['sciIsles.gearq'] || '{}') || {}; } catch (e) {}
  var g = av ? GEAR_SRV.G.total(av, GEAR_SRV.I, qm) : { sum: {}, sets: [] };
  var med = 0; try { med = Object.keys(JSON.parse(d['sciIsles.P.v1'] || '{}').medals || {}).length; } catch (e) {}
  if (med) g.sum.atk = Math.min(15, (g.sum.atk || 0) + med);
  if (!Object.keys(g.sum).length) return null;
  return { sum: g.sum, sets: (g.sets || []).map(function (x) { return x.name; }), txt: GEAR_SRV.G.fmt(g.sum) };
}
/* 一次讀好幾位學生的服裝（回傳 key → 加成） */
function gearMap_(S, list) {
  var out = {}; if (!S.getIsle) return out;
  var all = S.allIsles ? S.allIsles() : null;
  list.forEach(function (st) { var k = st.key || (st.code + '-' + st.seat), sv = all ? all[k] : S.getIsle(k); var g = gearFromData_(sv && sv.data !== undefined ? sv.data : sv); if (g) out[k] = g; });
  return out;
}
function gearTxt_(g) { return g ? (g.sets.length ? g.sets.join('、') : '單件服裝') : '沒有'; }

/* ---------- 班級看板 ---------- */
function board_(S, cls) {
  var list = S.listStudents(cls.code).sort(function (a, b) { return a.seat - b.seat; });
  var students = list.map(function (st) { return pub_(st, cls); });
  var hatched = students.filter(function (s) { return s.hatchedCount > 0; }).length;
  var doneToday = students.filter(function (s) { return s.todayCount >= s.todayTotal && s.todayCount > 0; }).length;
  return {
    cls: { code: cls.code, name: cls.name, count: cls.count, scope: cls.scope || [], qsubj: cls.qsubj || [], qnat: cls.qnat !== false, qpick: cls.qpick || {}, gear: gearOn_(cls), mission: misOn_(cls) ? cls.mission : null, duel: duelOn_(cls) ? cls.duel : null, panel: cls.panel || {} },
    students: students, hatched: hatched, doneToday: doneToday, today: S.today()
  };
}

/* ============================================================
 *  API：每個動作都收一個 payload，回傳純資料
 * ============================================================ */
var API = {
  /* ----- 公開 ----- */
  bankInfo: function (S) {
    var idx = S.questionIndex(), books = {};
    idx.forEach(function (q) {
      var b = books[q.book] || (books[q.book] = { book: q.book, count: 0, chapters: {} });
      b.count++; b.chapters[q.chapter] = (b.chapters[q.chapter] || 0) + 1;
    });
    /* 依冊別順序排（第一冊、第二冊…），不是依字碼排 */
    var N = '一二三四五六七八九十', num = function (b) { var m = /第(.)冊/.exec(b); return m ? N.indexOf(m[1]) : 99; };
    return { total: idx.length, books: Object.keys(books).sort(function (a, b) { return num(a) - num(b) || (a < b ? -1 : 1); }).map(function (k) {
      var b = books[k];
      var ord = CH_ORDER[b.book] || [], at = function (c) { var i = ord.indexOf(c); return c === '' ? 999 : i < 0 ? 500 : i; };
      return { book: b.book, count: b.count, chapters: Object.keys(b.chapters).sort(function (x, y) { return at(x) - at(y); }).map(function (c) { return { name: c, count: b.chapters[c] }; }) };
    }) };
  },
  lookup: function (S, p) {
    var id = String(p.id || '').trim();
    if (id.length < 3) fail_('請輸入完整的怪獸編號（班級代碼＋兩位座號）。');
    var cls = getClass_(S, id.slice(0, -2));
    var st = S.getStudent(cls.code, Number(id.slice(-2)));
    if (!st) fail_('找不到怪獸編號 ' + id + '。');
    return pub_(st, cls);
  },

  /* ----- 學生 ----- */
  studentLogin: function (S, p) {
    var a = authStudent_(S, p), st = a.st;
    var mr = misCheck_(S, st, a.cls); if (mr) S.saveStudent(st);
    var ms = monsOf_(st), newEgg = mr && mr.newEgg >= 0 ? mr.newEgg : grantEgg_(st, ms);
    if (newEgg >= 0 && !(mr && mr.newEgg >= 0)) { setMons_(st, ms); S.saveStudent(st); }
    if (!ms.some(isWind_) && S.getIsle) { var sv0 = S.getIsle(st.key || (st.code + '-' + st.seat)); if (grantWind_(st, ms, sv0 && sv0.data !== undefined ? sv0.data : sv0) >= 0) { setMons_(st, ms); S.saveStudent(st); } }
    var unseen = ms.map(function (m, i) { return m.hatched && m.seenHatch === false ? i : -1; }).filter(function (i) { return i >= 0; });
    return { me: pub_(st, a.cls), clsName: a.cls.name, seenHatch: !unseen.length, unseen: unseen, newEgg: newEgg, battlesLeft: battlesLeft_(S, st), bossLeft: bossLeft_(S, st), ccLeft: gLeft_(S, st, 'cc'), mis: mr && mr.finished ? mr : null, duel: duelOn_(a.cls) ? Number(a.cls.duel.until) : 0, panel: a.cls.panel || {} };
  },
  /* 只讀：拿自己最新的資料（別台裝置有新進度時更新畫面用） */
  meNow: function (S, p) { var a = authStudent_(S, p); return { me: pub_(a.st, a.cls), battlesLeft: battlesLeft_(S, a.st), bossLeft: bossLeft_(S, a.st), ccLeft: gLeft_(S, a.st, 'cc') }; },
  setLead: function (S, p) {
    var a = authStudent_(S, p), st = a.st, ms = monsOf_(st), i = Number(p.i);
    if (!(i >= 0 && i < ms.length)) fail_('找不到這隻理化獸。');
    ext_(st).lead = i; S.saveStudent(st);
    return { me: pub_(st, a.cls) };
  },
  /* 出戰陣形：form = [前排, 中排, 後排]（理化獸編號，-1 = 空著），至少要有一隻 */
  setForm: function (S, p) {
    var a = authStudent_(S, p), st = a.st, ms = monsOf_(st), f = p.form, seen = {}, n = 0;
    if (!Array.isArray(f) || f.length !== 3) fail_('陣形格式不正確。');
    f = f.map(function (i) { i = Number(i); if (!(i >= 0)) return -1; if (!ms[i] || !ms[i].hatched) fail_('找不到這隻理化獸。'); if (seen[i]) fail_('同一隻不能站兩排。'); seen[i] = 1; n++; return i; });
    if (!n) fail_('至少要派一隻上場。');
    ext_(st).form = f; S.saveStudent(st);
    return { me: pub_(st, a.cls) };
  },
  /* 滿級（Lv40）看過換屬性說明後記下來，不再重複跳出 */
  seenMax: function (S, p) {
    var a = authStudent_(S, p), st = a.st, ms = monsOf_(st), i = Number(p.i);
    if (!(i >= 0 && i < ms.length)) fail_('找不到這隻理化獸。');
    var x = ext_(st); if (!x.mxs || typeof x.mxs !== 'object') x.mxs = {}; x.mxs[i] = 1; S.saveStudent(st);
    return { me: pub_(st, a.cls) };
  },
  /* 滿級的理化獸換成另一種屬性：扣滿級後累積的經驗，等級保留 */
  swapEl: function (S, p) {
    var a = authStudent_(S, p), st = a.st, ms = monsOf_(st), i = Number(p.i), m = ms[i], el = String(p.element || '');
    if (!m || !m.hatched) fail_('找不到這隻理化獸。');
    if (m.level < GAME.LV_MAX) fail_('要到 Lv' + GAME.LV_MAX + ' 才能換屬性。');
    if (isWind_(m) || el === WIND) fail_('風系嵐羽目前不能換屬性。');
    if (!ELEMENTS[el] || el === m.element) fail_('請選一個不同的屬性。');
    if ((Number(m.xp) || 0) < GAME.SWAP_COST) fail_('滿級後的經驗還不夠，還差 ' + (GAME.SWAP_COST - (Number(m.xp) || 0)) + ' XP。');
    var from = m.element; m.xp -= GAME.SWAP_COST; m.element = el;
    setMons_(st, ms);
    var x = ext_(st); if (!x.mxs || typeof x.mxs !== 'object') x.mxs = {}; x.mxs[i] = 1;
    S.saveStudent(st);
    return { me: pub_(st, a.cls), from: from, to: el, idx: i, cost: GAME.SWAP_COST };
  },
  daily: function (S, p) {
    var a = authStudent_(S, p), st = a.st;
    if (ensureDaily_(S, a.cls, st)) S.saveStudent(st);
    var qs = S.getQuestions(st.todayQs);
    return {
      me: pub_(st, a.cls),
      questions: qs.map(function (q) {
        var r = st.todayAns[q.id];
        return { id: q.id, book: q.book, chapter: q.chapter, stem: q.stem, A: q.A, B: q.B, C: q.C, D: q.D, image: q.image || '',
                 result: r ? { choice: r.c, correct: r.ok, answer: q.answer, explanation: q.explanation } : null };
      })
    };
  },
  answer: function (S, p) {
    var a = authStudent_(S, p), st = a.st, cls = a.cls;
    ensureDaily_(S, cls, st);
    var qid = String(p.qid), choice = String(p.choice || '').toUpperCase();
    if (st.todayQs.indexOf(qid) < 0) fail_('這題不在今天的訓練裡，請重新整理。');
    if (st.todayAns[qid]) fail_('這題已經作答過了。');
    if (['A', 'B', 'C', 'D'].indexOf(choice) < 0) fail_('請選擇 A、B、C 或 D。');
    var q = S.getQuestions([qid])[0];
    if (!q) fail_('題庫裡找不到這題，可能已被老師刪除。');
    var ok = choice === String(q.answer).trim().toUpperCase();
    st.todayAns[qid] = { c: choice, ok: ok };
    st.answered++; if (ok) st.correct++;
    st.mastered = (st.mastered || []).filter(function (x) { return x !== qid; });
    st.wrong = (st.wrong || []).filter(function (x) { return x !== qid; });
    if (ok) st.mastered.push(qid); else st.wrong.push(qid);
    if (st.wrong.length > 200) st.wrong = st.wrong.slice(-200);

    var xp = ok ? GAME.XP_RIGHT : GAME.XP_WRONG, hatch = ok ? GAME.HATCH_RIGHT : GAME.HATCH_WRONG;
    var done = Object.keys(st.todayAns).length >= st.todayQs.length, bonus = false;
    if (done) {
      bonus = true; xp += GAME.XP_FINISH; hatch += GAME.HATCH_FINISH;
      var today = S.today();
      st.streak = st.lastDay === S.yesterday() ? st.streak + 1 : 1;
      st.lastDay = today;
    }
    var ms = monsOf_(st), li = leadOf_(st, ms), lead = ms[li], ei = eggIndex_(ms);
    var prevStage = stageOf(lead.level), wasHatched = lead.hatched;
    var ups = applyXp_(lead, xp); st.totalXp = (Number(st.totalXp) || 0) + xp;
    var hatchedNow = ei >= 0 ? applyHatch_(ms[ei], hatch) : false;
    var newEgg = grantEgg_(st, ms);
    setMons_(st, ms);
    S.saveStudent(st);
    S.logAnswer({ code: st.code, seat: st.seat, qid: qid, choice: choice, ok: ok });
    return {
      correct: ok, answer: q.answer, explanation: q.explanation, xpGain: xp, hatchGain: ei >= 0 ? hatch : 0,
      levelUps: ups, evolved: wasHatched && stageOf(lead.level) > prevStage, evolvedIdx: li, hatchedNow: hatchedNow, hatchedIdx: ei, newEgg: newEgg,
      done: done, bonus: bonus, me: pub_(st, cls)
    };
  },
  seenHatch: function (S, p) {
    var a = authStudent_(S, p), ms = monsOf_(a.st), ch = false;
    ms.forEach(function (m) { if (m.seenHatch === false) { m.seenHatch = true; ch = true; } });
    if (ch) { setMons_(a.st, ms); S.saveStudent(a.st); }
    return { me: pub_(a.st, a.cls) };
  },
  arenaInfo: function (S, p) {
    var a = authStudent_(S, p), st = a.st;
    var mates = S.listStudents(a.cls.code).filter(function (o) { return o.seat !== st.seat; }).map(function (o) {
      var t = teamOf_(o); if (!t.length) return null;
      var ms = monsOf_(o), L = ms[leadOf_(o, ms)];
      return { seat: o.seat, name: o.name || '', team: t.map(function (u) { return { el: u.el, lv: u.lv, stage: u.stage, mon: u.mon }; }), wins: o.wins || 0 };
    }).filter(Boolean).sort(function (x1, x2) { return x1.seat - x2.seat; });
    return {
      mates: mates, battlesLeft: battlesLeft_(S, st)
    };
  },
  battleStart: function (S, p) {
    var a = authStudent_(S, p), st = a.st, x = ext_(st);
    var mine = teamOf_(st);
    if (!mine.length) fail_('你的蛋還沒孵化，先完成每日訓練讓它孵出來吧！');
    if (battlesLeft_(S, st) <= 0) fail_('今天的 ' + GAME.BATTLES_PER_DAY + ' 次挑戰已經用完，明天再來。');
    var cfg = { mode: 'student', teamA: mine.map(function (u) { u.seat = 0; return u; }), cpuAns: 0.62, cpuK: 0.25 };
    var seat = Number(p.opp), opp = S.getStudent(a.cls.code, seat);
    if (!opp || seat === st.seat) fail_('找不到這位同學。');
    cfg.teamB = teamOf_(opp);
    if (!cfg.teamB.length) fail_('對方的蛋還沒孵化，暫時不能對戰。');
    cfg.foeName = seat + ' 號' + (opp.name ? ' ' + opp.name : ''); cfg.title = '挑戰同學';
    cfg.note = '勝利每隻出戰的理化獸 +' + GAME.XP_WIN + ' XP，輸了也有 +' + GAME.XP_LOSE + ' XP。開始戰鬥就算一次挑戰。';
    if (gearOn_(a.cls)) {
      var gm = gearMap_(S, [st, opp]), gA = gm[st.key], gB = gm[opp.key];
      cfg.teamA.forEach(function (u) { if (gA) u.g = gA.sum; }); cfg.teamB.forEach(function (u) { if (gB) u.g = gB.sum; });
      cfg.note += '<br>服裝加成：你（' + gearTxt_(gA) + '）・對手（' + gearTxt_(gB) + '）';
    }
    x.pend = { tok: String(Date.now()) + rnd_(1000), id: seat, mi: mine.map(function (u) { return u.mi; }) };
    S.saveStudent(st);
    /* 對戰題目用自然科學島的題庫（內建在對戰畫面裡），不用會考題 */
    cfg.tok = x.pend.tok;
    cfg.qsubj = (a.cls && a.cls.qsubj) || [];
    cfg.qpick = (a.cls && a.cls.qpick) || {};
    cfg.noNatural = !!(a.cls && a.cls.qnat === false);
    return { cfg: cfg, battlesLeft: battlesLeft_(S, st) };
  },
  /* 按下「開始戰鬥」才算一次挑戰（在出戰準備畫面離開不扣次數） */
  battleGo: function (S, p) {
    var a = authStudent_(S, p), st = a.st, x = ext_(st), pd = x.pend;
    if (!pd || String(p.tok) !== String(pd.tok) || pd.go) return { battlesLeft: battlesLeft_(S, st) };
    var today = S.today();
    if (st.battleDate !== today) { st.battleDate = today; st.battleCount = 0; }
    st.battleCount++; pd.go = 1; S.saveStudent(st);
    return { battlesLeft: battlesLeft_(S, st) };
  },
  /* 單機挑戰理化大魔王：按開始扣一場（每天 5 場），結束時依難度給經驗給主力理化獸；色塊對決、Go shoot 每天前 5 場有經驗，之後照玩不加經驗 */
  bossGo: function (S, p) {
    var a = authStudent_(S, p), st = a.st, x = ext_(st), ms = monsOf_(st), li = leadOf_(st, ms);
    if (!ms[li] || !ms[li].hatched) fail_('你的蛋還沒孵化，先完成每日訓練讓它孵出來吧！');
    var bo = window.BOSS_OPEN_AT ? Date.parse(window.BOSS_OPEN_AT) : 0;
    if (bo && now_() < bo && p.g !== 'cc' && p.g !== 'gs') { var bt = new Date(bo + 288e5); fail_('理化大魔王 ' + (bt.getUTCMonth() + 1) + '/' + bt.getUTCDate() + ' ' + bt.getUTCHours() + ':' + String(bt.getUTCMinutes()).padStart(2, '0') + ' 開放挑戰，到時候再來吧！'); }
    var soft = p.g === 'cc' || p.g === 'gs', nx = gLeft_(S, st, p.g) === 0 ? 1 : 0;   /* 色塊對決、Go shoot：超過每天場數照玩，只是不加經驗 */
    if (nx && !soft) fail_('今天的 ' + gLimit_(p.g) + ' 場大魔王挑戰已經打完，明天再來。');
    var g = gKey_(p.g), diff = GAME.BOSS_WIN[p.diff] ? p.diff : 'norm', today = S.today(), b = x[g] && x[g].d === today ? x[g] : { d: today, n: 0 };
    b.n = (Number(b.n) || 0) + 1; x[g] = b;
    var mi = p.mi != null && ms[Number(p.mi)] && ms[Number(p.mi)].hatched ? Number(p.mi) : li;   /* Go shoot：經驗給出戰的那隻 */
    x.bpend = { tok: 'B' + Date.now() + rnd_(1000), diff: diff, t: now_(), g: g, mi: mi, nx: nx };
    S.saveStudent(st);
    return { tok: x.bpend.tok, left: gLeft_(S, st, g), nx: nx, lim: gLimit_(g) };
  },
  bossEnd: function (S, p) {
    var a = authStudent_(S, p), st = a.st, x = ext_(st), pd = x.bpend;
    if (!pd || String(p.tok) !== String(pd.tok)) return { gain: 0, left: gLeft_(S, st, p.g), me: pub_(st, a.cls) };
    delete x.bpend;
    var win = p.win === true || p.win === 1, secs = (now_() - pd.t) / 1000;
    if (win && secs < 40) win = false;   /* 太快打完不算勝利（防止直接送出結果） */
    var gain = pd.nx ? 0 : win ? GAME.BOSS_WIN[pd.diff] : GAME.BOSS_LOSE[pd.diff];
    var ms = monsOf_(st), li = pd.mi != null && ms[pd.mi] ? pd.mi : leadOf_(st, ms), pre = stageOf(ms[li].level), ups = applyXp_(ms[li], gain);
    st.totalXp = (Number(st.totalXp) || 0) + gain;
    var ev = [{ i: li, levelUps: ups, evolved: stageOf(ms[li].level) > pre }], newEgg = grantEgg_(st, ms);
    setMons_(st, ms); S.saveStudent(st);
    return { win: win, diff: pd.diff, gain: gain, nx: pd.nx ? 1 : 0, lim: gLimit_(pd.g), events: ev, newEgg: newEgg, me: pub_(st, a.cls), left: gLeft_(S, st, pd.g), g: pd.g };
  },
  battleEnd: function (S, p) {
    var a = authStudent_(S, p), st = a.st, x = ext_(st), pd = x.pend;
    if (!pd || String(p.tok) !== String(pd.tok)) fail_('這場對戰已經結算過了。');
    delete x.pend;
    var ms = monsOf_(st), win = p.result === 'A', quit = p.result === 'quit' && !pd.go, over = false;
    /* 沒按「開始戰鬥」就送出結果（正常畫面不會這樣）：結算時補扣一次；今天次數已用完就沒有經驗 */
    if (!pd.go && !quit) { var td = S.today(); if (st.battleDate !== td) { st.battleDate = td; st.battleCount = 0; } if (st.battleCount >= GAME.BATTLES_PER_DAY) over = true; else st.battleCount++; }
    var used = usedOk_(st, ms, p.used, pd.mi, 6);
    var left = quit || p.result === 'quit' || p.retreat === true;   /* 中途離開／撤退：沒有經驗，要完整打完（輸或贏）才有 */
    var gain = left || over ? 0 : win ? GAME.XP_WIN : GAME.XP_LOSE;
    if (!quit) { if (win && !left) st.wins++; else st.losses++; }
    var ev = used.map(function (i) { var pre = stageOf(ms[i].level), ups = applyXp_(ms[i], gain); return { i: i, levelUps: ups, evolved: stageOf(ms[i].level) > pre }; });
    st.totalXp = (Number(st.totalXp) || 0) + gain * used.length;
    var newEgg = grantEgg_(st, ms);
    setMons_(st, ms); S.saveStudent(st);
    return { win: win, quit: quit, left: left, xpGain: gain, events: ev, newEgg: newEgg, me: pub_(st, a.cls), battlesLeft: battlesLeft_(S, st) };
  },

  /* 選題記憶（qmem.js）：帶 pin 的記在學生自己、老師的記在班級 */
  qMemGet: function (S, p) {
    if (p.pin != null) return ext_(authStudent_(S, p).st).qmem || null;
    return myClass_(S, authStaff_(S, p), p.code).qmem || null;
  },
  qMemSet: function (S, p) {
    var m = p.mem || {}, v = { s: String(m.s || '').slice(0, 120000), w: String(m.w || '').slice(0, 6000), n: Number(m.n) || 0 };
    if (p.pin != null) { var st = authStudent_(S, p).st; if (S.saveQmem) S.saveQmem(st.code, st.seat, v); else { ext_(st).qmem = v; S.saveStudent(st); } }
    else { var cls = myClass_(S, authStaff_(S, p), p.code); if (S.saveQmem) S.saveQmem(cls.code, null, v); else { cls.qmem = v; S.saveClass(cls); } }
    return {};
  },

  /* ----- 網管與老師 ----- */
  /* 帳號＋密碼（網管）或帳號＋6 碼 PIN（老師）登入；已登入時只帶 tok 也能重新整理班級列表 */
  teacherLogin: function (S, p) {
    var who;
    if (p.tok && !p.id) who = authStaff_(S, p);
    else {
      var id = String(p.id || '').trim(), pw = String(p.pw || '').trim(), lk = 'staff:' + id.toLowerCase();
      if (!id || !pw) fail_('請輸入帳號和密碼。');
      if (S.lockCheck(lk) >= GAME.STAFF_TRIES) fail_('密碼錯太多次，請 15 分鐘後再試。');
      var adm = S.adminAccount();
      if (adm.id && id.toLowerCase() === adm.id.toLowerCase()) {
        if (!adm.ok(pw)) { S.lockFail(lk, 900); fail_('帳號或密碼不正確。'); }
        who = { role: 'admin', id: adm.id, name: '網管' };
      } else {
        var t = S.getTeacher(id);
        if (!t || t.pinHash !== hashPin_(S, t.id, pw)) {
          S.lockFail(lk, 900);
          fail_(adm.id || S.listTeachers().length ? '帳號或密碼不正確。' : '網管帳號還沒設定：請網管到試算表「設定」工作表填入網管帳號與密碼。');
        }
        if (!t.active) fail_('這個老師帳號已停用，請洽網管。');
        who = { role: 'teacher', id: t.id, name: t.name };
      }
      who.tok = S.tokNew(who);
    }
    var out = { tok: who.tok || p.tok, role: who.role, id: who.id, name: who.name, classes: classesFor_(S, who) };
    if (who.role === 'admin') { out.teachers = API.adminTeachers(S, { tok: out.tok }).teachers; out.apps = API.adminApps(S, { tok: out.tok }).apps; }
    return out;
  },
  teacherLayout: function (S, p) {
    var who = authStaff_(S, p); if (who.role !== 'teacher') return { layout: null };
    var t = S.getTeacher(who.id);
    if (p.layout) { t.layout = p.layout; S.saveTeacher(t); }
    else if (p.reset) { delete t.layout; S.saveTeacher(t); }
    return { layout: t.layout || null };
  },
  logout: function (S, p) { if (p.tok) S.tokDel(String(p.tok)); return {}; },
  changePin: function (S, p) {
    var who = authStaff_(S, p);
    if (who.role !== 'teacher') fail_('網管密碼請到試算表「設定」工作表修改。');
    var t = S.getTeacher(who.id), oldPin = String(p.old || '').trim(), pin = String(p.pin || '').trim();
    if (t.pinHash !== hashPin_(S, t.id, oldPin)) fail_('原本的 PIN 不正確。');
    if (!/^\d{6}$/.test(pin)) fail_('新的 PIN 請輸入 6 個數字。');
    t.pinHash = hashPin_(S, t.id, pin); S.saveTeacher(t);
    return { ok: true };
  },
  adminTeachers: function (S, p) {
    authStaff_(S, p, true);
    var n = {}; S.listClasses().forEach(function (c) { if (c.owner) n[c.owner] = (n[c.owner] || 0) + 1; });
    return { teachers: S.listTeachers().map(function (t) { return { id: t.id, name: t.name, active: !!t.active, classes: n[t.id] || 0, createdAt: t.createdAt }; }) };
  },
  adminAddTeacher: function (S, p) {
    authStaff_(S, p, true);
    var name = String(p.name || '').trim().slice(0, 20);
    if (!name) fail_('請輸入老師姓名。');
    var all = S.listTeachers(), used = {}, k = all.length + 1, id;
    all.forEach(function (t) { used[t.id.toLowerCase()] = 1; });
    do { id = 'T' + pad2_(k++); } while (used[id.toLowerCase()]);
    var pin = newPin6_();
    S.saveTeacher({ id: id, name: name, pinHash: hashPin_(S, id, pin), active: true, createdAt: S.today() });
    return { id: id, name: name, pin: pin, teachers: API.adminTeachers(S, p).teachers };
  },
  /* 老師自己申請帳號（不用登入）；網管在後台核准 */
  teacherApply: function (S, p) {
    var name = String(p.name || '').trim().slice(0, 20), school = String(p.school || '').trim().slice(0, 30),
      email = String(p.email || '').trim().slice(0, 80), note = String(p.note || '').trim().slice(0, 200);
    if (!name) fail_('請輸入姓名。');
    if (!school) fail_('請輸入學校名稱。');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail_('Email 格式不正確，核准後要寄帳號給你。');
    var lk = 'apply:' + email.toLowerCase();
    if (S.lockCheck(lk) >= 3) fail_('這個 Email 已經送出好幾次了，請等網管處理。');
    var all = S.listApps(), pend = all.filter(function (a) { return a.status === 'wait'; });
    if (pend.some(function (a) { return String(a.email).toLowerCase() === email.toLowerCase(); })) fail_('這個 Email 已經在等待核准了，請耐心等候。');
    if (pend.length >= 200) fail_('目前申請人數太多，請稍後再試。');
    S.lockFail(lk, 86400);
    S.saveApp({ id: 'A' + Date.now().toString(36).toUpperCase(), name: name, school: school, email: email, note: note, status: 'wait', createdAt: S.today(), teacherId: '' });
    return { ok: true };
  },
  adminApps: function (S, p) {
    authStaff_(S, p, true);
    return { apps: S.listApps().filter(function (a) { return a.status === 'wait'; }).map(function (a) { return { id: a.id, name: a.name, school: a.school, email: a.email, note: a.note, createdAt: a.createdAt }; }) };
  },
  adminApprove: function (S, p) {
    authStaff_(S, p, true);
    var a = S.listApps().filter(function (x) { return x.id === p.id; })[0];
    if (!a || a.status !== 'wait') fail_('這筆申請已經處理過了。');
    var r = API.adminAddTeacher(S, { tok: p.tok, name: a.name });
    a.status = 'ok'; a.teacherId = r.id; S.saveApp(a);
    var url = String(p.url || '').slice(0, 300);
    r.mailed = S.sendMail(a.email, '對戰吧！理化獸：老師帳號已開通',
      a.name + ' 老師您好：\n\n您申請的老師帳號已經開通。\n帳號：' + r.id + '\nPIN：' + r.pin + '\n' + (url ? '登入網址：' + url + '\n' : '') +
      '\n登入後請到「修改我的 PIN」換成自己記得的號碼。\n\n對戰吧！理化獸・作者：辛巴王');
    r.email = a.email; r.apps = API.adminApps(S, p).apps;
    return r;
  },
  adminReject: function (S, p) {
    authStaff_(S, p, true);
    var a = S.listApps().filter(function (x) { return x.id === p.id; })[0];
    if (!a || a.status !== 'wait') fail_('這筆申請已經處理過了。');
    a.status = 'no'; S.saveApp(a);
    return { apps: API.adminApps(S, p).apps };
  },
  adminResetTeacher: function (S, p) {
    authStaff_(S, p, true);
    var t = S.getTeacher(p.id); if (!t) fail_('找不到這位老師。');
    var pin = newPin6_(); t.pinHash = hashPin_(S, t.id, pin); S.saveTeacher(t);
    S.lockClear('staff:' + t.id.toLowerCase());
    return { id: t.id, name: t.name, pin: pin };
  },
  adminSetTeacher: function (S, p) {
    authStaff_(S, p, true);
    var t = S.getTeacher(p.id); if (!t) fail_('找不到這位老師。');
    if (p.name != null && String(p.name).trim()) t.name = String(p.name).trim().slice(0, 20);
    if (p.active != null) t.active = !!p.active;
    S.saveTeacher(t);
    return { teachers: API.adminTeachers(S, p).teachers };
  },
  adminAssignClass: function (S, p) {
    var who = authStaff_(S, p, true), cls = getClass_(S, p.code), owner = String(p.owner || '');
    if (owner && !S.getTeacher(owner)) fail_('找不到這位老師。');
    cls.owner = owner;
    var save = {}; for (var k in cls) if (k.charAt(0) !== '_') save[k] = cls[k];
    S.saveClass(save);
    return { classes: classesFor_(S, who) };
  },
  createClass: function (S, p) {
    var who = authStaff_(S, p);
    if (who.role !== 'teacher') fail_('網管帳號只管理老師帳號。班級請由老師用自己的帳號登入後建立。');
    var code = String(p.code || '').trim(), name = String(p.name || '').trim(), count = Number(p.count);
    if (!/^[A-Za-z0-9]{2,8}$/.test(code)) fail_('班級代碼請用 2～8 個英文字母或數字，例如 803。');
    if (!name) fail_('請輸入班級名稱。');
    if (!(count >= 1 && count <= 60 && Math.floor(count) === count)) fail_('學生人數請輸入 1～60。');
    if (S.getClass(code)) fail_('班級代碼 ' + code + ' 已經有人使用了（全校共用，不能重複）。');
    var cls = { code: code, name: name, count: count, scope: p.scope || [], createdAt: S.today(), owner: who.role === 'teacher' ? who.id : String(p.owner || '') };
    S.saveClass(cls);
    var list = [];
    for (var i = 1; i <= count; i++) list.push(newStudent_(code, i));
    S.addStudents(list);
    cls._today = S.today();
    return board_(S, cls);
  },
  board: function (S, p) {
    return board_(S, myClass_(S, authStaff_(S, p), p.code));
  },
  updateClass: function (S, p) {
    var cls = myClass_(S, authStaff_(S, p), p.code);
    if (p.name != null && String(p.name).trim()) cls.name = String(p.name).trim();
    if (p.scope) cls.scope = p.scope;
    if (Array.isArray(p.qsubj)) cls.qsubj = p.qsubj.filter(function (k) { return SUBJ_KEYS.indexOf(k) >= 0; }).slice(0, 10);
    if (typeof p.qnat === 'boolean') cls.qnat = p.qnat;
    if (p.qpick && typeof p.qpick === 'object') {
      var qp = {}; Object.keys(p.qpick).forEach(function (k) {
        if (k !== 'NAT' && SUBJ_KEYS.indexOf(k) < 0) return;
        var a = Array.isArray(p.qpick[k]) ? p.qpick[k].map(String).filter(function (v) { return v.length <= 12; }).slice(0, 60) : [];
        if (a.length) qp[k] = a;
      });
      cls.qpick = qp;
    }
    if (cls.qnat === false && !(cls.qsubj || []).length) fail_('自然科學島和其他科目至少要勾選一個。');
    if (p.gear != null) cls.gear = p.gear ? '1' : '0';
    /* 配電盤：{ 功能代號: 1|0 }，只收英數字代號，最多 300 個（考卷狀態 ex_ 也放這裡）*/
    if (p.panel && typeof p.panel === 'object') {
      var pn = {}; Object.keys(cls.panel || {}).forEach(function (k) { pn[k] = cls.panel[k]; });
      Object.keys(p.panel).forEach(function (k) { if (/^[a-z0-9_]{1,16}$/.test(k)) pn[k] = Number(p.panel[k]) ? 1 : 0; });
      cls.panel = {}; Object.keys(pn).slice(0, 300).forEach(function (k) { cls.panel[k] = pn[k]; });
      /* 娛樂爆破是免登入也能玩的：另外寫一份公開旗標，沒登入過的裝置也讀得到（寫不進去就算了，不影響配電盤） */
      if (S.pubFlag && p.panel.ccfun != null) S.pubFlag('ccfun', cls.panel.ccfun ? 1 : 0);
    }
    /* 課堂監控：on 開始、pause 暫停、off 結束（學生頁面依這個決定要不要記錄離開） */
    /* 老師按「通知」：to 是座號，0 代表全班；學生端只在 3 分鐘內、還沒看過的通知才跳出 */
    if (p.nudge) { var nt = Math.round(Number(p.nudge.to) || 0); cls.nudge = { id: 'N' + Date.now().toString(36) + Math.floor(Math.random() * 100), to: nt >= 0 && nt <= 99 ? nt : 0, msg: String(p.nudge.msg || '請回到課堂畫面，專心上課。').slice(0, 40), at: window.fbNow ? window.fbNow() : Date.now() }; }
    if (p.mon != null) { var mt = window.fbNow ? window.fbNow() : Date.now(); cls.mon = p.mon === 'on' ? { on: true, at: mt } : p.mon === 'pause' ? { on: false, paused: true, at: mt } : null; }   // 用伺服器時間，學生端才判斷得準
    if (p.count != null) {
      var n = Number(p.count);
      if (!(n >= 1 && n <= 60)) fail_('學生人數請輸入 1～60。');
      if (n > cls.count) {
        var add = [];
        for (var i = cls.count + 1; i <= n; i++) if (!S.getStudent(cls.code, i)) add.push(newStudent_(cls.code, i));
        if (add.length) S.addStudents(add);
        cls.count = n;
      }
    }
    if (p.names) {
      var list = S.listStudents(cls.code);
      list.forEach(function (st) {
        if (Object.prototype.hasOwnProperty.call(p.names, st.seat)) { st.name = String(p.names[st.seat] || '').slice(0, 12); S.saveStudent(st); }
      });
    }
    var save = {}; for (var k in cls) if (k.charAt(0) !== '_') save[k] = cls[k];
    S.saveClass(save);
    return board_(S, cls);
  },
  pins: function (S, p) {
    var cls = myClass_(S, authStaff_(S, p), p.code);
    return { cls: { code: cls.code, name: cls.name }, list: S.listStudents(cls.code).sort(function (a, b) { return a.seat - b.seat; })
      .map(function (st) { return { seat: st.seat, name: st.name, pin: st.pin, id: monsterId(st.code, st.seat) }; }) };
  },
  resetPin: function (S, p) {
    var cls = myClass_(S, authStaff_(S, p), p.code), st = S.getStudent(cls.code, Number(p.seat));
    if (!st) fail_('找不到這位學生。');
    st.pin = String(1000 + rnd_(9000)); S.saveStudent(st);
    return { seat: st.seat, pin: st.pin };
  },
  /* 老師重設同學：怪獸、等級、經驗、紀錄全部回到剛建帳號的狀態，只保留座號、姓名與密碼 */
  resetStudent: function (S, p) {
    var cls = myClass_(S, authStaff_(S, p), p.code), seats = (p.seats || []).map(Number);
    if (!seats.length) fail_('請先選擇學生。');
    var done = 0;
    seats.forEach(function (seat) {
      var st = S.getStudent(cls.code, seat); if (!st) return;
      var fresh = newStudent_(cls.code, seat);
      fresh.name = st.name || ''; fresh.pin = st.pin;
      fresh._reset = 1; S.saveStudent(fresh); done++;
    });
    if (!done) fail_('找不到這些學生。');
    return board_(S, cls);
  },
  reward: function (S, p) {
    var who = authStaff_(S, p), cls = myClass_(S, who, p.code), seats = (p.seats || []).map(Number), amt = Number(p.amount) || 0, events = [];
    if (!seats.length) fail_('請先選擇學生。');
    if (['hatch', 'xp', 'hatchNow', 'egg', 'xpDown', 'xpZero'].indexOf(p.kind) < 0) fail_('獎勵種類不正確。');
    seats.forEach(function (seat) {
      var st = S.getStudent(cls.code, seat); if (!st) return;
      var ms = monsOf_(st), li = p.mi != null && ms[Number(p.mi)] ? Number(p.mi) : leadOf_(st, ms), ei = eggIndex_(ms);
      var ev = { seat: seat, hatchedNow: false, levelUps: 0, evolved: false, idx: li, newEgg: -1 };
      if (p.kind === 'hatch') { ev.hatchedNow = applyHatch_(ms[ei], amt); ev.idx = ei; }
      else if (p.kind === 'hatchNow') { ev.hatchedNow = applyHatch_(ms[ei], 100); ev.idx = ei; }
      else if (p.kind === 'xpZero') { st.totalXp = Math.max(0, (Number(st.totalXp) || 0) - (Number(ms[li].xp) || 0)); ms[li].xp = 0; }
      else if (p.kind === 'xpDown') { var mm = ms[li], d = Math.max(0, amt), short = 0; mm.xp -= d; while (mm.xp < 0 && mm.level > 1) { mm.level--; mm.xp += needXp(mm.level); } if (mm.xp < 0) { short = -mm.xp; mm.xp = 0; } st.totalXp = Math.max(0, (Number(st.totalXp) || 0) - (d - short)); }   /* 累計經驗（排行榜用）一起扣 */
      else if (p.kind === 'egg') { ev.newEgg = grantEgg_(st, ms, true); }
      else { var pre = stageOf(ms[li].level), was = ms[li].hatched; ev.levelUps = applyXp_(ms[li], amt); st.totalXp = (Number(st.totalXp) || 0) + amt; ev.evolved = was && stageOf(ms[li].level) > pre; }
      if (ev.hatchedNow && ms[ev.idx]) ms[ev.idx].seenHatch = true; // 在白板上揭曉過了
      if (p.kind !== 'egg' || ev.newEgg < 0) ev.newEgg = Math.max(ev.newEgg, grantEgg_(st, ms));
      setMons_(st, ms); S.saveStudent(st);
      ev.mon = pub_(st, cls);
      events.push(ev);
    });
    if (p.kind === 'xp' || p.kind === 'xpDown' || p.kind === 'xpZero') notifyXp_(S, who, cls, p, seats);   /* 經驗被加減就寄信給登入的老師，防止學生借帳號偷改 */
    var b = board_(S, cls); b.events = events;
    return b;
  },
  teacherRoster: function (S, p) {
    var cls = myClass_(S, authStaff_(S, p), p.code), roster = [], list = S.listStudents(cls.code), gm = gearOn_(cls) ? gearMap_(S, list) : {};
    list.sort(function (x1, x2) { return x1.seat - x2.seat; }).forEach(function (st) {
      var t = teamOf_(st); if (!t.length) return;
      var pick = pickOne_(st, t);
      if (gm[st.key]) { pick.g = gm[st.key].sum; pick.gs = gearTxt_(gm[st.key]); }
      roster.push(pick);
    });
    if (!roster.length) fail_('班上還沒有孵化的理化獸，先讓同學完成每日訓練吧。');
    return { roster: roster, questions: [], qsubj: cls.qsubj || [], qpick: cls.qpick || {}, noNatural: cls.qnat === false, xpWin: GAME.XP_WIN, xpLose: GAME.XP_LOSE };
  },
  teacherAward: function (S, p) {
    var cls = myClass_(S, authStaff_(S, p), p.code), events = [];
    [['win', p.draw ? GAME.XP_LOSE : GAME.XP_WIN], ['lose', GAME.XP_LOSE]].forEach(function (g) {
      (p[g[0]] || []).forEach(function (w) {
        var st = S.getStudent(cls.code, Number(w.seat)); if (!st) return;
        var ms = monsOf_(st), i = Number(w.mi); if (!ms[i] || !ms[i].hatched) return;
        var pre = stageOf(ms[i].level), ups = applyXp_(ms[i], g[1]);
        st.totalXp = (Number(st.totalXp) || 0) + g[1];
        if (g[0] === 'win' && !p.draw) st.wins++; else if (!p.draw) st.losses++;
        grantEgg_(st, ms); setMons_(st, ms); S.saveStudent(st);
        events.push({ seat: st.seat, idx: i, levelUps: ups, evolved: stageOf(ms[i].level) > pre, mon: pub_(st, cls) });
      });
    });
    var b = board_(S, cls); b.events = events;
    return b;
  },
  classQuestion: function (S, p) {
    var cls = myClass_(S, authStaff_(S, p), p.code);
    var scope = p.scope && p.scope.length ? p.scope : cls.scope;
    var idx = S.questionIndex().filter(function (q) { return inScope_(q, scope); });
    var skip = {}; (p.skip || []).forEach(function (id) { skip[id] = 1; });
    var pool = idx.filter(function (q) { return !skip[q.id]; });
    if (!pool.length) pool = idx;
    if (!pool.length) fail_('這個範圍沒有題目。');
    var q = S.getQuestions([pool[rnd_(pool.length)].id])[0];
    return { q: q, poolSize: idx.length };
  }
};

/* 老師加減經驗通知信：寄到「登入這個老師帳號的 Google 信箱」，經由 config.js 的 MAIL_URL（Google Apps Script，見 mail-gas/Code.gs） */
function notifyXp_(S, who, cls, p, seats) {
  try {
    var tr = who.role === 'teacher' ? S.getTeacher(who.id) : null, url = window.MAIL_URL, to = String((tr && tr.email) || who.email || '').trim();
    if (!url || !to) return;
    var act = p.kind === 'xp' ? '加經驗 +' + (Number(p.amount) || 0) : p.kind === 'xpDown' ? '扣經驗 -' + (Number(p.amount) || 0) : '經驗條歸零';
    var names = seats.map(function (n) { var st = S.getStudent(cls.code, n); return n + ' 號' + (st && st.name ? ' ' + st.name : ''); }).join('、');
    var t = new Date(Date.now() + 288e5).toISOString().replace('T', ' ').slice(0, 16);
    var body = '時間：' + t + '（台灣）\n登入帳號：' + (who.name || '') + '（' + to + '）\n班級：' + (cls.name || cls.code) + '（' + cls.code + '）\n動作：' + act + '\n學生：' + names + '\n\n如果這不是您本人操作，請立刻在網頁按「登出」，並請網管重設您的老師登入。';
    fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ k: window.MAIL_KEY || '', to: to, subject: '【對戰吧】' + (cls.name || cls.code) + ' ' + act, body: body }) }).catch(function () {});
  } catch (e) {}
}
/* 單機場次：g = 'cc'（色塊對決）或預設（理化大魔王），各自每天計次 */
function gKey_(g) { return g === 'cc' ? 'cc' : g === 'gs' ? 'gs' : 'bs'; }
function gLimit_(g) { if (g === 'cc') return GAME.CC_PER_DAY; if (g === 'gs') return GAME.GS_PER_DAY; var lf = window.BOSS_LIMIT_FROM ? Date.parse(window.BOSS_LIMIT_FROM) : 0; return lf && now_() < lf ? null : GAME.BOSS_PER_DAY; }
function gLeft_(S, st, g) { var lim = gLimit_(g); if (lim == null) return null; var b = ext_(st)[gKey_(g)]; return b && b.d === S.today() ? Math.max(0, lim - (Number(b.n) || 0)) : lim; }
function bossLeft_(S, st) { return gLeft_(S, st, 'bs'); }
function battlesLeft_(S, st) {
  return st.battleDate === S.today() ? Math.max(0, GAME.BATTLES_PER_DAY - st.battleCount) : GAME.BATTLES_PER_DAY;
}

/* ---------- 自然科學島練功：從島上的存檔算出累積成績，換成理化獸經驗 ---------- */
function isleTally_(data) {
  var t = { q: 0, lab: 0, stamp: 0, bxp: 0 };
  Object.keys(data || {}).forEach(function (k) {
    var o; try { o = JSON.parse(data[k]); } catch (e) { return; }
    if (!o || typeof o !== 'object') return;
    if (/^sciIsles\.([A-OQ-Z]\.)?v1$/.test(k)) {
      var cnt = function (x) { return x && typeof x === 'object' ? Object.keys(x).filter(function (i) { return x[i]; }).length : 0; };
      t.q += cnt(o.answered); t.lab += cnt(o.labs); t.stamp += cnt(o.stamps);
    } else if (k === 'sciIsles.P.v1') {
      t.bxp = Math.max(0, Number(o.bxp) || 0);   // 競技島與各島挑戰者對戰贏到的經驗
    } else if (k === 'sciIsles.cap.v1' && o.a && typeof o.a === 'object') {
      Object.keys(o.a).forEach(function (id) { var r = o.a[id]; if (r && r[1] > 0) t.q++; });
    }
  });
  t.e = t.q * GAME.ISLE_XP_Q + t.lab * GAME.ISLE_XP_LAB + t.stamp * GAME.ISLE_XP_STAMP + t.bxp;
  return t;
}
function isleAward_(S, st, data) {
  var x = ext_(st), r = x.isle || (x.isle = { e: 0, d: '', x: 0 }), today = S.today();
  if (r.d !== today) { r.d = today; r.x = 0; }
  var t = isleTally_(data), owe = Math.max(0, t.e - r.e), give = GAME.ISLE_DAY_CAP > 0 ? Math.min(owe, Math.max(0, GAME.ISLE_DAY_CAP - r.x)) : owe;
  var out = { xp: 0, hatch: 0, levelUps: 0, evolved: false, hatchedNow: false, newEgg: -1, left: owe - give, todayXp: r.x, cap: GAME.ISLE_DAY_CAP, tally: t };
  if (give <= 0) return out;
  r.e += give; r.x += give;
  var ms = monsOf_(st), li = leadOf_(st, ms), lead = ms[li], ei = eggIndex_(ms), h = Math.max(1, Math.round(give / 5));
  if (lead.hatched) {
    var prev = stageOf(lead.level);
    out.levelUps = applyXp_(lead, give); out.evolved = stageOf(lead.level) > prev; out.xp = give;
    st.totalXp = (Number(st.totalXp) || 0) + give;
  }
  if (ei >= 0) { out.hatchedNow = applyHatch_(ms[ei], h); out.hatch = h; }
  out.newEgg = grantEgg_(st, ms);
  setMons_(st, ms);
  x.isle = r; out.todayXp = r.x;
  return out;
}
/* 學校版：島上的競技場直接用孵化吧的理化獸（只放已孵化的，風系嵐羽也算）；row＝在對戰吧排的陣形位置，競技場預設帶這幾隻、站這一排 */
function isleTeam_(st) {
  var ms = monsOf_(st), f = formOf_(st, ms);
  return ms.filter(function (m) { return m.hatched; }).map(function (m) {
    var ci = ms.indexOf(m), r = f.indexOf(ci), w = isWind_(m);
    return { el: m.element, lv: m.level, frac: Math.max(0, Math.min(0.999, (Number(m.xp) || 0) / needXp(m.level))),
             ci: ci, row: r >= 0 ? FORM_ROWS[r] : '', ox: !w && m.level >= GAME.LV_MAX ? Math.max(0, Number(m.xp) || 0) : 0, sc: w ? 0 : GAME.SWAP_COST };
  });
}
API.isleLoad = function (S, p) {
  var a = authStudent_(S, p), st = a.st, sv = S.getIsle ? S.getIsle(st.key || (st.code + '-' + st.seat)) : null;
  return { team: isleTeam_(st), isle: pub_(st, a.cls).isle, data: sv ? sv.data : '', at: sv ? sv.at : 0, me: { code: st.code, seat: st.seat, name: st.name || '', clsName: a.cls.name || '' } };
};
/* 錯題本合併：同一題留最後答錯的那次；在任一台「重做答對」移除過的，不會被別台的舊資料帶回來 */
function wbMerge(a, b) {
  var m = {}, rm = {}, now = Date.now();
  [a, b].forEach(function (x) { var r = (x && x.rm) || {}; Object.keys(r).forEach(function (k) { if (now - r[k] < 5184e6) rm[k] = Math.max(rm[k] || 0, Number(r[k]) || 0); }); });
  [a, b].forEach(function (x) { ((x && x.l) || []).forEach(function (q) { if (!q || !q.id || (rm[q.id] || 0) >= (q.t || 0)) return; var o = m[q.id]; if (!o || (q.t || 0) > (o.t || 0)) m[q.id] = o ? Object.assign({}, q, { n: Math.max(q.n || 1, o.n || 1) }) : q; }); });
  return { l: Object.keys(m).map(function (k) { return m[k]; }).sort(function (p, q) { return (q.t || 0) - (p.t || 0); }).slice(0, 150), rm: rm };
}
/* 錯題本裡的大張附圖：只存題號，打開時再拿 */
API.wbImgs = function (S, p) { authStudent_(S, p); var o = {}; S.getQuestions((p.ids || []).slice(0, 150).map(String)).forEach(function (q) { if (q && q.image) o[q.id] = q.image; }); return o; };
API.isleSave = function (S, p) {
  var a = authStudent_(S, p), st = a.st, raw = String(p.data || '');
  if (raw.length > GAME.ISLE_MAX_CHARS) fail_('存檔太大，無法上傳。');
  var data; try { data = JSON.parse(raw || '{}'); } catch (e) { fail_('存檔格式不正確。'); }
  if (!data || typeof data !== 'object') fail_('存檔格式不正確。');
  Object.keys(data).forEach(function (k) { if (k.indexOf('sciIsles.') !== 0 || typeof data[k] !== 'string') delete data[k]; });
  /* 衣服：雲端的比較新（或這台沒有時間記錄）就保留雲端的，避免舊款被另一台裝置蓋回去；道具品質只升不降 */
  try {
    var pk = st.key || (st.code + '-' + st.seat), pv = S.getIsle ? S.getIsle(pk) : null, pd = pv && (pv.data !== undefined ? pv.data : pv);
    pd = typeof pd === 'string' ? JSON.parse(pd) : pd;
    if (pd && typeof pd === 'object') {
      /* 各島的進度（答過的題、實驗、印章、到過的地方）：與雲端上的取聯集，只增不減，舊的存檔不會把別台玩的進度蓋掉 */
      Object.keys(data).forEach(function (k) {
        if (!/^sciIsles\.([A-OQ-Z]\.)?v1$/.test(k) || typeof pd[k] !== 'string') return;
        var x = JSON.parse(data[k] || '{}') || {}, y = JSON.parse(pd[k]) || {};
        ['answered', 'labs', 'stamps', 'visited'].forEach(function (f) {
          if (!x[f] && !y[f]) return; var o = {};
          [y[f], x[f]].forEach(function (m) { if (m && typeof m === 'object') Object.keys(m).forEach(function (q) { if (m[q] && (!o[q] || typeof m[q] === 'object')) o[q] = m[q]; }); });
          x[f] = o;
        });
        data[k] = JSON.stringify(x);
      });
      if (typeof pd['sciIsles.wb'] === 'string') { try { data['sciIsles.wb'] = JSON.stringify(wbMerge(JSON.parse(data['sciIsles.wb'] || '{}'), JSON.parse(pd['sciIsles.wb']))); } catch (e) { data['sciIsles.wb'] = data['sciIsles.wb'] || pd['sciIsles.wb']; } }
      /* Iron Lab 健身紀錄：這次沒帶上來（別的頁面、舊的存檔）就保留雲端那份；兩份都有時留時間比較新的 */
      if (typeof pd['sciIsles.ironlab'] === 'string') {
        var ilT = function (s) { try { return Number(JSON.parse(s).t) || 0; } catch (e) { return 0; } };
        if (typeof data['sciIsles.ironlab'] !== 'string' || ilT(pd['sciIsles.ironlab']) > ilT(data['sciIsles.ironlab'])) data['sciIsles.ironlab'] = pd['sciIsles.ironlab'];
      }
      /* 外連小遊戲的存檔包：這次沒帶上來就保留雲端的；兩份都有時留時間比較新的 */
      Object.keys(pd).forEach(function (k) {
        if (k.indexOf('sciIsles.x.') !== 0 || typeof pd[k] !== 'string') return;
        var xt = function (s) { try { return Number(JSON.parse(s).t) || 0; } catch (e) { return 0; } };
        if (typeof data[k] !== 'string' || xt(pd[k]) > xt(data[k])) data[k] = pd[k];
      });
      /* 童話勇者：雲端那份是後來按「立即同步」的（或同一次同步後較晚存的），就不讓別台舊進度蓋掉 */
      if (typeof pd['sciIsles.fairy'] === 'string') {
        var frk = function (o) { return [Number(o.pinT) || 0, Number(o.t) || 0, (o.level | 0) * 1e6 + (o.stars || []).reduce(function (x, y) { return x + (y | 0); }, 0) * 1e3 + (o.xp | 0)]; }, fJ = function (s) { try { return JSON.parse(s) || {}; } catch (e) { return {}; } };
        if (typeof data['sciIsles.fairy'] !== 'string') data['sciIsles.fairy'] = pd['sciIsles.fairy'];
        else { var FA = frk(fJ(pd['sciIsles.fairy'])), FB = frk(fJ(data['sciIsles.fairy'])); if (FA[0] > FB[0] || (FA[0] === FB[0] && FA[1] > FB[1])) data['sciIsles.fairy'] = pd['sciIsles.fairy']; }
      }
      if (pd['sciIsles.avatar'] && (Number(pd['sciIsles.avT']) || 0) > (Number(data['sciIsles.avT']) || 0)) { data['sciIsles.avatar'] = pd['sciIsles.avatar']; data['sciIsles.avT'] = pd['sciIsles.avT']; }
      if (pd['sciIsles.gearq']) {
        var gl = JSON.parse(data['sciIsles.gearq'] || '{}') || {}, gr = JSON.parse(pd['sciIsles.gearq']) || {}, go = {};
        Object.keys(gl).concat(Object.keys(gr)).forEach(function (x) { go[x] = Math.max(+gl[x] || 1, +gr[x] || 1); });
        data['sciIsles.gearq'] = JSON.stringify(go);
      }
    }
  } catch (e) {}
  var at = Date.now();
  if (S.putIsle) S.putIsle(st.key || (st.code + '-' + st.seat), JSON.stringify(data), at);
  var r = isleAward_(S, st, data);
  var wms = monsOf_(st), wi = grantWind_(st, wms, data); if (wi >= 0) { setMons_(st, wms); r.wind = wi; }
  var stp = stampsFromData_(data); ext_(st).stp = stp;
  var mr = misCheck_(S, st, a.cls, stp); if (mr) r.mission = mr;
  S.saveStudent(st);
  var me = pub_(st, a.cls);
  r.team = isleTeam_(st);
  r.at = at; r.mon = me.hatched ? me.monName + ' Lv' + me.level : '蛋 ' + me.hatch + '%';
  return r;
};

/* ---------- 課堂監控：學生頁面每分鐘回報一次在哪裡、有沒有在動（存在快取，不寫試算表） ---------- */
var LIVE_ON = 150000, LIVE_IDLE = 120000;   // 2.5 分鐘沒回報＝離線；2 分鐘沒操作＝發呆
API.ping = function (S, p) {
  var a = authStudent_(S, p), now = window.fbNow ? window.fbNow() : Date.now(), act = Math.max(0, Math.min(36e5, Number(p.act) || 0));   // 伺服器時間：不受平板時鐘快慢影響
  S.liveSet(a.cls.code, a.st.seat, { t: now, a: now - act, v: p.vis !== false, w: String(p.where || '').slice(0, 40) }, { pg: !!p.pg, nav: Number(p.nav) || 0 });
  a.cls._today = S.today();
  var mr = misCheck_(S, a.st, a.cls); if (mr) S.saveStudent(a.st);
  return { ok: true, mission: misPub_(a.st, a.cls), misGain: mr && mr.finished ? mr : null, me: mr ? pub_(a.st, a.cls) : undefined };
};
API.liveBoard = function (S, p) {
  var who = authStaff_(S, p), cls = myClass_(S, who, p.code), list = S.listStudents(cls.code), now = window.fbNow ? window.fbNow() : Date.now(), today = S.today();
  var L = S.liveGet(cls.code, list.map(function (s) { return s.seat; })), out = {}, cnt = { g: 0, y: 0, x: 0 };
  list.forEach(function (st) {
    var l = L[st.seat], ans = st.todayDate === today ? st.todayAns || {} : {}, ks = Object.keys(ans), ok = ks.filter(function (k) { return ans[k] && ans[k].ok; }).length;
    var s = !l || now - l.t > LIVE_ON ? 'x' : (!l.v || now - l.a > LIVE_IDLE) ? 'y' : 'g';
    cnt[s]++;
    out[st.seat] = { s: s, w: l ? l.w : '', idle: l ? Math.round((now - l.a) / 1000) : null, seen: l ? Math.round((now - l.t) / 1000) : null, hid: l ? !l.v : false, n: ks.length, ok: ok,
      out: l && l.out || 0, lo: l && l.lo || 0, bk: l && l.bk || 0, dur: l && l.dur || 0, ev: l && l.ev || 0, late: l && l.late || 0, md: l && l.md || '' };
  });
  return { live: out, count: cnt, at: now };
};
API.missionSet = function (S, p) {
  var cls = myClass_(S, authStaff_(S, p), p.code), min = Math.round(Number(p.minutes)), amt = Math.round(Number(p.amount)), kind = p.kind === 'hatch' ? 'hatch' : 'xp';
  if (!(min >= 5 && min <= 50)) fail_('時間請設定 5～50 分鐘。');
  if (!(amt >= 1 && amt <= (kind === 'xp' ? 200 : 50))) fail_('獎賞數量不正確。');
  var now = now_(), title = String(p.title || '').trim().slice(0, 30), reward = { kind: kind, amount: amt };
  if (p.type === 'isle') {
    var raw = Array.isArray(p.targets) ? p.targets : p.isle ? [{ isle: p.isle, unit: p.unit, need: p.need }] : [], seen = {}, ts = [];
    raw.slice(0, 40).forEach(function (t) {
      var L = String((t && t.isle) || ''), c = ISLE_CAT[L]; if (!c) fail_('找不到這座主題島。');
      var u = Math.round(Number(t.unit) || 0); if (!(u >= 0 && u <= c.u.length)) fail_('找不到這個次主題。');
      var need = u ? 1 : Math.round(Number(t.need) || 1); if (!(need >= 1 && need <= c.u.length)) fail_(c.n + '的印章請設定 1～' + c.u.length + ' 枚。');
      if (seen[L + ':' + u]) return; seen[L + ':' + u] = 1; ts.push({ isle: L, unit: u, need: need });
    });
    if (!ts.length) fail_('請至少選一個主題島或次主題。');
    cls.mission = { id: 'M' + now.toString(36), type: 'isle', targets: ts, goal: ts.reduce(function (x, t) { return x + t.need; }, 0), reward: reward, ends: now + min * 60000, at: now };
    var w = '參觀 ' + misWhere_(cls.mission);
    cls.mission.title = title || (w.length <= 30 ? w : '參觀科學島：' + ts.length + ' 個目標');
  } else {
    var goal = Math.round(Number(p.goal));
    if (!(goal >= 1 && goal <= 30)) fail_('答對題數請設定 1～30 題。');
    var scope = Array.isArray(p.scope) ? p.scope.slice(0, 40).map(String) : [];
    if (!S.questionIndex().some(function (q) { return inScope_(q, scope); })) fail_('這個範圍裡沒有題目，請換一個範圍。');
    cls.mission = { id: 'M' + now.toString(36), title: title || '本節任務', scope: scope, goal: goal, reward: reward, ends: now + min * 60000, at: now };
  }
  var save = {}; for (var k in cls) if (k.charAt(0) !== '_') save[k] = cls[k];
  S.saveClass(save); cls._today = S.today();
  /* 之前就蓋過章的同學：馬上算完成、發獎賞 */
  var events = [], pre = 0;
  if (cls.mission.type === 'isle') S.listStudents(cls.code).forEach(function (st) {
    var r = misCheck_(S, st, cls); if (!r) return;
    S.saveStudent(st);
    if (r.finished) { pre++; if (r.hatchedNow || r.evolved) events.push({ hatchedNow: !!r.hatchedNow, evolved: !!r.evolved, idx: r.hatchedNow ? r.hatchedIdx : r.evolvedIdx, mon: pub_(st, cls) }); }
  });
  var b = board_(S, cls); b.misPre = pre; b.events = events;
  return b;
};
API.missionEnd = function (S, p) {
  var cls = myClass_(S, authStaff_(S, p), p.code);
  cls.mission = {}; var save = {}; for (var k in cls) if (k.charAt(0) !== '_') save[k] = cls[k];
  S.saveClass(save); cls._today = S.today();
  return board_(S, cls);
};
/* 學生拿下一題任務題（不重複；題目用完就重新洗牌） */
API.missionQ = function (S, p) {
  var a = authStudent_(S, p), st = a.st, cls = a.cls; cls._today = S.today();
  if (!misOn_(cls)) fail_('現在沒有進行中的課堂任務。');
  var mi = misOf_(st, cls);
  if (mi.done) return { done: true, me: pub_(st, cls) };
  var pool = S.questionIndex().filter(function (q) { return inScope_(q, cls.mission.scope); });
  var left = pool.filter(function (q) { return mi.asked.indexOf(q.id) < 0; });
  if (!left.length) { mi.asked = []; left = pool; }
  var pick = left[rnd_(left.length)], q = S.getQuestions([pick.id])[0];
  mi.cur = q.id; mi.asked.push(q.id); if (mi.asked.length > 300) mi.asked = mi.asked.slice(-300);
  S.saveStudent(st);
  return { q: { id: q.id, stem: q.stem, A: q.A, B: q.B, C: q.C, D: q.D, image: q.image || '', book: q.book, chapter: q.chapter }, me: pub_(st, cls) };
};
API.missionA = function (S, p) {
  var a = authStudent_(S, p), st = a.st, cls = a.cls; cls._today = S.today();
  if (!misOn_(cls)) fail_('課堂任務已經結束了。');
  var mi = misOf_(st, cls), qid = String(p.qid), choice = String(p.choice || '').toUpperCase();
  if (mi.cur !== qid) fail_('這題已經作答過了，請按下一題。');
  if (['A', 'B', 'C', 'D'].indexOf(choice) < 0) fail_('請選擇 A、B、C 或 D。');
  var q = S.getQuestions([qid])[0]; if (!q) fail_('題庫裡找不到這題。');
  var ok = choice === String(q.answer).trim().toUpperCase(), res = { correct: ok, answer: q.answer, explanation: q.explanation };
  mi.cur = ''; mi.n++; if (ok) mi.ok++;
  st.answered++; if (ok) st.correct++;
  if (ok && !mi.done && mi.ok >= cls.mission.goal) {
    mi.done = true; res.finished = true;
    var g = misGrant_(st, cls); for (var gk in g) res[gk] = g[gk];
  }
  S.saveStudent(st);
  S.logAnswer({ code: st.code, seat: st.seat, qid: qid, choice: choice, ok: ok });
  res.me = pub_(st, cls);
  return res;
};
/* ---------- 同學對戰：PK 邀請與私人組隊（不上白板） ----------
 * 老師開放時段：cls.duel = { until } 或 { always: true }（一直開放）；私人組隊房間只在開放時能開
 * 私人組隊對戰不算每天的 PK 次數，每天前 5 場有經驗；一對一 PK 仍算 PK 次數
 * 每場由開房的同學的裝置跑戰鬥，其他人用自己的手機操作；結束後每個人各自結算自己的經驗 */
API.duelSet = function (S, p) {
  var cls = myClass_(S, authStaff_(S, p), p.code), min = Math.round(Number(p.minutes) || 0);
  if (min && !(min >= 5 && min <= 120)) fail_('開放時間請設定 5～120 分鐘。');
  var dn = now_(); cls.duel = p.always ? { always: true, at: dn } : min ? { until: dn + min * 60000, at: dn } : {};
  var save = {}; for (var k in cls) if (k.charAt(0) !== '_') save[k] = cls[k];
  S.saveClass(save); cls._today = S.today();
  return board_(S, cls);
};
/* 開房的同學要出戰陣容：p.A、p.B 是兩隊的座號；p.full = 帶全隊（PK），否則每人帶夥伴一隻 */
/* 對戰題目可以加的科目（自然科學島一定出題）；題目本身放在前端的 q-*.js 檔 */
var SUBJ_KEYS = ['M7A', 'M7B', 'M4', 'M5', 'MR', 'M8A', 'M8B', 'EN1', 'EN2'];
API.duelCfg = function (S, p) {
  var a = authStudent_(S, p), cls = a.cls, seen = {}, all = [];
  var side = function (arr) {
    return (Array.isArray(arr) ? arr : []).slice(0, 5).map(Number).filter(function (s) { if (!s || seen[s]) return false; seen[s] = 1; return true; }).map(function (s) {
      var st = s === a.st.seat ? a.st : S.getStudent(cls.code, s); if (!st) return null;
      all.push(st); return st;
    }).filter(Boolean);
  };
  var A = side(p.A), B = side(p.B);
  if (A.map(function (x) { return x.seat; }).indexOf(a.st.seat) < 0) fail_('開房的同學要在藍隊。');
  if (!B.length) fail_('紅隊還沒有人。');
  if (!p.full && Math.abs(A.length - B.length) > 1) fail_('兩隊人數最多只能差 1 人（目前藍隊 ' + A.length + ' 人、紅隊 ' + B.length + ' 人）。');
  var gm = gearOn_(cls) ? gearMap_(S, all) : {};
  var units = function (list) {
    var out = [];
    list.forEach(function (st) {
      var t = teamOf_(st); if (!t.length) return;
      if (!p.full) t = [pickOne_(st, t)];
      var g = gm[st.key]; t.forEach(function (u) { if (g) { u.g = g.sum; u.gs = gearTxt_(g); } out.push(u); });
    });
    return out;
  };
  var cfg = { teamA: units(A), teamB: units(B) };
  if (!cfg.teamA.length || !cfg.teamB.length) fail_('有一隊的理化獸都還沒孵化。');
  cfg.qsubj = cls.qsubj || [];
  cfg.qpick = cls.qpick || {};
  cfg.noNatural = cls.qnat === false;
  return { cfg: cfg, xpWin: GAME.XP_WIN, xpLose: GAME.XP_LOSE, battlesLeft: battlesLeft_(S, a.st) };
};
/* 聯盟跨班即時 PK：每人每天最多 GAME.LGPK_PER_DAY 場（x.lpk = { d: 日期, n: 場數 }；注意 x.lg 是挑戰防守獸的場數，不能共用），只給經驗、不影響盟主旗與週積分 */
function lgpkLeft_(S, st) { var x = ext_(st).lpk; return x && x.d === S.today() ? Math.max(0, GAME.LGPK_PER_DAY - (Number(x.n) || 0)) : GAME.LGPK_PER_DAY; }
/* 跨班 PK 出戰陣容：自己全隊（含服裝加成）。開房的人用它組自己這隊，加入的人把它交給房主 */
API.duelTeam = function (S, p) {
  var a = authStudent_(S, p), st = a.st;
  if (lgpkLeft_(S, st) <= 0) fail_('今天的跨班 PK 已經打滿 ' + GAME.LGPK_PER_DAY + ' 場了，明天再來。');
  var t = teamOf_(st); if (!t.length) fail_('你的理化獸都還沒孵化。');
  var gm = gearOn_(a.cls) ? gearMap_(S, [st]) : {}, g = gm[st.key];
  t.forEach(function (u) { if (g) { u.g = g.sum; u.gs = gearTxt_(g); } });
  return { units: t, name: st.name || '', cls: a.cls.name || a.cls.code, qsubj: a.cls.qsubj || [], qpick: a.cls.qpick || {}, noNatural: a.cls.qnat === false, xpWin: GAME.XP_WIN, xpLose: GAME.XP_LOSE, left: lgpkLeft_(S, st) };
};
/* Go shoot 真人對戰結算：同一場只算一次；同一位對手每天最多算 GSPK_PER_OPP 場；太短的對戰（秒數不足）算輸方經驗 */
API.gsPkEnd = function (S, p) {
  var a = authStudent_(S, p), st = a.st, x = ext_(st), id = String(p.id || '').slice(0, 40);
  if (!id) fail_('找不到這場對戰。');
  var dd = Array.isArray(x.dd) ? x.dd : [];
  if (dd.indexOf(id) >= 0) return { xpGain: 0, counted: false, dup: true, events: [], newEgg: -1, me: pub_(st, a.cls) };
  dd.push(id); x.dd = dd.slice(-20);
  var res = p.result === 'win' ? 'win' : 'lose', opp = String(p.opp || '').slice(0, 20), today = S.today();
  var g = x.gsp && x.gsp.d === today ? x.gsp : { d: today, n: {} };
  var cnt = Number(g.n[opp]) || 0, tot = Number(g.t) || 0, full = tot >= GAME.GSPK_PER_DAY, counted = !!opp && cnt < 3 && !full, gain = 0, ev = [], newEgg = -1;   /* 每天前 GSPK_PER_DAY 場有經驗，同一位對手最多 3 場 */
  if (counted) {
    g.n[opp] = cnt + 1; g.t = tot + 1; x.gsp = g;
    gain = p.left === true ? 0 : (res === 'win' && Number(p.secs) >= 40) ? GAME.XP_WIN : GAME.XP_LOSE;   /* 中途離開沒有經驗 */
    if (res === 'win') st.wins++; else st.losses++;
    var ms = monsOf_(st);
    var used = (p.used || []).map(Number).filter(function (i, k, arr) { return i >= 0 && i < ms.length && ms[i].hatched && arr.indexOf(i) === k; }).slice(0, 1);   /* Go shoot 一次只上一隻 */
    ev = used.map(function (i) { var pre = stageOf(ms[i].level), ups = applyXp_(ms[i], gain); return { i: i, levelUps: ups, evolved: stageOf(ms[i].level) > pre }; });
    st.totalXp = (Number(st.totalXp) || 0) + gain * used.length;
    newEgg = grantEgg_(st, ms); setMons_(st, ms);
  }
  S.saveStudent(st);
  return { xpGain: gain, counted: counted, full: full, lim: GAME.GSPK_PER_DAY, left: Math.max(0, Math.min(3 - (counted ? cnt + 1 : cnt), GAME.GSPK_PER_DAY - (counted ? tot + 1 : tot))), result: res, events: ev, newEgg: newEgg, me: pub_(st, a.cls) };
};
/* 童話勇者大戰無知獸・大亂鬥真人分隊：打完一整場才結算（勝 +30、敗 +5，經驗給隊長理化獸）；同一場只算一次，中途離開不會呼叫 */
API.fairyPkMe = function (S, p) { var a = authStudent_(S, p); return { name: a.st.name || '', seat: a.st.seat }; };
API.fairyPkEnd = function (S, p) {
  var a = authStudent_(S, p), st = a.st, x = ext_(st), id = 'f' + String(p.id || '').slice(0, 38);
  if (id === 'f') fail_('找不到這場對戰。');
  var dd = Array.isArray(x.dd) ? x.dd : [];
  if (dd.indexOf(id) >= 0) return { xpGain: 0, dup: true, events: [], newEgg: -1, me: pub_(st, a.cls) };
  dd.push(id); x.dd = dd.slice(-20);
  var win = p.result === 'win', gain = p.left === true ? 0 : win ? 30 : 5, ev = [], newEgg = -1, capped = false;
  if (gain > 0) { var today = S.today(), fd = x.fpd && x.fpd.d === today ? x.fpd : { d: today, n: 0 }; fd.n = (Number(fd.n) || 0) + 1; x.fpd = fd; if (fd.n > GAME.FPK_PER_DAY) { gain = 0; capped = true; } }   /* 每天前 FPK_PER_DAY 場有經驗 */
  var f = x.fpk && typeof x.fpk === 'object' ? x.fpk : { w: 0, l: 0 }; if (win) f.w = (Number(f.w) || 0) + 1; else f.l = (Number(f.l) || 0) + 1; x.fpk = f;
  var ms = monsOf_(st), li = leadOf_(st, ms);
  if (!(gain > 0 && ms[li] && ms[li].hatched)) { var h = ms.findIndex(function (m) { return m.hatched; }); li = h; }
  if (gain > 0 && li >= 0) {
    var pre = stageOf(ms[li].level), ups = applyXp_(ms[li], gain);
    ev = [{ i: li, levelUps: ups, evolved: stageOf(ms[li].level) > pre }];
    st.totalXp = (Number(st.totalXp) || 0) + gain;
    newEgg = grantEgg_(st, ms); setMons_(st, ms);
  } else gain = 0;
  S.saveStudent(st);
  return { xpGain: gain, capped: capped, lim: GAME.FPK_PER_DAY, quit: p.left === true, result: win ? 'win' : 'lose', events: ev, newEgg: newEgg, me: pub_(st, a.cls) };
};
/* 對戰結束：每個人結算自己（同一場只算一次）；今天還有挑戰次數才扣一次、拿經驗 */
API.duelEnd = function (S, p) {
  var a = authStudent_(S, p), st = a.st, x = ext_(st), id = String(p.id || '').slice(0, 40);
  if (!id) fail_('找不到這場對戰。');
  var dd = Array.isArray(x.dd) ? x.dd : [];
  if (dd.indexOf(id) >= 0) return { xpGain: 0, counted: false, dup: true, events: [], newEgg: -1, me: pub_(st, a.cls), battlesLeft: battlesLeft_(S, st) };
  dd.push(id); x.dd = dd.slice(-20);
  var res = p.result === 'win' ? 'win' : p.result === 'draw' ? 'draw' : 'lose';
  var team = p.kind === 'team', lg = p.kind === 'lpk', counted = team || (lg ? lgpkLeft_(S, st) > 0 : battlesLeft_(S, st) > 0), gain = 0, ev = [], newEgg = -1, capped = false;
  if (counted) {
    var today = S.today();
    if (st.battleDate !== today) { st.battleDate = today; st.battleCount = 0; }
    if (lg) { var lx = x.lpk && x.lpk.d === today ? x.lpk : { d: today, n: 0 }; lx.n = (Number(lx.n) || 0) + 1; x.lpk = lx; } else if (!team) st.battleCount++;
    gain = p.left === true ? 0 : res === 'win' ? GAME.XP_WIN : GAME.XP_LOSE;   /* 中途離開沒有經驗 */
    if (team && gain > 0) { var td = x.tmd && x.tmd.d === today ? x.tmd : { d: today, n: 0 }; td.n = (Number(td.n) || 0) + 1; x.tmd = td; if (td.n > GAME.TEAM_PER_DAY) { gain = 0; capped = true; } }   /* 私人組隊：每天前 TEAM_PER_DAY 場有經驗 */
    if (res === 'win') st.wins++; else if (res === 'lose') st.losses++;
    var ms = monsOf_(st);
    var used = usedOk_(st, ms, p.used, null, 6);
    ev = used.map(function (i) { var pre = stageOf(ms[i].level), ups = applyXp_(ms[i], gain); return { i: i, levelUps: ups, evolved: stageOf(ms[i].level) > pre }; });
    st.totalXp = (Number(st.totalXp) || 0) + gain * used.length;
    newEgg = grantEgg_(st, ms); setMons_(st, ms);
  }
  S.saveStudent(st);
  return { xpGain: gain, quit: p.left === true, capped: capped, lim: GAME.TEAM_PER_DAY, counted: counted, team: team, lg: lg, left: lgpkLeft_(S, st), result: res, events: ev, newEgg: newEgg, me: pub_(st, a.cls), battlesLeft: battlesLeft_(S, st) };
};
var WRITE_ACTIONS = { resetStudent: 1, teacherLayout: 1, classCo: 1, duelSet: 1, duelEnd: 1, gsPkEnd: 1, fairyPkEnd: 1, missionSet: 1, missionEnd: 1, missionQ: 1, missionA: 1, teacherApply: 1, adminApprove: 1, adminReject: 1, teacherLogin: 1, changePin: 1, adminAddTeacher: 1, adminResetTeacher: 1, adminSetTeacher: 1, adminAssignClass: 1, isleSave: 1, studentLogin: 1, setLead: 1, setForm: 1, seenMax: 1, swapEl: 1, daily: 1, answer: 1, seenHatch: 1, battleStart: 1, battleGo: 1, battleEnd: 1, createClass: 1, updateClass: 1, resetPin: 1, reward: 1, teacherAward: 1 };

function runApi_(S, action, payload) {
  try {
    var fn = API[action];
    if (!fn) fail_('未知的動作：' + action);
    return JSON.stringify({ ok: true, data: fn(S, payload || {}) });
  } catch (e) {
    return JSON.stringify({ ok: false, error: String((e && e.message) || e) });
  }
}

/* 服裝規則（與自然科學島 gear.js 相同） */
var GEAR_SRV = (function () { var window = {};
/* 服裝加成：穿在身上的已解鎖服裝會讓理化獸稍微變強
 * 套裝分三種（同一座島穿滿 3 件；那座島的服裝不到 3 個部位時，穿滿全部部位）：
 *   神裝        只加持那一系，數值高，另有專屬能力（暴擊、吸血、反擊…）
 *   屬性普裝    只加持那一系，數值約神裝一半
 *   全屬性普裝  全隊都加一點
 * 同時湊到好幾套，效果全部疊加（每項有上限）。 */
(function(){
'use strict';
var CAT={hat:{atk:2},top:{def:2},bottom:{hp:2},scarf:{spd:1},acc:{heal:3},back:{hp:3},glasses:{ball:3},shoe:{spd:1}};
var EL_KEY=[['elec',/閃電|線圈|特斯拉|電池|磁|電阻|色環/],['fire',/火|熔|太陽|燒瓶|仙女棒/],['water',/波浪|潛水|衝浪|雨|海|泡泡|溫泉|救生/],['wood',/葉|樹|芽|花|菇|豌豆|青蛙|鳥巢|細胞|DNA|白血球|心臟|恐龍尾/],['earth',/岩|化石|地質|礦|水晶|菊石|三葉蟲|恐龍頭骨|地層|火山|鏟|錘|考古/],['wind',/(^|[^披])風|雲|嵐|颯|颶|羽|氣球|大氣|竹蜻蜓/]];
/* 特殊服裝；crit 暴擊率、steal 吸血、counter 反擊 */
var SPECIAL={'太空人頭盔':{ult:5},'護目鏡':{ball:5},'會考塔帽':{atk:3,def:3},'金色桂冠':{atk:3,def:3,hp:3},'鑽石王冠':{def:4,counter:10},'七彩光環':{gauge:1},'科學獎章':{atk:2,def:2},'火焰圍巾':{spd:2,crit:5},'聽診器':{heal:6},'星空披風':{ult:3},'望遠鏡':{ball:4},
  '特斯拉線圈帽':{crit:5},'閃電披風':{crit:6},'地質錘':{crit:5},'仙女棒':{crit:4},
  '白血球小兵帽':{steal:5},'心臟光環':{steal:6},'菇菇帽':{steal:4},'DNA 光環':{steal:4},
  '恐龍尾巴':{counter:10},'三葉蟲背包':{counter:8},'護膝護肘':{counter:8},'菊石髮飾':{counter:6},
  /* 隱藏服裝（競技島的特殊挑戰才拿得到）：吸血、暴擊、反傷 */
  '蚊子斗篷':{steal:15},'雷霆戰甲':{crit:10},'仙人掌護甲':{thorn:15}};
/* 道具品質：1 普通、2 金色（效果 ×1.5）、3 菁英（效果 ×2）。只會往上升級，不會降級 */
var QMULT={1:1,2:1.5,3:2},QNAME={1:'普通',2:'金色',3:'菁英'},QKEY='sciIsles.gearq';
function qKey(cat,name){return cat+':'+name}
function qLoad(){try{return JSON.parse(window.localStorage.getItem(QKEY)||'{}')||{}}catch(e){return{}}}
function qOf(qm,cat,name){var v=+((qm||{})[qKey(cat,name)]||1);return v>=1&&v<=3?v:1}
function qUp(cat,name,q){var m=qLoad(),k=qKey(cat,name),cur=qOf(m,cat,name);if(!(q>cur))return cur;m[k]=q;try{window.localStorage.setItem(QKEY,JSON.stringify(m))}catch(e){}return q}
var LABEL={atk:'攻擊',def:'防禦',hp:'血量',spd:'速度',heal:'治療',ball:'防守球變慢',ult:'大招傷害',gauge:'開場集氣',crit:'暴擊率',steal:'吸血',counter:'反擊',thorn:'反傷'};
var ELN={fire:'火',water:'水',wood:'木',earth:'土',elec:'電',wind:'風'},ELS=['fire','water','wood','earth','elec','wind'];
/* 每座島的套裝等級 */
var TIERS={J:['god','fire'],K:['god','water'],L:['god','wood'],H:['god','earth'],Q:['god','elec'],
  B:['el','fire'],F:['el','water'],D:['el','wood'],I:['el','earth'],A:['el','elec'],
  C:['all'],E:['all'],G:['all'],M:['all'],N:['all']};
/* 風系沒有自己的島：神裝是散在三座和風有關的島上的三件（嵐羽頭冠、颯風圍巾、颶風羽翼），三件都穿上才成套；
 * 風系普裝＝任三件名稱跟風有關的其他服裝（竹蜻蜓帽、風箏、氣球、大氣層T恤…）。數值和其他屬性一樣 */
var WIND_GOD=['嵐羽頭冠','颯風圍巾','颶風羽翼'];
var GOD={atk:8,hp:6,def:4},PERK={fire:{crit:15},water:{ult:12},wood:{steal:12},earth:{counter:30},elec:{gauge:1,spd:2},wind:{spd:2,ult:6}},ELSET={atk:4,hp:3},ALLSET={hp:5,atk:2};
/* 服裝的屬性：名稱有屬性關鍵字就看名稱，否則看它是哪座島的服裝（神裝島、屬性島）；全屬性島的服裝回傳空字串 */
function itemEl(name,code){for(var i=0;i<EL_KEY.length;i++)if(EL_KEY[i][1].test(name))return EL_KEY[i][0];var t=TIERS[String(code||'')[0]];return t&&t[1]||''}
function tierOf(I){var t=TIERS[I];return t?{tier:t[0],el:t[1]||''}:{tier:'all',el:''}}
function tierName(I){var t=tierOf(I);return t.tier==='god'?ELN[t.el]+'系神裝':t.tier==='el'?ELN[t.el]+'系套裝':'全屬性套裝'}
function itemBonus(cat,name,code,q){
  if(!code)return null;var b={};var base=CAT[cat];if(base)for(var k in base)b[k]=base[k];
  if(SPECIAL[name]){var s=SPECIAL[name];for(k in s)b[k]=(b[k]||0)+s[k]}
  for(var i=0;i<EL_KEY.length;i++)if(EL_KEY[i][1].test(name)){b['el_'+EL_KEY[i][0]]=4;break}
  var m=QMULT[q]||1;if(m!==1)for(k in b)b[k]=k==='gauge'?b[k]:Math.round(b[k]*m);
  return b}
function one(k,v){if(k==='spd')return'速度 +'+v;if(k==='gauge')return'開場集氣 +'+v+' 格';if(k==='crit')return'暴擊率 +'+v+'%';if(k==='steal')return'吸血 '+v+'%';if(k==='counter')return'反擊 '+v+'%';if(k==='thorn')return'反傷 '+v+'%';return LABEL[k]+' +'+v+'%'}
function fmt(b){if(!b)return'';var out=[],per={};for(var k in b){var v=b[k];if(!v)continue;
    if(k.indexOf('el_')===0)out.push(ELN[k.slice(3)]+'系攻擊 +'+v+'%');
    else if(k.indexOf('p_')===0){var p=k.split('_');(per[p[1]]=per[p[1]]||[]).push(one(p[2],v))}
    else if(LABEL[k])out.push(one(k,v))}
  ELS.forEach(function(e){if(per[e])out.push(ELN[e]+'系：'+per[e].join('、'))});
  return out.join('・')}
function short(b){if(!b)return'';var S={crit:'暴',steal:'吸',counter:'反',thorn:'刺'};for(var k in b){var v=b[k];if(k.indexOf('el_')===0)continue;if(S[k])return S[k]+v+'%';return (k==='spd'?'速':k==='gauge'?'氣':LABEL[k][0])+'+'+v+(k==='spd'||k==='gauge'?'':'%')}for(k in b)return ELN[k.slice(3)]+'+'+b[k]+'%';return''}
var NEED={};function need(I,items){var key=I+(items===window.GEAR_ITEMS?'g':'a');if(NEED[key])return NEED[key];var c={};Object.keys(items||{}).forEach(function(cat){var o=items[cat];if(!o||!o.lock||!o.names)return;o.lock.forEach(function(x){if(x&&String(x)[0]===I)c[cat]=1})});return NEED[key]=Math.max(1,Math.min(3,Object.keys(c).length))}
function add(sum,k,v){sum[k]=(sum[k]||0)+v}
/* 由穿搭算出總加成：sum 裡 p_火系_攻擊 這類鍵只套用在那一系的理化獸 */
function total(avatar,items,qm){var sum={},src=[],isl={},wg=0,wo=0;if(!avatar||!items)return{sum:sum,list:src,set:null,sets:[]};
  if(qm===undefined)qm=window.localStorage?qLoad():{};
  Object.keys(items).forEach(function(cat){var o=items[cat],i=avatar[cat];if(i==null||!o.names||!o.lock)return;var code=o.lock[i];if(!code)return;var nm=o.names[i],b=itemBonus(cat,nm,code,qOf(qm,cat,nm));if(!b)return;
    src.push({name:nm,b:b});for(var k in b)add(sum,k,b[k]);if(WIND_GOD.indexOf(nm)>=0)wg++;else if(itemEl(nm,'')==='wind')wo++;var I=String(code)[0];if(/[A-Q]/.test(I))isl[I]=(isl[I]||0)+1});
  var sets=[];Object.keys(isl).forEach(function(I){if(isl[I]<need(I,items))return;var t=tierOf(I);sets.push({isl:I,n:isl[I],tier:t.tier,el:t.el,name:tierName(I)});
    if(t.tier==='god'){for(var k in GOD)add(sum,'p_'+t.el+'_'+k,GOD[k]);var pk=PERK[t.el];for(k in pk)add(sum,'p_'+t.el+'_'+k,pk[k])}
    else if(t.tier==='el'){for(k in ELSET)add(sum,'p_'+t.el+'_'+k,ELSET[k])}
    else for(k in ALLSET)add(sum,k,ALLSET[k])});
  if(wg>=WIND_GOD.length){sets.push({isl:'W',n:wg,tier:'god',el:'wind',name:'風系神裝'});for(var k in GOD)add(sum,'p_wind_'+k,GOD[k]);for(k in PERK.wind)add(sum,'p_wind_'+k,PERK.wind[k])}
  if(wo>=3){sets.push({isl:'w',n:wo,tier:'el',el:'wind',name:'風系套裝'});for(k in ELSET)add(sum,'p_wind_'+k,ELSET[k])}
  var CAP={atk:14,def:14,hp:16,spd:5,heal:16,ball:12,ult:10,gauge:1,crit:20,steal:20,counter:25,thorn:20},PCAP={atk:16,hp:12,def:8,spd:3,gauge:1,ult:15,crit:30,steal:24,counter:50,thorn:20};
  for(var k in sum){var c=k.indexOf('el_')===0?8:k.indexOf('p_')===0?PCAP[k.split('_')[2]]:CAP[k];if(c!=null&&sum[k]>c)sum[k]=c}
  var tr={god:0,el:1,all:2};sets.sort(function(a,b){return tr[a.tier]-tr[b.tier]||b.n-a.n});
  return{sum:sum,list:src,set:sets[0]||null,sets:sets}}
window.GEAR={itemBonus:itemBonus,fmt:fmt,short:short,total:total,LABEL:LABEL,need:need,tierOf:tierOf,tierName:tierName,qLoad:qLoad,qOf:qOf,qUp:qUp,itemEl:itemEl,WIND_GOD:WIND_GOD,QNAME:QNAME,QMULT:QMULT};
})();

window.GEAR_ITEMS={"style":{"names":["短髮","鮑伯頭","包包頭","馬尾","刺蝟頭","爆炸頭"],"lock":[0,0,0,0,0,"Q1"]},"hat":{"names":["不戴","毛線帽","貝雷帽","鴨舌帽","草帽","學士帽","安全帽","運動頭帶","耳罩","護目鏡","竹蜻蜓帽","太陽能帽","廚師帽","嫩芽髮飾","探險頭燈","星球髮飾","耳機","潛水蛙鏡","七彩光環","小吃店帽","小風扇帽","特斯拉線圈帽","夜光睡帽","太陽髮箍","風向標帽","漁夫帽","迷你地球儀帽","考古帽","菊石髮飾","恐龍頭骨帽","冒泡燒瓶帽","太空人頭盔","漏斗帽","鑽石王冠","顯微鏡頭飾","小花頭環","白血球小兵帽","心臟光環","豌豆花頭飾","恐龍帽","菇菇帽","DNA 光環","鳥巢帽","巡守員帽","小樹苗頭飾","綠葉光環","風車頭飾","永續光環","齒輪光環","會考塔帽","金色桂冠","雲朵帽","嵐羽頭冠"],"lock":[0,"A1","A2","A4","A8","Aall","E4","E3","E7","Eall","E12","B1","B9","B10","Ball","E18","K2","K6","Kall","Q4","Q7","Qall","I6","I7","I9","I16","Iall","H1","H4","Hall","Jall","Fall","C1","Call","D1","D12","D18","Dall","G6","G11","G16","Gall","L5","L14","L11","Lall","N11","Nall","Mall","Ztop1","Zex80","Iall","I10"]},"top":{"names":["T恤","高領毛衣","連帽外套","實驗白袍","工作圍裙","救生衣","運動外套","閃電T恤","鐵匠圍裙","探險背心","波浪T恤","火山T恤","黃色雨衣","地層T恤","平衡T恤","大氣層T恤","雲霧風衣"],"lock":[0,"A7","A6","A9","E6","E8","E9","B5","B8","B13","K1","I5","I11","H5","J13","F7","F2"]},"bottom":{"names":["長褲","短褲","裙子","吊帶褲","沙灘短褲","雨靴","風沙短褲"],"lock":[0,0,"A5","E5","B7","I14","F5"]},"scarf":{"names":["不戴","圍巾","領結","望遠鏡","溫泉毛巾","彩虹領巾","色環圍巾","四季圍巾","三葉蟲領巾","酸鹼領巾","月相領巾","色層領巾","聽診器","DNA 領巾","綠葉領巾","科學獎章","火焰圍巾","颯風圍巾"],"lock":[0,"A3","E13","E2","B6","K9","Q3","I8","H10","J9","F10","C3","D7","G7","L1","M1","Zst7","F1"]},"acc":{"names":["無","背包","提袋","背心","工具腰包","氣球","搬運手套","護膝護肘","滑板","法國麵包","手電筒","放大鏡","電池背包","U 型磁鐵","線圈手環","沙灘小鏟子","地質錘","雨傘","化石刷","電子天平","仙女棒","紫水晶","探空氣球","石墨鉛筆","仙人掌護甲"],"lock":[0,0,0,0,"E1","E16","B2","B3","B4","B11","K4","K7","Q2","Q5","Q6","I1","I2","I13","H2","J2","J4","F3","F6","C6","X3"]},"back":{"names":["不背","星空披風","吉他","閃電披風","風箏","衝浪板","恐龍尾巴","泡泡瓶背包","土星環背包","分子模型背包","細胞抱枕背包","三葉蟲背包","青蛙背包","回收背包","蚊子斗篷","雷霆戰甲","颶風羽翼"],"lock":[0,"E17","K3","Q8","I12","I15","H8","J15","F8","C5","D2","G15","L4","N3","X1","X2","E15"]},"glasses":{"names":["不戴","普通","太陽眼鏡","圓框"],"lock":[0,0,"K5","K8"]}};
return { G: window.GEAR, I: window.GEAR_ITEMS }; })();

/* ===== 示範版：資料只存在這個瀏覽器，正式版改存 Google 試算表 ===== */

/* ===== 對戰吧！理化獸：Firebase 版資料層 =====
 * 遊戲規則（logic.js）原封不動，只把「資料存哪裡」換成 Firebase：
 *   - 網管、老師：Google 登入（老師名單由網管核准）
 *   - 學生：班級代碼＋座號＋PIN（用 Firebase 帳號驗證，帳號由老師建立班級時一起開好）
 *   - 資料放在 Realtime Database，由資料庫規則決定誰能讀寫
 * 這個檔案會被包進 hatch-fb.js，放在 logic.js 後面。作者：辛巴王 */
var SUF = '@hatch';                       // 學生密碼 = PIN + 固定尾巴（Firebase 密碼至少 6 碼）
var FBX = (function () {
  var cfg = window.FB_CONFIG;
  var appS = firebase.initializeApp(cfg, 'staff'), appT = firebase.initializeApp(cfg, 'stu'), appX = firebase.initializeApp(cfg, 'sec');
  var dbS = appS.database(), dbT = appT.database();
  /* 伺服器時間差：學生用 stu、老師用 staff，哪個先連上就用哪個（兩個是同一台伺服器） */
  /* 每個資料庫物件一用到就會佔一條連線，Firebase 免費方案同時只能有 100 條：
   * 沒登入不連線、學生只連 stu、老師只連 staff（以前每台平板一打開首頁就佔兩條，兩班同時用就可能滿） */
  var UP = {};                            // T／S 是否已連上
  function wake(k) {
    if (UP[k] !== undefined) return; UP[k] = false;
    var d = k === 'T' ? dbT : dbS;
    try {
      d.ref('.info/serverTimeOffset').on('value', function (s) { var v = Number(s.val()) || 0; if (v || !SKEW) SKEW = v; });
      d.ref('.info/connected').on('value', function (s) { UP[k] = s.val() === true; });
    } catch (e) {}
  }
  /* 丟掉舊連線馬上重連，不等 SDK 慢慢重試。ws＝這次仍用快的連線方式（SDK 失敗一次就會改用較慢的備用方式） */
  var KT = {};                            // 上次重連的時間：剛重連過的 5 秒內不再打斷它
  function kick(k, ws) { KT[k] = Date.now(); var d = k === 'T' ? dbT : dbS; try { d.goOffline(); if (ws) try { localStorage.removeItem('firebase:previous_websocket_failure'); } catch (e) {} d.goOnline(); } catch (e) {} }
  /* 等到真的連上才繼續：沒連上就重連，每 5 秒再試一次（第二次改用備用連線方式），15 秒還不行就說明原因（以前會一直等，畫面沒有反應） */
  function ready(k) {
    wake(k);
    if (UP[k]) return Promise.resolve();
    return new Promise(function (ok, no) {
      var n = 0, m = 0, t = setInterval(function () {
        if (UP[k]) { clearInterval(t); ok(); return; }
        n++;
        if (n >= 5 && Date.now() - (KT[k] || 0) > 5000) { kick(k, m !== 1); m++; }
        if (n >= 75) { clearInterval(t); no(new Error('連不上遊戲伺服器。可能是網路不穩，或同時上線的人太多，請等 10 秒再按一次。')); }
      }, 200);
    });
  }
  /* 頁面開很久、手機睡過，資料庫認得的登入憑證可能已失效（畫面用的是先前讀好的資料，看不出來）：
   * 寫入被拒絕時，先換新的憑證、重連，再寫一次 */
  function denied(e) { return /permission[_ ]denied/i.test((e && e.code || '') + ' ' + (e && e.message || '')); }
  function renew(k) {
    var u = (k === 'T' ? appT : appS).auth().currentUser;
    if (!u) return Promise.reject(new Error('登入已過期，請登出後重新登入，再按一次。'));
    return limit(u.getIdToken(true), 10000, '登入伺服器沒有回應，請檢查網路後再按一次。').catch(function (e) {
      if (/expired|revoked|disabled|not-found|invalid-user/.test(e.code || '')) throw new Error('登入已過期，請登出後重新登入，再按一次。');
      if (e.code) throw new Error('登入憑證沒有更新成功，請檢查網路後再按一次。');
      throw e;
    }).then(function () { UP[k] = false; kick(k, true); return ready(k); });
  }
  /* 換過憑證還是被拒絕：寫出是哪個帳號、哪一班，看得出是帳號不對還是資料庫規則不對 */
  function whyRoom(code) {
    var u = appS.auth().currentUser, who = u && u.email || '（沒有登入）', c = C.classes[code] || {}, k = u ? ekey(u.email) : '';
    var own = c.owner === k ? '這一班的導師' : C.coIdx[code] ? '這一班的共同導師' : ME && ME.role === 'admin' ? '網管（不是這一班的導師）' : '不是這一班的導師';
    return new Error('資料庫不讓這個帳號開 ' + code + ' 班的戰鬥房間。目前登入：' + who + '，身分：' + own + '。' +
      (c.owner === k ? '請網管檢查 Firebase 資料庫規則裡的 rooms。' : '請改用這一班導師的 Google 帳號登入，或請網管檢查 Firebase 資料庫規則裡的 rooms。'));
  }
  /* 寫入 7 秒沒有回應＝連線其實已經斷了（例如電腦睡過），換一條新連線再寫一次 */
  function sure(k, fn) {
    var MSG = '遊戲伺服器沒有回應，請檢查網路後再按一次。';
    return ready(k).then(function () { return limit(fn(), 7000, MSG); }).catch(function (e) {
      if (denied(e)) return renew(k).then(function () { return limit(fn(), 7000, MSG); });
      if (e.message !== MSG) throw e;
      UP[k] = false; kick(k, true); return ready(k).then(function () { return limit(fn(), 7000, MSG); });
    });
  }
  /* 電腦、平板睡著再醒來：計時器會停很久，醒來直接換新連線，不等舊連線慢慢逾時 */
  (function () { var last = Date.now(); setInterval(function () { var n = Date.now(), gap = n - last; last = n; if (gap > 90000 && !document.hidden) ['T', 'S'].forEach(function (k) { if (UP[k] !== undefined) kick(k, true); }); }, 5000); })();
  /* 學生、開帳號用的登入元件：只用 PIN，不需要 Google 登入視窗。
   * 預設的元件在 iPhone／iPad 上會先等 Google 登入視窗的程式載完才肯登入，網路慢或被擋時會卡一分鐘；這裡改成不載。
   * 登入狀態只放在這一頁（每一頁本來就會用 PIN 重新登入），也避開 iPad 上 IndexedDB 卡住的問題。 */
  [appT, appX].forEach(function (a) { try { var pv = a.container.getProvider('auth'); if (!pv.isInitialized()) pv.initialize({ options: {} }); } catch (e) { console.warn('[auth]', e); } });
  /* 分頁放到背景超過 2 分鐘就先讓出連線，回來馬上接上 */
  (function () { var t = 0, off = false, h0 = 0;
    document.addEventListener('visibilitychange', function () {
      clearTimeout(t);
      if (document.hidden) { h0 = Date.now(); if (UP.T !== undefined) t = setTimeout(function () { if (document.hidden && !UP.S) { off = true; try { dbT.goOffline(); } catch (e) {} } }, 120000); }
      else if (off) { off = false; try { dbT.goOnline(); } catch (e) {} }
      else if (h0 && Date.now() - h0 > 120000 && UP.T !== undefined && !UP.S) kick('T', true);   /* 平板睡著時計時器會停，醒來直接換新連線 */
    });
  })();
  var C = { teachers: {}, apps: {}, classes: {}, students: {}, pins: {}, gear: {}, isle: {}, live: {}, co: {}, coIdx: {} };
  var ME = null;                          // 目前的老師／網管 { role, id, name }
  var STU = null;                         // 目前的學生 { code, seat, pin }
  var CUR = { db: dbS };                  // 這次動作寫入用的資料庫
  var PEND = [], TASKS = [];
  var MULTI = null;                       // 這次動作的寫入先收集，最後一次 update() 送出（全班加分只觸發一次更新）
  var LISTEN = {};

  function today(off) {
    var d = new Date(srvNow() + (off || 0));   /* 伺服器時間：改平板日期不會換日 */
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); } catch (e) { return d.toISOString().slice(0, 10); }
  }
  function clone(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }
  /* ---------- 課堂監控（學生端）：老師開啟時，記錄這台裝置離開課堂頁面的時間 ----------
   * 時間用 Firebase 伺服器時間校正；離開超過 10 秒算逾時。只記離開與返回，不記其他內容。 */
  var SKEW = 0, MON_LIM = 10000;
  /* 在網站裡換頁（例如從首頁進遊戲）：30 秒內回來就不算離開；離開時 w 寫「換頁中」讓老師端先等 30 秒 */
  var NAV_GRACE = 30000, NAVW = '換頁中';
  function srvNow() { return Date.now() + SKEW; }
  window.fbNow = srvNow;
  function monKey(code, seat) { return 'sciHatch.mon.' + code + '-' + seat; }
  /* 老師端每 60 秒續約一次；超過 2.5 分鐘沒續約（例如老師關掉分頁沒按結束）就視為已結束，學生不再被提醒 */
  var MON_STALE = 150000;
  function monOn(code) { var c = C.classes[String(code)]; return !!(c && c.mon && c.mon.on && (srvNow() - Number(c.mon.at || 0)) < MON_STALE); }
  function monStamp(code, seat, o, x) {
    x = x || {};
    var k = monKey(code, seat), r; try { r = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { r = null; }
    var d = today(); if (!r || r.d !== d) r = { d: d, ev: 0, late: 0, out: 0, lo: 0, bk: 0, dur: 0 };
    var vis = o.v !== false, now = srvNow(), back = null;
    if (monOn(code)) {
      if (!vis) { if (!r.out) { r.out = now; r.ev++; r.pg = 0; } if (x.pg) r.pg = 1; }
      else if (r.out) {
        var dur = now - r.out, gap = x.nav > 0 ? (r.out - SKEW) - x.nav : NaN;
        /* 換頁：離開時就知道是換頁，或新頁面的開始時間就在離開前後 */
        var nav = dur <= NAV_GRACE && (r.pg || (gap > -2000 && gap < 20000));
        if (nav) { r.ev = Math.max(0, r.ev - 1); r.lo = r.out; r.bk = 0; r.dur = 0; }
        else { r.lo = r.out; r.bk = now; r.dur = dur; if (dur > MON_LIM) r.late++; back = r; }
        r.out = 0; r.pg = 0;
      }
    } else if (r.out) { r.out = 0; r.pg = 0; }
    try { localStorage.setItem(k, JSON.stringify(r)); } catch (e) {}
    o.out = r.out; o.lo = r.lo; o.bk = r.bk; o.dur = r.dur; o.ev = r.ev; o.late = r.late; o.md = d;
    if (r.out && r.pg) o.w = NAVW;
    /* 學生端保持安靜：只記錄離開與返回，不跳警告；要不要提醒由老師在白板按「通知」決定 */
  }
  var MONT = null;
  function monTell(r) {
    try {
      var sec = Math.round(r.dur / 1000), late = r.dur > MON_LIM, el = document.getElementById('mon-tell');
      if (!late && sec < 2) return;
      if (el) el.remove(); el = document.createElement('div'); el.id = 'mon-tell';
      el.style.cssText = 'position:fixed;inset:0;z-index:3000;display:flex;align-items:center;justify-content:center;background:rgba(10,8,20,.72);padding:20px';
      el.innerHTML = '<div style="background:#fff;color:#2b2039;border-radius:22px;padding:22px;max-width:420px;width:100%;text-align:center;font:600 17px/1.6 system-ui,\'Noto Sans TC\',sans-serif">' +
        '<div style="font-size:22px;font-weight:900;margin-bottom:6px;color:' + (late ? '#c0392b' : '#2f74b3') + '">' + (late ? '離開超過 10 秒' : '歡迎回到課堂') + '</div>' +
        '<div>剛剛離開了 ' + sec + ' 秒。' + (late ? '老師已經收到通知。' : '上課時請留在這個畫面，離開要在 10 秒內回來。') + '</div>' +
        '<button type="button" style="margin-top:14px;min-height:48px;min-width:160px;border:0;border-radius:14px;background:#2f74b3;color:#fff;font:800 17px system-ui,sans-serif">我知道了</button></div>';
      el.querySelector('button').onclick = function () { el.remove(); };
      document.body.appendChild(el);
    } catch (e) {}
  }
  /* 老師按「🔔 通知」：3 分鐘內、這位同學沒看過的才跳。首頁、科學島、每個遊戲都共用這一份。
   * 更多遊戲是由藏在頁面裡的小框（live-ping.html）連線，所以小框收到時要畫在外面的遊戲頁上。
   * popover 會浮在所有東西上面（包含全螢幕的遊戲）；舊平板沒有 popover，就用最大的 z-index。 */
  window.fbNudge = function (code, n) {
    try {
      if (!n || !STU || String(STU.code) !== String(code)) return;
      var to = Number(n.to); if ((to !== 0 && to !== Number(STU.seat)) || srvNow() - Number(n.at) > 180000) return;
      var k = 'sciHatch.nudge.' + code + '-' + STU.seat;
      if (localStorage.getItem(k) === n.id) return; localStorage.setItem(k, n.id);
      var W = /\/live-ping\.html$/.test(location.pathname) && window.parent !== window ? window.parent : window, d = W.document;
      var el = d.getElementById('nudge-ov'); if (el) el.remove(); el = d.createElement('div'); el.id = 'nudge-ov';
      el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;box-sizing:border-box;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(10,8,20,.6);padding:20px;touch-action:none';
      el.innerHTML = '<div style="background:#fff;color:#2b2039;border-radius:22px;padding:22px;max-width:420px;width:100%;box-sizing:border-box;text-align:center;font:600 17px/1.6 system-ui,\'Noto Sans TC\',sans-serif"><div style="font-size:22px;font-weight:900;margin-bottom:6px;color:#2f74b3">🔔 老師提醒</div><div class="nm"></div><button type="button" style="margin-top:14px;min-height:48px;min-width:160px;border:0;border-radius:14px;background:#2f74b3;color:#fff;font:800 17px system-ui,sans-serif">我知道了</button></div>';
      el.querySelector('.nm').textContent = n.msg || '請回到課堂畫面，專心上課。';
      /* 有些遊戲會擋掉 click，所以手指放開也算；晚一點才收掉，避免同一下按到後面的遊戲 */
      var b = el.querySelector('button'), bye = function () { W.setTimeout(function () { el.remove(); }, 300); };
      b.onclick = bye; b.addEventListener('pointerup', bye);
      ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (ev) { el.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      (d.body || d.documentElement).appendChild(el);
      try { if (el.showPopover) { el.setAttribute('popover', 'manual'); el.showPopover(); } } catch (e) { el.removeAttribute('popover'); }
    } catch (e) {}
  };
  function ekey(email) { return String(email || '').trim().toLowerCase().replace(/\./g, ','); }
  function nice(e) {
    var c = e && e.code || '', m = String(e && e.message || e || '');
    if (/permission[_ ]denied/i.test(c + m)) return '沒有權限做這件事，請重新登入，或請網管確認資料庫規則。';
    if (/network|unavailable|offline/i.test(c + m)) return '連線失敗，請檢查網路後再試。';
    return m;
  }
  /* 學生紀錄用「交易」寫：雲端的資料如果已經被別台改過，就拿最新的來合併再寫，不會蓋掉別台的進度 */
  var SAVES = {};
  function flushSaves(db) {
    var sv = SAVES; SAVES = {};
    return Object.keys(sv).map(function (path) {
      var b = sv[path].base, m = clone(sv[path].rec);
      return db.ref(path).transaction(function (cur) { return cur === null ? null : clone(mergeStu_(b, m, cur)); });
    });
  }
  function put(path, val) {
    /* 只合併學生紀錄（加分、對戰結算會一次寫很多人）；其他寫入照舊逐筆送出 */
    if (MULTI && /^students\/[^/]+\/[^/]+$/.test(path)) { MULTI[path] = val === undefined ? null : clone(val); return; }
    PEND.push(CUR.db.ref(path).set(val === undefined ? null : clone(val)));
  }
  function norm(code, seat, r) {
    var d = newStudent_(code, seat), o = {}; r = clone(r);   /* 一定要複製：動作會直接改內容，合併時需要改之前的原樣 */
    for (var k in d) o[k] = d[k];
    for (var k2 in r) o[k2] = r[k2];
    if (!o.ext || typeof o.ext !== 'object') o.ext = {};
    if (!Array.isArray(o.ext.mons)) o.ext.mons = o.ext.mons ? Object.keys(o.ext.mons).map(function (i) { return o.ext.mons[i]; }) : [];
    ['todayQs', 'mastered', 'wrong'].forEach(function (f) { if (!Array.isArray(o[f])) o[f] = o[f] ? Object.keys(o[f]).map(function (i) { return o[f][i]; }) : []; });
    if (!o.todayAns || typeof o.todayAns !== 'object') o.todayAns = {};
    o.seat = Number(seat); o.code = String(code); o.key = code + '-' + seat;
    var pin = C.pins[code] && C.pins[code][seat] && C.pins[code][seat].pin;
    o.pin = (STU && STU.code === String(code) && STU.seat === Number(seat)) ? STU.pin : (pin || '');
    return o;
  }
  /* 讀一次、之後即時同步 */
  function watch(db, path, onVal) {
    var key = (db === dbS ? 'S:' : 'T:') + path;
    if (LISTEN[key]) return LISTEN[key];
    LISTEN[key] = new Promise(function (ok, no) {
      var first = true;
      db.ref(path).on('value', function (s) { onVal(s.val()); if (first) { first = false; ok(); } },
        function (e) { delete LISTEN[key]; if (first) { first = false; no(e); } });
    });
    return LISTEN[key];
  }
  var LASTME = '';
  function ensureClass(db, code, staff) {
    var j = [watch(db, 'classes/' + code, function (v) { if (v) { C.classes[code] = v; if (!staff) window.fbNudge(code, v.nudge); } else delete C.classes[code]; }),
      watch(db, 'students/' + code, function (v) {
        C.students[code] = v || {};
        /* 自己的紀錄有變（可能是別台裝置練的、老師加的）：通知頁面更新顯示 */
        if (!staff && STU && STU.code === code) { var j = JSON.stringify(C.students[code][STU.seat] || null); if (j !== LASTME) { LASTME = j; try { window.dispatchEvent(new Event('fb-me')); } catch (e) {} } }
      })];
    j.push(watch(db, 'gear/' + code, function (v) { C.gear[code] = v || {}; }));
    if (staff) {
      j.push(watch(db, 'classCo/' + code, function (v) { C.co[code] = v || {}; }).catch(function () { C.co[code] = C.co[code] || {}; }));
      j.push(watch(db, 'pins/' + code, function (v) { C.pins[code] = v || {}; }));
      j.push(watch(db, 'live/' + code, function (v) { C.live[code] = v || {}; }));
    }
    return Promise.all(j);
  }
  function drop() { LISTEN = {}; C = { teachers: {}, apps: {}, classes: {}, students: {}, pins: {}, gear: {}, isle: {}, live: {}, co: {}, coIdx: {} }; }

  var Store = {
    today: function () { return today(); }, yesterday: function () { return today(-864e5); },
    adminAccount: function () { return { id: '', ok: function () { return false; } }; },
    hash: function (s) { return s; },
    tokNew: function (who) { return 'fb'; },
    tokGet: function (t) { return ME && t === 'fb' ? clone(ME) : null; },
    tokDel: function () {},
    lockCheck: function () { return 0; }, lockFail: function () {}, lockClear: function () {},
    pubFlag: function (k, v) { try { dbS.ref('pub/' + k).set(v).catch(function () {}); } catch (e) {} },
    liveSet: function (code, seat, o, x) { monStamp(code, seat, o, x); PEND.push(dbT.ref('live/' + code + '/' + seat).set(o)); },
    liveGet: function (code, seats) { var m = C.live[code] || {}, out = {}; seats.forEach(function (s) { if (m[s]) out[s] = m[s]; }); return out; },
    listApps: function () { return Object.keys(C.apps || {}).map(function (k) { return clone(C.apps[k]); }); },
    saveApp: function (a) { C.apps[a.id] = clone(a); put('apps/' + a.id, a); },
    sendMail: function () { return false; },
    listTeachers: function () { return Object.keys(C.teachers).map(function (k) { return clone(C.teachers[k]); }); },
    getTeacher: function (id) { var t = C.teachers[ekey(id)] || C.teachers[id]; return t ? clone(t) : null; },
    saveTeacher: function (t) { C.teachers[t.id] = clone(t); put('teachers/' + t.id, t); },
    delTeacher: function (id) { delete C.teachers[id]; put('teachers/' + id, null); },
    delClass: function (code) {
      code = String(code); var pn = C.pins[code] || {};
      Object.keys(C.co[code] || {}).forEach(function (k) { put('coIdx/' + k + '/' + code, null); });
      put('classCo/' + code, null); delete C.co[code];
      Object.keys(pn).forEach(function (s) { if (pn[s] && pn[s].uid) put('users/' + pn[s].uid, null); });
      ['students', 'gear', 'isle', 'live', 'pins', 'rooms'].forEach(function (n) { put(n + '/' + code, null); });
      put('classes/' + code, null);
      delete C.classes[code]; delete C.students[code]; delete C.pins[code]; delete C.gear[code]; delete C.live[code];
    },
    listClasses: function () { return Object.keys(C.classes).map(function (k) { var o = clone(C.classes[k]); o._co = Object.keys(C.co[k] || {}); return o; }); },
    getClass: function (code) { var c = C.classes[String(code)]; if (!c) return null; var o = norm_cls(c); o._co = Object.keys(C.co[String(code)] || {}); return o; },
    saveClass: function (cls) { var c = clone(cls); Object.keys(c).forEach(function (k) { if (k.charAt(0) === '_') delete c[k]; }); C.classes[c.code] = c; put('classes/' + c.code, c); },
    /* 共同導師：classCo/{班級}/{老師} 與 coIdx/{老師}/{班級} 兩邊一起寫（後者讓共同導師登入時找得到班級） */
    setCo: function (code, key, on) {
      code = String(code); var m = C.co[code] = C.co[code] || {};
      if (on) m[key] = true; else delete m[key];
      put('classCo/' + code + '/' + key, on ? true : null);
      put('coIdx/' + key + '/' + code, on ? true : null);
    },
    listStudents: function (code) { var m = C.students[String(code)] || {}; return Object.keys(m).map(function (s) { return norm(code, s, m[s]); }); },
    getStudent: function (code, seat) { var m = C.students[String(code)] || {}, r = m[Number(seat)]; return r ? norm(code, Number(seat), r) : null; },
    /* 只寫選題記憶那一格，不整筆覆蓋，避免蓋掉同時間別台剛加的經驗 */
    saveQmem: function (code, seat, v) {
      if (seat == null) { var c = C.classes[String(code)]; if (c) c.qmem = clone(v); put('classes/' + code + '/qmem', v); return; }
      var r = (C.students[String(code)] || {})[Number(seat)]; if (!r) return;
      (r.ext = r.ext || {}).qmem = clone(v); put('students/' + code + '/' + seat + '/ext/qmem', v);
    },
    saveStudent: function (st) {
      var rec = clone(st), pin = rec.pin; delete rec.pin; delete rec.key;
      var map = C.students[st.code] = C.students[st.code] || {}, path = 'students/' + st.code + '/' + st.seat, was = map[st.seat], hard = rec._reset; delete rec._reset;
      map[st.seat] = rec;
      if (hard || !was || !MULTI) { delete SAVES[path]; put(path, rec); }        /* 老師重設：整份換掉 */
      else { SAVES[path] = { base: SAVES[path] ? SAVES[path].base : clone(was), rec: rec }; }
      var old = C.pins[st.code] && C.pins[st.code][st.seat];
      if (ME && old && pin && old.pin !== pin) TASKS.push(function () { return changePw(st.code, st.seat, old.pin, pin); });
    },
    addStudents: function (list) {
      list.forEach(function (st) {
        var rec = clone(st), pin = rec.pin; delete rec.pin; delete rec.key;
        (C.students[st.code] = C.students[st.code] || {})[st.seat] = rec;
        put('students/' + st.code + '/' + st.seat, rec);
        TASKS.push(function () { return makeAccount(st.code, st.seat, pin); });
      });
    },
    questionIndex: function () { return QSRC().map(function (q) { return { id: q.id, book: q.book, chapter: q.chapter }; }); },
    getQuestions: function (ids) { var m = {}; QSRC().forEach(function (q) { m[q.id] = q; }); return ids.map(function (id) { return m[id]; }).filter(Boolean); },
    getIsle: function (key) { var v = C.isle[key]; return v ? clone(v) : null; },
    putIsle: function (key, data, at) {
      C.isle[key] = { data: data, at: at };
      var p = key.split('-'), code = p[0], seat = p[1];
      PEND.push(dbT.ref('isle/' + code + '/' + seat).set({ data: data, at: at }));
      var g = gearFromData_(data) || null;
      (C.gear[code] = C.gear[code] || {})[seat] = g;
      PEND.push(dbT.ref('gear/' + code + '/' + seat).set(g));
    },
    logAnswer: function () {}
  };
  function norm_cls(c) {
    var o = clone(c);
    if (!Array.isArray(o.scope)) o.scope = o.scope ? Object.keys(o.scope).map(function (i) { return o.scope[i]; }) : [];
    return o;
  }
  /* 完整題庫（歷屆會考題 520 題）放在 bank.json，第一次需要時才下載，之後瀏覽器會留著 */
  var BANK = null, BANKP = null;
  function QSRC() { return BANK || []; }
  function loadBank() {
    if (BANK) return Promise.resolve();
    return BANKP = BANKP || fetch('bank.json?v=1').then(function (r) { if (!r.ok) throw new Error('題庫下載失敗'); return r.json(); }).then(function (j) { BANK = j; }, function (e) { BANKP = null; throw new Error('題庫下載失敗，請檢查網路後再試。'); });
  }

  /* ---------- 學生帳號 ---------- */
  function sEmail(code, seat) { return String(code).toLowerCase() + '-' + Number(seat) + '@hatch.invalid'; }
  function makeAccount(code, seat, pin) {
    return appX.auth().createUserWithEmailAndPassword(sEmail(code, seat), pin + SUF).then(function (cr) {
      var uid = cr.user.uid;
      return appX.auth().signOut().then(function () {
        return Promise.all([dbS.ref('users/' + uid).set(code + '-' + seat), dbS.ref('pins/' + code + '/' + seat).set({ pin: pin, uid: uid })]);
      });
    }, function (e) {
      if (e.code === 'auth/email-already-in-use') throw new Error(code + ' 班 ' + seat + ' 號的帳號已經存在（這個班級代碼曾經用過），請換一個班級代碼。');
      if (e.code === 'auth/too-many-requests' || e.code === 'auth/quota-exceeded') throw new Error('一次開太多帳號被暫時擋住了，請等 1 小時後再建立班級。');
      throw e;
    });
  }
  function changePw(code, seat, oldPin, newPin) {
    var au = appX.auth();
    return au.signInWithEmailAndPassword(sEmail(code, seat), oldPin + SUF).then(function (cr) {
      return cr.user.updatePassword(newPin + SUF).then(function () { return au.signOut(); });
    }).then(function () { return dbS.ref('pins/' + code + '/' + seat + '/pin').set(newPin); }, function (e) {
      throw new Error('重設失敗：這位學生的帳號和 PIN 對不上（' + (e.code || e.message) + '）。');
    });
  }
  function studentIn(p) {
    var code = String(p.code || '').trim(), seat = Number(p.seat), pin = String(p.pin || '').trim();
    if (!code || !seat) throw new Error('請輸入班級代碼和座號。');
    if (STU && STU.code === code && STU.seat === seat && STU.pin === pin && appT.auth().currentUser) return Promise.resolve();
    /* 一打開頁面常會同時送出好幾個動作：共用同一次登入，不要重複登入 */
    var k = code + '|' + seat + '|' + pin;
    if (SIGN && SIGN.k === k) return SIGN.p;
    var me = SIGN = { k: k };
    me.p = limit(appT.auth().signInWithEmailAndPassword(sEmail(code, seat), pin + SUF), 20000, '登入伺服器沒有回應，請檢查網路，再按一次登入。').then(function () {
      if (SIGN === me) SIGN = null; STU = { code: code, seat: seat, pin: pin };
    }, function (e) {
      if (SIGN === me) SIGN = null;
      var c = e.code || '', m = c + ' ' + (e.message || '');
      if (!c) throw e;
      if (c === 'auth/too-many-requests') throw new Error('這個帳號或這個網路登入太多次，被暫時擋住了。請等幾分鐘再試，或請老師確認 PIN。');
      if (/network|timeout/.test(c)) throw new Error('連線失敗，請檢查網路後再試。');
      if (/credential|wrong-password|user-not-found|invalid-email|LOGIN_CREDENTIALS|PASSWORD|EMAIL_NOT_FOUND/i.test(m)) throw new Error('PIN 碼不正確，請向老師確認（也請確認班級代碼和座號）。');
      throw new Error('登入沒有成功，請再試一次（' + c.replace('auth/', '') + '）。');
    });
    return me.p;
  }
  var SIGN = null;
  /* 等太久就回報，不要一直轉圈圈 */
  function limit(p, ms, msg) { return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error(msg)); }, ms); p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); }); }); }
  /* 學生讀資料：6、13、20 秒還沒連上就各重連一次，28 秒還是沒有就說明原因讓他重按。連上了但資料多、網路慢時不打斷 */
  function reading(p, k) {
    k = k || 'T';
    var a = setTimeout(function () { if (!UP[k]) kick(k, true); }, 6000), b = setTimeout(function () { if (!UP[k]) kick(k); }, 13000), c = setTimeout(function () { if (!UP[k]) kick(k, true); }, 20000), end = function () { clearTimeout(a); clearTimeout(b); clearTimeout(c); };
    p.then(end, end); p.then(function () { if (k === 'T') window.fbDown = false; }, function () {});
    setTimeout(function () { if (k === 'T' && !UP[k]) window.fbDown = true; }, 27900);   /* 頁面看到這個旗標，下次按登入會先重新載入再試 */
    return limit(p, 28000, '連不上遊戲伺服器。可能是網路不穩，或同時上線的人太多，請等 10 秒再按一次。');
  }

  /* ---------- 老師與網管 ---------- */
  function staffSetup(user) {
    var k = ekey(user.email);
    return dbS.ref('admin/ping').once('value').then(function () { return true; }, function () { return false; }).then(function (isAdmin) {
      if (isAdmin) {
        ME = { role: 'admin', id: 'admin', name: '網管', email: user.email || '' };
        return Promise.all([
          watch(dbS, 'teachers', function (v) { C.teachers = v || {}; }),
          watch(dbS, 'apps', function (v) { C.apps = v || {}; }),
          watch(dbS, 'classes', function (v) { C.classes = v || {}; })
        ]).then(function () { return Promise.all(Object.keys(C.classes).map(function (c) { return ensureClass(dbS, c, true); })); });
      }
      return dbS.ref('teachers/' + k).once('value').then(function (s) {
        var t = s.val();
        if (!t) throw new Error('這個 Google 帳號（' + user.email + '）還沒有核准。請先申請老師帳號，等網管核准後再登入。');
        if (t.active === false) throw new Error('這個老師帳號已停用，請洽網管。');
        C.teachers[k] = t; ME = { role: 'teacher', id: k, name: t.name, email: user.email || t.email || '' };
        return watch(dbS, 'teachers/' + k, function (v) { if (v) C.teachers[k] = v; });
      }).then(function () {
        var own = new Promise(function (ok, no) {
          var first = true;
          dbS.ref('classes').orderByChild('owner').equalTo(k).on('value', function (s) {
            var v = s.val() || {};
            Object.keys(C.classes).forEach(function (c) { if (!v[c] && !C.coIdx[c]) delete C.classes[c]; });
            Object.keys(v).forEach(function (c) { C.classes[c] = v[c]; });
            var j = Object.keys(v).map(function (c) { return ensureClass(dbS, c, true); });
            Promise.all(j).then(function () { if (first) { first = false; ok(); } }, function (e) { if (first) { first = false; no(e); } });
          }, no);
        });
        /* 別的老師把我設成共同導師的班級（資料庫規則還沒更新時，這段失敗也不影響登入） */
        var co = new Promise(function (ok) {
          var first = true, done = function () { if (first) { first = false; ok(); } };
          dbS.ref('coIdx/' + k).on('value', function (s) {
            var v = s.val() || {};
            Object.keys(C.coIdx).forEach(function (c) { if (!v[c] && C.classes[c] && C.classes[c].owner !== k) delete C.classes[c]; });
            C.coIdx = v;
            Promise.all(Object.keys(v).map(function (c) { return ensureClass(dbS, c, true).catch(function () {}); })).then(done, done);
          }, done);
        });
        return Promise.all([own, co]);
      });
    });
  }
  function staffIn(fresh) {
    wake('S');
    var au = appS.auth();
    var u = au.currentUser ? Promise.resolve(au.currentUser) : new Promise(function (ok) { var off = au.onAuthStateChanged(function (x) { off(); ok(x); }); });
    return u.then(function (user) {
      if (!user && !fresh) throw new Error('登入已過期，請重新登入。');
      if (!user) { return au.signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(function (r) { return r.user; }, function (e) {
        if (e.code === 'auth/popup-blocked') throw new Error('瀏覽器擋掉了登入視窗，請允許彈出視窗後再按一次。');
        if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') throw new Error('登入視窗被關掉了，請再按一次。');
        if (e.code === 'auth/unauthorized-domain') throw new Error('這個網址還沒加進 Firebase 的授權網域。');
        throw e; }); }
      return user;
    }).then(function (user) { return ME ? null : reading(staffSetup(user), 'S'); });
  }

  /* ---------- 入口：取代原本的伺服器呼叫 ---------- */
  var STAFF_ACT = /^(teacherLogin|logout|changePin|admin|board|updateClass|createClass|classCo|pins|resetPin|resetStudent|reward|teacherRoster|teacherAward|teacherLayout|classQuestion|liveBoard|duelSet|leagueT|mission(Set|End)$|room(T|Open|Close|Assign|Team))/;
  function run(action, p) {
    var r = JSON.parse(runApi_(Store, action, p));
    if (!r.ok) throw new Error(r.error);
    return r.data;
  }
  function call(action, payload) {
    var p = payload || {}, staff = STAFF_ACT.test(action) || (!!p.tok && !p.pin), stu = !staff && p.code != null && p.pin != null && action !== 'teacherApply';
    var pre;
    var needQ = /^(bankInfo|daily|answer|wbImgs|classQuestion|mission(Set|Q|A))$/.test(action);
    if (action === 'teacherLogin' && !p.id) pre = staffIn(!p.tok);
    else if (action === 'logout') { ME = null; drop(); return appS.auth().signOut().then(function () { return {}; }); }
    else if (staff && action !== 'teacherApply') pre = staffIn(false);
    else if (stu) pre = Promise.resolve().then(function () { return studentIn(p); }).then(function () { wake('T'); return reading(Promise.all([ensureClass(dbT, STU.code, false), watch(dbT, 'isle/' + STU.code + '/' + STU.seat, function (v) { C.isle[STU.code + '-' + STU.seat] = v || null; if (!v) delete C.isle[STU.code + '-' + STU.seat]; })])); });
    else pre = Promise.resolve();
    CUR.db = staff ? dbS : dbT;
    return pre.then(function () { return needQ ? loadBank() : null; }).then(function () {
      if (staff && p.code && ME) { var cc = String(p.code).trim(); return action === 'createClass' ? watch(dbS, 'classes/' + cc, function (v) { if (v) C.classes[cc] = v; else delete C.classes[cc]; }) : reading(ensureClass(dbS, cc, true), 'S'); }
    }).then(function () {
      CUR.db = staff ? dbS : dbT;
      if (action === 'teacherLogin') p = { tok: 'fb' };
      else if (staff && !p.tok) p = Object.assign({}, p, { tok: 'fb' });
      else if (staff) p = Object.assign({}, p, { tok: 'fb' });
      MULTI = {};
      var data;
      try { data = run(action, p); } finally { var mm = MULTI; MULTI = null; }
      var mine = PEND, tasks = TASKS; PEND = []; TASKS = [];
      if (Object.keys(mm).length) mine.push(CUR.db.ref().update(mm));
      mine = mine.concat(flushSaves(CUR.db));
      /* 登入時順手寫的小更新（例如發新蛋）不用等它寫完：SDK 會自己在背景送出 */
      var wrote = Promise.all(mine);
      if (action === 'studentLogin') wrote = Promise.race([wrote, new Promise(function (ok) { setTimeout(ok, 2500); })]);
      return wrote.then(function () {
        return tasks.reduce(function (a, t) { return a.then(t); }, Promise.resolve());
      }).then(function () { return data; });
    }).catch(function (e) { PEND = []; TASKS = []; MULTI = null; SAVES = {}; throw new Error(nice(e)); });
  }

  /* ---------- 白板作戰：老師白板 ⇄ 學生手機 ----------
   * rooms/{班級}/open      老師開放中（學生才會心跳、才看得到加入）
   * rooms/{班級}/presence  學生手機心跳（誰的手機在線，能被叫去操作）
   * rooms/{班級}/joined    學生按了「加入白板作戰」
   * rooms/{班級}/state     戰鬥狀態（哪些座號在場上）
   * rooms/{班級}/turn      輪到誰、要做什麼；手機回 ack（收到）與 resp（結果） */
  /* 主持戰鬥的那台裝置（老師白板，或開房的同學）：叫手機操作、廣播戰況 */
  /* 戰況只送有變動的欄位：以前每次都把全班的題目和血量整包重送給每一台，30 人時流量很大、會卡 */
  var SENT = {};
  function flat(o) {
    var m = {};
    Object.keys(o || {}).forEach(function (k) {
      var v = o[k]; if (v === null || v === undefined) return;
      if ((k === 'units' || k === 'rt' || k === 'boss') && typeof v === 'object') Object.keys(v).forEach(function (i) {
        var x = v[i]; if (x === null || x === undefined) return;
        if (typeof x === 'object') Object.keys(x).forEach(function (f) { if (x[f] !== null && x[f] !== undefined) m[k + '/' + i + '/' + f] = JSON.stringify(x[f]); });
        else m[k + '/' + i] = JSON.stringify(x);
      });
      else m[k] = JSON.stringify(v);
    });
    return m;
  }
  function sendState(db, path, o) {
    var ref = db.ref(path + '/state'), v = JSON.parse(JSON.stringify(o || null)), now = flat(v), was = SENT[path], up = {}, n = 0;
    SENT[path] = v ? now : null;
    var fail = function (e) { delete SENT[path]; throw e; };
    if (!v || !was) return ref.set(v).catch(fail);
    Object.keys(now).forEach(function (k) { if (was[k] !== now[k]) { up[k] = JSON.parse(now[k]); n++; } });
    Object.keys(was).forEach(function (k) { if (now[k] === undefined) { up[k] = null; n++; } });
    return n ? ref.update(up).catch(fail) : Promise.resolve();
  }
  function hostAt(db, path, keepOnReset) {
    var base = function () { return db.ref(path); };
    return {
      reset: function (extra) { delete SENT[path]; return base().set(Object.assign({ open: true, at: Date.now() }, extra || {})); },
      close: function () { delete SENT[path]; return base().set(null); },
      state: function (o) { return sendState(db, path, o); },
      watch: function (cb) {
        var seen = {}, pressed = [], sides = {}, names = {}, lastKey = '', ref = base();
        function calc() {
          var now = Date.now(), on = [];
          Object.keys(seen).forEach(function (s) { if (now - seen[s].t < 25000) on.push(Number(s)); });
          var k = JSON.stringify([on, pressed, sides]); if (k !== lastKey) { lastKey = k; cb({ online: on, pressed: pressed, sides: sides, names: names }); }
        }
        ref.child('presence').on('value', function (snap) {
          var v = snap.val() || {};
          Object.keys(v).forEach(function (s) { var n = v[s] && v[s].n; if (!seen[s] || seen[s].n !== n) seen[s] = { n: n, t: Date.now() }; });
          calc();
        }, function () {});
        ref.child('joined').on('value', function (snap) {
          var v = snap.val() || {}; sides = {}; names = {};
          pressed = Object.keys(v).map(Number).sort(function (a, b) { return a - b; });
          pressed.forEach(function (s) { var o = v[s] || {}; sides[s] = o.side === 'B' ? 'B' : o.side === 'A' ? 'A' : ''; names[s] = String(o.name || o.n || ''); });
          calc();
        }, function () {});
        var timer = setInterval(calc, 4000);
        return function () { ref.child('presence').off(); ref.child('joined').off(); clearInterval(timer); };
      },
      /* 連續攻擊制：收手機送來的答題與出手（resp/rt{座號}_{序號}），收到就刪掉，避免重複處理 */
      rt: function (cb) {
        var ref = base().child('resp');
        ref.on('value', function (snap) {
          var v = snap.val() || {}, list = [];
          Object.keys(v).forEach(function (k) { var m = /^rt(\d+)_/.exec(k); if (!m) return; list.push({ seat: Number(m[1]), v: v[k] }); ref.child(k).set(null).catch(function () {}); });
          if (list.length) cb(list);
        }, function () {});
        return function () { ref.off(); };
      },
      /* 叫某位同學的手機做一件事，回傳 {noack}｜{timeout}｜{v:結果} */
      turn: function (d) {
        var b = base(), id = d.id;
        return b.child('turn').set({ id: id, seat: d.seat, kind: d.kind, data: JSON.parse(JSON.stringify(d.data || {})), wait: d.wait, at: Date.now() }).then(function () {
          return new Promise(function (res) {
            var acked = false, done = false, t1, t2, ra = b.child('ack/' + id), rr = b.child('resp/' + id);
            function fin(v) {
              if (done) return; done = true; ra.off(); rr.off(); clearTimeout(t1); clearTimeout(t2);
              b.child('turn').set(null).catch(function () {}); ra.set(null).catch(function () {}); rr.set(null).catch(function () {}); res(v);
            }
            ra.on('value', function (s) { if (s.val()) acked = true; });
            rr.on('value', function (s) { var v = s.val(); if (v) fin({ v: v }); });
            t1 = setTimeout(function () { if (!acked) fin({ noack: true }); }, 6000);
            t2 = setTimeout(function () { fin({ timeout: true }); }, d.wait || 20000);
          });
        }, function () { return { noack: true }; });
      }
    };
  }
  /* 參加戰鬥的手機：看戰況、收到輪到自己就回應 */
  function playerAt(db, path, seatOv) {
    var sv = function () { return seatOv != null ? seatOv : STU ? STU.seat : 0; };
    return {
      watch: function (h) {
        var base = db.ref(path), me = sv() ? String(sv()) : '', offs = [];
        function on(p, fn) { if (!fn) return; var r = base.child(p); r.on('value', function (s) { fn(s.val()); }, function () {}); offs.push(function () { r.off(); }); }
        on('open', h.open); on('state', h.state); on('turn', h.turn); if (h.joined) on('joined/' + me, h.joined); if (h.all) on('joined', h.all);
        return function () { offs.forEach(function (f) { f(); }); };
      },
      beat: function () { if (!STU) return; db.ref(path + '/presence/' + sv()).set({ n: Date.now() % 1e9 }).catch(function () {}); },
      join: function (on, name, side) {
        if (!STU) return Promise.resolve();
        var r = db.ref(path + '/joined/' + sv());
        if (!on) { r.onDisconnect().cancel(); return r.set(null); }
        return r.set({ name: String(name || ''), side: side === 'B' ? 'B' : 'A', at: Date.now() }).then(function () { if (path.indexOf('duels/') === 0 || path.indexOf('lgduel/') === 0) r.onDisconnect().remove(); });
      },
      ack: function (id) { return db.ref(path + '/ack/' + id).set(true); },
      resp: function (id, v) { return db.ref(path + '/resp/' + id).set(v); }
    };
  }

  /* ---------- 白板作戰：老師白板 ⇄ 學生手機 ----------
   * rooms/{班級}/open      老師開放中（學生才會心跳、才看得到加入）
   * rooms/{班級}/presence  學生手機心跳（誰的手機在線，能被叫去操作）
   * rooms/{班級}/joined    學生按了「加入藍隊／紅隊」{ name, side }
   * rooms/{班級}/state     戰況（排陣、輪到誰、血量、結果）
   * rooms/{班級}/turn      輪到誰、要做什麼；手機回 ack（收到）與 resp（結果） */
  var Room = {
    T: {
      reset: function (code) { var h = hostAt(dbS, 'rooms/' + code); return sure('S', function () { return h.reset(); }).catch(function (e) { h.close().catch(function () {}); throw denied(e) ? whyRoom(code) : e; }); },
      close: function (code) { return hostAt(dbS, 'rooms/' + code).close(); },
      state: function (code, o) { return hostAt(dbS, 'rooms/' + code).state(o); },
      watch: function (code, cb) { return hostAt(dbS, 'rooms/' + code).watch(cb); },
      turn: function (code, d) { return hostAt(dbS, 'rooms/' + code).turn(d); },
      rt: function (code, cb) { return hostAt(dbS, 'rooms/' + code).rt(cb); }
    },
    S: {
      watch: function (h) { if (!STU) return function () {}; return playerAt(dbT, 'rooms/' + STU.code).watch(h); },
      beat: function () { if (STU) playerAt(dbT, 'rooms/' + STU.code).beat(); },
      join: function (on, name, side) { if (!STU) return Promise.resolve(); return sure('T', function () { return playerAt(dbT, 'rooms/' + STU.code).join(on, name, side); }); },
      ack: function (id) { return playerAt(dbT, 'rooms/' + STU.code).ack(id); },
      resp: function (id, v) { return playerAt(dbT, 'rooms/' + STU.code).resp(id, v); }
    },
    /* ---------- 同學對戰（PK 邀請、私人組隊；不經過白板） ----------
     * duels/{班級}/on/{座號}          誰在線上（研究室開著）
     * duels/{班級}/inv/{對方}/{我}    PK 邀請
     * duels/{班級}/list/{房號}        房間列表 { host, hn, kind:pk|team, open, to }
     * duels/{班級}/m/{房號}           房間：joined、ans、state、turn、ack、resp */
    D: {
      ok: true,
      skew: 0,
      now: function () { return Date.now() + Room.D.skew; },
      until: function () { if (!STU) return 0; var c = C.classes[STU.code]; return c && c.duel ? (c.duel.always ? 9e15 : Number(c.duel.until) || 0) : 0; },
      always: function () { if (!STU) return false; var c = C.classes[STU.code]; return !!(c && c.duel && c.duel.always); },
      /* 配電盤開關（老師設定；沒設定過回傳 {}，還沒讀到班級資料回傳 null） */
      panelOf: function () { if (!STU) return null; var c = C.classes[STU.code]; return c ? (c.panel || {}) : null; },
      lobby: function (h) {
        if (!STU) return function () {};
        var code = STU.code, me = STU.seat, base = dbT.ref('duels/' + code), offs = [], mine = base.child('on/' + me), timer = 0;
        var fail = function () { Room.D.ok = false; if (h.fail) h.fail(); };
        var sk = dbT.ref('.info/serverTimeOffset'); sk.on('value', function (s) { Room.D.skew = Number(s.val()) || 0; }); offs.push(function () { sk.off(); });
        var put = function () {
          if (document.hidden) { mine.set(null).catch(function () {}); return; }
          mine.set({ t: firebase.database.ServerValue.TIMESTAMP, n: String(h.name || '') }).then(function () { mine.onDisconnect().remove(); }, fail);
        };
        put(); timer = setInterval(put, 30000);
        document.addEventListener('visibilitychange', put); offs.push(function () { document.removeEventListener('visibilitychange', put); clearInterval(timer); mine.set(null).catch(function () {}); });
        var on = function (p, fn) { var r = base.child(p); r.on('value', function (s) { fn(s.val() || {}); }, fail); offs.push(function () { r.off(); }); };
        on('on', function (v) {
          var now = Room.D.now(), out = {};
          Object.keys(v).forEach(function (s) { var o = v[s]; if (o && now - Number(o.t) < 75000 && Number(s) !== me) out[s] = String(o.n || ''); });
          h.online(out);
        });
        on('inv/' + me, function (v) {
          var now = Room.D.now();
          h.invites(Object.keys(v).map(function (s) { var o = v[s] || {}; return { from: Number(s), n: String(o.n || ''), id: String(o.id || ''), t: Number(o.t) || 0 }; })
            .filter(function (x) { return x.id && now - x.t < 90000; }));
        });
        on('list', function (v) { h.rooms(Object.keys(v).map(function (id) { var o = v[id] || {}; o.id = id; return o; })); });
        return function () { offs.forEach(function (f) { f(); }); };
      },
      newId: function () { return 'd' + Date.now().toString(36) + (STU ? STU.seat : 0) + Math.floor(Math.random() * 90 + 10); },
      /* 開房（PK 會同時送邀請給 to） */
      open: function (id, o) {
        var base = dbT.ref('duels/' + STU.code), L = base.child('list/' + id), M = base.child('m/' + id);
        var rec = { host: STU.seat, hn: String(o.name || ''), kind: o.kind === 'team' ? 'team' : 'pk', open: true, at: firebase.database.ServerValue.TIMESTAMP };
        if (o.to) rec.to = Number(o.to);
        L.onDisconnect().remove(); M.onDisconnect().remove();
        return L.set(rec).then(function () { return M.child('joined/' + STU.seat).set({ name: String(o.name || ''), side: 'A', at: Date.now() }); }).then(function () {
          if (!o.to) return;
          var I = base.child('inv/' + o.to + '/' + STU.seat); I.onDisconnect().remove();
          return I.set({ n: String(o.name || ''), id: id, t: firebase.database.ServerValue.TIMESTAMP });
        });
      },
      setOpen: function (id, v) { return dbT.ref('duels/' + STU.code + '/list/' + id + '/open').set(!!v); },
      /* 房主戰鬥中的心跳（m/{id}/hb），同學據此判斷房主是否還在 */
      beat: function (id) { return dbT.ref('duels/' + STU.code + '/m/' + id + '/hb').set(firebase.database.ServerValue.TIMESTAMP); },
      counts: function (id, a, b) { return dbT.ref('duels/' + STU.code + '/list/' + id).update({ na: a, nb: b }); },
      shut: function (id, to) {
        var base = dbT.ref('duels/' + STU.code), j = [base.child('list/' + id).set(null), base.child('m/' + id).set(null)];
        base.child('list/' + id).onDisconnect().cancel(); base.child('m/' + id).onDisconnect().cancel();
        if (to) j.push(base.child('inv/' + to + '/' + STU.seat).set(null));
        return Promise.all(j).catch(function () {});
      },
      answer: function (from, id, ok) {
        var base = dbT.ref('duels/' + STU.code);
        return base.child('inv/' + STU.seat + '/' + from).set(null).then(function () { return base.child('m/' + id + '/ans').set({ ok: !!ok, seat: STU.seat }); });
      },
      watchRoom: function (id, h) {
        var base = dbT.ref('duels/' + STU.code), offs = [];
        var on = function (r, fn) { r.on('value', function (s) { fn(s.val()); }, function () {}); offs.push(function () { r.off(); }); };
        if (h.list) on(base.child('list/' + id), h.list);
        if (h.joined) on(base.child('m/' + id + '/joined'), function (v) { h.joined(v || {}); });
        if (h.ans) on(base.child('m/' + id + '/ans'), h.ans);
        if (h.hb) on(base.child('m/' + id + '/hb'), h.hb);
        return function () { offs.forEach(function (f) { f(); }); };
      },
      host: function (id) { return hostAt(dbT, 'duels/' + STU.code + '/m/' + id); },
      player: function (id) { return playerAt(dbT, 'duels/' + STU.code + '/m/' + id); }
    },
    /* ---------- 聯盟跨班即時 PK（一對一，各用自己的手機；只給經驗） ----------
     * lgduel/list/{房號}   房間列表 { host（座號）, hc（班代碼）, hcn（班名）, hn（名字）, open, at, tm（顯示用的隊伍圖示） }
     * lgduel/m/{房號}      房間：joined/{座號}、gteam（加入者的隊伍）、state、turn、ack、resp、hb
     * 加入者的座號加 100 當作對戰裡的座號（避免和房主的座號重複），例如 903 班 5 號 → 105 */
    L: {
      ok: true,
      now: function () { return Room.D.now(); },
      lobby: function (h) {
        var r = dbT.ref('lgduel/list'), sk = dbT.ref('.info/serverTimeOffset');
        sk.on('value', function (s) { Room.D.skew = Number(s.val()) || 0; });
        r.on('value', function (s) {
          var v = s.val() || {}, now = Room.D.now();
          h.rooms(Object.keys(v).map(function (id) { var o = v[id] || {}; o.id = id; return o; }).filter(function (o) { return now - Number(o.at || now) < 20 * 60000; }));
        }, function () { Room.L.ok = false; if (h.fail) h.fail(); });
        return function () { r.off(); sk.off(); };
      },
      newId: function () { return 'l' + Date.now().toString(36) + (STU ? STU.code : '') + (STU ? STU.seat : 0) + Math.floor(Math.random() * 90 + 10); },
      open: function (id, o) {
        var base = dbT.ref('lgduel'), L = base.child('list/' + id), M = base.child('m/' + id);
        var rec = { host: STU.seat, hc: STU.code, hcn: String(o.cn || ''), hn: String(o.name || ''), open: true, tm: o.tm || [], at: firebase.database.ServerValue.TIMESTAMP };
        L.onDisconnect().remove(); M.onDisconnect().remove();
        return L.set(rec).then(function () { return M.child('joined/' + STU.seat).set({ name: String(o.name || ''), side: 'A', at: Date.now() }); });
      },
      /* 加入別人的房間：先搶下「open」（同一時間只有一個人搶得到），再交出自己的隊伍。回傳 true＝搶到 */
      claim: function (id, g) {
        var base = dbT.ref('lgduel'), op = base.child('list/' + id + '/open');
        return op.transaction(function (cur) { if (cur === null) return null; if (cur === true) return false; return; }).then(function (r) {
          if (!r.committed || !r.snapshot || r.snapshot.val() !== false) return false;
          return base.child('m/' + id + '/gteam').set(JSON.parse(JSON.stringify(g))).then(function () { return true; });
        });
      },
      setOpen: function (id, v) { return dbT.ref('lgduel/list/' + id + '/open').set(!!v); },
      beat: function (id) { return dbT.ref('lgduel/m/' + id + '/hb').set(firebase.database.ServerValue.TIMESTAMP); },
      shut: function (id) {
        var base = dbT.ref('lgduel'), j = [base.child('list/' + id).set(null), base.child('m/' + id).set(null)];
        base.child('list/' + id).onDisconnect().cancel(); base.child('m/' + id).onDisconnect().cancel();
        return Promise.all(j).catch(function () {});
      },
      watchRoom: function (id, h) {
        var base = dbT.ref('lgduel'), offs = [];
        var on = function (r, fn) { r.on('value', function (s) { fn(s.val()); }, function () {}); offs.push(function () { r.off(); }); };
        if (h.list) on(base.child('list/' + id), h.list);
        if (h.joined) on(base.child('m/' + id + '/joined'), function (v) { h.joined(v || {}); });
        if (h.gteam) on(base.child('m/' + id + '/gteam'), h.gteam);
        if (h.hb) on(base.child('m/' + id + '/hb'), h.hb);
        return function () { offs.forEach(function (f) { f(); }); };
      },
      host: function (id) { return hostAt(dbT, 'lgduel/m/' + id); },
      player: function (id, vs) { return playerAt(dbT, 'lgduel/m/' + id, vs); }
    }
  };

  return { room: Room, call: call, store: Store, C: function () { return C; }, ekey: ekey, ME: function () { return ME; }, dbS: dbS, dbT: dbT, STU: function () { return STU; }, ensureClass: ensureClass, watch: watch, nice: nice };
})();
window.fbCall = FBX.call;
window.fbRoom = FBX.room;
window.FBX = window.FBX || { dbT: FBX.dbT, dbS: FBX.dbS };
/* 開發者日記：diary/{id} = { title, body, tag(dev|admin|sys), pin(重要公告), img(壓縮後的圖片), at, by }。所有人可讀，只有網管可寫 */
window.fbDiary = {
  list: function () { return FBX.dbS.ref('diary').once('value').then(function (s) { var v = s.val() || {}; return Object.keys(v).map(function (k) { var o = v[k]; o.id = k; return o; }); }); },
  canWrite: function () { var m = FBX.ME(); return !!(m && m.role === 'admin'); },
  save: function (o) {
    if (!window.fbDiary.canWrite()) return Promise.reject(new Error('只有網管登入後可以發文。'));
    var id = o.id || ('d' + Date.now().toString(36)), rec = { title: String(o.title || '').slice(0, 60), body: String(o.body || '').slice(0, 5000), tag: ['dev', 'admin', 'sys'].indexOf(o.tag) >= 0 ? o.tag : 'dev', pin: !!o.pin, at: Number(o.at) || Date.now(), by: '網管' };
    if (o.edited) rec.edited = Date.now();
    if (o.img) rec.img = String(o.img);
    if (!rec.title.trim()) return Promise.reject(new Error('請輸入標題。'));
    return FBX.dbS.ref('diary/' + id).set(rec).then(function () { return id; });
  },
  del: function (id) { if (!window.fbDiary.canWrite()) return Promise.reject(new Error('只有網管可以刪文。')); return FBX.dbS.ref('diary/' + id).set(null); }
};
/* ---------- 理化獸對戰聯盟（Firebase：league/） ----------
 * league/cfg                      網管設定 { from, to（台灣時間幾點到幾點開放）, qnat, qsubj }
 * league/pubChamp                 首頁公開的盟主資料（任何人可讀）{ code, name, since, def }
 * league/lock/{目標班}/{位置}        挑戰中鎖定 { by, t }
 * league/teams/{班}               { on（老師開關）, name（審核過的隊名）, pend（學生提的隊名）, def（防守 5 隻）, defW（哪一週選的）, n（人數） }
 * league/flag                     目前盟主 { code, since, w }
 * league/season                   已結算到哪一週 { w }
 * league/wk/{週}/{班}/{座號}      這週個人成績 { k 擊倒數, a 答題數, r 答對數 }（班級分數取前 10 人）
 * league/hit/{目標班}/{我們班}    這週我們班擊倒了目標班哪幾隻 { w, r（目標是盟主時＝盟主就任時間）, s }
 * league/hist/{週}                每週結算 { champ, top } */
window.fbLeague = (function () {
  var L = { LV: LEAGUE.LV, PER_DAY: LEAGUE.PER_DAY, DEF: LEAGUE.DEF, FOES: LEAGUE.FOES, TOP: LEAGUE.TOP, CHAMP_XP: LEAGUE.CHAMP_XP, NAME: LEAGUE.NAME };
  function now() { return window.fbNow ? window.fbNow() : Date.now(); }
  function tp(t) { return new Date(t + 8 * 3600e3); }
  function weekOf(t) { var d = tp(t), dow = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow)).toISOString().slice(0, 10); }
  function addDays(w, n) { var d = new Date(w + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function hourOf(t) { var d = tp(t); return d.getUTCHours() + d.getUTCMinutes() / 60; }
  function db(role) { return role === 'T' ? FBX.dbS : FBX.dbT; }
  function once(D, path) { return D.ref(path).once('value').then(function (s) { return s.val(); }); }
  function cfgOf(c) { c = c || {}; var f = Number(c.from), t = Number(c.to); return { from: f >= 0 && f <= 24 ? f : 6, to: t >= 0 && t <= 24 ? t : 22, qnat: c.qnat !== false, qsubj: Array.isArray(c.qsubj) ? c.qsubj : c.qsubj ? Object.keys(c.qsubj).map(function (k) { return c.qsubj[k]; }) : [] }; }
  function isOpen(c, t) { var h = hourOf(t == null ? now() : t); if (c.from === c.to) return true; return c.from < c.to ? h >= c.from && h < c.to : h >= c.from || h < c.to; }
  function arr(v) { return Array.isArray(v) ? v : v ? Object.keys(v).sort(function (a, b) { return a - b; }).map(function (k) { return v[k]; }) : []; }
  /* 班級分數：這週擊倒數前 10 名的同學加總；不到 10 人就全部加總。同分比答對率 */
  function scores(wk, teams) {
    return Object.keys(teams || {}).filter(function (c) { return teams[c] && teams[c].on; }).map(function (c) {
      var list = Object.keys((wk || {})[c] || {}).map(function (s) { var o = wk[c][s] || {}; return { k: Number(o.k) || 0, a: Number(o.a) || 0, r: Number(o.r) || 0 }; })
        .sort(function (x, y) { return y.k - x.k || y.r - x.r; }).slice(0, L.TOP);
      var k = 0, a = 0, r = 0; list.forEach(function (o) { k += o.k; a += o.a; r += o.r; });
      return { code: c, name: teams[c].name || '', score: k, acc: a ? r / a : 0, players: list.length };
    }).sort(function (x, y) { return y.score - x.score || y.acc - x.acc || (x.code < y.code ? -1 : 1); });
  }
  /* 盟主任期紀錄：league/reigns/{開始時間} = { code, end（換旗時間，還在任為 null）, how（first 第一任 / week 週結算 / capture 打下） } */
  function reignStart(D, f, how) { return D.ref('league/reigns/' + Number(f.since)).set({ code: f.code, end: null, how: how }); }
  function reignEnd(D, since, t) { return D.ref('league/reigns/' + Number(since) + '/end').set(t); }
  /* 換週：第一個看到新的一週的人負責結算上一週；還沒有盟主時，上週積分第一名的班成為盟主 */
  function rollover(D, st) {
    var w = st.w, s = st.season;
    if (s && s.w === w) return Promise.resolve(false);
    return D.ref('league/season').transaction(function (cur) { if (cur && cur.w === w) return; return { w: w, prev: (cur && cur.w) || '', at: now() }; }).then(function (r) {
      if (!r.committed) return false;
      var prev = (s && s.w) || '';
      if (!prev) return true;
      return once(D, 'league/wk/' + prev).then(function (wk) {
        var sc = scores(wk, st.teams), top = sc[0], jobs = [];
        var champ = st.flag ? st.flag.code : '';
        if (!champ && top && top.score > 0) {
          champ = top.code;
          jobs.push(D.ref('league/flag').transaction(function (f) { if (f) return; return { code: top.code, since: now(), w: w, how: 'week' }; }).then(function (x) { if (x.committed) { st.flag = x.snapshot.val(); return reignStart(D, st.flag, 'week'); } }));
        }
        jobs.push(D.ref('league/hist/' + prev).set({ champ: champ, top: sc.slice(0, 5).map(function (o) { return { code: o.code, name: o.name, score: o.score }; }) }));
        jobs.push(D.ref('league/wk/' + addDays(prev, -7)).set(null));
        return Promise.all(jobs).then(function () { return true; });
      });
    });
  }
  function load(role) {
    var D = db(role), w = weekOf(now());
    return Promise.all(['cfg', 'teams', 'flag', 'season', 'wk/' + w, 'hit', 'hist/' + addDays(w, -7), 'reigns', 'lock'].map(function (k) { return once(D, 'league/' + k); })).then(function (v) {
      var st = { w: w, cfg: cfgOf(v[0]), teams: v[1] || {}, flag: v[2] || null, season: v[3] || null, wk: v[4] || {}, hit: v[5] || {}, last: v[6] || null, lock: v[8] || {}, reigns: Object.keys(v[7] || {}).map(function (k) { return Object.assign({ start: Number(k) }, v[7][k]); }) };
      Object.keys(st.teams).forEach(function (c) { var t = st.teams[c]; t.def = arr(t.def); });
      return rollover(D, st).then(function (did) { return did ? once(D, 'league/flag').then(function (f) { st.flag = f || st.flag; return st; }) : st; }, function () { return st; });
    }).then(function (st) {
      /* 還沒有盟主、但已有班參加：先把旗子給本週積分最高的班（同分依班號），讓大家有防守隊可以打 */
      if (st.flag) return st;
      var top = scores(st.wk, st.teams)[0];
      if (!top) return st;
      return claimFirst(st, top.code).then(function () { return st; }, function () { return st; });
    }).then(function (st) {
      st.open = isOpen(st.cfg); st.scores = scores(st.wk, st.teams); st.end = addDays(w, 7); return st;
    });
  }
  /* 目標班的「這一輪」：盟主看就任時間（換旗後防守隊補滿），其他班每週重來 */
  function reign(st, code) { return st.flag && st.flag.code === code ? Number(st.flag.since) || 0 : 0; }
  function hits(st, target, mine) {
    var h = ((st.hit || {})[target] || {})[mine];
    return h && h.w === st.w && Number(h.r) === reign(st, target) ? Object.keys(h.s || {}).map(Number) : [];
  }
  /* 挑戰中鎖定：league/lock/{目標班}/{位置} = { by: 班-座號, t: 時間 }，超過 15 分鐘視為沒人在打 */
  var LOCK_TTL = 15 * 60000;
  function lockedBy(st, target, slot, by) { var l = ((st.lock || {})[target] || {})[slot]; return !!(l && l.by !== by && now() - Number(l.t) < LOCK_TTL); }
  function foes(st, target, mine, by) {
    var t = st.teams[target], down = hits(st, target, mine), out = [], busy = 0;
    (t && t.def || []).forEach(function (m, i) {
      if (down.indexOf(i) >= 0) return;
      if (lockedBy(st, target, i, by)) { busy++; return; }
      if (out.length < L.FOES) out.push({ slot: i, el: m.el, stage: m.stage, mon: m.mon, lv: m.lv, seat: m.seat, nm: m.nm, g: m.g || null, gs: m.gs || '' });
    });
    out.busy = busy; return out;
  }
  /* 首頁公開的盟主資料（還沒登入也看得到）：league/pubChamp = { code, name, since, def } */
  var PUBK = '';
  function publishChamp(st) {
    var f = st && st.flag, t = f && st.teams[f.code];
    if (!f || !t || !t.on || !(t.def || []).length) return Promise.resolve(false);
    var k = f.code + '|' + f.since + '|' + (t.defW || '') + '|' + t.def.map(function (m) { return m.seat + ':' + m.el + m.lv; }).join(',') + '|' + (t.name || '');
    if (PUBK === k) return Promise.resolve(false);
    PUBK = k;
    return FBX.dbT.ref('league/pubChamp').set({ code: f.code, name: t.name || '', since: Number(f.since) || 0, def: t.def.map(function (m) { return { el: m.el, stage: m.stage, mon: m.mon, lv: m.lv, seat: m.seat || 0 }; }) }).then(function () { return true; }, function () { PUBK = ''; return false; });
  }
  /* 首頁的盟主卡：用一次性的網頁讀取，不佔即時連線；讀不到就沿用這台上次記住的盟主 */
  function readChamp() {
    if (FBX.STU()) return FBX.dbT.ref('league/pubChamp').once('value').then(function (x) { return x.val(); });
    return fetch(window.FB_CONFIG.databaseURL + '/league/pubChamp.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function acquire(target, slots, by) {
    var D = FBX.dbT, got = [];
    return Promise.all(slots.map(function (i) {
      return D.ref('league/lock/' + target + '/' + i).transaction(function (cur) { if (cur && cur.by !== by && now() - Number(cur.t) < LOCK_TTL) return; return { by: by, t: now() }; }).then(function (r) { if (r.committed) got.push(i); });
    })).then(function () { return got; });
  }
  function release(target, slots, by) {
    var D = FBX.dbT;
    return Promise.all((slots || []).map(function (i) { return D.ref('league/lock/' + target + '/' + i).transaction(function (cur) { if (cur === null || cur.by === by) return null; return; }); })).catch(function () {});
  }
  /* 防守隊每週選一次（換旗、換週才換）；還沒有防守隊時立刻補上 */
  function publishDef(role, st, code, d, force) {
    var t = st.teams[code] || {};
    var day = tp(now()).toISOString().slice(0, 10);   /* 防守隊每天第一次進來更新一次，讓同學練起來的等級反映在防守隊上；老師重設學生時 force 立刻更新 */
    if (!force && t.def && t.def.length && t.defW === day && t.defV === 2 && t.def.length >= Math.min(L.DEF, d.def.length)) return Promise.resolve(false);
    var o = { def: d.def, defW: day, defV: 2, n: d.n };
    return db(role).ref('league/teams/' + code).update(o).then(function () { st.teams[code] = Object.assign(t, o); return true; });
  }
  function setTeam(role, code, o) { return db(role).ref('league/teams/' + code).update(o); }
  /* 規則：還沒有盟主時，第一個參加聯盟的班自動拿到旗子（第一任盟主） */
  function claimFirst(st, code) {
    if (st.flag) return Promise.resolve(false);
    return FBX.dbT.ref('league/flag').transaction(function (f) { if (f) return; return { code: code, since: now(), w: st.w, how: 'first' }; }).then(function (x) { if (!x.committed) return false; st.flag = x.snapshot.val(); return reignStart(FBX.dbT, st.flag, 'first').then(function () { return true; }); });
  }
  function propose(code, seat, name) {
    name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, L.NAME);
    if (!name) return Promise.reject(new Error('請輸入隊名。'));
    return FBX.dbT.ref('league/teams/' + code).update({ pend: name, pendBy: Number(seat) || 0, pendAt: now() });
  }
  /* 網管手動換旗（補救用）：結束目前盟主任期，指定新盟主 */
  function setChamp(st, code) {
    var D = FBX.dbS, old = st.flag, t = now();
    return D.ref('league/flag').set({ code: code, since: t, w: st.w, from: old ? old.code : '', how: 'admin' }).then(function () {
      var jobs = [D.ref('league/reigns/' + t).set({ code: code, end: null, how: 'admin' })];
      if (old && old.since) jobs.push(D.ref('league/reigns/' + Number(old.since) + '/end').set(t));
      return Promise.all(jobs);
    }).then(function () { st.flag = { code: code, since: t, w: st.w, how: 'admin' }; PUBK = ''; return publishChamp(st); });
  }
  function setCfg(c) { var x = cfgOf(c); return FBX.dbS.ref('league/cfg').set({ from: x.from, to: x.to, qnat: x.qnat, qsubj: x.qsubj }); }
  /* 聯盟戰結束：記個人成績、記擊倒；打下盟主班全部防守獸就換旗 */
  function record(st, o) {
    var D = FBX.dbT, w = st.w, r = reign(st, o.target), n = ((st.teams[o.target] || {}).def || []).length, out = { captured: false, cleared: false, down: 0, n: n };
    var jobs = [D.ref('league/wk/' + w + '/' + o.code + '/' + o.seat).transaction(function (c) { c = c || { k: 0, a: 0, r: 0 }; c.k = (Number(c.k) || 0) + o.ko.length; c.a = (Number(c.a) || 0) + (o.asked || 0); c.r = (Number(c.r) || 0) + (o.right || 0); return c; })];
    if (o.ko.length && n) jobs.push(D.ref('league/hit/' + o.target + '/' + o.code).transaction(function (h) {
      if (!h || h.w !== w || Number(h.r) !== r) h = { w: w, r: r, s: {} };
      if (!h.s) h.s = {};
      o.ko.forEach(function (i) { h.s[i] = 1; });
      return h;
    }).then(function (x) {
      var h = x.snapshot.val() || {}, s = Object.keys(h.s || {}), since = Number(h.r) || 0;
      out.down = s.length;
      if (s.length < n) return;
      var reset = function () { return D.ref('league/hit/' + o.target + '/' + o.code).set({ w: w, r: r, s: {} }); };
      /* 換旗以伺服器上的盟主為準（不信本機快取）：盟主任期要和擊倒紀錄的任期相同才換 */
      /* 注意：Firebase 交易第一次常拿到本機的 null（還沒有快取），這時要回傳 null 讓 SDK 拿伺服器真正的值重跑；
       * 直接 return（中止）會讓換旗永遠不成立，擊倒紀錄還被清空。 */
      return D.ref('league/flag').transaction(function (f) {
        if (f === null) return null;
        if (f.code !== o.target || Number(f.since) !== since) return;
        return { code: o.code, since: now(), w: w, from: o.target, how: 'capture' };
      }).then(function (y) {
        var nf = y.snapshot.val();
        if (!y.committed || !nf || nf.code !== o.code || nf.from !== o.target || Number(nf.since) === since) { out.cleared = true; return reset(); }
        var t = Number(nf.since);
        out.captured = true; st.flag = nf;
        return reignEnd(D, since, t).then(function () { return reignStart(D, nf, 'capture'); }).then(reset);
      });
    }));
    return Promise.all(jobs).then(function () { return out; });
  }
  return { L: L, load: load, foes: foes, hits: hits, reign: reign, publishDef: publishDef, setTeam: setTeam, claimFirst: claimFirst, publishChamp: publishChamp, readChamp: readChamp, acquire: acquire, release: release, lockedBy: lockedBy, propose: propose, setCfg: setCfg, setChamp: setChamp, record: record, scores: scores, weekOf: weekOf, addDays: addDays, isOpen: isOpen, cfgOf: cfgOf };
})();
window.HATCH_FB = true;

/* ===== Firebase 版要改寫的規則（接在 logic.js 與 fb.js 之後） ===== */
FBX.store.ekey = FBX.ekey;
FBX.store.gearOf = function (code, seat) { var g = (FBX.C().gear[code] || {})[seat]; if (!g) return null; g = JSON.parse(JSON.stringify(g)); g.sets = Array.isArray(g.sets) ? g.sets : []; return g; };
gearMap_ = function (S, list) { var out = {}; list.forEach(function (st) { var g = S.gearOf(st.code, st.seat); if (g) out[st.key || (st.code + '-' + st.seat)] = g; }); return out; };

API.adminTeachers = function (S, p) {
  authStaff_(S, p, true);
  var n = {}; S.listClasses().forEach(function (c) { if (c.owner) n[c.owner] = (n[c.owner] || 0) + 1; });
  return { teachers: S.listTeachers().map(function (t) { return { id: t.id, name: t.name, email: t.email || '', active: t.active !== false, classes: n[t.id] || 0, createdAt: t.createdAt }; }) };
};
function emailOk_(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
API.adminAddTeacher = function (S, p) {
  authStaff_(S, p, true);
  var name = String(p.name || '').trim().slice(0, 20), email = String(p.email || '').trim().toLowerCase().slice(0, 80);
  if (!name) fail_('請輸入老師姓名。');
  if (!emailOk_(email)) fail_('請輸入老師的 Google 帳號（Gmail）。');
  var id = S.ekey(email);
  if (S.getTeacher(id)) fail_('這個 Google 帳號已經開通過了。');
  S.saveTeacher({ id: id, name: name, email: email, active: true, createdAt: S.today() });
  return { id: id, name: name, email: email };
};
API.teacherApply = function (S, p) {
  var name = String(p.name || '').trim().slice(0, 20), school = String(p.school || '').trim().slice(0, 30),
    email = String(p.email || '').trim().toLowerCase().slice(0, 80), note = String(p.note || '').trim().slice(0, 200);
  if (!name) fail_('請輸入姓名。');
  if (!school) fail_('請輸入學校名稱。');
  if (!emailOk_(email)) fail_('請輸入你要用來登入的 Google 帳號（Gmail）。');
  S.saveApp({ id: 'A' + Date.now().toString(36).toUpperCase() + rnd_(1296).toString(36).toUpperCase(), name: name, school: school, email: email, note: note, status: 'wait', createdAt: S.today(), teacherId: '' });
  return { ok: true };
};
API.adminApprove = function (S, p) {
  authStaff_(S, p, true);
  var a = S.listApps().filter(function (x) { return x.id === p.id; })[0];
  if (!a || a.status !== 'wait') fail_('這筆申請已經處理過了。');
  var id = S.ekey(a.email);
  if (!S.getTeacher(id)) S.saveTeacher({ id: id, name: a.name, email: String(a.email).toLowerCase(), school: a.school || '', active: true, createdAt: S.today() });
  a.status = 'ok'; a.teacherId = id; S.saveApp(a);
  return { id: id, name: a.name, email: a.email, apps: API.adminApps(S, p).apps };
};
API.adminResetTeacher = function () { fail_('老師用 Google 登入，不需要重設密碼。'); };
API.changePin = function () { fail_('老師用 Google 登入，不需要 PIN。'); };
API.lookup = function () { fail_('請先登入再查詢怪獸。'); };

API.adminDeleteTeacher = function (S, p) {
  authStaff_(S, p, true);
  var t = S.getTeacher(p.id); if (!t) fail_('找不到這位老師。');
  var n = S.listClasses().filter(function (c) { return c.owner === t.id; }).length;
  if (n) fail_('這位老師還有 ' + n + ' 個班級。請先到班級清單把班級轉給別的老師，或改用「停用」。');
  S.delTeacher(t.id);
  return { ok: true };
};

/* 共同導師：p.email + p.on（true 加入、false 移除）。只有主導師或網管可以設定 */
function coKey_(email) { return String(email || '').trim().toLowerCase().replace(/\./g, ','); }
API.classCo = function (S, p) {
  var who = authStaff_(S, p), cls = myClass_(S, who, p.code);
  if (p.email != null) {
    if (who.role !== 'admin' && String(cls.owner || '') !== who.id) fail_('只有主導師（建立班級的老師）或網管可以設定共同導師。');
    var em = String(p.email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) fail_('請輸入老師的 Gmail，例如 teacher@gmail.com。');
    var key = coKey_(em);
    if (key === String(cls.owner || '')) fail_('這位是主導師，不需要再加入。');
    if (p.on !== false && (cls._co || []).length >= 5) fail_('一個班級最多 5 位共同導師。');
    S.setCo(cls.code, key, p.on !== false);
    cls = getClass_(S, cls.code);
  }
  var names = {}; S.listTeachers().forEach(function (t) { names[t.id] = t.name; });
  return { code: cls.code, owner: cls.owner || '', ownerName: names[cls.owner] || '', mine: who.role === 'admin' || String(cls.owner || '') === who.id,
    co: (cls._co || []).map(function (k) { return { key: k, email: k.replace(/,/g, '.'), name: names[k] || '' }; }) };
};
API.deleteClass = function (S, p) {
  var who = authStaff_(S, p), cls = myClass_(S, who, p.code);
  if (who.role !== 'admin' && String(cls.owner || '') !== who.id) fail_('只有建立這個班級的導師（或網管）可以刪除班級。');
  S.delClass(cls.code);
  return { classes: classesFor_(S, who) };
};


/* ============================================================
 *  理化獸對戰聯盟：一班一座小島，各班互相挑戰，打下盟主班 5 隻防守獸就換旗
 *  聯盟資料放在 Firebase 的 league/（見 window.fbLeague），這裡只處理學生自己的紀錄與經驗
 * ============================================================ */
function lgLeft_(S, st) { var g = ext_(st).lg; return g && g.d === S.today() ? Math.max(0, LEAGUE.PER_DAY - (Number(g.n) || 0)) : LEAGUE.PER_DAY; }
/* 防守隊：系統自動挑全班等級最高的 5 隻理化獸（同級比經驗，再比座號），記下主人的座號與姓名和服裝加成 */
function lgDef_(S, code, cls) {
  var list = S.listStudents(code), gm = cls && gearOn_(cls) ? gearMap_(S, list) : {}, all = [];
  list.forEach(function (st) { monsOf_(st).forEach(function (m) { if (m.hatched) all.push({ st: st, m: m }); }); });
  all.sort(function (a, b) { return b.m.level - a.m.level || b.m.xp - a.m.xp || (Number(b.st.totalXp) || 0) - (Number(a.st.totalXp) || 0) || a.st.seat - b.st.seat; });
  var seen = {}; all = all.filter(function (x) { if (seen[x.st.seat]) return false; seen[x.st.seat] = 1; return true; });   /* 每位學生最多 1 隻（最強的那隻） */
  return all.slice(0, LEAGUE.DEF).map(function (x) {
    var stg = stageOf(x.m.level), g = gm[x.st.key || (x.st.code + '-' + x.st.seat)], o = { el: x.m.element, stage: stg, mon: ELEMENTS[x.m.element].stages[stg - 1], lv: x.m.level, seat: x.st.seat, nm: String(x.st.name || '').slice(0, 12) };
    if (g) { o.g = g.sum; o.gs = gearTxt_(g); }
    return o;
  });
}
API.leagueDef = function (S, p) {
  var a = authStudent_(S, p);
  return { code: a.cls.code, def: lgDef_(S, a.cls.code, a.cls), n: S.listStudents(a.cls.code).length, left: lgLeft_(S, a.st) };
};
API.leagueTDef = function (S, p) {
  var cls = myClass_(S, authStaff_(S, p), p.code);
  return { code: cls.code, def: lgDef_(S, cls.code, cls), n: S.listStudents(cls.code).length };
};
/* 出戰：p.foes = 對方還沒被我們班擊倒、也沒人在挑戰的防守獸（最多 3 隻，slot＝防守位置）。雙方都用真實等級，服裝加成有算 */
API.leagueStart = function (S, p) {
  var a = authStudent_(S, p), st = a.st, x = ext_(st);
  var mine = teamOf_(st);
  if (!mine.length) fail_('你的蛋還沒孵化，先完成每日訓練讓它孵出來吧！');
  if (p.open === false) fail_('現在不是聯盟開放時間。');
  if (String(p.target || '') === String(a.cls.code)) fail_('不能挑戰自己的班級。');
  var cleanG = function (g) { var o = {}, n = 0; if (g && typeof g === 'object') Object.keys(g).forEach(function (k) { var v = Number(g[k]); if (n < 60 && /^[A-Za-z_]{1,24}$/.test(k) && isFinite(v)) { o[k] = Math.max(-100, Math.min(100, v)); n++; } }); return n ? o : null; };
  var foes = (Array.isArray(p.foes) ? p.foes : []).slice(0, LEAGUE.FOES).map(function (f) {
    var el = ELEMENTS[f.el] ? f.el : 'fire', lv = Math.max(1, Math.min(99, Math.round(Number(f.lv)) || 1)), stg = stageOf(lv), slot = Number(f.slot), u = { mi: slot, seat: Math.max(0, Math.min(99, Number(f.seat) || 0)), sname: String(f.nm || '').slice(0, 12), el: el, lv: lv, stage: stg, mon: ELEMENTS[el].stages[stg - 1] };
    var g = gearOn_(a.cls) ? cleanG(f.g) : null; if (g) { u.g = g; u.gs = String(f.gs || '').slice(0, 60); }
    return u;
  }).filter(function (f) { return f.mi >= 0 && f.mi < LEAGUE.DEF; });
  if (!foes.length) fail_('這座島的防守隊都被打下了。');
  if (gearOn_(a.cls)) { var gm = gearMap_(S, [st]), gA = gm[st.key || (st.code + '-' + st.seat)]; if (gA) mine.forEach(function (u) { u.g = gA.sum; u.gs = gearTxt_(gA); }); }
  var q = p.q || {};
  var cfg = { mode: 'student', teamA: mine.map(function (u) { u.seat = 0; return u; }), teamB: foes, cpuAns: 0.62, cpuK: 0.25,
    foeName: String(p.foeName || '防守隊').slice(0, 20), title: '理化獸對戰聯盟',
    note: '聯盟戰用你自己的理化獸（等級不變、服裝加成有算），對手是對方班上等級最高的防守獸，比的是答題。擊倒的防守獸會記在班上，打下盟主班全部 ' + LEAGUE.DEF + ' 隻就換旗。勝利每隻出戰的理化獸 +' + GAME.XP_WIN + ' XP，輸了 +' + GAME.XP_LOSE + ' XP。開始戰鬥就算一場。' };
  x.lpend = { tok: 'L' + Date.now() + rnd_(1000), target: String(p.target || ''), slots: foes.map(function (f) { return f.mi; }), mi: mine.map(function (u) { return u.mi; }) };
  S.saveStudent(st);
  cfg.tok = x.lpend.tok;
  cfg.qsubj = Array.isArray(q.qsubj) ? q.qsubj.filter(function (k) { return SUBJ_KEYS.indexOf(k) >= 0; }) : [];
  cfg.noNatural = q.qnat === false && cfg.qsubj.length > 0;
  return { cfg: cfg, left: lgLeft_(S, st) };
};
API.leagueGo = function (S, p) {
  var a = authStudent_(S, p), st = a.st, x = ext_(st), pd = x.lpend;
  if (!pd || String(p.tok) !== String(pd.tok) || pd.go) return { left: lgLeft_(S, st) };
  var today = S.today(), g = x.lg && x.lg.d === today ? x.lg : { d: today, n: 0 };
  g.n = (Number(g.n) || 0) + 1; x.lg = g; pd.go = 1; pd.xp = g.n <= LEAGUE.PER_DAY ? 1 : 0; S.saveStudent(st);
  return { left: lgLeft_(S, st), xpOk: !!pd.xp };
};
API.leagueEnd = function (S, p) {
  var a = authStudent_(S, p), st = a.st, x = ext_(st), pd = x.lpend;
  if (!pd || String(p.tok) !== String(pd.tok)) fail_('這場聯盟戰已經結算過了。');
  delete x.lpend;
  var ms = monsOf_(st), win = p.result === 'A', quit = p.result === 'quit' && !pd.go;
  /* 沒按「開始戰鬥」就送出結果：結算時補算一場（和 leagueGo 一樣，每天前 LEAGUE.PER_DAY 場才有經驗） */
  if (!pd.go && !quit) { var td = S.today(), g0 = x.lg && x.lg.d === td ? x.lg : { d: td, n: 0 }; g0.n = (Number(g0.n) || 0) + 1; x.lg = g0; pd.go = 1; pd.xp = g0.n <= LEAGUE.PER_DAY ? 1 : 0; }
  var used = usedOk_(st, ms, p.used, pd.mi, 6);
  var ko = quit ? [] : (p.ko || []).map(Number).filter(function (i, k, arr) { return pd.slots.indexOf(i) >= 0 && arr.indexOf(i) === k; });
  var left = quit || p.result === 'quit' || p.retreat === true;   /* 中途離開／撤退沒有經驗 */
  var gain = quit || left || (pd.go && !pd.xp) ? 0 : win ? GAME.XP_WIN : GAME.XP_LOSE;   /* 聯盟戰場數不限；每天前 LEAGUE.PER_DAY 場有經驗，之後照打照計分但沒有經驗 */
  if (!quit) { if (win && !left) st.wins++; else st.losses++; }
  var ev = used.map(function (i) { var pre = stageOf(ms[i].level), ups = applyXp_(ms[i], gain); return { i: i, levelUps: ups, evolved: stageOf(ms[i].level) > pre }; });
  st.totalXp = (Number(st.totalXp) || 0) + gain * used.length;
  var newEgg = grantEgg_(st, ms);
  setMons_(st, ms); S.saveStudent(st);
  var asked = Math.max(0, Math.min(200, Number(p.asked) || 0)), right = Math.max(0, Math.min(asked, Number(p.right) || 0));
  return { win: win, quit: quit, counted: !!pd.go, xpGain: gain, events: ev, newEgg: newEgg, ko: ko, target: pd.target, asked: quit ? 0 : asked, right: quit ? 0 : right, me: pub_(st, a.cls), left: lgLeft_(S, st) };
};
/* 盟主班福利（依任期計算，不設上限）：
 *   每段任期每位學生每小時 +5 經驗（按時間累積，沒開 App 的時段下次開啟時補算，不會少）；
 *   打下旗子（capture / week）的班，每位學生在任期開始時一次 +10 經驗。
 *   p.reigns = 本班的任期 [{ start, end（null＝還在任）, win }]；每位學生的進度存在 ext.lgr，同一段時間不會重複領。 */
API.leagueBonus = function (S, p) {
  var a = authStudent_(S, p), st = a.st, x = ext_(st), t = now_(), HOUR = 3600000;
  var ms = monsOf_(st), li = leadOf_(st, ms), L = ms[li];
  var lg = x.lgr || {}, gain = 0, list = Array.isArray(p.reigns) ? p.reigns.slice(0, 60) : [];
  var fresh = JSON.parse(JSON.stringify(lg));
  list.forEach(function (r) {
    if (!r || String(r.code) !== String(a.cls.code)) return;
    var start = Number(r.start), end = r.end == null ? t : Math.min(Number(r.end), t);
    if (!(start > 0) || start > t || !(end >= start)) return;
    var key = String(Math.round(start)), e = fresh[key] || { x: 0, b: 0 };
    var total = Math.floor((end - start) * 5 / HOUR), owed = total - (e.x || 0);
    if (owed > 0) { gain += owed; e.x = total; }
    if (r.win && !e.b) { e.b = 1; gain += 10; }
    fresh[key] = e;
  });
  if (!gain) return { gain: 0, events: [], me: pub_(st, a.cls) };
  if (!L.hatched) return { gain: 0, events: [], me: pub_(st, a.cls), egg: true };
  var pre = stageOf(L.level), ups = applyXp_(L, gain), ev = [{ i: li, levelUps: ups, evolved: stageOf(L.level) > pre }];
  st.totalXp = (Number(st.totalXp) || 0) + gain; x.lgr = fresh;
  var newEgg = grantEgg_(st, ms); setMons_(st, ms); S.saveStudent(st);
  return { gain: gain, events: ev, newEgg: newEgg, me: pub_(st, a.cls) };
};
})();
