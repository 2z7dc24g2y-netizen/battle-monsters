/* 選題記憶：出過的題記在帳號裡（學生對戰記在學生、白板對戰記在班級），換一台平板也記得。
 * 順序：答錯待複習（隔幾場回來，最多每 5 題插 1 題）→ 沒出過的最常考 → 沒出過的次常考 → 其他沒出過的；整池輪完才重來。
 * 讀不到記憶時 pick() 回傳 null，各遊戲自動用原本的抽法。作者：辛巴王 */
(function () {
  'use strict';
  var M = null, args = null, dirty = false, timer = 0, GAP = 2, seq = 0;
  function api(a, p) { return window.fbCall(a, p); }
  function decode(v) {
    var m = { seen: {}, wrong: {}, n: 0, k: 0 };
    if (v) {
      String(v.s || '').split(' ').forEach(function (id) { if (id) m.seen[id] = 1; });
      String(v.w || '').split(' ').forEach(function (x) { var i = x.lastIndexOf(':'); if (i > 0) m.wrong[x.slice(0, i)] = Number(x.slice(i + 1)) || 0; });
      m.n = Number(v.n) || 0;
    }
    return m;
  }
  function encode(m) {
    return { s: Object.keys(m.seen).join(' '), n: m.n, w: Object.keys(m.wrong).slice(-150).map(function (id) { return id + ':' + m.wrong[id]; }).join(' ') };
  }
  function flush() {
    clearTimeout(timer); timer = 0;
    if (!M || !args || !dirty) return Promise.resolve();
    dirty = false;
    return Promise.resolve(api('qMemSet', Object.assign({}, args, { mem: encode(M) }))).catch(function () { dirty = true; });
  }
  function touch() { dirty = true; if (!timer) timer = setTimeout(flush, 15000); }
  function tier(q) { var W = window.HOTW || {}; return W[String(q.id || '').split('-').slice(0, 2).join('-')] || 1; }
  function any(a) { return a[Math.floor(Math.random() * a.length)]; }
  window.QMEM = {
    /* who：學生 {code,seat,pin}；老師 {tok,code}。最多等 4 秒，失敗就不啟用 */
    begin: function (who) {
      var me = ++seq, prev = flush();
      M = null; args = null;
      if (!who || !who.code || !window.fbCall) return Promise.resolve();
      var load = prev.then(function () { return api('qMemGet', who); }).then(function (v) {
        if (me !== seq) return;
        M = decode(v); M.n++; args = who; dirty = true;
      }).catch(function () {});
      return Promise.race([load, new Promise(function (r) { setTimeout(r, 4000); })]);
    },
    end: function () { var p = flush(); return p; },
    pick: function (pool) {
      if (!M || !pool || !pool.length) return null;
      var q = null;
      M.k++;
      if (M.k % 5 === 0) {
        var due = pool.filter(function (x) { return M.wrong[x.id] !== undefined && M.wrong[x.id] <= M.n; });
        if (due.length) { q = any(due); delete M.wrong[q.id]; }
      }
      if (!q) {
        var fresh = pool.filter(function (x) { return !M.seen[x.id]; });
        if (!fresh.length) { pool.forEach(function (x) { delete M.seen[x.id]; }); fresh = pool; }
        var top = 0; fresh.forEach(function (x) { top = Math.max(top, tier(x)); });
        q = any(fresh.filter(function (x) { return tier(x) === top; }));
      }
      M.seen[q.id] = 1; touch();
      return q;
    },
    wrong: function (id) { if (M && id) { M.wrong[id] = M.n + GAP; touch(); } }
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
})();
