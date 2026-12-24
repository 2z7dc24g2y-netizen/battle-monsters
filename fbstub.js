/* Firebase 要用到才下載（不擋住頁面）。頁面照常呼叫 fbCall，第一次呼叫時才載入 Firebase 與遊戲資料層。 */
(function () {
  window.HATCH_FB = true;
  var P = null, B = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
  /* 子資料夾的頁面（例如 wuxia/、ironlab/）也要能載到根目錄的 fbconfig.js、hatch-fb.js：以這個檔案自己的位置為準 */
  var HERE = (function () { try { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, '') : ''; } catch (e) { return ''; } })();
  /* 載過的不重載；15 秒沒下載完就換一次重抓，再不行就回報（以前會一直等下去，畫面卡在「登入中」） */
  var OK = {};
  function ld(src) {
    if (OK[src]) return Promise.resolve();
    function once(u, ms) {
      return new Promise(function (ok, no) {
        var s = document.createElement('script'), t = setTimeout(function () { s.onload = s.onerror = null; s.remove(); no(); }, ms); s.src = u;
        s.onload = function () { clearTimeout(t); OK[src] = 1; ok(); };
        s.onerror = function () { clearTimeout(t); s.remove(); no(); };
        document.head.appendChild(s);
      });
    }
    return once(src, 15000).catch(function () { if (OK[src]) return; return once(src + (src.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now(), 15000); })
      .catch(function () { throw new Error('遊戲程式下載失敗，請檢查網路後再按一次。'); });
  }
  window.fbLoad = function () {
    if (P) return P;
    P = ld(B + 'app-compat.js').then(function () { return Promise.all([ld(B + 'auth-compat.js'), ld(B + 'database-compat.js')]); })
      .then(function () { return ld(HERE + 'fbconfig.js'); }).then(function () { return ld(HERE + 'hatch-fb.js?v=69'); });
    P.catch(function () { P = null; });
    return P;
  };
  var stub = function (a, p) {
    return window.fbLoad().then(function () {
      if (window.fbCall === stub) throw new Error('遊戲資料層載入失敗，請重新整理。');
      return window.fbCall(a, p);
    });
  };
  window.fbCall = stub;
  /* 首頁（孵化吧）一定會用到：畫面畫完、閒下來再預先載入 */
  /* SCI_NO_PRELOAD：不需要一打開就連線的頁面（例如 Iron Lab），要用時才載入，避免一直佔著 Firebase 連線 */
  if (/(^|\/)(index\.html)?$/.test(location.pathname) && !window.SCI_NO_PRELOAD) window.addEventListener('load', function () { setTimeout(function () { window.fbLoad().catch(function () {}); }, 400); });
})();
