/* 星球撞擊實驗室：物理核心（主執行緒與 Worker 共用）
   方法：SPH 流體粒子 + Barnes-Hut 樹狀重力 + 蛙跳積分。內部單位 G=M=R=1（以被模擬的星球為準） */
const G = 6.674e-11, C = 2.998e8, MSUN = 1.989e30;
// kind: rock 岩石行星 / gas 氣體天體 / ns 中子星 / bh 黑洞
const BODIES = {
  moon:  { name: '月球', kind: 'rock', M: 7.342e22, R: 1.7374e6, core: 0.015, Tin: 1300, tex: 0 },
  mercury: { name: '水星', kind: 'rock', M: 3.301e23, R: 2.4397e6, core: 0.68, Tin: 1700, tex: 6 },
  venus: { name: '金星', kind: 'rock', M: 4.867e24, R: 6.0518e6, core: 0.31, Tin: 2600, tex: 7 },
  theia: { name: '忒伊亞', kind: 'rock', M: 6.417e23, R: 3.3895e6, core: 0.24, Tin: 1900, tex: 6 },
  mars:  { name: '火星', kind: 'rock', M: 6.417e23, R: 3.3895e6, core: 0.24,  Tin: 1900, tex: 1 },
  earth: { name: '地球', kind: 'rock', M: 5.972e24, R: 6.371e6,  core: 0.325, Tin: 2600, tex: 2 },
  jupiter:{ name: '木星', kind: 'gas', M: 1.898e27, R: 6.9911e7, n: 1, gam: 2, tex: 3, cool: 1 },
  saturn: { name: '土星', kind: 'gas', M: 5.683e26, R: 5.8232e7, n: 1, gam: 2, tex: 8, cool: 1 },
  uranus: { name: '天王星', kind: 'gas', M: 8.681e25, R: 2.5362e7, n: 1, gam: 2, tex: 9, cool: 1 },
  neptune: { name: '海王星', kind: 'gas', M: 1.024e26, R: 2.4622e7, n: 1, gam: 2, tex: 10, cool: 1 },
  sun:   { name: '太陽', kind: 'gas', M: 1.989e30, R: 6.957e8, n: 3, gam: 5 / 3, tex: 4 },
  europa: { name: '木衛二', kind: 'rock', M: 4.80e22, R: 1.5608e6, core: 0.1, Tin: 900, tex: 11 },
  titan: { name: '土衛六', kind: 'rock', M: 1.345e23, R: 2.5747e6, core: 0.02, Tin: 900, tex: 12 },
  proxb: { name: '比鄰星 b', kind: 'rock', M: 6.4e24, R: 6.6e6, core: 0.32, Tin: 2600, tex: 13 },
  t1e: { name: 'TRAPPIST-1e', kind: 'rock', M: 4.13e24, R: 5.86e6, core: 0.32, Tin: 2400, tex: 13 },
  lhs: { name: 'LHS 1140 b', kind: 'rock', M: 3.344e25, R: 1.1022e7, core: 0.2, Tin: 3000, tex: 14 },
  k218: { name: 'K2-18 b', kind: 'gas', M: 5.154e25, R: 1.6628e7, n: 1, gam: 2, tex: 15, cool: 1 },
  proxima: { name: '比鄰星', kind: 'gas', M: .122 * MSUN, R: .154 * 6.957e8, n: 1.5, gam: 5 / 3, tex: 4, tint: [1, .42, .17, 1] },
  sirius: { name: '天狼星', kind: 'gas', M: 2.06 * MSUN, R: 1.71 * 6.957e8, n: 3, gam: 5 / 3, tex: 4, tint: [.7, .84, 1.05, 1] },
  vega: { name: '織女星', kind: 'gas', M: 2.1 * MSUN, R: 2.6 * 6.957e8, n: 3, gam: 5 / 3, tex: 4, tint: [.78, .88, 1.05, 1] },
  polaris: { name: '北極星', kind: 'gas', M: 5.1 * MSUN, R: 46 * 6.957e8, n: 3, gam: 5 / 3, tex: 4, tint: [1, .9, .68, 1], giant: 1 },
  rigel: { name: '參宿七', kind: 'gas', M: 21 * MSUN, R: 79 * 6.957e8, n: 3, gam: 5 / 3, tex: 4, tint: [.58, .75, 1.1, 1], giant: 1 },
  r136: { name: 'R136a1', kind: 'gas', M: 200 * MSUN, R: 40 * 6.957e8, n: 3, gam: 5 / 3, tex: 4, tint: [.5, .64, 1.15, 1], giant: 1 },
  antares: { name: '心宿二', kind: 'gas', M: 13 * MSUN, R: 680 * 6.957e8, n: 1.5, gam: 5 / 3, tex: 4, tint: [1, .4, .15, 2], giant: 1 },
  betel: { name: '參宿四', kind: 'gas', M: 17.5 * MSUN, R: 764 * 6.957e8, n: 1.5, gam: 5 / 3, tex: 4, tint: [1, .43, .17, 2], giant: 1 },
  woh: { name: 'WOH G64', kind: 'gas', M: 25 * MSUN, R: 1540 * 6.957e8, n: 1.5, gam: 5 / 3, tex: 4, tint: [1, .36, .13, 2], giant: 1 },
  st218: { name: '史蒂文森 2-18', kind: 'gas', M: 25 * MSUN, R: 1840 * 6.957e8, n: 1.5, gam: 5 / 3, tex: 4, tint: [1, .33, .11, 2], giant: 1 },
  ns:    { name: '中子星', kind: 'ns', M: 1.4 * MSUN, R: 1.2e4, n: 1, gam: 2, tex: 5 },
  bh10:  { name: '恆星級黑洞', kind: 'bh', M: 10 * MSUN },
  sgra:  { name: '人馬座 A*', kind: 'bh', M: 4.3e6 * MSUN },
};
for (const k in BODIES) { const b = BODIES[k]; b.key = k; b.rs = 2 * G * b.M / (C * C); if (b.kind === 'bh') b.R = b.rs; }

/* 決定模擬方式。SS 兩顆都用粒子；SA 小星球用粒子、巨大氣體天體用已知的內部密度分布；
   SP 星球對緻密天體（黑洞、中子星）；PP 黑洞對黑洞 */
function plan(ka, kb) {
  const a = BODIES[ka], b = BODIES[kb];
  if (a.kind === 'bh' && b.kind === 'bh') return a.M > b.M ? { mode: 'PP', s: b, o: a } : { mode: 'PP', s: a, o: b };
  if (a.kind === 'bh') return { mode: 'SP', s: b, o: a };
  if (b.kind === 'bh') return { mode: 'SP', s: a, o: b };
  if (a.kind === 'ns' && b.kind !== 'ns') return { mode: 'SP', s: b, o: a };
  if (b.kind === 'ns' && a.kind !== 'ns') return { mode: 'SP', s: a, o: b };
  const [big, sm] = a.M >= b.M ? [a, b] : [b, a];
  const [wide, tiny] = a.R >= b.R ? [a, b] : [b, a]; // 用半徑判斷：紅超巨星可能比較輕，卻大上十倍
  if (tiny.R / wide.R < 0.12 && wide.giant) return { mode: 'SP', s: wide, o: tiny, soft: 1 }; // 小天體掉進巨星：巨星用粒子，小天體當質點
  if (sm.R / big.R < 0.12) return { mode: 'SA', s: sm, o: big };
  return { mode: 'SS', s: big, o: sm };
}

/* Lane-Emden 多方球：回傳質量與密度對半徑的表（總質量 1、半徑 1） */
function polytrope(n) {
  const X = [0], T = [1], D = [0]; let x = 1e-4, t = 1 - x * x / 6, d = -x / 3; const h = 2e-3;
  const f = (x, t, d) => -Math.pow(Math.max(t, 0), n) - 2 * d / x;
  while (t > 0 && x < 20) {
    X.push(x); T.push(t); D.push(d);
    const k1 = d, l1 = f(x, t, d), k2 = d + h / 2 * l1, l2 = f(x + h / 2, t + h / 2 * k1, k2),
      k3 = d + h / 2 * l2, l3 = f(x + h / 2, t + h / 2 * k2, k3), k4 = d + h * l3, l4 = f(x + h, t + h * k3, k4);
    t += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); d += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); x += h;
  }
  const xs = x, ms = -x * x * d, rc = xs * xs * xs / (4 * Math.PI * ms); // 中心密度
  const K = 4 * Math.PI / ((n + 1) * xs * xs) * Math.pow(rc, 1 - 1 / n);
  const N = 400, m = new Float64Array(N + 1), rho = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const q = i / N * xs; let j = Math.min(X.length - 1, Math.max(0, Math.round(q / h)));
    m[i] = i === N ? 1 : Math.min(1, -X[j] * X[j] * D[j] / ms); rho[i] = i === N ? 0 : rc * Math.pow(Math.max(T[j], 0), n);
  }
  return { m, rho, N, K, g: 1 + 1 / n };
}
const lerpT = (T, N, r) => { const q = r * N, i = q | 0; return i >= N ? T[N] : T[i] + (T[i + 1] - T[i]) * (q - i); };

/* 岩石行星：鐵核 + 矽酸鹽地函，用實際體積模量解流體靜力平衡 */
const MAT = [{ r0: 3250, K: 1.3e11, n: 4 }, { r0: 7500, K: 1.5e11, n: 4.5 }];
function rockProfile(b) {
  const S = 300, dm = b.M / S; let f = 1, r;
  const rho = new Float64Array(S), mat = i => (i + .5) / S < b.core ? 1 : 0; r = new Float64Array(S + 1);
  for (let i = 0; i < S; i++) rho[i] = MAT[mat(i)].r0;
  for (let it = 0; it < 400; it++) {
    for (let i = 0; i < S; i++) r[i + 1] = Math.cbrt(r[i] ** 3 + 3 * dm / (4 * Math.PI * rho[i]));
    f *= Math.pow(r[S] / b.R, 0.6);
    let P = 0;
    for (let i = S - 1; i >= 0; i--) {
      const rm = .5 * (r[i] + r[i + 1]) + 1; P += G * (i + .5) * dm * dm / (4 * Math.PI * rm ** 4);
      const q = MAT[mat(i)]; rho[i] += .3 * (f * q.r0 * Math.pow(1 + q.n * P / q.K, 1 / q.n) - rho[i]);
    }
  }
  return { r, S, f, rho };
}

/* 兩體軌道：回傳撞擊前的起始位置。f=接觸速度/逃逸速度，th=撞擊角 */
function orbit(ka, kb, f, thDeg) {
  const p = plan(ka, kb), th = thDeg * Math.PI / 180, s = p.s, o = p.o;
  const U = { M: s.M, R: s.R }; if (p.mode === 'PP') { U.M = s.M + o.M; U.R = G * U.M / (C * C); }
  U.v = Math.sqrt(G * U.M / U.R); U.t = U.R / U.v; U.E = G * U.M * U.M / U.R; U.c = C / U.v; U.rho = U.M / U.R ** 3;
  const mo = o.M / U.M, ms = s.M / U.M, Mt = mo + ms, Ro = o.R / U.R, res = { ...p, U, mo, ms, Mt, Ro, f, th: thDeg };
  if (p.mode === 'PP') {
    const nu = ms * mo; res.nu = nu; const r = nu > .1 ? 10 : 6.6, v = Math.sqrt(r) / (r - 2);
    res.d = r; res.x = [r, 0, 0]; res.v = [-v * Math.cos(th), v * Math.sin(th) * (nu > .1 ? 1 : .985), 0]; res.rate = nu > .1 ? 55 : 30; res.Tapp = 0;
    res.rsS = 2 * ms; res.rsO = 2 * mo; res.vc = v; res.Rp = r / 4; return res;
  }
  const rs = p.mode === 'SP' && o.kind === 'bh' ? Ro : 0; res.rs = rs;
  const rt = Math.cbrt(mo / ms); res.rt = rt;
  let d = 1 + Ro; if (p.mode === 'SP') d = Math.max(rt, 1, rs * 4);
  res.d = d;
  const vesc = Math.sqrt(2 * Mt / (d - rs)); let vc = f * vesc;
  if (p.mode === 'SP' && vc > .9 * U.c) vc = Math.max(vesc, .9 * U.c);
  res.vesc = vesc; res.vc = vc;
  // 從接觸點往回積分
  const acc = (x, y) => { const r = Math.hypot(x, y); const q = r - rs; return -Mt / (q * q * r); };
  let x = d, y = 0, vx = -vc * Math.cos(th), vy = vc * Math.sin(th);
  // 被整顆吞下的情況：先往前走到接近視界處
  if (p.mode === 'SP' && rt < rs * 1.2) for (let i = 0; i < 2e5; i++) {
    const r = Math.hypot(x, y), v = Math.hypot(vx, vy); if (r < rs + 5 * v || x * vx + y * vy > 0) break;
    const h = .002 * r / v, a = acc(x, y); vx += a * x * h / 2; vy += a * y * h / 2; x += vx * h; y += vy * h; const b = acc(x, y); vx += b * x * h / 2; vy += b * y * h / 2;
  }
  const T = p.mode === 'SS' ? 2.2 * Math.sqrt(d ** 3 / Mt) / Math.sqrt(8) * 2 : p.mode === 'SA' ? 2.6 : 2.4; let t = 0; const back = [[x, y]];
  while (t < T) {
    const r = Math.hypot(x, y), v = Math.hypot(vx, vy), h = Math.min(.01 * r / v, T - t + 1e-9), a = acc(x, y);
    vx -= a * x * h / 2; vy -= a * y * h / 2; x -= vx * h; y -= vy * h; const b = acc(x, y); vx -= b * x * h / 2; vy -= b * y * h / 2; t += h; back.push([x, y]);
  }
  // 往前預測路徑（質點近似，只供瞄準線使用）
  res.x = [x, y, 0]; res.v = [vx, vy, 0]; res.Tapp = T; res.path = back.reverse(); res.rate = .85;
  return res;
}

/* 核彈實驗：單一天體，表面引爆。能量小時星球不會變形，只推進時間；能量夠大才用粒子計算 */
function blast(key, E, count, one) {
  const s = BODIES[key], U = { M: s.M, R: s.R }; U.v = Math.sqrt(G * U.M / U.R); U.t = U.R / U.v; U.E = G * U.M * U.M / U.R; U.c = C / U.v; U.rho = U.M / U.R ** 3;
  const n = one ? 1 : Math.min(24, Math.max(1, Math.round(count))), e = E / U.E, live = e > 3e-3, S0 = [Math.cos(-.61) * .985, Math.sin(-.61) * .985, .174], sites = [];
  for (let i = 0; i < n; i++) { // 第一顆在正面，其餘平均分布在整顆星球
    const z = 1 - 2 * i / 24, q = Math.sqrt(Math.max(0, 1 - z * z)), p = i * 2.39996, x = q * Math.cos(p), y = q * Math.sin(p), a = S0, k = 1 / (1 + a[2]); // 把北極轉到 S0
    sites.push([x * (1 - a[0] * a[0] * k) - y * a[0] * a[1] * k + z * a[0], -x * a[0] * a[1] * k + y * (1 - a[1] * a[1] * k) + z * a[1], -x * a[0] - y * a[1] + z * a[2]]); }
  return { mode: 'NB', s, o: s, U, ms: 1, mo: 0, Mt: 1, Ro: 0, d: 1, rs: 0, rt: 0, x: [0, 0, 0], v: [0, 0, 0], vc: 0, vesc: Math.SQRT2, f: 1, th: 0, rate: .85, E, e, live, count, one: !!one, sites, Tf: 2.2, gap: live ? .4 / n : .07, bind: 3 / (5 - (s.n || 0)) * U.E };
}

/* 編譯核心（core.c → core.wasm）；不支援時自動改用下面的 JavaScript 版本 */
const CACHE = new Map(); let wasm = null, EVERY = 5; const loadCore = b => { try { wasm = new WebAssembly.Module(b); return true; } catch { wasm = null; return false; } };

class Sim {
  constructor(ka, kb, f, th, N, progress) {
    const o = this.o = ka.nuke ? blast(ka.nuke, ka.E, ka.count, ka.one) : orbit(ka, kb, f, th); this.mode = o.mode; this.U = o.U; this.t = 0; this.n = 0; this.steps = 0;
    this.eaten = 0; this.flash = 0; this.maxT = 0; this.contactT = null; this.vHit = 0; this.done = false; this.Eheat = 0; this.trail = [];
    this.pt = null; this.big = null; this.wave = [];
    if (this.mode === 'PP') return this.initPP();
    this.alloc(N);
    const U = this.U, fO = o.mo / o.Mt, fS = o.ms / o.Mt; // 質心座標
    const place = (b, i0, n, pos, vel, id, bi) => { this.build(b, i0, n, id, bi, progress); for (let i = i0; i < i0 + n; i++) for (let k = 0; k < 3; k++) { this.x[3 * i + k] += pos[k]; this.v[3 * i + k] = vel[k]; } };
    this.bodies = [];
    if (this.mode === 'NB') { if (!o.live) N = 600; place(o.s, 0, N, [0, 0, 0], [0, 0, 0], 0, 0); this.n = N; this.fired = 0; this.sep = 1; this.vrel = 0; }
    else if (this.mode === 'SS') {
      const n2 = Math.round(N * Math.max(.17, fO)), n1 = N - n2;
      place(o.s, 0, n1, o.x.map(q => q * -fO), o.v.map(q => q * -fO), 0, 0);
      place(o.o, n1, n2, o.x.map(q => q * fS), o.v.map(q => q * fS), 1, 1); this.n = N;
    } else {
      place(o.s, 0, N, o.x, o.v, 0, 0); this.n = N;
      if (this.mode === 'SA') { this.big = polytrope(o.o.n); this.bigR = o.Ro; this.bigM = o.mo; }
      else {
        // 重力半徑太小無法解析時，用吸積半徑代表「落入緻密天體附近」
        const res = o.rs > .05 * o.d; this.pt = { x: [0, 0, 0], v: [0, 0, 0], M: o.mo, rs: res ? o.rs : 0, eps: res ? 0 : o.soft ? Math.max(.05, o.Ro, .1 * Math.cbrt(Math.max(0, o.mo - .5))) : .04 * o.d, sink: o.soft ? 0 : res ? Math.min(1.5 * o.rs, Math.max(1.05 * o.rs, .6 * o.d)) : .1 * o.d };
        if (o.mo < 1e3) for (let k = 0; k < 3; k++) { this.pt.x[k] = -o.x[k] * fS; this.pt.v[k] = -o.v[k] * fS; for (let i = 0; i < N; i++) { this.x[3 * i + k] -= o.x[k] * fS; this.v[3 * i + k] -= o.v[k] * fS; } }
      }
    }
    this.E0 = .5 * o.ms * o.mo / o.Mt * o.vc ** 2;
    this.forces(); this.dt = this.step_dt();
  }
  alloc(N) {
    if (wasm) return this.allocW(N);
    const F = Float64Array; for (const k of ['x', 'v', 'a', 'x0', 'nm']) this[k] = new F(3 * N);
    for (const k of ['m', 'h', 'rho', 'u', 'du', 'P', 'Pt', 'cs', 'K', 'r0', 'gm', 'en', 'hm', 'bal', 'uT', 'pot', 'nn']) this[k] = new F(N);
    this.id = new Uint8Array(N); this.mat = new Uint8Array(N); this.alive = new Uint8Array(N).fill(1); this.exposed = new Float32Array(N);
    this.pi = new Int32Array(N * 60); this.pj = new Int32Array(N * 60); this.np = 0;
    const Q = N * 3 + 64; this.ch = new Int32Array(Q * 8); this.nx = new F(Q * 4); this.nc = new F(Q * 4); this.nh = new F(Q); this.next = new Int32Array(N); this.stack = new Int32Array(4096);
  }
  allocW(N) { // 編譯核心：陣列直接放在 WebAssembly 記憶體
    const e = new WebAssembly.Instance(wasm).exports, q = e.setup(N), t = new Uint32Array(e.memory.buffer, q, 22).slice(), F = Float64Array, M = e.memory.buffer; this.W = e; ['x', 'v', 'a', 'nm'].forEach((k, i) => { this[k] = new F(M, t[i], 3 * N); }); ['m', 'h', 'rho', 'u', 'du', 'P', 'Pt', 'cs', 'K', 'r0', 'gm', 'en', 'hm', 'bal', 'pot', 'nn'].forEach((k, i) => { this[k] = new F(M, t[i + 4], N); });
    this.alive = new Uint8Array(M, t[20], N).fill(1); this.wo = new F(M, t[21], 4); this.x0 = new F(3 * N); this.uT = new F(N); this.id = new Uint8Array(N); this.mat = new Uint8Array(N); this.exposed = new Float32Array(N);
  }
  build(b, i0, n, id, bi, progress) {
    const key = [b.key, n, this.U.M, this.U.R, !!this.W].join(), hit = CACHE.get(key), A3 = ['x', 'x0'], A1 = ['h', 'rho', 'u', 'uT', 'm', 'K', 'r0', 'gm', 'en', 'hm', 'mat'];
    if (hit) { for (const k of A3) this[k].set(hit[k], 3 * i0); for (const k of A1) this[k].set(hit[k], i0); this.id.fill(id, i0, i0 + n); this.bodies.push({ ...hit.B, i0, c: [0, 0, 0], v: [0, 0, 0] }); return; } // 同一顆星球做過就直接沿用
    const U = this.U, mu = b.M / U.M, Ru = b.R / U.R, m = mu / n, uu = U.v * U.v; let rOf, uOf, prof;
    if (b.kind === 'rock') {
      const p = rockProfile(b);
      rOf = q => { const s = Math.min(p.S - 1, q * p.S | 0); return (p.r[s] + (p.r[s + 1] - p.r[s]) * (q * p.S - s)) / U.R; };
      for (let i = 0; i < n; i++) {
        const q = (i + .5) / n, k = i0 + i, c = q < b.core ? 1 : 0, M = MAT[c]; this.mat[k] = c;
        this.r0[k] = p.f * M.r0 / U.rho; this.K[k] = M.K / (U.rho * uu); this.en[k] = M.n; this.gm[k] = .4;
        const rr = rOf(q) / Ru, T = rr > .9 ? 300 : b.Tin * (1 + .7 * (1 - rr)); this.u[k] = 1000 * T / uu; this.rho[k] = p.rho[Math.min(p.S - 1, q * p.S | 0)] / U.rho;
      }
    } else {
      const p = polytrope(b.n), dens = mu / Ru ** 3, es = mu / Ru; prof = p;
      rOf = q => { let lo = 0, hi = p.N; while (hi - lo > 1) { const c = lo + hi >> 1; p.m[c] < q ? lo = c : hi = c; } const w = (q - p.m[lo]) / (p.m[hi] - p.m[lo] || 1); return Ru * (lo + w) / p.N; };
      for (let i = 0; i < n; i++) { const r = rOf((i + .5) / n) / Ru, d = Math.max(lerpT(p.rho, p.N, r), 1e-4), k = i0 + i; this.rho[k] = d * dens; this.gm[k] = b.gam - 1; this.u[k] = p.K * Math.pow(d, p.g - 1) / (b.gam - 1) * es; this.K[k] = 0; this.r0[k] = 0; this.mat[k] = b.kind === 'ns' ? 3 : 2; }
    }
    // 一層一層的球殼（費波那契分布）
    let i = 0, seed = 7 + id * 13; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    while (i < n) {
      const r = rOf((i + .5) / n), sp = Math.cbrt(m / this.rho[i0 + i]); let c = Math.max(1, Math.round(4 * Math.PI * r * r / (sp * sp))); if (i === 0) c = 1; c = Math.min(c, n - i); if (n - i - c < c * .35) c = n - i;
      const rm = rOf((i + c / 2) / n) * (i === 0 ? 0 : 1), a = rnd() * 6.283, ct = 2 * rnd() - 1, st = Math.sqrt(1 - ct * ct), ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < c; j++) {
        const z = 1 - 2 * (j + .5) / c, q = Math.sqrt(1 - z * z), ph = j * 2.399963; let X = q * Math.cos(ph), Y = q * Math.sin(ph), Z = z, k = 3 * (i0 + i + j);
        const Y2 = ct * Y - st * Z, Z2 = st * Y + ct * Z; this.x[k] = rm * (ca * X - sa * Y2); this.x[k + 1] = rm * (sa * X + ca * Y2); this.x[k + 2] = rm * Z2;
      }
      i += c;
    }
    const u0 = this.u.slice(i0, i0 + n); this.uT.set(u0, i0); const A0 = u0.map((q, k) => q / Math.pow(this.rho[i0 + k], this.gm[i0 + k]));
    for (let k = i0; k < i0 + n; k++) { this.m[k] = m; this.id[k] = id; this.h[k] = 1.25 * Math.cbrt(m / this.rho[k]); }
    const h0 = 1.25 * Math.cbrt(m / (mu / (4.19 * Ru ** 3))); for (let k = i0; k < i0 + n; k++) { this.hm[k] = 2.6 * h0; this.h[k] = Math.min(this.h[k], this.hm[k]); }
    // 單獨鬆弛到流體靜力平衡
    const S = { x: this.x, v: this.v, a: this.a }; this.lo = i0; this.n = i0 + n; const keep = [this.pt, this.big]; this.pt = this.big = null; this.relaxing = true;
    this.forces(); const R = this.W ? 300 : 110;
    for (let s = 0; s < R; s++) {
      const dt = this.step_dt(); const damp = s < R * .4 ? .97 : s < R * .8 ? .94 : .8;
      for (let k = 3 * i0; k < 3 * (i0 + n); k++) { this.v[k] = (this.v[k] + this.a[k] * dt) * damp; this.x[k] += this.v[k] * dt; }
      this.forces(); for (let k = i0; k < i0 + n; k++) this.u[k] = b.kind === 'rock' ? u0[k - i0] : A0[k - i0] * Math.pow(this.rho[k], this.gm[k]); // 氣體保持熵不變（固定溫度會塌縮）
      if (progress && s % 10 === 0) progress((bi + s / R) / (this.mode === 'SS' ? 2 : 1));
    }
    this.relaxing = false;[this.pt, this.big] = keep; this.lo = 0; this.af = null;
    let c = [0, 0, 0]; for (let k = i0; k < i0 + n; k++) for (let j = 0; j < 3; j++) c[j] += this.x[3 * k + j] / n;
    const rr = []; for (let k = i0; k < i0 + n; k++) { let q = 0; for (let j = 0; j < 3; j++) { this.x[3 * k + j] -= c[j]; this.v[3 * k + j] = 0; q += this.x[3 * k + j] ** 2; } rr.push(Math.sqrt(q)); }
    rr.sort((a, b) => a - b); const Re = b.kind === 'rock' ? rr[Math.floor(n * .97)] + .25 * Math.cbrt(4.19 * Ru ** 3 / n) : Ru;
    for (let k = 3 * i0; k < 3 * (i0 + n); k++) this.x0[k] = this.x[k] / Re;
    this.bodies.push({ key: b.key, tex: b.tex, kind: b.kind, R: Ru, Re, M: mu, i0, n, intact: 1, c: [0, 0, 0], v: [0, 0, 0], uref: u0[Math.floor(n * .9)] }); { const o = { B: this.bodies[this.bodies.length - 1] }; for (const k of A3) o[k] = this[k].slice(3 * i0, 3 * (i0 + n)); for (const k of A1) o[k] = this[k].slice(i0, i0 + n); if (CACHE.size > 16) CACHE.clear(); CACHE.set(key, o); }
  }
  tree() {
    const { x, m, h, ch, nx, nc, nh, next, alive } = this, n = this.n, lo = this.lo || 0; let a = [1e30, 1e30, 1e30], b = [-1e30, -1e30, -1e30];
    for (let i = lo; i < n; i++) if (alive[i]) for (let k = 0; k < 3; k++) { const q = x[3 * i + k]; if (q < a[k]) a[k] = q; if (q > b[k]) b[k] = q; }
    const hf = Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2], 1e-9) * .5001; let nn = 1; ch.fill(-1, 0, 8); nx[0] = (a[0] + b[0]) / 2; nx[1] = (a[1] + b[1]) / 2; nx[2] = (a[2] + b[2]) / 2; nx[3] = hf;
    const cap = nh.length - 2;
    for (let i = lo; i < n; i++) {
      if (!alive[i]) continue; next[i] = -1; const X = x[3 * i], Y = x[3 * i + 1], Z = x[3 * i + 2]; let q = 0, dep = 0;
      for (; ;) {
        const o = (X > nx[4 * q] ? 1 : 0) | (Y > nx[4 * q + 1] ? 2 : 0) | (Z > nx[4 * q + 2] ? 4 : 0), s = 8 * q + o, c = ch[s];
        if (c === -1) { ch[s] = -2 - i; break; }
        if (c >= 0) { q = c; dep++; continue; }
        const j = -2 - c; if (dep > 38 || nn >= cap) { next[i] = next[j]; next[j] = i; break; }
        const w = nx[4 * q + 3] / 2, N = nn++; ch.fill(-1, 8 * N, 8 * N + 8); nx[4 * N] = nx[4 * q] + (o & 1 ? w : -w); nx[4 * N + 1] = nx[4 * q + 1] + (o & 2 ? w : -w); nx[4 * N + 2] = nx[4 * q + 2] + (o & 4 ? w : -w); nx[4 * N + 3] = w; ch[s] = N;
        const oj = (x[3 * j] > nx[4 * N] ? 1 : 0) | (x[3 * j + 1] > nx[4 * N + 1] ? 2 : 0) | (x[3 * j + 2] > nx[4 * N + 2] ? 4 : 0); ch[8 * N + oj] = c; q = N; dep++;
      }
    }
    for (let q = nn - 1; q >= 0; q--) {
      let M = 0, cx = 0, cy = 0, cz = 0, H = 0;
      for (let s = 8 * q; s < 8 * q + 8; s++) {
        const c = ch[s]; if (c === -1) continue;
        if (c >= 0) { const w = nc[4 * c + 3]; M += w; cx += w * nc[4 * c]; cy += w * nc[4 * c + 1]; cz += w * nc[4 * c + 2]; if (nh[c] > H) H = nh[c]; }
        else for (let j = -2 - c; j >= 0; j = next[j]) { const w = m[j]; M += w; cx += w * x[3 * j]; cy += w * x[3 * j + 1]; cz += w * x[3 * j + 2]; if (h[j] > H) H = h[j]; }
      }
      nc[4 * q] = cx / M; nc[4 * q + 1] = cy / M; nc[4 * q + 2] = cz / M; nc[4 * q + 3] = M; nh[q] = H;
    }
  }
  forces() { // 每步都重算，否則重力方向會落後，角動量就不守恆
    if (this.W) { this.W.forces(this.lo || 0, this.n, .8, this.t, this.fresh ? 1 : this.relaxing ? 3 : EVERY); this.mu = this.wo[0]; this.hmin = this.wo[1]; } else { this.walk(); this.pairs(); }
    this.ext();
  }
  ext() { if (this.relaxing) return; if (this.big) this.bigForce(); if (this.pt) this.ptForce(); }
  walk() {
    this.tree(); if (!this.af) this.af = new Float64Array(this.x.length);
    const { x, v, a, m, h, ch, nx, nc, nh, next, alive, stack, rho, u, du, P, Pt, cs, K, r0, gm, en, hm, bal, nm, pot, nn, af } = this, n = this.n, lo = this.lo || 0, th2 = .5; let np = 0;
    for (let i = lo; i < n; i++) {
      if (!alive[i]) continue; const X = x[3 * i], Y = x[3 * i + 1], Z = x[3 * i + 2], hi = h[i]; let ax = 0, ay = 0, az = 0, sp = 0, ph = 0; stack[sp++] = 0;
      if (np + 3000 > this.pi.length) { const g = s => { const q = new Int32Array(s.length * 2); q.set(s); return q; }; this.pi = g(this.pi); this.pj = g(this.pj); }
      const pi = this.pi, pj = this.pj, lim = pi.length;
      while (sp) {
        const q = stack[--sp], w = nx[4 * q + 3]; const dx = nc[4 * q] - X, dy = nc[4 * q + 1] - Y, dz = nc[4 * q + 2] - Z, d2 = dx * dx + dy * dy + dz * dz;
        if (4 * w * w < th2 * d2) {
          const bx = Math.max(Math.abs(X - nx[4 * q]) - w, 0), by = Math.max(Math.abs(Y - nx[4 * q + 1]) - w, 0), bz = Math.max(Math.abs(Z - nx[4 * q + 2]) - w, 0), H = 2.4 * Math.max(hi, nh[q]);
          if (bx * bx + by * by + bz * bz > H * H) { const r = 1 / Math.sqrt(d2), f = nc[4 * q + 3] * r * r * r; ax += f * dx; ay += f * dy; az += f * dz; ph -= nc[4 * q + 3] * r; continue; }
        }
        for (let s = 8 * q; s < 8 * q + 8; s++) {
          const c = ch[s]; if (c === -1) continue; if (c >= 0) { stack[sp++] = c; continue; }
          for (let j = -2 - c; j >= 0; j = next[j]) {
            if (j === i) continue; const ex = x[3 * j] - X, ey = x[3 * j + 1] - Y, ez = x[3 * j + 2] - Z, r2 = ex * ex + ey * ey + ez * ez, H = .5 * (hi + h[j]), e = r2 + .3 * H * H, ri = 1 / Math.sqrt(e), f = m[j] * ri * ri * ri;
            ph -= m[j] * ri; if (r2 < 5.76 * H * H) { if (j > i && np < lim) { pi[np] = i; pj[np++] = j; } } else { ax += f * ex; ay += f * ey; az += f * ez; }
          }
        }
      }
      af[3 * i] = ax; af[3 * i + 1] = ay; af[3 * i + 2] = az; pot[i] = ph;
    }
    this.np = np;
  }
  pairs() {
    const { x, v, a, m, h, alive, rho, u, du, P, Pt, cs, K, r0, gm, en, hm, bal, nm, nn, af } = this, n = this.n, lo = this.lo || 0, np = this.np; a.set(af);
    const pi = this.pi, pj = this.pj, S3 = 1 / Math.PI;
    for (let i = lo; i < n; i++) { rho[i] = m[i] * S3 / h[i] ** 3; du[i] = 0; nm[3 * i] = nm[3 * i + 1] = nm[3 * i + 2] = 0; bal[i] = 0; nn[i] = 0; }
    if (!this.pw || this.pw.length < pi.length) { this.pw = new Float64Array(pi.length); this.cv = new Float64Array(3 * this.x.length); this.dv = new Float64Array(this.m.length); }
    const pw = this.pw, cv = this.cv, dv = this.dv; cv.fill(0); dv.fill(0);
    for (let p = 0; p < np; p++) {
      const i = pi[p], j = pj[p], dx = x[3 * i] - x[3 * j], dy = x[3 * i + 1] - x[3 * j + 1], dz = x[3 * i + 2] - x[3 * j + 2], r = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12, H = .5 * (h[i] + h[j]), q = r / H, s = S3 / (H * H * H);
      if (!(alive[i] & alive[j])) { pw[p] = 0; continue; } const e = 1 / Math.sqrt(r * r + .3 * H * H), g = e * e * e, gi = m[j] * g, gj = m[i] * g; a[3 * i] -= gi * dx; a[3 * i + 1] -= gi * dy; a[3 * i + 2] -= gi * dz; a[3 * j] += gj * dx; a[3 * j + 1] += gj * dy; a[3 * j + 2] += gj * dz;
      if (q >= 2) { pw[p] = 0; continue; } let W, D; if (q < 1) { W = s * (1 - 1.5 * q * q + .75 * q * q * q); D = s / H * (-3 * q + 2.25 * q * q); } else { const t = 2 - q; W = s * .25 * t * t * t; D = -s / H * .75 * t * t; }
      rho[i] += m[j] * W; rho[j] += m[i] * W; D /= r; pw[p] = D; nn[i]++; nn[j]++;
      const vx = v[3 * i] - v[3 * j], vy = v[3 * i + 1] - v[3 * j + 1], vz = v[3 * i + 2] - v[3 * j + 2], vr = (vx * dx + vy * dy + vz * dz) * D; dv[i] -= m[j] * vr; dv[j] -= m[i] * vr;
      const cx = (vy * dz - vz * dy) * D, cy = (vz * dx - vx * dz) * D, cz = (vx * dy - vy * dx) * D; cv[3 * i] += m[j] * cx; cv[3 * i + 1] += m[j] * cy; cv[3 * i + 2] += m[j] * cz; cv[3 * j] += m[i] * cx; cv[3 * j + 1] += m[i] * cy; cv[3 * j + 2] += m[i] * cz;
      const wi = m[j] * D, wj = m[i] * D; nm[3 * i] += wi * dx; nm[3 * i + 1] += wi * dy; nm[3 * i + 2] += wi * dz; nm[3 * j] -= wj * dx; nm[3 * j + 1] -= wj * dy; nm[3 * j + 2] -= wj * dz;
    }
    for (let i = lo; i < n; i++) {
      const R = rho[i]; Pt[i] = gm[i] * R * (K[i] > 0 ? u[i] * u[i] / (u[i] + .06 * K[i] / r0[i]) : u[i]); // 岩石沒熱到氣化前是凝聚態，不像氣體往外推
      if (K[i] > 0) { const q = R / r0[i]; let c2 = .1 * K[i] / r0[i], pc = 0; if (q > 1) { const z = Math.pow(q, en[i] - 1); pc = K[i] / en[i] * (z * q - 1); c2 = K[i] / r0[i] * z; } P[i] = pc + Pt[i]; cs[i] = Math.sqrt(c2 + gm[i] * (gm[i] + 1) * u[i]); }
      else { P[i] = Pt[i]; cs[i] = Math.sqrt(gm[i] * (gm[i] + 1) * Math.max(u[i], 0)); }
      const D = Math.abs(dv[i]) / R, c = Math.sqrt(cv[3 * i] ** 2 + cv[3 * i + 1] ** 2 + cv[3 * i + 2] ** 2) / R; bal[i] = D / (D + c + 1e-4 * cs[i] / h[i]);
    }
    let mu = 0;
    for (let p = 0; p < np; p++) {
      const D = pw[p]; if (D === 0) continue; const i = pi[p], j = pj[p], dx = x[3 * i] - x[3 * j], dy = x[3 * i + 1] - x[3 * j + 1], dz = x[3 * i + 2] - x[3 * j + 2], vd = (v[3 * i] - v[3 * j]) * dx + (v[3 * i + 1] - v[3 * j + 1]) * dy + (v[3 * i + 2] - v[3 * j + 2]) * dz;
      const pa = P[i] / (rho[i] * rho[i]), pb = P[j] / (rho[j] * rho[j]); let vis = 0;
      if (vd < 0) { const H = .5 * (h[i] + h[j]), z = H * vd / (dx * dx + dy * dy + dz * dz + .01 * H * H); if (-z > mu) mu = -z; vis = (-1.2 * .5 * (cs[i] + cs[j]) * z + 2.4 * z * z) / (.5 * (rho[i] + rho[j])) * .5 * (bal[i] + bal[j]); }
      const f = (pa + pb + vis) * D, fi = m[j] * f, fj = m[i] * f; a[3 * i] -= fi * dx; a[3 * i + 1] -= fi * dy; a[3 * i + 2] -= fi * dz; a[3 * j] += fj * dx; a[3 * j + 1] += fj * dy; a[3 * j + 2] += fj * dz;
      const w = vd * D; du[i] += m[j] * w * (P[i] / (rho[i] * rho[i]) + .5 * vis); du[j] += m[i] * w * (P[j] / (rho[j] * rho[j]) + .5 * vis);
    }
    this.mu = mu; let hs = 1e9;
    for (let i = lo; i < n; i++) { const q = Math.min(hm[i], .7 * h[i] + .3 * 1.25 * Math.cbrt(m[i] / rho[i])); h[i] = q; if (q < hs) hs = q; } this.hmin = hs;
  }
  bigForce() { // 巨大氣體天體：內部質量分布的重力＋浮力
    const { x, a, big, alive, rho, exposed } = this, R = this.bigR, M = this.bigM, n = this.n, D = M / R ** 3;
    for (let i = 0; i < n; i++) { const X = x[3 * i], Y = x[3 * i + 1], Z = x[3 * i + 2], r = Math.sqrt(X * X + Y * Y + Z * Z) + 1e-9, q = r / R; let g = M / (r * r * r); if (q < 1) g *= lerpT(big.m, big.N, q) * Math.max(0, 1 - lerpT(big.rho, big.N, q) * D / rho[i]); a[3 * i] -= g * X; a[3 * i + 1] -= g * Y; a[3 * i + 2] -= g * Z; }
  }
  drag(dt) { // 牛頓流衝壓：只有迎風面的粒子承受 ρv²，產生壓扁與剝離
    const { x, v, m, h, u, big, rho } = this, n = this.n, R = this.bigR, D = this.bigM / R ** 3, B = this.bodies[0]; let c = [0, 0, 0], w = [0, 0, 0];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { c[k] += x[3 * i + k] / n; w[k] += v[3 * i + k] / n; }
    const V = Math.hypot(...w); const e = w.map(q => q / (V + 1e-9)); let f = Math.abs(e[2]) < .9 ? [e[1], -e[0], 0] : [0, e[2], -e[1]]; const fl = Math.hypot(...f); f = f.map(q => q / fl); const g = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const S = 64, cell = Math.cbrt(4.19 / n) * 1.15; if (!this.gz) { this.gz = new Float64Array(S * S); this.gi = new Int32Array(S * S); } this.gz.fill(-1e30); this.gi.fill(-1); const ex = this.exposed; ex.fill(0); let E = 0;
    const push = i => {
      const X = x[3 * i], Y = x[3 * i + 1], Z = x[3 * i + 2], q = Math.sqrt(X * X + Y * Y + Z * Z) / R; if (q >= 1) return; const rb = Math.max(lerpT(big.rho, big.N, q) * D, 1e-7), vx = v[3 * i], vy = v[3 * i + 1], vz = v[3 * i + 2], s = Math.sqrt(vx * vx + vy * vy + vz * vz);
      const k = 1 / (1 + rb * s * cell * cell / m[i] * dt); v[3 * i] *= k; v[3 * i + 1] *= k; v[3 * i + 2] *= k; const dE = .5 * m[i] * s * s * (1 - k * k); E += dE; u[i] += Math.min(.06 * dE / m[i], .5 * u[i] + .1); ex[i] = 1;
    };
    for (let i = 0; i < n; i++) {
      const dx = x[3 * i] - c[0], dy = x[3 * i + 1] - c[1], dz = x[3 * i + 2] - c[2], a = Math.floor((dx * f[0] + dy * f[1] + dz * f[2]) / cell + S / 2), b = Math.floor((dx * g[0] + dy * g[1] + dz * g[2]) / cell + S / 2), z = dx * e[0] + dy * e[1] + dz * e[2];
      if (a < 0 || b < 0 || a >= S || b >= S) { push(i); continue; } const q = a * S + b; if (z > this.gz[q]) { this.gz[q] = z; this.gi[q] = i; }
    }
    for (let q = 0; q < S * S; q++) if (this.gi[q] >= 0) push(this.gi[q]); this.Eheat += E; return V;
  }
  ptForce() { // 緻密天體：黑洞用 Paczyński–Wiita 偽牛頓位勢（重現最內穩定軌道與捕獲）
    const { x, a, m, alive, pt } = this, n = this.n; let bx = 0, by = 0, bz = 0; pt.rmin = 1e30;
    for (let i = 0; i < n; i++) {
      if (!alive[i]) continue; const X = x[3 * i] - pt.x[0], Y = x[3 * i + 1] - pt.x[1], Z = x[3 * i + 2] - pt.x[2], r = Math.sqrt(X * X + Y * Y + Z * Z + pt.eps * pt.eps), q = Math.max(r - pt.rs, .02 * r); if (r < pt.rmin) pt.rmin = r; const g = 1 / (q * q * r);
      a[3 * i] -= pt.M * g * X; a[3 * i + 1] -= pt.M * g * Y; a[3 * i + 2] -= pt.M * g * Z; bx += m[i] * g * X; by += m[i] * g * Y; bz += m[i] * g * Z;
    } pt.a = [bx, by, bz];
  }
  step_dt() {
    const { h, cs, a, alive } = this; let d = .03; const mu = this.mu * 1.2;
    for (let i = this.lo || 0; i < this.n; i++) { if (!alive[i]) continue; const q = .3 * h[i] / (cs[i] + mu + 1e-9); if (q < d) d = q; if (!this.pt && !this.big) { const g = Math.sqrt(a[3 * i] ** 2 + a[3 * i + 1] ** 2 + a[3 * i + 2] ** 2), w = .25 * Math.sqrt(h[i] / (g + 1e-9)); if (w < d) d = w; } }
    if (this.pt) { const r = Math.max(this.pt.rmin, this.pt.sink), q = r - this.pt.rs; d = Math.min(d, (this.o.soft ? .12 : .07) * Math.sqrt(q * q * r / this.pt.M)); }
    if (this.big) { const B = this.bodies[0], s = Math.hypot(...B.v) || Math.hypot(...this.o.v); const r = Math.hypot(...(B.t ? B.c : this.o.x)); if (r < this.bigR * 1.06) d = Math.min(d, .3 / s); }
    return Math.max(d, 2e-5);
  }
  elastic(s) { // 岩石被壓縮時存的彈性能，由密度直接算；其餘的功才變成熱，總能量因此守恆
    const { u, rho, K, r0, en } = this, eo = this.eo || (this.eo = new Float64Array(this.n));
    for (let i = 0; i < this.n; i++) if (K[i] > 0) { const q = rho[i] / r0[i]; let e = 0; if (q > 1) { let z = q * q * q; if (en[i] > 4.2) z *= Math.sqrt(q); e = K[i] / (en[i] * r0[i]) * ((z - 1) / (en[i] - 1) + 1 / q - 1); } if (s < 0) eo[i] = e; else u[i] = Math.max(u[i] + eo[i] - e, .2 * u[i]); }
  }
  cruise() { // 還沒靠近時兩顆星幾乎不變形：整顆平移、只算兩體軌道，省下全部氣體計算
    const o = this.o; if (this.mode !== 'SS' && !o.soft) { this.cr = 0; return false; }
    if (!this.cr) { const s = this.mode === 'SS' ? 1 : -1; this.cr = { r: o.x.map(q => q * s), v: o.v.map(q => q * s) }; }
    const { r, v } = this.cr, lim = this.mode === 'SS' ? 1.3 * o.d : 1.5 * Math.max(1, o.rt), R0 = Math.hypot(...r);
    if (R0 < lim) { this.cr = 0; this.fresh = 1; this.forces(); this.fresh = 0; this.ao = null; this.dt = Math.min(this.step_dt(), .01); return false; }
    const dt = .02, r0 = r.slice(), v0 = v.slice(), n = 8, h = dt / n; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) r[k] += v[k] * h / 2; const d = Math.hypot(...r), g = o.Mt / d ** 3; for (let k = 0; k < 3; k++) { v[k] -= g * r[k] * h; r[k] += v[k] * h / 2; } }
    const fO = o.mo / o.Mt, fS = o.ms / o.Mt, X = this.x, V = this.v, [A, B] = this.bodies;
    for (let k = 0; k < 3; k++) { const dr = r[k] - r0[k], dv = v[k] - v0[k]; for (let i = A.i0; i < A.i0 + A.n; i++) { X[3 * i + k] -= dr * fO; V[3 * i + k] -= dv * fO; } if (B) for (let i = B.i0; i < B.i0 + B.n; i++) { X[3 * i + k] += dr * fS; V[3 * i + k] += dv * fS; } else { this.pt.x[k] += dr * fS; this.pt.v[k] += dv * fS; } }
    this.t += dt; this.steps++; this.dt = dt; this.track(); return true;
  }
  boomNB() { // 到時間就引爆；回傳 true 表示這一步不必算流體
    const o = this.o, n = this.n; while (this.fired < o.sites.length && this.t >= o.Tf + this.fired * o.gap - 1e-9) {
      if (this.contactT === null) { this.contactT = this.t; this.flash = 1; } const s = o.sites[this.fired++]; if (!o.live) continue;
      const L = [], x = this.x; for (let i = 0; i < n; i++) L.push([(x[3 * i] - s[0] * .88) ** 2 + (x[3 * i + 1] - s[1] * .88) ** 2 + (x[3 * i + 2] - s[2] * .88) ** 2, i]); L.sort((a, b) => a[0] - b[0]); const k = Math.max(8, Math.round(n * (o.one ? .02 : .006)));
      for (let q = 0; q < k; q++) { const i = L[q][1]; this.u[i] += o.e / o.sites.length / (k * this.m[i]); } this.forces(); this.dt = this.step_dt(); }
    if (o.live && this.contactT !== null) return false; this.t += .02; this.steps++; this.dt = .02; if (this.contactT !== null && this.t - this.contactT > 3 + o.sites.length * o.gap) this.done = true; return true;
  }
  step() {
    if (this.mode === 'NB' && this.boomNB()) return;
    if (this.mode === 'PP') return this.stepPP(); if (this.cr !== 0 && this.cruise()) return;
    const { x, v, a, u, du, alive, pt } = this, n3 = 3 * this.n, n = this.n, dt = this.dt;
    if (!this.ao) { this.ao = new Float64Array(n3); this.uo = new Float64Array(n); } const { ao, uo } = this; // 預測—修正：速度與內能都維持二階精度
    for (let k = 0; k < n3; k++) { x[k] += dt * (v[k] + .5 * dt * a[k]); v[k] += dt * a[k]; ao[k] = a[k]; }
    for (let i = 0; i < n; i++) { uo[i] = du[i]; u[i] = Math.max(u[i] + dt * du[i], .2 * u[i]); }
    if (pt) { for (let k = 0; k < 3; k++) { pt.v[k] += .5 * dt * pt.a[k]; pt.x[k] += dt * pt.v[k]; } this.swallow(); }
    if (pt && this.left < 12) { this.t += dt; this.steps++; this.dt = .02; this.track(); return; }
    this.elastic(-1); this.forces();
    for (let k = 0; k < n3; k++) v[k] += .5 * dt * (a[k] - ao[k]); for (let i = 0; i < n; i++) u[i] = Math.max(u[i] + .5 * dt * (du[i] - uo[i]), .2 * u[i]); if (pt) for (let k = 0; k < 3; k++) pt.v[k] += .5 * dt * pt.a[k];
    this.elastic(1); if (this.big) this.drag(dt);
    this.t += dt; this.steps++; this.dt = Math.min(this.step_dt(), dt * 1.5); this.track();
  }
  swallow() {
    const { x, v, m, alive, pt } = this; let left = 0;
    for (let i = 0; i < this.n; i++) {
      if (!alive[i]) continue; const X = x[3 * i] - pt.x[0], Y = x[3 * i + 1] - pt.x[1], Z = x[3 * i + 2] - pt.x[2], r = Math.sqrt(X * X + Y * Y + Z * Z);
      if (r < pt.sink) { const w = m[i] / (pt.M + m[i]); for (let k = 0; k < 3; k++) { pt.v[k] += w * (v[3 * i + k] - pt.v[k]); v[3 * i + k] = 0; } pt.M += m[i]; this.eaten += m[i]; alive[i] = 0; this.flash += .02; } else left++;
    } this.left = left;
  }
  track() { // 追蹤星球是否完整、接觸時間、溫度
    if (this.steps % 3 && this.steps > 3) return; const { x, v, x0, m, alive, U } = this;
    for (const B of this.bodies) {
      let c = [0, 0, 0], w = [0, 0, 0], q = 0; for (let i = B.i0; i < B.i0 + B.n; i++) if (alive[i]) { q++; for (let k = 0; k < 3; k++) { c[k] += x[3 * i + k]; w[k] += v[3 * i + k]; } } if (!q) { B.intact = 0; continue; }
      B.c = c.map(z => z / q); B.v = w.map(z => z / q); B.t = 1; if (B.intact > 0) { let e = 0; for (let i = B.i0; i < B.i0 + B.n; i++) { let z = 0; for (let k = 0; k < 3; k++) z += (x[3 * i + k] - B.c[k] - x0[3 * i + k] * B.Re) ** 2; e += Math.min(z, 9 * B.R * B.R); } e = Math.sqrt(e / B.n) / B.R + (1 - q / B.n) * 3; B.def = e; B.intact = Math.min(B.intact, Math.max(0, Math.min(1, B.kind !== 'rock' && !BODIES[B.key].cool ? 1.8 - e / .045 : 2.3 - e / .1))); if (this.contactT !== null && this.mode !== 'SP') B.intact = Math.min(B.intact, Math.max(0, 1 - (this.t - this.contactT) / .3)); }
    }
    let r, d = this.o.d, s; const A = this.bodies[0];
    if (this.mode === 'NB') { r = 1; s = 0; } else
    if (this.mode === 'SS') { const B = this.bodies[1]; r = Math.hypot(...A.c.map((q, k) => q - B.c[k])); s = Math.hypot(...A.v.map((q, k) => q - B.v[k])); d = this.o.d * 1.02; }
    else if (this.pt) { r = Math.hypot(...A.c.map((q, k) => q - this.pt.x[k])); s = Math.hypot(...A.v.map((q, k) => q - this.pt.v[k])); this.rmin = Math.min(this.rmin ?? 1e30, r); }
    else { r = Math.hypot(...A.c); s = Math.hypot(...A.v); this.rmin = Math.min(this.rmin ?? 1e30, r); if (r > this.bigR) this.outAgain = this.contactT !== null; }
    this.sep = r; this.vrel = s; if (this.contactT === null && r <= d) { this.contactT = this.t; this.vHit = s; if (this.mode !== 'SP') this.flash = 1; }
    if (this.mode === 'SA' && this.contactT !== null) { const z = 1 - (s / this.vHit) ** 2; if (z > .9 && !this.stopR) { this.stopR = r; this.stopT = this.t; } }
    if (this.steps % 12 === 3) { const L = []; for (let i = 0; i < this.n; i++) if (alive[i]) L.push(this.temp(i)); L.sort((a, b) => a - b); this.Tnow = L.length ? L[Math.floor(L.length * .985)] : 0; } const T = this.Tnow || 0; if (T > this.maxT) this.maxT = T;
    if (!this.done && this.contactT !== null) { const e = this.t - this.contactT, lim = this.mode === 'SS' ? 26 : this.mode === 'NB' ? 9 : this.mode === 'SA' ? (this.stopT ? this.stopT - this.contactT + .7 : 6) : (this.o.rt < this.o.rs ? 8 : 9); if (e > lim || (this.pt && this.left < 12)) this.done = true; }
  }
  temp(i, base = 0) { // 內能 → 溫度：岩石含熔化與汽化潛熱；氣體用理想氣體
    const E = (this.u[i] - base) * this.U.v ** 2 + (base ? 3e5 : 0), k = this.mat[i]; if (k < 2) return E < 2e6 ? E / 1000 : E < 3e6 ? 2000 + (E - 2e6) / 1250 : E < 1.3e7 ? 2800 + (E - 3e6) / 1e4 : 3800 + (E - 1.3e7) / 1400;
    if (k === 2) return E * .667 * (this.bodies[this.id[i]].tex === 4 ? .61 : 1.2) * 1.673e-27 / 1.381e-23 * (BODIES[this.bodies[this.id[i]].key].cool ? .05 : 1); return E * .667 * 1.673e-27 / 1.381e-23 * .1;
  }
  /* 黑洞對黑洞：偽牛頓＋重力波輻射反作用（Peters 公式） */
  initPP() { const o = this.o; this.r = o.x.slice(); this.w = o.v.slice(); this.sep = o.d; this.vrel = o.vc; this.dt = .02; this.merged = null; this.phi = 0; }
  stepPP() {
    const o = this.o; for (let s = 0; s < 8 && this.merged === null; s++) {
      const acc = () => { const r = Math.hypot(this.r[0], this.r[1]), q = Math.max(r - 2, .1), g = 1 / (q * q * r), k = 6.4 * o.nu / r ** 4; return [-g * this.r[0] - k * this.w[0], -g * this.r[1] - k * this.w[1]]; };
      const r = Math.hypot(this.r[0], this.r[1]), dt = Math.min(.25, .01 * r ** 1.5); let a = acc(); for (let k = 0; k < 2; k++) { this.w[k] += a[k] * dt / 2; this.r[k] += this.w[k] * dt; } a = acc(); for (let k = 0; k < 2; k++) this.w[k] += a[k] * dt / 2; this.t += dt;
      const R = Math.hypot(this.r[0], this.r[1]); this.sep = R; this.vrel = Math.min(Math.hypot(this.w[0], this.w[1]), .99); { const q = Math.atan2(this.r[1], this.r[0]), z = q - this.phi; this.phi += z - 2 * Math.PI * Math.round(z / (2 * Math.PI)); }
      if (R < 2.2) { this.merged = this.t; this.contactT = this.t; this.vHit = this.vrel; this.flash = 1; }
      if (R > 60) this.done = true;
    }
    if (this.merged !== null) { this.t += .5; if (this.t - this.merged > 120) this.done = true; } this.steps++;
    this.wave.push([this.t, this.merged === null ? 2 * this.phi : 2 * this.phi + .53 * (this.t - this.merged), this.merged === null ? 1 / Math.max(this.sep, 2) : .5 * Math.exp(-(this.t - this.merged) / 11)]); if (this.wave.length > 600) this.wave.shift();
  }
  /* 結果統計：用每顆粒子的能量與角動量判斷 */
  report() {
    const o = this.o, U = this.U, { x, v, m, alive } = this, n = this.n, R = { mode: this.mode, t: this.t * U.t, tAfter: (this.contactT === null ? 0 : this.t - this.contactT) * U.t, hit: this.contactT !== null, vHit: (this.mode === 'SS' ? o.vc : this.vHit || o.vc) * U.v, E: .5 * (o.s.M * o.o.M / (o.s.M + o.o.M)) * (o.vc * U.v) ** 2, maxT: this.maxT, f: o.f, th: o.th };
    if (this.mode === 'PP') { R.merged = this.merged !== null; const nu = o.nu; R.lost = (.0572 * nu + .498 * nu * nu) * (o.s.M + o.o.M); R.Mf = o.s.M + o.o.M - R.lost; R.E = R.lost * C * C; R.t = this.t * U.t; return R; }
    let melt = 0, vap = 0, rock = 0; for (let i = 0; i < n; i++) if (this.mat[i] < 2) { rock += m[i]; if ((this.u[i] - this.uT[i]) * U.v ** 2 > 7e5) melt += m[i]; if (this.temp(i) > 3400) vap += m[i]; } if (rock) { R.melt = melt / rock; R.vap = vap / rock; }
    if (this.mode === 'NB') { R.E = o.E; R.hit = this.contactT !== null; if (!o.live) { R.big = 1; R.melt = 0; R.esc = 0; return R; } const a = this.clump(), b = this.clump(a.in); R.big = a.M; R.second = b.M; R.esc = Math.max(0, 1 - a.M - b.M); return R; }
    if (o.soft) { const A = this.bodies[0], r = Math.hypot(...A.c.map((q, k) => q - this.pt.x[k])), w = Math.hypot(...A.v.map((q, k) => q - this.pt.v[k])); R.soft = 1; R.min = this.rmin;
      R.out = r > 1.4 && .5 * w * w - o.Mt / r > 0;
      { // 逐顆算總能量：動能大於位能的氣體才算真的甩出去
        const { x, v, m, alive, pt } = this, I = []; let c = [0, 0, 0], M = 0; for (let i = 0; i < this.n; i++) if (alive[i]) { I.push(i); M += m[i]; for (let k = 0; k < 3; k++) c[k] += m[i] * v[3 * i + k]; }
        if (!R.out) { M += pt.M; for (let k = 0; k < 3; k++) c[k] += pt.M * pt.v[k]; } c = c.map(q => q / M); let un = 0; const e2 = .0025;
        for (const i of I) { const X = x[3 * i], Y = x[3 * i + 1], Z = x[3 * i + 2]; let p = R.out ? 0 : pt.M / Math.sqrt((X - pt.x[0]) ** 2 + (Y - pt.x[1]) ** 2 + (Z - pt.x[2]) ** 2 + pt.eps ** 2); for (const j of I) if (j !== i) p += m[j] / Math.sqrt((X - x[3 * j]) ** 2 + (Y - x[3 * j + 1]) ** 2 + (Z - x[3 * j + 2]) ** 2 + e2); if (.5 * ((v[3 * i] - c[0]) ** 2 + (v[3 * i + 1] - c[1]) ** 2 + (v[3 * i + 2] - c[2]) ** 2) > p) un += m[i]; } R.lostM = un / o.ms; }
      return R; }
    if (this.mode === 'SP') {
      let b = 0, un = 0, best = 0; const p = this.pt, ms = o.ms, A = this.bodies[0]; let core = 0;
      for (let i = 0; i < n; i++) { if (!alive[i]) continue; let r = 0, w = 0; for (let k = 0; k < 3; k++) { r += (x[3 * i + k] - p.x[k]) ** 2; w += (v[3 * i + k] - p.v[k]) ** 2; } r = Math.sqrt(r); const E = .5 * w - p.M / (r - p.rs); if (E < 0) { b += m[i]; if (E < best) best = E; } else un += m[i]; }
      const q = this.clump(); R.eaten = this.eaten / ms; R.bound = b / ms; R.unbound = un / ms; R.core = q.M / ms; R.rp = this.rmin * U.R; R.ret = best < 0 ? 2 * Math.PI * p.M / Math.pow(-2 * best, 1.5) * U.t : null; R.resolved = p.rs > 0; return R;
    }
    if (this.mode === 'SA') { R.stop = this.stopR ? this.stopR / this.bigR : null; R.min = this.rmin / this.bigR; R.out = !this.stopR && this.outAgain; R.lostE = Math.min(1, this.Eheat / this.E0); R.dura = this.stopT ? (this.stopT - this.contactT) * U.t : null; return R; }
    const a = this.clump(), tot = o.Mt; R.big = a.M / tot; R.bigM = a.M * U.M; R.disk = (a.disk || 0) * U.M; R.diskOther = a.M ? a.diskB / (a.disk || 1) : 0; R.mixed = a.other; const b = this.clump(a.in); R.second = b.M / tot; R.secondM = b.M * U.M; R.second2 = b.M; R.esc = Math.max(0, 1 - R.big - R.second);
    // 第二塊是否仍被主星束縛
    if (b.M > 0) { const r = Math.hypot(...a.c.map((q, k) => q - b.c[k])), w = Math.hypot(...a.v.map((q, k) => q - b.v[k])); R.secBound = .5 * w * w - (a.M + b.M) / r < 0; } return R;
  }
  clump(skip) {
    const { x, v, m, alive, rho, id } = this, n = this.n; let s = -1; const pot = this.pot; for (let i = 0; i < n; i++) if (alive[i] && !(skip && skip[i]) && (s < 0 || (skip ? rho[i] * 1 > rho[s] : pot[i] < pot[s]))) s = i; if (s < 0) return { M: 0 };
    let c = [x[3 * s], x[3 * s + 1], x[3 * s + 2]], w = [v[3 * s], v[3 * s + 1], v[3 * s + 2]], M = 0, In = new Uint8Array(n), h0 = this.h[s] * 2.2, lst;
    for (let it = 0; it < 14; it++) {
      const L = []; for (let i = 0; i < n; i++) { if (!alive[i] || (skip && skip[i])) continue; const r = Math.hypot(x[3 * i] - c[0], x[3 * i + 1] - c[1], x[3 * i + 2] - c[2]); L.push([r, i]); } L.sort((a, b) => a[0] - b[0]);
      let me = 0, C = [0, 0, 0], W = [0, 0, 0]; lst = []; In.fill(0); let gap = 0;
      for (const [r, i] of L) { const V2 = (v[3 * i] - w[0]) ** 2 + (v[3 * i + 1] - w[1]) ** 2 + (v[3 * i + 2] - w[2]) ** 2; if (it === 0 ? r < h0 : .5 * V2 < Math.max(me, .5 * M) / Math.max(r, .3 * h0)) { me += m[i]; In[i] = 1; lst.push([r, i]); if (r < 1.5 * (it ? this.o.d : 1)) for (let k = 0; k < 3; k++) { C[k] += m[i] * x[3 * i + k]; W[k] += m[i] * v[3 * i + k]; } gap += r < 1.5 * (it ? this.o.d : 1) ? m[i] : 0; } }
      M = me; if (!gap) break; c = C.map(q => q / gap); w = W.map(q => q / gap);
    }
    if (M < 4 * m[0]) return { M: 0, in: In, c, v: w };
    let disk = 0, dB = 0, oth = 0; const Rp = Math.cbrt(M) * 1.08; for (const [r, i] of lst) { const d = [0, 1, 2].map(k => x[3 * i + k] - c[k]), q = [0, 1, 2].map(k => v[3 * i + k] - w[k]), L = Math.hypot(d[1] * q[2] - d[2] * q[1], d[2] * q[0] - d[0] * q[2], d[0] * q[1] - d[1] * q[0]); if (id[i]) oth += m[i]; if (L * L / M > Rp && r > Rp) { disk += m[i]; if (id[i]) dB += m[i]; } }
    return { M, c, v: w, in: In, disk, diskB: dB, other: oth };
  }
  /* 給繪圖用的資料：位置都減去焦點，避免單精度誤差 */
  frame() {
    const { x, x0, nm, m, h, rho, alive, id } = this, n = this.n, out = { t: this.t, done: this.done, sep: this.sep, vrel: this.vrel, flash: this.flash, Tnow: this.Tnow, contact: this.contactT, dt: this.dt, left: this.left }; this.flash *= this.mode === 'PP' ? .985 : .96;
    if (this.mode === 'PP') { const o = this.o; out.pp = { r: this.r.slice(), merged: this.merged, wave: this.wave.filter((_, i, a) => (a.length - 1 - i) % 4 === 0).slice(-64).flat() }; return out; }
    let F = [0, 0, 0], W = 0; if (this.mode === 'SS' || this.mode === 'NB') { } else { let mm = 0; const c = this.bodies[0].t ? this.bodies[0].c : this.o.x, q = []; // 焦點：粒子中位數附近
      for (let i = 0; i < n; i++) if (alive[i]) { mm += m[i]; for (let k = 0; k < 3; k++) F[k] += m[i] * x[3 * i + k]; } F = mm ? F.map(q => q / mm) : (this.lastF || this.pt.x.slice()); this.lastF = F; }
    const b = new Float32Array(n * 12), rr = []; const SPm = this.mode === 'SP';
    for (let i = 0; i < n; i++) {
      const q = 12 * i, B = this.bodies[id[i]]; let d = 0; for (let k = 0; k < 3; k++) { const z = x[3 * i + k] - F[k]; b[q + k] = z; d += z * z; b[q + 4 + k] = x0[3 * i + k]; } if (alive[i] && i % 5 === 0) rr.push(Math.sqrt(d));
      const rk = this.mat[i] < 2 || BODIES[B.key].cool, s = Math.cbrt(m[i] / Math.max(rho[i], rk ? .75 * B.M / (4.19 * B.R ** 3) : 1e-9)), cold = this.mat[i] > 1 ? 0 : Math.max(0, Math.min(1, ((this.u[i] - this.uT[i]) * this.U.v ** 2 - 5e5) / 9e5)), thin = cold * Math.max(0, Math.min(.5, (.92 - rho[i] / this.r0[i]) * 1.8)), fog = BODIES[B.key].cool ? Math.max(0, Math.min(.6, (.8 - rho[i] * 4.19 * B.R ** 3 / B.M) * 1.7)) : 0, loose = Math.max(thin || 0, fog, Math.min(1, 1 - (this.nn[i] - (SPm ? 7 : 3 + 4 * cold)) / (SPm ? 22 : 13 + 9 * cold))); b[q + 3] = alive[i] ? (rk ? s * (1.05 - .6 * loose) : Math.min(h[i] * 1.5, this.hm[i] * (SPm ? .95 : .72))) : 0; b[q + 7] = id[i];
      const L = Math.hypot(nm[3 * i], nm[3 * i + 1], nm[3 * i + 2]) || 1; for (let k = 0; k < 3; k++) b[q + 8 + k] = -nm[3 * i + k] / L * (1 - loose);
      b[q + 11] = rk ? (this.mat[i] < 2 ? Math.max(this.temp(i, this.uT[i]), SPm ? 1700 * (this.steps ? 1 - B.intact : 0) : 0) : Math.min(2e4, 160 + 5200 * Math.max(0, this.u[i] / (B.uref) - 1.6))) : Math.pow(Math.max(this.u[i], 1e-6) / B.uref, .3) + (B.kind === 'ns' ? 1.1 : 0);
    }
    rr.sort((a, b) => a - b); out.mid = rr[Math.floor(rr.length * .6)] || 1; out.buf = b; out.n = n; out.F = F; out.ext = rr.length ? rr[Math.floor(rr.length * .93)] : 1; out.bodies = this.bodies.map(B => ({ key: B.key, tex: B.tex, kind: B.kind, Re: B.Re, R: B.R, intact: this.steps ? B.intact : 1, c: (() => { let c = [0, 0, 0]; let w = 0; for (let i = B.i0; i < B.i0 + B.n; i++) if (alive[i]) { w++; for (let k = 0; k < 3; k++) c[k] += x[3 * i + k] - F[k]; } return c.map(q => q / (w || 1)); })() }));
    if (this.pt) out.pt = { x: this.pt.x.map((q, k) => q - F[k]), rs: this.o.rs, R: this.o.Ro, M: this.pt.M, sink: this.pt.sink, eaten: this.eaten / this.o.ms };
    if (this.big) { out.big = { x: F.map(q => -q), R: this.bigR, tex: this.o.o.tex, inside: Math.hypot(...F) / this.bigR }; if (this.contactT !== null) { if (!this.spot) { const r = Math.hypot(...F); this.spot = F.map(q => q / r); } out.big.spot = this.spot; out.big.age = this.t - this.contactT; } }
    return out;
  }
}

if (typeof document === 'undefined' && typeof self !== 'undefined' && self.postMessage && typeof module === 'undefined') {
  let sim = null, debt = 0;
  onmessage = e => {
    const d = e.data;
    if (d.cmd === 'core') { // 載入編譯核心並測速
      const ok = loadCore(d.b); let ms = 99; if (ok) try { const s = new Sim('earth', 'sun', 1, 0, 2000), t = performance.now(); for (let k = 0; k < 25; k++) s.step(); ms = (performance.now() - t) / 25; } catch { wasm = null; } postMessage({ core: !!wasm, ms }); }
    else if (d.cmd === 'init') { sim = new Sim(d.nuke || d.a, d.b, d.f, d.th, d.N, p => postMessage({ prog: p, run: d.run })); debt = 0; const f = sim.frame(); postMessage({ ready: 1, run: d.run, f }, f.buf ? [f.buf.buffer] : []); }
    else if (d.cmd === 'tick' && sim) { // adv：這一格要推進的模擬時間；budget：最多花幾毫秒
      const t0 = performance.now(); debt = Math.min(debt + d.adv, d.adv * 4 + sim.dt); let k = 0;
      while (debt > 0 && (k === 0 || performance.now() - t0 < d.budget)) { const b = sim.t; sim.step(); debt -= sim.t - b; k++; }
      const f = sim.frame(); f.k = k; postMessage({ run: d.run, f }, f.buf ? [f.buf.buffer] : []);
    } else if (d.cmd === 'report' && sim) postMessage({ run: d.run, report: sim.report() });
  };
}
if (typeof module !== 'undefined') module.exports = { loadCore, every: k => EVERY = k, Sim, orbit, blast, plan, BODIES, polytrope, rockProfile };
