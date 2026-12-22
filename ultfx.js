/* UltFX 3：理化獸招式特效。18 隻理化獸（6 系 × 3 階段）各有一段自己的大招過場動畫和一招自己的普攻。作者：辛巴王
 *
 * UltFX.play(key, {stage, dir, caster:{img,key}, targets:[{img,key,foe,self}], onHit(i), step, full, speed, sfx(name), formula}) → Promise
 *   key：fire1…wind3；step：電系三連擊的第幾下（0、1、2），其他系不用
 *   full：true 整個螢幕演出（點一下畫面快轉）；false 只演在戰場框裡（連續攻擊、同學平板同步畫面用，不擋住題目和按鈕）
 *   onHit(i)：動畫收尾、戰場重新出現的那一刻呼叫，傷害數字才看得到
 * UltFX.normal(key, {stage, from:{x,y}, to:{x,y}, size}) → Promise（打中的那一刻完成；後面的餘波自己播完）
 *
 * 場景一律用「我方在左、對手在右」來寫，紅隊放招時整個畫面左右翻轉（文字和颱風不翻）。
 * 閃光限制：全畫面閃白每 0.45 秒最多一次，避免連續強光閃爍（學生會盯著螢幕看）。 */
(function () {
  'use strict';
  var RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
  function R(a, b) { return Math.random() * (b - a) + a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function eOut(t) { return 1 - Math.pow(1 - t, 3); }
  function eIn(t) { return t * t * t; }
  function eIO(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eBack(t) { var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function eEl(t) { return t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * sin((t * 9 - .75) * TAU / 3) + 1; }
  function hill(t) { return sin(clamp(t, 0, 1) * PI); }
  function rgb(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(c, a) { return 'rgba(' + rgb(c).join() + ',' + a + ')'; }
  function hash(i) { var x = sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  /* ===== 預先畫好的小圖（發光點、火團、煙、葉片…），畫面上只做貼圖，平板才跑得動 ===== */
  var SPR = {};
  function memo(k, f) { return SPR[k] || (SPR[k] = f()); }
  function glowS(c) { return memo('g' + c, function () {
    var s = mk(64, 64), g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.16, rgba(c, 1)); gr.addColorStop(.42, rgba(c, .38)); gr.addColorStop(.7, rgba(c, .1)); gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s; }); }
  function softS(c) { return memo('s' + c, function () {
    var s = mk(64, 64), g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, rgba(c, 1)); gr.addColorStop(.5, rgba(c, .5)); gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s; }); }
  /* 不規則的雲煙、火團：很多小圓疊起來，v 是第幾種長相 */
  function puffS(c, v) { return memo('p' + c + v, function () {
    var s = mk(128, 128), g = s.getContext('2d'), i;
    for (i = 0; i < 26; i++) { var a = hash(v * 50 + i) * TAU, d = Math.sqrt(hash(v * 70 + i * 3)) * 34, r = 12 + hash(v * 30 + i * 7) * 20, x = 64 + cos(a) * d, y = 64 + sin(a) * d, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(c, .34)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    return s; }); }
  function shapeS(type, c) { return memo('h' + type + c, function () {
    var s = mk(48, 48), g = s.getContext('2d'), i, a; g.translate(24, 24); g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = c;
    if (type === 'leaf') { g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(-4, -16, 20, 0); g.quadraticCurveTo(-4, 16, -20, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-18, 0); g.lineTo(16, 0); g.stroke(); }
    else if (type === 'petal') { g.beginPath(); g.moveTo(-18, 0); g.bezierCurveTo(-8, -18, 14, -16, 18, -4); g.lineTo(13, 0); g.lineTo(18, 4); g.bezierCurveTo(14, 16, -8, 18, -18, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-2, -4, 9, 4, .1, 0, TAU); g.fill(); }
    else if (type === 'feather') { g.beginPath(); g.moveTo(-20, 3); g.quadraticCurveTo(-6, -13, 20, -5); g.quadraticCurveTo(8, 10, -20, 3); g.fill(); g.strokeStyle = 'rgba(255,225,150,.95)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-23, 5); g.quadraticCurveTo(0, 2, 18, -4); g.stroke(); g.strokeStyle = 'rgba(120,190,180,.6)'; g.lineWidth = 1; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-8 + i * 6, 2 - i); g.lineTo(-4 + i * 6, -6); g.stroke(); } }
    else if (type === 'rock') { g.beginPath(); for (i = 0; i < 7; i++) { a = i / 7 * TAU; var r = 14 + hash(i + c.length) * 8; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = 'rgba(255,240,210,.4)'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(0, -17); g.lineTo(8, -6); g.lineTo(-4, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(-8, 16); g.lineTo(14, 10); g.lineTo(6, 0); g.lineTo(-4, 4); g.closePath(); g.fill(); }
    else if (type === 'shard') { g.beginPath(); g.moveTo(0, -22); g.lineTo(9, 0); g.lineTo(0, 22); g.lineTo(-9, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 22); g.lineTo(-9, 0); g.closePath(); g.fill(); }
    else if (type === 'bubble') { g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.stroke(); g.globalAlpha = .25; g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-7, -8, 5, 3, -.7, 0, TAU); g.fill(); }
    else if (type === 'heart') { g.beginPath(); g.moveTo(0, 17); g.bezierCurveTo(-26, -2, -14, -20, 0, -8); g.bezierCurveTo(14, -20, 26, -2, 0, 17); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-8, -6, 4, 3, -.6, 0, TAU); g.fill(); }
    else if (type === 'plus') { g.fillRect(-5, -16, 10, 32); g.fillRect(-16, -5, 32, 10); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-2, -13, 4, 26); g.fillRect(-13, -2, 26, 4); }
    else if (type === 'star') { g.beginPath(); for (i = 0; i < 8; i++) { a = i / 8 * TAU; var q = i % 2 ? 4 : 21; g.lineTo(cos(a) * q, sin(a) * q); } g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); }
    else if (type === 'seed') { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.4; for (i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(sin(i * .3) * 19, -cos(i * .3) * 19); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sin(i * .3) * 19, -cos(i * .3) * 19, 1.8, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 15); g.stroke(); g.fillStyle = '#a9824a'; g.beginPath(); g.ellipse(0, 17, 2.4, 5, 0, 0, TAU); g.fill(); }
    else if (type === 'note') { g.beginPath(); g.ellipse(-8, 12, 8, 6, -.4, 0, TAU); g.fill(); g.fillRect(-2, -16, 3, 28); g.beginPath(); g.moveTo(1, -16); g.quadraticCurveTo(16, -10, 11, 4); g.quadraticCurveTo(12, -5, 1, -7); g.fill(); }
    else if (type === 'fly') { g.beginPath(); g.ellipse(-9, -7, 10, 8, .6, 0, TAU); g.ellipse(9, -7, 10, 8, -.6, 0, TAU); g.ellipse(-7, 8, 7, 6, -.5, 0, TAU); g.ellipse(7, 8, 7, 6, .5, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-10, -8, 3, 0, TAU); g.arc(10, -8, 3, 0, TAU); g.fill(); g.fillStyle = '#4a3a2a'; g.fillRect(-1.5, -9, 3, 20); }
    return s; }); }

  /* 理化獸立繪：需要時染成單色剪影 */
  var IMGS = {};
  function pic(url) {
    if (!url) return null; if (IMGS[url]) return IMGS[url];
    var o = IMGS[url] = { ok: false, t: {}, i: new Image() };
    o.i.onload = function () { o.ok = true; o.w = o.i.naturalWidth; o.h = o.i.naturalHeight; };
    o.i.src = url; if (o.i.complete && o.i.naturalWidth) o.i.onload();
    o.tint = function (c) { if (o.t[c]) return o.t[c]; var s = mk(o.w, o.h), g = s.getContext('2d'); g.drawImage(o.i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, o.w, o.h); return (o.t[c] = s); };
    return o;
  }

  /* ===== 引擎 ===== */
  function Eng(box, full, z) {
    this.box = box; this.full = full;
    var cv = this.cv = document.createElement('canvas'); cv.className = 'ultfx-canvas'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:' + (full ? 'fixed' : 'absolute') + ';inset:0;width:100%;height:100%;z-index:' + z + ';display:none;' + (full ? 'touch-action:manipulation;cursor:pointer' : 'pointer-events:none');
    if (!full && getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.appendChild(cv); this.x = cv.getContext('2d'); this.ps = []; this.ls = []; this.q = 1; this.acc = {};
  }
  var E = Eng.prototype;
  E.size = function () {
    var w = this.full ? innerWidth : this.box.clientWidth, h = this.full ? innerHeight : this.box.clientHeight;
    this.W = Math.max(1, w); this.H = Math.max(1, h); this.m = Math.min(this.W, this.H);
    var d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1300000 * this.q / (this.W * this.H)));
    this.d = d; this.cv.width = Math.round(this.W * d); this.cv.height = Math.round(this.H * d);
    this.k = clamp(Math.sqrt(this.W * this.H) / 800, .38, 1.7);      /* 粒子與線條的粗細 */
  };
  E.reset = function () { var x = this.x, d = this.d; x.setTransform(d, 0, 0, d, 0, 0); if (this.mir) { x.translate(this.W, 0); x.scale(-1, 1); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
  /* --- 時間 --- */
  E.S = function (a, b) { return clamp((this.t - a) / (b - a), 0, 1); };
  E.on = function (a, b) { return this.t >= a && this.t < b; };
  E.once = function (id, at, fn) { if (this.t >= at && !this.did[id]) { this.did[id] = 1; fn.call(this); } };
  E.rate = function (id, n, fn) { var a = (this.acc[id] || 0) + n * this.dt / 1000 * (this.q < 1 ? .55 : 1); var c = Math.min(40, Math.floor(a)); this.acc[id] = a - Math.floor(a); for (var i = 0; i < c; i++) fn.call(this, i); };
  E.snd = function (n) { try { this.o.sfx && this.o.sfx(n); } catch (e) {} };
  /* --- 粒子：type 為 dot（發光點）、streak（拉長的光）、puff（煙火團）或上面的小圖 --- */
  E.add = function (x, y, o) {
    if (this.ps.length > (this.q < 1 ? 420 : 900)) return;
    var k = this.k, l = o.life || 700;
    this.ps.push({ x: x, y: y, vx: (o.vx || 0) * k, vy: (o.vy || 0) * k, g: (o.g || 0) * k, dr: o.drag || .985, s: (o.size || 6) * k, gs: o.grow || 0, c: o.c || '#ffffff', ty: o.type || 'dot', l: l, m: l, r: o.rot != null ? o.rot : R(0, TAU), w: o.spin != null ? o.spin : R(-.12, .12), add: o.add != null ? o.add : !o.type || o.type === 'dot' || o.type === 'streak', v: Math.floor(R(0, 4)), a: o.a || 1, tx: o.tx, ty2: o.ty, bk: o.back });
  };
  E.burst = function (x, y, cs, n, sp, o) { for (var i = 0; i < n; i++) { var a = R(0, TAU), s = R(sp * .25, sp); this.add(x, y, Object.assign({ vx: cos(a) * s, vy: sin(a) * s, c: pick(cs), size: R(4, 12), life: R(400, 1000), drag: .95 }, o || {})); } };
  E.parts = function (back) {
    var x = this.x, f = this.dt / 16.67, i, p;
    for (i = this.ps.length - 1; i >= 0; i--) {
      p = this.ps[i]; if (!!p.bk !== !!back) continue;
      p.l -= this.dt; if (p.l <= 0) { this.ps[i] = this.ps[this.ps.length - 1]; this.ps.pop(); continue; }
      if (p.tx != null) { p.vx += (p.tx - p.x) * .012 * f; p.vy += (p.ty2 - p.y) * .012 * f; }
      var d = Math.pow(p.dr, f); p.vx *= d; p.vy = p.vy * d + p.g * f; p.x += p.vx * f; p.y += p.vy * f; p.r += p.w * f; p.s += p.gs * f * this.k;
      var u = p.l / p.m; x.globalAlpha = clamp(Math.min(u * 1.8, (1 - u) * 12), 0, 1) * p.a; x.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
      var z = p.s * 2;
      if (p.ty === 'dot') { z *= 1.7; x.drawImage(glowS(p.c), p.x - z / 2, p.y - z / 2, z, z); continue; }
      x.save(); x.translate(p.x, p.y);
      if (p.ty === 'streak') { var v = Math.sqrt(p.vx * p.vx + p.vy * p.vy); x.rotate(Math.atan2(p.vy, p.vx)); x.drawImage(glowS(p.c), -z / 2 - v * 3, -z * .3, z + v * 3.4, z * .6); }
      else { x.rotate(p.r); x.drawImage(p.ty === 'puff' ? puffS(p.c, p.v) : shapeS(p.ty, p.c), -z / 2, -z / 2, z, z); }
      x.restore();
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  };
  /* --- 畫面元素 --- */
  E.fill = function (stops, a) { var x = this.x, W = this.W, H = this.H, g = x.createLinearGradient(0, 0, 0, H); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.save(); x.globalAlpha = a == null ? 1 : a; x.fillStyle = g; x.fillRect(-W * .3, -H * .3, W * 1.6, H * 1.6); x.restore(); };
  E.flat = function (c, a) { if (a <= 0) return; var x = this.x; x.save(); x.globalAlpha = Math.min(1, a); x.fillStyle = c; x.fillRect(-this.W * .3, -this.H * .3, this.W * 1.6, this.H * 1.6); x.restore(); };
  E.glow = function (X, Y, r, c, a) { if (a <= 0 || r <= 0) return; var x = this.x; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(glowS(c), X - r, Y - r, r * 2, r * 2); x.restore(); };
  E.soft = function (X, Y, r, c, a, sq) { if (a <= 0 || r <= 0) return; var x = this.x; x.save(); x.globalAlpha = Math.min(1, a); sq = sq || 1; x.drawImage(softS(c), X - r, Y - r * sq, r * 2, r * 2 * sq); x.restore(); };
  E.puff = function (X, Y, r, c, v, rot, a, add) { if (a <= 0 || r <= 0) return; var x = this.x; x.save(); if (add) x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.translate(X, Y); x.rotate(rot || 0); x.drawImage(puffS(c, v % 4), -r, -r, r * 2, r * 2); x.restore(); };
  /* 旋轉的放射光芒 */
  E.rays = function (X, Y, n, r, rot, c, a, add) { if (a <= 0) return; var x = this.x; x.save(); x.translate(X, Y); x.rotate(rot); if (add) x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.fillStyle = c; x.beginPath(); for (var i = 0; i < n; i++) { var b = i / n * TAU, w = PI / n * (.55 + .35 * hash(i)); x.moveTo(0, 0); x.lineTo(cos(b - w) * r, sin(b - w) * r); x.lineTo(cos(b + w) * r, sin(b + w) * r); x.closePath(); } x.fill(); x.restore(); };
  /* 漫畫集中線 */
  E.lines = function (X, Y, r0, c, a) { if (a <= 0 || RM.matches) return; var x = this.x, L = this.W + this.H, s = Math.floor(this.t / 60) * 31; x.save(); x.globalAlpha = Math.min(1, a); x.fillStyle = c; x.beginPath(); for (var i = 0; i < 70; i++) { var b = hash(i + s) * TAU, w = .004 + hash(i * 3 + s) * .014, r = r0 * (.8 + hash(i * 7 + s) * .7); x.moveTo(X + cos(b) * r, Y + sin(b) * r); x.lineTo(X + cos(b - w) * L, Y + sin(b - w) * L); x.lineTo(X + cos(b + w) * L, Y + sin(b + w) * L); x.closePath(); } x.fill(); x.restore(); };
  /* 橫向速度線 */
  E.streaks = function (c, a, n, ang) { if (a <= 0) return; var x = this.x, W = this.W, H = this.H; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.translate(W / 2, H / 2); x.rotate(ang || 0); x.fillStyle = c; for (var i = 0; i < n; i++) { var L = W * (.3 + hash(i) * .7), v = 2.2 + hash(i * 5) * 2.4, px = ((this.t * v * W / 1000 + hash(i * 3) * W * 3) % (W * 3)) - W * 1.8; x.fillRect(px, (hash(i * 9) - .5) * H * 1.6, L, (1 + hash(i * 11) * 3.5) * this.k); } x.restore(); };
  E.ring = function (X, Y, r, w, c, a, sq, rot) { if (a <= 0 || r <= 0) return; var x = this.x; x.save(); x.globalCompositeOperation = 'lighter'; x.translate(X, Y); x.rotate(rot || 0); x.strokeStyle = c; x.globalAlpha = Math.min(1, a) * .35; x.lineWidth = w * 2.6; x.beginPath(); x.ellipse(0, 0, r, r * (sq || 1), 0, 0, TAU); x.stroke(); x.globalAlpha = Math.min(1, a); x.lineWidth = w; x.stroke(); x.restore(); };
  /* 往外擴的衝擊波，t0 起算 dur 毫秒 */
  E.shock = function (X, Y, t0, dur, r, c, sq, w) { var p = this.S(t0, t0 + dur); if (p <= 0 || p >= 1) return; this.ring(X, Y, r * eOut(p), (w || 16) * (1 - p) * this.k + 1, c, 1 - p, sq); };
  E.poly = function (pts, c, a) { var x = this.x; x.save(); if (a != null) x.globalAlpha = a; x.fillStyle = c; x.beginPath(); pts.forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.closePath(); x.fill(); x.restore(); };
  /* 閃電：同一個 seed 會長一樣，約每 70 毫秒換一次形狀 */
  E.bolt = function (ax, ay, bx, by, w, c, a, seed, br) {
    if (a <= 0) return; var x = this.x, n = 14, s = (seed || 0) * 97 + Math.floor(this.t / 70), dx = bx - ax, dy = by - ay, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, pts = [[ax, ay]], i;
    for (i = 1; i < n; i++) { var j = (hash(s + i * 13) - .5) * L * .16 * hill(i / n + .12); pts.push([ax + dx * i / n + nx * j, ay + dy * i / n + ny * j]); } pts.push([bx, by]);
    x.save(); x.globalCompositeOperation = 'lighter'; x.lineJoin = 'round'; x.lineCap = 'round'; w *= this.k;
    var path = function () { x.beginPath(); pts.forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); };
    [[5, .16], [2.4, .5]].forEach(function (q) { x.globalAlpha = a * q[1]; x.strokeStyle = c; x.lineWidth = w * q[0]; path(); x.stroke(); });
    x.globalAlpha = a; x.strokeStyle = '#ffffff'; x.lineWidth = w; path(); x.stroke();
    x.lineWidth = w * .5; x.strokeStyle = c; for (i = 2; i < n && br !== 0; i += 3) { var q = pts[i], g = (hash(s + i * 5) - .5) * 2.4 + Math.atan2(dy, dx), l = L * (.1 + hash(s + i) * .16); x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] + cos(g) * l * .5 + nx * l * .12, q[1] + sin(g) * l * .5 + ny * l * .12); x.lineTo(q[0] + cos(g) * l, q[1] + sin(g) * l); x.stroke(); }
    x.restore();
  };
  /* 月牙形的刀光 */
  E.moon = function (X, Y, r, rot, c, a, thick) { if (a <= 0) return; var x = this.x; x.save(); x.translate(X, Y); x.rotate(rot); x.globalCompositeOperation = 'lighter'; [[1, .4, c], [.72, .8, c], [.4, 1, '#ffffff']].forEach(function (q) { var h = r * (thick || .42) * q[0]; x.globalAlpha = Math.min(1, a) * q[1]; x.fillStyle = q[2]; x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(r * .62 + h, 0, 0, r); x.quadraticCurveTo(r * .62 - h * .6, 0, 0, -r); x.fill(); }); x.restore(); };
  /* 立繪：腳底在 (X,Y)，高 h。facing 1 朝右、-1 朝左 */
  E.sp = function (o, X, Y, h, opt) {
    var p = o && pic(o.img); if (!p || !p.ok) return; opt = opt || {};
    var x = this.x, right = /^wind/.test(o.key || ''), want = opt.face || (o.foe ? -1 : 1), fl = (want > 0) !== right ? -1 : 1, w = h * p.w / p.h, lim = h * 1.25; if (w > lim) { h *= lim / w; w = lim; }
    x.save(); x.translate(X, Y); if (opt.rot) { x.translate(0, -h / 2); x.rotate(opt.rot); x.translate(0, h / 2); }
    x.scale(fl * (opt.sx || 1), opt.sy || 1); if (opt.add) x.globalCompositeOperation = 'lighter'; x.globalAlpha = opt.a == null ? 1 : clamp(opt.a, 0, 1);
    x.drawImage(opt.tint ? p.tint(opt.tint) : p.i, -w / 2, -h, w, h);
    if (opt.wash && opt.wa > 0) { x.globalAlpha *= clamp(opt.wa, 0, 1); x.drawImage(p.tint(opt.wash), -w / 2, -h, w, h); }
    x.restore();
  };
  E.shadow = function (X, Y, r, a) { var x = this.x; x.save(); x.globalAlpha = a == null ? .35 : a; x.fillStyle = '#000'; x.beginPath(); x.ellipse(X, Y, r, r * .24, 0, 0, TAU); x.fill(); x.restore(); };
  /* 大字：描邊漫畫字，不跟著畫面翻轉 */
  E.text = function (s, X, Y, z, c, o) { o = o || {}; var a = o.a == null ? 1 : o.a; if (a <= 0 || z <= 0) return; var x = this.x; x.save(); x.translate(X, Y); if (this.mir) x.scale(-1, 1); x.rotate((o.rot || 0) * (this.mir ? -1 : 1)); if (o.sx) x.scale(o.sx, 1); x.globalAlpha = Math.min(1, a); x.font = (o.w || 900) + ' ' + z + 'px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (o.o) { x.strokeStyle = o.o; x.lineWidth = z * (o.ow || .16); x.strokeText(s, 0, 0); } if (o.o2 && c !== '#ffffff' && c !== '#dffaff' && c !== '#d8fff4') { x.strokeStyle = o.o2; x.lineWidth = z * .07; x.strokeText(s, 0, 0); } x.fillStyle = c; x.fillText(s, 0, 0); x.restore(); };
  /* 印章般砸下來的一個大字 */
  E.kanji = function (s, t0, dur, X, Y, z, c, o) { var p = this.S(t0, t0 + 190), q = this.S(t0 + dur - 260, t0 + dur); if (p <= 0 || q >= 1) return; this.text(s, X, Y, z * lerp(3.2, 1, eOut(p)) * (1 + q * .5), c, { a: Math.min(1, p * 1.4) * (1 - q), rot: lerp(-.35, -.08, eOut(p)), o: o || 'rgba(0,0,0,.75)', ow: .13, o2: '#ffffff' }); };
  /* 魔法陣：外圈寫這一系的理化式子 */
  E.circle = function (X, Y, r, rot, c, a, sq, f) {
    if (a <= 0 || r <= 1) return; f = f || this.o.formula || 'H₂O';
    var s = memo('mc' + c + f, function () {
      var v = mk(512, 512), g = v.getContext('2d'), i, n, un = f + '　✦　'; g.translate(256, 256); g.strokeStyle = c; g.fillStyle = c;
      [[246, 5], [234, 2], [186, 3], [122, 2], [112, 5], [40, 3]].forEach(function (q) { g.lineWidth = q[1]; g.beginPath(); g.arc(0, 0, q[0], 0, TAU); g.stroke(); });
      g.lineWidth = 3; for (n = 0; n < 2; n++) { g.beginPath(); for (i = 0; i <= 3; i++) { var b = i / 3 * TAU + n * PI / 3; g.lineTo(cos(b) * 186, sin(b) * 186); } g.stroke(); }
      for (i = 0; i < 6; i++) { var e = i / 6 * TAU; g.beginPath(); g.arc(cos(e) * 186, sin(e) * 186, 15, 0, TAU); g.stroke(); g.beginPath(); g.arc(cos(e) * 186, sin(e) * 186, 6, 0, TAU); g.fill(); }
      for (i = 0; i < 36; i++) { g.save(); g.rotate(i / 36 * TAU); g.fillRect(-1.5, 92, 3, i % 3 ? 8 : 16); g.restore(); }
      g.font = '700 27px "Noto Sans TC","PingFang TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var w = g.measureText(un).width, rep = Math.max(1, Math.round(210 * TAU / w)), full = ''; for (i = 0; i < rep; i++) full += un;
      var tot = g.measureText(full).width, at = 0; full.split('').forEach(function (ch) { var cw = g.measureText(ch).width; g.save(); g.rotate((at + cw / 2) / tot * TAU); g.fillText(ch, 0, -210); g.restore(); at += cw; });
      return v; });
    var x = this.x; x.save(); x.globalCompositeOperation = 'lighter'; x.translate(X, Y); if (this.mir) x.scale(-1, 1); x.scale(1, sq || 1); x.rotate(rot); x.globalAlpha = Math.min(1, a); x.drawImage(s, -r, -r, r * 2, r * 2); x.restore();
  };
  /* --- 鏡頭 --- */
  E.shake = function (n) { if (!RM.matches) this.sh = Math.max(this.sh, n * this.k); };
  E.flash = function (c, a) { if (this.t - this.lf < 450) a *= .25; else this.lf = this.t; this.fl = RM.matches ? a * .3 : a; this.fc = c || '#ffffff'; };
  E.boom = function (n, s) { this.shake(n); this.zb = 1; this.snd(s || 'boom'); };
  E.cam = function (z, X, Y, rot) { var x = this.x; x.translate(X, Y); x.rotate(rot || 0); x.scale(z, z); x.translate(-X, -Y); };
  /* 四濺的火團爆炸 */
  E.fireball = function (X, Y, t0, dur, r, cs) { var p = this.S(t0, t0 + dur); if (p <= 0 || p >= 1) return; var i, e = eOut(p); for (i = 0; i < 22; i++) { var a = hash(i) * TAU, d = r * e * (.2 + hash(i * 3) * .8), z = r * (.35 + hash(i * 7) * .4) * (.4 + e * .8); this.puff(X + cos(a) * d, Y + sin(a) * d * .85 - p * r * .25, z, cs[Math.min(cs.length - 1, Math.floor(p * cs.length + hash(i * 5) * .8))], i, a + p * 2, (1 - p) * 1.3, i % 3 > 0); } this.glow(X, Y, r * 1.6 * (1 - p * .4), cs[0], (1 - p) * .9); };
  E.each = function (fn) { for (var i = 0; i < this.F.length; i++) fn.call(this, this.F[i], i); };
  E.pals = function (fn) { for (var i = 0; i < this.A.length; i++) fn.call(this, this.A[i], i); };
  E.foes = function (fn) { this.each(function (f, i) { var o = (fn && fn.call(this, f, i)) || {}; if (o.hide) return; var y = f.y + (o.dy || 0); if (!o.ns) this.shadow(f.x + (o.dx || 0), f.y, f.s * .36, .35 * clamp(1 + (o.dy || 0) / (f.s * 2), .15, 1)); this.sp(f.o, f.x + (o.dx || 0), y, f.s * (o.z || 1), o); }); };
  E.mates = function (fn) { this.pals(function (f, i) { if (f.me) return; var o = (fn && fn.call(this, f, i)) || {}; this.shadow(f.x, f.y, f.s * .34, .3); this.sp(f.o, f.x + (o.dx || 0), f.y + (o.dy || 0), f.s * (o.z || 1), o); }); };
  E.me = function (o) { o = o || {}; var c = this.C; if (!o.ns) this.shadow(c.x + (o.dx || 0), c.y, c.s * .36, .35); this.sp(this.o.caster, c.x + (o.dx || 0), c.y + (o.dy || 0), c.s * (o.z || 1), o); };
  /* 站位：寬螢幕左右對峙；直拿手機時我方在左下、對手在右上 */
  E.layout = function () {
    var W = this.W, H = this.H, o = this.o, port = W < H * 1.05, st = +(o.key.slice(-1)) || 1, i;
    this.port = port; this.hz = H * (port ? .44 : .55);
    var cs = (port ? Math.min(W * .5, H * .3) : Math.min(H * .46, W * .34)) * [.8, .92, 1.06][st - 1];
    this.C = { x: W * (port ? .27 : .24), y: H * (port ? .76 : .85), s: cs };
    var fo = o.targets.filter(function (t) { return t.foe; }), al = o.targets.filter(function (t) { return !t.foe && !t.self; });
    var fs = (port ? Math.min(W * .36, H * .2) : Math.min(H * .34, W * .24)) * (fo.length > 3 ? .74 : fo.length > 1 ? .86 : 1.05), G = fo.length < 2 ? [[0, 0]] : fo.length === 2 ? [[-.1, .05], [.12, -.04]] : [[-.14, .05], [.15, .06], [.02, -.08], [.2, -.1], [-.17, -.1]];
    this.F = fo.map(function (t, j) { var g = G[j % 5]; return { o: t, x: W * ((port ? .69 : .74) + g[0] * (port ? 1.25 : 1)), y: H * ((port ? .6 : .82) + g[1] * (port ? .8 : 1)), s: fs }; });
    this.fx = W * (port ? .69 : .74); this.fy = H * (port ? .6 : .82) - fs * .45; this.fs = fs; this.gy = H * (port ? .6 : .82);
    if (!this.F.length) this.fy = this.gy - H * .12;
    var as = cs * .58 / [.8, .92, 1.06][st - 1], AP = port ? [[.12, .6], [.4, .585], [.6, .8], [.84, .77]] : [[.1, .74], [.4, .76], [.44, .93], [.07, .95]];
    this.A = al.map(function (t, j) { var g = AP[j % 4]; return { o: t, x: W * g[0], y: H * g[1], s: as }; }); this.A.push({ me: 1, o: o.caster, x: this.C.x, y: this.C.y, s: cs });
  };
  E.tick = function (dt) {
    var s = this.def, me = this; dt *= this.sp0 * this.fast; this.dt = dt; this.t += dt; var t = this.t, x = this.x;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, this.cv.width, this.cv.height);
    this.mir = this.o.dir < 0; this.reset(); x.save();
    if (this.sh > .3) { x.translate(R(-this.sh, this.sh), R(-this.sh, this.sh)); x.rotate(R(-.0006, .0006) * this.sh); this.sh *= Math.pow(.92, dt / 16.67); }
    s.draw.call(this); x.restore();
    /* 命中瞬間的放射模糊：把畫面本身放大疊上去 */
    if (this.zb > .04 && !RM.matches && this.q >= 1) { var W = this.cv.width, H = this.cv.height; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (var i = 1; i < 4; i++) { var z = 1 + .05 * i * this.zb; x.globalAlpha = .22 * this.zb; x.drawImage(this.cv, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } x.restore(); this.zb *= Math.pow(.86, dt / 16.67); }
    if (this.fl > .02) { this.flat(this.fc, this.fl); this.fl *= Math.pow(.9, dt / 16.67); }
    /* 上下黑邊和招式名 */
    var b = eOut(this.S(0, 260)) * (1 - eIn(this.S(s.dur - 200, s.dur))), bh = this.H * (this.full ? .065 : .05) * b;
    x.fillStyle = '#000'; x.fillRect(0, 0, this.W, bh); x.fillRect(0, this.H - bh, this.W, bh);
    if (this.full && !this.fastSet && t > 500 && t < s.dur - 300) this.text('點一下快轉', this.mir ? this.W * .1 + 14 : this.W * .9 - 14, this.H - bh / 2, Math.min(15, bh * .5), 'rgba(255,255,255,.65)', { w: 500 });
    if (t >= s.dur - 60) this.hitAll();
    var out = this.S(s.dur, s.dur + 300); this.cv.style.opacity = String(Math.min(1, t / 120) * (1 - out));
    return t < s.dur + 300;
  };
  E.hitAll = function () { if (this.hitd) return; this.hitd = 1; for (var i = 0; i < this.o.targets.length; i++) try { this.o.onHit && this.o.onHit(i); } catch (e) { console.error('[UltFX] onHit', e); } };
  E.start = function (o) {
    this.o = o; this.def = SC[o.key]; if (typeof this.def === 'function') this.def = this.def(o.step || 0);
    this.t = 0; this.dt = 16; this.did = {}; this.acc = {}; this.ps.length = 0; this.sh = 0; this.fl = 0; this.lf = -999; this.zb = 0; this.hitd = 0; this.fast = 1; this.fastSet = 0; this.sp0 = (o.speed || 1) * (RM.matches ? 1.8 : 1); this.mem = {};
    this.cv.style.display = 'block'; this.cv.style.opacity = 0; this.size(); this.layout();
  };
  E.stop = function () { this.hitAll(); this.cv.style.display = 'none'; this.cv.width = this.cv.height = 1; this.ps.length = 0; };
  E.run = function (o) {
    var me = this; this.start(o);
    return new Promise(function (res) {
      var last = 0, slow = 0, n = 0, dead = false, W0 = me.full ? innerWidth : me.box.clientWidth, H0 = me.full ? innerHeight : me.box.clientHeight;
      var end = function () { if (dead) return; dead = true; clearInterval(guard); me.cv.onpointerdown = null; me.stop(); res(); };
      if (me.full) me.cv.onpointerdown = function (e) { e.preventDefault(); me.fast = 3.5; me.fastSet = 1; };
      /* 分頁切到背景時畫面不會更新：時間到了直接收尾，戰鬥不能卡住 */
      var lim = Date.now() + (me.def.dur + 300) / me.sp0 * 2 + 1500, guard = setInterval(function () { if (Date.now() > lim || document.hidden || !me.cv.isConnected) end(); }, 400);
      requestAnimationFrame(function f(now) {
        if (dead) return; var dt = last ? now - last : 16; last = now;
        if (++n > 6) { slow = slow * .9 + dt * .1; if (slow > 30 && n > 24 && me.q > .3) { me.q *= .6; me.size(); n = 0; slow = 0; } }   /* 跑不動就自動降畫質 */
        var w = me.full ? innerWidth : me.box.clientWidth, h = me.full ? innerHeight : me.box.clientHeight; if (w !== W0 || h !== H0) { W0 = w; H0 = h; me.size(); me.layout(); me.mem = {}; }
        var go; try { go = me.tick(Math.min(dt, 50)); } catch (e) { console.error('[UltFX]', o.key, e); go = false; }
        if (go) requestAnimationFrame(f); else end();
      });
    });
  };
  var SC = {};

  /* ===== 共用佈景 ===== */
  E.ground = function (c1, c2, line) { var x = this.x, W = this.W, H = this.H, h = this.hz, g = x.createLinearGradient(0, h, 0, H), i; g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(-W * .3, h, W * 1.6, H * 1.1); if (line) { x.save(); x.strokeStyle = line; x.lineWidth = 1.5; x.beginPath(); for (i = -8; i <= 8; i++) { x.moveTo(W / 2 + i * W * .05, h); x.lineTo(W / 2 + i * W * .34, H * 1.05); } for (i = 1; i < 7; i++) { var y = h + (H - h) * i * i / 36; x.moveTo(-W * .3, y); x.lineTo(W * 1.3, y); } x.stroke(); x.restore(); } };
  E.stars = function (a, n) { if (a <= 0) return; var x = this.x; x.save(); x.fillStyle = '#fff'; for (var i = 0; i < (n || 70); i++) { x.globalAlpha = a * (.35 + .65 * abs(sin(this.t / 400 + i * 2.3))); var r = (.6 + hash(i * 3) * 1.6) * this.k * 1.3; x.fillRect(hash(i) * this.W, hash(i * 7) * this.H * .75, r, r); } x.restore(); };
  E.clouds = function (y, c, n, sp, a, z) { for (var i = 0; i < n; i++) { var u = (hash(i * 3) + this.t * sp / 10000 * (.6 + hash(i) * .8)) % 1.3 - .15; this.puff(u * this.W, y + (hash(i * 5) - .5) * this.H * .16, this.W * (.12 + hash(i * 9) * .12) * (z || 1), c, i, i, a); } };
  E.gather = function (cs, a, b) { if (!this.on(a, b)) return; var c = this.C, r = c.s * 1.1, cy = c.y - c.s * .5; this.rate('gather', 70, function () { var q = R(0, TAU), d = R(.7, 1.5) * r, v = d / 24 / this.k; this.add(c.x + cos(q) * d, cy + sin(q) * d, { vx: -cos(q) * v, vy: -sin(q) * v, c: pick(cs), size: R(3, 9), life: 420, drag: 1, type: Math.random() < .5 ? 'streak' : 'dot' }); }); };
  E.zzz = function (s, X, Y, t0, dur, z, c, o, rot) { var p = this.S(t0, t0 + 160), q = this.S(t0 + dur - 160, t0 + dur); if (p <= 0 || q >= 1) return; this.text(s, X + R(-2, 2), Y + R(-2, 2), z * eBack(p), c, { a: 1 - q, o: o || '#2a1520', o2: '#fff', rot: rot || 0 }); };

  /* ===================== 火 ===================== */
  /* 火羽雛：肚子鼓成氣球，打一個太陽大的噴嚏 */
  SC.fire1 = { dur: 3000, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, s = C.s, inf = eIO(this.S(250, 1450)), sn = this.S(1500, 1620), out = this.S(1500, 1950), mx = C.x + s * .42, my = C.y - s * .62, me = this;
    this.fill([[0, '#ff7a2a'], [.5, '#ffb347'], [1, '#ffe08a']]); this.rays(C.x, my, 16, W + H, t / 1600, '#ffd24a', .5); this.ground('#f79a3c', '#e8662a');
    if (sn > 0) this.lines(mx, my, s * .7, '#fff6d8', .5 * (1 - this.S(2200, 2700)));
    /* 小太陽火球 */
    var bp = eIn(this.S(1540, 2150)), big = this.S(1500, 2150), r = this.m * lerp(.05, .24, eOut(big)), bx = lerp(mx, this.fx, bp), by = lerp(my, this.fy, bp) - hill(bp) * H * .1;
    this.once('a', 260, function () { this.snd('charge'); }); this.once('b', 1500, function () { this.snd('whoosh'); this.shake(16); this.burst(mx, my, ['#fff3b0', '#ffb12e', '#ff5a1f'], 50, 16); });
    this.foes(function (f, i) { var h = this.S(2150, 2350); return { dx: h * me.k * 26 + (h ? R(-3, 3) : 0), dy: -hill(this.S(2150, 2700)) * f.s * .5, rot: hill(this.S(2150, 2700)) * .7, wash: '#3a1608', wa: h * .8, sx: 1 + (1 - inf) * 0 }; });
    if (this.on(1540, 2160)) {
      this.rate('tr', 120, function () { this.add(bx + R(-r, r) * .6, by + R(-r, r) * .6, { vx: R(-4, -1), vy: R(-2, 2), c: pick(['#fff3b0', '#ffb12e', '#ff5a1f']), type: 'puff', add: 1, size: R(16, 34), life: 420, grow: .4 }); });
      this.glow(bx, by, r * 2.6, '#ff8a2a', .9); this.rays(bx, by, 14, r * 1.7, t / 180, '#fff0a0', .75, 1); var x = this.x, g = x.createRadialGradient(bx - r * .3, by - r * .3, 0, bx, by, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(.6, '#ffc93a'); g.addColorStop(1, '#ff7a1f'); x.fillStyle = g; x.beginPath(); x.arc(bx, by, r, 0, TAU); x.fill();
      x.strokeStyle = '#7a2a08'; x.lineWidth = r * .09; x.lineCap = 'round'; x.beginPath(); x.moveTo(bx - r * .5, by - r * .3); x.lineTo(bx - r * .2, by - r * .12); x.lineTo(bx - r * .5, by + r * .05); x.moveTo(bx + r * .5, by - r * .3); x.lineTo(bx + r * .2, by - r * .12); x.lineTo(bx + r * .5, by + r * .05); x.stroke(); x.fillStyle = '#7a2a08'; x.beginPath(); x.ellipse(bx, by + r * .4, r * .22, r * .26, 0, 0, TAU); x.fill();
    }
    this.once('hit', 2150, function () { this.flash('#fff2c0', .85); this.boom(26, 'boom'); this.burst(this.fx, this.fy, ['#fff3b0', '#ffb12e', '#ff5a1f', '#ff2d10'], 90, 24, { type: 'streak' }); });
    this.fireball(this.fx, this.fy, 2150, 850, this.m * .42, ['#fff3b0', '#ffc23a', '#ff6a1f', '#a02408']); this.shock(this.fx, this.gy, 2150, 600, this.m * .8, '#fff0a0', .3, 26);
    /* 炸出一群小火雞影子 */
    var e = this.S(2150, 2900); if (e > 0 && e < 1) for (var i = 0; i < 9; i++) { var a = -PI * (i + .5) / 9, d = this.m * (.15 + .5 * eOut(e)); this.sp(this.o.caster, this.fx + cos(a) * d, this.fy + sin(a) * d * .9 + e * e * H * .25, s * .26, { tint: i % 2 ? '#ffdf6a' : '#ff7a2a', a: 1 - e, rot: e * 9 * (i % 2 ? 1 : -1), add: 1 }); }
    /* 本尊：越吸越圓，噴完整隻縮小往後彈 */
    var wob = inf < 1 || sn <= 0 ? sin(t / 45) * .05 * inf : 0, z = sn > 0 ? lerp(1.75, .82, eEl(out)) : 1 + inf * .75; this.me({ sx: (z + wob) * (sn > 0 ? 1 : 1 + inf * .22), sy: z - wob, dx: (sn > 0 ? -hill(this.S(1500, 2100)) * s * .3 : -inf * s * .1) + (inf > .5 && !sn ? R(-3, 3) * this.k : 0), wash: '#ff4a10', wa: sn > 0 ? 0 : inf * .4 });
    if (this.on(300, 1500)) this.rate('in', 80, function () { var q = R(-.9, .9), d = s * R(.9, 1.6); this.add(mx + cos(q) * d, my + sin(q) * d, { vx: -cos(q) * d / 20 / this.k, vy: -sin(q) * d / 20 / this.k, c: '#fff4d0', type: 'streak', size: R(3, 7), life: 340, drag: 1 }); });
    this.parts();
    this.zzz('哈…', C.x + s * .3, C.y - s * 1.35, 420, 420, this.m * .1, '#fff6d0', '#b23a10', -.1); this.zzz('哈…', C.x + s * .75, C.y - s * 1.55, 880, 560, this.m * .14, '#fff6d0', '#b23a10', .1); this.zzz('哈啾!!', W * .5, H * .22, 1500, 1050, this.m * .26, '#ffe14a', '#b2240a', -.12);
  } };

  /* 一道火龍捲（底在 y，h 高） */
  E.firenado = function (X, Y, h, w, a, sd) { var x = this.x, t = this.t, i; if (a <= 0) return; for (i = 0; i < 18; i++) { var f = i / 17, r = w * (.18 + f * f * .9), sw = sin(t / 170 + f * 5 + sd) * w * .22 * f, y = Y - f * h; this.puff(X + sw + cos(t / 60 + i * 1.7) * r * .35, y, r * 1.5, f < .3 ? '#ffe27a' : f < .65 ? '#ff8a20' : '#e0330c', i, t / 90 + i, a * .75, 1); } x.save(); x.globalCompositeOperation = 'lighter'; for (i = 0; i < 12; i++) { var q = i / 11, rr = w * (.2 + q * q * .85), sx = sin(t / 170 + q * 5 + sd) * w * .22 * q, b = t / 55 + i * 1.1; x.globalAlpha = a * .8; x.strokeStyle = i % 2 ? '#fff0a0' : '#ffb03a'; x.lineWidth = (2 + q * 5) * this.k; x.beginPath(); x.ellipse(X + sx, Y - q * h, rr, rr * .26, 0, b, b + 2.3); x.stroke(); } x.restore(); this.glow(X, Y - h * .25, w * 1.6, '#ff7a1f', a * .7); };
  /* 炎翼鳥：飛上天撒下千支火羽，三道火龍捲夾擊，最後自己化成流星穿過去 */
  SC.fire2 = { dur: 3500, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, s = C.s, me = this, up = eIn(this.S(350, 850)), fx = this.fx, gy = this.gy, i;
    this.fill([[0, '#1a0410'], [.45, '#7a1410'], [.75, '#e0521a'], [1, '#ffb04a']]); this.clouds(H * .12, '#5a1010', 9, .8, .9, 1.4); this.clouds(H * .26, '#c03a14', 7, 1.4, .5); this.ground('#7a1c10', '#1c0608', 'rgba(255,140,50,.28)');
    this.once('a', 120, function () { this.snd('charge'); }); this.once('u', 420, function () { this.snd('whoosh'); this.burst(C.x, C.y, ['#ffb12e', '#ff5a1f'], 40, 12); });
    this.circle(C.x, C.y, s * .85 * eOut(this.S(0, 350)), t / 500, '#ffb04a', 1 - this.S(700, 1000), .28);
    this.once('t', 1000, function () { this.snd('burn'); });
    var gr = eOut(this.S(950, 1500)), cv = eIO(this.S(1600, 2450)), al = gr * (1 - this.S(2560, 2800)), nh = H * (this.port ? .5 : .85);
    this.firenado(lerp(fx - W * .3, fx, cv), lerp(gy - H * .05, gy, cv), nh * gr * .9, this.m * .2, al, 1); this.firenado(lerp(fx + W * .24, fx, cv), lerp(gy - H * .06, gy, cv), nh * gr * .85, this.m * .19, al, 3);
    this.foes(function (f, i) { var h = this.S(1500, 2450), dn = 1 - eOut(this.S(2550, 2950)), w = t / 90 + i * 2; return { dx: cos(w) * h * dn * f.s * .5, dy: -h * f.s * .8 * dn, rot: h * dn * sin(w) * .8, wash: '#3a0c04', wa: h * .6 }; });
    this.firenado(lerp(fx + W * .02, fx, cv), lerp(gy + H * .08, gy + H * .03, cv), nh * gr, this.m * .24, al, 5);
    /* 火羽雨 */
    if (this.on(900, 2500)) { this.rate('f', 75, function () { this.add(R(-.05, .85) * W, -H * .05, { vx: R(9, 14), vy: R(17, 26), c: pick(['#fff0a0', '#ffb12e', '#ff6a1f']), type: 'feather', rot: 1.05, spin: 0, size: R(12, 24), life: 900, drag: 1, add: 1 }); }); this.rate('e', 60, function () { this.add(R(0, W), H, { vx: R(-1, 2), vy: R(-8, -3), c: pick(['#ffb12e', '#ff5a1f']), size: R(3, 8), life: 1100 }); }); }
    /* 本尊升空 → 俯衝 */
    if (up < 1) { this.me({ dy: -up * H * 1.1, sy: 1 + up * .5, sx: 1 - up * .2, wash: '#ffb12e', wa: this.S(100, 400) * .5 }); if (up > 0) this.rate('uu', 160, function () { this.add(C.x + R(-.2, .2) * s, C.y - up * H * 1.1, { vy: R(2, 6), c: pick(['#ffe27a', '#ff7a1f']), type: 'puff', add: 1, size: R(16, 30), life: 420 }); }); }
    var dv = this.S(2350, 2620); if (dv > 0 && dv < 1) { var q = eIn(dv), dx = lerp(-W * .1, W * 1.25, q), dy = lerp(-H * .1, gy + H * .1, q); this.streaks('#ffd27a', .8, 26, .6); this.glow(dx, dy, s * 1.6, '#ffb12e', 1); this.sp(this.o.caster, dx, dy + s * .5, s * 1.25, { rot: .6, wash: '#fff0a0', wa: .7 }); this.rate('dv', 400, function () { this.add(dx - R(0, s), dy - R(0, s) * .7, { vx: R(-4, 0), vy: R(-4, 0), c: pick(['#fff3b0', '#ffb12e', '#ff4a10']), type: 'puff', add: 1, size: R(20, 46), life: 500 }); }); }
    this.once('h', 2480, function () { this.flash('#ffe9b0', .85); this.boom(32, 'bigboom'); this.burst(fx, this.fy, ['#fff3b0', '#ffb12e', '#ff4a10'], 120, 28, { type: 'streak' }); this.burst(fx, this.fy, ['#ffe27a', '#ff8a2a'], 40, 16, { type: 'feather', size: 16, life: 1300, g: .15, add: 1 }); });
    this.fireball(fx, this.fy, 2480, 950, this.m * .55, ['#fff6c8', '#ffb12e', '#ff5a1f', '#6a1408']); this.shock(fx, gy, 2480, 700, W * .7, '#ffd27a', .3, 30); this.shock(fx, this.fy, 2560, 600, this.m * .7, '#ff7a1f', 1, 22);
    /* 斜斜一道燒出來的斬痕 */
    var sl = this.S(2480, 3300); if (sl > 0) this.x.save(), this.x.translate(fx, this.fy), this.x.rotate(.6), this.x.globalCompositeOperation = 'lighter', this.x.globalAlpha = 1 - sl, this.x.fillStyle = '#fff3b0', this.x.beginPath(), this.x.ellipse(0, 0, W * .8, 13 * this.k * (1 - sl), 0, 0, TAU), this.x.fill(), this.x.restore();
    this.parts();
  } };

  /* 太陽表面：翻滾的火團＋日冕 */
  E.sun = function (X, Y, r, a) { if (a <= 0) return; var x = this.x, t = this.t, i; this.glow(X, Y, r * 2.7, '#ff6a1f', a); this.glow(X, Y, r * 1.8, '#ffc04a', a * .9); this.rays(X, Y, 22, (this.W + this.H) * 1.2, t / 1500, '#ff9a2a', a * .2, 1); this.rays(X, Y, 15, (this.W + this.H) * 1.2, -t / 2100, '#ffd27a', a * .12, 1);
    for (i = 0; i < 20; i++) { var b = i / 20 * TAU + t / 1400; this.puff(X + cos(b) * r * .95, Y + sin(b) * r * .95, r * (.32 + .1 * sin(t / 170 + i * 2)), i % 2 ? '#ff8a20' : '#ffcf4a', i, t / 300 + i, a * .8, 1); }
    x.save(); x.globalAlpha = a; var g = x.createRadialGradient(X, Y, r * .1, X, Y, r); g.addColorStop(0, '#fffdf0'); g.addColorStop(.55, '#ffe27a'); g.addColorStop(.85, '#ff9a2a'); g.addColorStop(1, '#ff5a14'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.clip(); for (i = 0; i < 16; i++) { var c = hash(i) * TAU + t / 2600 * (i % 2 ? 1 : -1), d = Math.sqrt(hash(i * 3)) * r; this.puff(X + cos(c) * d, Y + sin(c) * d, r * .34, i % 3 ? '#ff7a1a' : '#fff6c8', i, t / 700 + i, a * .55); } x.restore(); };
  /* 炎鷹獸：飛進太陽，化成不死鳥，把整顆太陽砸下來 */
  SC.fire3 = { dur: 5000, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, fx = this.fx, gy = this.gy, sr = m * .4, sx = W * .5, sy = H * (this.port ? .27 : .3), i;
    var dn = eOut(this.S(250, 1300)), fall = eIn(this.S(3000, 3750)), SX = lerp(sx, fx, fall), SY = lerp(lerp(-sr * 1.8, sy, dn), this.fy, fall), R0 = sr * lerp(.8, 1.12, dn) * lerp(1, 1.25, fall);
    this.cam(1 + .05 * this.S(0, 3000) + fall * .12, SX, SY, 0);
    this.fill([[0, '#0a0210'], [.35, '#4a0812'], [.7, '#b83010'], [1, '#ff8a2a']]); this.stars(.8 * (1 - dn * .7), 90); this.clouds(H * .16, '#3a0a10', 9, .6, .8, 1.5); this.clouds(this.hz, '#d8501a', 8, 1, .5, 1.1);
    this.ground('#8a200c', '#160406', 'rgba(255,150,60,.3)'); this.flat('#ff6a10', dn * .14);
    this.once('a', 100, function () { this.snd('rumble'); }); this.once('b', 900, function () { this.snd('charge'); }); this.once('c', 1750, function () { this.snd('cry'); this.flash('#ffe9b0', .6); this.shake(14); }); this.once('d', 3000, function () { this.snd('whoosh'); });
    var burnt = this.S(3650, 3800);
    this.foes(function (f, i) { return { dx: (dn > .5 ? R(-2, 2) * this.k : 0), dy: 0, wash: burnt > 0 ? '#000000' : '#5a1408', wa: burnt > 0 ? 1 : dn * .35, a: 1 - this.S(4000, 4300) * .7 }; });
    this.circle(C.x, C.y, s * 1.05 * eBack(this.S(150, 650)), t / 600, '#ffb04a', 1 - this.S(1500, 1900), .28); this.gather(['#fff3b0', '#ffb12e', '#ff5a1f'], 200, 1100);
    this.sun(SX, SY, R0, dn * (1 - this.S(3800, 4000)));
    /* 本尊飛進太陽 */
    var go = eIO(this.S(950, 1650)); if (go < 1) { var px = lerp(C.x, sx, go), py = lerp(C.y, sy + s * .3, go); this.sp(this.o.caster, px, py, s * lerp(1, .55, go), { wash: '#ffe27a', wa: go * 1.2, rot: go * TAU }); if (go > 0) this.rate('go', 180, function () { this.add(px + R(-.2, .2) * s, py - R(.1, .7) * s, { vx: R(-2, 0), vy: R(0, 4), c: pick(['#fff3b0', '#ff8a2a']), type: 'puff', add: 1, size: R(14, 30), life: 600 }); }); }
    /* 不死鳥現身：巨大金色化身＋兩片火焰翅膀 */
    var ph = eOut(this.S(1700, 2250)), pa = ph * (1 - this.S(3500, 3700)); if (pa > 0) {
      var ps = Math.min(H * .62, W * .8) * lerp(.4, 1, ph), px2 = SX, py2 = SY + ps * .45, fl = sin(t / 150) * .22;
      for (var w = -1; w <= 1; w += 2) for (i = 0; i < 15; i++) { var u = i / 14, b = -.25 - u * .95 + fl * (.4 + u), d = ps * (.2 + u * .72), X = px2 + w * cos(b) * d * 1.15, Y = py2 - ps * .5 + sin(b) * d * .8; this.puff(X, Y, ps * (.26 - u * .1), u < .35 ? '#ffb02a' : u < .7 ? '#ff6a14' : '#e02a08', i, t / 200 + i, pa * .5, 1); this.puff(X - w * ps * .04, Y + ps * (.1 + u * .16), ps * .15, '#d8300a', i + 1, -t / 260 + i, pa * .5, 1); }
      this.sp(this.o.caster, px2, py2, ps * .92, { tint: '#ff7a1a', a: pa * .8, add: 1, sx: 1.06, sy: 1.04 }); this.sp(this.o.caster, px2, py2, ps * .88, { a: pa, wash: '#fff0a0', wa: .35 + .15 * sin(t / 90) });
      this.rate('em', 90, function () { this.add(px2 + R(-1, 1) * ps * .8, py2 - R(0, 1) * ps, { vx: R(-2, 2), vy: R(1, 5), c: pick(['#fff3b0', '#ffb12e', '#ff5a1f']), type: Math.random() < .3 ? 'feather' : 'dot', add: 1, size: R(5, 14), life: 1100 }); });
    }
    this.rate('up', 50 * dn, function () { this.add(R(0, W), H, { vx: R(-1, 1), vy: R(-9, -3), c: pick(['#ffb12e', '#ff5a1f']), size: R(3, 9), life: 1500 }); });
    if (fall > 0 && fall < 1) this.lines(SX, SY, R0 * 1.3, '#fff0c0', fall * .7);
    this.once('h', 3740, function () { this.flash('#ffffff', 1); this.boom(48, 'bigboom'); this.burst(fx, this.fy, ['#ffffff', '#fff3b0', '#ffb12e', '#ff4a10'], 170, 38, { type: 'streak', life: 1100, size: 14 }); }); this.once('h2', 4150, function () { this.shake(26); this.snd('boom'); });
    /* 超新星：一層層外殼＋蕈狀火柱 */
    var ex = this.S(3740, 5100); if (ex > 0) { this.rays(fx, this.fy, 26, W + H, t / 900, '#fff3c0', (1 - ex) * .8, 1); this.glow(fx, this.fy, m * 1.5 * eOut(ex), '#ffd27a', (1 - ex) * 1.2);
      for (i = 0; i < 9; i++) { var cy = gy - ex * H * .5 * (i / 8); this.puff(fx + sin(i * 2 + t / 200) * m * .04, cy, m * .16, i % 2 ? '#ffb12e' : '#ff5a1f', i, t / 200 + i, (1 - ex) * 1.1, 1); } for (i = 0; i < 12; i++) { var cb = i / 12 * TAU; this.puff(fx + cos(cb) * m * .3 * eOut(ex), gy - eOut(ex) * H * .5 + sin(cb) * m * .09, m * .2, i % 3 ? '#ff7a1f' : '#ffe27a', i, t / 160 + i, (1 - ex) * 1.2, 1); } }
    this.fireball(fx, this.fy, 3740, 1250, m * .72, ['#ffffff', '#ffe27a', '#ff8a2a', '#c0300a', '#3a0a06']); for (i = 0; i < 3; i++) this.shock(fx, gy, 3740 + i * 170, 900, W * (1.1 - i * .2), i ? '#ff9a3a' : '#ffffff', .3, 40); this.shock(fx, this.fy, 3800, 900, m, '#ffe27a', 1, 30);
    this.parts(); this.kanji('焰', 2050, 1000, W * (this.port ? .5 : .84), H * (this.port ? .66 : .36), m * .42, '#ffe14a', 'rgba(140,20,0,.9)');
  } };

  /* ===================== 水 ===================== */
  E.water = function (y, amp, c1, c2, a, ph, foam) { var x = this.x, W = this.W, H = this.H, i, n = 28, g = x.createLinearGradient(0, y - amp, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); x.save(); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.moveTo(-W * .1, H * 1.2); for (i = 0; i <= n; i++) x.lineTo(W * (-.1 + 1.2 * i / n), y + sin(i * .7 + ph) * amp * .6 + sin(i * 1.9 - ph * 1.6) * amp * .4); x.lineTo(W * 1.1, H * 1.2); x.closePath(); x.fill(); if (foam) { x.strokeStyle = foam; x.lineWidth = 3 * this.k; x.beginPath(); for (i = 0; i <= n; i++) x.lineTo(W * (-.1 + 1.2 * i / n), y + sin(i * .7 + ph) * amp * .6 + sin(i * 1.9 - ph * 1.6) * amp * .4); x.stroke(); } x.restore(); };
  /* 小水滴獸：吹出一顆比房子還大的水球，噗通 */
  SC.water1 = { dur: 3200, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, fx = this.fx, gy = this.gy, i, g = eIO(this.S(350, 1500)), dr = eIn(this.S(1720, 2060)), r = m * .36 * Math.max(.05, g), by = lerp(Math.max(r * 1.02 - m * .06, H * .2), gy - r * .5, dr), bx = lerp(C.x + s * .5, fx, Math.min(1, eOut(g))), mx = C.x + s * .42, my = C.y - s * .55;
    this.fill([[0, '#3fb8f5'], [.55, '#9fe6ff'], [1, '#e6fbff']]); this.rays(W * .5, -H * .1, 18, W + H, t / 4000, '#ffffff', .28); this.clouds(H * .2, '#ffffff', 7, .5, .9); this.ground('#7fd9b0', '#3fa88a');
    this.once('a', 300, function () { this.snd('bubble'); }); this.once('a2', 900, function () { this.snd('bubble'); });
    var hit = t >= 2060, un = this.S(2060, 2900);
    this.foes(function (f, i) { if (!hit) return { sy: 1 - dr * .25, sx: 1 + dr * .15, dx: g > .7 ? R(-2, 2) : 0 }; return { dy: -hill(un) * f.s * (.7 + i * .12), rot: sin(t / 130 + i) * .5, wash: '#2f8fe0', wa: .45 * (1 - un), dx: sin(t / 200 + i * 2) * f.s * .15 }; });
    if (!hit) { this.shadow(fx, gy + 4, r * .95 * g, .3 + dr * .2); }
    /* 吹氣 */
    if (this.on(350, 1500)) { this.rate('bb', 45, function () { this.add(mx, my, { vx: (bx - mx) / 26 / this.k + R(-1, 1), vy: (by - my) / 26 / this.k + R(-1, 1), c: '#d6f6ff', type: 'bubble', size: R(5, 13), life: 460, drag: 1 }); }); }
    if (!hit) { x.save(); x.translate(bx, by); var w1 = 1 + sin(t / 95) * .035, w2 = 1 - sin(t / 95) * .035 + dr * .25; x.scale(w1 - dr * .1, w2); var q = x.createRadialGradient(-r * .35, -r * .4, r * .05, 0, 0, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.3, 'rgba(150,226,255,.72)'); q.addColorStop(.78, 'rgba(40,140,235,.72)'); q.addColorStop(1, 'rgba(12,80,190,.92)'); x.fillStyle = q; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.clip(); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = r * .05; for (i = 0; i < 5; i++) { x.beginPath(); x.ellipse(sin(t / 500 + i) * r * .2, r * (.1 + i * .2), r * .95, r * .14, 0, .2, PI - .2); x.stroke(); } x.restore(); x.save(); x.translate(bx, by); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(-r * .42, -r * .48, r * .2, r * .11, -.7, 0, TAU); x.fill(); x.beginPath(); x.arc(-r * .62, -r * .2, r * .05, 0, TAU); x.fill(); x.restore(); }
    if (dr > 0 && dr < 1) this.lines(fx, by, r * 1.1, '#ffffff', .6);
    this.once('d', 1720, function () { this.snd('whoosh'); });
    this.once('h', 2060, function () { this.flash('#eafcff', .8); this.boom(30, 'splash'); this.burst(fx, gy - m * .1, ['#ffffff', '#bff0ff', '#4fb8ff'], 110, 26, { g: .7, life: 1100, type: 'streak', size: 11 }); for (var j = 0; j < 46; j++) { var a = R(-PI, 0); this.add(fx, gy, { vx: cos(a) * R(6, 26), vy: sin(a) * R(12, 32), g: .8, c: '#cff4ff', type: 'bubble', size: R(6, 18), life: 1300 }); } });
    /* 皇冠水花＋外擴的水牆 */
    var cr = this.S(2060, 2850); if (cr > 0 && cr < 1) { x.save(); x.translate(fx, gy); for (var L = 0; L < 2; L++) { var rr = m * (.2 + .5 * eOut(cr)) * (1 - L * .22), hh = m * .62 * hill(Math.min(1, cr * 1.15)) * (1 - L * .3); x.fillStyle = L ? 'rgba(210,246,255,.85)' : 'rgba(64,160,240,.75)'; x.beginPath(); x.moveTo(-rr, 0); for (i = 0; i <= 18; i++) { var v = i / 18, X = lerp(-rr * 1.12, rr * 1.12, v), top = -hh * (.55 + .45 * hash(i + L * 9)) * (.65 + .6 * abs(v - .5)), X0 = X - rr * .07; x.bezierCurveTo(X0, -hh * .3, X - rr * .035, top, X, top); x.bezierCurveTo(X + rr * .035, top, X + rr * .05, -hh * .3, X + rr * .055, -hh * .28); } x.lineTo(rr, 0); x.ellipse(0, 0, rr, rr * .22, 0, 0, PI); x.fill(); } x.restore(); }
    this.shock(fx, gy, 2060, 700, W * .8, '#ffffff', .26, 26); this.shock(fx, gy, 2200, 700, W * .6, '#7fd0ff', .26, 20);
    var fd = this.S(2150, 2700) * (1 - this.S(2900, 3200)); if (fd > 0) this.water(H * (1 - .2 * fd), 12 * this.k, 'rgba(110,210,255,.8)', 'rgba(20,110,210,.85)', .9, t / 160, 'rgba(255,255,255,.9)');
    this.me({ sx: this.on(350, 1500) ? 1 + sin(t / 70) * .05 : 1, sy: this.on(350, 1500) ? 1 - sin(t / 70) * .05 : 1, dy: hit ? -abs(sin((t - 2060) / 130)) * s * .22 * (1 - un) : 0 });
    /* 彩虹 */
    var rb = this.S(2350, 2800); if (rb > 0) { x.save(); x.globalAlpha = rb * .55; x.lineWidth = m * .022; ['#ff5a5a', '#ffa03a', '#ffe14a', '#5ed67a', '#4fb8ff', '#5a6cf0', '#a05cf0'].forEach(function (c, j) { x.strokeStyle = c; x.beginPath(); x.arc(W * .5, H * .62, m * (.62 - j * .022), PI, PI + PI * rb); x.stroke(); }); x.restore(); }
    this.parts(); this.zzz('呼～～', mx + s * .1, my - s * .85, 450, 900, m * .1, '#ffffff', '#1a6ab0', -.08); this.zzz('噗通!!', W * .5, H * .24, 2070, 950, m * .26, '#ffffff', '#1466c0', -.1);
  } };

  /* 一條水龍：身體是一串會游動的水團，頭用本尊立繪 */
  E.dragon = function (P, len, r, a, c1, c2) { for (var i = len; i >= 0; i--) { var u = i / len, q = P(i * 26), z = r * (1 - u * .72); if (q[2] === 0) continue; this.puff(q[0], q[1], z * 1.35, c1, i, i + this.t / 300, a * .85); this.soft(q[0], q[1], z * .85, c2, a * .8); if (i % 3 === 0) this.glow(q[0], q[1] - z * .5, z * .7, '#dffaff', a * .7); } };
  /* 水靈龍獸：腳下開出漩渦，兩條水龍交纏衝天，海底噴泉把人頂上天 */
  SC.water2 = { dur: 3600, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, fx = this.fx, gy = this.gy, me = this, i, wp = eOut(this.S(500, 1200)), gone = this.S(2550, 2700), vr = m * (this.port ? .46 : .5) * wp;
    this.fill([[0, '#030a24'], [.5, '#0b3a72'], [1, '#1b7fb8']]); this.stars(.7, 60); this.glow(W * .2, H * .16, m * .34, '#bfe4ff', .7); x.fillStyle = '#f2fbff'; x.beginPath(); x.arc(W * .2, H * .16, m * .075, 0, TAU); x.fill(); this.clouds(H * .3, '#0e2c5a', 7, .6, .8, 1.2);
    this.ground('#0f5a94', '#041a3c'); for (i = 0; i < 26; i++) { x.fillStyle = 'rgba(170,226,255,' + (.1 + .2 * abs(sin(t / 300 + i))) + ')'; x.fillRect(hash(i) * W, lerp(this.hz, H, hash(i * 3)), W * .07 * hash(i * 7), 2 * this.k); }
    this.once('a', 100, function () { this.snd('charge'); }); this.once('b', 600, function () { this.snd('rumble'); }); this.once('c', 1200, function () { this.snd('cry'); });
    /* 漩渦 */
    if (wp > 0) { x.save(); x.translate(fx, gy); x.scale(1, .34); var g = x.createRadialGradient(0, 0, 0, 0, 0, vr); g.addColorStop(0, '#000a1c'); g.addColorStop(.35, '#04366c'); g.addColorStop(.8, '#1a86c8'); g.addColorStop(1, 'rgba(60,170,230,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, vr, 0, TAU); x.fill(); x.lineCap = 'round'; for (i = 0; i < 9; i++) { x.strokeStyle = i % 2 ? 'rgba(230,250,255,.85)' : 'rgba(110,205,255,.7)'; x.lineWidth = (i % 3 + 2) * 2.2 * this.k; x.beginPath(); for (var j = 0; j <= 26; j++) { var u = j / 26, rr = vr * (.1 + .88 * u), b = i / 9 * TAU + u * 4.4 + t / 170; x.lineTo(cos(b) * rr, sin(b) * rr); } x.stroke(); } x.restore(); }
    var st = gone > 0 ? 0 : 1, sk = this.S(900, 2450), e = this.S(2550, 3500), gey = eOut(this.S(2550, 2750)) * (1 - this.S(3250, 3600));
    var DR = function (ph) { return function (lag) { var q = t - lag, p = clamp((q - 1150) / 1350, 0, 1); if (q < 1150) return [0, 0, 0]; var b = p * 9.5 + ph, rad = m * (.52 - .3 * p) * (1 + .15 * sin(q / 120)); return [fx + cos(b) * rad, gy + H * .02 - p * H * (me.port ? .36 : .6) + sin(b) * rad * .32, sin(b)]; }; };
    var d1 = DR(0), d2 = DR(PI), hd = function (P, front) { var q = P(0); if (!q[2] || (q[2] > 0) !== front || !st) return; me.dragon(P, 24, m * .085, 1, '#2f9fe8', '#9fe6ff'); var q2 = P(60); me.glow(q[0], q[1], m * .16, '#8fdcff', .9); me.sp(me.o.caster, q[0], q[1] + s * .32, s * .62, { face: q[0] >= q2[0] ? 1 : -1, wash: '#8fdcff', wa: .35 }); };
    hd(d1, false); hd(d2, false);
    this.foes(function (f, i) { var a = t / 170 + i * TAU / Math.max(1, me.F.length), rr = vr * .42 * sk; if (t < 900) return {}; if (!st) return { dy: -gey * H * (me.port ? .3 : .45) - hill(e) * f.s * .3, rot: t / 110, wash: '#7fd0ff', wa: .4, z: .9, ns: 1 }; return { dx: lerp(0, fx + cos(a) * rr - f.x, Math.min(1, sk * 3)), dy: lerp(0, gy + sin(a) * rr * .34 - f.y, Math.min(1, sk * 3)), rot: sin(a) * .5, z: 1 - sk * .15, wash: '#0b4a8a', wa: .4, ns: 1 }; });
    hd(d1, true); hd(d2, true);
    this.circle(C.x, C.y, s * .9 * eBack(this.S(80, 480)), -t / 500, '#7fd8ff', 1 - this.S(2400, 2800), .28); this.gather(['#dffaff', '#5fc8ff'], 150, 1000); this.me({ dy: -Math.abs(sin(t / 260)) * s * .06, wash: '#bff0ff', wa: .25 + .2 * sin(t / 120) });
    this.once('h', 2550, function () { this.flash('#dff8ff', .85); this.boom(36, 'splash'); this.snd('bigboom'); this.burst(fx, gy, ['#ffffff', '#9fe6ff', '#3fa8f0'], 130, 30, { g: .6, life: 1200, type: 'streak', size: 12 }); });
    if (gey > 0) { var gw = m * .2 * gey, gh = H * (this.port ? .72 : 1.1) * gey; x.save(); x.globalCompositeOperation = 'lighter'; [[1, '#1a78d0', .7], [.66, '#5fc8ff', .7], [.3, '#ffffff', .9]].forEach(function (q) { x.globalAlpha = q[2] * gey; x.fillStyle = q[1]; x.beginPath(); x.moveTo(fx - gw * q[0] * 1.7, gy + 10); for (i = 0; i <= 40; i++) x.lineTo(fx - gw * q[0] * (1 + .5 * Math.exp(-i / 4) + .1 * sin(i * .6 + t / 45) + .05 * sin(i * 1.7 + t / 30)), gy - gh * i / 40); for (i = 40; i >= 0; i--) x.lineTo(fx + gw * q[0] * (1 + .5 * Math.exp(-i / 4) + .1 * sin(i * .55 + t / 40) + .05 * sin(i * 1.5 + t / 28)), gy - gh * i / 40); x.lineTo(fx + gw * q[0] * 1.7, gy + 10); x.fill(); }); x.restore(); this.rate('ge', 150, function () { this.add(fx + R(-1, 1) * gw * 1.2, gy, { vx: R(-6, 6), vy: R(-30, -14), g: .55, c: pick(['#ffffff', '#bff0ff']), type: Math.random() < .4 ? 'bubble' : 'puff', size: R(8, 24), life: 1100 }); }); }
    this.shock(fx, gy, 2550, 800, W * .9, '#bff0ff', .28, 34); this.shock(fx, gy, 2720, 800, W * .7, '#4fb0ff', .28, 24); this.parts();
  } };

  /* 潮汐龍王：海水倒退，海嘯立成一面牆，龍王在浪裡睜眼，整個戰場沉到海底 */
  SC.water3 = { dur: 5000, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, fx = this.fx, gy = this.gy, me = this, i, j, n = 34, rise = eIO(this.S(900, 2500)), crash = eIn(this.S(2650, 3150)), und = this.S(3120, 3260), dr = eIO(this.S(4300, 4950)), hz = this.hz;
    if (und < 1) {
      this.fill([[0, '#02060f'], [.4, '#0c2440'], [.75, '#24587c'], [1, '#4a90a8']]); this.clouds(H * .08, '#0a1424', 10, 1.6, 1, 1.7); this.clouds(H * .22, '#1c3450', 8, 2.4, .8, 1.2);
      if (hash(Math.floor(t / 260)) > .78) this.bolt(W * hash(Math.floor(t / 260) + 3), 0, W * hash(Math.floor(t / 260) + 5), hz, 3, '#9fd0ff', .8, 3);
      /* 海嘯：由遠到近四層浪牆 */
      var top = lerp(hz, -H * .02, rise), cy = lerp(top, -H * .5, crash);
      for (i = 0; i < 4; i++) { var L = i / 3, y0 = lerp(hz, cy + (1 - L) * H * .1 * rise, Math.min(1, rise + L * .02)) + L * H * .06 * (1 - crash) * rise, g = x.createLinearGradient(0, y0, 0, H); g.addColorStop(0, ['#1d5a80', '#17679a', '#0f5f9c', '#0a4f8e'][i]); g.addColorStop(.45, ['#0d3a5e', '#0c4676', '#083c70', '#062c58'][i]); g.addColorStop(1, '#021226');
        x.fillStyle = g; x.beginPath(); x.moveTo(-W * .1, H * 1.1); var edge = []; for (j = 0; j <= n; j++) { var u = j / n, y = y0 + sin(u * 9 + i * 2 + t / 300) * H * .018 + sin(u * 23 - t / 170 + i) * H * .01 - hill(u) * H * .1 * rise; edge.push([W * (-.1 + 1.2 * u), y]); x.lineTo(W * (-.1 + 1.2 * u), y); } x.lineTo(W * 1.1, H * 1.1); x.fill();
        /* 直立的水紋 */ x.save(); x.globalAlpha = .3 * rise; x.strokeStyle = '#8fdcff'; x.lineWidth = 2.4 * this.k; x.beginPath(); for (j = 1; j < 24; j++) { var ux = W * j / 24 + sin(i * 5 + j) * 14, uy = y0 + H * .05 + ((t * .12 + hash(j + i * 9) * 300) % 240) / 240 * H * .4; x.moveTo(ux, uy); x.quadraticCurveTo(ux + 10 * this.k, uy + H * .06, ux - 4, uy + H * .13); } x.stroke(); x.restore();
        /* 龍王在最前面那道浪牆裡睜眼 */
        if (i === 3 && rise > .25) { var ds = Math.min(H * .78, W * .95), da = this.S(1500, 2100); this.sp(this.o.caster, W * .52, H * (this.port ? .72 : .92), ds, { tint: '#5fd0ff', a: da * .3, sx: 1.05, sy: 1.04, add: 1 }); this.sp(this.o.caster, W * .52, H * (this.port ? .72 : .92), ds, { a: da * .8, wash: '#1f8fd8', wa: .5 }); this.glow(W * .52, H * .4, ds * .6, '#3fb0ff', da * (.45 + .2 * sin(t / 130))); }
        /* 浪頭白沫 */ for (j = 0; j < edge.length; j++) this.puff(edge[j][0], edge[j][1], H * (.03 + .05 * rise) * (.8 + .4 * hash(j + i)), '#eefcff', j + i, t / 200 + j, .5 + .5 * rise); }
      this.ground('rgba(60,90,96,' + (1 - crash) + ')', 'rgba(20,40,54,' + (1 - crash) + ')');
      this.foes(function (f, i) { return { dx: R(-2, 2) * rise * this.k, sy: 1 - rise * .08, wash: '#0a2a4a', wa: rise * .5 }; });
      this.circle(C.x, C.y, s * eBack(this.S(150, 650)), t / 600, '#7fe0ff', 1, .28); this.gather(['#ffffff', '#5fc8ff'], 200, 1500); this.me({ dy: -rise * s * .22 + sin(t / 200) * 4, wash: '#bff0ff', wa: .3 });
      this.rate('rain', 70 + 90 * rise, function () { this.add(R(0, W * 1.3), -20, { vx: -9, vy: R(24, 34), c: '#bfe8ff', type: 'streak', size: 4, life: 900, drag: 1 }); });
      if (crash > 0) { /* 浪頭蓋下來：由上往下捲的白牆 */ var wy = lerp(-H * .35, H * 1.15, crash); for (i = 0; i < 40; i++) this.puff(W * (i % 20) / 19, wy + sin(i * 2.1) * H * .06 - (i > 19 ? H * .12 : 0), H * .17, i > 19 ? '#5fc0f0' : '#ffffff', i, t / 140 + i, .95); x.fillStyle = '#1a78b8'; x.fillRect(-W * .2, -H * .5, W * 1.4, Math.max(0, wy + H * .5 - H * .1)); this.lines(W / 2, H * .5, m * .5, '#ffffff', crash * .5); }
      this.parts();
    } else {
      /* 海底 */
      this.fill([[0, '#5fd0f0'], [.3, '#1c86c8'], [1, '#03234e']]); x.save(); x.globalCompositeOperation = 'lighter'; for (i = 0; i < 9; i++) { x.globalAlpha = .1 + .07 * sin(t / 260 + i * 2); x.fillStyle = '#dffaff'; x.beginPath(); var bx = W * (i / 8) + sin(t / 700 + i) * W * .05; x.moveTo(bx - W * .02, -10); x.lineTo(bx + W * .03, -10); x.lineTo(bx + W * .12 - W * .1, H); x.lineTo(bx - W * .2, H); x.fill(); } x.restore();
      this.ground('#1a5a80', '#04182e');
      /* 龍王從旁邊游過、咬過去 */
      var sw = eIO(this.S(3260, 3950)), bs = Math.min(H * .66, W * .72), dx = lerp(-W * .5, W * 1.3, sw), dy = H * (this.port ? .66 : .82); if (sw < 1) { this.glow(dx, dy - bs * .5, bs, '#7fe8ff', .7); for (i = 5; i > 0; i--) this.sp(this.o.caster, dx - i * W * .06, dy + sin(t / 90 - i) * 8, bs, { tint: '#8fe8ff', a: .14 * (6 - i) / 5, add: 1 }); this.sp(this.o.caster, dx, dy + sin(t / 90) * 8, bs, { wash: '#7fe8ff', wa: .3 }); }
      var kt = this.S(3650, 4400); this.foes(function (f, i) { var a = t / 150 + i * 2.2; return { dx: cos(a) * m * .13 * hill(Math.min(1, kt * 1.2)), dy: -m * .22 * hill(kt) + sin(a) * m * .05, rot: t / 180 * hill(kt), wash: '#1a78c0', wa: .5 }; });
      this.me({ wash: '#bff0ff', wa: .25, dy: sin(t / 200) * 6 });
      this.once('v', 3650, function () { this.snd('bigboom'); this.boom(36, 'splash'); this.flash('#e6fbff', .7); this.burst(fx, this.fy, ['#ffffff', '#bff4ff'], 90, 24, { type: 'bubble', size: 12, life: 1300, g: -.15 }); });
      for (i = 0; i < 3; i++) this.shock(fx, this.fy, 3650 + i * 140, 800, m * (.95 - i * .2), i ? '#7fd8ff' : '#ffffff', .8, 34);
      this.rate('bub', 80, function () { this.add(R(0, W), H + 10, { vx: R(-1, 1), vy: R(-9, -3), c: '#dffaff', type: 'bubble', size: R(4, 16), life: 2000, drag: 1 }); });
      this.parts(); if (dr > 0) { /* 退潮 */ this.water(lerp(-H * .1, H * 1.1, dr), 18 * this.k, 'rgba(180,240,255,.4)', 'rgba(30,120,190,.2)', .9, t / 120, 'rgba(255,255,255,.95)'); }
    }
    this.once('a', 100, function () { this.snd('thunder'); }); this.once('b', 900, function () { this.snd('rumble'); }); this.once('b2', 1650, function () { this.snd('cry'); this.shake(12); }); this.once('c', 2650, function () { this.snd('whoosh'); }); this.once('d', 3150, function () { this.flash('#ffffff', .8); this.boom(44, 'splash'); this.ps.length = 0; });
    this.kanji('海', 1800, 1000, W * (this.port ? .5 : .84), H * (this.port ? .2 : .32), m * .4, '#dffaff', 'rgba(0,50,120,.9)');
  } };

  /* ===================== 木（全隊補血） ===================== */
  /* 隊友身上冒出的治療光：從 t0 開始 */
  E.healing = function (t0, cs) { this.pals(function (a, i) { this.once('hl' + i, t0 + i * 90, function () { this.burst(a.x, a.y - a.s * .4, cs, 26, 9, { life: 1000 }); if (!i) this.snd('chime'); }); if (this.on(t0 + i * 90, t0 + 1100)) this.rate('hr' + i, 26, function () { this.add(a.x + R(-.45, .45) * a.s, a.y - R(0, .5) * a.s, { vy: R(-5, -2), c: pick(cs), type: pick(['plus', 'plus', 'heart', 'star']), size: R(7, 14), life: 950, spin: 0, rot: 0 }); }); this.shock(a.x, a.y, t0 + i * 90, 650, a.s * .9, cs[0], .28, 14); }); };
  E.bloom = function (X, Y, r, rot, c1, c2, n) { var x = this.x, L, i; if (r <= 1) return; x.save(); x.translate(X, Y); x.rotate(rot); for (L = 0; L < 2; L++) for (i = 0; i < n; i++) { x.save(); x.rotate((i + L * .5) / n * TAU); x.fillStyle = L ? c2 : c1; x.beginPath(); x.ellipse(r * (L ? .42 : .6), 0, r * (L ? .3 : .42), r * (L ? .17 : .22), 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = '#ffd94a'; x.beginPath(); x.arc(0, 0, r * .24, 0, TAU); x.fill(); x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(-r * .06, -r * .06, r * .1, 0, TAU); x.fill(); x.restore(); };
  E.shroom = function (X, Y, h, c) { var x = this.x; if (h <= 2) return; x.save(); x.translate(X, Y); x.fillStyle = '#fff4dc'; x.beginPath(); x.moveTo(-h * .12, 0); x.quadraticCurveTo(-h * .08, -h * .4, -h * .1, -h * .6); x.lineTo(h * .1, -h * .6); x.quadraticCurveTo(h * .08, -h * .4, h * .14, 0); x.fill(); x.fillStyle = c; x.beginPath(); x.moveTo(-h * .44, -h * .52); x.bezierCurveTo(-h * .4, -h * 1.08, h * .4, -h * 1.08, h * .44, -h * .52); x.quadraticCurveTo(0, -h * .4, -h * .44, -h * .52); x.fill(); x.fillStyle = 'rgba(255,255,255,.92)'; [[-.2, -.7, .07], [.05, -.84, .08], [.25, -.65, .06], [0, -.6, .045]].forEach(function (q) { x.beginPath(); x.ellipse(q[0] * h, q[1] * h, q[2] * h, q[2] * h * .8, 0, 0, TAU); x.fill(); }); x.restore(); };
  E.bush = function (X, Y, h, c1, c2) { var x = this.x, i; if (h <= 2) return; x.fillStyle = '#7a5230'; x.beginPath(); x.moveTo(X - h * .07, Y); x.lineTo(X - h * .04, Y - h * .55); x.lineTo(X + h * .04, Y - h * .55); x.lineTo(X + h * .09, Y); x.fill(); [[0, -.78, .3], [-.22, -.6, .24], [.23, -.62, .25], [0, -.55, .27]].forEach(function (q) { x.fillStyle = c1; x.beginPath(); x.arc(X + q[0] * h, Y + q[1] * h, q[2] * h, 0, TAU); x.fill(); }); [[-.06, -.86, .16], [-.26, -.66, .11], [.18, -.7, .12]].forEach(function (q) { x.fillStyle = c2; x.beginPath(); x.arc(X + q[0] * h, Y + q[1] * h, q[2] * h, 0, TAU); x.fill(); }); };
  /* 小芽精靈：撒一把種子，三秒長出整座童話森林 */
  SC.wood1 = { dur: 3100, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, hz = this.hz, i, me = this, lit = this.S(300, 1700);
    this.fill([[0, '#6fd0f0'], [.5, '#c9f5d8'], [1, '#f6ffd8']]); this.rays(W * .5, -H * .1, 14, W + H, t / 3500, '#fffbd0', .5); this.clouds(H * .17, '#ffffff', 6, .5, .95); this.ground('#9be07a', '#4fae4a');
    x.fillStyle = '#7fd06a'; x.beginPath(); x.ellipse(W * .2, hz + H * .03, W * .4, H * .1, 0, PI, TAU); x.fill(); x.beginPath(); x.ellipse(W * .8, hz + H * .03, W * .45, H * .13, 0, PI, TAU); x.fill();
    var J = Math.abs(sin(this.S(200, 1100) * PI * 3)), jp = this.on(200, 1100) ? J : 0;
    this.once('s', 260, function () { this.snd('pop'); for (var j = 0; j < 34; j++) this.add(C.x, C.y - s * .7, { vx: R(-6, 26), vy: R(-26, -10), g: .9, c: pick(['#c98a3a', '#8a5a24', '#ffd94a']), type: 'leaf', size: R(5, 10), life: 1000 }); });
    [700, 950, 1200, 1450].forEach(function (a, j) { me.once('p' + j, a, function () { me.snd('pop'); me.shake(7); }); });
    /* 後排大樹 → 蘑菇 → 大花，彈出來 */
    var G = memo('w1g', function () { var a = []; for (var j = 0; j < 40; j++) a.push({ u: hash(j * 3 + 1), v: hash(j * 5 + 2), k: j % 5, d: 650 + hash(j * 7) * 950, z: hash(j * 9) }); return a.sort(function (p, q) { return p.v - q.v; }); });
    var GG = function (lo, hi) { G.forEach(function (o, j) { if (o.v < lo || o.v >= hi) return; var g = eEl(me.S(o.d, o.d + 800)); if (g <= 0) return; var y = lerp(hz + H * .02, H * 1.02, o.v), z = m * (lo > .5 ? .17 : lerp(.2, .4, o.v)) * (.7 + o.z * .6) * g, X = o.u * W, sw = sin(t / 300 + j) * .03; x.save(); x.translate(X, y); x.rotate(sw); if (o.k === 0) me.bush(0, 0, z * 1.55, '#3fa04a', '#7fd06a'); else if (o.k === 1) me.shroom(0, 0, z, ['#ff5a5a', '#ff9a3a', '#b06cf0'][j % 3]); else if (o.k === 2) me.bush(0, 0, z * 1.4, '#ff9ac0', '#ffd0e4'); else { x.strokeStyle = '#3f9a3a'; x.lineWidth = z * .06; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(z * .15, -z * .4, 0, -z * .75); x.stroke(); x.fillStyle = '#5fc050'; x.beginPath(); x.ellipse(z * .16, -z * .3, z * .18, z * .07, -.5, 0, TAU); x.fill(); me.bloom(0, -z * .8, z * .36, t / 900 + j, ['#ff7ab0', '#ffffff', '#ffb04a', '#9a8cff'][j % 4], ['#ffb8d6', '#ffe6f0', '#ffe08a', '#d0c8ff'][j % 4], 6 + j % 3); } x.restore(); }); };
    GG(0, .5); this.mates(function (a, i) { return { dy: -Math.abs(sin(t / 150 + i)) * a.s * .16 * this.S(1300, 1700) }; }); this.me({ dy: -jp * s * .35 - Math.abs(sin(t / 150)) * s * .14 * this.S(1700, 2000), sx: 1 + (1 - jp) * .06, sy: 1 - (1 - jp) * .04 }); GG(.86, 1.1);
    if (t > 900) { this.rate('fl', 12, function () { this.add(R(0, W), R(.3, .9) * H, { vx: R(-3, 3), vy: R(-3, -1), c: pick(['#ffd94a', '#ff8ac0', '#8ad0ff', '#c79aff']), type: 'fly', size: R(8, 14), life: 1600, rot: R(-.4, .4), spin: R(-.03, .03) }); }); this.rate('pt', 26, function () { this.add(R(0, W), -10, { vx: R(-2, 2), vy: R(2, 5), c: pick(['#ffd0e4', '#ffffff', '#bdf08a']), type: 'petal', size: R(6, 12), life: 2200, drag: 1 }); }); }
    this.once('h', 1750, function () { this.flash('#f4ffd0', .55); this.boom(12, 'chime'); }); this.healing(1750, ['#6fe07a', '#ffe14a', '#ff8ac0']); this.glow(W / 2, H * .6, m * .9, '#d8ff8a', hill(this.S(1700, 2700)) * .5);
    this.parts(); this.zzz('長!', C.x + s * .55, C.y - s * 1.15, 640, 600, m * .15, '#fffbe0', '#2f8a3a', -.1); this.zzz('大!', W * .56, H * .4, 980, 620, m * .22, '#fffbe0', '#2f8a3a', .08); this.zzz('森林!!', W * .5, H * .2, 1380, 1000, m * .22, '#ffe14a', '#1f7a34', -.06);
  } };

  /* 花葉精靈：身後開出一朵比房子還大的曼荼羅花，花瓣捲成結界 */
  SC.wood2 = { dur: 3600, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, i, L, cx = W * .5, cy = H * (this.port ? .36 : .42), open = this.S(500, 1900), end = this.S(2350, 2800);
    this.fill([[0, '#1c1040'], [.45, '#7a3a8a'], [.8, '#ff9ac0'], [1, '#ffe0c8']]); this.stars(.8, 60); this.ground('#8a4a9a', '#2a1650', 'rgba(255,190,230,.25)');
    this.once('a', 120, function () { this.snd('charge'); }); this.once('b', 520, function () { this.snd('chime'); });
    this.glow(cx, cy, m * 1.1 * open, '#ff9ad0', .7); this.rays(cx, cy, 20, W + H, t / 1800, '#ffe0f0', .22 * open, 1);
    /* 七層花瓣，一層一層打開 */
    var FR = m * (this.port ? .5 : .6), cols = [['#c03a8a', '#ff7ab8'], ['#e0559a', '#ff9ac8'], ['#ff7ab0', '#ffc0dc'], ['#ff9a9a', '#ffd8c8'], ['#ffb86a', '#ffe6a0'], ['#ffd94a', '#fff3b0'], ['#ffffff', '#fff8d8']];
    for (L = 0; L < 7; L++) { var g = eBack(this.S(500 + L * 130, 1250 + L * 130)); if (g <= 0) continue; var n = 16 - L, r = FR * (1 - L * .125) * g * (1 + end * .5 + sin(t / 300 + L) * .02), pal = memo('w2p' + L, function () { var v = mk(160, 80), q = v.getContext('2d'), gr = q.createLinearGradient(0, 0, 160, 0); gr.addColorStop(0, cols[L][0]); gr.addColorStop(1, cols[L][1]); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 40); q.bezierCurveTo(50, -8, 120, -4, 158, 40); q.bezierCurveTo(120, 84, 50, 88, 0, 40); q.fill(); q.strokeStyle = 'rgba(255,255,255,.6)'; q.lineWidth = 2; q.stroke(); q.beginPath(); q.moveTo(10, 40); q.lineTo(140, 40); q.stroke(); return v; });
      x.save(); x.globalAlpha = 1 - end; x.translate(cx, cy); x.rotate((L % 2 ? 1 : -1) * t / (1500 + L * 200) + L); for (i = 0; i < n; i++) { x.save(); x.rotate(i / n * TAU); x.drawImage(pal, r * .1, -r * .19, r * .9, r * .38); x.restore(); } x.restore(); }
    this.glow(cx, cy, FR * .5, '#fff3b0', open * (1 - end)); this.circle(cx, cy, FR * 1.25 * eOut(open), t / 1400, '#ffd0ea', open * .7 * (1 - end), 1);
    /* 花瓣沿著螺旋繞場 */
    if (t > 700) this.rate('sp', 95 * (1 - this.S(2900, 3500)), function () { var a = R(0, TAU), d = m * R(.35, .95); this.add(cx + cos(a) * d, H * .62 + sin(a) * d * .55, { vx: -sin(a) * 15, vy: cos(a) * 8 - 2, c: pick(['#ff9ac8', '#ffd0e4', '#ffffff', '#ffb86a', '#e06ab0']), type: 'petal', size: R(7, 16), life: 1300, drag: .995, tx: cx, ty: H * .55 }); });
    /* 光絲連到每位隊友 */
    var th = this.S(1500, 1950) * (1 - end); if (th > 0) this.pals(function (a) { x.save(); x.globalCompositeOperation = 'lighter'; for (i = 0; i < 3; i++) { x.globalAlpha = th * (.8 - i * .2); x.strokeStyle = i ? '#ffb0dc' : '#ffffff'; x.lineWidth = (2 + i * 4) * this.k; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo((cx + a.x) / 2 + sin(t / 200) * 40, (cy + a.y) / 2 - H * .1, lerp(cx, a.x, th), lerp(cy, a.y - a.s * .5, th)); x.stroke(); } x.restore(); });
    this.circle(C.x, C.y, s * .85 * eBack(this.S(80, 480)), -t / 600, '#ffc0e0', 1, .28); this.gather(['#ffd0e4', '#ffffff', '#bdf08a'], 100, 1200);
    this.mates(function (a) { return { wash: '#ffe0f0', wa: th * .4 }; }); this.me({ dy: -s * .22 * eOut(open) + sin(t / 220) * 5, wash: '#fff0f8', wa: .25 + .2 * sin(t / 130) });
    this.once('h', 2350, function () { this.flash('#ffe6f4', .75); this.boom(18, 'bigchime'); for (var j = 0; j < 150; j++) { var a = R(0, TAU), v = R(6, 26); this.add(cx + cos(a) * FR * .5, cy + sin(a) * FR * .5, { vx: cos(a) * v, vy: sin(a) * v, g: .12, c: pick(['#ff7ab8', '#ffd0e4', '#ffffff', '#ffe08a', '#ff9ac8']), type: 'petal', size: R(8, 20), life: R(900, 1700), drag: .96 }); } });
    this.shock(cx, cy, 2350, 800, W, '#ffd0ea', 1, 34); this.healing(2350, ['#ff9ac8', '#8df07a', '#fff0a0']);
    /* 每人頭上一個花瓣罩 */
    var dm = this.S(2400, 2800) * (1 - this.S(3300, 3600)); if (dm > 0) this.pals(function (a) { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = dm * .35; x.fillStyle = '#ff9ad0'; x.beginPath(); x.ellipse(a.x, a.y - a.s * .48, a.s * .62, a.s * .68, 0, 0, TAU); x.fill(); x.globalAlpha = dm; x.strokeStyle = '#ffe0f0'; x.lineWidth = 3 * this.k; x.stroke(); x.restore(); });
    this.parts();
  } };

  /* 世界樹：先整棵畫好，由下往上長出來 */
  function treeImg() { return memo('tree', function () { var v = mk(1400, 1040), g = v.getContext('2d'), tips = []; g.lineCap = 'round';
    var seg = 0; (function br(x, y, a, l, w, d) { var bend = (hash(++seg * 3) - .5) * .5, mx = x + cos(a + bend) * l * .5, my = y + sin(a + bend) * l * .5, ex = x + cos(a) * l, ey = y + sin(a) * l; [[1, '#3a2414'], [.62, '#7a5028'], [.25, '#d8a050']].forEach(function (q) { g.strokeStyle = q[1]; g.lineCap = q[0] < .5 ? 'butt' : 'round'; g.lineWidth = w * q[0]; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); }); if (d <= 0) { tips.push([ex, ey]); return; } if (d < 4) tips.push([ex, ey]); var n = d > 4 ? 3 : 2; for (var i = 0; i < n; i++) br(ex, ey, a + (i - (n - 1) / 2) * (.62 + hash(seg + i) * .25) + (hash(seg * 5 + i) - .5) * .3, l * (.7 + hash(seg * 7 + i) * .14), w * .62, d - 1); })(700, 1025, -PI / 2, 205, 96, 6);
    for (var r = 0; r < 9; r++) { var a = PI * (r + .5) / 9; g.strokeStyle = '#4a2e18'; g.lineWidth = 26; g.beginPath(); g.moveTo(700, 960); g.quadraticCurveTo(700 + cos(a) * 130, 990, 700 + cos(a) * 270, 1038); g.stroke(); }
    ['#1f7a3a', '#3fb04a', '#8fe05a', '#e8ff9a'].forEach(function (c, L) { tips.forEach(function (p, i) { if ((i + L) % (L + 1)) return; var z = 84 - L * 17 + hash(i + L * 9) * 22; g.globalAlpha = .62; g.drawImage(puffS(c, i % 4), p[0] - z + (hash(i * 3 + L) - .5) * 30, p[1] - z - L * 9, z * 2, z * 2); }); }); g.globalAlpha = 1; return v; }); }
  /* 森林花神：黑夜裡一粒光種落地，世界樹衝破天空，天亮了 */
  SC.wood3 = { dur: 5000, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, i, cx = W * .5, base = H * (this.port ? .74 : .9), g = eIO(this.S(1150, 2700)), dawn = this.S(1900, 3300), th = Math.min(H * (this.port ? .72 : 1), W * 1.25), tw = th * 1.346, sd = eIn(this.S(500, 1100));
    this.cam(lerp(1.12, 1, g), cx, base, 0);
    this.fill([[0, '#030818'], [.5, '#0c2a3a'], [1, '#1a4a44']]); this.stars(1 - dawn * .8, 120); this.fill([[0, '#2a6aa0'], [.4, '#ffb86a'], [.75, '#fff0b0'], [1, '#e8ffd0']], dawn * .92);
    /* 極光 */ x.save(); x.globalCompositeOperation = 'lighter'; for (var L = 0; L < 3; L++) { x.globalAlpha = (.3 - dawn * .18) * this.S(200, 900); for (i = 0; i < 40; i++) { var u = i / 39, ax = u * W * 1.1 - W * .05, ay = H * (.12 + L * .08) + sin(u * 7 + t / 600 + L * 2) * H * .06, gr = ['#4fffb0', '#5fd0ff', '#c08cff'][L]; x.drawImage(softS(gr), ax - W * .03, ay - H * .1, W * .06, H * .34); } } x.restore();
    this.rays(cx, base - th * .6, 22, W + H, t / 2600, '#fff6c0', dawn * .38, 1); this.ground(dawn > .5 ? '#6fb85a' : '#1f4a34', '#0a2418'); this.flat('#fff0b0', dawn * .1);
    this.once('a', 100, function () { this.snd('charge'); }); this.once('b', 1120, function () { this.snd('bigchime'); this.flash('#d8ffb0', .6); this.shake(20); this.burst(cx, base, ['#e8ff9a', '#8fe05a', '#ffffff'], 70, 20, { type: 'streak' }); }); this.once('c', 1300, function () { this.snd('rumble'); }); if (this.on(1200, 2600)) this.shake(5);
    /* 光種落下 */
    if (sd > 0 && sd < 1) { var sy = lerp(-H * .1, base, sd); this.glow(cx, sy, m * .16, '#d8ff8a', 1); this.rays(cx, sy, 8, m * .2, t / 200, '#ffffff', .8, 1); this.rate('sd', 120, function () { this.add(cx, sy, { vx: R(-2, 2), vy: R(-8, -2), c: '#e8ff9a', size: R(4, 9), life: 600 }); }); }
    /* 地面發光的樹根紋 */
    if (g > 0) { x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (i = 0; i < 13; i++) { var a = i / 13 * TAU, l = W * .55 * eOut(this.S(1120, 1900)); x.strokeStyle = '#b8ff6a'; x.globalAlpha = .75 - dawn * .4; x.lineWidth = (5 - i % 3) * this.k; x.beginPath(); x.moveTo(cx, base); x.quadraticCurveTo(cx + cos(a + .3) * l * .5, base + sin(a + .3) * l * .16, cx + cos(a) * l, base + sin(a) * l * .3); x.stroke(); } x.restore();
      /* 樹：由下往上露出，前緣發光 */
      var T = treeImg(), vis = Math.min(1, g * 1.02), sh = T.height * vis, dh = th * vis, sw = 1 + .04 * sin(t / 90) * (1 - g); x.save(); x.translate(cx, base); x.scale(sw * lerp(.7, 1, g), 1); x.drawImage(T, 0, T.height - sh, T.width, sh, -tw / 2, -dh, tw, dh); x.restore();
      if (g < 1) { this.glow(cx, base - dh, tw * .45, '#d8ff8a', 1); this.rate('gr', 130, function () { this.add(cx + R(-.4, .4) * tw * g, base - dh + R(-20, 30), { vx: R(-6, 6), vy: R(-7, 2), c: pick(['#e8ff9a', '#8fe05a', '#ffffff']), type: pick(['dot', 'leaf']), size: R(5, 13), life: 800 }); }); }
      this.glow(cx, base - th * .62, tw * .7, '#e8ff9a', .35 * g + .15 * sin(t / 220) * g); for (i = 0; i < 16; i++) { var fr = this.S(2300 + i * 40, 2700 + i * 40), fx = cx + (hash(i * 3) - .5) * tw * .6, fy = base - th * (.45 + hash(i * 7) * .42); this.glow(fx, fy, m * .045 * eBack(fr) * (1 + .2 * sin(t / 120 + i)), i % 3 ? '#ffe14a' : '#ff9ac8', fr); } }
    /* 女神化身 */
    var gd = this.S(2650, 3150) * (1 - this.S(3750, 4150)); if (gd > 0) { var gh = th * .72; this.glow(cx, base - gh * .5, gh * .7, '#fff6c0', gd * .7); this.sp(this.o.caster, cx, base - H * .02, gh, { tint: '#f0ffb0', a: gd * .6, add: 1, sx: 1.04, sy: 1.03 }); this.sp(this.o.caster, cx, base - H * .02, gh, { a: gd * .8, wash: '#ffffe0', wa: .35 }); this.circle(cx, base - gh * .55, gh * .62, t / 900, '#fff0a0', gd * .8, 1); }
    this.circle(C.x, C.y, s * eBack(this.S(150, 650)), t / 700, '#b8ff8a', 1, .28); this.gather(['#e8ff9a', '#ffffff'], 150, 1000); this.mates(function (a) { return { wash: '#0a2a2a', wa: .35 * (1 - dawn) }; }); this.me({ dy: -s * .12 * g + sin(t / 230) * 4, wash: '#f0ffc0', wa: .3 });
    /* 光果落到隊友身上 */
    var drp = eIn(this.S(3150, 3560)); if (drp > 0 && drp < 1) this.pals(function (a, j) { var X = lerp(cx, a.x, drp), Y = lerp(base - th * .7, a.y - a.s * .5, drp); this.glow(X, Y, m * .09, '#ffe14a', 1); this.rays(X, Y, 6, m * .1, t / 150, '#ffffff', .8, 1); this.rate('dp' + j, 60, function () { this.add(X, Y, { vx: R(-2, 2), vy: R(-4, 0), c: '#fff0a0', size: R(4, 9), life: 500 }); }); });
    if (g > .5) { this.rate('lf', 45, function () { this.add(R(0, W), R(-.05, .3) * H, { vx: R(-3, 3), vy: R(1, 5), c: pick(['#8fe05a', '#e8ff9a', '#ffd0e4', '#ffffff']), type: pick(['leaf', 'petal', 'dot']), size: R(5, 13), life: 2200, drag: 1 }); }); }
    this.once('h', 3560, function () { this.flash('#fffbd8', .85); this.boom(24, 'bigchime'); }); this.healing(3560, ['#b8ff6a', '#ffe14a', '#ffffff']); this.pals(function (a) { var q = this.S(3560, 4600); if (q > 0 && q < 1) { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = hill(q) * .7; var gg = x.createLinearGradient(0, a.y - H, 0, a.y); gg.addColorStop(0, 'rgba(255,250,190,0)'); gg.addColorStop(1, 'rgba(210,255,140,.9)'); x.fillStyle = gg; x.fillRect(a.x - a.s * .42, a.y - H, a.s * .84, H); x.restore(); } }); this.shock(cx, base, 3560, 900, W, '#e8ff9a', .3, 36);
    this.parts(); this.kanji('生', 2250, 1000, W * (this.port ? .5 : .84), H * (this.port ? .2 : .32), m * .4, '#fff6a0', 'rgba(20,90,30,.9)');
  } };

  /* ===================== 土（全隊護盾＋打前排） ===================== */
  E.block = function (X, Y, w, h, c, sd) { var x = this.x; x.fillStyle = c; x.fillRect(X, Y, w, h); x.fillStyle = 'rgba(255,240,205,.4)'; x.fillRect(X, Y, w, h * .16); x.fillRect(X, Y, w * .06, h); x.fillStyle = 'rgba(50,25,8,.35)'; x.fillRect(X, Y + h * .84, w, h * .16); x.fillRect(X + w * .93, Y, w * .07, h); x.strokeStyle = 'rgba(60,34,14,.75)'; x.lineWidth = 1.6 * this.k; x.strokeRect(X, Y, w, h); x.beginPath(); x.moveTo(X + w * (.3 + hash(sd) * .3), Y + h * .2); x.lineTo(X + w * (.35 + hash(sd + 1) * .3), Y + h * .5); x.lineTo(X + w * (.3 + hash(sd + 2) * .4), Y + h * .7); x.stroke(); };
  E.boulder = function (X, Y, r, rot, c) { var x = this.x, i; x.save(); x.translate(X, Y); x.rotate(rot); x.fillStyle = c || '#a87a4c'; x.beginPath(); for (i = 0; i < 11; i++) { var a = i / 11 * TAU, q = r * (.88 + hash(i + 4) * .2); x.lineTo(cos(a) * q, sin(a) * q); } x.closePath(); x.fill(); x.strokeStyle = '#4a2c14'; x.lineWidth = r * .06; x.stroke(); x.clip(); x.fillStyle = 'rgba(255,230,180,.4)'; x.beginPath(); x.arc(-r * .3, -r * .35, r * .6, 0, TAU); x.fill(); x.fillStyle = 'rgba(50,26,10,.4)'; x.beginPath(); x.arc(r * .5, r * .55, r * .75, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,34,14,.8)'; x.lineWidth = r * .04; x.beginPath(); x.moveTo(-r * .7, -r * .1); x.lineTo(-r * .2, r * .1); x.lineTo(0, r * .5); x.moveTo(r * .1, -r * .8); x.lineTo(r * .25, -r * .3); x.lineTo(r * .7, -r * .15); x.stroke(); x.restore(); };
  E.dust = function (X, Y, n, w) { for (var i = 0; i < n; i++) this.add(X + R(-w, w), Y, { vx: R(-7, 7), vy: R(-5, -.5), c: pick(['#e8cfa0', '#c9a878', '#a88658']), type: 'puff', size: R(16, 40), grow: .5, life: R(500, 1000), a: .8, drag: .94 }); };
  /* 護盾：六角形罩住每位隊友 */
  E.shields = function (t0, c, end) { this.pals(function (a, i) { var p = eBack(this.S(t0 + i * 80, t0 + 350 + i * 80)), q = 1 - this.S(end, end + 300); if (p <= 0 || q <= 0) return; var x = this.x, r = a.s * .68 * p, k; x.save(); x.translate(a.x, a.y - a.s * .48); x.beginPath(); for (k = 0; k < 6; k++) x.lineTo(cos(k / 6 * TAU + PI / 6) * r, sin(k / 6 * TAU + PI / 6) * r); x.closePath(); x.globalAlpha = .22 * q; x.fillStyle = c; x.fill(); x.globalAlpha = q; x.strokeStyle = '#fff8e0'; x.lineWidth = 4 * this.k; x.stroke(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = c; x.lineWidth = 11 * this.k; x.globalAlpha = .5 * q; x.stroke(); x.restore(); this.once('shd' + i, t0 + i * 80 + 120, function () { if (!i) this.snd('shield'); this.burst(a.x, a.y - a.s * .5, [c, '#ffffff'], 16, 8, { type: 'streak' }); }); }); };
  /* 小岩狼：石頭從天上一塊一塊掉下來堆成城堡，最後一塊太大顆，直接滾去壓對手 */
  SC.earth1 = { dur: 3400, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, i, me = this, hz = this.hz, gy = this.gy;
    this.fill([[0, '#6fb8e0'], [.55, '#ffe0a8'], [1, '#ffd08a']]); this.clouds(H * .16, '#fff6e6', 6, .4, .95); x.fillStyle = '#d89a5a'; [[.1, .24, .2], [.36, .15, .16], [.68, .22, .2], [.93, .28, .18]].forEach(function (q) { x.beginPath(); x.moveTo((q[0] - q[2]) * W, hz + 2); x.lineTo((q[0] - q[2] * .6) * W, hz - q[1] * H); x.lineTo((q[0] + q[2] * .6) * W, hz - q[1] * H); x.lineTo((q[0] + q[2]) * W, hz + 2); x.fill(); x.fillStyle = x.fillStyle === '#d89a5a' ? '#c4824a' : '#d89a5a'; }); this.ground('#e8b878', '#b07a44');
    /* 城牆：7 欄 × 4 層，砌在我方後面 */
    var bw = Math.min(W * .47, H * .9) / 7, bh = bw * .62, bx0 = this.port ? W * .02 : W * .02, by = this.port ? H * .67 : H * .86, n = 0;
    for (var r = 0; r < 5; r++) for (var c = 0; c < 7; c++) { if (r === 4 && c % 2) continue; var dl = 380 + n * 30 + hash(n) * 60, p = this.S(dl, dl + 260), Y = by - (r + 1) * bh; n++; if (p <= 0) continue; var q = p < .72 ? eIn(p / .72) : 1 - hill((p - .72) / .28) * .02; this.block(bx0 + c * bw + (r % 2 ? bw * .08 : 0), lerp(-bh * 2, Y, q), bw * .98, bh * .98, ['#c49a66', '#b58850', '#d0a874'][n % 3], n); (function (id, X, YY) { me.once('b' + id, dl + 190, function () { if (id % 4 === 0) me.snd('stone'); me.shake(6); me.dust(X, YY, 3, bw * .4); }); })(n, bx0 + (c + .5) * bw, Y + bh); }
    var fl = eBack(this.S(1550, 1850)); if (fl > 0) { var fx0 = bx0 + bw * 3.5, fy0 = by - 5 * bh; x.fillStyle = '#6a4420'; x.fillRect(fx0, fy0 - bw * 1.5 * fl, bw * .1, bw * 1.5 * fl); x.fillStyle = '#ff5a4a'; x.beginPath(); x.moveTo(fx0 + bw * .1, fy0 - bw * 1.5 * fl); x.quadraticCurveTo(fx0 + bw * .7, fy0 - bw * (1.6 + .12 * sin(t / 80)) * fl, fx0 + bw * 1.3, fy0 - bw * 1.15 * fl); x.lineTo(fx0 + bw * .1, fy0 - bw * .8 * fl); x.fill(); }
    var jp = this.on(150, 1550) ? Math.abs(sin((t - 150) / 1400 * PI * 6)) : 0;
    this.mates(function (a, i) { return { dy: -Math.abs(sin(t / 160 + i)) * a.s * .1 * this.S(1600, 1800) }; }); this.me({ dy: -jp * s * .2, sy: 1 - (1 - jp) * .05 * (t < 1550), sx: 1 + (1 - jp) * .05 * (t < 1550) }); this.shields(1600, '#ffc86a', 3100);
    /* 超大岩球 */
    var br = m * .24, d1 = this.S(1750, 1950), rl = eIn(this.S(2020, 2560)), after = this.S(2560, 3300), sx = this.port ? W * .42 : W * .45, bX = lerp(sx, this.fx, rl) + after * W * .75, bY = lerp(-br * 2, lerp(gy - br * .8, gy - br * .8, rl), eIn(d1)) - hill(after) * H * .1;
    this.foes(function (f, i) { var h = this.S(2540, 2660), up = eOut(this.S(2900, 3200)); return { sy: h ? lerp(1, .16, h) + (1 - .16) * up * h : 1, sx: h ? lerp(1, 1.35, h) - .35 * up : 1, dx: this.on(1950, 2540) ? R(-3, 3) * this.k : 0 }; });
    if (d1 > 0) { this.shadow(bX, gy, br * .9, .4 * d1); this.boulder(bX, bY, br, (bX - sx) / br, '#a87a4c'); if (rl > 0) this.rate('ds', 60, function () { this.dust(bX - br * .5, gy, 1, br * .4); }); }
    this.once('l', 1950, function () { this.boom(26, 'boom'); this.dust(sx, gy, 24, br); }); this.once('r', 2050, function () { this.snd('rumble'); }); this.once('h', 2560, function () { this.flash('#fff0d0', .6); this.boom(34, 'bigboom'); this.dust(this.fx, gy, 30, m * .3); this.burst(this.fx, gy, ['#c49a66', '#8a6034', '#e8c890'], 40, 20, { type: 'rock', size: 12, g: .8, life: 1200 }); });
    this.shock(this.fx, gy, 2560, 600, W * .6, '#ffe0a0', .26, 26); this.parts();
    this.zzz('咚!', W * .3, H * .3, 520, 380, m * .13, '#fff3d0', '#7a4a1a', -.15); this.zzz('咚!', W * .14, H * .24, 900, 380, m * .15, '#fff3d0', '#7a4a1a', .1); this.zzz('咚咚!', W * .42, H * .2, 1250, 420, m * .17, '#fff3d0', '#7a4a1a', -.08); this.zzz('壓扁!!', W * .6, H * .22, 2560, 760, m * .24, '#ffe14a', '#7a3a10', -.1);
  } };

  /* 一根水晶柱：底在 (X,Y)，沿 rot 方向長 h */
  E.crystal = function (X, Y, h, w, rot, c, a) { if (h <= 1) return; var x = this.x; x.save(); x.translate(X, Y); x.rotate(rot); x.globalAlpha = a == null ? 1 : a; var P = function (pts, f) { x.fillStyle = f; x.beginPath(); pts.forEach(function (q) { x.lineTo(q[0] * w, q[1] * h); }); x.closePath(); x.fill(); }; P([[-.5, 0], [-.5, -.72], [0, -1], [.5, -.72], [.5, 0]], c); P([[-.5, 0], [-.5, -.72], [0, -1], [-.12, -.66], [-.12, 0]], 'rgba(255,255,255,.55)'); P([[.2, 0], [.2, -.66], [0, -1], [.5, -.72], [.5, 0]], 'rgba(20,20,80,.3)'); P([[-.42, -.1], [-.42, -.6], [-.34, -.64], [-.34, -.1]], 'rgba(255,255,255,.7)'); x.restore(); };
  /* 晶甲狼：水晶一路從腳下長過去，把一道白光折成七彩光炮（紅光偏折最小、紫光最大） */
  SC.earth2 = { dur: 3700, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, i, me = this, gy = this.gy, fx = this.fx, hz = this.hz, RB = ['#ff4a4a', '#ff9a3a', '#ffe84a', '#5ee67a', '#4ac8ff', '#5a7aff', '#b45aff'];
    this.fill([[0, '#0a0620'], [.5, '#2a1a5a'], [1, '#3a5a8a']]); for (i = 0; i < 14; i++) { var u = hash(i * 3), z = H * (.15 + hash(i * 5) * .3); this.crystal(u * W, -5, z, z * .22, PI + (hash(i) - .5) * .4, ['#4a3a9a', '#2a6a9a', '#6a3a9a'][i % 3], .8); } this.stars(.5, 60); this.ground('#3a2a7a', '#0e0828', 'rgba(150,200,255,.22)');
    this.once('a', 100, function () { this.snd('charge'); }); this.circle(C.x, C.y, s * .9 * eBack(this.S(80, 480)), t / 600, '#8fe8d0', 1, .28); this.gather(['#8fffe0', '#ffd27a', '#ffffff'], 100, 700);
    /* 水晶叢 */
    var K = memo('e2k', function () { var a = []; for (var j = 0; j < 46; j++) a.push({ u: j / 46, v: hash(j * 3), z: .5 + hash(j * 5) * .8, r: (hash(j * 7) - .5) * .8, c: ['#5ff0c8', '#7fc8ff', '#c79aff', '#ffc86a', '#8affa0'][j % 5] }); return a; });
    var row = function (front) { K.forEach(function (o, j) { if ((o.v > .55) !== front) return; var p = eEl(me.S(650 + o.u * 650, 1250 + o.u * 650)); if (p <= 0) return; var X = W * (.02 + o.u * .98), base = me.port ? lerp(H * .8, H * .6, o.u) : H * .84, Y = base + (front ? H * .1 : -H * .05) + o.v * H * .03, z = m * .22 * o.z * p * (front ? .8 : 1.25); me.crystal(X, Y, z, z * .27, o.r, o.c, 1); }); };
    row(false); [700, 900, 1100, 1300].forEach(function (a, j) { me.once('k' + j, a, function () { me.snd('crystal'); me.shake(10); for (var q = 0; q < 14; q++) me.add(W * (.1 + j * .24), me.port ? H * (.78 - j * .05) : H * .84, { vx: R(-8, 8), vy: R(-18, -6), g: .6, c: pick(['#5ff0c8', '#7fc8ff', '#c79aff', '#ffffff']), type: 'shard', size: R(6, 13), life: 900 }); }); });
    /* 大稜鏡 */
    var pr = eBack(this.S(1450, 1800)), px = W * (this.port ? .46 : .5), py = H * (this.port ? .4 : .38), R1 = m * .16 * pr, bm = this.S(1950, 2100), rb = this.S(2150, 2350), off = 1 - this.S(3000, 3250);
    this.mates(function () { return { wash: '#8fffe0', wa: .2 }; }); this.me({ dx: this.on(600, 1400) ? R(-2, 2) : 0, wash: '#bfffee', wa: .3 + .2 * sin(t / 110) }); this.shields(1500, '#7fffe0', 3350);
    var hurt = this.S(2350, 3050); this.foes(function (f, i) { return { dx: hurt > 0 ? eOut(hurt) * f.s * .22 * hill(hurt) + R(-4, 4) * (hurt < 1) * this.k : 0, wash: hurt > 0 && hurt < 1 ? RB[Math.floor(t / 90 + i) % 7] : null, wa: .5, rot: hill(hurt) * .25 }; }); row(true);
    if (bm > 0 && off > 0) { x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; var ex = C.x + s * .4, ey = C.y - s * .7, hx = lerp(ex, px - R1 * .3, bm), hy = lerp(ey, py + R1 * .1, bm); [[26, .25, '#bfe8ff'], [13, .6, '#e8faff'], [6, 1, '#ffffff']].forEach(function (q) { x.globalAlpha = q[1] * off; x.strokeStyle = q[2]; x.lineWidth = q[0] * me.k * (1 + .12 * sin(t / 30)); x.beginPath(); x.moveTo(ex, ey); x.lineTo(hx, hy); x.stroke(); }); this.glow(ex, ey, m * .1, '#dffaff', off);
      if (rb > 0) { var ty = this.fy, dst = W * 1.15 - px; for (i = 0; i < 7; i++) { var y1 = lerp(ty - this.fs * .55, ty + this.fs * .75, i / 6), sl = (y1 - py) / (fx - px), w = m * .032 * (1 + .15 * sin(t / 40 + i)); x.globalAlpha = .85 * off; x.fillStyle = RB[i]; x.beginPath(); x.moveTo(px + R1 * .25, py + (i - 3) * R1 * .05); x.lineTo(px + dst * rb, py + sl * dst * rb - w * (1 + rb)); x.lineTo(px + dst * rb, py + sl * dst * rb + w * (1 + rb)); x.closePath(); x.fill(); } } x.restore(); }
    if (pr > 0) { x.save(); x.translate(px, py + sin(t / 300) * 5); this.glow(0, 0, R1 * 2.6, '#bfe8ff', .5 + bm * .4); x.scale(1, 1); var g = x.createLinearGradient(-R1, 0, R1, 0); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(150,210,255,.35)'); g.addColorStop(1, 'rgba(210,170,255,.7)'); x.fillStyle = g; x.strokeStyle = '#ffffff'; x.lineWidth = 3.5 * this.k; x.lineJoin = 'round'; x.beginPath(); x.moveTo(0, -R1 * 1.05); x.lineTo(R1, R1 * .7); x.lineTo(-R1, R1 * .7); x.closePath(); x.fill(); x.stroke(); x.lineWidth = 1.5 * this.k; x.beginPath(); x.moveTo(0, -R1 * 1.05); x.lineTo(R1 * .25, R1 * .45); x.lineTo(R1, R1 * .7); x.moveTo(R1 * .25, R1 * .45); x.lineTo(-R1, R1 * .7); x.stroke(); x.restore(); }
    this.once('bm', 1950, function () { this.snd('beam'); this.shake(8); }); this.once('h', 2350, function () { this.flash('#ffffff', .8); this.boom(34, 'bigboom'); this.burst(fx, this.fy, RB, 110, 26, { type: 'streak', size: 13 }); this.burst(fx, this.fy, RB, 40, 18, { type: 'shard', size: 12, g: .5, life: 1200 }); }); if (this.on(2350, 3050)) { this.shake(8); this.rate('rb', 90, function () { this.add(fx + R(-.4, .4) * this.fs, this.fy + R(-.5, .5) * this.fs, { vx: R(4, 20), vy: R(-10, 10), c: pick(RB), size: R(5, 12), type: 'streak', life: 500 }); }); }
    for (i = 0; i < 3; i++) this.shock(fx, this.fy, 2350 + i * 160, 700, m * .8, RB[i * 2 + 1], 1, 22); this.parts();
  } };

  /* 晶甲狼王：大陸裂開升起，山一樣大的泰坦狼從地底站起來，一掌把對手連同那塊地拍下去 */
  SC.earth3 = { dur: 5000, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, i, me = this, gy = this.gy, fx = this.fx, hz = this.hz, crk = eOut(this.S(350, 1100)), up = eIO(this.S(900, 2300)), pw = this.S(2950, 3420), slam = eIn(this.S(3180, 3420)), post = this.S(3420, 4300);
    this.cam(1 + .04 * up, W / 2, H * .7, 0); this.fill([[0, '#140a14'], [.45, '#5a2a1a'], [.8, '#c8742a'], [1, '#ffb85a']]); this.clouds(H * .1, '#2a1614', 9, .8, .95, 1.5); this.clouds(H * .3, '#8a4a24', 7, 1.2, .6);
    /* 後面的山一座座頂起來 */
    for (i = 0; i < 9; i++) { var q = eBack(this.S(900 + i * 110, 1500 + i * 110)), u = (i * 4 % 9 + .5) / 9, h = H * (.22 + hash(i * 3) * .26) * q, w = W * .13; if (q <= 0) continue; this.poly([[u * W - w, hz + 6], [u * W - w * .35, hz - h * .75], [u * W, hz - h], [u * W + w * .4, hz - h * .62], [u * W + w, hz + 6]], i % 2 ? '#4a2a1c' : '#5e3622'); this.poly([[u * W - w * .1, hz - h * .92], [u * W, hz - h], [u * W + w * .4, hz - h * .62], [u * W + w * .2, hz + 6], [u * W + w * .05, hz - h * .5]], 'rgba(255,170,90,.22)'); }
    /* 泰坦狼 */
    var th = Math.min(H * (this.port ? .5 : .74), W * .95), ta = this.S(1300, 1700) * (1 - this.S(4350, 4800)), ty = lerp(hz + th * 1.02, hz + H * (this.port ? .1 : .22), up), tx = W * (this.port ? .47 : .46) + slam * W * .09 - post * W * .04; if (ta > 0) { this.glow(tx, ty - th * .5, th * .8, '#ff9a3a', ta * .55); this.sp(this.o.caster, tx, ty, th, { tint: '#2a160e', a: ta, rot: slam * .1 * (1 - post) }); this.sp(this.o.caster, tx, ty, th, { a: ta * .75, wash: '#7a4a24', wa: .55, rot: slam * .1 * (1 - post) }); var bl = this.S(2150, 2350); if (bl > 0) { this.glow(tx + th * .33, ty - th * .74, th * .1 * (1 + .2 * sin(t / 70)), '#ffe14a', bl * ta); this.glow(tx + th * .1, ty - th * .42, th * .16, '#4affb0', bl * ta * .8); } this.rate('td', 40 * (up < 1), function () { this.dust(tx + R(-.4, .4) * th, hz + 8, 1, 10); }); }
    this.ground('#7a4422', '#241008');
    /* 裂縫與岩漿 */
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; for (i = 0; i < 9; i++) { var a0 = i / 9 * TAU + .3, X = W * .5, Y = lerp(hz, H, .55), pts = [[X, Y]]; for (var j = 1; j < 6; j++) { X += cos(a0 + (hash(i * 7 + j) - .5) * 1.1) * W * .13 * crk; Y += sin(a0 + (hash(i * 5 + j) - .5) * 1.1) * H * .07 * crk; pts.push([X, Math.max(hz + 4, Y)]); } [[16, '#1a0804', 1], [8, '#ff5a14', 1], [3, '#ffe27a', .7 + .3 * sin(t / 90 + i)]].forEach(function (q) { x.globalAlpha = q[2]; x.strokeStyle = q[1]; x.lineWidth = q[0] * me.k * crk; x.beginPath(); pts.forEach(function (p) { x.lineTo(p[0], p[1]); }); x.stroke(); }); } x.restore();
    /* 對手腳下的地塊被頂起，再拍下去 */
    var lift = H * (this.port ? .1 : .2) * eIO(this.S(1900, 2700)) * (1 - slam), sw = this.fs * (this.F.length > 1 ? 1.35 : .8); if (t > 1900 && t < 4700) { var py = gy - lift + H * .02; this.poly([[fx - sw, py], [fx + sw, py], [fx + sw * .8, py + H * .09 + lift * .3], [fx + sw * .3, py + H * .16 + lift * .7], [fx - sw * .2, py + H * .13 + lift * .5], [fx - sw * .8, py + H * .07 + lift * .3]], '#5a321a'); x.fillStyle = '#9a6234'; x.beginPath(); x.ellipse(fx, py, sw, sw * .2, 0, 0, TAU); x.fill(); if (lift > 4) this.rate('fall', 40, function () { this.add(fx + R(-1, 1) * sw * .8, py + H * .1, { vy: R(2, 6), g: .5, c: pick(['#8a5a30', '#5a3218']), type: 'rock', size: R(4, 10), life: 700 }); }); }
    this.foes(function (f) { return { dy: -lift + (slam >= 1 ? hill(this.S(3420, 3900)) * -f.s * .5 : 0), dx: this.on(1900, 3400) ? R(-2, 2) * this.k : 0, sy: slam >= 1 ? lerp(.35, 1, eOut(this.S(3500, 3900))) : 1, wash: '#3a1a08', wa: .25, ns: lift > 2 }; });
    /* 巨大岩掌 */
    if (pw > 0 && post < .8) { var pr = m * .3, X0 = fx, Y0 = lerp(-pr * 1.4, gy - pr * .5, slam), pa = 1 - this.S(3700, 4100); x.save(); x.globalAlpha = pa; if (slam > 0 && slam < 1) this.lines(X0, Y0, pr * 1.2, '#ffe0a0', .6); this.boulder(X0, Y0, pr, .3, '#8a5a34'); for (i = 0; i < 4; i++) { x.globalAlpha = pa; var cx = X0 + (i - 1.5) * pr * .5; this.boulder(cx, Y0 + pr * .62, pr * .34, i, '#a8713e'); this.crystal(cx, Y0 + pr * .72, pr * .6, pr * .26, PI, '#ffc23a', pa); } x.restore(); }
    this.circle(C.x, C.y, s * eBack(this.S(150, 600)), t / 700, '#ffc86a', 1, .28); this.gather(['#ffd27a', '#c98a4a', '#ffffff'], 200, 1100); this.mates(function (a) { return { dx: this.on(900, 2300) ? R(-1.5, 1.5) * this.k : 0 }; }); this.me({ sy: 1 - hill(this.S(250, 450)) * .15, wash: '#ffe0a0', wa: .25 + .15 * sin(t / 120) }); this.shields(2350, '#ffb84a', 4600);
    this.rate('rk', 50 * up * (1 - this.S(3400, 3500)), function () { this.add(R(0, W), R(hz, H), { vx: R(-1, 1), vy: R(-7, -2), g: -.05, c: pick(['#a87a4c', '#6a4426', '#ffb04a']), type: 'rock', size: R(4, 12), life: 1400 }); });
    this.once('a', 330, function () { this.boom(24, 'boom'); this.dust(C.x, C.y, 20, s * .5); }); this.once('b', 900, function () { this.snd('rumble'); }); if (this.on(900, 2300)) this.shake(9); this.once('c', 2200, function () { this.snd('cry'); this.shake(20); }); this.once('d', 3000, function () { this.snd('whoosh'); }); this.once('h', 3420, function () { this.flash('#fff0d0', .9); this.boom(56, 'bigboom'); this.dust(fx, gy, 50, m * .5); this.burst(fx, gy, ['#c98a4a', '#7a4a24', '#ffb84a', '#4a2a14'], 80, 30, { type: 'rock', size: 16, g: .9, life: 1500 }); this.burst(fx, gy, ['#ffe27a', '#ff7a1f'], 60, 26, { type: 'streak' }); });
    for (i = 0; i < 3; i++) this.shock(fx, gy, 3420 + i * 150, 900, W * (1.1 - i * .2), i ? '#ff9a3a' : '#fff0c0', .28, 44); this.parts(); this.kanji('山', 2400, 900, W * (this.port ? .5 : .86), H * (this.port ? .18 : .3), m * .4, '#ffd23a', 'rgba(90,40,0,.9)');
  } };

  /* ===================== 電（三連擊：step 0、1、2，第三下是完結技） ===================== */
  E.night = function (c1, c2, c3) { this.fill([[0, c1], [.6, c2], [1, c3]]); };
  /* X 光骨頭：被電到的好笑瞬間（只在角色身上閃，每秒不到 3 次） */
  E.xray = function (f, a) { if (a <= 0) return; var x = this.x, s = f.s, X = f.x, Y = f.y; x.save(); x.globalAlpha = a; x.translate(X, Y - s * .5); x.strokeStyle = '#ffffff'; x.fillStyle = '#ffffff'; x.lineCap = 'round'; x.lineWidth = s * .045; x.beginPath(); x.arc(-s * .12, -s * .2, s * .11, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-s * .05, -s * .1); x.lineTo(s * .22, 0); for (var i = 0; i < 4; i++) { x.moveTo(s * (.0 + i * .06), -s * .1); x.quadraticCurveTo(s * (-.02 + i * .06), s * .06, s * (.03 + i * .06), s * .12); } x.moveTo(-s * .02, s * .04); x.lineTo(-s * .08, s * .36); x.moveTo(s * .2, s * .04); x.lineTo(s * .24, s * .36); x.stroke(); x.fillStyle = '#101030'; x.beginPath(); x.arc(-s * .16, -s * .21, s * .03, 0, TAU); x.arc(-s * .07, -s * .21, s * .03, 0, TAU); x.fill(); x.restore(); };
  E.zapped = function (t0, dur) { var h = this.on(t0, t0 + dur), xr = h && Math.floor((this.t - t0) / 190) % 2 === 0; this.foes(function (f, i) { return h ? { dx: R(-4, 4) * this.k, tint: xr ? '#14143c' : null, wash: '#ffe84a', wa: .55 } : { wash: '#201838', wa: this.t > t0 ? .45 : 0 }; }); if (xr) this.each(function (f) { this.xray(f, 1); }); if (h) this.each(function (f, i) { for (var j = 0; j < 4; j++) { var a = R(0, TAU), b = a + R(1, 2.4); this.bolt(f.x + cos(a) * f.s * .5, f.y - f.s * .45 + sin(a) * f.s * .5, f.x + cos(b) * f.s * .55, f.y - f.s * .45 + sin(b) * f.s * .55, 2, '#7fc8ff', .9, j + i * 5, 0); } }); };
  /* 毛茸茸的電漿球 */
  E.fuzz = function (X, Y, r, c1, c2) { var x = this.x, t = this.t, i; this.glow(X, Y, r * 2.6, c1, .8); x.save(); x.translate(X, Y); x.rotate(t / 260); x.fillStyle = c2; x.beginPath(); for (i = 0; i < 56; i++) { var a = i / 56 * TAU, q = r * (i % 2 ? .82 : 1.12 + hash(i + Math.floor(t / 80)) * .22); x.lineTo(cos(a) * q, sin(a) * q); } x.closePath(); x.fill(); var g = x.createRadialGradient(-r * .25, -r * .3, 0, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, c2); g.addColorStop(1, c1); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * .85, 0, TAU); x.fill(); x.restore(); for (i = 0; i < 6; i++) { var b = hash(i + Math.floor(t / 90) * 7) * TAU; this.bolt(X, Y, X + cos(b) * r * 1.7, Y + sin(b) * r * 1.7, 1.8, '#9fd8ff', .9, i, 0); } };
  /* 小雷獸：拼命摩擦生電，毛炸成一顆球；第三下變成超大毛毛球一起爆 */
  SC.elec1 = function (step) { var fin = step >= 2, D = fin ? 3000 : step ? 1250 : 1650, T0 = fin ? 1100 : step ? 250 : 700; return { dur: D, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, s = C.s, m = this.m, fx = this.fx, fy = this.fy, me = this, i, rub = this.S(60, T0), th = this.S(T0, T0 + (fin ? 520 : 340)), hit = T0 + (fin ? 520 : 340), r = m * (fin ? .27 : .07 + step * .03);
    this.night('#101a4a', '#2a3f9a', '#ffd84a'); this.rays(W / 2, H * .5, 18, W + H, t / 2500, '#3a58c8', .4); this.ground('#3a4fb0', '#161f54', 'rgba(255,230,110,.35)');
    if (t < T0 + 100 || fin) for (i = 0; i < 5; i++) if (t < T0) this.bolt(C.x + R(-.6, .6) * s, C.y - R(.1, .95) * s, C.x + R(-.7, .7) * s, C.y - R(.1, 1) * s, 1.8, '#ffe84a', rub, i, 0);
    this.zapped(hit, fin ? 1050 : 480); this.once('a', 40, function () { this.snd(fin ? 'charge' : 'spark'); });
    /* 摩擦：左右快速抖，毛越蓬越大 */
    var puff = rub < 1 ? 1 + rub * (fin ? .75 : .28) : lerp(1 + (fin ? .75 : .28), 1, eEl(this.S(T0, T0 + 500)));
    this.me({ dx: rub < 1 ? sin(t / 22) * s * .07 * (.4 + rub) : 0, sx: puff * 1.05, sy: puff * .97, wash: '#fff6a0', wa: rub < 1 ? rub * .45 : 0 }); if (rub < 1) for (i = 0; i < 22 * rub; i++) { var a = PI + i / 21 * PI, q = s * .5 * puff, X = C.x + cos(a) * q * 1.1, Y = C.y - s * .42 + sin(a) * q; this.poly([[X - 4 * this.k, Y], [X + cos(a) * s * .16, Y + sin(a) * s * .16], [X + 4 * this.k, Y + 3]], '#ffe84a', .9); }
    if (this.on(T0, hit)) { var p = eIn(th) * .5 + th * .5, bx, by; if (fin) { bx = lerp(C.x + s * .3, fx, p); by = lerp(C.y - s * .9, fy, p) - hill(p) * H * .26; } else { bx = lerp(C.x + s * .5, fx, p); by = lerp(C.y - s * .5, fy, p) - Math.abs(sin(p * PI * 2)) * H * .16; } this.fuzz(bx, by, r * (fin ? 1 : 1), '#3f7bff', '#ffe84a'); this.rate('tr', 80, function () { this.add(bx + R(-r, r) * .6, by + R(-r, r) * .6, { c: pick(['#ffe84a', '#9fd8ff', '#ffffff']), type: 'star', add: 1, size: R(6, 14), life: 420 }); }); }
    this.once('th', T0, function () { this.snd('whoosh'); });
    this.once('h', hit, function () { this.flash('#fffbd0', fin ? .9 : .6); this.boom(fin ? 40 : 16, fin ? 'bigzap' : 'zap'); this.burst(fx, fy, ['#ffe84a', '#ffffff', '#7fc8ff'], fin ? 130 : 46, fin ? 28 : 18, { type: 'streak' }); this.burst(fx, fy, ['#ffe84a', '#fff6b0'], fin ? 40 : 14, 14, { type: 'star', add: 1, size: 14 }); });
    var e = this.S(hit, hit + (fin ? 1000 : 500)); if (e > 0 && e < 1) { for (i = 0; i < (fin ? 12 : 6); i++) { var b = i / (fin ? 12 : 6) * TAU + t / 700, l = m * (fin ? .75 : .36) * eOut(e); this.bolt(fx, fy, fx + cos(b) * l, fy + sin(b) * l, fin ? 4.5 : 3, i % 2 ? '#ffe84a' : '#7fc8ff', 1 - e, i); } if (fin) this.fuzz(fx, fy, r * (1 + e * 1.1) * (1 - e * .3), '#3f7bff', '#ffe84a'); }
    this.shock(fx, fy, hit, 560, m * (fin ? 1 : .5), '#ffe84a', 1, 24); if (fin) this.shock(fx, this.gy, hit + 80, 760, W * .9, '#9fd8ff', .3, 34);
    this.parts(); if (fin) { this.zzz('摩擦…摩擦…', C.x + s * .6, C.y - s * 1.35, 120, 900, m * .085, '#fff6b0', '#2a3f9a', -.06); this.zzz('滋滋滋滋!!', W * .5, H * .2, hit, 1100, m * .22, '#ffe84a', '#1a2470', -.08); } else this.zzz(step ? '滋!!' : '啪!', fx, fy - m * .3, hit, 420, m * .2, '#ffe84a', '#1a2470', step ? .12 : -.12);
  } }; };

  /* 雷鬃獸：黑畫面裡只看得見電光，來回斬過去；第三下分身齊發，一起停格再爆開 */
  SC.elec2 = function (step) { var fin = step >= 2, D = fin ? 3300 : step ? 1250 : 1500, T0 = fin ? 500 : step ? 150 : 420; return { dur: D, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, s = C.s, m = this.m, fx = this.fx, fy = this.fy, x = this.x, i, me = this, HIT = fin ? 2100 : T0 + 330;
    this.night('#04040e', '#101436', '#26307a'); this.ground('#141a48', '#04040e', 'rgba(110,170,255,.35)'); this.stars(.4, 40);
    /* 雨和遠方的閃光 */ this.rate('rn', 70, function () { this.add(R(-.1, 1) * W, -10, { vx: 6, vy: R(26, 36), c: '#6f90d8', type: 'streak', size: 3, life: 800, drag: 1 }); });
    var N = fin ? 9 : 3, seg = fin ? 130 : 110, done = t >= HIT; var PT = function (j) { return [fx + cos(j * 2.4 + step) * m * (j === N ? 0 : .5) * (j % 2 ? 1 : -1), fy + sin(j * 3.1 + step * 2) * m * .24]; };
    this.foes(function (f, i) { var h = me.S(HIT, HIT + 420), fr = me.on(T0, HIT); return { dx: (fr ? R(-3, 3) * me.k : 0) + hill(h) * f.s * .3, rot: hill(h) * .4, dy: -hill(h) * f.s * (fin ? .6 : .25), wash: done ? '#bfe4ff' : '#0a0e2c', wa: done ? 1 - me.S(HIT + 200, HIT + 900) : .5 }; });
    if (t < T0) { this.gather(['#7fc8ff', '#ffe84a'], 40, T0); this.me({ dx: R(-2, 2) * this.k, wash: '#9fd8ff', wa: this.S(0, T0) }); for (i = 0; i < 4; i++) this.bolt(C.x + R(-.5, .5) * s, C.y, C.x + R(-.7, .7) * s, C.y - s, 2, '#7fc8ff', this.S(80, T0), i, 0); }
    /* 之字形殘影 */
    x.save(); x.globalCompositeOperation = 'lighter'; for (i = 0; i <= N; i++) { var a0 = T0 + i * seg, p = this.S(a0, a0 + seg * .8), f0 = 1 - this.S(a0 + 200, a0 + (fin ? 900 : 480)); if (p <= 0 || f0 <= 0) continue; var A = i ? PT(i - 1) : [C.x, C.y - s * .45], B = PT(i), X = lerp(A[0], B[0], p), Y = lerp(A[1], B[1], p); [[20, '#2f6bff', .35], [8, '#7fd0ff', .8], [3, '#ffffff', 1]].forEach(function (q) { x.globalAlpha = q[2] * f0; x.strokeStyle = q[1]; x.lineWidth = q[0] * me.k * f0; x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(X, Y); x.stroke(); }); this.once('sl' + i, a0, function () { this.snd('slash'); this.shake(7); }); if (p < 1 || i === N) for (var g = 0; g < 4; g++) { var gp = Math.max(0, p - g * .16); this.sp(this.o.caster, lerp(A[0], B[0], gp), lerp(A[1], B[1], gp) + s * .4, s * .85, { tint: g ? '#5fb0ff' : null, a: (g ? .5 - g * .1 : 1) * (i === N ? f0 : 1), face: B[0] >= A[0] ? 1 : -1, add: g > 0 }); } } x.restore();
    if (fin) { /* 分身圍成一圈，停格，同時衝進去 */ var fz = this.S(1500, 1780), ru = eIn(this.S(1950, 2100)), n = 8; if (fz > 0 && ru < 1) { this.flat('#02020a', .55 * fz); this.lines(fx, fy, m * .3, '#9fd8ff', .35 * fz); for (i = 0; i < n; i++) { var b = i / n * TAU + .3, d = m * (this.port ? .46 : .56) * (1 - ru), cx = clamp(fx + cos(b) * d * 1.25, s * .2, W - s * .2), cy = fy + sin(b) * d * .8; this.bolt(cx, cy, fx, fy, 2.5, '#7fc8ff', .5 * fz, i, 0); this.sp(this.o.caster, cx, cy + s * .35, s * .72 * eBack(this.S(1480 + i * 30, 1680 + i * 30)), { face: cos(b) > 0 ? -1 : 1, wash: '#9fd8ff', wa: .5 }); } } this.once('fz', 1480, function () { this.snd('charge'); }); }
    this.once('h', HIT, function () { this.flash('#eaf6ff', fin ? .95 : .55); this.boom(fin ? 46 : 18, fin ? 'bigzap' : 'zap'); this.burst(fx, fy, ['#ffffff', '#7fc8ff', '#ffe84a'], fin ? 150 : 50, fin ? 32 : 20, { type: 'streak', size: 13 }); });
    /* 完結：畫面被一個大 X 劃開 */
    var X1 = this.S(HIT, HIT + (fin ? 950 : 420)); if (X1 > 0 && X1 < 1) { [-.7, .7].forEach(function (rr, j) { if (!fin && j !== step % 2) return; x.save(); x.globalCompositeOperation = 'lighter'; x.translate(fx, fy); x.rotate(rr); var L = fin ? W + H : m * .6; [[34, '#2f6bff', .5], [16, '#8fd8ff', .8], [6, '#ffffff', 1]].forEach(function (q) { x.globalAlpha = q[2] * (1 - X1); x.fillStyle = q[1]; x.beginPath(); x.ellipse(0, 0, L * Math.min(1, X1 * 7), q[0] * me.k * (fin ? 1.5 : .7) * (1 - X1), 0, 0, TAU); x.fill(); }); x.restore(); }); }
    if (fin && done) { var e = this.S(HIT, HIT + 900); for (i = 0; i < 9; i++) { var c = i / 9 * TAU + 1; this.bolt(fx, fy, fx + cos(c) * m * .8, fy + sin(c) * m * .7, 4, i % 2 ? '#7fc8ff' : '#ffe84a', (1 - e), i); } var bk = eOut(this.S(HIT + 350, HIT + 700)); if (bk > 0) this.me({ dx: (1 - bk) * W * .3, wash: '#9fd8ff', wa: 1 - bk }); } else if (!fin && t > HIT + 120) { var b2 = eOut(this.S(HIT + 120, HIT + 420)); this.me({ dx: (1 - b2) * W * .25, a: b2, wash: '#9fd8ff', wa: 1 - b2 }); }
    this.shock(fx, fy, HIT, 600, m * (fin ? 1.1 : .5), '#7fc8ff', 1, 26); this.parts(); if (fin) this.zzz('斬！', W * (this.port ? .5 : .2), H * (this.port ? .2 : .34), HIT + 60, 760, m * .34, '#ffe84a', '#0a1040', -.12);
  } }; };

  /* 雷神之槍：槍尖朝下，(X,Y) 是槍尖 */
  E.spear = function (X, Y, L, rot, a) { if (a <= 0) return; var x = this.x, w = L * .075, i, t = this.t; x.save(); x.translate(X, Y); x.rotate(rot); x.globalAlpha = a; x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * .55; x.drawImage(glowS('#ffd84a'), -w * 3.4, -L * 1.05, w * 6.8, L * 1.1); x.globalAlpha = a; x.globalCompositeOperation = 'source-over'; var g = x.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#c98a1a'); g.addColorStop(.5, '#fffbe0'); g.addColorStop(1, '#e0a020'); x.fillStyle = g; x.fillRect(-w * .22, -L, w * .44, L * .78); x.beginPath(); x.moveTo(0, 0); x.lineTo(w * 1.1, -L * .2); x.lineTo(w * .4, -L * .27); x.lineTo(w * 1.7, -L * .34); x.lineTo(w * .3, -L * .32); x.lineTo(-w * .3, -L * .32); x.lineTo(-w * 1.7, -L * .34); x.lineTo(-w * .4, -L * .27); x.lineTo(-w * 1.1, -L * .2); x.closePath(); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, -L * .02); x.lineTo(w * .34, -L * .2); x.lineTo(0, -L * .26); x.lineTo(-w * .34, -L * .2); x.fill(); x.fillStyle = '#4ab8ff'; x.beginPath(); x.arc(0, -L * .32, w * .5, 0, TAU); x.fill(); x.restore(); for (i = 0; i < 5; i++) { var u = hash(i + Math.floor(t / 80) * 3), v = hash(i * 3 + Math.floor(t / 80)); this.bolt(X + sin(rot) * L * u, Y - cos(rot) * L * u, X + sin(rot) * L * v + R(-w, w) * 3, Y - cos(rot) * L * v, 2, '#9fd8ff', a, i, 0); } };
  /* 雷霆神獸：第一下萬雷圍成天牢，第二下落雷如雨，第三下召出雷神之槍貫穿天地 */
  SC.elec3 = function (step) { var fin = step >= 2, D = fin ? 4000 : step ? 1700 : 2100; return { dur: D, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, s = C.s, m = this.m, fx = this.fx, fy = this.fy, gy = this.gy, x = this.x, i, me = this, HIT = fin ? 2650 : step ? 450 : 1050;
    this.night('#05030f', '#1c1450', '#4a3aa0'); this.clouds(H * .05, '#120c30', 10, 1.4, 1, 1.8); this.clouds(H * .2, '#33267a', 8, 2, .8, 1.2); this.ground('#1e1656', '#05030f', 'rgba(255,220,90,.4)');
    var fl = hash(Math.floor(t / 210) + step); if (fl > .6) this.bolt(W * hash(Math.floor(t / 210) * 3), -10, W * hash(Math.floor(t / 210) * 5), this.hz, 3, '#8f7bff', .7, 9);
    this.circle(C.x, C.y, s * eBack(this.S(40, 380)), t / 500, '#ffe26a', 1, .28);
    if (fin) { /* 雲裡的雷神巨獸臉 */ var gd = this.S(350, 950) * (1 - this.S(2750, 3200)), gh = Math.min(H * .7, W * .9); this.glow(W * .5, H * .3, gh * .8, '#6a5aff', gd * .8); this.sp(this.o.caster, W * .5, H * (this.port ? .56 : .82), gh, { tint: '#8fa0ff', a: gd * .35, add: 1, sx: 1.04, sy: 1.03 }); this.sp(this.o.caster, W * .5, H * (this.port ? .56 : .82), gh, { a: gd * .62, wash: '#3a2aa0', wa: .6 }); if (gd > .6) { this.once('cry', 900, function () { this.snd('cry'); this.shake(16); }); } this.circle(fx, H * .12, m * .42 * eOut(this.S(900, 1400)), -t / 500, '#ffe26a', gd, .3); }
    this.zapped(HIT, fin ? 1200 : step ? 900 : 700); this.me({ dy: -s * .1 * hill(this.S(0, 500)), wash: '#ffe26a', wa: .25 + .25 * sin(t / 70) }); if (t < HIT) this.gather(['#ffe84a', '#9fd8ff', '#ffffff'], 60, HIT - 150);
    if (step === 0) { /* 天牢：一根根雷柱圍上來，收緊 */ var n = 9, cl = eIO(this.S(700, 1050)); for (i = 0; i < n; i++) { var a = i / n * TAU, on = this.S(200 + i * 50, 260 + i * 50), rr = this.fs * lerp(1.15, .5, cl), X = fx + cos(a) * rr, Y = gy + sin(a) * rr * .3; if (on > 0 && t < 1750) { this.bolt(X, -20, X, Y, 4.5, i % 2 ? '#ffe84a' : '#8fc8ff', 1 - this.S(1450, 1750), i); this.glow(X, Y, m * .06, '#ffffff', 1 - this.S(1450, 1750)); } this.once('p' + i, 200 + i * 50, function () { if (i % 3 === 0) me.snd('zap'); me.shake(8); }); } [.25, .55, .85].forEach(function (v, j) { me.ring(fx, gy - me.fs * v * 1.2, me.fs * lerp(1.15, .5, cl), 5 * me.k, j % 2 ? '#8fc8ff' : '#ffe84a', me.S(550, 750) * (1 - me.S(1450, 1750)), .3); }); }
    if (step === 1) { /* 落雷雨 */ for (i = 0; i < 11; i++) { var b0 = 250 + i * 85, q = this.S(b0, b0 + 330), XX = fx + (hash(i * 7) - .5) * W * .42, YY = gy + (hash(i * 3) - .4) * H * .12; if (q > 0 && q < 1) { this.bolt(XX + (hash(i) - .5) * W * .2, -20, XX, YY, 6 * (1 - q) + 1, i % 2 ? '#ffe84a' : '#a08fff', 1 - q, i); this.glow(XX, YY, m * .14, '#ffffff', 1 - q); } this.shock(XX, YY, b0, 380, m * .24, '#ffe84a', .3, 12); (function (XX, YY, j) { me.once('r' + j, b0, function () { if (j % 2 === 0) me.snd('zap'); me.shake(11); me.burst(XX, YY, ['#ffe84a', '#ffffff', '#a08fff'], 12, 14, { type: 'streak' }); }); })(XX, YY, i); } }
    if (fin) { var L = Math.min(H * .74, m * .95), ap = eBack(this.S(1150, 1600)), dr = eIn(this.S(2350, 2650)), sa = this.S(1150, 1300) * (1 - this.S(3300, 3700)); if (ap > 0) { var Y0 = lerp(H * .1 + L * .62 * ap, gy + H * .02, dr), sh = this.on(1600, 2350) ? R(-3, 3) * this.k : 0; if (dr > 0 && dr < 1) this.lines(fx, Y0, m * .12, '#fff6b0', .7); if (dr < 1) this.rate('sg', 90, function () { var c = R(0, TAU), d = m * .5; this.add(fx + cos(c) * d, Y0 - L * .5 + sin(c) * d, { vx: -cos(c) * d / 22 / this.k, vy: -sin(c) * d / 22 / this.k, c: pick(['#ffe84a', '#9fd8ff']), type: 'streak', size: 8, life: 380, drag: 1 }); }); this.spear(fx + sh, Y0, L, 0, sa); }
      this.once('sp', 1150, function () { this.snd('charge'); }); this.once('dr', 2350, function () { this.snd('whoosh'); });
      var bm = this.S(2650, 2760) * (1 - this.S(3350, 3750)); if (bm > 0) { x.save(); x.globalCompositeOperation = 'lighter'; [[.24, '#5a4aff', .5], [.15, '#8fc8ff', .7], [.075, '#ffffff', 1]].forEach(function (q) { var w = m * q[0] * bm * (1 + .12 * sin(t / 28)), g = x.createLinearGradient(fx - w, 0, fx + w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.3, q[1]); g.addColorStop(.7, q[1]); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = q[2] * bm; x.fillStyle = g; x.fillRect(fx - w, -H * .2, w * 2, gy + H * .2); }); x.restore(); for (i = 0; i < 6; i++) this.bolt(fx + sin(i * 3 + t / 60) * m * .16, -10, fx + sin(i * 5 - t / 70) * m * .2, gy, 4, i % 2 ? '#ffe84a' : '#a08fff', bm, i); for (i = 0; i < 10; i++) { var g2 = i / 10 * TAU; this.bolt(fx, gy, fx + cos(g2) * W * .55, gy + sin(g2) * H * .22, 3.5, '#ffe84a', bm, i + 20); } this.shake(12); } }
    this.once('h', HIT, function () { this.flash(fin ? '#ffffff' : '#fff8d0', fin ? 1 : .55); this.boom(fin ? 56 : 22, fin ? 'bigzap' : 'zap'); if (fin) this.snd('thunder'); this.burst(fx, fy, ['#ffffff', '#ffe84a', '#8fc8ff', '#a08fff'], fin ? 170 : 60, fin ? 36 : 20, { type: 'streak', size: 14 }); });
    for (i = 0; i < (fin ? 4 : 1); i++) this.shock(fx, gy, HIT + i * 140, 850, W * (fin ? 1.1 - i * .15 : .5), i % 2 ? '#a08fff' : '#ffe84a', .3, 40); this.parts(); if (fin) this.kanji('雷', 1500, 850, W * (this.port ? .3 : .22), H * (this.port ? .3 : .36), m * .42, '#ffe84a', 'rgba(50,20,140,.95)');
  } }; };

  /* ===================== 風（旋風打一隻＋全隊加速） ===================== */
  E.gust = function (n, c, a, y0, y1) { if (a <= 0) return; var x = this.x, W = this.W, i; x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (i = 0; i < n; i++) { var u = (hash(i * 3) + this.t / (900 + hash(i) * 700)) % 1, X = lerp(-W * .4, W * 1.2, u), Y = lerp(y0, y1, hash(i * 7)), l = W * (.16 + hash(i * 5) * .2); x.globalAlpha = a * hill(u) * (.4 + hash(i * 11) * .6); x.strokeStyle = c; x.lineWidth = (1.5 + hash(i) * 4) * this.k; x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X + l * .4, Y - l * .14, X + l * .7, Y + l * .12, X + l, Y); if (i % 3 === 0) x.bezierCurveTo(X + l * 1.2, Y - l * .1, X + l * 1.16, Y - l * .26, X + l * 1.04, Y - l * .17); x.stroke(); } x.restore(); };
  E.twister = function (X, Y, h, w, a, sd) { if (a <= 0) return; var x = this.x, t = this.t, i; x.save(); x.lineCap = 'round'; for (i = 0; i < 26; i++) { var f = i / 25, r = w * (.12 + f * f * .9), sx = sin(t / 190 + f * 4.5 + sd) * w * .24 * f, b = t / 60 + i * .8; x.globalCompositeOperation = 'source-over'; x.globalAlpha = a * .16; x.fillStyle = '#d8fff4'; x.beginPath(); x.ellipse(X + sx, Y - f * h, r, r * .24, 0, 0, TAU); x.fill(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * .8; x.strokeStyle = ['#8ff5dc', '#e8fff8', '#ffe9a8'][i % 3]; x.lineWidth = (2 + f * 5) * this.k; x.beginPath(); x.ellipse(X + sx, Y - f * h, r, r * .24, 0, b, b + 2.7); x.stroke(); } x.restore(); this.rate('tw' + sd, 34 * a, function () { var f = R(0, 1), c = R(0, TAU); this.add(X + cos(c) * w * f, Y - f * h, { vx: -sin(c) * 9, vy: R(-7, -1), c: pick(['#ffffff', '#bff5e6', '#ffe9a8']), type: 'feather', size: R(7, 14), life: 800 }); }); };
  /* 全隊加速：腳下風環、背後冒出一對光翼 */
  E.winged = function (t0) { this.pals(function (a, i) { var p = eBack(this.S(t0 + i * 90, t0 + 360 + i * 90)), x = this.x, j, L; if (p <= 0) return; this.once('wg' + i, t0 + i * 90, function () { if (!i) this.snd('chime'); this.burst(a.x, a.y - a.s * .5, ['#ffffff', '#bff5e6', '#ffe9a8'], 16, 9, { type: 'feather', size: 9 }); }); for (j = 0; j < 3; j++) { var q = (this.t / 600 + j / 3) % 1; this.ring(a.x, a.y - q * a.s, a.s * (.55 - q * .15), 3.5 * this.k, j % 2 ? '#ffe9a8' : '#8ff5dc', hill(q) * Math.min(1, p), .28); } x.save(); x.globalCompositeOperation = 'lighter'; x.translate(a.x - a.s * .1, a.y - a.s * .55); var fl = sin(this.t / 110) * .2; for (L = -1; L <= 1; L += 2) for (j = 0; j < 4; j++) { x.save(); x.scale(L, 1); x.rotate(-1.0 + j * .36 + fl); x.globalAlpha = .34; x.drawImage(shapeS('feather', '#7fe8d0'), a.s * .14, -a.s * .13, a.s * (.62 - j * .07) * p, a.s * .26); x.restore(); } x.restore(); }); };
  E.chute = function (z) { var x = this.x, i; x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = z * .016; x.lineCap = 'round'; for (i = -8; i <= 8; i++) { var a = i / 8 * 1.25, X = sin(a) * z * .62, Y = -cos(a) * z * .5; x.beginPath(); x.moveTo(0, z * .34); x.quadraticCurveTo(X * .3, 0, X, Y); x.stroke(); x.drawImage(softS('#ffffff'), X - z * .1, Y - z * .09, z * .2, z * .18); } };
  /* 蒲公英：莖底在 (X,Y)，球心在上方 h；left 是還剩多少絨毛 */
  E.puffball = function (X, Y, h, r, left, sway) { var x = this.x, cx = X + sway * h * .3, cy = Y - h, i; x.save(); x.strokeStyle = '#6fae4a'; x.lineWidth = r * .07; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X, Y - h * .5, cx, cy); x.stroke(); x.fillStyle = '#a9824a'; x.beginPath(); x.arc(cx, cy, r * .12, 0, TAU); x.fill(); for (i = 0; i < 90; i++) { if (hash(i * 3) > left) continue; var a = i * 2.39996, d = r * Math.sqrt((i + .5) / 90), z = r * .3; x.save(); x.translate(cx + cos(a) * d, cy + sin(a) * d); x.rotate(a + PI / 2); x.drawImage(shapeS('seed', '#ffffff'), -z / 2, -z / 2, z, z); x.restore(); } x.restore(); };
  /* 風羽芽：對著一朵比自己大好幾倍的蒲公英，用力一吹 */
  SC.wind1 = { dur: 3300, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, me = this, i, fx = this.fx, gy = this.gy, bl = this.S(1050, 2000), dx = C.x + s * .85, r = m * .23 * eEl(this.S(250, 900));
    this.fill([[0, '#5fc8e8'], [.55, '#c8f5ea'], [1, '#f2ffe0']]); this.clouds(H * .18, '#ffffff', 7, t > 1050 ? 2.5 : .5, .95); this.rays(W * .85, H * .08, 14, W + H, t / 5000, '#ffffff', .3); this.ground('#a8e08a', '#4fb07a'); var x = this.x; for (i = 0; i < 60; i++) { var gx = hash(i) * W, y = lerp(this.hz + 6, H, hash(i * 3)), z = H * .035 * (.5 + hash(i * 3)), bend = z * (.4 + bl * 1.4) * (.7 + .3 * sin(t / 90 + i)); x.strokeStyle = i % 2 ? '#6fc06a' : '#3f9a5a'; x.lineWidth = 2.5 * this.k; x.beginPath(); x.moveTo(gx, y); x.quadraticCurveTo(gx, y - z * .7, gx + bend, y - z); x.stroke(); }
    this.once('a', 240, function () { this.snd('pop'); }); this.once('b', 1050, function () { this.snd('wind'); });
    var lift = this.S(1450, 2150), dn = this.S(2550, 2950); this.foes(function (f, i) { var u = eIO(lift) * (1 - eIn(dn)); return { dy: -u * H * (me.port ? .26 : .46), dx: sin(t / 260 + i) * f.s * .25 * u, rot: sin(t / 200) * .35 * u, sy: dn >= 1 ? 1 - hill(me.S(2950, 3200)) * .4 : 1 }; });
    /* 被當成種子帶上天：頭上長出一朵大降落傘 */ if (lift > 0 && dn < 1) this.each(function (f, i) { var u = eIO(lift) * (1 - eIn(dn)), z = f.s * 1.5 * eBack(this.S(1400, 1650)); x.save(); x.translate(f.x + sin(t / 260 + i) * f.s * .25 * u, f.y - u * H * (this.port ? .26 : .46) - f.s * 1.25); x.rotate(sin(t / 200) * .2); x.globalAlpha = 1 - this.S(2500, 2600); this.chute(z); x.restore(); });
    this.puffball(dx, C.y - s * .02, m * .42 * Math.min(1, eOut(this.S(200, 700))), r, 1 - this.S(1080, 1700), bl * (1 - this.S(2000, 2400)));
    var suck = this.S(700, 1050); this.mates(); this.me({ sx: 1 + (bl > 0 ? -hill(bl) * .1 : suck * .28), sy: 1 + (bl > 0 ? 0 : -suck * .04), dx: bl > 0 ? -hill(bl) * s * .12 : -suck * s * .06 }); this.winged(2150);
    if (this.on(1050, 2300)) { this.rate('sd', 85, function () { this.add(dx + R(-r, r), C.y - m * .42 + R(-r, r), { vx: R(9, 24), vy: R(-6, 3), c: '#ffffff', type: 'seed', size: R(10, 24), life: 1500, drag: .995, rot: R(.6, 1.8), spin: R(-.04, .04) }); }); this.gust(26, '#ffffff', .8, H * .3, H * .9); }
    if (t > 1800) this.rate('s2', 26, function () { this.add(R(0, W), R(0, .5) * H, { vx: R(2, 6), vy: R(-1, 2), c: '#ffffff', type: 'seed', size: R(8, 18), life: 1500, drag: 1, rot: R(-.4, .4), spin: 0 }); });
    this.once('h', 2950, function () { this.boom(22, 'boom'); this.each(function (f) { this.burst(f.x, f.y, ['#ffffff', '#c8f5ea', '#ffe9a8'], 30, 14, { type: 'seed', size: 13 }); this.dust(f.x, f.y, 6, f.s * .3); }); }); this.each(function (f) { this.shock(f.x, f.y, 2950, 420, m * .4, '#ffffff', .28, 16); });
    this.parts(); this.zzz('呼～～～～!!', W * .46, H * .22, 1060, 900, m * .16, '#ffffff', '#2f9a8a', -.06); this.zzz('咚!', fx, gy - this.fs * 1.2, 2950, 420, m * .18, '#fff6c0', '#2f7a6a', .1);
  } };

  /* 嵐翼精靈：月光舞池，五線譜繞場，兩道龍捲風伴舞，最後一個轉身畫出十字風刃 */
  SC.wind2 = { dur: 3800, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, i, L, me = this, fx = this.fx, fy = this.fy, gy = this.gy, sp = this.S(400, 2100), tw = this.S(900, 1300) * (1 - this.S(2350, 2700)), bx = lerp(C.x + s * .6, fx, eIO(this.S(1100, 1900)));
    this.fill([[0, '#04202c'], [.5, '#0f5a62'], [1, '#5fd0b8']]); this.stars(.9, 80); this.glow(W * .5, H * .2, m * .55, '#d8fff4', .6); x.fillStyle = '#f4fffb'; x.beginPath(); x.arc(W * .5, H * .2, m * .13, 0, TAU); x.fill(); this.clouds(H * .3, '#0c4450', 6, .8, .6); this.ground('#1f7a78', '#06282e');
    /* 舞池光圈 */ this.circle(W * .5, lerp(this.hz, H, .6), W * .44 * eOut(this.S(100, 700)), t / 1200, '#8ff5dc', .8, .3); x.save(); x.globalCompositeOperation = 'lighter'; [[C.x, '#bff5e6'], [fx, '#ffe9a8']].forEach(function (q, j) { x.globalAlpha = .22; x.fillStyle = q[1]; x.beginPath(); x.moveTo(W * (.35 + j * .3) - 6, -10); x.lineTo(W * (.35 + j * .3) + 6, -10); x.lineTo(q[0] + m * .22, j ? gy + 8 : C.y + 8); x.lineTo(q[0] - m * .22, j ? gy + 8 : C.y + 8); x.fill(); }); x.restore();
    this.once('a', 100, function () { this.snd('bigchime'); }); this.once('b', 900, function () { this.snd('wind'); });
    /* 五線譜緞帶 */
    var rb = this.S(300, 1100) * (1 - this.S(2900, 3400)); if (rb > 0) { x.save(); x.globalCompositeOperation = 'lighter'; for (L = 0; L < 5; L++) { x.globalAlpha = .7 * rb; x.strokeStyle = L % 2 ? '#ffe9a8' : '#bffff0'; x.lineWidth = 2.4 * this.k; x.beginPath(); for (i = 0; i <= 50 * rb; i++) { var u = i / 50; x.lineTo(u * W * 1.1 - W * .05, H * (.42 + .16 * sin(u * 7 - t / 420)) + (L - 2) * H * .022 * (1 + .5 * sin(u * 4 + t / 300))); } x.stroke(); } x.restore(); for (i = 0; i < 9; i++) { var v = (i / 9 + t / 3400) % 1; if (v > rb) continue; var z = m * .075, ny = H * (.42 + .16 * sin(v * 7 - t / 420)); x.save(); x.translate(v * W * 1.1 - W * .05, ny - H * .01); if (this.mir) x.scale(-1, 1); x.rotate(sin(t / 200 + i) * .2); x.drawImage(shapeS('note', i % 2 ? '#ffffff' : '#ffe08a'), -z / 2, -z, z, z); x.restore(); } }
    this.foes(function (f, i) { var u = me.S(1700, 2000) * (1 - me.S(2700, 3000)); return { dy: -u * f.s * .75, dx: cos(t / 110) * f.s * .3 * u, sx: 1 - u * (1 - abs(cos(t / 90))) * .8, wash: '#8ff5dc', wa: u * .4 }; });
    var th = H * (this.port ? .42 : .7); this.twister(lerp(bx - m * .16, fx, this.S(1700, 2000)), gy, th, m * .19, tw, 1); this.twister(lerp(bx + m * .2, fx, this.S(1700, 2000)), gy + H * .03, th * .85, m * .16, tw, 3);
    /* 轉圈跳舞 */ var tn = sp > 0 && sp < 1, dd = tn ? cos(t / 75) : 1; this.mates(function (a, i) { return { dy: -abs(sin(t / 210 + i)) * a.s * .1 }; }); this.me({ sx: Math.max(.16, abs(dd)), face: dd < 0 ? -1 : 1, dy: -s * .24 * hill(sp) - abs(sin(t / 210)) * s * .04, wash: '#d8fff4', wa: .2 }); if (tn) { this.ring(C.x, C.y - s * .3, s * .6, 5 * this.k, '#8ff5dc', .8, .3); this.ring(C.x, C.y - s * .7, s * .45, 4 * this.k, '#ffe9a8', .8, .3); this.rate('dn', 40, function () { var a = R(0, TAU); this.add(C.x + cos(a) * s * .5, C.y - R(.2, .9) * s, { vx: -sin(a) * 8, vy: R(-3, 2), c: pick(['#ffffff', '#bff5e6']), type: 'feather', size: R(7, 13), life: 900 }); }); }
    /* 十字風刃 */ [0, 1].forEach(function (j) { var p = me.S(2250 + j * 170, 2560 + j * 170); if (p > 0 && p < 1) { var X = lerp(C.x + s * .4, fx + m * .1, eIn(p)); me.moon(X, lerp(C.y - s * .5, fy, p), m * .34, j ? .7 : -.7, '#5ff0d0', 1, .5); me.streaks('#bffff0', .4, 12, j ? .12 : -.12); } me.once('mb' + j, 2250 + j * 170, function () { me.snd('slash'); }); });
    this.once('h1', 2560, function () { this.shake(18); this.snd('boom'); this.burst(fx, fy, ['#ffffff', '#8ff5dc'], 50, 20, { type: 'streak' }); }); this.once('h', 2730, function () { this.flash('#e8fff8', .75); this.boom(32, 'bigboom'); this.burst(fx, fy, ['#ffffff', '#8ff5dc', '#ffe9a8'], 100, 26, { type: 'streak', size: 12 }); this.burst(fx, fy, ['#ffffff', '#bff5e6', '#ffe9a8'], 50, 18, { type: 'feather', size: 14, life: 1400 }); });
    var cu = this.S(2560, 3350); if (cu > 0 && cu < 1) [-.7, .7].forEach(function (rr, j) { if (j && t < 2730) return; x.save(); x.globalCompositeOperation = 'lighter'; x.translate(fx, fy); x.rotate(rr + PI / 2); x.globalAlpha = 1 - cu; x.fillStyle = '#d8fff4'; x.beginPath(); x.ellipse(0, 0, m * .75, 12 * me.k * (1 - cu), 0, 0, TAU); x.fill(); x.restore(); }); this.shock(fx, fy, 2730, 700, m * .9, '#8ff5dc', 1, 24); this.winged(2850); this.parts();
  } };

  /* 颱風衛星雲圖：先畫好整張螺旋雲（北半球颱風，逆時針往內捲） */
  function stormImg() { return memo('storm', function () { var v = mk(900, 900), g = v.getContext('2d'), i, a, L; g.translate(450, 450); for (L = 0; L < 3; L++) for (i = 0; i < 520; i++) { var u = hash(i * 3 + L * 77), arm = (i % 5) / 5 * TAU, r = 58 + u * 370; a = arm + Math.log(r / 40) * 1.75 + (hash(i * 7 + L) - .5) * (1.05 - u * .3); var z = (22 + hash(i * 5) * 34) * (.7 + u * .7) * (1 - L * .18), c = ['#7fb8c8', '#cfeef2', '#ffffff'][L]; g.globalAlpha = (L === 2 ? .5 : .42) * (1 - Math.max(0, u - .75) * 3); g.drawImage(puffS(c, i % 4), cos(a) * r - z + (L * -3), sin(a) * r - z + (L * -4), z * 2, z * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; var gr = g.createRadialGradient(0, 0, 18, 0, 0, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.6, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill(); return v; }); }
  E.storm = function (X, Y, r, a, sq) { if (a <= 0) return; var x = this.x; x.save(); x.translate(X, Y); if (this.mir) x.scale(-1, 1); x.scale(1, sq || 1); x.rotate(-this.t / 620); x.globalAlpha = Math.min(1, a); x.drawImage(stormImg(), -r, -r, r * 2, r * 2); x.restore(); };
  /* 暴風女王：從太空看颱風成形，鏡頭衝進颱風眼，對手在暴風圈裡打轉，三道巨刃落下，然後風眼裡一片寧靜 */
  SC.wind3 = { dur: 5200, draw: function () {
    var t = this.t, C = this.C, W = this.W, H = this.H, m = this.m, s = C.s, x = this.x, i, me = this, fx = this.fx, fy = this.fy, gy = this.gy, hz = this.hz;
    if (t < 1500) { /* 太空視角 */ var z = eIn(this.S(700, 1500)), R0 = Math.max(W, H) * lerp(.36, 2.6, z), g = this.S(150, 900); this.fill([[0, '#01030a'], [1, '#04101c']]); this.stars(1 - z, 130); var er = Math.max(W, H) * lerp(.82, 4, z), ey = H * .5 + er * .42 * (1 - z), gr = x.createRadialGradient(W / 2 - er * .2, ey - er * .4, er * .1, W / 2, ey, er); gr.addColorStop(0, '#3fa8d8'); gr.addColorStop(.7, '#12507c'); gr.addColorStop(.97, '#0a2a4a'); gr.addColorStop(1, '#8fe0ff'); this.glow(W / 2, ey, er * 1.25, '#3fa8ff', .5); x.fillStyle = gr; x.beginPath(); x.arc(W / 2, ey, er, 0, TAU); x.fill(); this.storm(W / 2, H * .47, R0 * lerp(.4, 1, eOut(g)), g, lerp(.72, 1, z)); if (z > 0) this.lines(W / 2, H * .47, m * .3, '#ffffff', z * .7); this.sp(this.o.caster, W * .5, H * .47 + s * .5 * (1 - z), s * lerp(.9, .3, z), { a: 1 - z, wash: '#d8fff4', wa: .3 }); this.circle(W * .5, H * .47, m * .34 * eOut(g), t / 700, '#8ff5dc', (1 - z), .9); this.once('a', 60, function () { this.snd('wind'); }); this.once('z', 700, function () { this.snd('whoosh'); }); this.text('颱風形成中', W * .5, H * .16, m * .055, '#d8fff4', { a: this.S(250, 400) * (1 - this.S(900, 1100)) }); this.parts(); this.flat('#e8fff8', this.S(1380, 1500)); return; }
    this.once('in', 1500, function () { this.ps.length = 0; this.flash('#e8fff8', .9); this.shake(24); this.snd('wind'); });
    var calm = eIO(this.S(3750, 4350)), ex = W * .5, ey2 = H * (this.port ? .2 : .2), spin = this.S(1550, 2600) * (1 - this.S(3500, 3700));
    this.fill([[0, '#0a2430'], [.5, '#1f5a62'], [1, '#4a9a94']]); this.fill([[0, '#3fb0e8'], [.5, '#b8f0e8'], [1, '#f4ffe8']], calm); this.storm(ex, ey2, Math.max(W, H) * (.95 + calm * .7), 1 - calm * .55, .5); this.glow(ex, ey2, m * .3 * (1 + calm * 1.6), '#fffbe0', .55 + calm * .4);
    /* 風眼的光柱 */ x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .18 + calm * .4; var lg = x.createLinearGradient(0, ey2, 0, H); lg.addColorStop(0, 'rgba(255,252,220,.95)'); lg.addColorStop(1, 'rgba(255,252,220,0)'); x.fillStyle = lg; x.beginPath(); x.moveTo(ex - m * .1, ey2); x.lineTo(ex + m * .1, ey2); x.lineTo(ex + m * (.4 + calm * .5), H); x.lineTo(ex - m * (.4 + calm * .5), H); x.fill(); x.restore();
    this.ground(calm > .5 ? '#7fd0a8' : '#2a6a60', '#0a2a2c'); this.gust(Math.round(34 * (1 - calm)), '#d8fff4', .8 * (1 - calm), H * .1, H); if (calm < .3 && hash(Math.floor(t / 240)) > .72) this.bolt(W * hash(Math.floor(t / 240) + 1), H * .1, W * hash(Math.floor(t / 240) + 4), hz, 3, '#bfe8ff', .8, 5);
    /* 女王巨大化身 */ var gd = this.S(1650, 2150) * (1 - this.S(3450, 3800)), gh = Math.min(H * .78, W * 1.0); this.glow(ex, H * .45, gh * .6, '#5ff0d0', gd * .55); this.sp(this.o.caster, ex, H * (this.port ? .6 : .9), gh, { tint: '#8ff5dc', a: gd * .3, add: 1, sx: 1.05, sy: 1.03 }); this.sp(this.o.caster, ex, H * (this.port ? .6 : .9), gh, { a: gd * .72, wash: '#c8fff0', wa: .3 });
    this.foes(function (f, i) { var a = t / 130 + i * 2, rr = Math.min(W * .22, m * .3) * spin; return { dx: cos(a) * rr, dy: -H * .22 * spin + sin(a) * rr * .3, rot: t / 160 * (spin > .02 ? 1 : 0) * (1 - me.S(3600, 3700)), z: 1 + sin(a) * .15 * spin, wash: '#8ff5dc', wa: spin * .35, ns: spin > .2 }; }); this.twister(fx, gy + H * .02, H * (this.port ? .5 : .85), m * .3, spin, 7);
    if (spin > .1) this.rate('db', 50, function () { var a = R(0, TAU), d = W * R(.2, .6); this.add(ex + cos(a) * d, H * R(.2, .9), { vx: -sin(a) * 18, vy: cos(a) * 7, c: pick(['#6a8a7a', '#ffffff', '#bff5e6', '#8fb060']), type: pick(['leaf', 'feather', 'rock']), size: R(6, 14), life: 900, tx: ex, ty: H * .5 }); });
    /* 三道巨大風刃 */ [0, 1, 2].forEach(function (j) { var b0 = 2750 + j * 230, p = me.S(b0, b0 + 300), rt = [-.6, .6, 0][j]; if (p > 0 && p < 1) { me.moon(lerp(-W * .1, W * 1.15, eIn(p)), lerp(H * (.2 + j * .2), fy, p), m * (.5 + j * .14), rt, '#5ff0d0', 1, .5); me.streaks('#d8fff4', .5, 16, rt * .3); } me.once('bl' + j, b0, function () { me.snd('slash'); }); me.once('bh' + j, b0 + 220, function () { me.shake(22 + j * 8); me.burst(fx, fy, ['#ffffff', '#8ff5dc', '#ffe9a8'], 50, 26, { type: 'streak', size: 12 }); if (j < 2) me.snd('boom'); }); me.shock(fx, fy, b0 + 220, 520, m * (.6 + j * .2), j % 2 ? '#ffe9a8' : '#8ff5dc', 1, 22); });
    this.once('h', 3430, function () { this.flash('#ffffff', .95); this.boom(50, 'bigboom'); this.burst(fx, fy, ['#ffffff', '#8ff5dc', '#5ff0d0', '#ffe9a8'], 130, 34, { type: 'streak', size: 14 }); }); this.once('cm', 3850, function () { this.snd('bigchime'); });
    this.circle(C.x, C.y, s * eBack(this.S(1550, 1950)), -t / 600, '#8ff5dc', 1, .28); this.mates(); this.me({ dy: -s * .12 - sin(t / 240) * s * .04, wash: '#e8fff8', wa: .25 }); this.winged(3850);
    if (calm > .2) this.rate('ft', 36, function () { this.add(R(0, W), R(-.1, .4) * H, { vx: R(-2, 2), vy: R(1, 4), c: pick(['#ffffff', '#bff5e6', '#ffe9a8']), type: 'feather', size: R(8, 18), life: 1900, drag: 1, spin: R(-.04, .04) }); }); this.parts(); this.kanji('嵐', 1850, 900, W * (this.port ? .5 : .86), H * (this.port ? .72 : .34), m * .4, '#d8fff4', 'rgba(0,80,80,.95)');
  } };

  /* ===== 普攻：18 招，直接演在戰場上（不暗場、不蓋畫面）。a 起點、b 目標、u 一隻理化獸的寬度 ===== */
  var norm = new WeakMap();
  function mid(a, b, p, up) { return [lerp(a.x, b.x, p), lerp(a.y, b.y, p) - hill(p) * (up || 0)]; }
  function hitFx(e, b, cs, n, o) { e.burst(b.x, b.y, cs, n || 22, 9, o); }
  var NM = {
    fire1: { hit: 400, dur: 750, draw: function (a, b, u) { var t = this.t, j; for (j = 0; j < 3; j++) { var p = this.S(j * 70, 260 + j * 70); if (p > 0 && p < 1) { var q = mid(a, b, p, u * (.7 - j * .25)), z = u * (.17 + .02 * j); this.glow(q[0], q[1], z * 2.4, '#ff7a1f', 1); this.rays(q[0], q[1], 9, z * 1.3, t / 70 + j, '#ffe14a', 1); this.soft(q[0], q[1], z, '#ffffff', 1); this.rate('t' + j, 60, function () { this.add(q[0], q[1], { vx: R(-1, 1), vy: R(-1, 1), c: pick(['#ffe14a', '#ff7a1f']), type: 'star', add: 1, size: 6, life: 320 }); }); } this.once('h' + j, 260 + j * 70, function () { hitFx(this, b, ['#ffe14a', '#ff7a1f', '#ffffff'], 14, { type: 'star', add: 1, size: 9 }); }); } this.shock(b.x, b.y, 400, 320, u * .7, '#ffb03a', 1, 10); } },
    fire2: { hit: 430, dur: 900, draw: function (a, b, u) { var j; for (j = 0; j < 7; j++) { var p = this.S(j * 32, 230 + j * 32), f = j - 3; if (p > 0 && p < 1) { var X = lerp(a.x, b.x, p), Y = lerp(a.y, b.y, p) + f * u * .2 * hill(p), an = Math.atan2(b.y - a.y, b.x - a.x), x = this.x, z = u * .42; this.glow(X, Y, u * .22, '#ff6a1f', .8); x.save(); x.translate(X, Y); x.rotate(an); x.globalCompositeOperation = 'lighter'; x.drawImage(shapeS('feather', '#ffb03a'), -z / 2, -z / 2, z, z); x.restore(); this.rate('t' + j, 45, function () { this.add(X, Y, { c: '#ff7a1f', size: 6, life: 280 }); }); } } this.once('h', 330, function () { hitFx(this, b, ['#ffe27a', '#ff7a1f', '#ff3a10'], 30, { type: 'streak' }); }); this.fireball(b.x, b.y, 340, 480, u * .55, ['#fff3b0', '#ffb12e', '#ff5a1f']); } },
    fire3: { hit: 330, dur: 950, draw: function (a, b, u) { var d = b.x > a.x ? 1 : -1, x = this.x, j, p = this.S(0, 220); if (p < 1) { this.glow(lerp(a.x, b.x, eIn(p)), lerp(a.y, b.y, eIn(p)), u * .5, '#ff7a1f', 1); this.rate('t', 160, function () { this.add(lerp(a.x, b.x, eIn(p)), lerp(a.y, b.y, eIn(p)) + R(-.2, .2) * u, { vx: -d * R(0, 4), c: pick(['#fff3b0', '#ff8a2a', '#ff4a10']), type: 'puff', add: 1, size: R(12, 24), life: 380 }); }); } for (j = 0; j < 3; j++) { var q = this.S(200 + j * 45, 330 + j * 45), f = 1 - this.S(480, 800); if (q > 0 && f > 0) { x.save(); x.translate(b.x + (j - 1) * u * .3 * d, b.y); x.rotate(.5 * d); x.globalCompositeOperation = 'lighter'; [[.13, '#ff3a10', .7], [.075, '#ffb12e', .9], [.03, '#ffffff', 1]].forEach(function (k) { x.globalAlpha = k[2] * f; x.fillStyle = k[1]; x.beginPath(); x.ellipse(0, lerp(-u * .75, 0, q), u * k[0], u * .8 * q, 0, 0, TAU); x.fill(); }); x.restore(); } } this.once('h', 330, function () { hitFx(this, b, ['#fff3b0', '#ff8a2a', '#ff4a10'], 40, { type: 'streak', size: 10 }); }); var g = this.S(330, 900); if (g > 0 && g < 1) for (j = 0; j < 7; j++) this.puff(b.x + sin(j * 2 + this.t / 60) * u * .12, b.y + u * .4 - g * u * 1.5 * j / 6, u * .34, j < 3 ? '#ffd24a' : '#ff5a14', j, this.t / 90 + j, 1 - g, 1); } },
    water1: { hit: 420, dur: 850, draw: function (a, b, u) { this.rate('b', this.t < 380 ? 90 : 0, function () { this.add(a.x, a.y, { vx: (b.x - a.x) / 22 / this.k + R(-1, 1), vy: (b.y - a.y) / 22 / this.k + R(-1.6, 1.6), c: pick(['#bff0ff', '#ffffff', '#7fd0ff']), type: 'bubble', size: R(6, 15), life: 380, drag: 1 }); }); var p = this.S(80, 400); if (p > 0 && p < 1) { var q = mid(a, b, p, u * .15); this.glow(q[0], q[1], u * .3, '#4fb8ff', .8); this.x.save(); this.x.globalAlpha = .95; this.x.drawImage(shapeS('bubble', '#9fe0ff'), q[0] - u * .26, q[1] - u * .26, u * .52, u * .52); this.x.restore(); } this.once('h', 410, function () { hitFx(this, b, ['#ffffff', '#9fe0ff'], 26, { type: 'bubble', size: 9, g: .2 }); hitFx(this, b, ['#ffffff', '#4fb8ff'], 22, { type: 'streak', g: .4 }); }); this.shock(b.x, b.y, 410, 340, u * .8, '#bff0ff', 1, 10); } },
    water2: { hit: 420, dur: 950, draw: function (a, b, u) { var me = this, t = this.t, an = Math.atan2(b.y - a.y, b.x - a.x), nx = -sin(an), ny = cos(an), P = function (lag) { var p = clamp((t - lag * .55) / 400, 0, 1.25); if (t < lag * .55) return [0, 0, 0]; var w = sin(p * 11) * u * .28 * hill(Math.min(1, p)); return [lerp(a.x, b.x, p) + nx * w, lerp(a.y, b.y, p) + ny * w, 1]; }; var f = 1 - this.S(560, 760); if (f > 0) { this.dragon(P, 13, u * .19, f, '#2f8fe0', '#8fdcff'); var h = P(0); this.glow(h[0], h[1], u * .36, '#dffaff', f); } this.once('h', 400, function () { hitFx(this, b, ['#ffffff', '#7fd0ff', '#2f8fe0'], 40, { type: 'streak', g: .5, size: 10 }); hitFx(this, b, ['#dffaff'], 14, { type: 'puff', size: 16 }); }); this.shock(b.x, b.y + u * .4, 400, 460, u * 1.1, '#9fe6ff', .3, 14); } },
    water3: { hit: 340, dur: 850, draw: function (a, b, u) { var p = this.S(40, 340), d = b.x > a.x ? 0 : PI, j; if (p > 0 && p < 1) for (j = 0; j < 3; j++) { var q = clamp(p - j * .07, 0, 1); this.moon(lerp(a.x, b.x, eIn(q)), lerp(a.y, b.y, q), u * (.7 - j * .1), d, j ? '#2f8fe0' : '#5fd0ff', j ? .4 : 1, .5); } if (p < 1) this.rate('t', 120, function () { this.add(lerp(a.x, b.x, eIn(p)), lerp(a.y, b.y, p) + R(-.6, .6) * u, { vx: R(-2, 2), vy: R(-4, 1), g: .25, c: pick(['#ffffff', '#9fe6ff']), type: pick(['dot', 'bubble']), size: R(4, 9), life: 520 }); }); this.once('h', 330, function () { hitFx(this, b, ['#ffffff', '#5fd0ff', '#2f8fe0'], 46, { type: 'streak', g: .4, size: 11 }); }); var e = this.S(330, 780); if (e > 0 && e < 1) for (j = 0; j < 9; j++) this.puff(b.x + (j - 4) * u * .16, b.y + u * .4 - hill(e) * u * (1 - Math.abs(j - 4) * .16), u * .24, j % 2 ? '#ffffff' : '#5fc0f0', j, j, 1 - e); } },
    wood1: { hit: 420, dur: 1000, draw: function (a, b, u) { var j, me = this; for (j = 0; j < 5; j++) { var p = this.S(j * 36, 270 + j * 36); if (p > 0 && p < 1) { var q = mid(a, b, p, u * (.3 + j * .16)), x = this.x; x.save(); x.translate(q[0], q[1]); x.rotate(this.t / 40 + j); x.drawImage(shapeS('leaf', j % 2 ? '#c98a3a' : '#8fe05a'), -u * .14, -u * .14, u * .28, u * .28); x.restore(); } } this.once('h', 400, function () { hitFx(this, b, ['#8fe05a', '#ffe14a', '#c98a3a'], 22, { type: 'leaf', size: 9, g: .2 }); }); [[-.3, .34, 0], [.28, .42, 60], [0, .55, 120]].forEach(function (k, j) { var g = eEl(me.S(400 + k[2], 760 + k[2])) * (1 - me.S(880, 1000)); if (g > 0) { var X = b.x + k[0] * u, Y = b.y + u * .42; me.x.strokeStyle = '#3f9a3a'; me.x.lineWidth = u * .035; me.x.beginPath(); me.x.moveTo(X, Y); me.x.lineTo(X, Y - k[1] * u * g); me.x.stroke(); me.bloom(X, Y - k[1] * u * g, u * .17 * g, me.t / 300, ['#ff7ab0', '#ffffff', '#ffb04a'][j], ['#ffc0dc', '#ffe6f0', '#ffe08a'][j], 6); } }); } },
    wood2: { hit: 400, dur: 950, draw: function (a, b, u) { var t = this.t, p = this.S(0, 380), j; if (p < 1) { var q = mid(a, b, p, u * .25); this.glow(q[0], q[1], u * .5, '#ff8ac0', .7); for (j = 0; j < 12; j++) { var c = j / 12 * TAU + t / 45, d = u * (.16 + .16 * (j % 2)), x = this.x; x.save(); x.translate(q[0] + cos(c) * d, q[1] + sin(c) * d); x.rotate(c + 1.2); x.drawImage(shapeS('petal', j % 2 ? '#ff9ac8' : '#ffe0ee'), -u * .12, -u * .12, u * .24, u * .24); x.restore(); } this.rate('t', 70, function () { this.add(q[0], q[1], { vx: R(-3, 3), vy: R(-3, 3), c: pick(['#ffb0d4', '#ffffff']), type: 'petal', size: 8, life: 600 }); }); } this.once('h', 385, function () { hitFx(this, b, ['#ff9ac8', '#ffe0ee', '#ffd94a'], 44, { type: 'petal', size: 11, life: 900 }); }); var e = this.S(385, 850); if (e > 0 && e < 1) for (j = 0; j < 6; j++) this.moon(b.x + cos(j) * u * .2, b.y + sin(j * 2) * u * .2, u * .5 * (1 + e * .4), j * 1.05 + e * 2, '#ff7ab8', (1 - e) * .8, .3); } },
    wood3: { hit: 330, dur: 950, draw: function (a, b, u) { var x = this.x, j, i, p = eOut(this.S(30, 330)), f = 1 - this.S(560, 850), d = b.x > a.x ? 1 : -1; if (p > 0 && f > 0) for (j = 0; j < 3; j++) { var arc = (j - 1) * u * 1.1, pts = []; for (i = 0; i <= 24 * p; i++) { var v = i / 24; pts.push([lerp(a.x, b.x + d * u * .25, v), lerp(a.y, b.y, v) + sin(v * PI) * arc + sin(v * 14 - this.t / 60 + j * 2) * u * .06]); } x.save(); x.globalAlpha = f; x.lineCap = 'round'; x.lineJoin = 'round'; [[.085, '#1f5a2a'], [.055, '#4fae3e'], [.02, '#ffe88a']].forEach(function (k) { x.strokeStyle = k[1]; x.lineWidth = u * k[0]; x.beginPath(); pts.forEach(function (q) { x.lineTo(q[0], q[1]); }); x.stroke(); }); for (i = 2; i < pts.length; i += 3) { x.save(); x.translate(pts[i][0], pts[i][1]); x.rotate(i + j); x.drawImage(shapeS('leaf', i % 2 ? '#8fe05a' : '#ffe88a'), 0, -u * .06, u * .17, u * .12); x.restore(); } x.restore(); } this.once('h', 320, function () { hitFx(this, b, ['#ffe88a', '#8fe05a', '#ffffff'], 40, { type: 'streak', size: 10 }); hitFx(this, b, ['#8fe05a', '#ffd0e4'], 18, { type: 'leaf', size: 10 }); }); this.shock(b.x, b.y, 320, 420, u, '#e8ff9a', 1, 13); this.circle(b.x, b.y + u * .42, u * .8 * eOut(this.S(320, 520)), this.t / 300, '#ffe88a', this.t > 320 ? 1 - this.S(650, 900) : 0, .28, '✦'); } },
    earth1: { hit: 420, dur: 850, draw: function (a, b, u) { var p = this.S(40, 410), r = u * .3, X = lerp(a.x, b.x, eIn(p) * .5 + p * .5), Y = lerp(a.y, b.y, p) + u * .15 - abs(sin(p * PI * 3)) * u * .28 * (1 - p); if (p < 1) { this.boulder(X, Y, r, p * 9 * (b.x > a.x ? 1 : -1), '#a87a4c'); this.rate('d', 50, function () { this.dust(X, Y + r, 1, r * .4); }); } this.once('h', 410, function () { hitFx(this, b, ['#c49a66', '#8a6034', '#e8c890'], 24, { type: 'rock', size: 12, g: .6, life: 800 }); this.dust(b.x, b.y + u * .35, 9, u * .3); }); this.shock(b.x, b.y + u * .4, 410, 360, u * .9, '#ffe0a0', .3, 12); } },
    earth2: { hit: 400, dur: 950, draw: function (a, b, u) { var j, n = 8, cs = ['#5ff0c8', '#7fc8ff', '#c79aff', '#ffc86a']; for (j = 0; j < n; j++) { var v = (j + 1) / n, g = eBack(this.S(40 + j * 44, 190 + j * 44)) * (1 - this.S(560 + j * 30, 760 + j * 30)), last = j === n - 1; if (g > 0) { var X = lerp(a.x, b.x, v), Y = lerp(a.y, b.y, v) + u * .45; if (last) for (var q = -2; q <= 2; q++) this.crystal(X + q * u * .13, Y, u * (1.05 - abs(q) * .24) * g, u * .22, q * .26, cs[(q + 6) % 4]); else this.crystal(X, Y, u * (.3 + .3 * v) * g, u * .17, (hash(j) - .5) * .5 + (b.x > a.x ? .3 : -.3), cs[j % 4]); } } this.once('h', 385, function () { hitFx(this, b, cs.concat('#ffffff'), 34, { type: 'shard', size: 10, g: .4 }); hitFx(this, b, ['#ffffff', '#7fffe0'], 20, { type: 'streak' }); }); } },
    earth3: { hit: 360, dur: 900, draw: function (a, b, u) { var c = eIn(this.S(140, 350)), f = 1 - this.S(560, 800), o = eOut(this.S(0, 140)), j, me = this, x = this.x; if (f > 0) [-1, 1].forEach(function (s) { x.save(); x.globalAlpha = f * o; x.translate(b.x, b.y); x.scale(1, s); var y = -lerp(u * 1.25, u * .5, c); x.fillStyle = '#6a4426'; x.beginPath(); x.moveTo(-u * .85, y - u * .1); x.quadraticCurveTo(0, y - u * .5, u * .85, y - u * .1); x.lineTo(u * .72, y + u * .14); x.lineTo(-u * .72, y + u * .14); x.fill(); x.strokeStyle = '#ffb04a'; x.lineWidth = u * .025; x.stroke(); for (j = 0; j < 6; j++) { var X = -u * .6 + j * u * .24, L = u * ((j === 1 || j === 4) ? .58 : .34); x.fillStyle = '#ffe6b0'; x.beginPath(); x.moveTo(X - u * .1, y + u * .1); x.lineTo(X, y + u * .1 + L); x.lineTo(X + u * .1, y + u * .1); x.fill(); x.fillStyle = 'rgba(150,90,30,.45)'; x.beginPath(); x.moveTo(X, y + u * .1); x.lineTo(X, y + u * .1 + L); x.lineTo(X + u * .1, y + u * .1); x.fill(); } x.restore(); }); this.once('h', 350, function () { hitFx(this, b, ['#ffe6b0', '#ffb04a', '#ffffff'], 40, { type: 'streak', size: 11 }); hitFx(this, b, ['#8a5a34', '#c49a66'], 20, { type: 'rock', size: 11, g: .6 }); }); this.shock(b.x, b.y, 350, 380, u * 1.1, '#ffd27a', 1, 16); } },
    elec1: { hit: 260, dur: 650, draw: function (a, b, u) { var p = this.S(30, 240), q = mid(a, b, p, 0), j; if (this.t < 420) this.bolt(a.x, a.y, q[0], q[1], 3, '#ffe84a', 1 - this.S(260, 420), 1); if (p < 1) this.glow(q[0], q[1], u * .3, '#ffe84a', 1); this.once('h', 240, function () { hitFx(this, b, ['#ffe84a', '#ffffff', '#9fd8ff'], 24, { type: 'star', add: 1, size: 10 }); }); var e = this.S(240, 600); if (e > 0 && e < 1) for (j = 0; j < 5; j++) { var c = j / 5 * TAU + 1; this.bolt(b.x, b.y, b.x + cos(c) * u * .6, b.y + sin(c) * u * .6, 2.4, '#ffe84a', 1 - e, j, 0); } } },
    elec2: { hit: 270, dur: 700, draw: function (a, b, u) { var p = eIn(this.S(60, 250)), f = 1 - this.S(330, 620), x = this.x, d = b.x > a.x ? 1 : -1, X = lerp(a.x, b.x + d * u * .5, p), Y = lerp(a.y, b.y, p), an = Math.atan2(b.y - a.y, b.x - a.x); if (p > 0 && f > 0) { x.save(); x.globalCompositeOperation = 'lighter'; [[.2, '#2f6bff', .5], [.1, '#7fd0ff', .85], [.035, '#ffffff', 1]].forEach(function (k) { x.globalAlpha = k[2] * f; x.strokeStyle = k[1]; x.lineCap = 'round'; x.lineWidth = u * k[0] * f; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(X, Y); x.stroke(); }); x.translate(X, Y); x.rotate(an); x.globalAlpha = f; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(u * .3, 0); x.lineTo(-u * .15, -u * .16); x.lineTo(-u * .02, 0); x.lineTo(-u * .15, u * .16); x.fill(); x.restore(); this.bolt(a.x, a.y, X, Y, 2.5, '#9fd8ff', f, 2); this.bolt(a.x, a.y, X, Y, 2, '#ffe84a', f, 5); } this.once('h', 255, function () { hitFx(this, b, ['#ffffff', '#7fd0ff', '#ffe84a'], 40, { type: 'streak', size: 11 }); }); this.shock(b.x, b.y, 255, 380, u * .95, '#7fd0ff', 1, 13); } },
    elec3: { hit: 330, dur: 850, draw: function (a, b, u) { var c = this.S(0, 260), f = 1 - this.S(480, 780), j; this.circle(b.x, u * .3, u * .9 * eOut(c), this.t / 200, '#ffe26a', f, .28, '✦'); this.circle(b.x, b.y + u * .42, u * .75 * eOut(c), -this.t / 200, '#ffe26a', f, .28, '✦'); if (this.t > 280 && f > 0) { var x = this.x; x.save(); x.globalCompositeOperation = 'lighter'; [[.34, '#6a5aff', .5], [.2, '#ffe26a', .7], [.09, '#ffffff', 1]].forEach(function (k) { x.globalAlpha = k[2] * f; x.fillStyle = k[1]; x.fillRect(b.x - u * k[0] * f, 0, u * k[0] * 2 * f, b.y + u * .42); }); x.restore(); for (j = 0; j < 3; j++) this.bolt(b.x + (j - 1) * u * .3, 0, b.x + (j - 1) * u * .1, b.y + u * .4, 4, j % 2 ? '#ffffff' : '#ffe84a', f, j); } this.once('h', 300, function () { hitFx(this, b, ['#ffffff', '#ffe84a', '#a08fff'], 48, { type: 'streak', size: 12 }); }); this.shock(b.x, b.y + u * .42, 300, 460, u * 1.3, '#ffe84a', .3, 18); } },
    wind1: { hit: 400, dur: 850, draw: function (a, b, u) { var j, x = this.x; for (j = 0; j < 3; j++) { var p = this.S(j * 60, 270 + j * 60); if (p > 0 && p < 1) { var q = mid(a, b, p, (j - 1) * u * .6), n = mid(a, b, p + .02, (j - 1) * u * .6), z = u * .4; x.save(); x.translate(q[0], q[1]); x.rotate(Math.atan2(n[1] - q[1], n[0] - q[0])); x.drawImage(shapeS('feather', '#ffffff'), -z / 2, -z / 2, z, z); x.restore(); this.rate('t' + j, 40, function () { this.add(q[0], q[1], { c: '#bff5e6', size: 5, life: 300 }); }); } this.once('h' + j, 270 + j * 60, function () { hitFx(this, b, ['#ffffff', '#bff5e6', '#ffe9a8'], 10, { type: 'feather', size: 10 }); }); } } },
    wind2: { hit: 390, dur: 850, draw: function (a, b, u) { var j, me = this; [0, 1].forEach(function (j) { var p = me.S(j * 70, 320 + j * 70); if (p > 0 && p < 1) { var q = mid(a, b, p, (j ? -1 : 1) * u * .55); me.moon(q[0], q[1], u * .42, me.t / 45 * (j ? -1 : 1), '#5ff0d0', 1, .55); me.moon(q[0], q[1], u * .42, me.t / 45 * (j ? -1 : 1) + PI, '#ffe9a8', .7, .55); } }); this.once('h', 380, function () { hitFx(this, b, ['#ffffff', '#5ff0d0', '#ffe9a8'], 30, { type: 'streak', size: 10 }); hitFx(this, b, ['#ffffff', '#bff5e6'], 14, { type: 'feather', size: 11 }); }); var e = this.S(380, 720); if (e > 0 && e < 1) [-.8, .8].forEach(function (rr) { var x = me.x; x.save(); x.translate(b.x, b.y); x.rotate(rr); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 - e; x.fillStyle = '#d8fff4'; x.beginPath(); x.ellipse(0, 0, u * .8 * Math.min(1, e * 5), u * .05 * (1 - e), 0, 0, TAU); x.fill(); x.restore(); }); } },
    wind3: { hit: 380, dur: 950, draw: function (a, b, u) { var j, d = b.x > a.x ? 0 : PI; for (j = 0; j < 3; j++) { var p = this.S(j * 65, 260 + j * 65); if (p > 0 && p < 1) this.moon(lerp(a.x, b.x, eIn(p)), lerp(a.y, b.y, p) + (j - 1) * u * .22, u * (.55 + j * .14), d + (j - 1) * .45, '#5ff0d0', 1, .5); this.once('h' + j, 250 + j * 65, function () { hitFx(this, b, ['#ffffff', '#5ff0d0', '#ffe9a8'], 18, { type: 'streak', size: 11 }); }); } var g = this.S(330, 460) * (1 - this.S(700, 920)); this.twister(b.x, b.y + u * .45, u * 1.5, u * .42, g, 1); } }
  };
  function normal(key, o) {
    var st = o.stage, e = norm.get(st), def = NM[key];
    if (!e || !e.cv.isConnected) { e = new Eng(st, false, 25); e.q = .7; norm.set(st, e); }
    var L = { d: def, a: o.from, b: o.to, u: o.size || 110, t: 0, did: {}, acc: {}, ok: 0 };
    return new Promise(function (res) {
      L.res = res; e.o = {}; e.ls.push(L); setTimeout(function () { if (!L.ok) { L.ok = 1; res(); } }, def.hit + 250);   /* 畫面沒在更新時也不會卡住 */
      if (e.going) return; e.going = true; e.size(); e.k = clamp(L.u / 120, .4, 1.5); e.cv.style.display = 'block'; e.cv.style.opacity = 1; var last = 0;
      requestAnimationFrame(function f(now) {
        var dt = last ? Math.min(now - last, 50) : 16; last = now; if (Math.abs(e.W - st.clientWidth) > 1 || Math.abs(e.H - st.clientHeight) > 1) { e.size(); e.k = clamp(L.u / 120, .4, 1.5); }
        if (nstep(e, dt)) requestAnimationFrame(f); else { e.going = false; e.cv.style.display = 'none'; e.cv.width = e.cv.height = 1; }
      });
    });
  }
  function nstep(e, dt) {
    e.x.setTransform(1, 0, 0, 1, 0, 0); e.x.clearRect(0, 0, e.cv.width, e.cv.height); e.mir = false; e.reset(); e.dt = dt; if (!e.sh) e.sh = 0;
    for (var i = 0; i < e.ls.length; i++) { var L = e.ls[i]; L.t += dt; e.t = L.t; e.did = L.did; e.acc = L.acc; try { L.d.draw.call(e, L.a, L.b, L.u); } catch (er) { console.error('[UltFX] 普攻', er); L.t = 9e9; } if (!L.ok && L.t >= L.d.hit) { L.ok = 1; L.res(); } if (L.t >= L.d.dur) e.ls.splice(i--, 1); }
    e.parts(); return e.ls.length > 0 || e.ps.length > 0;
  }

  /* ===== 對外的介面 ===== */
  var stages = new WeakMap(), fullE = null, busy = new WeakMap();
  window.UltFX = {
    v: 3, SC: SC,
    has: function (key) { return !!SC[key]; },
    preload: function (urls) { (urls || []).forEach(pic); },
    play: function (key, o) {
      if (!SC[key] || !o || !o.stage || !Array.isArray(o.targets)) return Promise.reject(new Error('UltFX.play 參數不完整'));
      o.key = key; o.dir = o.dir || 1; var st = o.stage, e;
      if (o.full) { if (!fullE || !fullE.cv.isConnected) fullE = new Eng(document.body, true, 46); e = fullE; e.cv.style.zIndex = o.z || 46; }
      else { e = stages.get(st); if (!e || !e.cv.isConnected) { e = new Eng(st, false, 44); stages.set(st, e); } }
      pic(o.caster && o.caster.img); o.targets.forEach(function (t) { pic(t.img); });
      /* 前一招還沒放完就排在後面 */
      var prev = busy.get(st) || Promise.resolve(), run = prev.then(function () { return e.run(o); });
      busy.set(st, run.catch(function () {})); return run;
    },
    normal: function (key, o) { return NM[key] && o && o.stage ? normal(key, o) : Promise.reject(new Error('沒有這個普攻')); },
    _norm: function (box, key, o) { var e = new Eng(box, false, 25); e.size(); e.q = .7; e.o = {}; e.k = clamp(o.size / 120, .4, 1.5); e.cv.style.display = 'block'; e.ls.push({ d: NM[key], a: o.from, b: o.to, u: o.size, t: 0, did: {}, acc: {}, ok: 1 }); return { e: e, step: function (dt) { return nstep(e, dt); } }; },
    _eng: function (o) { var e = new Eng(document.body, true, 46); e.q = 1; e.start(o); return e; }   /* 檢查畫面用：一格一格播 */
  };
})();
