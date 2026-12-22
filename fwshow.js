/* 集滿印章的煙火大會（升級版）。作者：辛巴王
 * 沿用島上原本的煙火粒子（fwStar、fwShell、rocket），加上：
 * - 新花型：五角星、櫻花、漩渦、藍白牡丹、紅金菊、七彩千輪
 * - 每發爆開時中心一道閃光（fw-flash.webp），爆完留下會飄散的煙（fw-smoke.webp）
 * - 重新編排的節目：開場三發 → 造型煙火 → 連發 → 金柳瀑布大結局
 * 這支檔案只在島上頁面載入；找不到島上的煙火程式就什麼都不做。 */
(function () {
  'use strict';
  var BASE = (function () { try { return document.currentScript.src.replace(/[^\/]*$/, ''); } catch (e) { return ''; } })();
  function ready() {
    return typeof THREE !== 'undefined' && typeof scene !== 'undefined' && typeof camera !== 'undefined' &&
      typeof fwStar === 'function' && typeof fwShell === 'function' && typeof rocket === 'function' &&
      typeof fireworks === 'function' && typeof anim !== 'undefined' && typeof HUB !== 'undefined';
  }
  var tries = 0;
  (function wait() { if (ready()) return init(); if (++tries < 120) setTimeout(wait, 250); })();

  function init() {
    var ORIG = fwShell;
    var TL = new THREE.TextureLoader();
    var texFlash = TL.load(BASE + 'fw-flash.webp?v=1'), texSmoke = TL.load(BASE + 'fw-smoke.webp?v=1');
    var sprites = [];   /* {s, t, ttl, kind, vx, vy, vz, grow} */
    var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    var lowEnd = (navigator.hardwareConcurrency || 4) <= 4;

    function sprite(tex, add) {
      var m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false,
        blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: 0 });
      var s = new THREE.Sprite(m); s.renderOrder = add ? 4 : 2; scene.add(s); return s;
    }
    function flash(x, y, z, c, big) {
      var s = sprite(texFlash, true); s.position.set(x, y, z); s.material.color.setRGB(.6 + c[0] * .4, .6 + c[1] * .4, .6 + c[2] * .4);
      sprites.push({ s: s, t: 0, ttl: .55, kind: 'flash', size: big ? 15 : 10 });
    }
    function smoke(x, y, z, c, n) {
      if (reduce) return;
      n = lowEnd ? Math.ceil(n / 2) : n;
      for (var i = 0; i < n; i++) {
        var s = sprite(texSmoke, false), a = Math.random() * 6.283, r = 1 + Math.random() * 3;
        s.position.set(x + Math.cos(a) * r, y + (Math.random() - .5) * 3, z + Math.sin(a) * r);
        s.material.rotation = Math.random() * 6.283;
        s.material.color.setRGB(.35 + c[0] * .25, .32 + c[1] * .22, .36 + c[2] * .25);
        sprites.push({ s: s, t: -.25 - Math.random() * .4, ttl: 5 + Math.random() * 3, kind: 'smoke', size: 4 + Math.random() * 3,
          vx: .35 + Math.random() * .3, vy: .15 + Math.random() * .2, vz: (Math.random() - .5) * .3, spin: (Math.random() - .5) * .25 });
      }
    }
    anim.push(function (T, dt) {
      for (var i = sprites.length - 1; i >= 0; i--) {
        var p = sprites[i]; p.t += dt;
        if (p.t >= p.ttl) { scene.remove(p.s); p.s.material.dispose(); sprites.splice(i, 1); continue; }
        if (p.t < 0) { p.s.material.opacity = 0; continue; }
        var k = p.t / p.ttl;
        if (p.kind === 'flash') {
          p.s.material.opacity = k < .12 ? k / .12 : Math.pow(1 - k, 2.2);
          var z = p.size * (.6 + .6 * Math.sqrt(k)); p.s.scale.set(z, z, 1);
        } else {
          p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
          p.s.material.rotation += p.spin * dt;
          var lit = (typeof nightK !== 'undefined' ? nightK : 1);
          p.s.material.opacity = (k < .15 ? k / .15 : Math.pow(1 - k, 1.4)) * .2 * (.5 + .5 * lit);
          var z2 = p.size * (1 + 1.6 * k); p.s.scale.set(z2, z2, 1);
        }
      }
      runShow(dt);
    });

    /* 鏡頭的左右、上下方向：平面造型（星、櫻花、漩渦）要正對著看的人 */
    function axes() {
      var e = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0),
        u = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      return [e, u];
    }
    function planar(x, y, z, px, py, opt) {   /* px,py 是平面上的速度（往外的方向） */
      var A = axes(), v = A[0].clone().multiplyScalar(px).add(A[1].clone().multiplyScalar(py));
      var f = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 2).multiplyScalar((Math.random() - .5) * .6);
      return fwStar(x, y, z, v.x + f.x, v.y + f.y, v.z + f.z, opt);
    }
    var GOLD = [1, .78, .32], PINK = [1, .42, .66], PINKW = [1, .78, .9], BLUE = [.25, .55, 1], WHITE = [1, 1, 1], VIOLET = [.78, .35, 1], RED = [1, .22, .18];
    var RAINBOW = [[1, .25, .3], [1, .6, .2], [1, .9, .3], [.35, .95, .45], [.3, .7, 1], [.55, .4, 1], [1, .4, .85]];
    function boom(c, soft) {
      try { fwFlash.color.setRGB(c[0], c[1], c[2]); fwFlash.intensity = 6; } catch (e) {}
      try { SFX.boom(!!soft); } catch (e) {}
    }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

    var NEW = {
      /* 五角星：外框亮點＋中心放射 */
      star: function (x, y, z) {
        boom(GOLD); var R = 6.4, r = R * .42, N = 22;
        for (var k = 0; k < 10; k++) {
          var a0 = Math.PI / 2 + k * Math.PI / 5, a1 = Math.PI / 2 + (k + 1) * Math.PI / 5,
            r0 = k % 2 ? r : R, r1 = k % 2 ? R : r;
          for (var j = 0; j < N; j++) {
            var t = j / N, px = (1 - t) * Math.cos(a0) * r0 + t * Math.cos(a1) * r1, py = (1 - t) * Math.sin(a0) * r0 + t * Math.sin(a1) * r1;
            planar(x, y, z, px, py, { c: GOLD, c2: [1, .5, .15], ttl: 2.2, size: .62, drag: 1.5, g: .5, tw: j % 4 ? 0 : 1 });
          }
        }
        for (var i = 0; i < 70; i++) { var a = Math.random() * 6.283, s = Math.random() * 3.2; planar(x, y, z, Math.cos(a) * s, Math.sin(a) * s, { c: [1, .9, .6], ttl: 1.2, size: .4, drag: 1.8, g: .6, trail: .05 }); }
        smoke(x, y, z, GOLD, 5);
      },
      /* 櫻花：五片花瓣（花瓣尖端有缺口），金色花心 */
      sakura: function (x, y, z) {
        boom(PINK); var N = 230;
        for (var i = 0; i < N; i++) {
          var th = i / N * Math.PI * 2, ph = th * 5 / 2,
            petal = Math.abs(Math.sin(ph)), notch = 1 - .2 * Math.exp(-Math.pow(Math.cos(ph), 2) / .008);
          var rr = 6.4 * Math.pow(petal, .5) * notch;
          var rot = Math.PI / 2;
          planar(x, y, z, Math.cos(th + rot) * rr, Math.sin(th + rot) * rr, { c: i % 5 ? PINK : PINKW, c2: [.85, .2, .5], ttl: 2.1, size: .58, drag: 1.5, g: .45 });
        }
        for (var j = 0; j < 90; j++) { var a = Math.random() * 6.283, s = Math.random() * 2.6; planar(x, y, z, Math.cos(a) * s, Math.sin(a) * s, { c: [1, .85, .5], ttl: 1.3, size: .42, drag: 1.6, g: .5, trail: .06 }); }
        smoke(x, y, z, PINK, 5);
      },
      /* 漩渦：十條旋臂，粒子邊飛邊轉 */
      spiral: function (x, y, z) {
        boom(VIOLET); var A = axes(), arms = 10, per = 16;
        for (var a = 0; a < arms; a++) for (var j = 1; j <= per; j++) {
          var t = j / per, th = a / arms * Math.PI * 2 + t * 2.2, sp = 1.2 + t * 5.6;
          var st = planar(x, y, z, Math.cos(th) * sp, Math.sin(th) * sp, { c: j % 3 ? VIOLET : [1, .85, .95], c2: [.45, .15, .8], ttl: 2 + t * .4, size: .4 + t * .25, drag: 1.4, g: .4, trail: j === per ? .03 : 0 });
          st.swirl = 1.6; st.ax = A;
        }
        smoke(x, y, z, VIOLET, 5);
      },
      /* 藍白牡丹：藍色外圈，白色劈啪花心 */
      blue: function (x, y, z) {
        boom(BLUE);
        fwSph(170).forEach(function (d) { var e = 6.2 + .6 * Math.random(); fwStar(x, y, z, d[0] * e, d[1] * e, d[2] * e, { c: BLUE, c2: [.12, .25, .8], ttl: 1.9 + .4 * Math.random(), size: .56, trail: .045 }); });
        fwSph(90).forEach(function (d) { var e = 1.2 + 1.6 * Math.random(); fwStar(x, y, z, d[0] * e, d[1] * e, d[2] * e, { c: WHITE, ttl: .9 + Math.random() * .8, size: .34, g: 1, tw: 2, acc: -Math.random() * .4 }); });
        try { SFX.crackle(); } catch (e) {}
        smoke(x, y, z, BLUE, 4);
      },
      /* 紅金菊：紅、金兩色交錯，拖著長尾巴 */
      redgold: function (x, y, z) {
        boom([1, .5, .25]);
        fwSph(190).forEach(function (d, i) { var e = 6.6 + .8 * Math.random(), c = i % 2 ? RED : GOLD; fwStar(x, y, z, d[0] * e, d[1] * e, d[2] * e, { c: c, c2: i % 2 ? [.6, .05, .05] : [1, .55, .15], ttl: 2.2 + .5 * Math.random(), size: .5, trail: .032, tw: i % 3 ? 0 : 1 }); });
        smoke(x, y, z, [1, .5, .3], 5);
      },
      /* 七彩千輪：每顆星不同顏色，像一顆亮晶晶的球 */
      rainbow: function (x, y, z) {
        boom(WHITE);
        fwSph(240).forEach(function (d) { var e = 6 + .5 * Math.random(); fwStar(x, y, z, d[0] * e, d[1] * e, d[2] * e, { c: pick(RAINBOW), ttl: 1.8 + .5 * Math.random(), size: .62, tw: Math.random() < .3 ? 1 : 0 }); });
        smoke(x, y, z, WHITE, 4);
      },
      /* 金柳瀑布：落得慢、拖得長 */
      goldwillow: function (x, y, z) {
        boom(GOLD, true);
        fwSph(140).forEach(function (d) { var e = 4.8; fwStar(x, y, z, d[0] * e, d[1] * e + 1.4, d[2] * e, { c: [1, .8, .38], c2: [1, .55, .15], ttl: 4.6, size: .4, drag: 2.4, g: 1.1, trail: .028, tw: 1 }); });
        smoke(x, y, z, GOLD, 4);
      }
    };
    /* 漩渦粒子：每一幀把速度往切線方向轉一點 */
    anim.push(function (T, dt) {
      if (typeof FWP === 'undefined') return;
      for (var i = 0; i < FWP.length; i++) {
        var p = FWP[i]; if (!p.swirl) continue;
        var e = p.ax[0], u = p.ax[1], ve = p.vx * e.x + p.vy * e.y + p.vz * e.z, vu = p.vx * u.x + p.vy * u.y + p.vz * u.z,
          c = Math.cos(p.swirl * dt), s = Math.sin(p.swirl * dt), ne = ve * c - vu * s, nu = ve * s + vu * c;
        p.vx += (ne - ve) * e.x + (nu - vu) * u.x; p.vy += (ne - ve) * e.y + (nu - vu) * u.y; p.vz += (ne - ve) * e.z + (nu - vu) * u.z;
      }
    });

    window.fwShell = fwShell = function (t, x, y, z) {
      var c = [1, .85, .6]; try { fwFlash.position.set(x, y, z); } catch (e) {}
      if (NEW[t]) { NEW[t](x, y, z); c = t === 'blue' ? BLUE : t === 'sakura' ? PINK : t === 'spiral' ? VIOLET : GOLD; }
      else { ORIG(t, x, y, z); smoke(x, y, z, [.9, .8, .7], 3); }
      flash(x, y, z, c, t === 'star' || t === 'sakura' || t === 'rainbow');
    };

    /* ---- 節目單：[秒數, 花型, 左右位置 -1~1, 高度] ---- */
    var PROGRAM = [
      [1.0, 'redgold', 0, 9.0], [3.0, 'blue', -.55, 8.0], [4.6, 'goldwillow', .55, 9.5],
      [7.2, 'star', 0, 10.0], [9.8, 'peony', -.7, 7.0], [10.2, 'peony', .7, 7.0],
      [12.0, 'sakura', -.3, 10.0], [14.4, 'heart', .35, 9.5], [16.8, 'spiral', 0, 10.5],
      [19.0, 'rainbow', -.6, 9.0], [19.5, 'henka', .6, 8.0], [20.4, 'crossette', 0, 9.0], [21.2, 'ring', -.4, 10.0], [21.8, 'senrin', .4, 8.5],
      [22.5, 'chrys', -.8, 8.0], [22.9, 'double', .8, 8.0], [23.4, 'blue', 0, 10.0], [23.8, 'redgold', -.5, 9.0], [24.2, 'rainbow', .5, 9.0],
      [26.0, 'goldwillow', -.9, 10.0], [26.2, 'goldwillow', -.45, 10.5], [26.4, 'goldwillow', 0, 11.0], [26.6, 'goldwillow', .45, 10.5], [26.8, 'goldwillow', .9, 10.0],
      [28.4, 'star', -.55, 11.0], [28.4, 'sakura', .55, 11.0], [29.6, 'heart', 0, 12.0]
    ];
    var Q = null, clock = 0;
    function runShow(dt) {
      if (!Q) return; clock += dt;
      while (Q.length && Q[0][0] <= clock) {
        var it = Q.shift(), A = axes()[0], w = 11 * it[2];
        rocket(it[1], HUB.x + A.x * w + (Math.random() - .5) * 1.5, HUB.z + A.z * w + (Math.random() - .5) * 1.5, it[3]);
      }
      if (!Q.length) Q = null;
    }
    function show() {
      try { closeQuest(); } catch (e) {}
      try { if (current >= 0) closeUnit(true); } catch (e) {}
      try { if (!walking) flyTo(new THREE.Vector3(HUB.x, 6.5, HUB.z), new THREE.Vector3(HUB.x + 12, 4.5, HUB.z + 27)); } catch (e) {}
      fwNight = 1; FWQ.length = 0; fwClock = 0;
      var P = PROGRAM;
      if (reduce) P = PROGRAM.filter(function (_, i) { return i % 3 === 0; });
      Q = P.slice(); clock = 0;
      fwNightT = P[P.length - 1][0] + 8;
    }
    /* 顏色更飽和：原本花心會加一大片白色，讓紅、藍、紫都變粉 */
    try {
      fwMat.fragmentShader = "varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-0.5;float r=length(d);float a=smoothstep(0.5,0.0,r);a=pow(a,1.5);float core=smoothstep(0.18,0.0,r);vec3 c=vC*a*1.35+mix(vec3(1.0),vC,0.55)*core*0.5;gl_FragColor=vec4(c,a*vA);}";
      fwMat.needsUpdate = true;
    } catch (e) {}
    window.fireworks = fireworks = show;
    try { onAllStamps = show; } catch (e) {}
    window.FW_SHOW = show;   /* 測試用：在主控台執行 FW_SHOW() */
  }
})();
