/* 自然科學島 × 對戰吧！理化獸：學校網站版的登入與存檔同步
 * - 用老師給的「班級代碼、座號、PIN」登入（和對戰吧同一組）
 * - 島上的進度（sciIsles.*）定時上傳到老師的 Google 試算表，換電腦登入就能接著玩
 * - 島上新答對的題目、做完的實驗、蓋到的印章，會換成班上理化獸的經驗（每天有上限）
 * 作者：辛巴王 */
(function () {
  'use strict';
  var API = window.HATCH_API;
  var LOCAL = (!API && window.HATCH_DEMO && typeof window.runApi_ === 'function' && window.DemoStore) || !!window.HATCH_FB;
  var AK = 'sciHatch.auth', OK = 'sciHatch.owner', SK = 'sciHatch.sent';
  var SKIP = /^sciIsles\.(sound|sideMin|season|tod|lastIsle|lastBackup|P\.snd)$/;
  var ISLE = /^sciIsles\.([A-OQ-Z]\.)?v1$/;
  var page = window.SCI_PAGE || 'isle';
  /* 只有被自己網站的頁面嵌進去（例如競技島的面板）才算在框架裡；被別的網站包住時照常運作 */
  var inFrame = false; try { inFrame = window.parent !== window && window.parent.location.host === location.host && !!window.parent.document; } catch (e) { inFrame = false; }

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  /* 衣服（avatar）換了就記下時間，換裝置合併時「最後換的那份」才贏，不會被另一台的舊款蓋掉 */
  try {
    if (!Storage.prototype.__shxAv) {
      var origSet = Storage.prototype.setItem; Storage.prototype.__shxAv = 1;
      Storage.prototype.setItem = function (k, v) {
        var old = null; if (k === 'sciIsles.avatar') { try { old = this.getItem(k); } catch (e) {} }
        origSet.call(this, k, v);
        if (!window.__shxNoStamp && k === 'sciIsles.avatar' && old !== String(v)) { try { origSet.call(this, 'sciIsles.avT', String(Date.now())); } catch (e) {} }
      };
    }
  } catch (e) {}
  function auth() { try { var a = JSON.parse(ls(AK) || 'null'); return a && a.code && a.seat && a.pin ? a : null; } catch (e) { return null; } }
  function who(a) { return a ? a.code + '-' + a.seat : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function call(action, payload, keep) {
    if (window.HATCH_FB && window.fbCall) return window.fbCall(action, payload);
    if (LOCAL) return new Promise(function (ok, no) { setTimeout(function () { var r = JSON.parse(window.runApi_(window.DemoStore, action, payload)); if (r.ok) ok(r.data); else no(new Error(r.error)); }, 120); });
    if (!API) return Promise.reject(new Error('還沒設定伺服器網址（config.js）'));
    return fetch(API, { method: 'POST', keepalive: !!keep, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, payload: payload }) })
      .then(function (r) { return r.text(); })
      .then(function (t) { var r = JSON.parse(t); if (!r.ok) throw new Error(r.error); return r.data; }, function (e) { throw e && e.message && e.message !== 'Failed to fetch' ? e : new Error('連線失敗，請檢查網路。'); });
  }

  /* ---------- 本機存檔 ---------- */
  function keys() { var o = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('sciIsles.') === 0 && !SKIP.test(k)) o.push(k); } } catch (e) {} return o.sort(); }
  /* 外連小遊戲（色塊對決、AR 投手…）：把它們自己的存檔鍵打包成 sciIsles.x.<id>，跟著帳號一起存雲端 */
  var EXT = window.SCI_EXT && window.SCI_EXT.id ? window.SCI_EXT : null, XK = EXT ? 'sciIsles.x.' + EXT.id : '';
  function packExt() {
    if (!EXT) return;
    var cur = {}, any = false; EXT.keys.forEach(function (k) { var v = ls(k); if (v != null) { cur[k] = v; any = true; } });
    var old = J(ls(XK)), oldV = old.v || {};
    if (!any && !old.t) return;
    if (JSON.stringify(cur) === JSON.stringify(oldV)) return;
    ls(XK, JSON.stringify({ t: Date.now(), v: cur }));
  }
  function unpackExt() {
    if (!EXT) return false;
    var b = J(ls(XK)), v = b.v, ch = false; if (!v) return false;
    EXT.keys.forEach(function (k) { var x = ls(k); if (v[k] != null && x !== v[k]) { ls(k, v[k]); ch = true; } else if (v[k] == null && x != null && b.t) { /* 雲端沒有這項：保留本機 */ } });
    return ch;
  }
  function snap() { packExt(); var d = {}; keys().forEach(function (k) { var v = ls(k); if (v != null) d[k] = v; }); return d; }
  function clearLocal() { keys().forEach(function (k) { ls(k, null); }); ls(SK, null); }
  function J(s) { try { return JSON.parse(s) || {}; } catch (e) { return {}; } }
  function union(a, b) { var o = {}; [b, a].forEach(function (x) { if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { if (x[k] && (!o[k] || typeof x[k] === 'object')) o[k] = x[k]; }); }); return o; }
  function scoreP(p) { return (p.bxp || 0) + (p.mons || []).reduce(function (s, m) { return s + (m.xp || 0) + 20; }, 0) + Object.keys(p.clear || {}).length * 50 + (p.battles || 0); }
  /* 同一個人在兩台裝置都玩過：島的進度取聯集，其他取進度較多的一份 */
  /* 錯題本合併：同一題留最後答錯的那次；在任一台「重做答對」移除過的，不會被別台的舊資料帶回來 */
  function wbMerge(a, b) {
    var m = {}, rm = {}, now = Date.now();
    [a, b].forEach(function (x) { var r = (x && x.rm) || {}; Object.keys(r).forEach(function (k) { if (now - r[k] < 5184e6) rm[k] = Math.max(rm[k] || 0, Number(r[k]) || 0); }); });
    [a, b].forEach(function (x) { ((x && x.l) || []).forEach(function (q) { if (!q || !q.id || (rm[q.id] || 0) >= (q.t || 0)) return; var o = m[q.id]; if (!o || (q.t || 0) > (o.t || 0)) m[q.id] = o ? Object.assign({}, q, { n: Math.max(q.n || 1, o.n || 1) }) : q; }); });
    return { l: Object.keys(m).map(function (k) { return m[k]; }).sort(function (p, q) { return (q.t || 0) - (p.t || 0); }).slice(0, 150), rm: rm };
  }
  /* ---------- 錯題本（存在學生帳號，跟著科學島進度一起同步） ---------- */
  var WK = 'sciIsles.wb', wbT = 0;
  function wbOk() { var a = auth(); return !!a && ls(OK) === who(a); }
  function wbGet() { var x = J(ls(WK)); return { l: Array.isArray(x.l) ? x.l : [], rm: x.rm || {} }; }
  function wbPut(x) { ls(WK, JSON.stringify(x)); clearTimeout(wbT); wbT = setTimeout(function () { try { push(); } catch (e) {} }, 6000); }
  function wbHash(t) { var h = 5381; t = String(t); for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return 'h' + h.toString(36); }
  window.SciWB = {
    ok: wbOk,
    list: function () { return wbOk() ? wbGet().l : []; },
    /* q：{ id, stem, A, B, C, D, answer, explanation, isl, image }，g：哪個遊戲 */
    add: function (list, g) {
      if (!wbOk() || !Array.isArray(list)) return 0;
      var x = wbGet(), now = Date.now(), n = 0;
      list.forEach(function (q) {
        if (!q || !q.stem || !q.answer) return;
        var stem = String(q.stem).slice(0, 600), id = String(q.id || wbHash(stem + '|' + q.A + '|' + q.B)), img = typeof q.image === 'string' ? q.image : '', old = null;
        x.l = x.l.filter(function (o) { if (o.id === id || (o.stem === stem && o.A === String(q.A == null ? '' : q.A))) { old = old || o; return false; } return true; });
        if (old) id = old.id;
        var e = { id: id, stem: stem, A: String(q.A == null ? '' : q.A), B: String(q.B == null ? '' : q.B), C: String(q.C == null ? '' : q.C), D: String(q.D == null ? '' : q.D), answer: String(q.answer).trim().toUpperCase(), explanation: String(q.explanation || '').slice(0, 300), isl: String(q.isl || ''), g: g || q.g || '', t: q.t || now, n: old ? (old.n || 1) + 1 : 1 };
        if (img) { if (img.length <= 1500) e.image = img; else e.im = 1; }   /* 大張附圖不存，打開時再從題庫拿 */
        x.l.unshift(e); n++;
      });
      if (n) wbPut(wbMerge(x, null)); return n;
    },
    done: function (id) { if (!wbOk()) return; var x = wbGet(); x.rm[id] = Date.now(); x.l = x.l.filter(function (o) { return o.id !== id; }); wbPut(x); },
    /* 先存再拿：打開錯題本時叫一次，就會有別台裝置收的題 */
    sync: function () { var a = auth(); if (!a) return Promise.resolve(); return Promise.resolve(push()).then(function () { return pull(a); }); }
  };
  function mergeKey(k, loc, srv) {
    if (loc == null) return srv;
    if (k === 'sciIsles.wb') return JSON.stringify(wbMerge(J(loc), J(srv)));
    if (ISLE.test(k)) {
      var a = J(loc), b = J(srv);
      ['answered', 'labs', 'stamps', 'visited'].forEach(function (f) { if (a[f] || b[f]) a[f] = union(a[f], b[f]); });
      if (b.lamp) a.lamp = b.lamp;
      return JSON.stringify(a);
    }
    if (/^sciIsles\.x\./.test(k)) return (Number(J(srv).t) || 0) > (Number(J(loc).t) || 0) ? srv : loc;   /* 外連小遊戲：留時間比較新的一份 */
    if (k === 'sciIsles.avT') return String(Math.max(Number(loc) || 0, Number(srv) || 0));
    if (k === 'sciIsles.gearq') { var gl = J(loc), gr = J(srv), go = {}; Object.keys(gl).concat(Object.keys(gr)).forEach(function (x) { go[x] = Math.max(+gl[x] || 1, +gr[x] || 1); }); return JSON.stringify(go); }
    if (k === 'sciIsles.wuxia') {   /* 紙上武林：兩台都玩過，取進度比較多的一份 */
      var wl = J(loc), wr = J(srv), sc = function (o) { return (o.lv || 0) * 1e6 + Object.keys(o.clear || {}).length * 1e3 + Object.keys(o.cards || {}).length * 10 + (o.exp || 0) / 100; };
      return sc(wr) > sc(wl) ? srv : loc;
    }
    if (k === 'sciIsles.ironlab') {   /* Iron Lab 健身紀錄：在 Iron Lab 頁面用它自己的合併（取聯集）；其他頁面留時間比較新的一份 */
      if (window.IL_MERGE) { try { return window.IL_MERGE(loc, srv); } catch (e) {} }
      return (Number(J(srv).t) || 0) > (Number(J(loc).t) || 0) ? srv : loc;
    }
    if (k === 'sciIsles.fairy') {   /* 童話勇者大戰無知獸：兩台都玩過，取進度比較多的一份 */
      /* 最後按「立即同步」的那台為主；同一次同步之後，留最後存檔的那份；都沒有時間記錄（舊存檔）才比進度 */
      var fr = function (o) { return [Number(o.pinT) || 0, Number(o.t) || 0, (o.level | 0) * 1e6 + (o.stars || []).reduce(function (x, y) { return x + (y | 0); }, 0) * 1e3 + (o.xp | 0)]; }, A = fr(J(srv)), B = fr(J(loc));
      for (var q = 0; q < 3; q++) { if (A[q] !== B[q]) return A[q] > B[q] ? srv : loc; }
      return loc;
    }
    if (k === 'sciIsles.P.v1') return scoreP(J(srv)) > scoreP(J(loc)) ? srv : loc;
    if (k === 'sciIsles.cap.v1') {
      var L = J(loc), R = J(srv), base = Object.keys(R.a || {}).length > Object.keys(L.a || {}).length ? R : L;
      /* 連續天數、最高紀錄、成就、今天的每日任務：兩邊都看，取比較好的，不跟著答題數整包被蓋掉 */
      var sl = L.st || {}, sr = R.st || {}, top = (sr.last || -1) > (sl.last || -1) ? sr : (sl.last || -1) > (sr.last || -1) ? sl : ((sr.n || 0) > (sl.n || 0) ? sr : sl);
      base.st = { n: top.n || 0, last: top.last == null ? -1 : top.last, best: Math.max(sl.best || 0, sr.best || 0), tot: Math.max(sl.tot || 0, sr.tot || 0) };
      base.ach = union(L.ach, R.ach);
      var dl = L.d, dr = R.d;
      if (dl && dr) base.d = dl.day !== dr.day ? (dl.day > dr.day ? dl : dr) : (dr.done && !dl.done ? dr : dl.done && !dr.done ? dl : (Object.keys(dr.c || {}).reduce(function (s, x) { return s + dr.c[x]; }, 0) > Object.keys(dl.c || {}).reduce(function (s, x) { return s + dl.c[x]; }, 0) ? dr : dl));
      else base.d = dl || dr || null;
      return JSON.stringify(base);
    }
    return loc;
  }
  /* 學校版只有一套理化獸：把對戰吧的隊伍放進競技島的存檔（領養、注入在學校版關閉） */
  function keepServer(r) {
    if (r && r.team) ls('sciHatch.team', JSON.stringify(r.team));
    if (r && (r.isle || r.cap)) ls('sciHatch.isle', JSON.stringify(r.isle || { today: r.todayXp, cap: r.cap, left: r.left }));
    if (r && r.left != null) { var I = J(ls('sciHatch.isle')); I.left = r.left; ls('sciHatch.isle', JSON.stringify(I)); }
  }
  function mirror() {
    var a = auth(); if (!a || ls(OK) !== who(a)) return;
    var team; try { team = JSON.parse(ls('sciHatch.team') || 'null'); } catch (e) { team = null; }
    if (!Array.isArray(team)) return;
    var need = function (l) { return 30 + l * 15; }, at = function (L) { var s = 0; for (var l = 1; l < L; l++) s += need(l); return s; };
    var P = J(ls('sciIsles.P.v1')), was = JSON.stringify(P.mons || []);
    P.mons = team.map(function (m, i) { var L = Math.max(1, Math.min(40, m.lv | 0)); return { id: i + 1, el: m.el, xp: at(L) + Math.floor((m.frac || 0) * need(L)), born: 0, ci: m.ci == null ? i : m.ci, ox: m.ox | 0, sc: m.sc | 0, row: m.row || '' }; });
    if (JSON.stringify(P.mons) === was) return;
    if (!P.clear) { P.spent = 0; P.bxp = P.bxp || 0; P.clear = {}; P.day = { d: '', n: 0 }; P.wins = 0; P.battles = 0; }
    P.nid = P.mons.length + 1; P.t = Date.now();
    ls('sciIsles.P.v1', JSON.stringify(P));
  }
  /* 從伺服器拿回存檔寫進這台裝置；回傳有沒有改到東西 */
  function pull(a) {
    return call('isleLoad', a).then(function (r) {
      var srv = r.data ? J(r.data) : {}, changed = false, mine = ls(OK) === who(a);
      /* 伺服器上還是拆島前的舊存檔：先拆開搬到新的島 */
      if (window.SPLIT) SPLIT.fixAll(srv);
      var avSrv = (Number(srv['sciIsles.avT']) || 0) >= (Number(ls('sciIsles.avT')) || 0);   // 沒有時間記錄的舊存檔：以雲端為準
      if (!mine) { clearLocal(); ls(OK, who(a)); changed = true; }
      Object.keys(srv).forEach(function (k) {
        if (k.indexOf('sciIsles.') !== 0 || SKIP.test(k)) return;
        window.__shxNoStamp = 1;
        var loc = ls(k), v = mine ? (k === 'sciIsles.avatar' ? (avSrv ? srv[k] : loc) : mergeKey(k, loc, srv[k])) : srv[k];
        if (v !== loc) { ls(k, v); changed = true; }
        window.__shxNoStamp = 0;
      });
      keepServer(r); mirror();
      if (r.me) { var x = auth(); if (x) { x.name = r.me.name; x.cls = r.me.clsName; ls(AK, JSON.stringify(x)); } }
      return changed;
    });
  }
  var busy = false, pushFail = false;
  function push(keep) {
    var a = auth(); if (!a || busy || ls(OK) !== who(a)) return Promise.resolve(null);
    var data = JSON.stringify(snap());
    if (data === ls(SK) || data === '{}') return Promise.resolve(null);
    busy = true;
    return call('isleSave', { code: a.code, seat: a.seat, pin: a.pin, data: data }, keep && data.length < 60000).then(function (r) {
      ls(SK, data); busy = false; pushFail = false; keepServer(r); mirror();
      if (r && (r.xp > 0 || r.hatch > 0)) gain(r);
      if (r && r.mission && r.mission.finished) misDone(r.mission);
      return r;
    }, function (e) { busy = false; pushFail = true; return null; });
  }
  /* 「同步」按鈕：先把這台的進度存上雲端，再把別台的新進度拉下來，換裝置前按一下 */
  function syncNow(btn) {
    var a = auth(); if (!a || btn.disabled) return;
    btn.disabled = true; btn.textContent = '同步中…'; pushFail = false;
    Promise.resolve(push()).then(function () { return pull(a); }).then(function (ch) {
      if (pushFail) throw new Error('push');
      btn.textContent = '✓ 已同步'; if (btn.parentNode && btn.parentNode.id === 'shx-mini') btn.parentNode.style.opacity = '.95';
      toast(ch ? '已同步！有別台裝置的新進度，頁面會重新整理' : '已同步：這台和雲端的進度一樣新', 2600);
      var ux = unpackExt(); if (ux) ch = true;
      if (ch) setTimeout(function () { location.reload(); }, 1400);
    }).catch(function () { btn.textContent = '同步失敗'; toast('同步失敗，請確認網路，再按一次「同步」', 3600); })
      .then(function () { setTimeout(function () { btn.disabled = false; btn.textContent = btn.getAttribute('data-l') || '同步'; if (btn.parentNode && btn.parentNode.id === 'shx-mini' && btn.getAttribute('data-l')) btn.parentNode.style.opacity = '.4'; }, 2600); });
  }

  window.shxSyncNow = syncNow;   /* 讓遊戲自己的「立即同步」按鈕也能用 */
  /* ---------- 小提示 ---------- */
  var CSS = '.shx{position:fixed;z-index:9000;font:600 14px/1.4 system-ui,-apple-system,"PingFang TC","Microsoft JhengHei",sans-serif;color:#3b302a}' +
    '.shx-chip{top:calc(10px + env(safe-area-inset-top,0px));right:10px;display:flex;align-items:center;gap:6px;background:rgba(255,250,243,.95);border-radius:999px;padding:5px 6px 5px 12px;box-shadow:0 4px 14px rgba(59,48,42,.18)}' +
    '.shx-chip.hb{top:auto;right:auto;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:5px}.shx-chip.hb .nm{display:none}.shx-chip b{font-weight:800}.shx-chip button,.shx-chip a{all:unset;cursor:pointer;padding:6px 11px;border-radius:999px;font-weight:800;font-size:13px}' +
    '.shx-chip .h{background:#3f9a55;color:#fff}.shx-chip .o{background:#efe6d8}.shx-chip button:focus-visible,.shx-chip a:focus-visible{outline:3px solid #47a3f0}' +
    '.shx-toast{left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:#3b302a;color:#fff;border-radius:14px;padding:10px 16px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:min(92vw,420px);text-align:center;transition:opacity .4s}' +
    '.shx-back{inset:0;background:rgba(30,24,20,.55);display:grid;place-items:center;padding:16px}' +
    '.shx-box{background:#fffaf3;border-radius:22px;padding:22px 20px;width:min(100%,360px);box-shadow:0 20px 50px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:12px}' +
    '.shx-box h2{margin:0;font-size:22px}.shx-box p{margin:0;color:#7a6c62;font-weight:500;font-size:13.5px}' +
    '.shx-box label{display:flex;flex-direction:column;gap:4px;font-size:13px}.shx-box input{font:700 18px system-ui;padding:10px 12px;border-radius:12px;border:2px solid #e3d6c3;background:#fff;color:#3b302a;width:100%;box-sizing:border-box}' +
    '.shx-box input:focus{outline:none;border-color:#e08a2e}.shx-row{display:flex;gap:10px}.shx-row label{flex:1}' +
    '.shx-go{all:unset;cursor:pointer;text-align:center;background:#e08a2e;color:#fff;font-weight:800;font-size:17px;padding:12px;border-radius:14px}.shx-go[disabled]{opacity:.6}' +
    '.shx-err{color:#c0392b;font-size:13.5px;min-height:1.2em}@media (max-width:520px){.shx-chip .nm{display:none}.shx-chip:not(.hb){top:auto;bottom:calc(12px + env(safe-area-inset-bottom,0px))}}';
  function style() { if (document.getElementById('shx-css')) return; var s = document.createElement('style'); s.id = 'shx-css'; s.textContent = CSS; document.head.appendChild(s); }
  function toast(html, ms) {
    style(); var t = document.createElement('div'); t.className = 'shx shx-toast'; t.innerHTML = html; document.body.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 450); }, ms || 3200);
  }
  function gain(r) {
    var bits = [];
    if (r.xp > 0) bits.push('經驗 +' + r.xp);
    if (r.hatch > 0) bits.push('蛋孵化 +' + r.hatch + '%');
    toast('科學島練功：理化獸' + bits.join('、') + (r.levelUps ? '，升級了！' : '') + (r.left > 0 ? '<br><small>今天已換滿 ' + r.cap + ' 經驗，剩下的明天再領</small>' : ''), 4200);
  }

  /* 課堂任務（參觀科學島）完成 */
  function misDone(g) {
    var w = g.reward || {}, txt = w.kind === 'hatch' ? '蛋孵化 +' + w.amount + '%' : '經驗 +' + w.amount;
    setTimeout(function () { toast('<b>課堂任務完成！</b>理化獸獲得 ' + txt + '<br><small>回到對戰吧的研究室就能看到</small>', 5200); }, 1500);
  }

  /* 科學島上的小名牌：回到對戰吧（學生從對戰吧登入、登出） */
  function chip() {
    style(); var a = auth(); if (!a) return;
    var c = document.getElementById('shx-chip') || document.createElement('div');
    c.className = 'shx shx-chip'; c.id = 'shx-chip';
    c.innerHTML = '<span class="nm"><b>' + esc(a.seat) + ' 號</b>' + (a.name ? ' ' + esc(a.name) : '') + '</span><button type="button" class="o" id="shx-sync" title="把這台的進度存上雲端、拿回別台的新進度">同步</button><a href="index.html" class="h">回我的理化獸</a>';
    document.body.appendChild(c);
    var sb = document.getElementById('shx-sync'); if (sb) sb.onclick = function () { syncNow(sb); };
  }

  /* ---------- 課堂任務限制 ----------
   * 老師的「本節任務」選了主題島時，任務時間內學生只能逛指定的島和理化獸競技島（P、P-hub、P-battle）。
   * 從航海圖、島上的連結過去都會擋；直接打開別的島，畫面會被蓋住，只能選要去哪裡。時間到自動解除。
   * 老師沒開任務（或任務不是參觀科學島）就不限制。任務資料存一份在這台裝置，頁面一打開就能判斷。 */
  var MK = 'sciHatch.mis';
  function pageIsle(href) {
    var f = String(href || '').split('#')[0].split('?')[0].split('/').pop();
    var m = /^([A-Z])(p|-[a-z]+)?\.html$/.exec(f); return m ? m[1] : '';
  }
  function misGet() {
    try { var m = JSON.parse(ls(MK) || 'null'); return m && m.ends > Date.now() && m.isles && m.isles.length ? m : null; } catch (e) { return null; }
  }
  function setMission(m) {
    if (m && m.type === 'isle' && m.ends > Date.now()) {
      var isles = [], nm = {};
      (m.targets || [{ isle: m.isle, name: m.where || '' }]).forEach(function (t) {
        if (!t.isle) return; if (isles.indexOf(t.isle) < 0) isles.push(t.isle);
        if (!nm[t.isle]) nm[t.isle] = String(t.name || '').split(/[・（]/)[0];
      });
      ls(MK, isles.length ? JSON.stringify({ id: m.id, title: m.title || '', ends: m.ends, isles: isles, nm: nm }) : null);
    } else ls(MK, null);
    guard();
  }
  function isleNm(L, m) { if (L === 'P') return '理化獸競技島'; var c = window.ISLE_CAT && window.ISLE_CAT[L]; return (c && c.n) || (m && m.nm && m.nm[L]) || (L + ' 島'); }
  function okIsle(L, m) { return !L || L === 'P' || m.isles.indexOf(L) >= 0; }
  function okList(m) { return m.isles.map(function (L) { return isleNm(L, m); }).concat(['理化獸競技島']).join('、'); }
  function left(m) { var s = Math.max(0, Math.round((m.ends - Date.now()) / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  var GCSS = '.shx-lock{inset:0;z-index:9500;background:rgba(20,16,14,.78);display:grid;place-items:center;padding:16px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}' +
    '.shx-lock .shx-box{width:min(100%,400px)}.shx-lock .lst{display:flex;flex-direction:column;gap:8px}.shx-lock .lst a{all:unset;cursor:pointer;text-align:center;font-weight:800;font-size:16px;padding:12px;border-radius:14px;background:#e08a2e;color:#fff}' +
    '.shx-lock .lst a.p{background:#3f9a55}.shx-lock .lst a.m{background:#efe6d8;color:#3b302a}.shx-lock .lst a:focus-visible{outline:3px solid #47a3f0}.shx-lock .clk{font-variant-numeric:tabular-nums;color:#e08a2e}' +
    '.shx-ban{top:calc(8px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);background:#3b302a;color:#fff;border-radius:14px;padding:8px 14px;max-width:min(94vw,560px);text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.25);font-size:13.5px}' +
    '.shx-ban .clk{font-variant-numeric:tabular-nums;color:#ffcf6b;margin-left:6px}';
  function gstyle() { style(); if (document.getElementById('shx-gcss')) return; var t = document.createElement('style'); t.id = 'shx-gcss'; t.textContent = GCSS; document.head.appendChild(t); }
  function drop(id) { var e = document.getElementById(id); if (e) e.remove(); }
  function guard() {
    clearTimeout(guard.t); clearInterval(guard.k);
    var m = misGet(), L = pageIsle(location.pathname);
    if (page === 'hatch' || page === 'ext' || inFrame || !auth() || !m) { drop('shx-lock'); drop('shx-ban'); return; }
    if (!document.body) { document.addEventListener('DOMContentLoaded', guard, { once: true }); return; }
    gstyle();
    if (page === 'isle' && !okIsle(L, m)) {
      drop('shx-ban');
      var b = document.getElementById('shx-lock');
      if (!b) { b = document.createElement('div'); b.id = 'shx-lock'; b.className = 'shx shx-lock'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); document.body.appendChild(b); }
      b.innerHTML = '<div class="shx-box"><h2>課堂任務進行中</h2>' +
        '<p>' + (m.title ? esc(m.title) + '：' : '') + '這節課只能去下面的島。剩下 <b class="clk">' + left(m) + '</b>，時間到就能自由逛。</p>' +
        '<div class="lst">' + m.isles.map(function (x) { return '<a href="' + x + '.html">' + esc(isleNm(x, m)) + '</a>'; }).join('') +
        '<a class="p" href="P.html">理化獸競技島</a><a class="m" href="index.html">回我的理化獸</a></div></div>';
      var f = b.querySelector('a'); if (f) try { f.focus(); } catch (e) {}
    } else {
      drop('shx-lock');
      if (page === 'map') {
        var n = document.getElementById('shx-ban') || document.createElement('div');
        n.id = 'shx-ban'; n.className = 'shx shx-ban';
        n.innerHTML = '課堂任務：這節課只能去 ' + esc(okList(m)) + '<span class="clk">' + left(m) + '</span>';
        if (!n.parentNode) document.body.appendChild(n);
      }
    }
    guard.k = setInterval(function () { var c = document.querySelectorAll('.shx-lock .clk,.shx-ban .clk'); for (var i = 0; i < c.length; i++) c[i].textContent = left(m); }, 1000);
    guard.t = setTimeout(guard, Math.max(1000, Math.min(60000, m.ends - Date.now() + 300)));
  }
  /* 點到不能去的島：不跳過去，提示可以去哪裡 */
  document.addEventListener('click', function (e) {
    if (page === 'hatch' || page === 'ext' || inFrame || !auth()) return;
    var m = misGet(); if (!m) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var L = pageIsle(a.getAttribute('href')); if (okIsle(L, m)) return;
    e.preventDefault(); e.stopPropagation();
    toast('課堂任務進行中，這節課只能去：' + esc(okList(m)), 3800);
  }, true);

  /* ---------- 對外 ---------- */
  function setAuth(x, name) {
    var old = auth(), prev = old && who(old) !== who(x) ? push() : Promise.resolve();
    return prev.then(function () { return call('isleLoad', x); }).then(function () {
      if (name) x.name = name;
      ls(AK, JSON.stringify(x)); return pull(x).then(function (c) { push(); return c; });   /* 上次沒存成功、留在這台的進度，登入後補存 */
    });
  }
  /* 確定存好才算數：有別的存檔正在送就等它；15 秒沒回應或失敗都回報（進度還在這台） */
  function save() {
    var work = (function go() {
      if (busy) return new Promise(function (ok) { setTimeout(ok, 200); }).then(go);
      pushFail = false;
      return Promise.resolve(push()).then(function () { if (pushFail) throw new Error('save'); });
    })();
    return new Promise(function (ok, no) { var t = setTimeout(function () { busy = false; no(new Error('timeout')); }, 15000); work.then(function () { clearTimeout(t); ok(); }, function (e) { clearTimeout(t); no(e); }); });
  }
  /* 登出：存好才清掉這台的資料；存不上去就不登出（回報失敗，由畫面問學生）。
   * keep＝存不上去仍要離開：只登出，進度留在這台，同一位同學下次在這台登入會接回去並補存；換別人登入才會清掉 */
  function logout(keep) {
    if (keep) { ls(MK, null); ls(AK, null); return Promise.resolve(); }
    return save().then(function () { ls(MK, null); clearLocal(); ls(OK, null); ls(AK, null); });
  }
  if ((API || LOCAL) && !inFrame) mirror();
  /* 滿級的理化獸換屬性：在伺服器扣經驗、換屬性，再把新的隊伍拉回島上的存檔 */
  function swapEl(ci, el) {
    var a = auth(); if (!a) return Promise.reject(new Error('請先登入。'));
    return call('swapEl', { code: a.code, seat: a.seat, pin: a.pin, i: ci, element: el }).then(function (r) {
      return pull(a).then(function () { return r; }, function () { return r; });
    });
  }
  window.SciSync = { swapEl: swapEl, mirror: mirror, auth: auth, setAuth: setAuth, logout: logout, push: push, pull: pull, setMission: setMission };

  if ((!API && !LOCAL) || inFrame) return;
  function boot() {
    if (page === 'ext') { bootExt(); return; }
    if (page === 'hatch') return;
    var a = auth();
    /* 沒登入就回對戰吧登入 */
    if (!a) { location.replace('index.html'); return; }
    guard();
    if (page === 'map') {
      chip();
      /* 每次回到航海圖就把別台裝置的進度拉回來；有變動就重新整理一次 */
      pull(a).then(function (changed) {
        if (changed && !sessionStorage.getItem('shx-r')) { sessionStorage.setItem('shx-r', '1'); location.reload(); return; }
        sessionStorage.removeItem('shx-r'); push();
      }).catch(function (e) { if (/PIN|班級|沒有/.test(e.message)) { ls(AK, null); location.replace('index.html'); } });
    } else { push(); miniSync(); }
  }
  /* 外連小遊戲：沒登入也能玩；有登入就先拿雲端的進度，再存回去；左下角「☁ 存檔」一鍵存 */
  function bootExt() {
    style(); var c = document.createElement('div'); c.className = 'shx shx-chip hb'; c.id = 'shx-mini';
    c.innerHTML = '<button type="button" class="o" data-l="☁ 存檔" title="把這個遊戲的進度存到我的帳號">☁ 存檔</button>';
    document.body.appendChild(c); var b = c.firstChild;
    /* 小小半透明的雲，可以拖到不擋路的地方（位置會記住）；存檔時變成清楚的字 */
    c.style.cssText += ';opacity:.4;padding:3px;transition:opacity .2s;touch-action:none';
    b.style.cssText += ';padding:2px 7px;font-size:13px';
    var XP = 'shx-xpos', pos = null; try { pos = JSON.parse(localStorage.getItem(XP) || 'null'); } catch (e) {}
    function place(x, y) { x = Math.max(0, Math.min(innerWidth - 44, x)); y = Math.max(0, Math.min(innerHeight - 34, y)); c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.bottom = 'auto'; c.style.right = 'auto'; }
    if (pos) place(pos.x, pos.y);
    var drag = null, moved = false;
    c.addEventListener('pointerdown', function (e) { var r = c.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top }; moved = false; c.style.opacity = '.9'; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var r = c.getBoundingClientRect(); if (Math.abs(e.clientX - drag.dx - r.left) + Math.abs(e.clientY - drag.dy - r.top) > 4) moved = true; if (moved) place(e.clientX - drag.dx, e.clientY - drag.dy); });
    window.addEventListener('pointerup', function () { if (!drag) return; drag = null; c.style.opacity = '.4'; if (moved) { try { localStorage.setItem(XP, JSON.stringify({ x: parseInt(c.style.left) || 0, y: parseInt(c.style.top) || 0 })); } catch (e) {} } });
    b.onclick = function () { if (moved) { moved = false; return; } var a = auth(); if (!a) { toast('要先到「對戰吧」用自己的帳號登入，才能存檔<br><small><a href="' + (EXT.home || '../index.html') + '" style="color:#ffd27a">前往登入</a></small>', 4600); return; } syncNow(b); };
    var a = auth(); if (!a) return;
    pull(a).then(function (ch) {
      if (unpackExt() && !sessionStorage.getItem('shx-x-' + EXT.id)) { sessionStorage.setItem('shx-x-' + EXT.id, '1'); location.reload(); return; }
      sessionStorage.removeItem('shx-x-' + EXT.id); push();
    }).catch(function () {});
  }
  /* 島上頁面：左下角一顆小小的「同步」按鈕 */
  function miniSync() {
    if (page === 'battle' || document.getElementById('shx-mini') || document.getElementById('shx-chip')) return;
    style(); var c = document.createElement('div'); c.className = 'shx shx-chip hb'; c.id = 'shx-mini';
    c.innerHTML = '<button type="button" class="o" title="把這台的進度存上雲端、拿回別台的新進度">同步</button>';
    document.body.appendChild(c); var b = c.firstChild; b.onclick = function () { syncNow(b); };
  }
  /* 課堂監控：每分鐘回報在哪一座島、哪個單元，有沒有在操作（老師看板亮綠、黃、灰燈） */
  var lastAct = Date.now();
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { lastAct = Date.now(); }, { passive: true, capture: true }); });
  function whereIsle() {
    if (page === 'map') return '科學島航海圖';
    var w = (document.title || '自然科學島').trim();
    try { /* 島上頁面的全域變數：目前打開的單元 */
      if (typeof current !== 'undefined' && current >= 0 && typeof UNITS !== 'undefined' && UNITS[current]) w += ' ' + (current < 9 ? '0' : '') + (current + 1) + ' ' + (UNITS[current].short || '');
    } catch (e) {}
    return w.slice(0, 40);
  }
  /* 換頁旗標：要離開這一頁（換頁、重新整理）時記下來，回報時一起送，老師端就不會把換頁當成離開 */
  var pgAt = 0, navFirst = true;
  function navStart() { try { return performance.timeOrigin || (performance.timing && performance.timing.navigationStart) || 0; } catch (e) { return 0; } }
  window.addEventListener('beforeunload', function () { pgAt = Date.now(); });
  window.addEventListener('pagehide', function () { pgAt = Date.now(); beat(); });
  function beat() { var a = auth(); if (!a || page === 'hatch') return; var nv = navFirst ? navStart() : 0; navFirst = false; call('ping', { code: a.code, seat: a.seat, pin: a.pin, where: whereIsle(), act: Date.now() - lastAct, vis: !document.hidden, pg: pgAt && Date.now() - pgAt < 5000 ? 1 : 0, nav: nv }).then(function (r) { if (r) setMission(r.mission); if (r && r.misGain) misDone(r.misGain); }).catch(function () {}); }
  setTimeout(beat, 0); setInterval(beat, 60000);
  document.addEventListener('visibilitychange', beat);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  setInterval(function () { push(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) push(true); });
  window.addEventListener('pagehide', function () { push(true); });
})();
