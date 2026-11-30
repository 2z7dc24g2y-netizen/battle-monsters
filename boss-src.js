/* 理化大魔王：全班一起打老師的超級 Boss。作者：辛巴王
 * 這份程式由 build-boss.js 嵌進 stand.js 的戰鬥畫面（BATTLE_TPL）裡，只在 CFG.mode==='boss' 時執行。
 * 規則：
 *  - 每位上線的同學用自己手機連續答題；答對就打魔王（連對 5 題＝大招 3 倍傷害），答錯鎖 2 秒。
 *  - 老師（魔王）也答題：答對就出招，打在「每一位」同學身上；連對 5 題放大招。老師不答題時魔王每隔幾秒自己出招。
 *  - 魔王打到每位同學的傷害，依那位同學最近 6 題的答對率減免：全對只受約 25%，全錯受約 90%。
 *  - 魔王血量 = 人數 × 每人血量（可選難度）；全班倒光魔王贏；時間到魔王撐住也算魔王贏。 */
function bossMain() {
  S = { phase: 'boss', units: {}, stats: { A: newStats(), B: newStats() }, qUsed: {}, rt: null };
  var NAME = CFG.bossName || '理化大魔王';
  var DIFF = { easy: { n: '簡單', hp: 600 }, norm: { n: '普通', hp: 900 }, hard: { n: '困難', hp: 1500 } };
  var P = { BASE: 26, LVK: .04, ULT: 3, ATK: 11, BULT: 2.2, WIN: 6, RED: .85, LOCK: 2000, LIMIT: 12 * 60, GAP_T: 14000, GAP_A: 7000 };
  if (CFG.bossP) Object.keys(CFG.bossP).forEach(function (k) { P[k] = CFG.bossP[k]; });
  var B = { phase: 'lobby', diff: CFG.bossDiff || 'norm', teach: CFG.bossTeach !== false, boss: { hp: 1, mx: 1 }, army: {}, T: null, end: 0, lastAtk: 0, atking: false, over: false, hpPer: 900, tot: 0, atkN: 0, spr: null, hurtAt: 0, qn: 0, timer: 0 };
  var ROS = {}; (CFG.roster || []).forEach(function (m) { ROS[m.seat] = m; });
  var SNAP = 0;
  var css = document.createElement('style');
  css.textContent = '.bossbox{position:absolute;left:0;right:0;top:0;height:55%;display:flex;justify-content:center;align-items:flex-end;z-index:3;pointer-events:none}' +
    '.bossbox canvas,.bossbox img{height:100%;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 8px 6px rgba(0,0,0,.45))}' +
    '.bossbox.shake{animation:shake .42s}.bossbox .float{top:18%;z-index:30}' +
    '.bgrid{position:absolute;left:0;right:0;bottom:0;top:55%;display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--cw,72px),1fr));gap:4px;padding:4px 8px 6px;align-content:end;z-index:4}' +
    '.bc{position:relative;background:rgba(24,16,34,.82);border:2px solid #5b4775;border-radius:9px;display:flex;flex-direction:column;align-items:center;padding:2px 3px 3px;min-width:0;transition:opacity .4s,filter .4s}' +
    '.bc img{height:var(--ch,34px);width:auto;max-width:100%;object-fit:contain;transform:scaleX(-1)}' +
    '.bc .nm{font-size:10px;line-height:1.1;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;color:var(--text)}.bc .nm b{color:var(--gold-2);margin-right:2px}' +
    '.bc .h{width:100%;height:6px;background:#0d0912;border-radius:9px;overflow:hidden;margin-top:1px}.bc .h i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#4fbf6d,#9be38f);transition:width .3s}.bc .h i.low{background:linear-gradient(90deg,#e0503c,#ffb15c)}' +
    '.bc .dots{display:flex;gap:2px;margin-top:2px;height:5px}.bc .dots i{width:5px;height:5px;border-radius:50%;background:#3a2c4d}.bc .dots i.y{background:#5cc97a}.bc .dots i.n{background:#ff6b5a}' +
    '.bc.off{opacity:.4}.bc.dead{filter:grayscale(1);opacity:.4}.bc.dead::after{content:"✕";position:absolute;top:2px;right:5px;color:#ff6b5a;font-weight:900;font-size:14px}' +
    '.bc.hit{animation:bchit .4s}@keyframes bchit{20%{transform:translateX(-4px);filter:brightness(2.2)}50%{transform:translateX(3px)}}' +
    '.bc .pop{position:absolute;left:50%;top:-4px;transform:translateX(-50%);font-family:var(--f-num);font-weight:700;font-size:15px;color:#ff8a7a;-webkit-text-stroke:3px #2a1430;paint-order:stroke;pointer-events:none;animation:bcpop 1s forwards;z-index:5}' +
    '@keyframes bcpop{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-26px)}}' +
    '.bsel{display:flex;gap:6px;flex-wrap:wrap}.bsum{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;color:var(--sub)}';
  document.head.appendChild(css);
  var stage = $('#stage'); ['.sun', '.cloud', '.hills', '.ground-line'].forEach(function (s) { stage.querySelectorAll(s).forEach(function (e) { e.style.opacity = '.35'; }); });
  stage.style.background = 'radial-gradient(ellipse 60% 40% at 50% 50%,rgba(150,60,200,.35),transparent 70%),linear-gradient(180deg,#2a1640 0%,#4a2466 40%,#2c1a44 41%,#3a2557 100%)';
  var box = document.createElement('div'); box.className = 'bossbox'; stage.appendChild(box);
  var grid = document.createElement('div'); grid.className = 'bgrid'; stage.appendChild(grid);
  $('#restart').hidden = true; $('#order').hidden = true;
  $('#nameA').textContent = '全班'; $('#nameB').textContent = NAME;
  document.title = NAME;
  $('#quit').onclick = function () { post({ t: 'cb-close' }); };

  /* ---------- 魔王動畫 ---------- */
  function Spr() {
    var cv = document.createElement('canvas'), W = 520, H = 430, X = W / 2, Y = H - 4;
    cv.width = W; cv.height = H; box.appendChild(cv);
    var g = cv.getContext('2d'), imgs = {}, cur = 'idle', fi = 0, tm = 0, done = null, hold = false;
    var FPS = { idle: 7, attack: 12, skill: 9, hurt: 12, victory: 8, defeat: 6 };
    function meta(n) { return MON_ANIM && MON_ANIM.boss && MON_ANIM.boss[n]; }
    function img(n) { var m = meta(n); if (!m) return null; if (!imgs[n]) { var i = new Image(); i.src = m.src; imgs[n] = i; } return imgs[n]; }
    function draw() {
      var m = meta(cur), i = img(cur); if (!m || !i || !i.complete || !i.naturalWidth) return;
      g.clearRect(0, 0, W, H); g.drawImage(i, fi * m.w, 0, m.w, m.h, X - m.anchorX, Y - m.groundY, m.w, m.h);
    }
    function tick() {
      var m = meta(cur); if (!m) return;
      if (fi < m.frames - 1) fi++;
      else if (cur === 'idle' || cur === 'victory') fi = 0;
      else if (hold) { }
      else { var d = done; done = null; if (d) d(); else play('idle'); return; }
      draw();
    }
    function play(n, o) {
      o = o || {}; if (!meta(n)) n = 'idle'; if (!meta(n)) return;
      cur = n; fi = 0; done = o.done || null; hold = !!o.hold; clearInterval(tm); tm = setInterval(tick, 1000 / (FPS[n] || 8)); draw();
    }
    ['idle', 'attack', 'skill', 'hurt', 'victory', 'defeat'].forEach(img);
    play('idle');
    return { play: play, cur: function () { return cur; }, el: cv, stop: function () { clearInterval(tm); } };
  }
  function initSpr() {
    if (MON_ANIM && MON_ANIM.boss) { B.spr = Spr(); return; }
    var im = document.createElement('img'); im.src = (typeof STAND !== 'undefined' && STAND.boss) || ''; im.alt = NAME; box.appendChild(im);
  }
  loadMon(['boss'], initSpr);
  function sprPlay(n, o) { if (B.spr) B.spr.play(n, o); }

  /* ---------- 大招特效 ---------- */
  function cutin(img, small, big, c1, c2, flip) {
    var d = document.createElement('div'); d.className = 'cutin';
    d.innerHTML = '<div class="shade"></div><div class="band" style="background:linear-gradient(90deg,' + c1 + ',' + c2 + ')">' + (img ? '<img src="' + img + '" alt="" style="' + (flip ? 'transform:skewY(6deg) scaleX(-1)' : '') + '">' : '') + '<div class="t"><small>' + esc(small) + '</small><b>' + esc(big) + '</b></div></div>';
    stage.appendChild(d); setTimeout(function () { d.remove(); }, 1300);
  }
  function rectIn(el) { var a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; }
  function ultStudent(u) {
    var col = (EL[u.el] && EL[u.el].color) || '#ffd24d', c = grid.querySelector('[data-s="' + u.seat + '"]');
    Snd.fx('cutin'); cutin((STAND || {})[u.el + u.st], u.seat + ' 號 ' + u.name + '・連對 5 題', '全力一擊！', col, '#2b2039');
    setTimeout(function () {
      if (!c) return; var a = rectIn(c), t = rectIn(box), cb = box.getBoundingClientRect(), sb = stage.getBoundingClientRect();
      var ty = cb.top - sb.top + cb.height * .5;
      for (var i = 0; i < 5; i++) (function (i) {
        var s = document.createElement('div'); s.className = 'shot'; s.style.color = col; s.style.left = a.x + 'px'; s.style.top = a.y + 'px'; s.style.zIndex = 40; stage.appendChild(s);
        var an = s.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + ((t.x - a.x) + (i - 2) * 14) + 'px),calc(-50% + ' + (ty - a.y) + 'px)) scale(1.6)', opacity: 1 }], { duration: 520, delay: i * 70, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'both' });
        an.onfinish = function () { s.remove(); };
      })(i);
      c.style.boxShadow = '0 0 0 3px ' + col + ',0 0 18px ' + col; setTimeout(function () { c.style.boxShadow = ''; }, 900);
    }, 650);
  }
  function ultBoss() {
    Snd.fx('cutin'); cutin((STAND || {}).boss, NAME + '・連對 5 題', '期中考大爆炸！', '#7a2fb0', '#2b2039');
    setTimeout(function () {
      for (var i = 0; i < 3; i++) (function (i) {
        var r = document.createElement('div'); r.style.cssText = 'position:absolute;left:50%;top:40%;width:60px;height:60px;border:6px solid #d9a0ff;border-radius:50%;z-index:41;pointer-events:none;box-shadow:0 0 24px #b05cff';
        stage.appendChild(r); var an = r.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: .95 }, { transform: 'translate(-50%,-50%) scale(26)', opacity: 0 }], { duration: 900, delay: i * 180, easing: 'ease-out', fill: 'both' }); an.onfinish = function () { r.remove(); };
      })(i);
      flash('#7a2fb0');
    }, 650);
  }
  /* ---------- 小工具 ---------- */
  function accOf(u) { var w = u.win, r = 0; w.forEach(function (x) { r += x; }); return (r + 1) / (w.length + 2); }
  function mulOf(u) { return Math.max(.12, 1 - P.RED * accOf(u)); }
  function armyList() { return Object.keys(B.army).map(function (k) { return B.army[k]; }).sort(function (a, b) { return a.seat - b.seat; }); }
  function aliveList() { return armyList().filter(function (u) { return u.a; }); }
  function pickQ2() {
    var pool = QUESTIONS.filter(function (q) { return !S.qUsed[q.id]; });
    if (!pool.length) { S.qUsed = {}; pool = QUESTIONS; }
    var q = pool[rnd(pool.length)]; S.qUsed[q.id] = 1; return q;
  }
  function mkUnit(m) {
    var lv = m.lv || 1, mx = 110 + lv * 5;
    return { seat: m.seat, mi: m.mi, m: m.mon, el: m.el, st: m.stage, lv: lv, name: m.sname || '', hp: mx, mx: mx, a: 1, win: [], streak: 0, n: 0, stt: 'q', qq: null, fb: null, dmg: 0, right: 0, asked: 0, ult: 0 };
  }
  function floatBoss(txt, big) {
    var f = document.createElement('div'); f.className = 'float dmg' + (big ? ' big' : ''); f.style.left = (42 + Math.random() * 16) + '%';
    f.innerHTML = '<b>' + txt + '</b>'; box.appendChild(f); setTimeout(function () { f.remove(); }, 1200);
  }
  function popCell(u, txt) {
    var c = grid.querySelector('[data-s="' + u.seat + '"]'); if (!c) return;
    var p = document.createElement('span'); p.className = 'pop'; p.textContent = txt; c.appendChild(p); setTimeout(function () { p.remove(); }, 1000);
    c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit');
  }

  /* ---------- 畫面 ---------- */
  function renderGrid() {
    var L = B.phase === 'lobby' ? (JOINED || []).filter(function (s) { return ROS[s]; }).sort(function (a, b) { return a - b; }).map(function (s) { return B.army[s] || mkUnit(ROS[s]); }) : armyList();
    var n = L.length || 1, cw = n <= 12 ? 92 : n <= 24 ? 72 : 60, ch = n <= 12 ? 46 : n <= 24 ? 36 : 30;
    grid.style.setProperty('--cw', cw + 'px'); grid.style.setProperty('--ch', ch + 'px');
    var keep = {};
    L.forEach(function (u) {
      keep[u.seat] = 1;
      var c = grid.querySelector('[data-s="' + u.seat + '"]');
      if (!c) {
        c = document.createElement('div'); c.dataset.s = u.seat;
        c.innerHTML = '<img src="' + ((STAND || {})[u.el + u.st] || '') + '" alt=""><div class="nm"><b class="num">' + u.seat + '</b>' + esc(u.name) + '</div><div class="h"><i></i></div><div class="dots"></div>';
        grid.appendChild(c);
      }
      var p = Math.max(0, Math.round(u.hp / u.mx * 100)), h = c.querySelector('.h i'); h.style.width = p + '%'; h.classList.toggle('low', p < 35);
      c.className = 'bc' + (u.a ? '' : ' dead') + (B.phase === 'lobby' ? '' : (JOINED || []).indexOf(u.seat) < 0 && u.a ? ' off' : '');
      var d = c.querySelector('.dots'), w = u.win, html = '';
      for (var i = 0; i < 6; i++) { var x = w[w.length - 6 + i]; html += '<i class="' + (x === 1 ? 'y' : x === 0 ? 'n' : '') + '"></i>'; }
      if (d.dataset.h !== html) { d.innerHTML = html; d.dataset.h = html; }
    });
    Array.prototype.slice.call(grid.children).forEach(function (c) { if (!keep[c.dataset.s]) c.remove(); });
  }
  function bars() {
    var L = armyList(), hp = 0, mx = 0; L.forEach(function (u) { hp += Math.max(0, u.hp); mx += u.mx; });
    $('#barA').style.width = (mx ? hp / mx * 100 : 100) + '%'; $('#cntA').textContent = L.filter(function (u) { return u.a; }).length + '/' + L.length + ' 人';
    $('#barB').style.width = (B.boss.mx ? Math.max(0, B.boss.hp) / B.boss.mx * 100 : 100) + '%'; $('#cntB').textContent = Math.max(0, B.boss.hp) + ' / ' + B.boss.mx;
    renderGrid();
  }
  function pub(now) {
    clearTimeout(SNAP);
    var f = function () {
      var L = armyList(), rt = null;
      if (B.phase === 'battle') { rt = {}; L.forEach(function (u) { var r = { n: u.n, st: u.stt, sk: u.streak, ult: 0, fb: u.fb || null, side: 'A' }; if (u.stt === 'q' && u.qq) r.q = { stem: u.qq.stem, A: u.qq.A, B: u.qq.B, C: u.qq.C, D: u.qq.D, image: u.qq.image || '' }; rt[u.seat] = r; }); }
      var lobbyUnits = B.phase === 'lobby' ? [] : L.map(function (u) { return { u: 'A' + u.seat, s: 'A', seat: u.seat, mi: u.mi, m: u.m, el: u.el, st: u.st, lv: u.lv, hp: Math.max(0, Math.round(u.hp)), mx: u.mx, g: 0, a: u.a ? 1 : 0, r: 'mid', sl: 0, sh: 0, ac: Math.round(accOf(u) * 100), w: u.win.slice(-6).join('') }; });
      post({ t: 'cb-state', phase: B.phase === 'battle' ? 'battle' : B.phase === 'end' ? 'end' : 'setup', round: 0, act: '', win: B.phase === 'end' ? (B.winner === 'class' ? 'A' : 'B') : '', mode: 'boss', names: { A: '全班', B: NAME },
        seats: (JOINED || []).filter(function (s) { return ROS[s]; }), units: lobbyUnits, rt: rt,
        boss: { n: NAME, hp: Math.max(0, B.boss.hp), mx: B.boss.mx, left: B.phase === 'battle' ? Math.max(0, Math.ceil((B.end - Date.now()) / 1000)) : 0 } });
    };
    if (now) f(); else SNAP = setTimeout(f, 450);
  }

  /* ---------- 大廳 ---------- */
  function lobby() {
    B.phase = 'lobby'; $('#round').textContent = '集合中'; bars(); pub(true);
    var c = $('#console'), L = (JOINED || []).filter(function (s) { return ROS[s]; }).sort(function (a, b) { return a - b; });
    var hp = DIFF[B.diff].hp * Math.max(5, L.length);
    c.innerHTML = '<div class="chead"><h2 style="color:var(--gold-2)">' + esc(NAME) + '來襲！</h2><span class="pill small muted">' + L.length + ' 位同學已加入</span></div>' +
      '<div class="small muted">請同學在手機按「加入藍隊／紅隊」（兩隊都一樣，全班同一邊）。人到齊再按開打。</div>' +
      '<div class="bsel"><b>難度</b>' + Object.keys(DIFF).map(function (k) { return '<button class="chip" data-d="' + k + '" aria-pressed="' + (k === B.diff) + '">' + DIFF[k].n + '</button>'; }).join('') + '</div>' +
      '<div class="bsum"><span>魔王血量 <b class="num" style="color:var(--gold-2)">' + hp + '</b>（每人 ' + DIFF[B.diff].hp + '・至少算 5 人）</span><span>時間 ' + Math.round(P.LIMIT / 60) + ' 分鐘</span></div>' +
      '<label class="row small" style="gap:6px"><input type="checkbox" id="bt-teach"' + (B.teach ? ' checked' : '') + '> 我也答題：老師答對魔王就出招；不答題時魔王每 ' + (P.GAP_A / 1000) + ' 秒自己出招</label>' +
      '<div class="row"><button class="btn gold big" id="bt-go"' + (L.length ? '' : ' disabled') + '>開打！</button></div>';
    c.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { B.diff = b.dataset.d; lobby(); }; });
    $('#bt-teach').onchange = function () { B.teach = this.checked; lobby(); };
    $('#bt-go').onclick = begin;
  }

  /* ---------- 開打 ---------- */
  function begin() {
    var seats = (JOINED || []).filter(function (s) { return ROS[s]; });
    if (!seats.length) return;
    Snd.unlock(); B.army = {}; seats.forEach(function (s) { B.army[s] = mkUnit(ROS[s]); });
    B.hpPer = DIFF[B.diff].hp; B.boss.mx = B.boss.hp = B.hpPer * Math.max(5, seats.length);
    B.T = { n: 0, stt: 'q', qq: null, streak: 0, right: 0, asked: 0, win: [] };
    B.phase = 'battle'; B.over = false; B.end = Date.now() + P.LIMIT * 1000; B.lastAtk = Date.now(); B.atkN = 0; B.tot = 0;
    S.phase = 'battle'; S.stats = { A: newStats(), B: newStats() };
    post({ t: 'cb-rt-on' });
    Object.keys(B.army).forEach(function (k) { nextQ(B.army[k], true); });
    tNext(true); tRender(); bars(); Snd.fx('start'); Snd.start && Snd.start();
    banner(NAME + '登場！', '#5b1f7a'); sprPlay('skill', { done: function () { sprPlay('idle'); } });
    pub(true); B.timer = setInterval(tickAll, 400);
  }
  function nextQ(u, quiet) {
    if (B.over) return;
    if (!u.a) { u.stt = 'dead'; u.qq = null; return; }
    u.qq = pickQ2(); u.n++; u.stt = 'q'; if (!quiet) pub();
  }

  /* ---------- 同學答題 ---------- */
  function sAnswer(u, k) {
    if (B.over || B.phase !== 'battle' || u.stt !== 'q' || !u.qq || !u.a) return;
    var ans = String(u.qq.answer).trim(), ok = String(k) === ans;
    u.win.push(ok ? 1 : 0); if (u.win.length > 6) u.win.shift(); u.asked++; S.stats.A.asked++;
    if (ok) {
      u.right++; S.stats.A.correct++; u.streak++;
      var ult = u.streak >= 5; if (ult) u.streak = 0;
      var dmg = Math.round(P.BASE * (1 + P.LVK * (u.lv - 1)) * (ult ? P.ULT : 1));
      u.fb = { ok: 1, d: dmg, ult: ult ? 1 : 0 }; hitBoss(u, dmg, ult); nextQ(u);
    } else {
      u.streak = 0; u.n++; u.stt = 'lock'; u.fb = { ok: 0, ans: ans }; var n = u.n;
      setTimeout(function () { if (!B.over && u.stt === 'lock' && u.n === n) nextQ(u); }, P.LOCK);
    }
    bars(); pub();
  }
  function hitBoss(u, dmg, ult) {
    if (B.over) return;
    B.boss.hp = Math.max(0, B.boss.hp - dmg); u.dmg += dmg; S.stats.A.dmg += dmg;
    floatBoss('-' + dmg, ult); Snd.fx(ult ? 'crit' : 'hit');
    if (ult) { ultStudent(u); setTimeout(function () { flash('#ffd24d'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }, 1150); }
    var now = Date.now();
    if (!B.atking && B.spr && now - B.hurtAt > 1500 && B.boss.hp > 0) { B.hurtAt = now; sprPlay('hurt', { done: function () { if (!B.over) sprPlay('idle'); } }); }
    bars();
    if (B.boss.hp <= 0) finish('class');
  }

  /* ---------- 魔王出招（打在每個同學身上） ---------- */
  async function bossAttack(ult) {
    if (B.atking || B.over || B.phase !== 'battle') return;
    B.atking = true; B.lastAtk = Date.now(); B.atkN++;
    sprPlay(ult ? 'skill' : 'attack', { done: function () { if (!B.over) sprPlay('idle'); } });
    if (ult) ultBoss(); else Snd.fx('shoot');
    await sleep(ult ? 1300 : 420);
    if (B.over) { B.atking = false; return; }
    var base = Math.round(P.ATK * (ult ? P.BULT : 1));
    aliveList().forEach(function (u) {
      var d = Math.max(1, Math.round(base * mulOf(u))); u.hp = Math.max(0, u.hp - d); S.stats.B.dmg += d; popCell(u, '-' + d);
      if (u.hp <= 0) { u.a = 0; u.stt = 'dead'; u.qq = null; u.n++; }
    });
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); Snd.fx(ult ? 'crit' : 'hit');
    bars(); pub();
    B.atking = false;
    if (!aliveList().length) finish('boss');
  }

  /* ---------- 老師答題 ---------- */
  function tNext(quiet) {
    var T = B.T; if (!T) return;
    T.qq = pickQ2(); T.stt = 'q'; T.n++; if (!quiet) tRender();
  }
  function tRender() {
    var c = $('#console'), T = B.T; if (B.phase !== 'battle' || !T) return;
    var alive = aliveList().length, tot = armyList().length;
    var head = '<div class="chead"><div class="who B"><span class="face"><img src="' + ((STAND || {}).boss || '') + '" alt=""></span><div><b>' + esc(NAME) + '</b><small>' + (B.teach ? '答對就出招，連對 ' + T.streak + '/5 放大招' : '老師沒有答題，魔王自己出招') + '</small></div></div>' +
      '<span class="pillx">倒下 ' + (tot - alive) + '/' + tot + '</span></div>';
    if (!B.teach) { c.innerHTML = head + '<div class="small muted">想自己下場答題的話，按下面按鈕。</div><div class="row"><button class="btn gold" id="bt-join">我也答題</button></div>'; $('#bt-join').onclick = function () { B.teach = true; tRender(); }; return; }
    if (T.stt === 'q' && T.qq) {
      var q = T.qq;
      c.innerHTML = head + '<div class="stem">' + esc(q.stem) + '</div>' + (q.image ? '<div class="qfig"><img src="' + q.image + '" alt=""></div>' : '') + '<div class="opts">' + ['A', 'B', 'C', 'D'].map(function (k) { return '<button class="opt" data-k="' + k + '"><span class="k">' + k + '</span><span>' + esc(q[k]) + '</span></button>'; }).join('') + '</div>';
      c.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { tAnswer(b.dataset.k); }; });
    } else if (T.stt === 'lock') c.innerHTML = head + '<h2 style="text-align:center;color:#ff8a7a">答錯了，答案是（' + esc(T.ans) + '），2 秒後再答</h2>';
    else c.innerHTML = head + '<h2 style="text-align:center;color:var(--gold-2)">出招中…</h2>';
  }
  function tAnswer(k) {
    var T = B.T; if (B.over || !T || T.stt !== 'q') return;
    var ans = String(T.qq.answer).trim(), ok = String(k) === ans; T.asked++; S.stats.B.asked++;
    if (ok) {
      T.right++; S.stats.B.correct++; T.streak++; var ult = T.streak >= 5; if (ult) T.streak = 0;
      T.stt = 'wait'; tRender(); Snd.fx('correct');
      bossAttack(ult).then(function () { if (!B.over) tNext(); });
    } else {
      T.streak = 0; T.stt = 'lock'; T.ans = ans; T.n++; var n = T.n; Snd.fx('wrong'); tRender();
      setTimeout(function () { if (!B.over && T.stt === 'lock' && T.n === n) tNext(); }, P.LOCK);
    }
  }

  /* ---------- 計時、自動出招、遲到的同學 ---------- */
  function tickAll() {
    if (B.over) { clearInterval(B.timer); return; }
    var left = Math.max(0, Math.ceil((B.end - Date.now()) / 1000));
    $('#round').textContent = '剩 ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    if (left <= 0) { finish('time'); return; }
    var gap = B.teach ? P.GAP_T : P.GAP_A;
    if (!B.atking && Date.now() - B.lastAtk > gap) bossAttack((B.atkN + 1) % 5 === 0 && !B.teach);
    (JOINED || []).forEach(function (s) { if (ROS[s] && !B.army[s]) { var u = B.army[s] = mkUnit(ROS[s]); B.boss.mx += B.hpPer; B.boss.hp += B.hpPer; nextQ(u); bars(); pub(); } });
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.t === 'cb-joined') { if (B.phase === 'lobby') lobby(); else if (B.phase === 'battle') { renderGrid(); } }
    else if (d.t === 'cb-rt-in' && B.phase === 'battle') (d.list || []).forEach(function (x) {
      var v = x.v || {}, u = B.army[x.seat]; if (!u || Number(v.n) !== u.n) return; if (u.stt === 'q' && v.k) sAnswer(u, String(v.k));
    });
  });

  /* ---------- 結束 ---------- */
  async function finish(why) {
    if (B.over) return; B.over = true; clearInterval(B.timer); B.phase = 'end'; S.phase = 'end'; B.winner = why === 'class' ? 'class' : 'boss';
    Snd.stop && Snd.stop();
    var L = armyList(); bars(); pub(true);
    if (why === 'class') { sprPlay('defeat', { hold: true }); Snd.fx('win'); } else { sprPlay('victory'); Snd.fx('ko'); }
    await banner(why === 'class' ? '魔王倒下了！全班獲勝！' : why === 'time' ? '時間到，魔王撐住了…' : '全班倒光，魔王獲勝！', why === 'class' ? '#3d7fd0' : '#6b1f2a');
    var mvp = L.slice().sort(function (a, b) { return b.dmg - a.dmg; })[0], alive = L.filter(function (u) { return u.a; }).length;
    var sa = S.stats.A, sb = S.stats.B, acc = sa.asked ? Math.round(sa.correct / sa.asked * 100) : 0;
    var cls = why === 'class', xp = cls ? CFG.xpWin : CFG.xpLose;
    var top = L.slice().sort(function (a, b) { return b.dmg - a.dmg; }).slice(0, 3).map(function (u, i) { return '<div class="small">' + ['🥇', '🥈', '🥉'][i] + ' ' + u.seat + ' 號 ' + esc(u.name) + '・' + u.dmg + ' 傷害・答對 ' + u.right + '/' + u.asked + '</div>'; }).join('');
    var r = document.createElement('div'); r.className = 'result';
    r.innerHTML = '<div class="rcard"><h2 style="color:' + (cls ? '#9cd0ff' : '#ffb09e') + '">' + (cls ? '打倒理化大魔王！' : '魔王贏了') + '</h2>' +
      '<div class="small muted">' + (why === 'time' ? '時間到，魔王還剩 ' + Math.round(B.boss.hp / B.boss.mx * 100) + '% 血量。' : cls ? '全班一起把魔王打到 0。' : '全班的理化獸都倒下了。') + '</div>' +
      (mvp ? '<div class="mvp"><img src="' + ((STAND || {})[mvp.el + mvp.st] || '') + '" alt="" style="transform:scaleX(-1)"><div><span class="tag">MVP</span><div style="font-family:var(--f-display);font-size:22px">' + mvp.seat + ' 號 ' + esc(mvp.name) + '</div><div class="small muted">造成 ' + mvp.dmg + ' 傷害</div></div></div>' : '') +
      top + '<div class="statgrid"><span></span><span class="h A">全班</span><span class="h B">' + esc(NAME) + '</span><span class="k">答對題數</span><span class="num">' + sa.correct + ' / ' + sa.asked + '（' + acc + '%）</span><span class="num">' + sb.correct + ' / ' + sb.asked + '</span><span class="k">總傷害</span><span class="num">' + sa.dmg + '</span><span class="num">' + sb.dmg + '</span><span class="k">還站著</span><span class="num">' + alive + ' / ' + L.length + '</span><span class="num">血 ' + Math.max(0, B.boss.hp) + '</span></div>' +
      (CFG.canAward && L.length ? '<div class="row" style="justify-content:center"><button class="btn gold" id="award">發經驗：參加的同學每人 +' + xp + '</button></div>' : '') +
      '<div class="row" style="justify-content:center"><button class="btn gold big" id="again">再打一場</button><button class="btn ghost big" id="close2">回白板</button></div></div>';
    document.body.appendChild(r);
    if (cls) for (var i = 0; i < 60; i++) { var c = document.createElement('span'); c.className = 'confetti'; c.style.left = Math.random() * 100 + '%'; c.style.background = ['#f2c14e', '#ff7a3d', '#47a3f0', '#5fbf5a', '#fff'][i % 5]; c.style.animationDuration = (2 + Math.random() * 2.5) + 's'; c.style.animationDelay = (Math.random() * 1.2) + 's'; document.body.appendChild(c); setTimeout(function () { this.remove(); }.bind(c), 5000); }
    $('#console').innerHTML = '<div class="chead"><h2 style="color:var(--gold-2)">戰鬥結束</h2></div>';
    if ($('#award')) $('#award').onclick = function () { var b = this; b.disabled = true; b.textContent = '已發送'; var pick = L.map(function (u) { return { seat: u.seat, mi: u.mi }; }); post({ t: 'cb-award', win: cls ? pick : [], lose: cls ? [] : pick, draw: false }); };
    $('#again').onclick = function () { r.remove(); B.army = {}; grid.innerHTML = ''; if (B.spr) sprPlay('idle'); lobby(); };
    $('#close2').onclick = function () { post({ t: 'cb-close' }); };
  }

  window.__boss = { B: B, P: P, sAnswer: sAnswer, tAnswer: tAnswer, bossAttack: bossAttack, accOf: accOf, mulOf: mulOf, begin: begin, finish: finish };
  lobby();
}
