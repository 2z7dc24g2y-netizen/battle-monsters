/* 生物構造島 01「顯微鏡與細胞觀察」的動手實驗（重做版）。作者：辛巴王
 * 步驟依國中課本「複式顯微鏡的使用」：
 * 取鏡 → 低倍物鏡對準通光孔 → 放玻片、玻片夾固定 → 開光源、調光圈 → 側面注視讓物鏡接近玻片
 * → 看目鏡、粗調節輪慢慢拉開找到影像 → 細調節輪調清楚 → 把目標移到視野中央
 * → 換高倍物鏡、調大光圈、只用細調節輪
 * 顯微鏡是 SVG（可以點旋轉盤、光源開關、玻片），視野用 labimg/onion-cells.webp（洋蔥表皮細胞，碘液染色）。
 * 載入後會接手 D 島第 1 棟的 renderLab；其他實驗不受影響。 */
(function () {
  'use strict';
  var BASE = (function () { try { return document.currentScript.src.replace(/[^\/]*$/, ''); } catch (e) { return ''; } })();
  var IMG = new Image(); IMG.src = BASE + 'labimg/onion-cells.webp?v=1';
  var TARGET = { x: 831, y: 455 };   /* 紙上要找的那顆細胞（在圖的中間附近） */

  function css() {
    if (document.getElementById('mlabCss')) return;
    var s = document.createElement('style'); s.id = 'mlabCss';
    s.textContent = [
      '.ml-steps{display:flex;flex-wrap:wrap;gap:4px}',
      '.ml-steps i{font-style:normal;min-width:24px;height:24px;padding:0 6px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font:700 12px var(--f-mono,monospace);background:var(--paper,#fffaf3);color:var(--ink-soft,#6f6359);box-shadow:inset 0 0 0 1.5px var(--line,#e8dccb)}',
      '.ml-steps i.ml-ok{background:#3f7f57;color:#fff;box-shadow:none}.ml-steps i.ml-now{background:var(--ink,#2f2a26);color:var(--paper,#fffaf3);box-shadow:none}',
      '.ml-say{margin:0;font-size:14.5px;line-height:1.7;color:var(--ink,#2f2a26);background:var(--paper,#fffaf3);border-radius:12px;padding:10px 12px;min-height:3.4em}',
      '.ml-say.ml-bad{box-shadow:inset 0 0 0 2px #d9473a}.ml-say.ml-good{box-shadow:inset 0 0 0 2px #3f7f57}',
      '.ml-main{display:grid;grid-template-columns:1.45fr 1fr;gap:8px;align-items:center}',
      '.ml-scope{width:100%;height:auto;display:block;touch-action:manipulation;user-select:none;-webkit-user-select:none}',
      '.ml-scope .ml-hot{cursor:pointer}.ml-scope .ml-hint{animation:mlh 1.1s ease-in-out infinite}@keyframes mlh{50%{opacity:.35}}',
      '.ml-view{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}',
      '.ml-view canvas{width:100%;max-width:190px;aspect-ratio:1;border-radius:50%;display:block;background:#1d1a18;box-shadow:0 0 0 5px #2f2a26,0 6px 16px rgba(0,0,0,.25)}',
      '.ml-view b{font-size:12.5px;color:var(--ink-soft,#6f6359);text-align:center}',
      '.ml-bar{width:80%;max-width:150px;height:6px;border-radius:6px;background:var(--line,#e8dccb);overflow:hidden}.ml-bar i{display:block;height:100%;border-radius:6px;background:#e9a23b;transition:width .2s}',
      '.ml-ctl{display:flex;flex-direction:column;gap:8px}',
      '.ml-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
      '.ml-row>span{min-width:64px;font-size:13px;font-weight:700;color:var(--ink-soft,#6f6359)}',
      '.ml-b{border:0;border-radius:12px;padding:10px 12px;min-height:42px;font:700 14px var(--f-body,sans-serif);background:var(--paper,#fffaf3);color:var(--ink,#2f2a26);box-shadow:inset 0 0 0 1.5px var(--line,#e8dccb);cursor:pointer;display:inline-flex;align-items:center;gap:6px;touch-action:manipulation;-webkit-user-select:none;user-select:none}',
      '.ml-b.ml-on{background:var(--ink,#2f2a26);color:var(--paper,#fffaf3);box-shadow:none}',
      '.ml-b.ml-hint{box-shadow:0 0 0 3px #e9a23b;animation:mlb 1.1s ease-in-out infinite}@keyframes mlb{50%{box-shadow:0 0 0 3px rgba(233,162,59,.25)}}',
      '.ml-b:disabled{opacity:.4;cursor:default}',
      '.ml-b svg{width:20px;height:20px;flex:none}',
      '.ml-pad{display:grid;grid-template-columns:repeat(3,44px);gap:4px}.ml-pad .ml-b{padding:0;justify-content:center;min-height:40px}',
      '.ml-pad .ml-mid{background:transparent;box-shadow:none;font-size:11px;color:var(--ink-soft,#6f6359)}',
      '.ml-hold{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '.ml-hold button{border:0;border-radius:14px;padding:8px 6px 10px;background:var(--paper,#fffaf3);box-shadow:inset 0 0 0 1.5px var(--line,#e8dccb);cursor:pointer;font:700 13px var(--f-body,sans-serif);color:var(--ink,#2f2a26);display:flex;flex-direction:column;align-items:center;gap:4px}',
      '.ml-hold button svg{width:100%;height:auto;max-width:110px}',
      '.ml-hold button.ml-no{box-shadow:inset 0 0 0 2px #d9473a}',
      '.ml-q{display:flex;flex-direction:column;gap:8px}.ml-q p{margin:0;font-weight:700;font-size:14.5px;line-height:1.6}',
      '.ml-q .ops{display:flex;flex-direction:column;gap:6px}.ml-q .ops .ml-b{justify-content:flex-start;text-align:left}',
      '.ml-q .ml-b.ml-right{background:#3f7f57;color:#fff;box-shadow:none}.ml-q .ml-b.ml-wrong{box-shadow:inset 0 0 0 2px #d9473a}',
      '.ml-q .ex{font-size:13.5px;line-height:1.65;color:#5c4f46}',
      '@media (max-width:400px){.ml-main{grid-template-columns:1.35fr 1fr}.ml-b{padding:9px 10px;font-size:13.5px}}',
      '@media (prefers-reduced-motion:reduce){.ml-scope .hint,.ml-b.ml-hint{animation:none}}'
    ].join('');
    document.head.appendChild(s);
  }

  /* ---- 顯微鏡（側面圖）。載物台、物鏡、眼睛會動 ---- */
  var INK = '#3b302a';
  function scopeSVG() {
    return '<svg class="ml-scope" viewBox="0 0 240 322" role="img" aria-label="複式顯微鏡">' +
      '<defs><linearGradient id="mlMetal" x1="0" x2="1"><stop offset="0" stop-color="#3e4c5e"/><stop offset=".45" stop-color="#7d8ea4"/><stop offset="1" stop-color="#3e4c5e"/></linearGradient>' +
      '<linearGradient id="mlBody" x1="0" x2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd6de"/></linearGradient>' +
      '<radialGradient id="mlGlow"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="rgba(255,236,150,0)"/></radialGradient></defs>' +
      '<rect x="0" y="309" width="240" height="13" fill="#e6d8c2"/>' +
      /* 鏡座 */
      '<path d="M34 308 L38 292 Q40 288 46 288 L200 288 Q206 288 208 292 L212 308 Z" fill="url(#mlBody)" stroke="' + INK + '" stroke-width="1.4"/>' +
      '<g id="mlSw" class="ml-hot"><rect x="54" y="294" width="20" height="9" rx="3" fill="#cfd6de" stroke="' + INK + '"/><rect id="mlSwK" x="56" y="295.5" width="8" height="6" rx="2" fill="#7d8ea4"/></g>' +
      /* 光源 */
      '<rect x="138" y="276" width="24" height="12" rx="3" fill="#cfd6de" stroke="' + INK + '"/><circle id="mlLampG" cx="150" cy="276" r="18" fill="url(#mlGlow)" opacity="0"/><rect id="mlLamp" x="142" y="273" width="16" height="4" rx="2" fill="#8d8a80" stroke="' + INK + '" stroke-width=".8"/>' +
      /* 鏡臂 */
      '<path d="M44 288 L46 206 Q48 126 98 66 L118 78 Q80 122 80 206 L80 288 Z" fill="url(#mlBody)" stroke="' + INK + '" stroke-width="1.4"/>' +
      /* 粗、細調節輪 */
      '<g id="mlCo"><circle cx="62" cy="214" r="17" fill="#3a4656" stroke="' + INK + '" stroke-width="1.3"/><g id="mlCoT"></g><circle cx="62" cy="214" r="5" fill="#7d8ea4"/></g>' +
      '<g id="mlFi"><circle cx="62" cy="250" r="10" fill="#56657a" stroke="' + INK + '" stroke-width="1.2"/><g id="mlFiT"></g><circle cx="62" cy="250" r="3" fill="#a3b1c2"/></g>' +
      /* 頭部、鏡筒、目鏡 */
      '<path d="M96 62 L144 56 L144 84 L112 86 Z" fill="url(#mlBody)" stroke="' + INK + '" stroke-width="1.3"/>' +
      '<rect x="139" y="28" width="22" height="70" fill="url(#mlMetal)" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<rect x="142" y="12" width="16" height="17" fill="#2c3542" stroke="' + INK + '"/><rect x="140" y="8" width="20" height="5" rx="1.5" fill="#1c232c" stroke="' + INK + '"/>' +
      /* 旋轉盤與物鏡 */
      '<g id="mlNose" class="ml-hot"><path d="M126 98 L174 98 L168 110 L132 110 Z" fill="#56657a" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<g id="mlObjA"></g><g id="mlObjB"></g><rect x="120" y="92" width="60" height="58" fill="transparent"/></g>' +
      /* 載物台（整組上下移動） */
      '<g id="mlStage"><rect x="78" y="176" width="16" height="26" rx="2" fill="#7d8ea4" stroke="' + INK + '"/>' +
      '<rect x="88" y="180" width="128" height="8" rx="2.5" fill="#2b3644" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<g id="mlDia" class="ml-hot"><rect x="136" y="188" width="28" height="6" rx="2" fill="#3e4c5e" stroke="' + INK + '"/><line id="mlDiaL" x1="164" y1="191" x2="176" y2="193" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/><rect x="130" y="186" width="54" height="14" fill="transparent"/></g>' +
      '<g id="mlSlide" class="ml-hot" opacity="0"><rect x="112" y="176.6" width="76" height="3.4" fill="rgba(200,230,240,.85)" stroke="rgba(59,48,42,.7)" stroke-width=".7"/><rect x="144" y="175.6" width="12" height="1.2" fill="rgba(214,170,90,.95)"/><rect x="141" y="174.8" width="18" height=".9" fill="rgba(220,240,250,.9)"/></g>' +
      '<g font-size="11" fill="' + INK + '" font-family="Noto Sans TC,sans-serif" font-weight="700">' + lab('載物台', 212, 184, 206, 168) + lab('光圈', 176, 194, 206, 208) + '</g>' +
      '<g id="mlClips"><path d="M100 179 L120 177.4 L120 179.4 L100 180 Z" fill="#a3b1c2" stroke="' + INK + '" stroke-width=".8"/><path d="M200 179 L180 177.4 L180 179.4 L200 180 Z" fill="#a3b1c2" stroke="' + INK + '" stroke-width=".8"/></g></g>' +
      /* 桌上的玻片（還沒放上去時） */
      '<g id="mlSlideT" class="ml-hot"><rect x="160" y="304" width="62" height="4" fill="rgba(200,230,240,.9)" stroke="rgba(59,48,42,.7)" stroke-width=".7"/><rect x="186" y="303" width="10" height="1.2" fill="rgba(214,170,90,.95)"/><rect x="150" y="290" width="80" height="22" fill="transparent"/></g>' +
      /* 眼睛 */
      '<g id="mlEye"><ellipse cx="0" cy="0" rx="9" ry="5.5" fill="#fff" stroke="' + INK + '" stroke-width="1.3"/><circle cx="-2" cy="0" r="2.8" fill="' + INK + '"/></g>' +
      /* 名稱 */
      '<g font-size="11" fill="' + INK + '" font-family="Noto Sans TC,sans-serif" font-weight="700">' +
      lab('目鏡', 160, 18, 186, 14) + lab('鏡筒', 161, 50, 186, 46) + lab('旋轉盤', 172, 102, 200, 96) + lab('物鏡', 158, 122, 198, 116) +
      lab('鏡臂', 48, 150, 6, 144, 1) + lab('粗調節輪', 46, 214, 2, 196, 1) + lab('細調節輪', 54, 256, 2, 270, 1) + lab('鏡座', 40, 300, 4, 318, 1) +
      lab('光源', 162, 280, 200, 272) +
      '</g></svg>';
  }
  var EN_LBL = { '目鏡': 'Eyepiece', '鏡筒': 'Tube', '旋轉盤': 'Nosepiece', '物鏡': 'Objective', '鏡臂': 'Arm', '粗調節輪': 'Coarse', '細調節輪': 'Fine', '鏡座': 'Base', '光源': 'Light', '載物台': 'Stage', '光圈': 'Diaphragm' };
  function lab(t, x1, y1, x2, y2, left) {
    var fs = '';
    if (window.SCI_LANG === 'en' && EN_LBL[t]) { t = EN_LBL[t]; fs = ' font-size="9"'; }
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="rgba(59,48,42,.45)" stroke-width=".8"/>' +
      '<text x="' + (left ? x2 : x2 + 1) + '" y="' + (y2 - 2) + '"' + fs + '>' + t + '</text>';
  }
  function objSVG(len, band, ang, tip) {
    var w = 13, tw = tip ? 7 : 8;
    return '<g transform="rotate(' + ang + ' 150 110)"><path d="M' + (150 - w / 2) + ' 110 L' + (150 + w / 2) + ' 110 L' + (150 + tw / 2) + ' ' + (110 + len) + ' L' + (150 - tw / 2) + ' ' + (110 + len) + ' Z" fill="#c8ced6" stroke="' + INK + '" stroke-width="1.1"/>' +
      '<rect x="' + (150 - w / 2 + .6) + '" y="114" width="' + (w - 1.2) + '" height="3.2" fill="' + band + '"/><rect x="' + (150 - tw / 2) + '" y="' + (110 + len - 1.6) + '" width="' + tw + '" height="1.6" fill="#2a2a2a"/></g>';
  }
  function holdSVG(kind) {
    /* 小顯微鏡剪影＋手（圓角的手套形狀） */
    var m = '<path d="M30 92 L32 84 L86 84 L88 92 Z" fill="#cfd6de" stroke="' + INK + '"/><path d="M36 84 L37 52 Q39 30 58 16 L64 20 Q50 34 50 52 L50 84 Z" fill="#e9edf2" stroke="' + INK + '"/><rect x="66" y="8" width="10" height="34" fill="#7d8ea4" stroke="' + INK + '"/><rect x="48" y="58" width="44" height="4" fill="#2b3644"/>';
    var hand = function (x, y, r, flip) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')' + (flip ? ' scale(-1 1)' : '') + '"><rect x="-11" y="-7" width="22" height="14" rx="7" fill="#f2c9a0" stroke="' + INK + '"/><rect x="-14" y="-3" width="9" height="6" rx="3" fill="#f2c9a0" stroke="' + INK + '"/></g>'; };
    var arrow = '';
    if (kind === 0) return '<svg viewBox="0 0 110 106">' + m + hand(48, 46, -60) + hand(58, 97, 0) + '</svg>';
    if (kind === 1) return '<svg viewBox="0 0 110 106">' + m + hand(48, 40, -60) + '<path d="M96 70 Q100 40 92 20" fill="none" stroke="#d9473a" stroke-width="2" marker-end="none"/><path d="M88 24 L92 18 L97 24" fill="none" stroke="#d9473a" stroke-width="2"/></svg>';
    return '<svg viewBox="0 0 110 106">' + m + hand(71, 16, 90) + hand(71, 36, 90, 1) + '</svg>';
  }
  var EYE_SIDE = '<svg viewBox="0 0 20 20"><rect x="2" y="8" width="9" height="3" rx="1" fill="currentColor" opacity=".5"/><ellipse cx="15" cy="9.5" rx="4" ry="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="14" cy="9.5" r="1.2" fill="currentColor"/></svg>';
  var EYE_TOP = '<svg viewBox="0 0 20 20"><rect x="8" y="9" width="4" height="10" fill="currentColor" opacity=".5"/><ellipse cx="10" cy="4.5" rx="4.5" ry="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="5.2" r="1.2" fill="currentColor"/></svg>';

  var STEPS = ['取鏡', '低倍物鏡', '放玻片', '調光線', '側面注視', '找影像', '調清楚', '移到中央', '換高倍'];
  var SAY = [
    '先把顯微鏡拿到桌上。哪一種拿法是對的？',
    '轉<b>旋轉盤</b>，讓<b>低倍物鏡（10×）</b>對準載物台中央的通光孔。可以點圖上的旋轉盤，或按下面的按鈕。',
    '把洋蔥表皮的玻片放上<b>載物台</b>，用<b>玻片夾</b>固定，標本對準通光孔中央。點桌上的玻片，或按「放上玻片」。',
    '打開<b>光源</b>，再調<b>光圈</b>，讓視野的亮度<b>適中</b>（不要太暗，也不要太亮）。這一步要先看目鏡才看得到亮度。',
    '眼睛<b>從側面注視</b>，轉<b>粗調節輪</b>讓載物台上升，使物鏡<b>接近玻片，但不要碰到</b>。',
    '改成<b>看目鏡</b>，轉<b>粗調節輪</b>讓載物台<b>慢慢下降</b>（物鏡和玻片分開），直到看到影像。',
    '轉<b>細調節輪</b>，把影像調到最清楚。',
    '紅圈裡的細胞在視野的<b>左上方</b>。移動玻片，把它移到視野中央。<br>提示：顯微鏡的影像<b>上下左右都顛倒</b>。',
    '轉旋轉盤換成<b>高倍物鏡（40×）</b>。高倍時物鏡離玻片很近，<b>只能用細調節輪</b>；視野變暗就把<b>光圈調大</b>。'
  ];

  function build(box, unitIdx) {
    css();
    box.innerHTML = '<div class="ml-steps" id="mlSteps"></div><p class="ml-say" id="mlSay"></p><div id="mlStage1"></div>';
    var $ = function (id) { return box.querySelector('#' + id); };
    var st = 0, obj = 1 /* 0=10× 1=40×（一開始對著高倍，要先換） */, slideOn = false, lamp = false, dia = 0 /* 0小 1中 2大 */, eye = 0 /* 0側面 1目鏡 */,
      dy = 0, off = { x: 0, y: 0 }, crash = 0, shake = 0, raf = 0, alive = true, coRot = 0, fiRot = 0;
    var M10 = .235, LEN = [30, 35.5];   /* 物鏡長度：10× 較短、40× 較長 */
    var A0 = { x: TARGET.x - 146, y: TARGET.y - 129 };

    box.mlState = function () { return { st: st, dy: dy, eye: eye, obj: obj, gap: gap(), df: defocus() }; };
    function stepsUI() { $('mlSteps').innerHTML = STEPS.map(function (s, i) { return '<i class="' + (i < st ? 'ml-ok' : i === st ? 'ml-now' : '') + '" title="' + s + '">' + (i < st ? '✓' : i + 1) + (i === st ? ' ' + s : '') + '</i>'; }).join(''); }
    function say(h, cls) { var e = $('mlSay'); e.innerHTML = h; e.className = 'ml-say' + (cls ? ' ml-' + cls : ''); }
    function bad(h) { try { SFX.bad(); } catch (e) {} say(h, 'bad'); }
    function next(msg) {
      try { SFX.good(); } catch (e) {}
      st++; stepsUI();
      if (st >= STEPS.length) return finish();
      say((msg ? msg + '<br>' : '') + SAY[st], msg ? 'good' : ''); hints();
    }

    /* ---- 第 1 步：拿法 ---- */
    stepsUI(); say(SAY[0]);
    var s1 = $('mlStage1');
    s1.innerHTML = '<div class="ml-hold">' + [0, 1, 2].map(function (k) {
      return '<button type="button" data-k="' + k + '">' + holdSVG([1, 0, 2][k]) + '<span>' + ['單手提著鏡臂', '一手握鏡臂、一手托鏡座', '抓著鏡筒和目鏡'][k] + '</span></button>';
    }).join('') + '</div>';
    s1.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () {
        var k = +b.dataset.k;
        if (k === 1) { s1.innerHTML = ''; next('對！<b>一手握住鏡臂、一手托住鏡座</b>，讓顯微鏡保持直立，放在離桌緣約 5～10 公分的地方。'); main(); }
        else { b.classList.add('ml-no'); bad(k === 0 ? '只用一隻手提，顯微鏡會晃動、掉下來。要<b>兩隻手</b>：一手握鏡臂、一手托鏡座。' : '鏡筒和目鏡不是拿的地方，目鏡可能會滑出來摔壞。'); }
      };
    });

    function main() {
      s1.innerHTML = '<div class="ml-main"><div>' + scopeSVG() + '</div><div class="ml-view"><canvas id="mlCv" width="380" height="380"></canvas><b id="mlVt">視野</b><div class="ml-bar" title="亮度"><i id="mlBr" style="width:0"></i></div></div></div>' +
        '<div class="ml-ctl">' +
        '<div class="ml-row"><span>眼睛</span><button class="ml-b" id="mlE0" type="button">' + EYE_SIDE + '從側面看</button><button class="ml-b" id="mlE1" type="button">' + EYE_TOP + '看目鏡</button></div>' +
        '<div class="ml-row"><span>物鏡</span><button class="ml-b" id="mlO0" type="button">10×（低倍）</button><button class="ml-b" id="mlO1" type="button">40×（高倍）</button></div>' +
        '<div class="ml-row"><span>玻片與光</span><button class="ml-b" id="mlPut" type="button">放上玻片</button><button class="ml-b" id="mlLp" type="button">光源：關</button></div>' +
        '<div class="ml-row"><span>光圈</span><button class="ml-b" id="mlD0" type="button">小</button><button class="ml-b" id="mlD1" type="button">中</button><button class="ml-b" id="mlD2" type="button">大</button></div>' +
        '<div class="ml-row"><span>粗調節輪</span><button class="ml-b" id="mlCu" type="button">載物台上升</button><button class="ml-b" id="mlCd" type="button">載物台下降</button></div>' +
        '<div class="ml-row"><span>細調節輪</span><button class="ml-b" id="mlFu" type="button">微微上升</button><button class="ml-b" id="mlFd" type="button">微微下降</button></div>' +
        '<div class="ml-row"><span>移動玻片</span><div class="ml-pad" id="mlPad"></div></div>' +
        '</div><div id="mlQ"></div>';
      var pad = $('mlPad'), dirs = [[-1, -1, '左上'], [0, -1, '上'], [1, -1, '右上'], [-1, 0, '左'], [0, 0, ''], [1, 0, '右'], [-1, 1, '左下'], [0, 1, '下'], [1, 1, '右下']];
      pad.innerHTML = dirs.map(function (d, i) {
        if (i === 4) return '<button class="ml-b ml-mid" type="button" tabindex="-1" disabled>玻片</button>';
        var a = Math.atan2(d[1], d[0]) * 180 / Math.PI;
        return '<button class="ml-b" type="button" data-i="' + i + '" aria-label="玻片往' + d[2] + '"><svg viewBox="0 0 20 20" style="transform:rotate(' + a + 'deg)"><path d="M4 10 H15 M11 5 L16 10 L11 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
      }).join('');
      wire(); drawScope(); hints(); loop();
    }

    /* ---- 幾何：玻片上緣到物鏡尖端的距離 ---- */
    function gap() { return (176.6 + dy) - (110 + LEN[obj]); }
    var FOCUS_DY = 7 - (176.6 - 110 - 30); /* 10× 在 dy=-32 時清楚（距離 7）；40× 同一位置距離 1.5（同焦），再細調一點點 */
    function defocus() { var f = obj ? FOCUS_DY - .22 : FOCUS_DY; return dy - f; }
    function bright() { if (!lamp) return 0; return [.45, .75, 1][dia] * (obj ? .55 : 1); }
    function brightOK() { var b = bright(); return b >= .5 && b <= .9; }

    function move(kind, dir) {   /* dir -1=上升（物鏡與玻片接近）、+1=下降 */
      if (!slideOn) return bad('先放上玻片。');
      if (st < 4) return bad('先完成前面的步驟：' + STEPS[st] + '。');
      if (kind === 'c' && obj === 1) { shake = .6; return bad('<b>危險！</b>高倍物鏡離玻片很近，轉粗調節輪可能<b>壓破玻片、撞壞鏡頭</b>。高倍時<b>只用細調節輪</b>。'); }
      if (kind === 'c' && dir < 0 && eye === 1 && gap() < 16) { shake = .6; return bad('看著目鏡讓載物台上升，看不到距離，可能<b>壓破玻片</b>！讓物鏡接近玻片時要<b>從側面注視</b>。'); }
      var d = (kind === 'c' ? 1.1 : (obj ? .06 : .12)) * dir;
      var ndy = Math.max(-40, Math.min(6, dy + d));
      dy = ndy; if (kind === 'c') coRot += dir * .5; else fiRot += dir * .5;
      if (gap() <= .25) { dy -= d; crash = 1; shake = .8; drawScope(); return bad('物鏡<b>碰到玻片</b>了！再退一點。真的實驗會壓破玻片、刮傷鏡頭。'); }
      check(kind); drawScope();
    }
    function check(kind) {
      var g = gap(), df = Math.abs(defocus());
      if (st === 4 && eye === 0 && g <= 4.2) return next('物鏡已經很接近玻片了。');
      if (st === 5 && eye === 1 && g >= 4.6 && df < 2.6) return next('看到模糊的影像了！');
      if (st === 6 && eye === 1 && df < .3 && kind === 'f') return next('影像清楚了：一格一格的是<b>細胞壁</b>圍成的細胞，深色的小圓是被碘液染色的<b>細胞核</b>。');
      if (st === 6 && eye === 1 && df < .3 && kind === 'c') return say('快清楚了！最後要用<b>細調節輪</b>微調，把影像調到最清楚。');
      if (st === 8 && obj === 1 && brightOK() && df < .1) return next();
    }
    function hold(btn, fn) {
      var t = null, fire = function () { fn(); }, stop = function () { clearInterval(t); t = null; };
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); if (btn.disabled) return; fire(); stop(); t = setInterval(fire, 70); try { btn.setPointerCapture(e.pointerId); } catch (x) {} });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { btn.addEventListener(ev, stop); });
      btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); } });
    }
    function setObj(k) {
      if (k === obj) return;
      if (k === 1 && st < 8) return bad(st < 7 ? '還不能換高倍：要先在<b>低倍</b>下找到細胞、調清楚，再移到視野中央。' : '先把目標移到<b>視野中央</b>再換高倍，不然換了就找不到了。');
      if (k === 0 && st >= 8) return bad('現在要用高倍觀察囉。');
      if (k === 1 && gap() - (LEN[1] - LEN[0]) < .25) return bad('物鏡會撞到玻片，先讓載物台下降一點。');
      obj = k; try { SFX.tick(); } catch (e) {}
      if (st === 1 && k === 0) next('低倍物鏡看到的範圍大，比較容易找到目標。');
      else if (st === 8) say('換到高倍了：影像變大、看到的細胞變少，視野也<b>變暗</b>了。把<b>光圈調大</b>，再<b>只用細調節輪</b>微調。');
      drawScope(); check();
    }
    function wire() {
      var sv = box.querySelector('.ml-scope');
      $('mlE0').onclick = function () { eye = 0; try { SFX.tick(); } catch (e) {} drawScope(); check(); hints(); };
      $('mlE1').onclick = function () { eye = 1; try { SFX.tick(); } catch (e) {} if (st === 4) bad('讓物鏡接近玻片時要<b>從側面看</b>，才看得到物鏡和玻片的距離。'); drawScope(); if (st === 3) lightCheck(); else check(); hints(); };
      $('mlO0').onclick = function () { setObj(0); }; $('mlO1').onclick = function () { setObj(1); };
      sv.querySelector('#mlNose').onclick = function () { setObj(obj ? 0 : 1); };
      var put = function () {
        if (st < 2) return bad('先把<b>低倍物鏡</b>對準通光孔。');
        if (slideOn) return;
        slideOn = true; try { SFX.tick(); } catch (e) {} drawScope(); next('玻片放好、夾緊了。');
      };
      $('mlPut').onclick = put; sv.querySelector('#mlSlideT').onclick = put;
      var lp = function () { lamp = !lamp; try { SFX.tick(); } catch (e) {} if (st === 3 && lamp && eye === 0) say('光源打開了。改成<b>看目鏡</b>，再調光圈讓亮度適中。'); drawScope(); lightCheck(); };
      $('mlLp').onclick = lp; sv.querySelector('#mlSw').onclick = lp;
      [0, 1, 2].forEach(function (k) { $('mlD' + k).onclick = function () { dia = k; try { SFX.tick(); } catch (e) {} drawScope(); lightCheck(); }; });
      sv.querySelector('#mlDia').onclick = function () { dia = (dia + 1) % 3; try { SFX.tick(); } catch (e) {} drawScope(); lightCheck(); };
      hold($('mlCu'), function () { move('c', -1); }); hold($('mlCd'), function () { move('c', 1); });
      hold($('mlFu'), function () { move('f', -1); }); hold($('mlFd'), function () { move('f', 1); });
      $('mlPad').querySelectorAll('button[data-i]').forEach(function (b) {
        b.onclick = function () {
          if (st < 7) return bad('先把影像調清楚，再移動玻片。');
          var d = [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]][+b.dataset.i], k = obj ? 8 : 25;
          off.x += d[0] * k; off.y += d[1] * k; try { SFX.tick(); } catch (e) {}
          if (st === 7) {
            var dx = (A0.x - off.x) - TARGET.x, dy2 = (A0.y - off.y) - TARGET.y, dd = Math.hypot(dx, dy2);
            if (dd < 30) next('細胞到視野中央了。');
            else if (dd > 330) say('目標跑出視野了！影像和玻片移動的方向<b>相反</b>，往回移。', 'bad');
            else say('繼續。提示：<b>影像在哪裡，玻片就往哪裡移</b>。');
          }
        };
      });
    }
    function lightCheck() {
      if (st !== 3) { check(); return; }
      if (!lamp) return;
      if (eye === 0) return;
      var b = bright();
      if (b < .5) say('視野<b>太暗</b>，把光圈開大一點。');
      else if (b > .9) say('視野<b>太亮</b>，細胞的顏色都看不清楚。把光圈關小一點。');
      else next('亮度適中。');
    }
    function hints() {
      var want = [];
      if (st === 1) want = ['mlO0'];
      if (st === 2) want = ['mlPut'];
      if (st === 3) want = !lamp ? ['mlLp'] : eye === 0 ? ['mlE1'] : ['mlD1'];
      if (st === 4) want = eye === 1 ? ['mlE0'] : ['mlCu'];
      if (st === 5) want = eye === 0 ? ['mlE1'] : ['mlCd'];
      if (st === 6) want = ['mlFu', 'mlFd'];
      if (st === 7) want = ['mlPad'];
      if (st === 8) want = obj === 0 ? ['mlO1'] : !brightOK() ? ['mlD2'] : ['mlFu', 'mlFd'];
      box.querySelectorAll('.ml-hint').forEach(function (b) { b.classList.remove('ml-hint'); });
      want.forEach(function (id) { var e = $(id); if (!e) return; if (id === 'mlPad') { var b = e.querySelector('[data-i="0"]'); b && b.classList.add('ml-hint'); } else e.classList.add('ml-hint'); });
      var sv = box.querySelector('.ml-scope'); if (!sv) return;
      sv.querySelector('#mlNose').classList.toggle('ml-hint', st === 1 || (st === 8 && obj === 0));
      sv.querySelector('#mlSlideT').classList.toggle('ml-hint', st === 2);
      sv.querySelector('#mlSw').classList.toggle('ml-hint', st === 3 && !lamp);
    }

    function drawScope() {
      var sv = box.querySelector('.ml-scope'); if (!sv) return;
      var sx = shake > 0 ? Math.sin(performance.now() / 18) * shake * 2 : 0;
      sv.querySelector('#mlStage').setAttribute('transform', 'translate(' + sx + ' ' + dy + ')');
      sv.querySelector('#mlObjA').innerHTML = objSVG(LEN[obj], obj ? '#e6c23a' : '#d9473a', 0, obj);
      sv.querySelector('#mlObjB').innerHTML = objSVG(LEN[1 - obj] * .9, obj ? '#d9473a' : '#e6c23a', -38, 1 - obj);
      sv.querySelector('#mlSlide').setAttribute('opacity', slideOn ? 1 : 0);
      sv.querySelector('#mlSlideT').setAttribute('opacity', slideOn ? 0 : 1);
      sv.querySelector('#mlLampG').setAttribute('opacity', lamp ? .9 : 0);
      sv.querySelector('#mlLamp').setAttribute('fill', lamp ? '#fff3b0' : '#8d8a80');
      sv.querySelector('#mlSwK').setAttribute('x', lamp ? 64 : 56); sv.querySelector('#mlSwK').setAttribute('fill', lamp ? '#3f7f57' : '#7d8ea4');
      sv.querySelector('#mlDiaL').setAttribute('x2', 170 + dia * 4); sv.querySelector('#mlDiaL').setAttribute('y2', 196 - dia * 3);
      var ticks = function (r, n, a) { var h = ''; for (var i = 0; i < n; i++) { var t = a + i / n * Math.PI * 2; h += '<line x1="' + (62 + Math.cos(t) * r * .55) + '" y1="' + Math.sin(t) * r * .55 + '" x2="' + (62 + Math.cos(t) * r * .92) + '" y2="' + Math.sin(t) * r * .92 + '"/>'; } return h; };
      sv.querySelector('#mlCoT').innerHTML = '<g stroke="rgba(255,255,255,.45)" stroke-width="1.2" transform="translate(0 214)">' + ticks(17, 10, coRot) + '</g>';
      sv.querySelector('#mlFiT').innerHTML = '<g stroke="rgba(255,255,255,.5)" stroke-width="1" transform="translate(0 250)">' + ticks(10, 8, fiRot) + '</g>';
      var E = sv.querySelector('#mlEye');
      E.setAttribute('transform', eye ? 'translate(150 2) scale(.85)' : 'translate(226 ' + (172 + dy * .3) + ')');
      $('mlE0') && ($('mlE0').classList.toggle('ml-on', eye === 0), $('mlE1').classList.toggle('ml-on', eye === 1),
        $('mlO0').classList.toggle('ml-on', obj === 0), $('mlO1').classList.toggle('ml-on', obj === 1),
        $('mlLp').classList.toggle('ml-on', lamp), $('mlLp').textContent = '光源：' + (lamp ? '開' : '關'),
        $('mlPut').disabled = slideOn,
        [0, 1, 2].forEach(function (k) { $('mlD' + k).classList.toggle('ml-on', dia === k); }));
      hints();
    }

    /* ---- 目鏡裡看到的 ---- */
    var hasFilter = (function () { try { var c = document.createElement('canvas').getContext('2d'); c.filter = 'blur(2px)'; return c.filter === 'blur(2px)'; } catch (e) { return false; } })();
    function view() {
      var cv = $('mlCv'); if (!cv) return; var g = cv.getContext('2d'), W = cv.width, R = W / 2;
      g.save(); g.clearRect(0, 0, W, W); g.beginPath(); g.arc(R, R, R, 0, 7); g.clip();
      var vt = $('mlVt'), br = $('mlBr');
      if (eye === 0) {
        g.fillStyle = '#2a2622'; g.fillRect(0, 0, W, W); g.fillStyle = '#b9ab9a'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center';
        if (window.SCI_LANG === 'en') { g.fillText('Your eye is not', R, R - 6); g.fillText('at the eyepiece', R, R + 26); } else { g.fillText('眼睛沒有', R, R - 6); g.fillText('看目鏡', R, R + 26); }
        vt.textContent = '視野（從側面看中）'; br.style.width = '0'; g.restore(); return;
      }
      var b = bright();
      vt.textContent = '視野 ' + (obj ? '400' : '100') + ' 倍' + (lamp ? (b < .5 ? '・太暗' : b > .9 ? '・太亮' : '・亮度適中') : '・沒有光');
      br.style.width = Math.min(100, b * 100) + '%';
      if (!lamp) { g.fillStyle = '#0c0b0a'; g.fillRect(0, 0, W, W); g.restore(); return; }
      g.fillStyle = '#fbf6e4'; g.fillRect(0, 0, W, W);
      var M = (obj ? 4 : 1) * M10 * (W / 150), df = Math.abs(defocus()), blur = slideOn ? Math.min(14, df * (obj ? 9 : 2.4)) * (W / 150) : 0;
      var vis = slideOn && df < (obj ? 1.6 : 6.5);
      if (vis && IMG.complete && IMG.naturalWidth) {
        var ax = A0.x - off.x, ay = A0.y - off.y;
        var paint = function (ox, oy, al) {
          g.save(); g.globalAlpha = al; g.translate(R + ox, R + oy); g.rotate(Math.PI); g.scale(M, M); g.drawImage(IMG, -ax, -ay); g.restore();
        };
        var fade = Math.max(0, 1 - df / (obj ? 1.6 : 6.5)); fade = Math.min(1, fade * 1.6);
        if (hasFilter) { g.filter = blur > .3 ? 'blur(' + blur.toFixed(1) + 'px)' : 'none'; paint(0, 0, fade); g.filter = 'none'; }
        else { var n = blur > .8 ? 6 : 1; for (var i = 0; i < n; i++) { var a = i / n * 6.283; paint(Math.cos(a) * blur * .6, Math.sin(a) * blur * .6, fade / (n > 1 ? n * .62 : 1)); } }
        if (st === 7 && !obj) {
          var tx = R - M * (TARGET.x - ax), ty = R - M * (TARGET.y - ay);
          g.strokeStyle = '#d9473a'; g.lineWidth = 4; g.beginPath(); g.arc(tx, ty, 26 * W / 300, 0, 7); g.stroke();
        }
      }
      if (b < .5) { g.fillStyle = 'rgba(10,8,6,' + Math.min(.85, (.5 - b) * 1.9 + .12) + ')'; g.fillRect(0, 0, W, W); }
      else if (b > .9) { g.fillStyle = 'rgba(255,255,250,' + Math.min(.7, (b - .9) * 6) + ')'; g.fillRect(0, 0, W, W); }
      /* 邊緣暗角 */
      var vg = g.createRadialGradient(R, R, R * .7, R, R, R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, W);
      g.restore();
    }
    function loop() {
      if (!alive || !box.isConnected) { alive = false; return; }
      if (shake > 0) { shake = Math.max(0, shake - .03); drawScope(); }
      view(); raf = requestAnimationFrame(loop);
    }
    try { labStop = function () { alive = false; cancelAnimationFrame(raf); }; } catch (e) {}

    function finish() {
      say('<b>完成！</b>現在看到的是放大 <b>10 × 40 = 400 倍</b>的洋蔥表皮細胞：<b>細胞壁</b>圍成長方形的格子，每個細胞裡有被碘液染成深色的<b>細胞核</b>。最後回答三個問題。', 'good');
      box.querySelectorAll('.ml-hint').forEach(function (b) { b.classList.remove('ml-hint'); });
      var Q = [
        ['目鏡是 10×、物鏡是 40×，放大倍率是多少？', ['400 倍', '50 倍', '4000 倍'], 0, '放大倍率 = 目鏡倍率 × 物鏡倍率 = 10 × 40 = <b>400 倍</b>。'],
        ['從低倍換到高倍後，視野會怎樣？', ['變暗，看到的細胞數變少、變大', '變亮，看到的細胞數變多', '亮度和細胞數都不變'], 0, '高倍時看到的範圍變小，細胞變大、數目變少，進入的光也變少，所以<b>視野變暗</b>，要把光圈調大。'],
        ['影像在視野的右下方，要把它移到中央，玻片要往哪裡移？', ['往右下方', '往左上方', '往右上方'], 0, '影像和玻片移動的方向相反，所以<b>影像在哪裡，玻片就往哪裡移</b>：往右下方。']
      ], qi = 0, el = $('mlQ');
      function ask() {
        if (qi >= Q.length) { el.innerHTML = '<p class="ml-say ml-good"><b>顯微鏡操作過關！</b></p>'; try { labDone(unitIdx, '顯微鏡操作過關'); } catch (e) {} return; }
        var q = Q[qi];
        el.innerHTML = '<div class="ml-q"><p>' + (qi + 1) + '／' + Q.length + '　' + q[0] + '</p><div class="ops">' + q[1].map(function (o, i) { return '<button class="ml-b" type="button" data-i="' + i + '">' + o + '</button>'; }).join('') + '</div><div class="ex"></div></div>';
        el.querySelectorAll('.ops .ml-b').forEach(function (b) {
          b.onclick = function () {
            var i = +b.dataset.i, ex = el.querySelector('.ex');
            if (i === q[2]) { b.classList.add('ml-right'); try { SFX.good(); } catch (e) {} ex.innerHTML = q[3]; el.querySelectorAll('.ops .ml-b').forEach(function (x) { x.disabled = true; }); qi++; setTimeout(ask, 1500); }
            else { b.classList.add('ml-wrong'); b.disabled = true; try { SFX.bad(); } catch (e) {} ex.innerHTML = '再想想。' + q[3].replace(/<b>[^<]*<\/b>/, '…'); }
          };
        });
      }
      ask();
    }
  }
  window.MICRO_LAB = build;
  window.MICRO_ASSETS = { scope: scopeSVG, hold: holdSVG, obj: objSVG };

  /* 接手 D 島第 1 棟的實驗 */
  var tries = 0;
  (function hook() {
    if (typeof renderLab === 'function' && typeof UNITS !== 'undefined' && typeof PROG !== 'undefined') {
      if (!/顯微鏡/.test((UNITS[0] && (UNITS[0].title || UNITS[0].short)) || '')) return;
      var orig = renderLab;
      window.renderLab = renderLab = function (e) {
        if (e !== 0) return orig(e);
        try { labFired = false; if (labStop) { labStop(); labStop = null; } } catch (x) {}
        var t = document.getElementById('cLab'); t.innerHTML = '';
        try { document.getElementById('cLabDone').hidden = !PROG.labs[1]; } catch (x) {}
        build(t, 0);
        try { updateStampRow(0); } catch (x) {}
      };
      try { if (typeof current !== 'undefined' && current === 0) renderLab(0); } catch (x) {}
      return;
    }
    if (++tries < 80) setTimeout(hook, 250);
  })();
})();
