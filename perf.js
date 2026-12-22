/* 島上 3D 畫面的效能調整（作者：辛巴王）
 * 放在 three.min.js 後面、島的程式前面。三種畫質（選單裡的「畫質」按鈕切換，存在 sciIsles.perf）：
 *   自動：手機、平板用「流暢」；電腦只做不影響外觀的合併
 *   流暢：減少圓柱、球、圓角的面數，影子改成較省的做法，解析度上限 1.25，畫面靜止時少畫幾格
 *   精緻：完全照原本的畫法（拿來比較）
 * 所有模式（精緻除外）都會在島蓋好後，把「不會動」而且材質相同的零件合併成一個，大量減少繪製次數。 */
(function () {
  'use strict';
  if (typeof THREE === 'undefined') return;
  var MODE = 'auto'; try { MODE = localStorage.getItem('sciIsles.perf') || 'auto'; } catch (e) {}
  var touch = false; try { touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1; } catch (e) {}
  var LOW = MODE === 'lo' || (MODE === 'auto' && touch), ON = MODE !== 'hi';
  var P = window.PERF = { mode: MODE, low: LOW, on: ON, dprCap: LOW ? 1.25 : 2, merged: 0, before: 0, after: 0, walkers: LOW ? 13 : 22 };
  button();
  if (!ON) return;

  /* ---- 1. 面數上限（只在流暢模式） ---- */
  function cap(v, max, min, def) { if (v == null) v = def; return Math.max(min, Math.min(v, max)); }
  function wrap(name, fix) {
    var O = THREE[name]; if (!O) return;
    var W = function () { var a = Array.prototype.slice.call(arguments); fix(a); return Reflect.construct(O, a, new.target || W); };
    W.prototype = O.prototype; Object.setPrototypeOf(W, O);
    THREE[name] = W;
  }
  if (LOW) {
    /* 小東西（人物的手腳、路燈頭）面數再少一點，遠看看不出來 */
    wrap('SphereGeometry', function (a) { var sm = (a[0] || 1) < .16; a[1] = cap(a[1], sm ? 7 : 10, 3, 32); a[2] = cap(a[2], sm ? 5 : 7, 2, 16); });
    wrap('CylinderGeometry', function (a) { var sm = Math.max(a[0] || 1, a[1] || 1) < .16; a[3] = cap(a[3], sm ? 7 : 10, 3, 8); a[4] = cap(a[4], 1, 1, 1); });
    wrap('ConeGeometry', function (a) { a[2] = cap(a[2], 10, 3, 8); a[3] = cap(a[3], 1, 1, 1); });
    wrap('TorusGeometry', function (a) { a[2] = cap(a[2], 6, 3, 8); a[3] = cap(a[3], 20, 3, 6); });
    wrap('CircleGeometry', function (a) { a[1] = cap(a[1], 16, 3, 8); });
    wrap('RingGeometry', function (a) { a[2] = cap(a[2], 16, 3, 8); });
    wrap('ExtrudeGeometry', function (a) {
      var o = Object.assign({}, a[1] || {});
      if (o.bevelEnabled !== false) o.bevelSegments = Math.min(o.bevelSegments == null ? 3 : o.bevelSegments, 1);
      o.curveSegments = Math.min(o.curveSegments == null ? 12 : o.curveSegments, 2);
      a[1] = o;
    });
  }

  /* ---- 2. 繪圖器：解析度上限、靜止時少畫、影子較省 ---- */
  var lastInput = performance.now();
  ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchmove'].forEach(function (ev) { addEventListener(ev, function () { lastInput = performance.now(); }, { passive: true, capture: true }); });
  var ORen = THREE.WebGLRenderer;
  var RW = function (p) {
    var r = Reflect.construct(ORen, [p], new.target || RW);
    var sp = r.setPixelRatio.bind(r), rd = r.render.bind(r), f = 0, sf = 0;
    r.setPixelRatio = function (v) { return sp(Math.min(v, P.dprCap)); };
    r.__setDpr = sp;
    r.render = function (s, c) {
      if (isMain(r)) {
        var div = divisor(); f++;
        if (div > 1 && f % div) return;
        if (LOW && r.shadowMap.enabled) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = (sf++ % 2) === 0; }
      }
      return rd(s, c);
    };
    return r;
  };
  RW.prototype = ORen.prototype; Object.setPrototypeOf(RW, ORen);
  THREE.WebGLRenderer = RW;
  function isMain(r) { try { return typeof renderer !== 'undefined' && renderer === r; } catch (e) { return false; } }
  function busy() {
    try { if (typeof walking !== 'undefined' && walking) return true; } catch (e) {}
    try { if (typeof fwNight !== 'undefined' && fwNight) return true; } catch (e) {}
    try { if (typeof tween !== 'undefined' && tween) return true; } catch (e) {}
    return performance.now() - lastInput < 2500;
  }
  function divisor() {
    if (busy()) return 1;
    var reading = document.body && document.body.classList.contains('reading') && innerWidth < 760;
    if (reading) return LOW ? 4 : 2;     /* 看單元卡片時，後面的島只露出一點點 */
    return LOW ? 2 : 1;                  /* 沒有人碰螢幕：每秒 30 格就夠 */
  }

  /* ---- 3. 島蓋好以後：合併不會動的零件、調整影子 ---- */
  function ready() { try { return typeof scene !== 'undefined' && typeof renderer !== 'undefined' && scene.children.length > 20 && typeof clickables !== 'undefined'; } catch (e) { return false; } }
  var tries = 0;
  (function wait() { if (ready()) return setTimeout(snap, 1800); if (++tries < 160) setTimeout(wait, 250); })();

  var SNAP = null;
  function meshes() { var L = []; scene.traverse(function (o) { if (o.isMesh) L.push(o); }); return L; }
  function snap() { scene.updateMatrixWorld(true); SNAP = new Map(); meshes().forEach(function (m) { SNAP.set(m, m.matrixWorld.elements.slice()); }); setTimeout(merge, 1400); }
  function same(a, b) { for (var i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-6) return false; return true; }
  var DEF_OBR = THREE.Object3D.prototype.onBeforeRender;
  function vis(o) { for (var a = o; a; a = a.parent) { if (!a.visible) return false; if (a.userData && a.userData.keep) return false; } return true; }
  function merge() {
    try {
      scene.updateMatrixWorld(true);
      var CL = new Set(clickables || []), all = meshes(), groups = new Map();
      P.before = all.length;
      var WHY = P.why = {};
      var why = function (k) { WHY[k] = (WHY[k] || 0) + 1; };
      all.forEach(function (m) {
        var s = SNAP.get(m); if (!s) return why('new');
        if (!same(s, m.matrixWorld.elements)) { if (LOW) m.castShadow = false; return why('moving'); }   /* 走來走去的島民、船：手機上不投影子 */
        if (m.isInstancedMesh || m.isSkinnedMesh || m.isPoints || Array.isArray(m.material) || !m.material) return why('type');
        var mt = m.material, g = m.geometry;
        if (mt.transparent || mt.wireframe || m.morphTargetInfluences || m.renderOrder || m.frustumCulled === false) return why('transp');
        if (m.onBeforeRender !== DEF_OBR || !vis(m) || !g || !g.attributes.position || (g.groups && g.groups.length > 1) || g.morphAttributes && Object.keys(g.morphAttributes).length) return why('special');
        if (m.children.length) return why('kids');
        if (m.matrixWorld.determinant() < 0) return why('mirror');
        var root = m.parent; while (root && root !== scene && !CL.has(root) && root.parent !== scene) root = root.parent;
        if (!root) return;
        var A = g.attributes, sig = (A.normal ? 'n' : '') + (A.uv ? 'u' : '') + (A.color ? 'c' : '');
        var key = root.uuid + '|' + mt.uuid + '|' + sig + '|' + (m.castShadow ? 1 : 0) + (m.receiveShadow ? 1 : 0);
        if (!groups.has(key)) groups.set(key, { root: root, mat: mt, sig: sig, cast: m.castShadow, recv: m.receiveShadow, list: [] });
        groups.get(key).list.push(m); why('ok');
      });
      var inv = new THREE.Matrix4(), M4 = new THREE.Matrix4(), made = 0, gone = 0;
      groups.forEach(function (G) {
        if (G.list.length < 2) return why('alone');
        inv.copy(G.root.matrixWorld).invert();
        var parts = [], n = 0;
        G.list.forEach(function (m) {
          var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
          g.applyMatrix4(M4.multiplyMatrices(inv, m.matrixWorld));
          parts.push(g); n += g.attributes.position.count;
        });
        var out = new THREE.BufferGeometry();
        [['position', 3, 1], ['normal', 3, G.sig.indexOf('n') >= 0], ['uv', 2, G.sig.indexOf('u') >= 0], ['color', 3, G.sig.indexOf('c') >= 0]].forEach(function (d) {
          if (!d[2]) return; var arr = new Float32Array(n * d[1]), o = 0;
          parts.forEach(function (g) { var a = g.attributes[d[0]]; var src = a.array; if (a.itemSize !== d[1] || a.isInterleavedBufferAttribute) { for (var i = 0; i < a.count; i++) for (var k = 0; k < d[1]; k++) arr[o + i * d[1] + k] = a.getComponent ? a.getComponent(i, k) : a.array[i * a.itemSize + k]; } else arr.set(src.subarray(0, a.count * d[1]), o); o += a.count * d[1]; });
          out.setAttribute(d[0], new THREE.BufferAttribute(arr, d[1]));
        });
        parts.forEach(function (g) { g.dispose(); });
        out.computeBoundingSphere(); out.computeBoundingBox();
        var mm = new THREE.Mesh(out, G.mat); mm.castShadow = G.cast; mm.receiveShadow = G.recv; mm.name = 'perfMerged';
        if (G.root === scene) scene.add(mm); else G.root.add(mm);
        G.list.forEach(function (m) { if (m.parent) m.parent.remove(m); });
        made++; gone += G.list.length;
      });
      P.merged = gone; P.groups = made; P.after = meshes().length;
      if (LOW) cheapShadows();
    } catch (e) { P.error = String(e); }
  }
  function cheapShadows() {
    renderer.shadowMap.type = THREE.PCFShadowMap;
    scene.traverse(function (o) {
      if (o.isLight && o.castShadow && o.shadow) {
        if (o.shadow.mapSize.x > 1024) { o.shadow.mapSize.set(1024, 1024); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }
      }
      if (o.isMesh && o.castShadow && o.name !== 'perfMerged') {
        var g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
        var s = o.getWorldScale(new THREE.Vector3()), r = g.boundingSphere.radius * Math.max(s.x, s.y, s.z);
        if (r < .12) o.castShadow = false;
      }
    });
    scene.traverse(function (o) { if (o.material && !Array.isArray(o.material)) o.material.needsUpdate = true; });
  }

  /* ---- 4. 太卡時自動降解析度 ---- */
  var frames = 0, t0 = performance.now(), lowered = 0;
  (function watch(now) {
    requestAnimationFrame(watch);
    if (document.hidden) { t0 = now; frames = 0; return; }
    frames++;
    if (now - t0 > 2500) {
      var fps = frames * 1000 / (now - t0); frames = 0; t0 = now; P.fps = Math.round(fps);
      try {
        if (busy() && fps < 40 && typeof renderer !== 'undefined' && renderer.__setDpr) {
          var d = renderer.getPixelRatio();
          if (d > 1.01) { P.dprCap = Math.max(1, d - .25); renderer.__setDpr(P.dprCap); lowered++; }
        }
      } catch (e) {}
    }
  })(performance.now());

  /* ---- 選單裡的「畫質」按鈕 ---- */
  function button() {
    var NAME = { auto: '自動', lo: '流暢', hi: '精緻' }, NEXT = { auto: 'lo', lo: 'hi', hi: 'auto' };
    var put = function () {
      var w = document.getElementById('bWx'); if (!w || document.getElementById('bPerf')) return;
      var b = document.createElement('button'); b.className = 'sbtn'; b.id = 'bPerf'; b.type = 'button';
      var en = window.SCI_LANG === 'en';
      if (en) NAME = { auto: 'Auto', lo: 'Smooth', hi: 'Detailed' };
      b.textContent = (en ? 'Quality: ' : '畫質：') + NAME[MODE] + (MODE === 'auto' ? (en ? (LOW ? ' (Smooth)' : ' (Desktop)') : (LOW ? '（流暢）' : '（電腦）')) : '');
      b.title = window.SCI_LANG === 'en' ? 'Smooth: runs better on phones and tablets. Detailed: full shadows and detail. The island reloads after switching.' : '流暢：手機、平板比較順；精緻：完整的影子和細節。切換後會重新載入這座島';
      b.onclick = function () { try { localStorage.setItem('sciIsles.perf', NEXT[MODE]); } catch (e) {} location.reload(); };
      w.parentNode.insertBefore(b, w.nextSibling);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
  }
})();
