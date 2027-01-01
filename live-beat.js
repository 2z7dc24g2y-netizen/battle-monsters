/* 課堂監控：讓沒有載入 sync.js 的遊戲頁（更多遊戲、色塊對決獨立頁等）也每分鐘回報一次。
 * 做法：在頁面裡放一個看不見的小框（live-ping.html）負責連線，本檔只回報「在哪個遊戲、最後操作時間、頁面是否可見」。
 * - 沒登入對戰吧（沒有班級座號）的裝置：什麼都不做。
 * - 被對戰吧首頁嵌進去玩的遊戲：首頁已經在回報，不重複。作者：辛巴王 */
(function () {
  'use strict';
  try { if (window.parent !== window && window.parent.location.host === location.host) return; } catch (e) {}
  function logged() { try { var a = JSON.parse(localStorage.getItem('sciHatch.auth') || 'null'); return !!(a && a.code && a.seat && a.pin); } catch (e) { return false; } }
  var EXAM = /\/exam\//.test(location.pathname);   // AI 學習診斷系統可以在自己的頁面登入：登入後才開始回報；老師的設定頁（#t）不回報
  if (EXAM ? location.hash === '#t' : !logged()) return;
  var cs = document.currentScript, base = ((cs && cs.src) || location.href).replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
  var NAMES = [[/\/fairy\/.*[?&]brawl=1/, '童話勇者大亂鬥'], [/\/exam\//, 'AI 學習診斷系統'], [/ironlab/, 'Iron Lab 健身紀錄'], [/planet-impact/, '星球撞擊實驗室'], [/population-ball/, '各國人口貢丸'], [/tactics/, '理化獸戰棋'], [/\/td\.html/, '理化獸塔防自走棋'], [/\/wuxia\//, '紙上武林・秘笈傳奇'], [/wuxia/, '武俠火柴人'], [/\/fairy\//, '童話勇者大戰無知獸'], [/simba/, '辛巴的後院'], [/chroma/, '光譜交響戰'], [/baseball/, '投手模擬訓練'], [/\/hub\//, '遊戲大廳'], [/color-clash/, '色塊對決（單獨開啟）'], [/boss/, '理化大魔王（單獨開啟）']];
  var where = (NAMES.filter(function (n) { return n[0].test(location.pathname + location.search); })[0] || [0, (document.title || '遊戲').trim()])[1];
  var last = Date.now(), fr = null, pgAt = 0, navFirst = true;
  function navStart() { try { return performance.timeOrigin || (performance.timing && performance.timing.navigationStart) || 0; } catch (e) { return 0; } }
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'mousedown'].forEach(function (ev) { document.addEventListener(ev, function () { last = Date.now(); }, { passive: true, capture: true }); });
  function send(now) { try { if (fr && fr.contentWindow) { fr.contentWindow.postMessage({ lv: 1, where: where, last: last, vis: !document.hidden, now: now ? 1 : 0, pg: pgAt && Date.now() - pgAt < 5000 ? 1 : 0, nav: navFirst ? navStart() : 0 }, location.origin); navFirst = false; } } catch (e) {} }
  function boot() {
    if (!logged()) { setTimeout(boot, 3000); return; }
    fr = document.createElement('iframe'); fr.src = base + 'live-ping.html?v=3'; fr.title = ''; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
    fr.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none;z-index:-1';
    fr.onload = function () { send(true); setInterval(function () { send(false); }, 30000); };
    document.body.appendChild(fr);
  }
  document.addEventListener('visibilitychange', function () { send(true); });
  window.addEventListener('beforeunload', function () { pgAt = Date.now(); });
  window.addEventListener('pagehide', function () { pgAt = Date.now(); send(true); });
  /* 遊戲頁一打開就開始回報（不等圖片音效載完），換頁回來才接得上 */
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
