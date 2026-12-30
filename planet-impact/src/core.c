/* 星球撞擊實驗室：計算核心（WebAssembly SIMD）。
   每一步重建八元樹；同一葉節點的粒子共用互動名單，再用 SIMD 直接加總重力。 */
#include <wasm_simd128.h>
#define EX __attribute__((visibility("default")))
typedef double D; typedef float F; typedef unsigned char B;
extern unsigned char __heap_base; static unsigned long top; static int NN;
#define sq __builtin_sqrt
static inline D mx(D a, D b) { return a > b ? a : b; } static inline D mn(D a, D b) { return a < b ? a : b; }
static void *al(unsigned long n) { top = (top + 15) & ~15UL; void *p = (void *)top; top += n; long need = (long)((top + 65535) >> 16) - __builtin_wasm_memory_size(0); if (need > 0) __builtin_wasm_memory_grow(0, need); return p; }
static D *g0,*g1,tg,tp; static int age,llo,ln; static D *x,*v,*a,*nm,*m,*h,*rho,*u,*du,*P,*Pt,*cs,*K,*r0,*gm,*en,*hm,*bal,*pot,*nn,*cv,*dv; static B *alive; static int *pi_,*pj_,*ord,*tmp; static F *pr; static int cap, np; static D S_mu, S_hmin, *out;
typedef struct { D lo[3], hi[3], c[3], m, h, S[6]; int s, n, ch, nc; } Node; static Node *nd; static int nnod, ncap;
static F *lx,*ly,*lz,*lm,*lh; static int *lj, *stk; static F *qs[6]; static F *qx,*qy,*qz,*qm;
EX void *setup(int N) {
  top = (unsigned long)&__heap_base; NN = N; D **t[] = {&x,&v,&a,&nm,&cv,&g0,&g1}; age = 99; for (int i = 0; i < 7; i++) *t[i] = al(24UL * N);
  D **s[] = {&m,&h,&rho,&u,&du,&P,&Pt,&cs,&K,&r0,&gm,&en,&hm,&bal,&pot,&nn,&dv}; for (int i = 0; i < 17; i++) *s[i] = al(8UL * N);
  alive = al(N); cap = N * 72; pi_ = al(4UL * cap); pj_ = al(4UL * cap); pr = al(20UL * cap); ord = al(4UL * N); tmp = al(4UL * N); ncap = N * 2 + 64; nd = al(sizeof(Node) * ncap);
  F **f[] = {&lx,&ly,&lz,&lm,&lh,&qx,&qy,&qz,&qm}; for (int i = 0; i < 9; i++) *f[i] = al(4UL * (N + ncap + 16)); for (int i = 0; i < 6; i++) qs[i] = al(4UL * (ncap + 16)); lj = al(4UL * (N + 16)); stk = al(4UL * ncap);
  static void *tab[24]; void *q[] = {x,v,a,nm,m,h,rho,u,du,P,Pt,cs,K,r0,gm,en,hm,bal,pot,nn,alive}; for (int i = 0; i < 21; i++) tab[i] = q[i]; out = al(64); tab[21] = out; return tab;
}
static void split(int q, int dep) {
  Node *N = &nd[q]; int s = N->s, n = N->n; D lo[3] = {1e300,1e300,1e300}, hi[3] = {-1e300,-1e300,-1e300}, c[3] = {0,0,0}, M = 0, H = 0;
  for (int i = s; i < s + n; i++) { int j = ord[i]; D w = m[j]; M += w; if (h[j] > H) H = h[j]; for (int k = 0; k < 3; k++) { D z = x[3*j+k]; if (z < lo[k]) lo[k] = z; if (z > hi[k]) hi[k] = z; c[k] += w * z; } }
  for (int k = 0; k < 3; k++) { N->lo[k] = lo[k]; N->hi[k] = hi[k]; N->c[k] = c[k] / M; } N->m = M; N->h = H; for (int k = 0; k < 6; k++) N->S[k] = 0; for (int i = s; i < s + n; i++) { int j = ord[i]; D w = m[j], X = x[3*j]-N->c[0], Y = x[3*j+1]-N->c[1], Z = x[3*j+2]-N->c[2]; N->S[0] += w*X*X; N->S[1] += w*Y*Y; N->S[2] += w*Z*Z; N->S[3] += w*X*Y; N->S[4] += w*X*Z; N->S[5] += w*Y*Z; } N->nc = 0; N->ch = 0; if (n <= 10 || dep > 40 || nnod + 8 > ncap) return;
  D md[3]; for (int k = 0; k < 3; k++) md[k] = .5 * (lo[k] + hi[k]); int cnt[8] = {0,0,0,0,0,0,0,0};
#define OC(j) ((x[3*(j)] > md[0]) | (x[3*(j)+1] > md[1]) << 1 | (x[3*(j)+2] > md[2]) << 2)
  for (int i = s; i < s + n; i++) cnt[OC(ord[i])]++; int st[8], p = s; for (int k = 0; k < 8; k++) { st[k] = p; p += cnt[k]; } int w[8]; for (int k = 0; k < 8; k++) w[k] = st[k];
  for (int i = s; i < s + n; i++) { int j = ord[i]; tmp[w[OC(j)]++] = j; } for (int i = s; i < s + n; i++) ord[i] = tmp[i];
  int f = nnod, nc = 0; for (int k = 0; k < 8; k++) if (cnt[k]) { nd[nnod].s = st[k]; nd[nnod].n = cnt[k]; nnod++; nc++; } nd[q].ch = f; nd[q].nc = nc; for (int k = 0; k < nc; k++) split(f + k, dep + 1);
}
static inline F sum4(v128_t a) { return wasm_f32x4_extract_lane(a,0) + wasm_f32x4_extract_lane(a,1) + wasm_f32x4_extract_lane(a,2) + wasm_f32x4_extract_lane(a,3); }
static void grav(int lo, int n, D th2) {
  int c = 0; for (int i = lo; i < n; i++) if (alive[i]) ord[c++] = i; np = 0; if (!c) return; nd[0].s = 0; nd[0].n = c; nnod = 1; split(0, 0);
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
      int i = ord[e]; F X = x[3*i] - o[0], Y = x[3*i+1] - o[1], Z = x[3*i+2] - o[2], hi = h[i]; v128_t vx = wasm_f32x4_splat(X), vy = wasm_f32x4_splat(Y), vz = wasm_f32x4_splat(Z), vh = wasm_f32x4_splat(hi), one = wasm_f32x4_splat(1), hf = wasm_f32x4_splat(.5f), e3 = wasm_f32x4_splat(1.0f), c75 = wasm_f32x4_splat(7.5f), c3 = wasm_f32x4_splat(3), c38 = wasm_f32x4_splat(.375f), c15 = wasm_f32x4_splat(1.5f), f4 = wasm_f32x4_splat(5.29f), ax = wasm_f32x4_splat(0), ay = ax, az = ax, ph = ax;
      for (int k = 0; k < nq; k += 4) { v128_t dx = wasm_f32x4_sub(wasm_v128_load(qx+k),vx), dy = wasm_f32x4_sub(wasm_v128_load(qy+k),vy), dz = wasm_f32x4_sub(wasm_v128_load(qz+k),vz), r2 = wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(dx,dx),wasm_f32x4_mul(dy,dy)),wasm_f32x4_mul(dz,dz)), ri = wasm_f32x4_div(one,wasm_f32x4_sqrt(r2)), w = wasm_f32x4_mul(wasm_v128_load(qm+k),ri), i2 = wasm_f32x4_mul(ri,ri), i5 = wasm_f32x4_mul(ri,wasm_f32x4_mul(i2,i2)), S0 = wasm_v128_load(qs[0]+k), S1 = wasm_v128_load(qs[1]+k), S2 = wasm_v128_load(qs[2]+k), S3_ = wasm_v128_load(qs[3]+k), S4 = wasm_v128_load(qs[4]+k), S5 = wasm_v128_load(qs[5]+k);
#define M_ wasm_f32x4_mul
#define A_ wasm_f32x4_add
        v128_t sx = A_(A_(M_(S0,dx),M_(S3_,dy)),M_(S4,dz)), sy = A_(A_(M_(S3_,dx),M_(S1,dy)),M_(S5,dz)), sz = A_(A_(M_(S4,dx),M_(S5,dy)),M_(S2,dz)), ds = A_(A_(M_(sx,dx),M_(sy,dy)),M_(sz,dz)), tr = A_(A_(S0,S1),S2), f = A_(M_(w,i2),M_(i5,wasm_f32x4_sub(M_(c75,M_(ds,i2)),M_(c15,tr)))), g = M_(c3,i5);
        ph = A_(ph,w); ax = A_(ax,wasm_f32x4_sub(M_(f,dx),M_(g,sx))); ay = A_(ay,wasm_f32x4_sub(M_(f,dy),M_(g,sy))); az = A_(az,wasm_f32x4_sub(M_(f,dz),M_(g,sz))); }
      for (int k = 0; k < nl4; k += 4) {
        v128_t dx = wasm_f32x4_sub(wasm_v128_load(lx+k),vx), dy = wasm_f32x4_sub(wasm_v128_load(ly+k),vy), dz = wasm_f32x4_sub(wasm_v128_load(lz+k),vz), r2 = wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(dx,dx),wasm_f32x4_mul(dy,dy)),wasm_f32x4_mul(dz,dz)), H = wasm_f32x4_mul(hf,wasm_f32x4_add(vh,wasm_v128_load(lh+k))), H2 = wasm_f32x4_mul(H,H), R2 = wasm_f32x4_mul(e3,H2), in = wasm_f32x4_lt(r2,R2), rr = wasm_v128_bitselect(R2,r2,in), ri = wasm_f32x4_div(one,wasm_f32x4_sqrt(rr)), i2 = wasm_f32x4_mul(ri,ri), M = wasm_v128_load(lm+k), q2 = wasm_v128_and(in,wasm_f32x4_sub(one,wasm_f32x4_mul(r2,i2))), w = wasm_f32x4_mul(wasm_f32x4_mul(M,ri),wasm_f32x4_add(one,wasm_f32x4_mul(q2,wasm_f32x4_add(hf,wasm_f32x4_mul(c38,q2))))), f = wasm_f32x4_mul(wasm_f32x4_mul(M,wasm_f32x4_mul(ri,i2)),wasm_f32x4_add(one,wasm_f32x4_mul(c15,q2)));
        ph = wasm_f32x4_add(ph,w); ax = wasm_f32x4_add(ax,wasm_f32x4_mul(f,dx)); ay = wasm_f32x4_add(ay,wasm_f32x4_mul(f,dy)); az = wasm_f32x4_add(az,wasm_f32x4_mul(f,dz));
        int bm = wasm_i32x4_bitmask(wasm_f32x4_lt(r2,wasm_f32x4_mul(f4,H2))); while (bm) { int b = __builtin_ctz(bm); bm &= bm - 1; int j = lj[k+b]; if (j > i && np < cap) { pi_[np] = i; pj_[np++] = j; } }
      }
      g1[3*i] = sum4(ax); g1[3*i+1] = sum4(ay); g1[3*i+2] = sum4(az); pot[i] = -(sum4(ph) - m[i] * 1.875 / hi);
    }
  }
}
EX void forces(int lo, int n, D th2, D t, int every) {
  /* 重力每 every 步重算，中間用前兩次結果做線性外插，避免方向落後 */
  if (++age >= every || lo != llo || n != ln) { int first = lo != llo || n != ln || age > 90; if (!first) for (int k = 3*lo; k < 3*n; k++) g0[k] = g1[k]; tp = tg; tg = t; for (int i = lo; i < n; i++) if (!alive[i]) g1[3*i] = g1[3*i+1] = g1[3*i+2] = 0; grav(lo, n, th2); if (first) { for (int k = 3*lo; k < 3*n; k++) g0[k] = g1[k]; tp = t - 1; } age = 0; llo = lo; ln = n; }
  D al_ = tg > tp ? (t - tg) / (tg - tp) : 0; if (al_ > 1.2) al_ = 1.2; for (int k = 3*lo; k < 3*n; k++) a[k] = g1[k] + (g1[k] - g0[k]) * al_;
  const D S3 = .3183098861837907;
  for (int i = lo; i < n; i++) { rho[i] = m[i] * S3 / (h[i] * h[i] * h[i]); du[i] = dv[i] = nn[i] = 0; for (int k = 3*i; k < 3*i+3; k++) nm[k] = cv[k] = 0; }
  for (int p = 0; p < np; p++) {
    int i = pi_[p], j = pj_[p]; if (!(alive[i] & alive[j])) { pr[5*p] = 0; continue; } D dx = x[3*i]-x[3*j], dy = x[3*i+1]-x[3*j+1], dz = x[3*i+2]-x[3*j+2], r = sq(dx*dx+dy*dy+dz*dz)+1e-12, H = .5*(h[i]+h[j]), hi = 1/H, q = r*hi, s = S3*hi*hi*hi, W, G; F *R = pr + 5*p; if (q >= 2) { R[0] = 0; continue; }
    if (q < 1) { W = s*(1-1.5*q*q+.75*q*q*q); G = s*hi*(-3*q+2.25*q*q); } else { D t = 2-q; W = s*.25*t*t*t; G = -s*hi*.75*t*t; } G /= r; D mi = m[i], mj = m[j]; rho[i] += mj*W; rho[j] += mi*W; nn[i]++; nn[j]++;
    D vx = v[3*i]-v[3*j], vy = v[3*i+1]-v[3*j+1], vz = v[3*i+2]-v[3*j+2], vd = vx*dx+vy*dy+vz*dz, vr = vd*G; dv[i] -= mj*vr; dv[j] -= mi*vr; D cx = (vy*dz-vz*dy)*G, cy = (vz*dx-vx*dz)*G, cz = (vx*dy-vy*dx)*G, wi = mj*G, wj = mi*G;
    cv[3*i] += mj*cx; cv[3*i+1] += mj*cy; cv[3*i+2] += mj*cz; cv[3*j] += mi*cx; cv[3*j+1] += mi*cy; cv[3*j+2] += mi*cz; nm[3*i] += wi*dx; nm[3*i+1] += wi*dy; nm[3*i+2] += wi*dz; nm[3*j] -= wj*dx; nm[3*j+1] -= wj*dy; nm[3*j+2] -= wj*dz;
    R[0] = G; R[1] = dx; R[2] = dy; R[3] = dz; R[4] = vd;
  }
  for (int i = lo; i < n; i++) {
    D R = rho[i]; Pt[i] = gm[i]*R*(K[i] > 0 ? u[i]*u[i]/(u[i]+.06*K[i]/r0[i]) : u[i]); D c2 = gm[i]*(gm[i]+1)*mx(u[i],0), pc = 0; if (K[i] > 0) { D q = R/r0[i], ce = .1*K[i]/r0[i]; if (q > 1) { D z = q*q*q; if (en[i] > 4.2) z *= sq(q); pc = K[i]/en[i]*(z*q-1); ce = K[i]/r0[i]*z; } c2 += ce; }
    P[i] = pc + Pt[i]; cs[i] = sq(c2); D d = __builtin_fabs(dv[i])/R, c = sq(cv[3*i]*cv[3*i]+cv[3*i+1]*cv[3*i+1]+cv[3*i+2]*cv[3*i+2])/R; bal[i] = d/(d+c+1e-4*cs[i]/h[i]); dv[i] = P[i]/(R*R); Pt[i] = P[i]/(R*R);
  }
  D mu = 0;
  for (int p = 0; p < np; p++) {
    F *R = pr + 5*p; D G = R[0]; if (G == 0) continue; int i = pi_[p], j = pj_[p]; D dx = R[1], dy = R[2], dz = R[3], vd = R[4], vis = 0; if (vd < 0) { D H = .5*(h[i]+h[j]), z = H*vd/(dx*dx+dy*dy+dz*dz+.01*H*H); if (-z > mu) mu = -z; vis = (-.6*(cs[i]+cs[j])*z+2.4*z*z)/(rho[i]+rho[j])*(bal[i]+bal[j]); }
    D f = (dv[i]+dv[j]+vis)*G, fi = m[j]*f, fj = m[i]*f, w = vd*G; a[3*i] -= fi*dx; a[3*i+1] -= fi*dy; a[3*i+2] -= fi*dz; a[3*j] += fj*dx; a[3*j+1] += fj*dy; a[3*j+2] += fj*dz; du[i] += m[j]*w*(Pt[i]+.5*vis); du[j] += m[i]*w*(Pt[j]+.5*vis);
  }
  D hs = 1e9; for (int i = lo; i < n; i++) { D t = m[i]/rho[i], y = h[i]*.8; for (int k = 0; k < 6; k++) { D c = y*y*y; y *= (c+2*t)/(2*c+t); } D q = mn(hm[i], .7*h[i]+.375*y); h[i] = q; if (q < hs) hs = q; }
  out[0] = mu; out[1] = hs; out[2] = np;
}
