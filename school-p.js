/* 學校版的競技島：理化獸來自「對戰吧！理化獸」，島上不能領養、注入或送走
 * 島上答題、做實驗、蓋印章、對戰贏到的經驗，回到對戰吧時加給夥伴（每天有上限） */
(function () {
  'use strict';
  if (!window.HATCH_API && !window.HATCH_DEMO && !window.HATCH_FB) return;
  function J(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
  function e2(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function goHatch() { try { if (parent !== window) { parent.postMessage({ t: 'phub-nav', u: 'index.html' }, '*'); return; } } catch (e) {} location.href = 'index.html'; }
  window.SCHOOL_GO_HATCH = goHatch;

  /* 島上的「經驗能量」不能注入，戰鬥建議也不再提注入、聊天與每日任務 */
  if (typeof xpSources === 'function') {
    var xs = xpSources;
    window.xpSources = xpSources = function (p) { var X = xs(p); X.pool = 0; return X; };
  }
  if (typeof XP_RULE === 'object') { XP_RULE.stamp = 20; XP_RULE.capFirst = 5; }
  if (typeof earnTips === 'function') {
    var et = earnTips;
    window.earnTips = earnTips = function (p, st) {
      return et(p, st).filter(function (t) { return ['pool', 'chat', 'daily'].indexOf(t.k) < 0; }).map(function (t) {
        if (t.k === 'lv') t.d = t.d.replace(/建議練到.*$/, '回對戰吧做歷屆會考題訓練、在島上練功，夥伴升級後再來');
        if (t.k === 'battle') t.t = t.t.replace('每場', '贏了');
        return t;
      });
    };
  }

  function rate() {
    var I = J('sciHatch.isle'), today = I.today || 0, cap = I.cap || 500;
    return '<div class="howto" style="line-height:1.7"><b>經驗怎麼來？</b><br>在各島新答對一題 +5、完成一個實驗 +10、蓋到一枚印章 +20，競技場和島上挑戰者對戰贏到的經驗也算。' +
      '回到對戰吧時，這些經驗會加給你的<b>夥伴</b>（有蛋的話蛋也會一起孵化）。<br>' + (cap > 0 ? '每天最多 ' + cap + '，' : '沒有每日上限，') + '今天已經換了 <b class="num">' + today + '</b>' + (I.left > 0 ? '，還有 ' + I.left + ' 留到明天' : '') + '。</div>';
  }

  var NIMG = null;
  function readP() { try { return JSON.parse(localStorage.getItem('sciIsles.P.v1') || 'null') || { mons: [] }; } catch (e) { return { mons: [] }; } }
  function rerender() { var P = readP(); if (window.SCHOOL_P && NIMG) SCHOOL_P.nursery(P, NIMG); }
  function ovBox(html) {
    var o = document.getElementById('swapOv');
    if (!o) { o = document.createElement('div'); o.id = 'swapOv'; o.style.cssText = 'position:fixed;inset:0;z-index:999;background:rgba(40,32,26,.55);display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto'; document.body.appendChild(o); o.addEventListener('click', function (e) { if (e.target === o) closeSw(); }); }
    o.innerHTML = '<div style="background:#fffaf3;color:#3b302a;border-radius:22px;padding:18px;max-width:420px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:10px;text-align:center">' + html + '</div>';
    return o;
  }
  function closeSw() { var o = document.getElementById('swapOv'); if (o) o.remove(); }
  function openSwap(m) {
    var lv = lvOf(m.xp), sc = m.sc || 1000, ox = m.ox || 0, ok = ox >= sc, st = stageOf(lv);
    var keys = Object.keys(EL).filter(function (k) { return k !== m.el && k !== 'wind'; });
    var o = ovBox('<h2 style="margin:0;font-size:20px">換屬性</h2><div>' + e2(EL[m.el].stages[st - 1]) + ' Lv' + lv + ' 要換成哪一種？<br>等級保留，扣 <b>' + sc + '</b> 經驗。</div><small style="color:#7a6c62">' + (ok ? '你有 ' + ox + ' 經驗，可以換。' : '你有 ' + ox + ' 經驗，還差 ' + (sc - ox) + '。') + '</small>' +
      '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">' + keys.map(function (k) {
        return '<button type="button" data-k="' + k + '"' + (ok ? '' : ' disabled') + ' style="border:2px solid #ece2d4;background:#fff;border-radius:14px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;color:inherit' + (ok ? ';cursor:pointer' : ';opacity:.5') + '"><img src="' + NIMG(k, lv) + '" alt="" style="height:84px;object-fit:contain"><b>' + e2(EL[k].stages[st - 1]) + '</b><small>' + EL[k].name + '系・' + e2(EL[k].role) + '</small></button>';
      }).join('') + '</div><button type="button" id="swNo" class="btn" style="align-self:center">關閉</button>');
    o.querySelector('#swNo').onclick = closeSw;
    Array.prototype.forEach.call(o.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { confirmSwap(m, b.dataset.k, lv, sc); }; });
  }
  function confirmSwap(m, k, lv, sc) {
    var st = stageOf(lv);
    var o = ovBox('<h2 style="margin:0;font-size:20px">確定要換嗎？</h2><img src="' + NIMG(k, lv) + '" alt="" style="height:120px;object-fit:contain;align-self:center"><div><b>' + e2(EL[k].stages[st - 1]) + '</b>（' + EL[k].name + '系）</div><small style="color:#7a6c62">會扣 ' + sc + ' 經驗，換了就不能退回。</small><div style="display:flex;gap:8px;justify-content:center"><button type="button" id="swGo" class="btn gold">確定換</button><button type="button" id="swBack" class="btn">再想想</button></div>');
    o.querySelector('#swBack').onclick = function () { openSwap(m); };
    o.querySelector('#swGo').onclick = function () {
      var g = o.querySelector('#swGo'); g.disabled = true; g.textContent = '換屬性中…';
      if (!window.SciSync || !SciSync.swapEl) { ovBox('<div>目前無法連線，請回對戰吧再試。</div><button type="button" id="swX" class="btn">關閉</button>').querySelector('#swX').onclick = closeSw; return; }
      SciSync.swapEl(m.ci, k).then(function () {
        var o2 = ovBox('<h2 style="margin:0;font-size:20px">換好了！</h2><img src="' + NIMG(k, lv) + '" alt="" style="height:120px;object-fit:contain;align-self:center"><div>換成<b>' + e2(EL[k].stages[st - 1]) + '</b>，等級保留 Lv' + lv + '。</div><button type="button" id="swOk" class="btn gold">好</button>');
        o2.querySelector('#swOk').onclick = function () { closeSw(); rerender(); };
        try { window.dispatchEvent(new StorageEvent('storage', { key: 'sciIsles.P.v1' })); } catch (e) {}
      }).catch(function (e) { var o3 = ovBox('<div>' + e2(e && e.message || '換屬性失敗，請稍後再試。') + '</div><button type="button" id="swX" class="btn">關閉</button>'); o3.querySelector('#swX').onclick = closeSw; });
    };
  }
  var BTN = '<div style="margin-top:12px"><button class="btn gold" id="schoolHatch" type="button">回對戰吧！理化獸</button></div>';
  function bind() { var b = document.getElementById('schoolHatch'); if (b) b.onclick = goHatch; }

  /* P-hub 的程式包在函式裡，打包時會在它啟動前呼叫這兩個函式取代培育中心與能量站 */
  window.SCHOOL_P = {
    nursery: function (P, img) {
      NIMG = img;
      var h = '<div class="howto" style="line-height:1.7"><b>你的理化獸住在「對戰吧！理化獸」。</b><br>這裡的隊伍就是你在對戰吧的理化獸，等級也一樣。要孵蛋、換夥伴、看完整資料，請回對戰吧。<br><b>滿級（Lv' + LV_MAX + '）</b>之後，答題的經驗會一直累積；累積到 1000 就能在這裡幫牠「換屬性」，等級保留。</div>';
      if (!P.mons.length) h += '<div class="howto">你的蛋還沒孵化。回對戰吧做訓練、在島上練功，蛋孵化後就能來競技場對戰。</div>';
      else h += '<div class="schoolTeam">' + P.mons.map(function (m, i) {
        var lv = lvOf(m.xp), e = EL[m.el], mx = lv >= LV_MAX, sc = m.sc || 1000, ox = m.ox || 0;
        return '<div class="st"><img src="' + img(m.el, lv) + '" alt=""><b>' + e2(e.stages[stageOf(lv) - 1]) + '</b><span class="num">Lv' + lv + (mx ? '（滿級）' : '') + '</span><small>' + e.name + '系・' + e2(e.role) + '・站' + ROW_NAME[m.row || e.row] + '</small>' +
          (mx && m.el !== 'wind' ? '<small class="num">換屬性經驗 ' + ox + ' / ' + sc + '</small><button class="btn gold sm" type="button" data-swap="' + i + '">換屬性' + (ox >= sc ? '' : '（經驗不足）') + '</button>' : '') + '</div>';
      }).join('') + '</div>';
      document.getElementById('nurseryBody').innerHTML = CSS + h + rate() + BTN; bind();
      Array.prototype.forEach.call(document.querySelectorAll('[data-swap]'), function (b) { b.onclick = function () { openSwap(P.mons[Number(b.dataset.swap)]); }; });
    },
    energy: function () { document.getElementById('energyBody').innerHTML = rate() + BTN; bind(); }
  };
  var CSS = '<style>.schoolTeam{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:12px 0}.schoolTeam .st{background:#fff;border-radius:18px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 4px 14px rgba(59,48,42,.08);text-align:center}.schoolTeam img{height:110px;width:auto;max-width:100%;object-fit:contain}.schoolTeam b{font-size:17px}.schoolTeam small{color:#7a6c62}</style>';
})();
