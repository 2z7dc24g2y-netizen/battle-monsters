/* HitFX 1：戰場上每一下的打擊感（作者：辛巴王）
 * 普攻蓄力、六系命中爆發、傷害數字、克制／暴擊／抵抗、完美格擋、答對集氣、擊倒碎光、決勝慢動作。
 * 命中圖 mon/fx/<屬性>.webp：4×4 共 16 格，事先算好，播放時只要貼圖，平板負擔小。
 * 畫質：華麗 hi／標準 std／省電 lo／自動 auto（跑不動會自己往下降一段）。只負責畫面，不碰血量和經驗。 */
(function () {
  'use strict';
  var KEY = 'sci-fxq', RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var COL = { fire: ['#fff3c0', '#ff9a2e', '#e2401c'], water: ['#eafcff', '#4ab8ff', '#1763d0'], wood: ['#f6ffc8', '#86dd4a', '#2b8a34'], earth: ['#ffecc4', '#d09a58', '#6b4320'], elec: ['#fffbd6', '#ffdc3a', '#7a5cf5'], wind: ['#ffffff', '#8ff5dc', '#2aa592'], guard: ['#ffffff', '#ffd766', '#e8952a'] };
  var NAME = { auto: '自動', hi: '華麗', std: '標準', lo: '省電' }, LV = ['lo', 'std', 'hi'];
  var auto = null, base = 'mon/fx/', IM = {}, R = Math.random, PI2 = Math.PI * 2;
  function pref() { try { var v = localStorage.getItem(KEY); return NAME[v] ? v : 'auto'; } catch (e) { return 'auto'; } }
  function q() {
    if (RM.matches) return 'lo'; var p = pref(); if (p !== 'auto') return p;
    if (!auto) { try { auto = sessionStorage.getItem(KEY + '-a'); } catch (e) {} if (LV.indexOf(auto) < 0) { var n = navigator; auto = (n.deviceMemory && n.deviceMemory <= 2) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2) ? 'std' : 'hi'; } }
    return auto;
  }
  function drop() { if (pref() !== 'auto' || RM.matches) return; var i = LV.indexOf(q()); if (i > 0) { auto = LV[i - 1]; try { sessionStorage.setItem(KEY + '-a', auto); } catch (e) {} } }
  function img(k) { if (!COL[k]) return null; var o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = base + k + '.webp?v=1'; } return o.complete && o.naturalWidth ? o : null; }

  /* 發光圓點先畫好，之後只貼圖 */
  var DOT = {};
  function dot(c) { if (DOT[c]) return DOT[c]; var v = document.createElement('canvas'); v.width = v.height = 64; var x = v.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.22, c); g.addColorStop(.5, c + '55'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return DOT[c] = v; }

  /* ---------- 每個戰場一張畫布 ---------- */
  var ST = new WeakMap();
  function eng(st) { var e = ST.get(st); if (e && e.cv.isConnected) return e; e = { st: st, L: [], P: [], sp: 1 }; e.cv = document.createElement('canvas'); e.cv.className = 'hfx'; e.cv.setAttribute('aria-hidden', 'true'); st.appendChild(e.cv); e.x = e.cv.getContext('2d'); ST.set(st, e); return e; }
  function size(e) { var w = e.st.clientWidth, h = e.st.clientHeight, d = Math.min(window.devicePixelRatio || 1, q() === 'hi' ? 1.5 : 1); if (e.w === w && e.h === h && e.d === d && e.cv.width > 1) return; e.w = w; e.h = h; e.d = d; e.cv.width = Math.max(1, w * d); e.cv.height = Math.max(1, h * d); }
  function add(st, dur, draw, delay) { var e = eng(st); e.L.push({ t: -(delay || 0), d: dur, f: draw }); go(e); return e; }
  function go(e) {
    if (e.on) return; e.on = true; size(e); e.cv.style.display = 'block'; var last = 0, n = 0, slow = 0;
    requestAnimationFrame(function f(now) {
      var raw = last ? now - last : 16, dt = Math.min(raw, 50) * e.sp; last = now;
      if (++n > 5 && raw < 400) { slow = slow * .88 + raw * .12; if (n > 26 && slow > 34) { drop(); size(e); n = 0; slow = 0; } }
      var x = e.x; x.setTransform(e.d, 0, 0, e.d, 0, 0); x.clearRect(0, 0, e.w, e.h);
      for (var i = 0; i < e.L.length; i++) { var o = e.L[i]; o.t += dt; if (o.t < 0) continue; if (o.t >= o.d) { e.L.splice(i--, 1); continue; } x.save(); try { o.f(x, o.t / o.d, dt); } catch (er) { o.t = 1e9; } x.restore(); }
      parts(e, dt);
      if (e.L.length || e.P.length) requestAnimationFrame(f); else { e.on = false; e.cv.style.display = 'none'; e.cv.width = 1; }
    });
  }
  function parts(e, dt) {
    var x = e.x, s = dt / 1000, P = e.P, i, p;
    for (i = P.length - 1; i >= 0; i--) {
      p = P[i]; p.t += s; if (p.t < 0) continue; if (p.t >= p.l) { P[i] = P[P.length - 1]; P.pop(); continue; }
      var k = Math.pow(p.dr, s * 60); p.vx *= k; p.vy = p.vy * k + p.g * s; p.x += p.vx * s; p.y += p.vy * s; p.r += p.w * s;
      var a = p.t / p.l, z = p.z * (p.sh === 'dot' ? 1 - a * .7 : 1); x.globalAlpha = a < .6 ? 1 : (1 - a) / .4;
      if (p.sh === 'dot') { x.globalCompositeOperation = 'lighter'; x.drawImage(dot(p.c), p.x - z, p.y - z, z * 2, z * 2); x.globalCompositeOperation = 'source-over'; }
      else if (p.sh === 'line') { x.globalCompositeOperation = 'lighter'; x.strokeStyle = p.c; x.lineWidth = z * .35; x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); x.stroke(); x.globalCompositeOperation = 'source-over'; }
      else { x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        if (p.sh === 'leaf') { x.scale(1, .4 + .6 * Math.abs(Math.cos(p.r * 1.7))); x.beginPath(); x.moveTo(-z, 0); x.quadraticCurveTo(0, -z * .8, z, 0); x.quadraticCurveTo(0, z * .8, -z, 0); x.fill(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-z * .8, 0); x.lineTo(z * .8, 0); x.stroke(); }
        else if (p.sh === 'rock') { x.beginPath(); x.moveTo(-z, z * .3); x.lineTo(-z * .4, -z * .8); x.lineTo(z * .6, -z * .6); x.lineTo(z, z * .2); x.lineTo(z * .1, z * .9); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,240,205,.45)'; x.beginPath(); x.moveTo(-z * .4, -z * .8); x.lineTo(z * .6, -z * .6); x.lineTo(0, 0); x.closePath(); x.fill(); }
        else x.fillRect(-z / 2, -z / 2, z, z);
        x.restore(); }
    }
    x.globalAlpha = 1;
  }
  function emit(e, n, x, y, o) { var m = { hi: 1, std: .6, lo: .3 }[q()]; n = Math.max(1, Math.round(n * m)); for (var i = 0; i < n && e.P.length < 420; i++) { var a = o.a == null ? R() * PI2 : o.a + (R() - .5) * (o.sp || 1), v = o.v0 + R() * (o.v1 - o.v0); e.P.push({ x: x + (R() - .5) * (o.j || 0), y: y + (R() - .5) * (o.j || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g || 0, dr: o.dr || .94, r: R() * 6, w: (R() - .5) * (o.w || 12), t: -(o.dl || 0) * R(), l: o.l0 + R() * (o.l1 - o.l0), z: o.z0 + R() * (o.z1 - o.z0), c: o.c[Math.floor(R() * o.c.length)], sh: o.sh || 'dot' }); } }
  function sheet(x, k, p, X, Y, W, H, rot, al) { var im = img(k); if (!im) return false; var i = Math.min(15, Math.floor(p * 16)); x.save(); x.translate(X, Y); if (rot) x.rotate(rot); x.globalAlpha = al == null ? 1 : al; x.drawImage(im, i % 4 * 256, (i >> 2) * 256, 256, 256, -W / 2, -H / 2, W, H); if (q() !== 'lo') { x.globalCompositeOperation = 'lighter'; x.globalAlpha *= .3; x.drawImage(im, i % 4 * 256, (i >> 2) * 256, 256, 256, -W / 2, -H / 2, W, H); } x.restore(); return true; }
  function glow(x, c, X, Y, r, a) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(dot(c), X - r, Y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
  function bolt(x, x0, y0, x1, y1, c, w) { var n = 7, i, pts = [[x0, y0]]; for (i = 1; i < n; i++) pts.push([x0 + (x1 - x0) * i / n + (R() - .5) * w * 7, y0 + (y1 - y0) * i / n + (R() - .5) * w * 7]); pts.push([x1, y1]); x.lineJoin = 'round'; [[c, w * 1.9, .55], ['#fff', w * .7, 1]].forEach(function (k) { x.strokeStyle = k[0]; x.lineWidth = k[1]; x.globalAlpha = k[2]; x.beginPath(); pts.forEach(function (p, j) { j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.stroke(); }); x.globalAlpha = 1; }
  function outC(p) { return 1 - Math.pow(1 - p, 3); }

  /* ---------- 蓄力 ---------- */
  function charge(st, c, el, u, ms) {
    if (q() === 'lo') return; var C = COL[el] || COL.fire, e = add(st, ms, function (x, p) {
      glow(x, C[1], c.x, c.y, u * (.35 + .5 * p), .25 + .55 * p); glow(x, C[0], c.x, c.y, u * .3 * p, p);
      x.globalCompositeOperation = 'lighter'; x.strokeStyle = C[1]; [0, .33].forEach(function (d) { var k = (p * 1.6 + d) % 1; x.globalAlpha = k * .8; x.lineWidth = 1 + 3 * k; x.beginPath(); x.ellipse(c.x, c.y, u * (1 - k) * .95 + 4, u * (1 - k) * .95 + 4, 0, 0, PI2); x.stroke(); });
    });
    var n = q() === 'hi' ? 20 : 11, s = ms / 1000; for (var i = 0; i < n; i++) { var a = R() * PI2, r = u * (.7 + R() * .45), l = s * (.45 + R() * .4), d = R() * s * .45; e.P.push({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r, vx: -Math.cos(a) * r / l, vy: -Math.sin(a) * r / l, g: 0, dr: 1, r: 0, w: 0, t: -d, l: l, z: 4 + R() * 5, c: i % 3 ? C[1] : C[0], sh: i % 2 ? 'dot' : 'line' }); }
  }
  /* ---------- 命中 ---------- o：big 重擊、kind crit|adv|res|perf、blk 被擋下、dir 攻擊方向 1→右 */
  function hit(st, c, f, el, u, o) {
    o = o || {}; var C = COL[el] || COL.fire, Q = q(), res = o.kind === 'res', k = (o.big ? 1.32 : 1) * (o.kind === 'crit' ? 1.15 : 1) * (res ? .72 : 1) * (o.blk ? .74 : 1), W = u * 2 * k, al = res ? .6 : 1, rot = el === 'water' || el === 'earth' ? 0 : (R() - .5) * 1.2, dir = o.dir || 1;
    var e = add(st, 520, function (x, p) {
      if (p < .3) glow(x, C[0], c.x, c.y, W * .5 * (1 - p), (1 - p / .3) * .9 * al);
      if (!sheet(x, el, p, c.x, c.y, W, W, rot, al)) { x.globalAlpha = 1 - p; x.strokeStyle = C[1]; x.lineWidth = 10 * (1 - p); x.beginPath(); x.arc(c.x, c.y, W * .45 * outC(p), 0, PI2); x.stroke(); glow(x, C[1], c.x, c.y, W * .5, 1 - p); }
    });
    if (Q !== 'lo') add(st, 420, function (x, p) { x.globalAlpha = (1 - p) * .8 * al; x.strokeStyle = C[0]; x.lineWidth = 1 + 6 * (1 - p); x.beginPath(); x.ellipse(f.x, f.y, W * .62 * outC(p), W * .18 * outC(p), 0, 0, PI2); x.stroke(); });
    if (el === 'elec' && Q !== 'lo') { var sd = [R() - .5, R() - .5]; add(st, 260, function (x, p) { if (p < .75) { bolt(x, c.x + sd[0] * u, -10, c.x, c.y, C[1], (o.big ? 7 : 5) * (1 - p)); bolt(x, c.x, c.y, c.x + sd[1] * u * 2, f.y, C[2], 3); } }); }
    /* 順著攻擊方向噴出去的碎屑 */
    var A = dir > 0 ? 0 : Math.PI, n = (o.big ? 1.5 : 1) * (res ? .5 : 1) * (o.blk ? .6 : 1);
    emit(e, 15 * n, c.x, c.y, { a: A, sp: 2.2, v0: u * 2.4, v1: u * 6.5, l0: .16, l1: .4, z0: 5, z1: 10, c: [C[0], C[1]], sh: 'line', dr: .9 });
    emit(e, 12 * n, c.x, c.y, { v0: u * .5, v1: u * 2.8, l0: .35, l1: .8, z0: 4, z1: 11, c: C, dr: .92, g: el === 'fire' || el === 'wind' ? -u : el === 'elec' ? 0 : u * 3, up: u * .6 });
    if (el === 'earth') emit(e, 11 * n, f.x, f.y - 6, { a: -Math.PI / 2, sp: 1.9, v0: u * 2, v1: u * 5, l0: .5, l1: .9, z0: 4, z1: 12, c: ['#8a6440', '#b98a56', '#5e3f24'], sh: 'rock', g: u * 11, dr: .985, w: 16 });
    if (el === 'wood') emit(e, 13 * n, c.x, c.y, { v0: u, v1: u * 3.6, l0: .6, l1: 1.2, z0: 6, z1: 11, c: ['#86dd4a', '#4fae3e', '#d6f58a'], sh: 'leaf', g: u * 1.1, dr: .93, w: 14 });
    if (el === 'wind') emit(e, 10 * n, c.x, c.y, { v0: u, v1: u * 3.4, l0: .6, l1: 1.1, z0: 6, z1: 11, c: ['#ffffff', '#c8fff0'], sh: 'leaf', g: u * .5, dr: .93, w: 12 });
    if (o.kind === 'crit' || o.kind === 'adv') star(st, c, W, o.kind === 'crit' ? ['#ffffff', '#ff6a2a'] : ['#fff7cf', '#ffce3a'], o.kind === 'crit');
    if (o.kind === 'adv') emit(e, 16, c.x, c.y, { v0: u * 1.2, v1: u * 4, l0: .4, l1: .9, z0: 5, z1: 10, c: ['#ffe27a', '#ffb52e'], dr: .92, g: u * 1.5 });
    if (o.big || o.kind === 'crit') punch(st, c, o.kind === 'crit' ? 1.07 : 1.045, dir);
  }
  /* 放射星芒：暴擊紅、克制金 */
  function star(st, c, W, C, sharp) { var n = sharp ? 11 : 8, S = []; for (var i = 0; i < n; i++) S.push([i / n * PI2 + R() * .3, .55 + R() * .45]); add(st, 340, function (x, p) { x.translate(c.x, c.y); x.globalAlpha = 1 - p * p; var r0 = W * (.12 + .3 * outC(p)), r1 = W * (.35 + .5 * outC(Math.min(1, p * 1.6))); S.forEach(function (s, i) { var a = s[0], w = W * .035 * (1 - p); x.fillStyle = C[i % 2]; x.beginPath(); x.moveTo(Math.cos(a) * r0 - Math.sin(a) * w, Math.sin(a) * r0 + Math.cos(a) * w); x.lineTo(Math.cos(a) * r1 * s[1] * 1.2, Math.sin(a) * r1 * s[1] * 1.2); x.lineTo(Math.cos(a) * r0 + Math.sin(a) * w, Math.sin(a) * r0 - Math.cos(a) * w); x.fill(); }); }); }
  function punch(st, c, z, dir) { if (q() === 'lo' || !st.animate || st.__slow) return; var T = (c.x / Math.max(1, st.clientWidth) * 100) + '% ' + (c.y / Math.max(1, st.clientHeight) * 100) + '%'; var d = (dir || 1) * 7; st.animate([{ transform: 'none', transformOrigin: T }, { transform: 'scale(' + z + ') translate(' + d + 'px,2px)', transformOrigin: T, offset: .16 }, { transform: 'scale(' + (1 + (z - 1) * .6) + ') translate(' + -d * .6 + 'px,-2px)', transformOrigin: T, offset: .34 }, { transform: 'scale(' + (1 + (z - 1) * .35) + ') translate(' + d * .3 + 'px,1px)', transformOrigin: T, offset: .56 }, { transform: 'none', transformOrigin: T }], { duration: 420, easing: 'ease-out' }); }
  /* 命中停頓：角色定格一瞬間 */
  function hold(nodes, pls, ms) { if (q() === 'lo') return; var A = []; (nodes || []).forEach(function (n) { if (n && n.getAnimations) try { n.getAnimations({ subtree: true }).forEach(function (a) { if (a.playState === 'running') { a.pause(); A.push(a); } }); } catch (e) {} }); pls = (pls || []).filter(Boolean); pls.forEach(function (p) { p.paused = true; }); setTimeout(function () { A.forEach(function (a) { try { a.play(); } catch (e) {} }); pls.forEach(function (p) { p.paused = false; }); }, ms); }

  /* ---------- 傷害數字 ---------- 同一隻連續跳字會左右錯開，不會疊在一起 */
  function layer(st) { var l = st.querySelector(':scope > .hfn'); if (!l) { l = document.createElement('div'); l.className = 'hfn'; st.appendChild(l); } return l; }
  var LANE = {};
  function num(st, o) { /* o：id,x,y,u,txt,type dmg|heal|note,kind,r 傷害佔血量比例,label{t,c},big */
    var l = layer(st), d = document.createElement('div'), now = Date.now(), Ln = LANE[o.id] || { t: 0, n: 0 }, dmg = o.type === 'dmg', note = o.type === 'note';
    Ln.n = now - Ln.t < 750 ? Ln.n + 1 : 0; Ln.t = now; if (!note) LANE[o.id] = Ln; var off = note ? 0 : [0, .55, -.55, .3, -.3][Ln.n % 5] * o.u;
    var r = Math.max(0, Math.min(1, (o.r || .15) / .5)), fs = note ? Math.max(15, o.u * .19) : Math.max(24, Math.min(76, o.u * (o.type === 'heal' ? .3 : .3 + .26 * r + (o.big ? .05 : 0) + (o.kind === 'crit' ? .06 : 0)) * (o.kind === 'res' ? .8 : 1)));
    d.className = 'hn ' + o.type + (o.kind ? ' k-' + o.kind : '') + (o.big ? ' big' : ''); d.style.fontSize = fs + 'px';
    var s = String(o.txt), h = ''; for (var i = 0; i < s.length; i++) h += '<i style="animation-delay:' + i * 28 + 'ms" data-c="' + s[i].replace(/"/g, '') + '">' + s[i].replace(/</g, '&lt;') + '</i>';
    var lb = o.label && o.label.t ? '<small' + (o.kind ? '' : ' style="color:' + (o.label.c || '#fff') + '"') + '></small>' : ''; d.innerHTML = lb + '<b>' + h + '</b>'; if (lb) d.firstChild.textContent = o.label.t;
    l.appendChild(d); var w = d.offsetWidth / 2 + 4, W = st.clientWidth; d.style.left = Math.max(w, Math.min(W - w, o.x + off)) + 'px'; d.style.top = Math.max(d.offsetHeight * .6, o.y) + 'px';
    setTimeout(function () { d.remove(); }, note ? 1150 : 1250);
  }
  function word(st, x, y, t, cls, ms) { var l = layer(st), d = document.createElement('div'); d.className = 'hw ' + (cls || ''); d.textContent = t; l.appendChild(d); var w = d.offsetWidth / 2 + 6; d.style.left = Math.max(w, Math.min(st.clientWidth - w, x)) + 'px'; d.style.top = y + 'px'; setTimeout(function () { d.remove(); }, ms || 1150); }

  /* ---------- 格擋 ---------- */
  function guard(st, c, el, u, dir, perf) {
    var C = COL[el] || COL.guard, W = u * (perf ? 1.9 : 1.45), gx = c.x - dir * u * .12;
    var e = add(st, perf ? 620 : 420, function (x, p) { if (!sheet(x, 'guard', p, gx, c.y, W, W, 0, perf ? 1 : .7)) { x.globalAlpha = 1 - p; x.strokeStyle = '#ffe08a'; x.lineWidth = 5; x.beginPath(); x.arc(gx, c.y, W * .42, 0, PI2); x.stroke(); } if (perf && p < .35) glow(x, '#ffd766', gx - dir * u * .4, c.y, u * .9 * (1 - p), 1 - p / .35); });
    var A = dir > 0 ? Math.PI : 0, px = gx - dir * u * .5; /* 火花彈回攻擊者那邊 */
    emit(e, perf ? 26 : 9, px, c.y, { a: A, sp: 1.9, v0: u * 2, v1: u * (perf ? 8 : 4.5), l0: .2, l1: .5, z0: 5, z1: 10, c: ['#ffffff', '#ffe08a', C[1]], sh: 'line', dr: .92 });
    if (perf) { star(st, { x: px, y: c.y }, u * 1.5, ['#ffffff', '#ffd766'], true); punch(st, c, 1.035, -dir); }
  }
  /* ---------- 答對集氣 ---------- n：現在幾格、max：滿格、stk：連對幾題 */
  function gauge(st, from, c, f, el, u, n, max, stk) {
    var C = COL[el] || COL.fire, full = n >= max, cnt = q() === 'lo' ? 2 : 4 + Math.min(4, stk || 0), T = 420, e;
    for (var i = 0; i < cnt; i++) (function (i) { var bx = (from.x + c.x) / 2 + (i - cnt / 2) * u * .5, by = Math.min(from.y, c.y) - u * (.2 + R() * .5), hx = from.x, hy = from.y;
      e = add(st, T, function (x, p) { var k = p * p * (3 - 2 * p), a = 1 - k, X = a * a * from.x + 2 * a * k * bx + k * k * c.x, Y = a * a * from.y + 2 * a * k * by + k * k * c.y; x.globalCompositeOperation = 'lighter'; x.strokeStyle = C[1]; x.globalAlpha = .6; x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(hx, hy); x.lineTo(X, Y); x.stroke(); hx += (X - hx) * .5; hy += (Y - hy) * .5; x.globalCompositeOperation = 'source-over'; glow(x, C[1], X, Y, 20, 1); }, i * 45); })(i);
    add(st, full ? 900 : 480, function (x, p) { glow(x, C[1], c.x, c.y, u * (full ? 1.15 : .8), (1 - p) * .9); x.globalCompositeOperation = 'lighter'; x.strokeStyle = C[0]; for (var j = 0; j < (full ? 3 : 1); j++) { var k = Math.min(1, Math.max(0, p * 1.5 - j * .22)); if (k <= 0 || k >= 1) continue; x.globalAlpha = 1 - k; x.lineWidth = 6 * (1 - k); x.beginPath(); x.ellipse(f.x, f.y, u * (.2 + .8 * k), u * (.06 + .24 * k), 0, 0, PI2); x.stroke(); } if (full && q() !== 'lo') { [[1.5, C[1]], [.7, C[0]]].forEach(function (k) { var w = u * (.62 - .3 * p) * k[0], h = u * 3.2; x.globalAlpha = (1 - p) * .75; x.drawImage(dot(k[1]), c.x - w, f.y - h * .62, w * 2, h); }); } }, T);
    setTimeout(function () { emit(eng(st), full ? 26 : 10, f.x, f.y, { a: -Math.PI / 2, sp: .7, v0: u * .8, v1: u * 3, l0: .5, l1: 1.1, z0: 4, z1: 10, c: C, j: u * .8, dr: .96, g: -u * .4 }); go(eng(st)); if (full) word(st, c.x, c.y - u * .55, '大招就緒！', 'rdy'); else if (stk >= 2) word(st, c.x, c.y - u * .5, '連對 ' + stk + '！', 'stk'); }, T);
  }
  /* ---------- 擊倒 ---------- 角色被打飛 → 碎成光點；last＝決勝一擊，慢動作加特寫 */
  function ko(st, body, c, f, el, u, dir, last) {
    var C = COL[el] || COL.fire, src = body && (body.querySelector('canvas') || body.querySelector('img')), snap = null, sr = st.getBoundingClientRect(), Q = q();
    if (src && Q !== 'lo') try { var sc = sr.width / Math.max(1, st.clientWidth), b = src.getBoundingClientRect(), w = b.width / sc, h = b.height / sc; snap = document.createElement('canvas'); snap.width = Math.max(1, Math.round(w)); snap.height = Math.max(1, Math.round(h)); var sx = snap.getContext('2d'); if (src.tagName === 'IMG' && dir < 0) { sx.translate(snap.width, 0); sx.scale(-1, 1); } sx.drawImage(src, 0, 0, snap.width, snap.height); snap.X = (b.left - sr.left) / sc + w / 2; snap.Y = (b.top - sr.top) / sc + h / 2; } catch (er) { snap = null; }
    var fly = last ? 560 : 330;
    if (snap) {
      body.style.visibility = 'hidden'; setTimeout(function () { body.style.visibility = ''; if (body.animate) body.animate([{ opacity: 0 }, { opacity: .28 }], { duration: 350 }); }, fly + 750);
      var w0 = snap.width, h0 = snap.height, dx = dir * u * .5, X = 0, Y = 0, A = 0;
      add(st, fly, function (x, p) { var k = outC(p); X = snap.X + dx * k; Y = snap.Y - u * .75 * Math.sin(p * 2.1); A = dir * k * .75; x.translate(X, Y); x.rotate(A); if (p < .22) x.filter = 'brightness(2.6)'; x.drawImage(snap, -w0 / 2, -h0 / 2); x.filter = 'none'; });
      setTimeout(function () {
        /* 切成小塊往外飛散 */
        var N = Q === 'hi' ? 9 : 6, cw = w0 / N, ch = h0 / N, B = [];
        for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) { var a = Math.atan2(j - N / 2 + .5, i - N / 2 + .5) + (R() - .5), v = u * (.35 + R() * 1.1); B.push([i, j, Math.cos(a) * v + dir * u * .4, Math.sin(a) * v - u * .5 * R(), (R() - .5) * 5, .55 + R() * .45]); }
        var x1 = X, y1 = Y, a1 = A, e = add(st, 720, function (x, p) { x.translate(x1, y1); x.rotate(a1); var k = outC(p); B.forEach(function (b) { var l = Math.min(1, p / b[5]); if (l >= 1) return; x.save(); x.globalAlpha = 1 - l * l; x.translate((b[0] + .5) * cw - w0 / 2 + b[2] * k, (b[1] + .5) * ch - h0 / 2 + b[3] * k); x.rotate(b[4] * k); var s = 1 - l * .7; x.drawImage(snap, b[0] * cw, b[1] * ch, cw, ch, -cw / 2 * s, -ch / 2 * s, cw * s, ch * s); x.restore(); }); if (p < .4) glow(x, C[1], 0, 0, u * (.6 + p * 1.6), 1 - p / .4); });
        emit(e, last ? 60 : 30, x1, y1, { v0: u * .3, v1: u * (last ? 4.4 : 3), l0: .5, l1: 1.3, z0: 4, z1: 11, c: [C[0], C[1], '#ffffff'], j: u * .5, dr: .94, g: -u * .9 });
        star(st, { x: x1, y: y1 }, u * (last ? 2.6 : 1.7), ['#ffffff', C[1]], true);
      }, fly);
    } else { emit(eng(st), 24, c.x, c.y, { v0: u * .3, v1: u * 2.4, l0: .5, l1: 1.1, z0: 4, z1: 10, c: C, dr: .94, g: -u * .6 }); go(eng(st)); }
    if (last && Q !== 'lo' && st.animate) {
      st.__slow = 1; st.classList.remove('shake'); var e2 = eng(st); e2.sp = .5; var T = (c.x / st.clientWidth * 100) + '% ' + (c.y / st.clientHeight * 100) + '%';
      st.animate([{ transform: 'none', transformOrigin: T }, { transform: 'scale(1.28)', transformOrigin: T, offset: .14, easing: 'linear' }, { transform: 'scale(1.34)', transformOrigin: T, offset: .76, easing: 'ease-in-out' }, { transform: 'none', transformOrigin: T }], { duration: 1500, easing: 'cubic-bezier(.1,.8,.2,1)' });
      var v = document.createElement('div'); v.className = 'hfv'; v.style.background = 'radial-gradient(circle at ' + T.replace(' ', ' ') + ',transparent 18%,rgba(12,4,26,.72) 62%)'; st.appendChild(v); setTimeout(function () { e2.sp = 1; }, 1050); setTimeout(function () { v.remove(); st.__slow = 0; }, 1500);
    }
    word(st, f.x, f.y - u * (last ? .1 : .18), last ? '決勝一擊！' : '擊倒！', last ? 'ko last' : 'ko', last ? 1500 : 1200);
  }

  var css = document.createElement('style'); css.textContent =
    '.hfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:27;display:none}.hfn{position:absolute;inset:0;pointer-events:none;z-index:36}.hfv{position:absolute;inset:0;pointer-events:none;z-index:26;animation:hfv 1.5s both}@keyframes hfv{0%,100%{opacity:0}15%,78%{opacity:1}}' +
    '.hn{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;line-height:.95;white-space:nowrap;font-family:var(--f-num,sans-serif);font-weight:700;animation:hnG 1.2s both}.hn b{display:flex;font-style:italic;letter-spacing:-.02em;filter:drop-shadow(0 3px 0 rgba(20,6,30,.55))}' +
    '.hn b i{position:relative;display:block;font-style:inherit;animation:hnP .34s cubic-bezier(.2,1.7,.4,1) both;color:var(--b);-webkit-text-stroke:.2em #1f0d2b;paint-order:stroke fill;padding-right:.04em}.hn b i::after{content:attr(data-c);position:absolute;left:0;top:0;padding-right:.08em;-webkit-text-stroke:0;background:linear-gradient(180deg,var(--a) 28%,var(--b) 78%);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.hn{--a:#fff;--b:#ffd9b8}.hn.big{--a:#fffbe0;--b:#ffb52e}.hn.heal{--a:#f3ffe9;--b:#63dd6b}.hn.k-adv{--a:#fffbd2;--b:#ffb300}.hn.k-crit{--a:#ffe9b0;--b:#ff3d1f}.hn.k-res{--a:#e8edf3;--b:#93a3b6}.hn.note{--a:#fff;--b:#9fd3ff;animation-duration:1.1s}.hn.note.k-perf{--a:#fff;--b:#ffd24d}' +
    '.hn small{font-family:var(--f-display,sans-serif);font-style:normal;font-size:max(13px,.4em);line-height:1.25;padding:0 .6em;margin-bottom:.12em;border-radius:99px;background:rgba(31,13,43,.86);animation:hnP .3s cubic-bezier(.2,1.7,.4,1) both}.hn.k-adv small{background:linear-gradient(#ffe27a,#f2a01d);color:#4a2600;box-shadow:0 0 14px #ffc93a}.hn.k-crit small{background:linear-gradient(#ff7a3a,#d6261a);color:#fff;box-shadow:0 0 16px #ff4a1f}.hn.k-res small{background:#56637a;color:#e6edf5}.hn.k-perf small{background:linear-gradient(#b8ffb0,#4fc46a);color:#0c3a1c}' +
    '@keyframes hnG{0%{margin-top:0;opacity:1}12%{margin-top:-6px}68%{margin-top:-14px;opacity:1}100%{margin-top:-34px;opacity:0}}@keyframes hnP{from{transform:scale(2.3) translateY(-20%);opacity:0}55%{opacity:1}to{transform:none;opacity:1}}' +
    '.hw{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-family:var(--f-display,sans-serif);font-size:clamp(17px,2vw,28px);color:#fff3a8;-webkit-text-stroke:.2em #2a1430;paint-order:stroke fill;animation:hwP 1.15s both}.hw.rdy{color:#ffe36b;font-size:clamp(19px,2.4vw,34px)}.hw.ko{color:#ffe36b;-webkit-text-stroke-color:#6b1a10;font-size:clamp(22px,3vw,42px);animation-duration:1.2s}.hw.last{font-size:clamp(26px,3.6vw,54px);animation-duration:1.5s}' +
    '@keyframes hwP{0%{transform:translate(-50%,-50%) scale(2.4);opacity:0}16%{transform:translate(-50%,-50%) scale(.94);opacity:1}24%,72%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-90%) scale(1);opacity:0}}' +
    /* 滿格的氣場：大招可以放了 */
    '.mon .hfa{position:absolute;left:-14%;right:-14%;top:-6%;bottom:-8%;z-index:-1;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(ellipse 50% 46% at 50% 58%,var(--ec,#ffd76a) 0,transparent 100%)}.mon .hfa::before{content:"";position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 60%,var(--ec,#ffd76a) 0 7deg,transparent 7deg 24deg);-webkit-mask:radial-gradient(ellipse 50% 50% at 50% 58%,#000 20%,transparent 98%);mask:radial-gradient(ellipse 50% 50% at 50% 58%,#000 20%,transparent 98%);opacity:.55}.mon.ready:not(.dead) .hfa{opacity:.8;animation:hfa 1.1s ease-in-out infinite alternate}@keyframes hfa{from{transform:scale(.94);opacity:.5}to{transform:scale(1.06);opacity:.9}}' +
    '.mon.el-fire{--ec:#ff8a2e}.mon.el-water{--ec:#4ab8ff}.mon.el-wood{--ec:#9be85a}.mon.el-earth{--ec:#e0a860}.mon.el-elec{--ec:#ffe04a}.mon.el-wind{--ec:#9ff7e0}' +
    '.mon.dead .body{animation-delay:.3s}';
  document.head.appendChild(css);

  window.HitFX = { v: 1, q: q, pref: pref, name: NAME, cols: COL,
    set: function (v) { try { localStorage.setItem(KEY, v); sessionStorage.removeItem(KEY + '-a'); } catch (e) {} auto = null; return q(); },
    next: function () { var o = ['auto', 'hi', 'std', 'lo'], v = o[(o.indexOf(pref()) + 1) % 4]; this.set(v); return v; },
    base: function (b) { if (b) base = b; }, load: function (els) { (els || []).concat('guard').forEach(img); },
    charge: charge, hit: hit, hold: hold, num: num, guard: guard, gauge: gauge, ko: ko };
})();
