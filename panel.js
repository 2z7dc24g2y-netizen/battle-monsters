/* ============================================================
 *  班級配電盤 — 功能註冊表與學生端開關（作者：辛巴王）
 *
 *  老師在「配電盤」開關功能，開關狀態存在班級資料 cls.panel = { 功能代號: 1|0 }。
 *  沒設定過的功能用 def（1 開、0 關）。學生端即時讀取，幾秒內就會出現或消失。
 *
 *  ★ 以後新增遊戲／功能，只要在下面 REG 加一行：
 *    { id:'代號', grp:'分組', ico:'🎮', name:'名稱', desc:'一句話說明', def:1 }
 *  - 連結型遊戲（學生端會自動出現在「更多遊戲」卡片）：多一個 url:'xxx.html'
 *  - 學生端要隱藏／顯示的區塊：在那個元素加 data-pn="代號" 就好，不用另外寫程式。
 *  - 程式裡判斷用 PANEL.on('代號')。
 * ============================================================ */
(function () {
  var REG = [
    /* ---- 聲音（只管學生端；關掉就全部遊戲靜音）---- */
    { id: 'snd', snd: 1, grp: '聲音', ico: '🔊', name: '學生端聲音', desc: '關掉＝學生手機所有遊戲的音效和音樂都靜音', def: 1 },
    { id: 'sndlow', snd: 1, grp: '聲音', ico: '🔉', name: '小聲模式', desc: '開啟＝音量降到約三成（聲音開著時才有用）', def: 0 },
    /* ---- 練功 ---- */
    { id: 'train', study: 1, grp: '練功', ico: '📘', name: '每日訓練', desc: '每天 10 題歷屆會考題', def: 1 },
    { id: 'isle', study: 1, grp: '練功', ico: '🏝️', name: '自然科學島練功', desc: '15 座島散步、做實驗拿經驗', def: 1 },
    { id: 'mock', study: 1, grp: '練功', ico: '📝', name: 'AI 學習診斷系統', desc: '第二次模擬考，分自然科和數學科：點出錯題、找出弱點、看解析', def: 1 },
    { id: 'wbook', study: 1, grp: '練功', ico: '📕', name: '錯題本', desc: '答錯的題目自動收進來複習', def: 1 },
    /* ---- 對戰（即時）---- */
    { id: 'wb', grp: '對戰', ico: '📺', name: '白板作戰', kind: 'auto', desc: '老師按「白板對戰」才開放，結束自動關閉', go: 'b-battle', goTxt: '開始白板對戰' },
    { id: 'duel', grp: '對戰', ico: '🤝', name: '私人組隊對戰', kind: 'duel', desc: '學生用自己的手機開房間，分藍紅隊對打' },
    { id: 'mates', grp: '對戰', ico: '⚔️', name: '挑戰同學', desc: '和同學 PK，或由電腦代打（每天 5 次）', def: 1 },
    { id: 'league', grp: '對戰', ico: '🚩', name: '對戰聯盟', desc: '和其他班級比賽、搶盟主旗', def: 1, go: 'league', goTxt: '聯盟設定' },
    /* ---- 單機挑戰 ---- */
    { id: 'boss', grp: '單機挑戰', ico: '👑', name: '理化大魔王', desc: '選一隻理化獸，用題目打倒魔王（每天 5 場）', def: 1 },
    { id: 'cc', grp: '單機挑戰', ico: '🟦', name: '色塊對決', desc: '隊友與電腦對戰的色塊爭奪戰', def: 1 },
    { id: 'gs', grp: '單機挑戰', ico: '🌀', name: 'Go shoot！理化獸', desc: '用自己的理化獸當戰鬥陀螺，邊答題邊撞擊電腦', def: 1 },
    { id: 'fbr', grp: '單機挑戰', ico: '🧚', name: '童話勇者大亂鬥', desc: '童話勇者的對戰玩法，從學生的「對戰吧！」卡片進入', def: 1 },
    { id: 'gsfair', grp: '單機挑戰', ico: '⚖️', name: 'Go shoot 公平賽', desc: '開啟後 Go shoot 不算等級加成，大家能力一樣', def: 0 },
    { id: 'gspkbonus', grp: '單機挑戰', ico: '🏅', name: 'Go shoot 真人對戰等級加成', desc: '開啟後同學對戰時依等級加成；預設關閉＝公平賽', def: 0 },
    { id: 'ccfun', grp: '單機挑戰', ico: '💥', name: '色塊對決・娛樂爆破', desc: '免答題的爆破玩法；關閉時，免登入版本的娛樂爆破也一起關', def: 1 },
    /* ---- 更多遊戲（連結型，預設關閉，老師要玩才開）---- */
    { id: 'tactics', grp: '更多遊戲', ico: '♟️', name: '理化獸戰棋', desc: '試玩版・戰棋', url: 'tactics.html', def: 0 },
    { id: 'td', grp: '更多遊戲', ico: '🏰', name: '理化獸塔防自走棋', desc: '試玩版・塔防', url: 'td.html', def: 0 },
    { id: 'simba', grp: '更多遊戲', ico: '🐕', name: '辛巴的後院', desc: '養小狗的像素遊戲', url: 'simba/index.html', def: 0 },
    { id: 'chroma', grp: '更多遊戲', ico: '🌈', name: '光譜交響戰', desc: '紅綠藍混七個音・節奏射擊・聖誕歌曲', url: 'chroma-symphony/index.html', def: 0 },
    { id: 'wuxia2', grp: '更多遊戲', ico: '📜', name: '紙上武林・秘笈傳奇', desc: '武俠冒險・答題學秘笈', url: 'wuxia/index.html', def: 0 },
    { id: 'baseball', grp: '更多遊戲', ico: '⚾', name: '投手模擬訓練', desc: '揮棒打投手・熱血之路・物理小考', url: 'baseball/index.html', def: 0 },
    { id: 'ironlab', grp: '更多遊戲', ico: '🏋️', name: 'Iron Lab 健身紀錄', desc: '記錄重訓與運動・紀錄跟著帳號同步', url: 'ironlab/index.html', def: 0 },
    { id: 'fairy', grp: '更多遊戲', ico: '🧚', img: 'stand/logo-fairy.webp', name: '童話勇者大戰無知獸', desc: '童話勇者闖五座島・答題打無知獸（已開放）', url: 'fairy/index.html', def: 1, from: '2026-12-15T00:00:00+08:00' },
    { id: 'hub', grp: '更多遊戲', ico: '🎮', name: '辛巴王遊戲大廳', desc: '所有作品的入口', url: 'hub/index.html', def: 0 }
    /* ---- 線上考卷（預設關閉，老師要考才開；exam＝考卷代號，題本清單在 exam/books.js）---- */
    ,{ id: 'ex_sci2', exam: 'sci2', grp: '線上考卷', ico: '📝', name: '第二次模擬考・自然科', desc: '50 題，交卷後公布答案；開放時會先收起「AI 學習診斷系統」，免得先看到答案', def: 0, go: 'exam:sci2', goTxt: '看作答結果' },
    { id: 'ex_math2', exam: 'math2', grp: '線上考卷', ico: '📐', name: '第二次模擬考・數學科', desc: '選擇題 25 題，交卷後公布答案；開放時會先收起「AI 學習診斷系統」', def: 0, go: 'exam:math2', goTxt: '看作答結果' }
  ];
  var GROUPS = ['聲音', '線上考卷', '練功', '對戰', '單機挑戰', '更多遊戲'];
  var P = { REG: REG, GROUPS: GROUPS, state: {}, timer: 0 };
  P.get = function (id) { for (var i = 0; i < REG.length; i++) if (REG[i].id === id) return REG[i]; return null; };
  P.on = function (id, st) {
    var r = P.get(id); if (!r) return true;
    if (r.from && Date.now() < Date.parse(r.from)) return false;   // 還沒到上線時間
    if (id === 'mock' && !st && REG.some(function (x) { return x.exam && Number(P.state[x.id]); })) return false;   // 考卷開放作答時，先收起有答案的診斷系統
    var v = (st || P.state)[id];
    return v == null ? !!r.def : !!Number(v);
  };
  /* 學生端：套用開關（切換 data-pn 區塊、重畫「更多遊戲」卡片） */
  P.set = function (st) {
    var s = {}; st = st || {}; Object.keys(st).forEach(function (k) { s[k] = Number(st[k]) ? 1 : 0; });
    var key = JSON.stringify(s), ch = key !== P.key; P.key = key; P.state = s;
    if (ch || P.force) { P.force = false; P.apply(); }
  };
  P.apply = function () {
    try { var vv = !P.on('snd') ? 0 : P.on('sndlow') ? 0.3 : 1; localStorage.setItem('sciHatch.vol', String(vv)); if (window.CLASSVOL) window.CLASSVOL.refresh(); } catch (e) {}
    var d = document, i, els = d.querySelectorAll('[data-pn]');
    for (i = 0; i < els.length; i++) els[i].classList.toggle('pn-off', !P.on(els[i].getAttribute('data-pn')));
    P.more(); P.exams();
    try { localStorage.setItem('pn_ccfun', P.on('ccfun') ? '1' : '0'); } catch (e) {}   // 色塊對決（含免登入版）開局時讀這個
    var ar = d.getElementById('lab-arena');
    if (ar) {
      var any = ['mates', 'boss', 'cc', 'gs', 'fbr', 'wbook'].some(P.on) || (d.getElementById('a-wb') && !d.getElementById('a-wb').hidden) || (d.getElementById('a-duel') && !d.getElementById('a-duel').hidden);
      ar.classList.toggle('pn-off', !any);   // 對戰區一個都沒開時，整張卡片收起來
    }
  };
  (function () { var r = P.get('fairy'), ms = r && r.from ? Date.parse(r.from) - Date.now() : 0; if (ms > 0 && ms < 2e9) setTimeout(function () { P.force = true; P.apply(); }, ms + 500); })();
  /* 學生端：老師開放的考卷 */
  P.exams = function () {
    var box = document.getElementById('lab-exam'); if (!box) return;
    var list = REG.filter(function (r) { return r.exam && P.on(r.id); });
    box.hidden = !list.length; if (!list.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<h2 style="margin:0">線上考卷</h2><p class="small muted" style="margin:0">做完交卷，馬上看到答案和解析。</p>' +
      list.map(function (r) { return '<a class="btn" href="exam/index.html?b=' + r.exam + '" style="text-decoration:none;text-align:center">' + r.name + '</a>'; }).join('');
  };
  P.more = function () {
    var box = document.getElementById('lab-more'); if (!box) return;
    var list = REG.filter(function (r) { return r.url && P.on(r.id); });
    box.hidden = !list.length; if (!list.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<h2 style="margin:0">更多遊戲</h2><p class="small muted" style="margin:0">老師開放的遊戲，玩了不計經驗。</p><div class="pn-grid">' +
      list.map(function (r) { return '<a class="pn-game" href="' + r.url + '"><span class="pn-ico">' + (r.img ? '<img src="' + r.img + '" alt="" style="width:40px;height:40px;object-fit:contain">' : r.ico) + '</span><b>' + r.name + '</b><span class="small muted">' + r.desc + '</span></a>'; }).join('') + '</div>';
  };
  /* 學生端：每 3 秒從班級資料讀一次最新開關（老師一按就會更新） */
  P.start = function () {
    if (P.timer) return;
    P.timer = setInterval(function () {
      var lab = document.getElementById('v-lab'); if (!lab || lab.hidden) return;
      var v = window.fbRoom && window.fbRoom.D && window.fbRoom.D.panelOf ? window.fbRoom.D.panelOf() : null;
      if (v) P.set(v); else P.apply();
    }, 3000);
  };
  window.PANEL = P;
})();
