/* 星球撞擊實驗室：計算核心（WebAssembly SIMD）。
   每一步重建八元樹；同一葉節點的粒子共用互動名單，再用 SIMD 直接加總重力。 */
#include <wasm_simd128.h>
#ifndef LEAF
#define LEAF 40
#endif
#define EX __attribute__((visibility("default")))
typedef double D; typedef float F; typedef unsigned char B;
extern unsigned char __heap_base; static unsigned long top; static int NN;
#define sq __builtin_sqrt
static inline D mx(D a, D b) { return a > b ? a : b; } static inline D mn(D a, D b) { return a < b ? a : b; }
static void *al(unsigned long n) { top = (top + 15) & ~15UL; void *p = (void *)top; top += n; long need = (long)((top + 65535) >> 16) - __builtin_wasm_memory_size(0); if (need > 0) __builtin_wasm_memory_grow(0, need); return p; }
static D *g0,*g1,tg,tp; static int age,llo,ln; static D *x,*v,*a,*nm,*m,*h,*rho,*u,*du,*P,*Pt,*cs,*K,*r0,*gm,*en,*hm,*bal,*pot,*nn,*cv,*dv; static B *alive; static int *pi_,*pj_,*ord,*tmp; static F *pr; static F *ps,*vm,*A1_,*A2_,*q4,*rh; static int *ri_,*rs_; static int nr; static int cap, np; static D S_mu, S_hmin, *out;
typedef struct { D lo[3], hi[3], c[3], m, h, S[6]; int s, n, ch, nc; } Node; static Node *nd; static int nnod, ncap;
static F *lx,*ly,*lz,*lm,*lh; static int *lj, *stk; static F *qs[6]; static F *qx,*qy,*qz,*qm;
EX void *setup(int N) {
  top = (unsigned long)&__heap_base; NN = N; D **t[] = {&x,&v,&a,&nm,&cv,&g0,&g1}; age = 99; for (int i = 0; i < 7; i++) *t[i] = al(24UL * N);
  D **s[] = {&m,&h,&rho,&u,&du,&P,&Pt,&cs,&K,&r0,&gm,&en,&hm,&bal,&pot,&nn,&dv}; for (int i = 0; i < 17; i++) *s[i] = al(8UL * N);
  alive = al(N); cap = N * 80; pi_ = al(16); pj_ = al(4UL * cap + 64); pr = al(24UL * cap + 64); { F **e[] = {&ps,&vm,&A1_,&A2_,&q4}; for (int i = 0; i < 5; i++) *e[i] = al(16UL * (N + 1)); } rh = al(4UL * (N + 4)); ri_ = al(4UL * (N + 1)); rs_ = al(4UL * (N + 2)); ord = al(4UL * N); tmp = al(4UL * N); ncap = N * 2 + 64; nd = al(sizeof(Node) * ncap);
  F **f[] = {&lx,&ly,&lz,&lm,&lh,&qx,&qy,&qz,&qm}; for (int i = 0; i < 9; i++) *f[i] = al(4UL * (N + ncap + 16)); for (int i = 0; i < 6; i++) qs[i] = al(4UL * (ncap + 16)); lj = al(4UL * (N + 16)); stk = al(4UL * ncap);
  static void *tab[24]; void *q[] = {x,v,a,nm,m,h,rho,u,du,P,Pt,cs,K,r0,gm,en,hm,bal,pot,nn,alive}; for (int i = 0; i < 21; i++) tab[i] = q[i]; out = al(64); tab[21] = out; return tab;
}
static void split(int q, int dep) {
  Node *N = &nd[q]; int s = N->s, n = N->n; D lo[3] = {1e300,1e300,1e300}, hi[3] = {-1e300,-1e300,-1e300}, c[3] = {0,0,0}, M = 0, H = 0;
  for (int i = s; i < s + n; i++) { int j = ord[i]; D w = m[j]; M += w; if (h[j] > H) H = h[j]; for (int k = 0; k < 3; k++) { D z = x[3*j+k]; if (z < lo[k]) lo[k] = z; if (z > hi[k]) hi[k] = z; c[k] += w * z; } }
  for (int k = 0; k < 3; k++) { N->lo[k] = lo[k]; N->hi[k] = hi[k]; N->c[k] = c[k] / M; } N->m = M; N->h = H; for (int k = 0; k < 6; k++) N->S[k] = 0; for (int i = s; i < s + n; i++) { int j = ord[i]; D w = m[j], X = x[3*j]-N->c[0], Y = x[3*j+1]-N->c[1], Z = x[3*j+2]-N->c[2]; N->S[0] += w*X*X; N->S[1] += w*Y*Y; N->S[2] += w*Z*Z; N->S[3] += w*X*Y; N->S[4] += w*X*Z; N->S[5] += w*Y*Z; } N->nc = 0; N->ch = 0; if (n <= LEAF || dep > 40 || nnod + 8 > ncap) return;
  D md[3]; for (int k = 0; k < 3; k++) md[k] = .5 * (lo[k] + hi[k]); int cnt[8] = {0,0,0,0,0,0,0,0};
#define OC(j) ((x[3*(j)] > md[0]) | (x[3*(j)+1] > md[1]) << 1 | (x[3*(j)+2] > md[2]) << 2)
  for (int i = s; i < s + n; i++) cnt[OC(ord[i])]++; int st[8], p = s; for (int k = 0; k < 8; k++) { st[k] = p; p += cnt[k]; } int w[8]; for (int k = 0; k < 8; k++) w[k] = st[k];
  for (int i = s; i < s + n; i++) { int j = ord[i]; tmp[w[OC(j)]++] = j; } for (int i = s; i < s + n; i++) ord[i] = tmp[i];
  int f = nnod, nc = 0; for (int k = 0; k < 8; k++) if (cnt[k]) { nd[nnod].s = st[k]; nd[nnod].n = cnt[k]; nnod++; nc++; } nd[q].ch = f; nd[q].nc = nc; for (int k = 0; k < nc; k++) split(f + k, dep + 1);
}
static inline F sum4(v128_t a) { return wasm_f32x4_extract_lane(a,0) + wasm_f32x4_extract_lane(a,1) + wasm_f32x4_extract_lane(a,2) + wasm_f32x4_extract_lane(a,3); }
static void grav(int lo, int n, D th2) {
  int c = 0; for (int i = lo; i < n; i++) if (alive[i]) ord[c++] = i; np = 0; nr = 0; rs_[0] = 0; if (!c) return; nd[0].s = 0; nd[0].n = c; nnod = 1; split(0, 0);
  for (int g = 0; g < nnod; g++) {
    Node *G = &nd[g]; if (G->nc) continue; int sp = 0, nl = 0, nq = 0; stk[sp++] = 0; D *o = G->c;
    while (sp) {
      Node *Q = &nd[stk[--sp]]; D d2 = 0, b2 = 0, L = 0; for (int k = 0; k < 3; k++) { D z = mx(mx(G->lo[k] - Q->c[k], Q->c[k] - G->hi[k]), 0), y = mx(mx(G->lo[k] - Q->hi[k], Q->lo[k] - G->hi[k]), 0); d2 += z * z; b2 += y * y; L = mx(L, Q->hi[k] - Q->lo[k]); }
      D H = 2.3 * mx(G->h, Q->h); if (L * L < th2 * d2 && b2 > H * H) { qx[nq] = Q->c[0] - o[0]; qy[nq] = Q->c[1] - o[1]; qz[nq] = Q->c[2] - o[2]; qm[nq] = Q->m; for (int k = 0; k < 6; k++) qs[k][nq] = Q->S[k]; nq++; }
      else if (Q->nc) for (int k = 0; k < Q->nc; k++) stk[sp++] = Q->ch + k;
      else for (int i = Q->s; i < Q->s + Q->n; i++) { int j = ord[i]; lj[nl] = j; lx[nl] = x[3*j] - o[0]; ly[nl] = x[3*j+1] - o[1]; lz[nl] = x[3*j+2] - o[2]; lm[nl] = m[j]; lh[nl++] = h[j]; }
    }
    int nl4 = nl; while (nl4 & 3) { lx[nl4] = ly[nl4] = lz[nl4] = 1e15f; lm[nl4] = 0; lh[nl4] = 0; lj[nl4++] = -1; } while (nq & 3) { qx[nq] = qy[nq] = qz[nq] = 1e15f; qm[nq] = 0; for (int k = 0; k < 6; k++) qs[k][nq] = 0; nq++; }
    for (int e = G->s; e < G->s + G->n; e++) {
      int i = ord[e], np0 = np; F X = x[3*i] - o[0], Y = x[3*i+1] - o[1], Z = x[3*i+2] - o[2], hi = h[i]; v128_t vx = wasm_f32x4_splat(X), vy = wasm_f32x4_splat(Y), vz = wasm_f32x4_splat(Z), vh = wasm_f32x4_splat(hi), one = wasm_f32x4_splat(1), hf = wasm_f32x4_splat(.5f), e3 = wasm_f32x4_splat(1.0f), c75 = wasm_f32x4_splat(7.5f), c3 = wasm_f32x4_splat(3), c38 = wasm_f32x4_splat(.375f), c15 = wasm_f32x4_splat(1.5f), f4 = wasm_f32x4_splat(5.29f), ax = wasm_f32x4_splat(0), ay = ax, az = ax, ph = ax;
      for (int k = 0; k < nq; k += 4) { v128_t dx = wasm_f32x4_sub(wasm_v128_load(qx+k),vx), dy = wasm_f32x4_sub(wasm_v128_load(qy+k),vy), dz = wasm_f32x4_sub(wasm_v128_load(qz+k),vz), r2 = wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(dx,dx),wasm_f32x4_mul(dy,dy)),wasm_f32x4_mul(dz,dz)), ri = wasm_f32x4_div(one,wasm_f32x4_sqrt(r2)), w = wasm_f32x4_mul(wasm_v128_load(qm+k),ri), i2 = wasm_f32x4_mul(ri,ri), i5 = wasm_f32x4_mul(ri,wasm_f32x4_mul(i2,i2)), S0 = wasm_v128_load(qs[0]+k), S1 = wasm_v128_load(qs[1]+k), S2 = wasm_v128_load(qs[2]+k), S3_ = wasm_v128_load(qs[3]+k), S4 = wasm_v128_load(qs[4]+k), S5 = wasm_v128_load(qs[5]+k);
#define M_ wasm_f32x4_mul
#define A_ wasm_f32x4_add
        v128_t sx = A_(A_(M_(S0,dx),M_(S3_,dy)),M_(S4,dz)), sy = A_(A_(M_(S3_,dx),M_(S1,dy)),M_(S5,dz)), sz = A_(A_(M_(S4,dx),M_(S5,dy)),M_(S2,dz)), ds = A_(A_(M_(sx,dx),M_(sy,dy)),M_(sz,dz)), tr = A_(A_(S0,S1),S2), f = A_(M_(w,i2),M_(i5,wasm_f32x4_sub(M_(c75,M_(ds,i2)),M_(c15,tr)))), g = M_(c3,i5);
        ph = A_(ph,w); ax = A_(ax,wasm_f32x4_sub(M_(f,dx),M_(g,sx))); ay = A_(ay,wasm_f32x4_sub(M_(f,dy),M_(g,sy))); az = A_(az,wasm_f32x4_sub(M_(f,dz),M_(g,sz))); }
      for (int k = 0; k < nl4; k += 4) {
        v128_t dx = wasm_f32x4_sub(wasm_v128_load(lx+k),vx), dy = wasm_f32x4_sub(wasm_v128_load(ly+k),vy), dz = wasm_f32x4_sub(wasm_v128_load(lz+k),vz), r2 = wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(dx,dx),wasm_f32x4_mul(dy,dy)),wasm_f32x4_mul(dz,dz)), H = wasm_f32x4_mul(hf,wasm_f32x4_add(vh,wasm_v128_load(lh+k))), H2 = wasm_f32x4_mul(H,H), R2 = wasm_f32x4_mul(e3,H2), in = wasm_f32x4_lt(r2,R2), rr = wasm_v128_bitselect(R2,r2,in), ri = wasm_f32x4_div(one,wasm_f32x4_sqrt(rr)), i2 = wasm_f32x4_mul(ri,ri), M = wasm_v128_load(lm+k), q2 = wasm_v128_and(in,wasm_f32x4_sub(one,wasm_f32x4_mul(r2,i2))), w = wasm_f32x4_mul(wasm_f32x4_mul(M,ri),wasm_f32x4_add(one,wasm_f32x4_mul(q2,wasm_f32x4_add(hf,wasm_f32x4_mul(c38,q2))))), f = wasm_f32x4_mul(wasm_f32x4_mul(M,wasm_f32x4_mul(ri,i2)),wasm_f32x4_add(one,wasm_f32x4_mul(c15,q2)));
        ph = wasm_f32x4_add(ph,w); ax = wasm_f32x4_add(ax,wasm_f32x4_mul(f,dx)); ay = wasm_f32x4_add(ay,wasm_f32x4_mul(f,dy)); az = wasm_f32x4_add(az,wasm_f32x4_mul(f,dz));
        int bm = wasm_i32x4_bitmask(wasm_f32x4_lt(r2,wasm_f32x4_mul(f4,H2))); while (bm) { int b = __builtin_ctz(bm); bm &= bm - 1; int j = lj[k+b]; if (j > i && np < cap - 8) pj_[np++] = j; }
      }
      g1[3*i] = sum4(ax); g1[3*i+1] = sum4(ay); g1[3*i+2] = sum4(az); pot[i] = -(sum4(ph) - m[i] * 1.875 / hi); if (np > np0) { while (np & 3) pj_[np++] = NN; ri_[nr++] = i; rs_[nr] = np; }
    }
  }
}
EX void forces(int lo, int n, D th2, D t, int every) {
  /* 重力每 every 步重算，中間用前兩次結果做線性外插，避免方向落後 */
  if (++age >= every || lo != llo || n != ln) { int first = lo != llo || n != ln || age > 90; if (!first) for (int k = 3*lo; k < 3*n; k++) g0[k] = g1[k]; tp = tg; tg = t; for (int i = lo; i < n; i++) if (!alive[i]) g1[3*i] = g1[3*i+1] = g1[3*i+2] = 0; grav(lo, n, th2); if (first) { for (int k = 3*lo; k < 3*n; k++) g0[k] = g1[k]; tp = t - 1; } age = 0; llo = lo; ln = n; }
  D al_ = tg > tp ? (t - tg) / (tg - tp) : 0; if (al_ > 1.2) al_ = 1.2; for (int k = 3*lo; k < 3*n; k++) a[k] = g1[k] + (g1[k] - g0[k]) * al_;
  const D S3 = .3183098861837907;
#define V(z) wasm_f32x4_splat((F)(z))
#define S_ wasm_f32x4_sub
#define L_ wasm_v128_load
#define X_ wasm_f32x4_max
#define TR(a,b,c,d,p,q,r,t) v128_t p,q,r,t; { v128_t u0 = wasm_i32x4_shuffle(a,b,0,4,1,5), u1 = wasm_i32x4_shuffle(a,b,2,6,3,7), u2 = wasm_i32x4_shuffle(c,d,0,4,1,5), u3 = wasm_i32x4_shuffle(c,d,2,6,3,7); p = wasm_i64x2_shuffle(u0,u2,0,2); q = wasm_i64x2_shuffle(u0,u2,1,3); r = wasm_i64x2_shuffle(u1,u3,0,2); t = wasm_i64x2_shuffle(u1,u3,1,3); }
#define ADD(T,j,z) wasm_v128_store(T+4*(j), A_(L_(T+4*(j)), z))
#define SUB(T,j,z) wasm_v128_store(T+4*(j), S_(L_(T+4*(j)), z))
  for (int i = lo; i < n; i++) { F *p = ps+4*i, *q = vm+4*i; if (alive[i]) { p[0] = x[3*i]; p[1] = x[3*i+1]; p[2] = x[3*i+2]; q[3] = m[i]; } else { p[0] = p[1] = p[2] = 1e9f; q[3] = 0; } p[3] = h[i]; q[0] = v[3*i]; q[1] = v[3*i+1]; q[2] = v[3*i+2]; wasm_v128_store(A1_+4*i, V(0)); wasm_v128_store(A2_+4*i, V(0)); rh[i] = 0; }
  { F *p = ps+4*NN, *q = vm+4*NN; p[0] = p[1] = p[2] = -1e9f; p[3] = 1; q[0] = q[1] = q[2] = q[3] = 0; wasm_v128_store(A1_+4*NN, V(0)); wasm_v128_store(A2_+4*NN, V(0)); wasm_v128_store(q4+4*NN, V(1)); rh[NN] = 0; }
  /* 每顆粒子的鄰居四個一組：密度、散度、旋度、表面法向 */
  for (int g = 0; g < nr; g++) {
    int i = ri_[g]; F *p = ps+4*i, *q = vm+4*i; v128_t xi = V(p[0]), yi = V(p[1]), zi = V(p[2]), hi = V(p[3]), ui = V(q[0]), vi = V(q[1]), wi = V(q[2]), mi = V(q[3]), a0 = V(0), a1 = a0, a2 = a0, a3 = a0, b0 = a0, b1 = a0, b2 = a0, b3 = a0, R0 = a0;
    for (int k = rs_[g]; k < rs_[g+1]; k += 4) {
      int j0 = pj_[k], j1 = pj_[k+1], j2 = pj_[k+2], j3 = pj_[k+3]; TR(L_(ps+4*j0),L_(ps+4*j1),L_(ps+4*j2),L_(ps+4*j3),xj,yj,zj,hj) TR(L_(vm+4*j0),L_(vm+4*j1),L_(vm+4*j2),L_(vm+4*j3),uj,vj,wj,mj)
      v128_t dx = S_(xi,xj), dy = S_(yi,yj), dz = S_(zi,zj), r2 = A_(A_(M_(dx,dx),M_(dy,dy)),M_(dz,dz)), r = A_(wasm_f32x4_sqrt(r2),V(1e-12)), H = M_(V(.5),A_(hi,hj)), I = wasm_f32x4_div(V(1),H), c = M_(r,I), t = X_(S_(V(2),c),V(0)), t1 = X_(S_(V(1),c),V(0)), s3 = M_(V(S3),M_(I,M_(I,I))), tt = M_(t,t), uu = M_(t1,t1);
      v128_t W = M_(s3,S_(M_(V(.25),M_(tt,t)),M_(uu,t1))), G = wasm_f32x4_div(M_(M_(s3,I),S_(M_(V(3),uu),M_(V(.75),tt))),r), on = wasm_v128_and(wasm_f32x4_gt(t,V(0)),V(1));
      v128_t vx = S_(ui,uj), vy = S_(vi,vj), vz = S_(wi,wj), vd = A_(A_(M_(vx,dx),M_(vy,dy)),M_(vz,dz)), gj = M_(mj,G), gi = M_(mi,G), kx = S_(M_(vy,dz),M_(vz,dy)), ky = S_(M_(vz,dx),M_(vx,dz)), kz = S_(M_(vx,dy),M_(vy,dx));
      a0 = A_(a0,M_(gj,kx)); a1 = A_(a1,M_(gj,ky)); a2 = A_(a2,M_(gj,kz)); a3 = S_(a3,M_(gj,vd)); b0 = A_(b0,M_(gj,dx)); b1 = A_(b1,M_(gj,dy)); b2 = A_(b2,M_(gj,dz)); b3 = A_(b3,on); R0 = A_(R0,M_(mj,W));
      { TR(M_(gi,kx),M_(gi,ky),M_(gi,kz),wasm_f32x4_neg(M_(gi,vd)),e0,e1,e2,e3) ADD(A1_,j0,e0); ADD(A1_,j1,e1); ADD(A1_,j2,e2); ADD(A1_,j3,e3); }
      { TR(wasm_f32x4_neg(M_(gi,dx)),wasm_f32x4_neg(M_(gi,dy)),wasm_f32x4_neg(M_(gi,dz)),on,e0,e1,e2,e3) ADD(A2_,j0,e0); ADD(A2_,j1,e1); ADD(A2_,j2,e2); ADD(A2_,j3,e3); }
      v128_t mw = M_(mi,W); rh[j0] += wasm_f32x4_extract_lane(mw,0); rh[j1] += wasm_f32x4_extract_lane(mw,1); rh[j2] += wasm_f32x4_extract_lane(mw,2); rh[j3] += wasm_f32x4_extract_lane(mw,3);
      v128_t z = wasm_f32x4_min(wasm_f32x4_div(M_(H,vd),A_(r2,M_(V(.01),M_(H,H)))),V(0)); z = wasm_v128_and(z,wasm_f32x4_gt(t,V(0))); F *o = pr + 6*k; wasm_v128_store(o,G); wasm_v128_store(o+4,dx); wasm_v128_store(o+8,dy); wasm_v128_store(o+12,dz); wasm_v128_store(o+16,vd); wasm_v128_store(o+20,z);
    }
    F *e = A1_+4*i, *f = A2_+4*i; e[0] += sum4(a0); e[1] += sum4(a1); e[2] += sum4(a2); e[3] += sum4(a3); f[0] += sum4(b0); f[1] += sum4(b1); f[2] += sum4(b2); f[3] += sum4(b3); rh[i] += sum4(R0);
  }
  for (int i = lo; i < n; i++) { rho[i] = m[i] * S3 / (h[i] * h[i] * h[i]) + rh[i]; du[i] = 0; for (int k = 0; k < 3; k++) { cv[3*i+k] = A1_[4*i+k]; nm[3*i+k] = A2_[4*i+k]; } dv[i] = A1_[4*i+3]; nn[i] = A2_[4*i+3]; }
  for (int i = lo; i < n; i++) {
    D R = rho[i]; Pt[i] = gm[i]*R*(K[i] > 0 ? u[i]*u[i]/(u[i]+.06*K[i]/r0[i]) : u[i]); D c2 = gm[i]*(gm[i]+1)*mx(u[i],0), pc = 0; if (K[i] > 0) { D q = R/r0[i], ce = .1*K[i]/r0[i]; if (q > 1) { D z = q*q*q; if (en[i] > 4.2) z *= sq(q); pc = K[i]/en[i]*(z*q-1); ce = K[i]/r0[i]*z; } c2 += ce; }
    P[i] = pc + Pt[i]; cs[i] = sq(c2); D d = __builtin_fabs(dv[i])/R, c = sq(cv[3*i]*cv[3*i]+cv[3*i+1]*cv[3*i+1]+cv[3*i+2]*cv[3*i+2])/R; bal[i] = d/(d+c+1e-4*cs[i]/h[i]); dv[i] = P[i]/(R*R); Pt[i] = P[i]/(R*R); F *z = q4+4*i; z[0] = dv[i]; z[1] = cs[i]; z[2] = R; z[3] = bal[i]; wasm_v128_store(A1_+4*i, V(0));
  }
  v128_t mz = V(0); wasm_v128_store(A1_+4*NN, V(0));
  /* 壓力、黏滯與發熱 */
  for (int g = 0; g < nr; g++) {
    int i = ri_[g]; F *y = q4+4*i; v128_t pi = V(y[0]), ci = V(y[1]), di = V(y[2]), bi = V(y[3]), mi = V(vm[4*i+3]), a0 = V(0), a1 = a0, a2 = a0, a3 = a0;
    for (int k = rs_[g]; k < rs_[g+1]; k += 4) {
      int j0 = pj_[k], j1 = pj_[k+1], j2 = pj_[k+2], j3 = pj_[k+3]; F *o = pr + 6*k; v128_t G = L_(o), dx = L_(o+4), dy = L_(o+8), dz = L_(o+12), vd = L_(o+16), z = L_(o+20), mj = wasm_f32x4_make(vm[4*j0+3],vm[4*j1+3],vm[4*j2+3],vm[4*j3+3]); TR(L_(q4+4*j0),L_(q4+4*j1),L_(q4+4*j2),L_(q4+4*j3),pj,cj,dj,bj)
      mz = wasm_f32x4_min(mz,z); v128_t vis = M_(wasm_f32x4_div(M_(z,S_(M_(V(2.4),z),M_(V(.6),A_(ci,cj)))),A_(di,dj)),A_(bi,bj)), f = M_(A_(A_(pi,pj),vis),G), fi = M_(mj,f), fj = M_(mi,f), w = M_(vd,G), hv = M_(V(.5),vis);
      a0 = S_(a0,M_(fi,dx)); a1 = S_(a1,M_(fi,dy)); a2 = S_(a2,M_(fi,dz)); a3 = A_(a3,M_(M_(mj,w),A_(pi,hv)));
      TR(M_(fj,dx),M_(fj,dy),M_(fj,dz),M_(M_(mi,w),A_(pj,hv)),e0,e1,e2,e3) ADD(A1_,j0,e0); ADD(A1_,j1,e1); ADD(A1_,j2,e2); ADD(A1_,j3,e3);
    }
    F *e = A1_+4*i; e[0] += sum4(a0); e[1] += sum4(a1); e[2] += sum4(a2); e[3] += sum4(a3);
  }
  for (int i = lo; i < n; i++) { F *e = A1_+4*i; a[3*i] += e[0]; a[3*i+1] += e[1]; a[3*i+2] += e[2]; du[i] += e[3]; }
  D mu = 0; for (int k = 0; k < 4; k++) { F t[4]; wasm_v128_store(t, mz); if (-t[k] > mu) mu = -t[k]; }
  D hs = 1e9; for (int i = lo; i < n; i++) { D t = m[i]/rho[i], y = h[i]*.8; for (int k = 0; k < 6; k++) { D c = y*y*y; y *= (c+2*t)/(2*c+t); } D q = mn(hm[i], .7*h[i]+.375*y); h[i] = q; if (q < hs) hs = q; }
  out[0] = mu; out[1] = hs; out[2] = np;
}
