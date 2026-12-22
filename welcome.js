/* 歡迎卡：還沒有理化獸的玩家，第一次打開首頁或島嶼時，提醒他去理化獸競技島的培育中心領養。作者：辛巴王
 * 領養後不再出現；按「先逛逛」三天後才再提醒。學校版（理化獸來自對戰吧）不顯示。 */
(function () {
  'use strict';
  if (/P(-hub|-battle)?\.html$/.test(location.pathname)) return;
  var SNOOZE = 'sciIsles.welcome', DAY = 864e5;
  function J(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
  function hasMon() { var p = J('sciIsles.P.v1'); return !!(p.mons && p.mons.length); }
  function snoozed() { try { var t = +localStorage.getItem(SNOOZE) || 0; return Date.now() - t < 3 * DAY; } catch (e) { return true; } }
  function school() { return !!(window.HATCH_API || window.HATCH_FB || window.HATCH_DEMO); }
  function go() {
    if (school() || hasMon() || snoozed() || document.getElementById('wlc')) return;
    var en = window.SCI_LANG === 'en', base = (function () { try { return document.querySelector('script[src*="welcome.js"]').src.replace(/[^\/]*$/, ''); } catch (e) { return ''; } })();
    var T = en ? {
      e: 'Welcome to Science Islands', h: 'Get your own Sci-Beast first',
      p: 'Every stamp you collect, lab you finish and question you get right turns into XP for your Sci-Beast. It levels up, evolves and battles island challengers with you.',
      s: 'Adopt one for free at the <b>Hatchery</b> on <b>Sci-Beast Arena Island</b> (up to 3).',
      a: 'Go adopt a Sci-Beast', b: 'Look around first'
    } : {
      e: '歡迎來到自然科學島', h: '先去領一隻自己的理化獸',
      p: '在島上集到的印章、做完的實驗、答對的題目，都會變成理化獸的經驗。牠會跟著你升級、進化，還能陪你挑戰島上的對手。',
      s: '到航海圖的<b>理化獸競技島</b>，在<b>培育中心</b>就能免費領養（最多 3 隻）。',
      a: '去競技島領理化獸', b: '先逛逛'
    };
    var css = document.createElement('style');
    css.textContent = '#wlc{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,28,34,.5)}' +
      '#wlc .bx{width:min(420px,100%);max-height:90vh;overflow:auto;background:#fffaf3;color:#2f2a26;border-radius:24px;padding:18px 18px 16px;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:wlcIn .35s cubic-bezier(.2,.8,.2,1)}' +
      '@keyframes wlcIn{from{transform:translateY(16px) scale(.97)}to{transform:none}}' +
      '#wlc .mons{display:flex;justify-content:center;align-items:flex-end;gap:4px;height:96px;margin:-4px 0 6px;background:radial-gradient(ellipse at 50% 88%,rgba(233,162,59,.28),transparent 62%)}' +
      '#wlc .mons img{height:84px;width:auto;image-rendering:pixelated;animation:wlcB 2.4s ease-in-out infinite}#wlc .mons img:nth-child(2){height:96px;animation-delay:-.8s}#wlc .mons img:nth-child(3){animation-delay:-1.6s}' +
      '@keyframes wlcB{50%{transform:translateY(-4px)}}' +
      '#wlc .ey{font:800 12px "Noto Sans TC",sans-serif;letter-spacing:.14em;color:#e2774a;text-align:center}' +
      '#wlc h3{margin:4px 0 8px;font:900 21px/1.35 "Noto Sans TC",sans-serif;text-align:center;text-wrap:balance}' +
      '#wlc p{margin:0 0 8px;font:15px/1.7 "Noto Sans TC",sans-serif;color:#5c4f46}#wlc p b{color:#2f2a26}' +
      '#wlc .row{display:flex;flex-direction:column;gap:8px;margin-top:12px}' +
      '#wlc button{border:0;border-radius:14px;min-height:48px;padding:10px 16px;font:800 16px "Noto Sans TC",sans-serif;cursor:pointer}' +
      '#wlc .pri{background:#173a4a;color:#fffaf3}#wlc .sec{background:transparent;color:#6f6359;box-shadow:inset 0 0 0 1.5px #e8dccb}' +
      '#wlc button:focus-visible{outline:3px solid #e2774a;outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){#wlc .bx,#wlc .mons img{animation:none}}';
    document.head.appendChild(css);
    var m = document.createElement('div'); m.id = 'wlc';
    m.innerHTML = '<div class="bx" role="dialog" aria-modal="true" aria-labelledby="wlcH"><div class="mons" aria-hidden="true">' +
      ['water1', 'fire1', 'wood1'].map(function (k) { return '<img src="' + base + 'stand/' + k + '.webp?v=1" alt="">'; }).join('') +
      '</div><div class="ey">' + T.e + '</div><h3 id="wlcH">' + T.h + '</h3><p>' + T.p + '</p><p>' + T.s + '</p>' +
      '<div class="row"><button class="pri" type="button" data-a="go">' + T.a + '</button><button class="sec" type="button" data-a="later">' + T.b + '</button></div></div>';
    document.body.appendChild(m);
    var close = function () { try { localStorage.setItem(SNOOZE, String(Date.now())); } catch (e) {} m.remove(); };
    m.querySelector('[data-a="go"]').onclick = function () { try { localStorage.setItem(SNOOZE, String(Date.now())); } catch (e) {} location.href = base + 'P.html#nursery'; };
    m.querySelector('[data-a="later"]').onclick = close;
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    addEventListener('keydown', function k(e) { if (e.key === 'Escape' && document.getElementById('wlc')) { close(); removeEventListener('keydown', k); } });
    setTimeout(function () { try { m.querySelector('.pri').focus({ preventScroll: true }); } catch (e) {} }, 50);
  }
  var start = function () { setTimeout(go, /index|map|\/$/.test(location.pathname) || !/[A-Z]\w*\.html$/.test(location.pathname) ? 1200 : 3000); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
