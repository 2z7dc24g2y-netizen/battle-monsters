/* AI 學習診斷系統：把學生的錯題記錄存到對戰吧帳號（走 sync.js 的外連存檔 sciIsles.x.<id>，伺服器端會留時間比較新的一份）
 * 用法：<script src="../mockacct.js" data-id="mocksci" data-key="simba.mock115.v1"></script>，要放在 config.js、fbstub.js、sync.js 之前。
 * 不給 data-id（入口頁）時只整理本機記錄，不連線。同一台平板換人登入：上一個人的記錄先從這台清掉，再放回自己的。作者：辛巴王 */
(function () {
  'use strict';
  var ALL = { mocksci: 'simba.mock115.v1', mockmath: 'simba.mockmath115.v1' }, OW = 'simba.mock.owner';
  var cs = document.currentScript, ID = cs && cs.getAttribute('data-id'), KEY = ID && ALL[ID];
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function J(s) { try { return JSON.parse(s) || {}; } catch (e) { return {}; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var a = J(ls('sciHatch.auth')); a = a.code && a.seat && a.pin ? a : null;
  var me = a ? a.code + '-' + a.seat : '', was = ls(OW) || '';
  if (was !== me) {
    if (was) Object.keys(ALL).forEach(function (i) { ls(ALL[i], null); });
    ls(OW, me || null);
  }
  if (me && ls('sciHatch.owner') === me) Object.keys(ALL).forEach(function (i) {
    var v = J(ls('sciIsles.x.' + i)).v; if (v && v[ALL[i]] && ls(ALL[i]) == null) ls(ALL[i], v[ALL[i]]);
  });
  if (!KEY) return;

  window.SCI_PAGE = 'ext'; window.SCI_EXT = { id: ID, keys: [KEY], home: '../index.html' };
  var XK = 'sciIsles.x.' + ID, t = null, last = marks();
  function marks() { var s = J(ls(KEY)); return JSON.stringify([s.w || [], s.d || []]); }
  function saved() { var s = J(J(ls('sciHatch.sent'))[XK]).v, c = J(s && s[KEY]); return JSON.stringify([c.w || [], c.d || []]) === marks(); }
  function show(msg) {
    var e = document.getElementById('acct'); if (!e) return;
    e.innerHTML = a ? '<b>' + esc(a.seat) + ' 號' + (a.name ? ' ' + esc(a.name) : '') + '</b>　' + (msg || '錯題會存到你的對戰吧帳號，換裝置也看得到。')
      : '還沒登入對戰吧，記錄只存在這台裝置。<a href="../index.html" style="color:inherit;font-weight:700">登入</a>後才會存到帳號。';
  }
  /* 給老師看的精簡記錄：students/{班}/{座號}/ext/ex_<代號>m（格式見 exam/index.html） */
  var EX = { mocksci: 'ex_sci2m', mockmath: 'ex_math2m' }[ID], told = '';
  function tell() {
    var s = J(ls(KEY)), d = s.d || [], w = (s.w || []).filter(function (n) { return d.indexOf(n) < 0; }), v = { w: w.join('.'), d: d.join('.'), t: Date.now() }, k = v.w + '/' + v.d;
    if (k === told || (k === '/' && !told) || !window.firebase) return;
    try { firebase.app('stu').database().ref('students/' + a.code + '/' + a.seat + '/ext/' + EX).set(v).then(function () { told = k; }, function () {}); } catch (e) {}
  }
  function push() {
    if (!a || !window.SciSync) return;
    show('儲存中…');
    Promise.resolve(SciSync.push()).then(function () {
      if (saved()) tell();
      if (saved()) return show('錯題已存到你的對戰吧帳號，換裝置也看得到。');
      show('先記在這台裝置，連上網路會自動存到帳號。'); clearTimeout(t); t = setTimeout(push, 15000);
    });
  }
  /* 頁面每次存檔都會叫這個；只有錯題、弄懂的題目有變才上傳 */
  window.ACCT = { touch: function () {
    var m = marks(); if (m === last) return; last = m; if (!a) return;
    if (ls('sciHatch.owner') === me) { var v = {}; v[KEY] = ls(KEY); ls(XK, JSON.stringify({ t: Date.now(), v: v })); }
    clearTimeout(t); t = setTimeout(push, 1200);
  } };
  var css = document.createElement('style'); css.textContent = '#shx-mini{display:none!important}'; document.head.appendChild(css);
  document.addEventListener('DOMContentLoaded', function () { show(); });
})();
