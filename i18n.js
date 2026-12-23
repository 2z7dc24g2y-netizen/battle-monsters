/* 自然科學島 中文／English 切換（作者：辛巴王）
 * 遊戲程式本身不改：選英文時，畫面上出現的每一段中文（網頁文字、按鈕提示、canvas 上畫的字）
 * 都照 i18n-en.js 的對照表換成英文。進度和題目代號不變，中英文共用同一份存檔。
 * 放在 <head> 最前面（一般 script，不要 defer）。 */
(function () {
  'use strict';
  var KEY = 'sciIsles.lang', LANG = 'zh';
  try { LANG = localStorage.getItem(KEY) || 'zh'; } catch (e) {}
  if (/[?&]lang=en/.test(location.search)) LANG = 'en';
  if (/[?&]lang=zh/.test(location.search)) LANG = 'zh';
  var BASE = (function () { try { return document.currentScript.src.replace(/[^\/]*$/, ''); } catch (e) { return ''; } })();
  window.SCI_LANG = LANG;
  window.SCI_SET_LANG = function (l) { try { localStorage.setItem(KEY, l); } catch (e) {} location.reload(); };
  addButton();
  if (LANG !== 'en') return;
  document.documentElement.lang = 'en';
  /* 對照表要在畫面出來前到位：用一般 script 同步載入 */
  document.write('<script src="' + BASE + 'i18n-en.js?v=3"><\/script>');
  document.write('<script>window.SCI_I18N_START&&SCI_I18N_START()<\/script>');

  var CJK = /[\u3400-\u9fff]/;
  window.SCI_I18N_START = function () {
    var D = window.SCI_EN || { e: {}, p: [] }, EX = D.e, cache = new Map(), NUMX = null;
    /* 模板：{0} 換成 (.+?)，依開頭兩個字分組，比對時只試同組的 */
    var PG = {}, PANY = [];
    (D.p || []).forEach(function (pr) {
      var zh = pr[0], en = pr[1];
      var lead = zh.split(/\{\d+\}/)[0];
      var order = [], rx = '^' + zh.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\d+)\}/g, function (m, d) { order.push(+d); return '(.+?)'; }) + '$';
      var o = { re: new RegExp(rx), en: en, order: order };
      if (lead.length >= 2) (PG[lead.slice(0, 2)] = PG[lead.slice(0, 2)] || []).push(o); else PANY.push(o);
    });
    /* 片段替換用：較短的固定文字（長的先換） */
    var frag = Object.keys(EX).filter(function (k) { return (k.length >= 2 || /^[甲乙丙丁戊己庚辛攻血防速治圈月日年水]$/.test(k)) && k.length <= 24; }).sort(function (a, b) { return b.length - a.length; });
    var FR = frag.length ? new RegExp(frag.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g') : null;
    var fixSpace = function (s) {
      return s.replace(/[，]/g, ', ').replace(/[。]/g, '. ').replace(/[：]/g, ': ').replace(/[；]/g, '; ').replace(/[！]/g, '! ').replace(/[？]/g, '? ')
        .replace(/[、]/g, ', ').replace(/[（]/g, ' (').replace(/[）]/g, ') ').replace(/[「『]/g, '“').replace(/[」』]/g, '”').replace(/ {2,}/g, ' ').replace(/ ([,.!?:;)])/g, '$1');
    };
    function core(t) {
      if (Object.prototype.hasOwnProperty.call(EX, t)) return EX[t];
      var cands = (PG[t.slice(0, 2)] || []).concat(PANY);
      for (var i = 0; i < cands.length; i++) {
        var m = cands[i].re.exec(t);
        if (m) {
          var en = cands[i].en, ord = cands[i].order;
          return en.replace(/\{(\d+)\}/g, function (x, d) { var k = ord.indexOf(+d); var v = k >= 0 ? m[k + 1] : ''; return CJK.test(v) ? tr(v) : v; });
        }
      }
      /* 前面有題號、符號（1. ○ ✓ ●）就去掉再查 */
      var pm = /^((?:\d+|[A-Da-d])\s*[.、)）:：]\s*|[○●✓✗•·◆◇★☆\-–—]\s*)(.+)$/.exec(t);
      if (pm && CJK.test(pm[2])) { var r1 = core(pm[2]); if (r1 != null) return pm[1].replace(/[、）：]/g, function (c) { return { '、': '. ', '）': ') ', '：': ': ' }[c]; }) + r1; }
      /* 用「・」「／」「｜」隔開的幾段，分別翻 */
      if (/[・／｜]/.test(t)) {
        var ps = t.split(/\s*([・／｜])\s*/), ok = true;
        for (var q = 0; q < ps.length; q += 2) { if (CJK.test(ps[q])) { var r2 = core(ps[q].trim()); if (r2 == null) { ok = false; break; } ps[q] = r2; } }
        if (ok) { for (var q2 = 1; q2 < ps.length; q2 += 2) ps[q2] = ps[q2] === '・' ? ' · ' : ps[q2] === '／' ? ' / ' : ' | '; return ps.join(''); }
      }
      /* 數字不同但其他都一樣：把數字換成 # 再查 */
      if (/\d/.test(t)) {
        if (!NUMX) { NUMX = new Map(); Object.keys(EX).forEach(function (k) { if (/\d/.test(k) && /\d/.test(EX[k])) { var kk = k.replace(/\d+(?:\.\d+)?/g, '#'); if (!NUMX.has(kk) && (k.match(/\d+(?:\.\d+)?/g) || []).length === (EX[k].match(/\d+(?:\.\d+)?/g) || []).length) NUMX.set(kk, EX[k]); } }); }
        var nums = t.match(/\d+(?:\.\d+)?/g), hit = NUMX.get(t.replace(/\d+(?:\.\d+)?/g, '#'));
        if (hit) { var ni = 0; return hit.replace(/\d+(?:\.\d+)?/g, function () { return nums[ni++]; }); }
      }
      if (FR) { var r = t.replace(FR, function (k) { return ' ' + EX[k] + ' '; }); if (r !== t && !CJK.test(r)) return fixSpace(r).trim(); }
      return null;
    }
    function tr(s) {
      if (!s || !CJK.test(s)) return s;
      if (cache.has(s)) return cache.get(s);
      var lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], t = s.trim().replace(/\s+/g, ' ');
      var r = core(t);
      var out = r == null ? s : lead + r + tail;
      if (cache.size > 20000) cache.clear();
      cache.set(s, out); return out;
    }
    window.SCI_TR = tr;

    /* 網頁文字與屬性 */
    var INL = /^(B|I|EM|STRONG|SPAN|A|SMALL|SUB|SUP|U|MARK|LABEL|CODE|tspan)$/;
    function edgeText(n, dir) {   /* 前一個（dir=-1）或後一個（dir=1）看得到的文字 */
      var x = n;
      while (x) {
        var sib = dir < 0 ? x.previousSibling : x.nextSibling;
        if (sib) { var t = sib.textContent || ''; if (t.trim() || sib.nodeType === 1 && sib.nodeName === 'BR') return sib.nodeName === 'BR' ? ' ' : t; x = sib; continue; }
        x = x.parentNode; if (!x || !INL.test(x.nodeName)) return '';
      }
      return '';
    }
    var ABBR = { Water: 'Wa', Fire: 'Fi', Wood: 'Wo', Earth: 'Ea', Electric: 'El', Wind: 'Wi' };
    function setT(n, v) {
      var pe = n.parentNode;
      if (pe && pe.classList && pe.classList.contains('el') && ABBR[v.trim()]) { n.data = ABBR[v.trim()]; pe.style.fontSize = '8px'; return; }
      var pv = edgeText(n, -1), nx = edgeText(n, 1);
      if (/[A-Za-z0-9.,!?:;)\]”’%]$/.test(pv) && /^[A-Za-z0-9(“‘\[]/.test(v)) v = ' ' + v;
      if (/[A-Za-z0-9.,!?:;)\]”’%]$/.test(v) && /^[A-Za-z0-9(“‘\[]/.test(nx)) v = v + ' ';
      n.data = v;
    }
    function skipP(n) { var p = n.parentNode; return !p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA' || (p.isContentEditable); }
    var ATTRS = ['title', 'aria-label', 'placeholder', 'alt', 'data-tip'];
    function walk(root) {
      if (root.nodeType === 3) { if (CJK.test(root.data) && !skipP(root)) { var v = tr(root.data); if (v !== root.data) setT(root, v); } return; }
      if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
      if (root.nodeType === 1) {
        var tg = root.tagName; if (tg === 'SCRIPT' || tg === 'STYLE') return;
        for (var i = 0; i < ATTRS.length; i++) { var a = root.getAttribute && root.getAttribute(ATTRS[i]); if (a && CJK.test(a)) { var ta = tr(a); if (ta !== a) root.setAttribute(ATTRS[i], ta); } }
        if ((tg === 'INPUT' || tg === 'BUTTON') && root.value && CJK.test(root.value) && root.type !== 'text') { var tv = tr(root.value); if (tv !== root.value) root.value = tv; }
      }
      var w = document.createTreeWalker(root, 1 | 4, null), n;
      while ((n = w.nextNode())) {
        if (n.nodeType === 3) { if (CJK.test(n.data)) { if (skipP(n)) continue; var v2 = tr(n.data); if (v2 !== n.data) setT(n, v2); } }
        else { for (var j = 0; j < ATTRS.length; j++) { var b = n.getAttribute(ATTRS[j]); if (b && CJK.test(b)) { var tb = tr(b); if (tb !== b) n.setAttribute(ATTRS[j], tb); } } }
      }
    }
    var mo = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'childList') { for (var k = 0; k < m.addedNodes.length; k++) walk(m.addedNodes[k]); }
        else if (m.type === 'characterData') { var t = m.target; if (CJK.test(t.data) && !skipP(t)) { var v = tr(t.data); if (v !== t.data) setT(t, v); } }
        else if (m.type === 'attributes') { var el = m.target, a = el.getAttribute(m.attributeName); if (a && CJK.test(a)) { var ta2 = tr(a); if (ta2 !== a) el.setAttribute(m.attributeName, ta2); } }
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    var tt = Object.getOwnPropertyDescriptor(Document.prototype, 'title');
    if (tt && tt.set) Object.defineProperty(document, 'title', { get: function () { return tt.get.call(document); }, set: function (v) { tt.set.call(document, tr(String(v))); }, configurable: true });
    document.addEventListener('DOMContentLoaded', function () {
      walk(document.body); if (CJK.test(document.title)) document.title = document.title;
      var st = document.createElement('style');
      st.textContent = '.brand .t2 span{display:block}.brand>div{min-width:0}';
      document.head.appendChild(st);
      setTimeout(fixPills, 400);
    });
    /* 首頁航海圖上的島名牌：英文比較長，去掉 Island、依字寬調整底框 */
    function fixPills() {
      document.querySelectorAll('svg g.pill').forEach(function (g) {
        var r = g.querySelector('rect'), tx = g.querySelectorAll('text'); if (!r || tx.length < 2) return;
        var SHORT = { 'Earth History Island': 'History', 'Changing Earth Island': 'Changing', 'Sound & Light Island': 'Sound/Light', 'Electromagnet Island': 'E&M', 'Science & Society Island': 'Society', 'Sustainability Island': 'Sustain', 'Sci-Beast Arena Island': 'Arena', 'Structure Island': 'Structure', 'Evolution Island': 'Evolution' };
        var lb = tx[tx.length - 1], full = lb.textContent.trim(); lb.textContent = SHORT[full] || full.replace(/ Island$/, '');
        lb.setAttribute('font-size', '11');
        if (tx.length > 1 && tx[0].textContent.length > 2) tx[0].textContent = 'P';
        try {
          var rx = +r.getAttribute('x'), rw = +r.getAttribute('width'), cx = rx + rw / 2;
          var end = +lb.getAttribute('x') + lb.getComputedTextLength() + 11, nw = end - rx, nx = cx - nw / 2, d = nx - rx;
          r.setAttribute('x', nx); r.setAttribute('width', nw);
          tx.forEach(function (t) { t.setAttribute('x', +t.getAttribute('x') + d); });
        } catch (e) {}
      });
    }

    /* canvas 上畫的字（實驗圖、3D 招牌、報告卡） */
    [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D].forEach(function (C) {
      if (!C) return; var P = C.prototype;
      ['fillText', 'strokeText', 'measureText'].forEach(function (f) {
        var o = P[f]; if (!o) return;
        P[f] = function (t) { if (typeof t === 'string' && CJK.test(t)) { arguments[0] = tr(t); } return o.apply(this, arguments); };
      });
    });
  };

  function addButton() {
    var put = function () {
      if (document.getElementById('bLang')) return;
      var b = document.createElement('button'); b.type = 'button'; b.id = 'bLang';
      b.textContent = LANG === 'en' ? '中文' : 'English';
      b.setAttribute('aria-label', LANG === 'en' ? '切換成中文' : 'Switch to English');
      b.onclick = function () { window.SCI_SET_LANG(LANG === 'en' ? 'zh' : 'en'); };
      if (/P-battle\.html$/.test(location.pathname)) return;
      var wx = document.getElementById('bWx'), tod = document.getElementById('tod');
      if (wx) { b.className = 'sbtn'; wx.parentNode.insertBefore(b, wx.nextSibling); return; }
      if (tod) { b.className = 'tod'; tod.parentNode.insertBefore(b, tod.nextSibling); return; }
      b.style.cssText = 'position:fixed;z-index:9000;left:max(10px,env(safe-area-inset-left,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));border:0;border-radius:99px;padding:6px 12px;font:700 12px sans-serif;background:rgba(30,26,40,.72);color:#fff;cursor:pointer';
      document.body.appendChild(b);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
  }
})();
