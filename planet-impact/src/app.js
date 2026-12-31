/* 星球撞擊實驗室：介面與流程 */
{
const $ = i => document.getElementById(i), store = { get(k, d) { try { return JSON.parse(localStorage.getItem('impact.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('impact.' + k, JSON.stringify(v)); } catch { } } };
const ORB = { moon: '#cfccc4,#6d6b68', mars: '#d9774a,#5c2310', earth: '#7db4e6,#0d2f63', jupiter: '#e6c79d,#7d4a2c', sun: '#fff0b8,#ff7a1c', ns: '#ffffff,#7fb2ff', bh10: '#000 62%,#ffb27a 66%,#141316 80%', sgra: '#000 68%,#ff8a4a 72%,#141316 86%' };
Object.assign(ORB, { europa: '#e9dcc6,#8a5f42', titan: '#e8b35c,#7a4a14', proxb: '#7fa7a4,#3b2a1c', t1e: '#8fb3bd,#2c3a3a', lhs: '#e4eef4,#4d7488', k218: '#a9d2d6,#2c5a68', proxima: '#ffb07a,#a32c08', sirius: '#ffffff,#7fb0ff', vega: '#ffffff,#93b8f5', polaris: '#fff6da,#e8b45a', rigel: '#f2f7ff,#4f86ff', r136: '#e6eeff,#3f62ff', antares: '#ffb489,#b02a06', betel: '#ffbb8c,#bb3508', woh: '#ff9f70,#8f1d02', st218: '#ff9463,#7c1500', theia: '#c2a48c,#4a3328', mercury: '#b9a997,#4e453d', venus: '#f6e6bd,#a87b3c', saturn: '#f0dcae,#8a6a3c', uranus: '#c9eff0,#4d8d96', neptune: '#8fc3ea,#1f4f8c' });
const GROUPS = [['太陽系', ['mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'theia']], ['可能適合生命的星球', ['europa', 'titan', 'proxb', 't1e', 'lhs', 'k218'], '條件可能適合，但目前還沒有在地球以外確認有生命。系外行星的外觀是想像的。'], ['知名的恆星', ['sun', 'proxima', 'sirius', 'vega', 'polaris', 'rigel', 'antares', 'betel']], ['最大、最重的恆星', ['st218', 'woh', 'r136'], '最大的恆星還有爭議，大小誤差可能達兩成。'], ['緻密天體', ['ns', 'bh10', 'sgra']]];
const DESC = { europa: '歐羅巴，冰層下可能有海洋', titan: '泰坦，有甲烷湖和濃厚大氣', proxb: '最近的系外行星，4.2 光年', t1e: '大小像地球，41 光年', lhs: '可能是冰與海洋的世界', k218: '生命跡象仍有爭議', proxima: '離太陽最近的恆星', sirius: '夜空最亮的恆星', vega: '七夕的織女', polaris: '太陽的 46 倍大', rigel: '獵戶座的藍超巨星', antares: '天蠍座的心臟，太陽的 680 倍大', betel: '獵戶座，太陽的 764 倍大', st218: '約太陽的 1840 倍大，可能是最大', woh: '約太陽的 1540 倍大', r136: '最重之一，約 200 個太陽質量', theia: '和火星差不多大，已經不存在', mercury: '直徑 4,879 公里', venus: '直徑 12,104 公里', saturn: '地球質量的 95 倍，有行星環', uranus: '地球質量的 14.5 倍', neptune: '地球質量的 17 倍', moon: '直徑 3,475 公里', mars: '直徑 6,779 公里', earth: '直徑 12,742 公里', jupiter: '地球質量的 318 倍', sun: '直徑 139 萬公里', ns: '1.4 個太陽，直徑 24 公里', bh10: '10 個太陽質量，半徑 30 公里', sgra: '銀河系中心的黑洞，430 萬個太陽' };
const PRE = [['月球撞地球', 'moon', 'earth', 1, 0], ['地球撞太陽', 'earth', 'sun', 1, 0], ['太陽掠過黑洞', 'sun', 'sgra', 1, 40], ['月球誕生', 'theia', 'earth', 1, 45], ['雙黑洞合併', 'bh10', 'bh10', 1, 85], ['中子星對撞', 'ns', 'ns', 1, 30], ['地球遇上黑洞', 'earth', 'bh10', 1, 40], ['太陽撞太陽', 'sun', 'sun', 1, 20], ['地球撞木星', 'earth', 'jupiter', 1, 0], ['地球掉進參宿四', 'earth', 'betel', 1, 40], ['太陽撞天狼星', 'sun', 'sirius', 1, 20], ['兩顆超巨星相撞', 'betel', 'woh', 1, 30], ['比鄰星 b 撞地球', 'proxb', 'earth', 1, 45]];
// 核彈實驗：威力都是公開的歷史數字，1 噸黃色炸藥＝4.184×10⁹ 焦耳
const BOMB = { fat: ['原子彈', '約 1.5 萬噸，和廣島那顆差不多', 1.5e4 * 4.184e9, '#ffe2a8,#8a4a12'], b83: ['現代氫彈', '約 120 萬噸，現代的大型氫彈', 1.2e6 * 4.184e9, '#ffd0a0,#a33510'], bravo: ['城堡喝采', '1500 萬噸，1954 年氫彈試爆', 1.5e7 * 4.184e9, '#ffc48a,#b02a06'], tsar: ['沙皇炸彈', '5000 萬噸，史上最大的氫彈', 5e7 * 4.184e9, '#fff0c8,#ff4a12'], sci: ['行星破壞彈', '虛構的，現實中不存在', 1e31, '#d8c8ff,#4a1fd0'] };
const AIR = { earth: 1, venus: 1, titan: 1, mars: .4, jupiter: .7, saturn: .7, uranus: .7, neptune: .7, k218: .7, t1e: .5, proxb: .5, lhs: .5 }, STOCK = 12187, bN = { rock: 26, 1: 14, 1.5: 10, 3: 40 }; let K = { on: false, t: 'earth', w: 'tsar', n: 1, one: false }; K = { ...K, ...store.get('nuke', {}) }; if (!BODIES[K.t] || BODIES[K.t].kind === 'bh' || !BOMB[K.w]) K = { on: false, t: 'earth', w: 'tsar', n: 1, one: false };
const ke = n => { const q = cnt(n); return q + (/[\d]$/.test(q) ? ' 顆' : '顆'); }, need = () => Math.ceil(blast(K.t, 1, 1).bind * (BODIES[K.t].kind === 'rock' ? bN.rock : bN[BODIES[K.t].n] || 20) / BOMB[K.w][2]);
const cnt = n => { const u = [[1e24, '秭'], [1e20, '垓'], [1e16, '京'], [1e12, '兆'], [1e8, '億'], [1e4, '萬']].find(q => n >= q[0]); if (!u) return Math.round(n).toLocaleString(); const v = n / u[0]; return (v < 10 ? +v.toFixed(1) : v < 1e4 ? Math.round(v).toLocaleString() : sci(v)) + ' ' + u[1]; };
const EIGHT = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']; let eight = false, hits = {};
const MIS = [
  ['eight', '撞遍八大行星', '用地球把八大行星（包含另一個地球）都撞過一次', () => EIGHT.every(k => hits[k])],
  ['moon', '造一顆月球', '撞地球，讓至少一個月球質量的碎屑留在軌道上', (r, S) => r.mode === 'SS' && [S.a, S.b].includes('earth') && r.disk >= 7.3e22],
  ['run', '擦身而過', '讓兩顆岩石行星碰到，但小的那顆保住一半以上並飛走', (r, S) => r.mode === 'SS' && r.hit && BODIES[S.a].kind === 'rock' && BODIES[S.b].kind === 'rock' && !r.secBound && r.second2 * r.bigU >= .5 * r.smallM],
  ['dust', '粉身碎骨', '撞碎地球，最大的殘骸不到全部質量的一半', (r, S) => r.mode === 'SS' && [S.a, S.b].includes('earth') && r.big < .5],
  ['noodle', '太陽變麵條', '用黑洞拉碎太陽，並讓三成以上物質逃走', (r, S) => r.mode === 'SP' && [S.a, S.b].includes('sun') && r.unbound >= .3],
  ['gulp', '一口吞下', '讓黑洞吞掉整顆太陽的 95% 以上', (r, S) => r.mode === 'SP' && [S.a, S.b].includes('sun') && S.bh && r.eaten >= .95],
  ['wave', '時空漣漪', '讓兩個黑洞繞圈合併，放出重力波', (r, S) => r.mode === 'PP' && r.merged && S.th >= 60 && r.lost > 1e30]];
let S = store.get('set', null) || { a: 'moon', b: 'earth', f: 1, th: 0 }; if (!BODIES[S.a] || !BODIES[S.b]) S = { a: 'moon', b: 'earth', f: 1, th: 0 };
let N = store.get('N', 0), won = store.get('won', {}), snd = store.get('snd', true), state = 'setup', O, view, fr = null, run = 0, pend = false, paused = false, spd = 1, wide = false, seen = false, reported = false, worker, wfail = '';
const cam = { yaw: .9, pitch: .42, dist: 9, target: [0, 0, 0], oy: .3, uy: 0, up: 0, uz: 1, by: null };

// ---------- 格式 ----------
const sup = n => String(n).replace(/./g, c => ({ '-': '⁻' })[c] || '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const sci = (v, d = 1) => { if (!v) return '0'; const e = Math.floor(Math.log10(v)); let m = v / 10 ** e; if (+m.toFixed(d) >= 10) return `1×10${sup(e + 1)}`; return `${m.toFixed(d)}×10${sup(e)}`; };
const big = v => v >= 1e12 ? sci(v) : v >= 1e8 ? (v / 1e8).toFixed(v < 1e10 ? 1 : 0) + ' 億' : v >= 1e4 ? (v / 1e4).toFixed(v < 1e6 ? 1 : 0) + ' 萬' : Math.round(v).toLocaleString();
const tim = s => s < 1e-3 ? (s * 1e6).toFixed(0) + ' 微秒' : s < 1 ? (s * 1e3).toFixed(s < .1 ? 1 : 0) + ' 毫秒' : s < 60 ? s.toFixed(1) + ' 秒' : s < 3600 ? (s / 60).toFixed(1) + ' 分鐘' : s < 86400 * 2 ? (s / 3600).toFixed(1) + ' 小時' : s < 3.15e7 ? (s / 86400).toFixed(1) + ' 天' : big(s / 3.156e7) + ' 年';
const kms = v => { const k = v / 1000; return k > 1e4 ? big(k) + ' 公里／秒' : k.toFixed(k < 100 ? 1 : 0) + ' 公里／秒'; };
const pct = v => v > 0 && v < .01 ? '不到 1%' : Math.round(v * 100) + '%';

// ---------- 設定 ----------
const orb = k => `<span class="orb" style="background:${/%/.test(ORB[k]) ? `radial-gradient(circle,${ORB[k]})` : `radial-gradient(circle at 34% 30%,${ORB[k]})`}"></span>`;
function refresh(save = true) {
  $('setup').classList.toggle('nk', K.on); $('go').textContent = K.on ? '發射' : '開始撞擊'; $('pal').hidden = !K.on; $('lf').hidden = K.on; $('nf').hidden = !K.on; $('lth').hidden = K.on; $('nw').hidden = !K.on; $('gT').hidden = K.on;
  if (K.on) {
    O = blast(K.t, BOMB[K.w][2] * K.n, K.n, K.one); S.bh = false; const b = BOMB[K.w];
    $('pa').innerHTML = `<span class="orb" style="background:radial-gradient(circle at 34% 30%,${b[3]})"></span><span><small>炸彈</small>${b[0]}</span>`; $('pb').innerHTML = `${orb(K.t)}<span><small>目標</small>${BODIES[K.t].name}</span>`;
    $('nn').value = Math.log10(K.n) * 10; $('nof').textContent = ke(K.n); for (const q of $('nw').children) q.setAttribute('aria-pressed', !!+q.dataset.o === K.one);
    const nd = need(), Q = [[1, '1 顆'], [100, '100 顆'], [STOCK, '全世界的核彈數量'], [1e8, '1 億顆'], [nd, `炸碎${BODIES[K.t].name}`]]; $('pre').innerHTML = '<button data-nx="1">返回撞擊</button>' + Q.map(q => `<button data-n="${q[0]}" aria-pressed="${q[0] === K.n}">${q[1]}</button>`).join('');
    if (save) store.set('nuke', K); preview(); return;
  }
  O = orbit(S.a, S.b, S.f, S.th); S.bh = [S.a, S.b].some(k => BODIES[k].kind === 'bh'); const pp = O.mode === 'PP';
  for (const [i, k, t] of [['pa', S.a, '撞擊者'], ['pb', S.b, '目標']]) $(i).innerHTML = `${orb(k)}<span><small>${t}</small>${BODIES[k].name}</span>`;
  $('f').value = S.f; $('th').value = S.th; $('lf').hidden = pp; $('of').textContent = `${kms(O.vc * O.U.v)}（${(O.vc / O.vesc).toFixed(1)} 倍逃逸速度）`; $('tht').textContent = pp ? '靠近方式' : '撞擊角度';
  $('oth').textContent = pp ? `${S.th}° ${S.th < 25 ? '直接對撞' : S.th < 60 ? '斜斜切入' : '繞圈旋近'}` : `${S.th}° ${O.mode === 'SP' ? (S.th < 25 ? '直直落下' : S.th < 60 ? '近距離掠過' : '遠遠掠過') : S.th < 15 ? '正面' : S.th < 60 ? '斜撞' : '擦邊'}`;
  $('pre').innerHTML = eight ? `<button data-e="">返回</button>` + EIGHT.map(k => `<button data-k="${k}" aria-pressed="${S.a === 'earth' && S.b === k}">${BODIES[k].name}${hits[k] ? ' ✓' : ''}</button>`).join('') : `<button data-h="1">歷史事件</button><button data-nu="1">核彈實驗</button><button data-e="1">地球撞八大行星</button>` + PRE.map((p, i) => `<button data-i="${i}" aria-pressed="${p[1] === S.a && p[2] === S.b && p[3] === S.f && p[4] === S.th}">${p[0]}</button>`).join(''); if (save) store.set('set', S); if (state === 'setup') preview();
}
function preview() { // 還沒開始時：用真實大小和位置擺出兩個天體
  const o = O, b = BODIES, mk = (B, c) => ({ key: B.key, tex: B.tex, kind: B.kind, R: B.R / o.U.R, Re: B.R / o.U.R, intact: 1, c }), f = { t: 0, sep: Math.hypot(...o.x), vrel: Math.hypot(...o.v), contact: null, pre: true };
  if (o.mode === 'NB') { f.F = [0, 0, 0]; f.sep = 1; f.bodies = [mk(o.s, [0, 0, 0])]; }
  else if (o.mode === 'PP') f.pp = { r: o.x, merged: null, wave: [] };
  else if (o.mode === 'SS') { f.F = [0, 0, 0]; f.bodies = [mk(o.s, o.x.map(q => q * -o.mo / o.Mt)), mk(o.o, o.x.map(q => q * o.ms / o.Mt))]; }
  else { f.F = o.x; f.bodies = [mk(o.s, [0, 0, 0])]; const c = o.x.map(q => -q); if (o.mode === 'SA') f.big = { x: c, R: o.Ro, tex: o.o.tex }; else f.pt = { x: c, rs: o.rs, R: o.Ro, M: o.mo, eaten: 0 }; }
  f.ext = 1; fr = f; cam.snap = true;
}
$('pre').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.h) return openHistory(); if (b.dataset.nu || b.dataset.nx) { K.on = !!b.dataset.nu; store.set('nuke', K); refresh(); $('pre').scrollLeft = 0; return; } if (b.dataset.n) { K.n = +b.dataset.n; if (K.n === need()) K.one = false; const x = $('pre').scrollLeft; refresh(); $('pre').scrollLeft = x; return; } if (b.dataset.e !== undefined) { eight = !!b.dataset.e; if (eight) S = { a: 'earth', b: EIGHT.find(k => !hits[k]) || 'mercury', f: 1, th: 0 }; refresh(); $('pre').scrollLeft = 0; return; } if (b.dataset.k) S = { a: 'earth', b: b.dataset.k, f: S.f, th: S.th }; else { const p = PRE[b.dataset.i]; S = { a: p[1], b: p[2], f: p[3], th: p[4] }; } const x = $('pre').scrollLeft; refresh(); $('pre').scrollLeft = x; };
$('f').oninput = () => { S.f = +$('f').value; refresh(); }; $('th').oninput = () => { S.th = +$('th').value; refresh(); };
$('nn').oninput = () => { const e = +$('nn').value / 10, n = 10 ** e; K.n = n < 1e4 ? Math.max(1, Math.round(n)) : +n.toPrecision(2); refresh(); }; $('nw').onclick = e => { const b = e.target.closest('button'); if (b) { K.one = !!+b.dataset.o; refresh(); } };
let side = 'a'; for (const s of ['a', 'b']) $('p' + s).onclick = () => { side = s; const w = K.on && s === 'a'; $('pickT').textContent = w ? '選擇炸彈' : K.on ? '炸哪一顆' : s === 'a' ? '選擇撞擊者' : '選擇目標'; $('grid').hidden = w; $('bgrid').hidden = !w; for (const q of ['bh10', 'sgra']) $('grid').querySelector(`[data-k=${q}]`).hidden = K.on; $('pick').hidden = false; };
$('bgrid').innerHTML = Object.keys(BOMB).map(k => `<button data-k="${k}"><span class="orb" style="background:radial-gradient(circle at 34% 30%,${BOMB[k][3]})"></span><span>${BOMB[k][0]}<small>${BOMB[k][1]}</small></span></button>`).join(''); $('bgrid').onclick = e => { const b = e.target.closest('button'); if (!b) return; K.w = b.dataset.k; $('pick').hidden = true; refresh(); };
$('grid').innerHTML = GROUPS.map(g => `<h3>${g[0]}</h3>${g[2] ? `<p>${g[2]}</p>` : ''}` + g[1].map(k => `<button data-k="${k}">${orb(k)}<span>${BODIES[k].name}<small>${DESC[k]}</small></span></button>`).join('')).join('');
$('grid').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (K.on) K.t = b.dataset.k; else S[side] = b.dataset.k; $('pick').hidden = true; refresh(); };
for (const o of document.querySelectorAll('.over')) o.onclick = e => { if ((e.target === o && o.id !== 'rep') || e.target.closest('[data-x]')) o.hidden = true; };
addEventListener('keydown', e => { if (e.key === 'Escape') for (const o of document.querySelectorAll('.over')) if (o.id !== 'rep') o.hidden = true; });
hits = store.get('hits', {});
const mus = $('mus'), play = () => { mus.volume = .55; snd && !document.hidden && $('cover').hidden ? mus.play().catch(() => { }) : mus.pause(); }, icon = () => { $('bSnd').setAttribute('aria-pressed', snd); $('bSnd').setAttribute('aria-label', snd ? '關閉配樂' : '開啟配樂'); $('wav').style.display = snd ? '' : 'none'; $('mute').style.display = snd ? 'none' : ''; };
icon(); Sfx.on = snd; document.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('#go')) Sfx.tap(); }); $('bSnd').onclick = () => { snd = !snd; Sfx.start(); Sfx.on = snd; store.set('snd', snd); icon(); play(); }; document.addEventListener('visibilitychange', play);
$('enter').onclick = () => { $('cover').hidden = true; Sfx.start(); play(); }; $('enterH').onclick = () => { $('cover').hidden = true; Sfx.start(); play(); openHistory(); }; $('bInfo').onclick = () => $('info').hidden = false; $('qN').value = [0, 1200, 2000, 3500, 6000, 10000].includes(N) ? N : 0; $('qN').onchange = () => { N = +$('qN').value; store.set('N', N); };
// 結局圖鑑：同一類結果只算一次
const ENDS = [['擦身而過', '角度夠偏就不會碰到', /沒有碰到|擦身而過/], ['合併成一顆', '兩顆天體慢慢撞在一起', /^合併成一顆/], ['留下碎屑盤', '斜斜地撞地球', /碎屑盤/], ['擦撞後飛離', '速度快、角度偏', /擦撞後飛離/], ['還會再撞', '彈開了，但飛不遠', /再撞/], ['徹底粉碎', '正面，而且非常快', /粉碎/], ['拆散巨星', '讓參宿七闖進參宿四', /拆散|繞在一起/], ['被大天體吞沒', '岩石行星撞冰巨行星', /吞沒/], ['在內部解體', '小星球鑽進巨大氣體天體', /內部解體|穿行/], ['擦過大氣飛出', '從太陽或木星邊緣掠過', /擦過大氣/], ['穿過巨星', '讓行星掉進參宿四', /穿過巨星/], ['核彈無效', '用少少的核彈炸星球', /幾乎沒事|毫無感覺/], ['核彈浩劫', '讓地球生物大滅絕', /大滅絕|滿目瘡痍/], ['岩漿地獄', '用核彈熔掉整個地表', /岩漿|削掉一層/], ['炸碎星球', '需要的數量超乎想像', /炸碎/], ['整顆被吞下', '直直衝向黑洞', /整顆被吞下/], ['被拉成麵條', '靠近黑洞，但不要掉進去', /麵條/], ['部分被撕開', '離黑洞遠一點', /部分被撕開/], ['保持完整', '離黑洞更遠，速度更快', /保持完整/], ['超高密度物質', '兩顆中子星', /超高密度/], ['合併成黑洞', '兩個黑洞', /一個黑洞/]]; let ends = store.get('ends', {});
const drawMis = () => $('mL').innerHTML = MIS.map(m => `<div class="mis"><b>${m[1]}</b><em>${won[m[0]] ? '完成' : ''}</em><span>${m[2]}</span></div>`).join('') + `<h3>結局圖鑑　${ENDS.filter(e => ends[e[0]]).length}／${ENDS.length}</h3><div id="ends">${ENDS.map(e => `<span class="${ends[e[0]] ? 'got' : ''}"><b>${ends[e[0]] ? e[0] : '？？？'}</b>${e[1]}</span>`).join('')}</div>`; $('bMis').onclick = () => { drawMis(); $('mis').hidden = false; };

// ---------- 執行 ----------
let coreP, coreR, core = null; const small = matchMedia('(pointer:coarse)').matches, count = () => { const c = core || { core: false, ms: 20 }; if (!c.core) return Math.min(N || 1200, 1200); return N || Math.round(Math.max(1500, Math.min(small ? 4500 : 7000, 2000 * 6.5 / c.ms)) / 250) * 250; };
async function boot() { try { const t = await (await fetch('sim.js')).text(); worker = new Worker(URL.createObjectURL(new Blob([t], { type: 'text/javascript' }))); } catch { worker = new Worker('sim.js'); } worker.onmessage = onmsg; let b = null; try { b = await (await fetch('core.wasm')).arrayBuffer(); } catch { } coreP = new Promise(r => coreR = r); if (b) worker.postMessage({ cmd: 'core', b }); else coreR({ core: false, ms: 99 }); worker.onerror = () => { if (state === 'setup') return fail('模擬程式無法啟動，請重新整理頁面。'); back(); fail('這次模擬中斷了，再按一次「開始撞擊」就可以。'); setTimeout(() => { $('msg').hidden = true; }, 3500); worker.terminate(); boot(); }; }
const fail = t => { $('msg').hidden = false; $('msgT').textContent = t; $('msgP').hidden = true; };
const ready = boot();
// 先猜再撞
const GUESS = m => O.soft ? [['掉進去，被巨星吞沒', /吞沒|繞在一起/], ['穿過去後飛走', /擦過大氣|穿過巨星/], ['把巨星拆散', /拆散/]] : m === 'SA' ? [['在裡面解體', /解體|穿行/], ['擦過大氣後飛出', /擦過大氣|沒有碰到/], ['把大的那顆撞碎', /$^/]] : m === 'SP' ? [['被拉成麵條', /麵條/], ['只有外層被扯掉', /部分被撕開/], ['整顆被吞下', /整顆被吞下/], ['沒事，繼續飛', /保持完整/]] : m === 'PP' ? [['合併成一個更大的黑洞', /合併成一個/], ['互相繞過去，沒有合併', /擦身而過/], ['兩個都爆炸', /$^/]] : [['合併在一起', /^合併成|吞沒/], ['合併，還留下一圈碎屑', /碎屑盤/], ['撞開，沒有合併', /飛離|再撞|沒有碰到/], ['徹底粉碎', /粉碎/]];
let guess = null, gOn = store.get('gOn', false), streak = store.get('streak', 0), bestS = store.get('best', 0); const gBtn = () => { $('gT').setAttribute('aria-pressed', gOn); $('gT').textContent = gOn ? `先猜再撞：開${streak ? `　連對 ${streak} 次` : ''}` : '先猜再撞：關'; }; gBtn();
$('gT').onclick = () => { gOn = !gOn; store.set('gOn', gOn); gBtn(); };
$('go').onclick = () => { if (!gOn || fromH || K.on) { guess = null; return launch(); } const g = GUESS(O.mode); $('gQ').textContent = `${BODIES[S.a].name}撞${S.a === S.b ? '另一顆' : ''}${BODIES[S.b].name}，會怎麼樣？`; $('gL').innerHTML = g.map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join(''); $('gu').hidden = false; };
$('gL').onclick = e => { const b = e.target.closest('button'); if (!b) return; guess = GUESS(O.mode)[b.dataset.i]; $('gu').hidden = true; launch(); };
const launch = async () => { Sfx.start(); Sfx.go(); $('setup').hidden = true; $('msg').hidden = false; $('msgP').hidden = true; $('msgT').textContent = '準備中'; await ready; await coreP; const n = count(); run++; state = 'build'; seen = reported = false; paused = false; wide = false; pend = true; $('setup').hidden = true; $('msg').hidden = false; $('msgP').hidden = false; $('msgT').textContent = O.mode === 'PP' || (K.on && !O.live) ? '準備中' : `正在用 ${n.toLocaleString()} 顆粒子堆出星球`; $('msgP').firstElementChild.style.width = 0; $('cP').textContent = '暫停'; $('cV').textContent = '看全景'; worker.postMessage({ cmd: 'init', run, a: S.a, b: S.b, f: S.f, th: S.th, N: n, nuke: K.on ? { nuke: K.t, E: O.E, count: K.n, one: K.one } : null }); $('hVt').textContent = K.on ? '已引爆' : '相對速度'; };
function onmsg({ data: d }) {
  if (d.core !== undefined) { core = d; coreR(d); $('coreT').textContent = d.core ? `加速版（每步約 ${d.ms.toFixed(1)} 毫秒），自動選擇 ${(() => { const k = N; N = 0; const c = count(); N = k; return c.toLocaleString(); })()} 顆` : '相容版：這台裝置不支援加速，最多 1200 顆'; return; }
  if (d.run !== run) return; if (d.prog !== undefined) { $('msgP').firstElementChild.style.width = d.prog * 100 + '%'; return; }
  if (d.report) return showReport(d.report); pend = false; if (d.ready) { state = 'run'; $('msg').hidden = true; if (!store.get('tip', 0)) { store.set('tip', 1); $('tip').hidden = false; setTimeout(() => $('tip').hidden = true, 5000); } $('run').hidden = false; $('hud').hidden = false; cam.uz = 1; } adv(d.f);
}
let hitAt = -1e9, fp = null, arr = 0, gap = .03, lastT = 0, lastW = 0, rate = 0;
function adv(f) { const n = performance.now(); if (fr && !fr.pre && f.t > fr.t && lastW) rate = rate * .9 + .1 * (f.t - fr.t) / Math.max((n - lastW) / 1000, .004); gap = lastW && !fr?.pre ? Math.min(.25, gap * .8 + .2 * (n - lastW) / 1000) : .03; fp = fr && !fr.pre && fr.n === f.n ? fr : null; arr = n; lastW = n; if (f.contact != null && (!fr || fr.contact == null) && !fr?.pre) { hitAt = n; const m = O.mode; if (m === 'PP') { } else if (m === 'NB') Sfx.boom(O.live ? 1 : .55); else if (m === 'SP') { if (O.rt < O.rs) Sfx.swallow(); } else Sfx.boom(m === 'SA' ? .7 : 1); } if (f.pp) { const w = f.pp.wave, k = w.length; if (f.pp.merged !== null) Sfx.chirp(w && k > 2 ? 0 : 0, .22 * Math.exp(-(f.t - f.pp.merged) / 14)); else if (O.nu > .01) Sfx.chirp(1 / (Math.PI * 9.85e-5) * Math.pow(f.sep, -1.5) , .05 + .5 / f.sep); } fr = f; if (f.done && !reported) { reported = true; worker.postMessage({ cmd: 'report', run }); } }
$('cP').onclick = () => { paused = !paused; $('cP').textContent = paused ? '繼續' : '暫停'; };
const SP = [[1, '正常速度'], [3, '快轉'], [.2, '慢動作']]; let si = 0; $('cS').onclick = () => { si = (si + 1) % 3; spd = SP[si][0]; $('cS').textContent = SP[si][1]; $('cS').classList.toggle('on', si > 0); };
$('cV').onclick = () => { wide = !wide; cam.uz = 1; $('cV').textContent = wide ? '跟隨星球' : '看全景'; $('cV').classList.toggle('on', wide); };
let fromH = false; const back = () => { Sfx.chirp(0, 0); fromH = false; $('msg').hidden = true; hitAt = -1e9; run++; state = 'setup'; pend = false; $('run').hidden = $('hud').hidden = $('map').hidden = $('rep').hidden = true; $('setup').hidden = false; $('cV').classList.remove('on'); cam.uy = cam.up = 0; cam.uz = 1; refresh(false); };
window.labStart = (a, b, f, th) => { if (state !== 'setup') back(); fromH = true; K.on = false; S = { a, b, f, th }; eight = false; refresh(); $('go').click(); };
const home = () => { if (state !== 'setup') back(); for (const o of document.querySelectorAll('.over')) o.hidden = true; $('cover').hidden = false; $('mus').pause(); }; $('bHome').onclick = $('hHome').onclick = home;
$('cR').onclick = back; $('rN').onclick = () => { const h = fromH; back(); if (h) openHistory(); }; $('rK').onclick = () => { $('rep').hidden = true; };

// ---------- 報告 ----------
function showReport(r) {
  const o = O, s = BODIES[o.s.key], t = BODIES[o.o.key], D = [], bar = []; let H, P, Q = ''; r.bigU = o.U.M; r.smallM = Math.min(s.M, t.M);
  const en = E => { const y = E / 3.828e26; return E < 4e23 * 1e3 ? `約為恐龍滅絕那次撞擊的 ${big(E / 3e23)} 倍` : `相當於太陽發光 ${tim(y)}的能量`; };
  if (r.mode === 'NB') return nukeReport(r);
  D.push([r.mode === 'PP' ? '最後相對速度' : r.mode === 'SP' ? '掠過時速度' : '撞上時速度', kms(r.vHit)]);
  if (r.mode === 'SS') {
    const rock = s.kind === 'rock' && t.kind === 'rock', mix = s.kind !== t.kind, ice = s.key === 'uranus' || s.key === 'neptune', sm = r.second2 * o.U.M / r.smallM; D.push(['撞擊動能', sci(r.E) + ' 焦耳']);
    if (!r.hit) { H = '沒有碰到'; P = '角度太偏，兩者擦身而過。'; }
    else if (sm > .4 && !r.secBound) { H = '擦撞後飛離'; P = `小的那顆還保住原本質量的 ${pct(Math.min(sm, 1))}，帶著傷繼續飛走。天文學家叫它「撞了就跑」，太陽系早期很常見。`; }
    else if (sm > .4) { H = '撞開後還會再撞'; P = '兩顆暫時分開，但彼此速度低於逃逸速度，之後會再掉回來合併。'; }
    else if (r.big < .5) { H = '星球徹底粉碎'; P = `${r.big < .02 ? '找不到像樣的殘骸' : `最大的殘骸只剩全部質量的 ${pct(r.big)}`}，碎片往四面八方飛散。撞擊能量已經超過重力能抓住物質的能量。`; }
    else if (rock && r.disk > 3e22) { H = '合併，並留下碎屑盤'; P = `有 ${(r.disk / 7.342e22).toFixed(1)} 個月球質量的岩石留在軌道上，之後可能聚成衛星。目前最主流的月球起源理論就是這樣的「大碰撞」。`; }
    else { H = s.kind === 'ns' ? '合併成一團超高密度物質' : mix ? `${t.name}被${s.name}吞沒` : '合併成一顆'; P = rock ? '重力把絕大部分碎片又拉回來，形成一顆更大、表面滾燙的星球。鐵比較重，會往中心沉。' : mix ? `${t.name}穿過${s.name}厚厚的${ice ? '氫氣、氦氣和冰' : '氣體'}，被壓碎、熔化後沉向中心，和原本的核心混在一起。${ice ? '有科學家認為，天王星會躺著自轉，就是早期被地球大小的天體撞到造成的。' : ''}` : s.kind === 'ns' ? '拋出的富中子物質會產生金、鉑等重元素，並發出「千新星」光芒。2017 年的重力波事件 GW170817 就是這樣。總質量若太大，最後會塌縮成黑洞。' : '兩團氣體混在一起，撞擊的動能變成熱，新的天體會膨脹並發亮。'; }
    if (rock) Q = `撞擊動能${en(r.E)}。${r.melt > .5 ? '地表和海洋不可能留下，生命無法存活。' : r.melt > .05 ? '撞擊帶來的熱足以讓大片岩石熔化，海洋會被蒸發。' : ''}`; else Q = `撞擊動能${en(r.E)}。`;
    const e = Math.max(0, 1 - r.big - r.second), disk = rock ? r.disk / (o.Mt * o.U.M) : 0; bar.push(['最大星球', Math.max(0, r.big - disk), '#e8dcc8'], ['軌道碎屑', disk, '#ff5b2e'], ['第二大塊', r.second, '#a98f72'], ['逃離', e, '#5b5663']);
    if (r.melt !== undefined) D.push(['新熔化的岩石', pct(r.melt)]); if (rock) D.push(['約略最高溫', big(r.maxT) + ' K']); D.push(['逃離的質量', pct(e)]);
  } else if (r.mode === 'SA') {
    D.push(['撞擊動能', sci(r.E) + ' 焦耳']); const sun = t.kind === 'gas' && !t.cool;
    if (!r.hit) { H = '沒有碰到'; P = '從旁邊掠過，沒有進入大氣。'; } else if (r.stop) { H = `${s.name}在${t.name}內部解體`; P = `${s.name}鑽進${t.name}後，前方氣體的衝壓把它壓扁、剝開，大約 ${tim(r.dura)}內就失去九成動能，停在離中心 ${Math.round(r.stop * 100)}% 半徑的地方。`; D.push(['減速所花時間', tim(r.dura)]); }
    else { H = r.out ? '擦過大氣後飛出' : '還在內部穿行'; P = `最深到達離中心 ${Math.round(r.min * 100)}% 半徑處，損失了 ${pct(r.lostE)} 的動能。`; }
    Q = sun ? `動能${en(r.E)}。聽起來驚人，但${t.name}的質量是${s.name}的 ${big(t.M / s.M)} 倍，整體幾乎不受影響，只會短暫變亮。` : `動能${en(r.E)}。${t.key === 'jupiter' ? '1994 年舒梅克–李維九號彗星撞木星，也留下比地球還大的暗斑。' : t.key === 'saturn' ? '土星平均密度比水還小，幾乎都是氫和氦。土星環是碎冰和岩石，實際上也會被撞亂，這裡沒有算進去。' : ''}`;
    if (s.kind === 'rock') D.push(['汽化的岩石', pct(r.vap)]);
  } else if (r.soft) { // 小天體掉進巨星
    const rho = s.M / (4.19 * s.R ** 3), thin = 1.2 / rho, star = t.kind === 'gas' && !t.cool, au = s.R / 1.496e11; D.push([`${s.name}的半徑`, `${big(s.R / 1000)} 公里`]); if (au > .9) D.push(['放在太陽的位置', au > 5.2 ? '會吞到木星軌道外' : au > 1.52 ? '會吞到火星軌道外' : '會吞到地球軌道']);
    if (star && r.min < Math.max(1, 1.1 * O.rt) && r.lostM > .1) { H = t.M > .8 * s.M ? `${s.name}被${t.name}拆散` : `${t.name}闖進${s.name}，兩顆繞在一起`; P = `${t.name}雖然小很多，質量卻有${s.name}的 ${(t.M / s.M).toFixed(1)} 倍。它靠近以後，引力把${s.name}鬆散的外層攪開、甩出去。`; D.push(['被甩出去的氣體', pct(r.lostM)]); }
    else if (r.out) { H = r.min < .95 ? '穿過巨星後飛走' : '擦過大氣外層後飛走'; P = `${t.name}${r.min < .95 ? `最深衝到離中心 ${Math.round(r.min * 100)}% 半徑處，但${s.name}的氣體太稀薄，擋不住它，又從另一邊飛出去了` : `速度夠快，擦過${s.name}稀薄的外層後離開了`}。`; if (t.kind !== 'gas') P += '實際上表面會被高溫燒掉一層，這裡沒有算。'; } else { H = `${t.name}被${s.name}吞沒`; P = thin > 3 ? `${s.name}雖然巨大，但很稀薄，平均密度只有地面空氣的約 ${big(thin)} 分之一，所以${t.name}不是「撞上去」，而是掉進去繞圈。` : `${t.name}衝進${s.name}裡，被高溫氣體包圍。`; P += star ? '兩顆恆星共用一團外層氣體，會慢慢把氣體往外推。' : '實際上會慢慢被高溫蒸發，這裡沒有算蒸發。'; }
    Q = s.tint[3] > 1 ? `${s.name}是紅超巨星，生命快走到盡頭，最後可能會發生超新星爆炸。` : '';
  } else if (r.mode === 'SP') {
    const bh = t.kind === 'bh', near = r.resolved; D.push(['最近距離', big(r.rp / 1000) + ' 公里'], ['潮汐瓦解半徑', big(o.rt * o.U.R / 1000) + ' 公里']); if (bh) D.push(['黑洞視界半徑', big(t.rs / 1000) + ' 公里']);
    if (r.eaten > .9 && near) { H = '整顆被吞下'; P = o.rt < o.rs * 1.2 ? `這個黑洞很大，視界附近的潮汐力反而不強。${s.name}在被扯碎之前就越過視界，外面幾乎看不到什麼。` : `${s.name}直直衝進黑洞，被拉長後幾乎全部消失在視界內。`; }
    else if (r.core > .9 && r.eaten < .05) { H = '保持完整，繼續飛行'; P = `距離夠遠，潮汐力只讓${s.name}稍微變形。`; }
    else if (r.core > .15) { H = '部分被撕開'; P = `外層被潮汐力扯走，剩下 ${pct(r.core)} 的質量還聚在一起。`; }
    else { H = '被拉成麵條'; P = `靠近的一側受到的引力遠大於另一側，${s.name}被扯成長長的一條。天文學家叫它「潮汐瓦解」。`; if (r.unbound > .3 && r.unbound < .7 && near) Q = '大約一半的物質被拋走、一半留下繞著黑洞，這和理論預測一致。'; }
    if (r.ret && r.bound > .05 && near) Q += `最先掉回來的氣體約在 ${tim(r.ret)}後回到黑洞旁，摩擦加熱後會亮上好幾個月。`; if (!bh) Q += '中子星只有約 24 公里大，卻比太陽還重，所以是它把對方撕開。';
    bar.push([near ? '落入黑洞' : `落到${bh ? '黑洞' : '中子星'}旁`, r.eaten, '#5b5663'], ['被抓住', r.bound, '#ff5b2e'], ['逃離', r.unbound, '#e8dcc8']);
  } else {
    if (r.merged) { H = '合併成一個黑洞'; P = `新黑洞約 ${big(r.Mf / MSUN)} 個太陽質量。少掉的約 ${r.lost / MSUN < .01 ? sci(r.lost / MSUN) : (r.lost / MSUN).toFixed(r.lost > 1e32 ? 0 : 1)} 個太陽質量變成重力波的能量傳出去。`; Q = '2015 年 LIGO 第一次偵測到這種時空漣漪（GW150914），當時有大約 3 個太陽質量變成能量。'; if (r.mode === 'PP' && S.th < 60) Q = '質量損失用繞圈合併的公式估計，正面對撞實際會更少。' + Q; D.push(['放出的能量', sci(r.E) + ' 焦耳']); }
    else { H = '擦身而過'; P = '這次沒有合併。'; }
  }
  D.push(['模擬經過時間', tim(r.t)]);
  if (S.a === 'earth' && r.hit && EIGHT.includes(S.b)) { hits[S.b] = 1; store.set('hits', hits); } const got = MIS.filter(m => { try { return m[3](r, S); } catch { return false; } }), nw = got.filter(m => !won[m[0]]); for (const m of nw) won[m[0]] = 1; if (nw.length) store.set('won', won); const en1 = ENDS.find(e => e[2].test(H)), fresh = en1 && !ends[en1[0]]; if (fresh) { ends[en1[0]] = 1; store.set('ends', ends); } $('won').hidden = !nw.length && !fresh; $('won').textContent = [nw.length ? '任務完成：' + nw.map(m => m[1]).join('、') : '', fresh ? '新結局：' + en1[0] : ''].filter(Boolean).join('　'); let gm = ''; if (guess) { const y = guess[1].test(H); streak = y ? streak + 1 : 0; bestS = Math.max(bestS, streak); store.set('streak', streak); store.set('best', bestS); gBtn(); gm = y ? `猜對了！連對 ${streak} 次` : `猜錯了，你猜的是「${guess[0]}」`; } $('gRes').hidden = !gm; $('gRes').textContent = gm; if (nw.length || fresh || gm.startsWith('猜對')) setTimeout(() => Sfx.win(), 800);
  $('rN').textContent = fromH ? '回歷史事件' : '再撞一次'; $('rH').textContent = H; $('rP').textContent = P; $('rS').textContent = Q; const b = bar.filter(x => x[1] > .004); $('rB').innerHTML = b.length ? `<div class="bar">${b.map(x => `<i style="width:${x[1] * 100}%;background:${x[2]}"></i>`).join('')}</div><div class="key">${b.map(x => `<span style="--c:${x[2]}">${x[0]} ${pct(x[1])}</span>`).join('')}</div>` : '';
  $('rD').innerHTML = D.map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join(''); const now = run; setTimeout(() => { if (run === now) $('rep').hidden = false; }, 700); window.__rep = r;
}

// 核彈報告：依每平方公尺分到的能量判斷後果
function nukeReport(r) {
  const s = BODIES[K.t], E = O.E, b = BOMB[K.w], A = 4 * Math.PI * s.R ** 2, fl = E / A, rock = s.kind === 'rock', star = s.kind === 'gas' && !s.cool, life = K.t === 'earth', nm = s.name, D = []; let H, P, Q = '';
  D.push(['炸彈', `${b[0]} × ${ke(K.n)}`], ['總能量', sci(E) + ' 焦耳'], ['沙皇炸彈換算', E / 2.092e17 < 1 ? '不到 1 顆' : ke(E / 2.092e17)]);
  const chix = E / 3e23; D.push(['和恐龍滅絕那次撞擊比', chix > .67 && chix < 1.5 ? '差不多' : chix >= 1 ? big(chix) + ' 倍' : chix > 1e-4 ? '約 ' + big(1 / chix) + ' 分之一' : '不到萬分之一']);
  const y = E / (O.one ? 1 : K.n) / 4.184e15, dia = .37 * Math.pow(y, .3) * Math.pow(6.674e-11 * s.M / s.R ** 2 / 9.8, -.17); if (rock && !O.live && dia * 1000 < s.R) D.push([O.one ? '坑洞直徑（估計）' : '每個坑的直徑（估計）', dia < 1 ? Math.round(dia * 1000 / 10) * 10 + ' 公尺' : big(dia) + ' 公里']);
  const fr = E / O.bind; D.push(['占重力束縛能', fr >= .01 ? (fr < 2 ? Math.round(fr * 100) + '%' : big(fr) + ' 倍') : sci(fr)]);
  if (r.big < .5) { H = `${nm}被炸碎`; P = r.big < .02 ? `${nm}整顆散開，找不到像樣的殘骸。` : `最大的殘骸只剩原本質量的 ${pct(r.big)}，其他飛進太空。`; Q = '炸彈在表面爆炸，大部分能量都往太空噴掉，所以要用到束縛能的好幾倍以上才炸得碎。'; }
  else if (O.live) { H = rock ? `${nm}變成岩漿球` : `${nm}被削掉一層`; P = `${pct(1 - r.big)}的質量被炸飛，其他又被重力拉回來。${rock ? '表面全部熔化，但星球還在。' : ''}`; Q = '炸彈在表面爆炸，大部分能量都往太空噴掉，沒有用在拆開星球上。'; }
  else if (star) { const t = E / 3.828e26; H = `${nm}毫無感覺`; P = K.t === 'sun' ? `這些能量，太陽自己發光只要 ${tim(t)}就放出來了。太陽內部本來就一直在做核融合，威力遠超過所有炸彈。` : `這些能量相當於太陽發光 ${tim(t)}，對恆星來說微不足道。`; }
  else if (!rock) { H = `${nm}毫無感覺`; P = s.kind === 'ns' ? '中子星的重力極強，炸彈連一座小山都炸不起來。' : '這裡沒有堅硬的地面，爆炸只會在雲層留下暗斑，過一陣子就被風吹散。'; }
  else if (fl > 6e12) { H = `${nm}地表變成岩漿`; P = `平均每平方公尺分到 ${sci(fl)} 焦耳，足以熔掉表面約一公里厚的岩石。${life ? '海洋全部蒸發，沒有生物能存活。' : ''}星球本身還是完整的。`; }
  else if (fl > 2e8) { H = life ? '生物大滅絕' : `${nm}滿目瘡痍`; P = life ? '能量已經達到或超過恐龍滅絕那次撞擊。煙塵遮住陽光，全球氣候劇變，大部分生物會消失，但地球本身沒有受傷。' : O.one ? `表面多了一個巨大的坑，但${nm}本身還是完整的。` : '表面到處都是新的坑洞，但星球本身沒有受傷。'; }
  else { H = `${nm}幾乎沒事`; P = `星球本身幾乎沒有變化，${AIR[K.t] ? '只在表面留下痕跡' : '這裡幾乎沒有空氣，不會有蕈狀雲，也不會有爆震波，只留下閃光和坑洞'}。`; if (life && E > 4e17) Q = '但對人類是大災難：城市燃燒的煙塵會擋住陽光、讓全球降溫，糧食歉收，還有輻射落塵。「地球沒事」不代表「我們沒事」。'; else if (life) Q = '但對附近的人是大災難。1945 年的一顆原子彈，就奪走廣島十多萬人的生命。'; }
  if (life && K.n === STOCK && K.w === 'tsar') Q += '（真實的核彈大多比沙皇炸彈小得多，這裡是高估。）';
  if (K.w === 'sci') Q += '「行星破壞彈」是虛構的，現實中沒有任何武器接近這個威力。'; else if (r.big >= .5 && rock) Q += `要炸碎${nm}，大約需要 ${ke(need())}${b[0]}${life ? `，全世界現在的核彈約有 ${STOCK.toLocaleString()} 顆` : ''}。`;
  if (r.melt > .01) D.push(['熔化的岩石', pct(r.melt)]);
  const en1 = ENDS.find(e => e[2].test(H)), fresh = en1 && !ends[en1[0]]; if (fresh) { ends[en1[0]] = 1; store.set('ends', ends); setTimeout(() => Sfx.win(), 800); } $('won').hidden = !fresh; $('won').textContent = fresh ? '新結局：' + en1[0] : ''; $('gRes').hidden = true;
  $('rN').textContent = '再試一次'; $('rH').textContent = H; $('rP').textContent = P; $('rS').textContent = Q; $('rB').innerHTML = O.live ? `<div class="bar"><i style="width:${r.big * 100}%;background:#e8dcc8"></i><i style="width:${(1 - r.big) * 100}%;background:#ff5b2e"></i></div><div class="key"><span style="--c:#e8dcc8">留下 ${pct(r.big)}</span><span style="--c:#ff5b2e">炸飛 ${pct(1 - r.big)}</span></div>` : '';
  $('rD').innerHTML = D.map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join(''); const now = run; setTimeout(() => { if (run === now) $('rep').hidden = false; }, 700); window.__rep = r;
}

// ---------- 視角 ----------
const pts = new Map(); let pin = 0; const cv = $('gl');
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pin = 0; };
cv.onpointermove = e => { const p = pts.get(e.pointerId); if (!p) return; if (pts.size === 1) { cam.uy -= (e.clientX - p[0]) * .006; cam.up += (e.clientY - p[1]) * .005; } p[0] = e.clientX; p[1] = e.clientY; if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) cam.uz = Math.min(12, Math.max(.15, cam.uz * pin / d)); pin = d; } };
cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); pin = 0; }; cv.addEventListener('wheel', e => { e.preventDefault(); cam.uz = Math.min(12, Math.max(.15, cam.uz * Math.exp(e.deltaY * .0012))); }, { passive: false });
function aim(f, dt) {
  let R, tg = [0, 0, 0], yaw, pit = .42; const m = O.mode, az = f.F ? Math.atan2(f.F[1], f.F[0]) : 0, pre = f.contact === null;
  if (m === 'NB') { yaw = -.45; pit = .22; R = f.contact != null && O.live ? Math.min(Math.max(f.ext * 1.5, 1.7), 6) : f.pre ? 1.45 : 1.25; if (O.one || O.count === 1) R *= f.pre ? 1 : .82; }
  else if (m === 'PP') { R = O.nu > .1 ? 11 : 8; yaw = -1.1; pit = .6; }
  else if (m === 'SS') { yaw = -1.25; if (pre) { const [p, q] = f.bodies, d = Math.hypot(...p.c.map((v, k) => v - q.c[k])) || 1, w = .5 * (1 + (q.R - p.R) / d); tg = p.c.map((v, k) => v + (q.c[k] - v) * w); } R = pre ? (Math.hypot(...f.bodies[0].c.map((v, k) => v - f.bodies[1].c[k])) + f.bodies[0].R + f.bodies[1].R) * .56 : Math.min(Math.max(f.ext * 1.5, 2), f.mid < 1.7 ? 3.6 : 7); }
  else if (m === 'SA') { const bg = f.big; if (f.pre || wide) { R = f.pre ? Math.hypot(...f.F) * .62 + 2 : bg.R * 1.35; tg = bg.x.map(q => q * (f.pre ? .5 : 1)); yaw = az + 1.35; pit = .3; } else { yaw = az + (pre ? 1.0 : .75); pit = pre ? .2 : .38; const depth = Math.max(0, bg.R - Math.hypot(...f.F)); R = pre ? 3.4 + Math.max(0, 6 - f.sep + bg.R) * .3 : Math.min(9 + depth * 1.5, bg.R * 1.25); if (depth > 12) { const k = Math.min(1, (depth - 12) / 25); tg = bg.x.map(q => q * k * .6); } } }
  else { const d = Math.hypot(...f.pt.x); if (f.pre || wide) { R = Math.max(d * .62, O.rs * 3.2, 2.2); tg = f.pt.x.map(q => q * (f.pre ? .5 : 1)); if (!f.pre) R = Math.max(O.d * 1.15, Math.min(d + f.ext, O.d * 6)) * 1.12; yaw = (f.pre ? az : O.az ??= az) + 1.35; pit = .75; } else { yaw = az + .32; pit = .4; R = Math.min(Math.max(f.ext * 1.45, 2.4), Math.max(O.d * 1.6, 8)); if (f.left !== undefined && f.left < 40) { tg = f.pt.x.slice(); R = Math.max(O.rs * 6, 3); } } }
  const k = cam.snap || cam.by === null ? 1 : 1 - Math.exp(-dt * 2.4); let e = yaw - (cam.by ?? yaw); e -= 6.28319 * Math.round(e / 6.28319); cam.by = (cam.by ?? yaw) + e * (k === 1 ? 1 : k * .8); cam.bp = (cam.bp ?? pit) + (pit - (cam.bp ?? pit)) * k; cam.R = Math.exp(Math.log(cam.R || R) + (Math.log(R) - Math.log(cam.R || R)) * k); cam.target = cam.target.map((q, i) => q + (tg[i] - q) * k); cam.snap = false; if (state === 'run' && !paused && !calm) cam.uy += dt * .022;
  cam.up = Math.max(-1.9, Math.min(1.1, cam.up)); const h = innerHeight, sh = state === 'setup' || state === 'build' ? $('setup').offsetHeight || 330 : 78; cam.oy += ((sh - 60) / h - cam.oy) * Math.min(1, dt * 5);
  const free = Math.min(1, (h - sh - 120) / Math.min(innerWidth, h)); let D = cam.R * cam.uz / Math.tan(.36) / Math.max(.35, free) * 1.04; const hs = (performance.now() - hitAt) / 1000, sk = calm || state !== 'run' || O.mode === 'SP' || O.mode === 'PP' ? 0 : .012 * Math.exp(-hs * 1.5), sn = performance.now() / 1000; const C = { yaw: cam.by + cam.uy + sk * Math.sin(sn * 47), pitch: Math.max(-1.45, Math.min(1.45, cam.bp + cam.up)) + sk * Math.sin(sn * 61 + 1), target: cam.target, oy: cam.oy };
  if (f.big) { const dir = [Math.cos(C.yaw) * Math.cos(C.pitch), Math.sin(C.yaw) * Math.cos(C.pitch), Math.sin(C.pitch)]; for (let i = 0; i < 60; i++) { const q = Math.hypot(...dir.map((v, k) => C.target[k] + v * D - f.big.x[k])); if (q > f.big.R * 1.04) break; D *= 1.08; } }
  C.dist = D; view.camera(C);
}
// ---------- 每一格 ----------
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; const V4 = n => new Float32Array(n); let lost = false, prev = 0, slow = 0, frames = 0, sentAt = 0; const ov = $('ov'), g2 = ov.getContext('2d'), mp = $('map').getContext('2d'), wd = V4(1024);
// 補間：在前後兩個模擬畫面之間平滑移動
function blend(now) {
  if (!fp || fr.pre) return fr; const k = Math.max(0, Math.min(1, (now - arr) / 1000 / Math.max(gap, .012))), L = (a, b) => a.map((q, i) => q + (b[i] - q) * k), f = { ...fr, mx: k, bufp: fp.buf, st: fr.t > fp.t ? .16 / (fr.t - fp.t) : 0 };
  if (k >= 1) return f; f.t = fp.t + (fr.t - fp.t) * k; if (f.F) f.F = L(fp.F, fr.F); if (f.bodies) f.bodies = fr.bodies.map((b, i) => ({ ...b, c: L(fp.bodies[i].c, b.c), intact: fp.bodies[i].intact + (b.intact - fp.bodies[i].intact) * k })); if (f.pt) f.pt = { ...fr.pt, x: L(fp.pt.x, fr.pt.x) }; if (f.big) f.big = { ...fr.big, x: L(fp.big.x, fr.big.x) }; if (f.pp && fp.pp && fr.pp.merged === null) f.pp = { ...fr.pp, r: L(fp.pp.r, fr.pp.r) }; f.ext = fp.ext + (fr.ext - fp.ext) * k; f.sep = fp.sep + (fr.sep - fp.sep) * k; return f;
}
function scene(f, now) {
  const s = { hid: 0, srf: 0, gasMask: 0, bh: V4(8), sph: V4(8), si: V4(8), big: V4(4), bi: V4(4), spot: [1, 0, 0], sun: null, tm: now / 1000 % 1000, ring: 0, tex: [-1, -1], Rb: [1, 1], flash: f.flash || 0, n: f.n, buf: f.buf, bufp: f.bufp, mx: f.mx, st: f.st, rr: Math.cbrt(4.19 / (f.n || 2000)), hit: V4(8).fill(-1), hq: [0, 0], gc: V4(6).fill(-1), tn: V4(12) }; let L = [.62, -.58, .53];
  if (f.bodies) { f.bodies.forEach((b, i) => { s.tex[i] = b.tex; if (BODIES[b.key].tint) s.tn.set(BODIES[b.key].tint, 4 * i); { const g = { 3: [.5, .38, .26], 8: [.55, .45, .3], 9: [.22, .37, .4], 10: [.14, .28, .4], 15: [.2, .34, .4] }[b.tex]; if (g) s.gc.set(g, 3 * i); } s.Rb[i] = b.Re; if (b.tex === 4 || b.tex === 5) { s.gasMask |= 1 << i; s.srf |= 1 << i; if (b.intact > .985) s.hid |= 1 << i; } const d = f.pt && O.mode === 'SP' ? Math.max(0, 1) : 1; s.sph.set([...b.c, b.tex === 4 || b.tex === 5 ? b.R : b.Re * (.985 + .085 * Math.sqrt(1 - b.intact))], 4 * i); if (b.intact > .5 && b.tex !== 4 && b.tex !== 5) s.hid |= 1 << i; s.si.set([b.tex, (b.tex === 4 || b.tex === 5 ? b.intact : Math.min(1, b.intact * 2)) * d, b.tex === 4 && O.mode === 'SS' && f.contact != null ? .75 * Math.exp(-Math.max(0, f.t - f.contact) * .7) : 0, 0], 4 * i); }); s.ml = 1 / (f.n || 1) * 1.1 * (wide ? 12 : 1); }
  if (O.mode === 'SS' && f.contact !== null && f.contact !== undefined && f.bodies && !f.pre) { // 衝擊波：記下撞擊點
    if (O.hrun !== run) { O.hrun = run; const d = f.bodies[1].c.map((q, k) => q - f.bodies[0].c[k]), l = Math.hypot(...d); O.hd = d.map(q => q / l); } const q = .5 * O.ms * O.mo / O.Mt * O.vc ** 2 * O.U.E / (O.Mt * O.U.M) / 1e6 * 1.2, a = Math.max(.004, f.t - f.contact);
    for (let i = 0; i < 2; i++) { s.hit.set([...O.hd.map(v => i ? -v : v), a / Math.sqrt(i ? O.Ro ** 3 / O.mo : 1)], 4 * i); s.hq[i] = Math.min(3, q); } }
  if (O.mode === 'NB') { // 每個引爆點的方向與經過時間
    s.bl = V4(96).fill(-1); const fired = i => f.pre || state !== 'run' ? -1 : f.t - O.Tf - i * O.gap; O.sites.forEach((q, i) => s.bl.set([...q, fired(i)], 4 * i)); const fl = O.E / (4 * Math.PI * O.s.R ** 2), y = O.E / O.sites.length / 4.184e15, dia = 370 * Math.pow(y, .3), rock = O.s.kind === 'rock';
    s.bq = [Math.min(.5, Math.max(O.one || O.count === 1 ? .032 : .026, dia / O.s.R)), AIR[K.t] || (rock ? 0 : .3), rock && (!O.one || fl > 6e12) ? Math.max(0, Math.min(1, Math.log10(fl / 1.5e11) / 2.2)) : 0, O.s.kind === 'rock' || O.s.cool ? 1 : .0]; }
  if (f.pt) { s.bh.set([...f.pt.x, f.pt.rs || (O.o.kind === 'bh' ? 0 : 0)], 0); s.ring = Math.min(.9, f.pt.eaten * 8); }
  if (f.pt && O.soft && O.o.tex === 4) { s.sph.set([...f.pt.x, O.Ro], 4); s.si.set([4, 1, 0, 0], 4); s.Rb = [s.Rb[0], O.Ro]; if (O.o.tint) s.tn.set(O.o.tint, 4); }
  if (f.big && O.o.tint) s.tn.set(O.o.tint, 8);
  if (f.big) { s.big.set([...f.big.x, f.big.R]); const x = f.contact === null || f.contact === undefined ? 0 : Math.min(1, (f.t - f.contact) * 6); s.bi.set([f.big.tex, x, f.big.age ?? -1, 0]); if (f.big.spot) s.spot = f.big.spot; if (f.big.tex === 4) { L = f.big.x.slice(); } s.flash = 0; s.noRock = true; }
  if (f.pp) { const o = O, r = f.pp.r; if (f.pp.merged === null) { s.bh.set([r[0] * o.mo, r[1] * o.mo, 0, o.rsS, -r[0] * o.ms, -r[1] * o.ms, 0, o.rsO]); } else s.bh.set([0, 0, 0, 1.9]);
    const w = f.pp.wave; if (w.length > 6 && o.nu > .01) { s.wave = 90; let j = w.length / 3 - 1; for (let i = 0; i < 256; i++) { const t = f.t - i / 255 * 90; while (j > 0 && w[3 * j] > t) j--; const a = 3 * j, b = Math.min(w.length - 3, a + 3), q = b > a ? Math.max(0, Math.min(1, (t - w[a]) / (w[b] - w[a] || 1))) : 0; wd[4 * i] = w[a + 1] + (w[b + 1] - w[a + 1]) * q; wd[4 * i + 1] = t < w[0] ? 0 : (w[a + 2] + (w[b + 2] - w[a + 2]) * q) * 2.2; } const p0 = Math.floor(wd[0] / 6.28319) * 6.28319; for (let i = 0; i < 256; i++) wd[4 * i] -= p0; s.wdata = wd; } }
  const l = Math.hypot(...L); s.sun = L.map(q => q / l); return s;
}
const labs = []; let lab0 = null; function label(i, p, name, sub, r) { let e = labs[i]; if (!e) { e = labs[i] = document.createElement('div'); e.className = 'lab'; e.innerHTML = '<span></span><small></small>'; $('labs').append(e); } const q = view.project(p); if (q.z <= 0) { e.hidden = true; return; } e.hidden = false; if (e.dataset.t !== name + sub) { e.dataset.t = name + sub; e.firstChild.textContent = name; e.lastChild.textContent = sub; }
  const rad = r * q.k, big = rad > innerWidth * .3, w = e.offsetWidth; let x = q.x + (big ? -w / 2 : Math.min(rad, 90) * .75 + 8), y = q.y + (big ? (i ? 34 : -14) : i ? Math.min(rad, 90) * .75 + 16 : -Math.min(rad, 90) * .75 - 26); const lim = innerHeight - (state === 'run' ? 80 : $('setup').offsetHeight || 330) - 44; if (q.x < -40 || q.x > innerWidth + 40 || q.y < 0 || q.y > lim + 40 || (!$('map').hidden && x + w > innerWidth - 150 && y < 200)) { e.hidden = true; return; } if (x + w > innerWidth - 8) x = q.x - w - Math.min(rad, 90) * .75 - 8; x = Math.max(8, Math.min(innerWidth - w - 8, x)); y = Math.max(64, Math.min(lim, y)); if (i && lab0 && Math.abs(y - lab0[1]) < 42 && x < lab0[0] + lab0[2] && lab0[0] < x + w) y = Math.min(lim, lab0[1] + 46); if (!i) lab0 = [x, y, w]; e.style.transform = `translate(${x}px,${y}px)`;
  if (rad < 4) { g2.strokeStyle = '#ffffffb0'; g2.lineWidth = 1.2; g2.beginPath(); g2.arc(q.x, q.y, 9, 0, 7); g2.stroke(); } }
// 飛彈軌跡（示意）：從太空弧線落到引爆點，被星球擋住的部分不畫
function missiles(t) {
  const c = view.c.cp, hid = p => { const d = p.map((q, k) => q - c[k]), l = Math.hypot(...d), u = d.map(q => q / l), b = -(c[0] * u[0] + c[1] * u[1] + c[2] * u[2]), h = c[0] ** 2 + c[1] ** 2 + c[2] ** 2 - b * b; return h < .985 && b < l; };
  g2.lineCap = 'round'; O.sites.forEach((s, i) => { const hitT = O.Tf + i * O.gap, p1 = (t - hitT + 1.9) / 1.9; if (p1 <= 0 || t > hitT) return; const a = Math.abs(s[2]) < .9 ? [-s[1], s[0], 0] : [1, 0, 0], l = Math.hypot(...a), sg = i % 2 ? 1 : -1, P = q => { const h = (1 - q) ** 1.4 * 1.5, k = (1 - q) * 1.1 * sg, v = s.map((z, j) => z + a[j] / l * k), m = Math.hypot(...v); return v.map(z => z / m * (1 + h)); };
    for (let j = 0; j < 14; j++) { const q0 = p1 - (j + 1) * .018, q1 = p1 - j * .018; if (q0 < 0) break; const A = P(q0), B = P(q1); if (hid(A) || hid(B)) continue; const x = view.project(A), y = view.project(B); if (x.z <= 0 || y.z <= 0) continue; g2.strokeStyle = `rgba(255,${200 - j * 8},${150 - j * 9},${.95 * (1 - j / 14)})`; g2.lineWidth = j ? 2.4 * (1 - j / 16) : 3.4; g2.beginPath(); g2.moveTo(x.x, x.y); g2.lineTo(y.x, y.y); g2.stroke(); } });
}
function overlay(f) {
  const d = devicePixelRatio || 1, W = innerWidth, H = innerHeight; if (ov.width !== Math.round(W * d) || ov.height !== Math.round(H * d)) { ov.width = Math.round(W * d); ov.height = Math.round(H * d); } g2.setTransform(d, 0, 0, d, 0, 0); g2.clearRect(0, 0, W, H); labs.forEach(l => l.hidden = true); lab0 = null;
  if (f.pre && O.path) { const w = O.mode === 'SS' ? O.ms / O.Mt : 1, off = O.mode === 'SS' ? [0, 0, 0] : f.F.map(q => -q); g2.strokeStyle = '#ff5b2e'; g2.lineWidth = 2; g2.setLineDash([3, 7]); g2.beginPath(); let on = 0; for (const p of O.path) { const c = O.mode === 'SS' ? f.bodies[0].c.map((q, k) => k < 2 ? q + p[k] : q) : [p[0] + off[0], p[1] + off[1], off[2]], q = view.project(c); if (q.z <= 0) { on = 0; continue; } on ? g2.lineTo(q.x, q.y) : g2.moveTo(q.x, q.y); on = 1; } g2.stroke(); g2.setLineDash([]); }
  if (f.contact === null) { let i = 0; if (f.pp) { const r = f.pp.r; label(0, [r[0] * O.mo, r[1] * O.mo, 0], O.s.name, '', O.rsS * 2.6); label(1, [-r[0] * O.ms, -r[1] * O.ms, 0], O.o.name, '', O.rsO * 2.6); } else { for (const b of f.bodies) label(i++, b.c, (O.s.key === O.o.key && O.mode !== 'NB' ? BODIES[b.key].name + (i > 1 ? ' B' : ' A') : BODIES[b.key].name), f.pre ? DESC[b.key] : '', b.R); if (f.big) label(i, f.big.x, BODIES[O.o.key].name, f.pre ? DESC[O.o.key] : '', f.big.R); if (f.pt) label(i, f.pt.x, BODIES[O.o.key].name, f.pre && !(O.rs > 2) && O.Ro < .05 ? '小到看不見，圓圈標示位置' : f.pre ? DESC[O.o.key] : '', Math.max(O.rs * 2.6, O.Ro)); } } else if (f.pt && !(O.rs > .3)) label(0, f.pt.x, BODIES[O.o.key].name, '', 0);
  if (O.mode === 'NB' && state === 'run' && f.t < O.Tf + O.sites.length * O.gap) missiles(f.t);
  if (state === 'run') {
    const U = O.U; $('hT').textContent = tim(f.t * U.t); $('hV').textContent = O.mode === 'NB' ? ke(f.t < O.Tf ? 0 : O.one ? K.n : K.n * Math.min(1, (Math.floor((f.t - O.Tf) / O.gap + 1e-6) + 1) / O.sites.length)) : f.pp && f.pp.merged !== null ? '已合併' : f.left !== undefined && f.left < 12 ? '已落入' : f.vrel * U.v > .9 * C ? '接近光速' : kms(f.vrel * U.v || 0); const T = f.Tnow; $('hKt').hidden = $('hK').hidden = !T || O.s.kind === 'ns'; if (T) $('hK').textContent = '約 ' + big(T) + ' K'; $('hR').textContent = paused ? '暫停中' : rate ? `1 秒＝${tim(rate * U.t)}` : '';
    const m = !!(f.big || f.pt); $('map').hidden = !m; if (m && frames % 2 === 0) { const c = f.big ? f.big.x : f.pt.x, X = [-c[0], -c[1]], d0 = f.big ? f.big.R * 1.5 : O.d * 1.5, Rm = Math.max(d0, Math.min(Math.hypot(...X) * 1.15, d0 * 6)), k = 116 / Rm; mp.clearRect(0, 0, 248, 248); mp.save(); mp.translate(124, 124); mp.scale(1, -1);
      if (f.big) { mp.fillStyle = f.big.tex === 4 ? '#ff9a3c' : '#a5744c'; mp.beginPath(); mp.arc(0, 0, f.big.R * k, 0, 7); mp.fill(); } else { if (O.rt > O.rs && !O.soft) { mp.strokeStyle = '#ffffff70'; mp.lineWidth = 2; mp.setLineDash([4, 6]); mp.beginPath(); mp.arc(0, 0, O.rt * k, 0, 7); mp.stroke(); mp.setLineDash([]); } mp.fillStyle = '#000'; mp.strokeStyle = '#ffb27a'; mp.lineWidth = 2; mp.beginPath(); mp.arc(0, 0, Math.max(3, O.rs * k), 0, 7); mp.fill(); mp.stroke(); }
      mp.fillStyle = f.big ? '#fff' : '#ff7a4d'; if (f.buf) for (let i = 0; i < f.n; i += 3) if (f.buf[12 * i + 3] > 0) mp.fillRect((f.buf[12 * i] + X[0]) * k - 1.5, (f.buf[12 * i + 1] + X[1]) * k - 1.5, 3, 3); mp.restore(); mp.fillStyle = '#cfcac1'; mp.font = '22px "Noto Sans TC",sans-serif'; mp.fillText(f.pt && O.rt > O.rs && !O.soft ? '虛線內會撕碎' : '軌道圖', 14, 238); }
  }
}
function tick(now) {
  requestAnimationFrame(tick); const gap0 = now - rafAt; rafAt = now; if (!view && $('cover').hidden && !window.histOpen) return gfx(); if (lost || window.histOpen || !$('cover').hidden || document.hidden) { prev = now; return; } if (state === 'setup' && !cam.snap && !pts.size && now - prev < 40) return; /* 設定畫面不需要滿速重畫，省電 */ const dt = Math.min(.1, (now - prev) / 1000 || .016); prev = now; frames++;
  if (state === 'run' && !pend && !paused && !document.hidden) { pend = true; worker.postMessage({ cmd: 'tick', run, adv: O.rate * (spd === 1 && O.mode === 'SS' && fr && fr.contact != null && fr.t - fr.contact < .6 ? .45 : spd) * Math.max(Math.min(.14, (now - sentAt) / 1000), 1 / 60), budget: spd > 1 ? 110 : 70 }); sentAt = now; /* 補上等待計算的時間，不讓它白白流失 */ }
  // 每格都很慢的電腦：立刻降解析度，不等平均值
  if (gap0 > 70 && gap0 < 3000 && frames > 4) { if (++lag > 4 && view.scale > view.min) { view.scale = Math.max(view.min, view.scale * .75); lag = 0; } } else if (lag > 0) lag -= .5;
  if (!fr) return; const f = state === 'run' ? blend(now) : fr; aim(f, dt); const s = scene(f, now), ok = view.draw(s); $('gw').hidden = ok || state === 'build'; if (!ok) return; overlay(f); if (frames > 30) { slow = slow * .95 + dt * .05; if (state === 'run' && frames % 45 === 0) { if (slow > .034 && view.scale > view.min) view.scale = Math.max(view.min, view.scale * .85); else if (slow < .0185 && view.scale < view.max) view.scale = Math.min(view.max, view.scale * 1.12); } }
}
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cv.addEventListener('webglcontextrestored', () => { try { const m = view.scale; view = new View(cv); view.scale = Math.max(view.min, m * .8); lost = false; } catch { fail('畫面中斷了，請重新整理頁面。'); } });
// 按「進入」之後才啟動顯示卡；封面只是圖片，任何電腦都打得開
let rafAt = 0, lag = 0, gq = 0; function gfx() {
  if (gq) return; gq = 1; $('gw').hidden = false; setTimeout(() => { try { view = new View(cv); if (view.soft) { const t = $('gw2'); t.hidden = false; setTimeout(() => { t.hidden = true; }, 9000); } } catch (e) { console.error(e); $('gw').hidden = true; fail('這台裝置無法顯示 3D 畫面。請更新瀏覽器，或在瀏覽器設定開啟「硬體加速」。'); } }, 60);
}
try { refresh(); $('pre').querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); requestAnimationFrame(tick); } catch (e) { console.error(e); fail('這個瀏覽器不支援 WebGL2 繪圖，請更新瀏覽器或換一台裝置。'); }
window.claude?.hot?.snapshot?.(() => ({ S })); window.__dbg = { get fr() { return fr; }, cam, get state() { return state; } };
}
