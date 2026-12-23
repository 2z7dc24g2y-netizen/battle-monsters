/* 紙上武林・水墨特效引擎
 * 用一張毛筆材質圖（fx/fx_brush.webp）沿任意曲線貼出真正的筆觸：起筆濃、收筆飛白。
 * 主程式先 BFX.bind({ctx,FX,A,B,GS,cam})，之後呼叫：wfxAdd / drawWf（兵器）、bossFx / drawBoss2（掌門）、drawTrail（刀光）、drawPart（粒子）。 */
const BFX=(()=>{
let ctx,FX,A,B,GS,cam;const bind=o=>({ctx,FX,A,B,GS,cam}=o);
const BR={ok:0,at:{b1:[0,0,640,110],b2:[0,112,640,110],b3:[0,224,640,96],b4:[0,322,640,72],s1:[0,396,200,200],s2:[202,396,200,200],s3:[404,396,200,200],r1:[642,0,300,300],c1:[642,302,250,226]},tn:{},low:0,ms:16};
const BRI=new Image();BRI.onload=()=>{BR.ok=1;setTimeout(warm,300)};BRI.src='fx/fx_brush.webp';
const INK='#14141b',CIN='#c8321e',GOLD='#d9a527',PAPER='#fff8e6';
function tint(n,c){const k=n+c;let t=BR.tn[k];if(t)return t;const r=BR.at[n],s=n[0]==='b'?.8:.9;t=document.createElement('canvas');t.width=Math.round(r[2]*s);t.height=Math.round(r[3]*s);const g=t.getContext('2d');
  g.drawImage(BRI,r[0],r[1],r[2],r[3],0,0,t.width,t.height);if(c!==INK){g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,t.width,t.height)}return BR.tn[k]=t}
const c01=x=>x<0?0:x>1?1:x,sg=(k,a,b)=>c01((k-a)/(b-a)),eo=x=>1-(1-c01(x))**3,eo5=x=>1-(1-c01(x))**5,ein=x=>{x=c01(x);return x*x*x},mix=(a,b,k)=>a+(b-a)*k;
const fr=(s,i)=>{const v=Math.sin(s*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)};
/* 路徑產生器：回傳 u(0~1) → [x,y] */
const ln=(x0,y0,x1,y1)=>u=>[x0+(x1-x0)*u,y0+(y1-y0)*u];
const qb=(x0,y0,x1,y1,x2,y2)=>u=>{const v=1-u;return[v*v*x0+2*v*u*x1+u*u*x2,v*v*y0+2*v*u*y1+u*u*y2]};
const ar=(x,y,rx,ry,a0,a1,ro=0)=>{const c=Math.cos(ro),s=Math.sin(ro);return u=>{const a=a0+(a1-a0)*u,p=Math.cos(a)*rx,q=Math.sin(a)*ry;return[x+p*c-q*s,y+p*s+q*c]}};
/* 筆觸：把材質切片沿曲線貼上，q→p 為目前看得到的一段（p 是筆尖） */
function rb(n,c,fn,q,p,w,al=1,N=20){if(!BR.ok||al<=.01||p-q<.004)return;const t=tint(n,c),tw=t.width,th=t.height;if(BR.low)N=Math.max(3,N*.6|0);
  const P=[];for(let i=0;i<=N;i++)P.push(fn(q+(p-q)*i/N));const D=[];for(let i=0;i<N;i++)D.push(Math.atan2(P[i+1][1]-P[i][1],P[i+1][0]-P[i][0]));
  const a0=ctx.globalAlpha;ctx.globalAlpha=a0*c01(al);
  for(let i=0;i<N;i++){const L=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);if(L<.01)continue;const b=i?bend(D[i]-D[i-1]):0,e=a0*al>.96?.35+Math.min(w*.3,w*.5*Math.tan(Math.min(1,Math.abs(b)/2))):.25;
    const s0=Math.max(0,i/N*tw-e/L*tw/N),s1=Math.min(tw,(i+1)/N*tw+.35/L*tw/N);
    ctx.save();ctx.translate(P[i][0],P[i][1]);ctx.rotate(D[i]);ctx.drawImage(t,s0,0,s1-s0,th,-(i/N*tw-s0)*L*N/tw,-w/2,(s1-s0)*L*N/tw,w);ctx.restore()}
  ctx.globalAlpha=a0}
const bend=d=>{while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;return d};
function st(n,c,x,y,w,h,ro=0,al=1){if(!BR.ok||al<=.01||w<=0)return;const a0=ctx.globalAlpha;ctx.globalAlpha=a0*c01(al);ctx.save();ctx.translate(x,y);ctx.rotate(ro);ctx.drawImage(tint(n,c),-w/2,-h/2,w,h);ctx.restore();ctx.globalAlpha=a0}
/* 橢圓墨圈：先壓扁再轉，看起來像立體的氣圈 */
function rg(c,x,y,rx,ry,ro,sp,al){if(!BR.ok||al<=.01)return;const a0=ctx.globalAlpha;ctx.globalAlpha=a0*c01(al);ctx.save();ctx.translate(x,y);ctx.rotate(ro);ctx.scale(rx/140,ry/140);ctx.rotate(sp);ctx.drawImage(tint('r1',c),-150,-150,300,300);ctx.restore();ctx.globalAlpha=a0}
function tx(s,x,y,z,c,al=1,sk){if(al<=.01)return;const a0=ctx.globalAlpha;ctx.globalAlpha=a0*c01(al);ctx.font=`700 ${z}px "LXGW WenKai TC","PingFang TC",serif`;ctx.textAlign='center';ctx.textBaseline='middle';if(sk){ctx.lineWidth=z*.16;ctx.lineJoin='round';ctx.strokeStyle=sk;ctx.strokeText(s,x,y)}ctx.fillStyle=c;ctx.fillText(s,x,y);ctx.textBaseline='alphabetic';ctx.globalAlpha=a0}
function seal(s,x,y,z,k,al,ro=-.12){if(al<=.01)return;const a0=ctx.globalAlpha;ctx.globalAlpha=a0*c01(al);ctx.save();ctx.translate(x,y);ctx.rotate(ro);const q=1+.9*(1-eo5(k/.14));ctx.scale(q,q);
  ctx.fillStyle=CIN;ctx.beginPath();const r=z/2;for(let i=0;i<16;i++){const e=i/16*4,s0=e|0,u=(e-s0)*2-1,j=1-fr(z,i)*.09,p=[[u,-1],[1,u],[-u,1],[-1,-u]][s0];ctx.lineTo(p[0]*r*j,p[1]*r*j)}ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,240,228,.85)';ctx.lineWidth=z*.035;ctx.strokeRect(-r*.78,-r*.78,r*1.56,r*1.56);tx(s,0,z*.03,z*.62,'#fff3ea');ctx.restore();ctx.globalAlpha=a0}
/* 閃電：墨邊、金身、白芯，筆畫由粗到細並分岔 */
function bolt(x0,y0,x1,y1,sd,w,al=1,br=1){if(al<=.01)return;const n=9,P=[[x0,y0]],dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;for(let i=1;i<n;i++){const o=(fr(sd,i)-.5)*L*.2*(i%2?1:-1)-(i%2?1:-1)*L*.045;P.push([x0+dx*(i+fr(sd,i+30)*.4-.2)/n+nx*o,y0+dy*(i+fr(sd,i+30)*.4-.2)/n+ny*o])}P.push([x1,y1]);
  const a0=ctx.globalAlpha;ctx.globalAlpha=a0*c01(al);ctx.lineJoin='miter';ctx.miterLimit=5;
  for(const[m,c]of[[1.9,INK],[1,'#ffc928'],[.42,'#fffbe0']]){const l=[],r=[];for(let i=0;i<P.length;i++){const p=P[Math.max(0,i-1)],q=P[Math.min(P.length-1,i+1)],a=Math.atan2(q[1]-p[1],q[0]-p[0]),h=w*m*.5*(1-i/P.length*.8)*(.7+fr(sd,i+9)*.6);l.push([P[i][0]-Math.sin(a)*h,P[i][1]+Math.cos(a)*h]);r.unshift([P[i][0]+Math.sin(a)*h,P[i][1]-Math.cos(a)*h])}
    ctx.fillStyle=c;ctx.beginPath();for(const p of l.concat(r))ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill()}
  ctx.globalAlpha=a0;if(br)for(const i of[3,6]){const a=Math.atan2(dy,dx)+(i%2?.8:-.8),l=L*.24;bolt(P[i][0],P[i][1],P[i][0]+Math.cos(a)*l,P[i][1]+Math.sin(a)*l,sd+i,w*.5,al,0)}}
/* 地裂：以 x 為中心往兩側長 */
function crack(x,p,al,R,sd,em=1){if(al<=.01)return;const a0=ctx.globalAlpha;ctx.globalAlpha=a0*c01(al);
  for(const s of[-1,1]){const N=9,m=Math.max(1,N*p),U=[],D=[];for(let i=0;i<=m;i++){const u=i/N,px=x+s*R*u,py=5+(fr(sd,i+s*20)-.5)*9*(i?1:0),h=(1-u)*6.5*p*(.6+fr(sd,i+60)*.8)+.6;U.push([px,py-h]);D.unshift([px+3,py+h])}
    for(const[g,c]of em?[[1.7,'rgba(200,50,30,.8)'],[1,INK]]:[[1,INK]]){ctx.fillStyle=c;ctx.beginPath();const all=U.concat(D);for(const q of all)ctx.lineTo(q[0],5+(q[1]-5)*g);ctx.closePath();ctx.fill()}
    ctx.strokeStyle=INK;ctx.lineWidth=1.6;for(const i of[2,4,6])if(i<m){const q=U[i];ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(q[0]+s*14*p,q[1]-7-fr(sd,i)*5);ctx.moveTo(q[0]+4,8);ctx.lineTo(q[0]+s*20*p,15+fr(sd,i)*6);ctx.stroke()}}
  ctx.globalAlpha=a0}
/* ===== 粒子 ===== */
const cap=n=>BR.low?Math.ceil(n*.5):n;
function pp(o){if(FX.parts.length<(BR.low?90:190))FX.parts.push(o)}
function petals(x,y,dir,n,c){for(let i=0;i<cap(n);i++){const a=(Math.random()-.5)*1.9,s=60+Math.random()*230;pp({x,y,vx:Math.cos(a)*s*dir,vy:Math.sin(a)*s-50,l:.8+Math.random()*.6,m:1.4,r:3+Math.random()*2.6,c,g:70,lf:1,sd:Math.random()*6.3})}}
function shards(x,y,n,v=1){for(let i=0;i<cap(n);i++){const r=2.5+Math.random()*Math.random()*11;pp({x:x+(Math.random()-.5)*46,y:y-3,vx:(Math.random()-.5)*330*v,vy:(-130-Math.random()*300)*v*(1-r/26),l:.75+Math.random()*.5,m:.9,r,c:i%3?'#6d6153':'#4b433a',g:820,rk:1,sd:Math.random()*9})}}
function embers(x,y,n,c='#f08a30'){for(let i=0;i<cap(n);i++)pp({x:x+(Math.random()-.5)*70,y:y-Math.random()*30,vx:(Math.random()-.5)*70,vy:-50-Math.random()*150,l:.5+Math.random()*.6,m:1,r:1.2+Math.random()*2,c:i%3?c:'#ffd76a',g:-40})}
function drops(x,y,n,c){for(let i=0;i<cap(n);i++){const a=-Math.PI*Math.random(),s=90+Math.random()*260;pp({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.6+Math.random()*.4,m:.9,r:1.6+Math.random()*3,c,g:620,dp:1})}}
function smoke(x,y,n,c,v=1){for(let i=0;i<cap(n);i++)pp({x:x+(Math.random()-.5)*40,y:y-Math.random()*10,vx:(Math.random()-.5)*150*v,vy:-Math.random()*50*v,l:.7+Math.random()*.5,m:1.2,r:16+Math.random()*20,c,g:-20,ck:1,sd:Math.random()*6.3})}
function drawPart(q){const a=c01(q.l/q.m);
  if(q.ck){const u=1-a;st('c1',q.c,q.x,q.y,q.r*(1+u*1.6),q.r*(.85+u*1.3),q.sd+u*.5,a*.55);return 1}
  if(q.lf){const r=q.r,t=q.sd+q.l*7;ctx.globalAlpha=Math.min(1,a*2.2);ctx.save();ctx.translate(q.x+Math.sin(t)*4,q.y);ctx.rotate(t*.6);ctx.scale(1,.35+.6*Math.abs(Math.sin(t)));ctx.fillStyle=q.c;ctx.beginPath();ctx.moveTo(-r*1.3,0);ctx.quadraticCurveTo(0,-r*1.25,r*1.3,0);ctx.quadraticCurveTo(0,r*1.25,-r*1.3,0);ctx.fill();ctx.restore();return 1}
  if(q.rk){ctx.globalAlpha=Math.min(1,a*2.5);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.sd+q.l*q.vx*.05);ctx.beginPath();for(let i=0;i<6;i++){const g=i/6*6.283,r=q.r*(.62+fr(q.sd,i)*.55);ctx.lineTo(Math.cos(g)*r,Math.sin(g)*r)}ctx.closePath();ctx.fillStyle=q.c;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=Math.min(1.8,q.r*.28);ctx.stroke();ctx.restore();return 1}
  if(q.dp||q.line){const v=Math.hypot(q.vx,q.vy)||1,ux=q.vx/v,uy=q.vy/v,L=q.line?Math.min(24,v*.05):Math.min(13,v*.035)+q.r,w=q.r*(q.line?.8:1);ctx.globalAlpha=Math.min(1,a*1.8);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,w,0,6.283);ctx.moveTo(q.x-uy*w,q.y+ux*w);ctx.lineTo(q.x-ux*L,q.y-uy*L);ctx.lineTo(q.x+uy*w,q.y-ux*w);ctx.fill();return 1}
  if(q.blot){const g=q.y>=-.5&&q.vy===0,v=Math.hypot(q.vx,q.vy),L=g?1.9:1+Math.min(1.6,v*.006);ctx.globalAlpha=Math.min(1,a*1.6);ctx.save();ctx.translate(q.x,q.y);if(!g)ctx.rotate(Math.atan2(q.vy,q.vx));ctx.fillStyle=q.c;ctx.beginPath();ctx.ellipse(0,0,q.r*L,q.r*(g?.38:.72),0,0,6.283);ctx.fill();ctx.restore();return 1}
  return 0}
/* ===== 刀光：沿兵器尖端的實際軌跡下筆 ===== */
const TRC={sword:['b4','#27456f','#e9f1f7',.34],dao:['b1',INK,CIN,.72],axe:['b1',INK,'#8a3a1c',.95],staff:['b2','#4a2f18','#c08a3e',.6],fist:['b2',INK,GOLD,.5]};
function drawTrail(F){const t=F.trail,n=t.length;if(n<4)return;const c=TRC[F.blade]||TRC.dao,S=[];for(let i=0;i<n;i++)S.push([mix(t[i][0][0],t[i][1][0],.3),mix(t[i][0][1],t[i][1][1],.3)]);
  const cr=u=>{const f=u*(n-1),i=Math.min(n-2,f|0),k=f-i,a=S[Math.max(0,i-1)],b=S[i],d=S[i+1],e=S[Math.min(n-1,i+2)],h=j=>.5*(2*b[j]+(d[j]-a[j])*k+(2*a[j]-5*b[j]+4*d[j]-e[j])*k*k+(3*b[j]-a[j]-3*d[j]+e[j])*k*k*k);return[h(0),h(1)]};
  const l=t[n-1],w=Math.max(12,Math.hypot(l[0][0]-l[1][0],l[0][1]-l[1][1])*1.7*c[3]+8);rb(c[0],c[1],cr,0,1,w,1,36);rb('b4',c[2],cr,.12,1,w*.3,1,30)}
/* 預先上色：載入後分批備好常用筆色，第一次出招才不會頓 */
function warm(){const L=[];for(const c of[INK,CIN,'#c8901c','#a8431f','#8a5a2b','#3d6594'])for(const n of['b1','b2','b4','r1'])L.push([n,c]);for(const n of['s1','s2','s3'])L.push([n,INK],[n,CIN]);for(const k in TRC)L.push([TRC[k][0],TRC[k][1]],['b4',TRC[k][2]]);L.push(['b4',PAPER],['b1','#2f5788'],['c1','#7d7263'],['c1','#a08a66'],['c1','#8d8474']);
  (function f(){const q=L.pop();if(q){tint(q[0],q[1]);setTimeout(f,20)}})()}
/* ===== 兵器特效 ===== lv：0 一式、1 二式重擊、2 絕式 */
function wfxAdd(w,x,y,dir,lv,big){const s=FX.fx.filter(f=>f.k==='wf');if(s.length>3)s[0].t=s[0].d;
  FX.fx.push({k:'wf',w,x,y,dir,lv,n:GS.wn=((GS.wn||0)+1)%4,sd:Math.random()*99,t:0,d:[.62,.85,1.15][lv]});
  if(w==='sword')petals(x,y,dir,[4,8,18][lv],'#d9657a');
  else if(w==='dao')petals(x,y,dir,[3,7,14][lv],'#c4532a');
  else if(w==='axe'){shards(x,0,[7,13,24][lv],[.8,1,1.35][lv]);smoke(x,0,[2,4,8][lv],'#7d7263',1.4)}
  else if(w==='staff'){smoke(x,0,[1,3,7][lv],'#a08a66',1.6);petals(x,y,dir,[2,6,10][lv],'#8a9a3c')}
  else smoke(x,y,[1,2,4][lv],'#8d8474',1.2)}
function drawWf(f,k){const lv=f.lv,g=f.y,al=1-ein(sg(k,.38,1)),p=eo5(k/[.24,.2,.16][lv]),q=ein(sg(k,.3,1))*.8,v=f.n;ctx.globalAlpha=1;ctx.save();ctx.translate(f.x,g);ctx.scale(f.dir,1);
  if(f.w==='sword'){
    if(lv<2){const r=[-.16,.32,-.42,.1][v];ctx.rotate(r);const L=lv?150:112;rb('b4',INK,ln(-L,3,L*1.05,-2),q,p,lv?30:20,al);rb('b4','#3d6594',ln(-L*.9,-3,L,-4),q,p,lv?14:9,al);rb('b4',PAPER,ln(-L*.6,0,L,-1),q,p,lv?7:5,al,10);
      if(lv){rb('b2',INK,ar(-34,0,92,70,-1.5,1.25),q,eo5(sg(k,.06,.3)),30,al*.9);rb('b4','#9fc0dd',ar(-38,0,86,64,-1.35,1.1),q,eo5(sg(k,.08,.32)),10,al)}}
    else{ // 直刺穿雲
      const L=250;for(const s of[-1,1])for(let i=0;i<3;i++)st('c1','#5f6f86',-70+i*64+30*k*s,s*(16+eo(k*1.3)*(46+i*8)),120+i*14,72,s*.2+i,al*.5);
      for(let i=0;i<6;i++){const y=(i-2.5)*13+(i%2?3:-2),d=.02*i;rb('b4',i%2?INK:'#3d6594',ln(-L*.8+i*17,y,L*(.5+fr(f.sd,i)*.5),y*.4),q,eo5(sg(k,d,.2+d)),7,al*.8,9)}
      rb('b1',INK,ln(-L,2,L,-1),q*.7,p,46,al);rb('b1','#2f5788',ln(-L*.95,0,L*.98,-1),q*.7,p,27,al);rb('b4',PAPER,ln(-L*.8,0,L,-1),q*.7,p,13,al,12);
      for(let i=0;i<3;i++){const e=eo(sg(k,.05+i*.06,.6+i*.08));rg(i?'#3d6594':INK,-60+i*72,0,(9+e*9),(18+e*(58-i*10)),0,i*2+k*2,al*(1-e*.35))}}}
  else if(f.w==='dao'){
    const cr=(a0,a1,R,w,d,o)=>{const pp=eo5(sg(k,d,d+.2));rb('b1',INK,ar(-R*.45,0,R,R*.86,a0,a1,o),q,pp,w,al);rb('b2',CIN,ar(-R*.45,0,R*.83,R*.7,a0+.1,a1-.12,o),q,pp,w*.6,al);rb('b2','#c8901c',ar(-R*.45,0,R+w*.5,R*.86+w*.5,a0+.3,a1-.02,o),q,pp,w*.2,al)};
    if(lv===0)v%2?cr(1.7,-1.5,78,40,0,.3):cr(-1.9,1.25,78,40,0,0);
    else if(lv===1){cr(-2.1,1.3,100,56,0,.1);cr(1.9,-1.2,80,34,.1,.2)}
    else{ctx.save();ctx.scale(1,.62);const e=eo(k/.35);rb('b1',INK,ar(0,10,150,150,2.7,-3.2),q*.6,e,64,al,34);rb('b2',CIN,ar(0,10,128,128,2.6,-3.1),q*.6,e,34,al,32);rb('b2','#c8901c',ar(0,10,186,186,2.4,-3.2),q*.6,e,15,al,34);ctx.restore();cr(-2.2,1.35,120,66,.1,-.2);cr(2,-1.3,112,48,.2,.25)}}
  else if(f.w==='axe'){
    const H=lv===2?230:lv?160:130,w=[56,74,112][lv];
    if(lv===1&&v%2){rb('b1',INK,ar(-20,10,120,40,2.8,-.6),q,p,70,al);rb('b2','#a8431f',ar(-20,8,108,32,2.7,-.5),q,p,34,al)}
    else{rb('b1',INK,qb(-46,-H,46,-H*.55,14,-g+4),q*.8,p,w,al);rb('b2','#a8431f',qb(-34,-H*.95,40,-H*.55,10,-g),q*.8,p,w*.5,al);rb('b2','#e08a2a',qb(-46+w*.5,-H*1.02,46+w*.55,-H*.6,14+w*.55,-g),q*.8,p,w*.2,al)}
    ctx.translate(0,-g);const e=eo(sg(k,.1,.4));crack(0,e,1-ein(sg(k,.55,1)),[70,105,190][lv],f.sd,1);
    for(let i=0;i<(lv?2:1);i++){const r=eo(sg(k,.1+i*.09,.75));rg(i?'#8d7f6b':INK,0,4,r*(80+lv*52+i*30),r*(13+lv*8+i*4),0,i*2+1,al*(1-r*.5))}
    if(lv===2)for(let i=0;i<7;i++){const s=i-3,h=(118-Math.abs(s)*24)*eo5(sg(k,.12+Math.abs(s)*.03,.34));rb('b1',i%2?'#5b5148':INK,ln(s*30,6,s*39,-h),0,1,27,al,6)}}
  else if(f.w==='staff'){
    if(lv<2&&!(lv===1&&v%2)){for(let i=0;i<5;i++){const y=(i-2)*(lv?15:10),d=i*.028,l=112-Math.abs(i-2)*14;rb(i===2?'b1':'b2',i===2?INK:i%2?'#6b4423':'#b98a4a',ln(-l,y*1.6,l*.8,y*.35),q,eo5(sg(k,d,d+.2)),i===2?(lv?30:22):11,al*(i===2?1:.75),9)}
      const e=eo(k*1.4);rg(INK,30,0,8+e*12,14+e*(lv?52:34),0,k*3,al*(1-e*.4))}
    else if(lv===1){for(let i=0;i<3;i++)rb(i?'b2':'b1',[INK,'#8a5a2b','#c79b55'][i],ar(-10,0,104-i*17,58-i*9,3+i*.3,-1.4+i*.3),q,eo5(sg(k,i*.04,.24+i*.04)),[40,20,12][i],al*(1-i*.12),24)}
    else{ // 劈山立棍：一棍化作擎天墨柱
      for(let i=0;i<5;i++){const a=(i-4)*.2,d=i*.022,s=i===4;ctx.save();ctx.translate(20,-g);ctx.rotate(a*1.15);rb(s?'b1':'b2',s?INK:'#8a5a2b',ln(-8,-300,0,2),q*.7,eo5(sg(k,d,d+.15)),s?58:32,al*(s?1:.26+i*.12),9);if(s)rb('b4','#e8b955',ln(-14,-290,-5,0),q*.7,eo5(sg(k,d,d+.15)),12,al,8);ctx.restore()}
      ctx.translate(20,-g);crack(0,eo(sg(k,.12,.4)),1-ein(sg(k,.55,1)),150,f.sd,0);for(let i=0;i<3;i++){const r=eo(sg(k,.12+i*.08,.8));rg(i%2?'#8a5a2b':INK,0,4,r*(118+i*42),r*(20+i*7),0,i*2,al*(1-r*.45))}}}
  else{ // 拳：氣浪
    const n=[2,3,5][lv];for(let i=0;i<n;i++){const e=eo(sg(k,i*.05,.55+i*.06));rg(i%2?(lv?CIN:'#8d8474'):INK,-20+i*(lv?26:20)+e*26,0,(10+e*(14+lv*6)),(15+e*(38+lv*15-i*5)),0,i*1.7+k*2.6,al*(1-e*.4))}
    for(let i=0;i<(lv?12:8);i++){const a=(i/(lv?12:8)-.5)*(lv===2?6:3.2)+fr(f.sd,i)*.2,r0=20+eo(k*1.6)*26,r1=r0+44+fr(f.sd,i+7)*(lv?74:40);rb('b4',i%4?INK:lv?GOLD:CIN,ln(Math.cos(a)*r1,Math.sin(a)*r1*.8,Math.cos(a)*r0,Math.sin(a)*r0*.8),0,1-q*.8,8+lv*3,al*eo(k*9),5)}
    if(lv===2){ctx.translate(0,-g);for(let i=0;i<7;i++){const y=-6-i*25,r=24+i*13,a=k*13+i*.9;rb(i%2?'b2':'b1',i%3===1?CIN:INK,ar(10+Math.sin(k*9+i*.6)*7,y,r,r*.3,a,a+4.3),0,eo(k*4),21-i,al*.95,18)}}}
  ctx.restore()}
/* 打擊點：墨爆 + 印章 */
function drawImp(f,k){const al=1-ein(sg(k,.35,1)),e=eo5(k*3),s=f.big?128:84;ctx.globalAlpha=1;st('s'+(1+(f.sd*3|0)),INK,f.x,f.y,s*e,s*e,f.sd*6,al*.85);st('s'+(1+((f.sd*7)%3|0)),CIN,f.x+4,f.y+3,s*.6*e,s*.6*e,f.sd*9+1,al*.9);
  if(f.ch)seal(f.ch,f.x+f.dir*(f.big?34:26),f.y-(f.big?38:28),f.big?36:25,k,1-ein(sg(k,.6,1)))}
/* 蓄勢：墨氣往身上收攏 */
function drawChg(f,k){const F=f.F,x=F.x,y=(F.P.nk[1]+F.P.hip[1])/2,al=Math.sin(c01(k)*Math.PI);ctx.globalAlpha=1;for(let i=0;i<9;i++){const a=i/9*6.283+k*2.4,u=(k*1.6+fr(f.sd,i))%1,R=mix(112,20,u*u);rb('b4',i%3?f.c:INK,ar(x,y,R,R*.8,a-.75,a),0,1,9*(1-u*.5),al*Math.sin(u*3.14),8)}rg(f.c,x,2,34+k*26,8+k*5,0,k*5,al)}
/* ===== 八位掌門專屬特效（每位兩招） ===== */
const BC=[0,'#2a63a8','#2f8f4a','#5f9a34','#d8481f','#4a4a52','#e0a800','#5a4a94','#3f86bd'];
function bossFx(v,m){FX.fx.push({k:'bm',v,m,sd:Math.random()*99,bx:B.x,t:0,d:1.5});const x=A.x;
  if(v===1){drops(x,-30,m?22:8,'#3f86cf')}else if(v===2&&m)petals(x,-60,-1,8,'#c83a3a');else if(v===3)petals(x,-60,-1,14,m?'#d8b52c':'#5f9a34');
  else if(v===4&&!m){embers(x,0,26);smoke(x,-70,4,'#5b5148')}else if(v===5&&m){shards(x,0,18,1.1);smoke(x,0,6,'#7d7263',1.5)}
  else if(v===7&&m){shards(x,0,14);drops(x,-60,16,'#3b6ea5')}else if(v===8){drops(x,-60,12,'#8fb9d8');smoke(x,-50,3,'#8aa2b5')}}
function flame(x,h,w,k,i,al){const s=t=>Math.sin(k*17+i*1.7+t*4)*9*t;for(const[c,q,n]of[['#a81e0d',1,'b1'],['#ee6c24',.72,'b3'],['#ffd257',.45,'b3']])rb(n,c,u=>[x+s(1-u)*q,2-(1-u)*h*q],0,1,w*q,al,9)}
function hexg(x,y,r,c,p,al){const P=i=>[x+Math.cos(i*1.0472+.5236)*r,y+Math.sin(i*1.0472+.5236)*r];ctx.save();ctx.globalAlpha=al*.24*p;ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<6;i++)ctx.lineTo(...P(i));ctx.fill();ctx.restore();for(let i=0;i<6;i++){const u=c01(p*6-i);if(u>0){const a=P(i),b=P(i+1);rb('b3','#1f5a30',ln(a[0],a[1],b[0],b[1]),0,u,10,al,3)}}ctx.save();ctx.globalAlpha=al*p*.8;ctx.fillStyle='#1f5a30';ctx.beginPath();ctx.arc(x+r*.2,y,r*.17,0,6.283);ctx.fill();ctx.restore()}
function bulb(x,y,on,al){const a0=ctx.globalAlpha;ctx.globalAlpha=al;if(on){const g=ctx.createRadialGradient(x,y,2,x,y,34);g.addColorStop(0,'rgba(255,226,110,.95)');g.addColorStop(1,'rgba(255,205,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,34,0,6.283);ctx.fill()}ctx.fillStyle=on?'#fff6c4':'#d8d2c2';ctx.strokeStyle=INK;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(x,y,11,0,6.283);ctx.fill();ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-7,y-7);ctx.lineTo(x+7,y+7);ctx.moveTo(x+7,y-7);ctx.lineTo(x-7,y+7);ctx.stroke();ctx.globalAlpha=a0}
function shade(c,al){ctx.globalAlpha=al;ctx.fillStyle=c;ctx.fillRect(cam.x-900,-900,1800,1300);ctx.globalAlpha=1}
function drawBoss2(f,k){const v=f.v,m=f.m,x=A.x,bx=B.x,s=Math.sign(x-bx)||-1,al=1-ein(sg(k,.6,1)),q=ein(sg(k,.5,1))*.85,sd=f.sd,mx=(x+bx)/2;ctx.save();ctx.globalAlpha=1;
  if(v===1&&!m){const y=-66,x0=bx-s*10,x1=x+s*92,p=eo(k/.26);rb('b1','#e2c88e',ln(x0,y,x1,y),q,p,62,al);rb('b4','#2a63a8',ln(x0,y+27,x1,y+27),q,p,10,al);rb('b4',INK,ln(x0,y-28,x1,y-28),q,p,9,al);
    const n=Math.abs(x1-x0)/9|0;ctx.strokeStyle=INK;for(let i=2;i<n;i++){const u=i/n;if(u>p-.05||u<q)continue;const h=i%5?9:20;ctx.globalAlpha=al;ctx.lineWidth=i%5?1.5:2.6;ctx.beginPath();ctx.moveTo(mix(x0,x1,u),y-22);ctx.lineTo(mix(x0,x1,u),y-22+h);ctx.stroke();if(i%5===0)tx(String(i/5),mix(x0,x1,u),y+11,13,'#2a3f66',al)}
    rb('b2',INK,ar(x,-60,64,70,s>0?3.6:-.5,s>0?6.8:-3.7),q,eo5(sg(k,.2,.4)),30,al)}
  else if(v===1){for(let i=0;i<4;i++){const y=-14-i*27,c=['#1f4f8a','#3f86cf','#8fc4ea','#2a63a8'][i];rb(i%2?'b3':'b1',c,u=>[mix(x+s*90,bx,u),y+Math.sin(u*8-k*13+i)*(17-i*2)-u*26],q,eo(sg(k,i*.04,.36+i*.04)),42-i*6,al,24)}
    for(let i=0;i<3;i++){const u=(k*1.5+i/3)%1;rg('#2a63a8',x,-50,mix(82,12,u),mix(82,12,u)*.8,0,k*7+i,al*Math.sin(u*3.14))}
    const h=eo(k/.5)*104;ctx.globalAlpha=al*.45;ctx.fillStyle='#3f86cf';ctx.fillRect(bx-26,-h,52,h);ctx.globalAlpha=al;ctx.strokeStyle='#1f3f6e';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(bx-27,-142);ctx.lineTo(bx-27,0);ctx.lineTo(bx+27,0);ctx.lineTo(bx+27,-142);ctx.stroke();ctx.lineWidth=1.8;for(let i=1;i<12;i++){ctx.beginPath();ctx.moveTo(bx+27,-i*11);ctx.lineTo(bx+(i%5?17:8),-i*11);ctx.stroke()}}
  else if(v===2&&!m){const R=27,H=[[0,0],[1.75,0],[-1.75,0],[.87,1.5],[-.87,1.5],[.87,-1.5],[-.87,-1.5]];H.forEach((h,i)=>hexg(bx+h[0]*R,-68+h[1]*R,R,'#6fc07c',eo(sg(k,i*.045,.28+i*.045)),al));rg('#2f8f4a',bx,-68,92,92,0,k*3,al*eo(k*3))}
  else if(v===2){const hx=Math.abs(bx-x)/2+42,F=u=>{const a=u*6.283,d=1+Math.sin(a)**2;return[mx+hx*Math.cos(a)/d,-64+hx*1.15*Math.sin(a)*Math.cos(a)/d]},r=k*1.5;for(const[c,o]of[['#c22c22',0],['#2a5fa8',.5]]){rb('b1',INK,F,r+o,r+o+.5*eo(k*3),23,al,30);rb('b3',c,F,r+o,r+o+.5*eo(k*3),17,al,30);rb('b4',PAPER,F,r+o+.1,r+o+.48*eo(k*3),4,al*.8,20)}
    const z=1+.2*Math.max(0,Math.sin(k*25));ctx.save();ctx.translate(mx,-64);ctx.scale(z,z);ctx.globalAlpha=al;ctx.fillStyle='#c22c22';ctx.strokeStyle=INK;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(0,17);ctx.bezierCurveTo(-31,-4,-15,-24,0,-9);ctx.bezierCurveTo(15,-24,31,-4,0,17);ctx.fill();ctx.stroke();ctx.restore()}
  else if(v===3&&!m){for(let i=0;i<3;i++){const p=eo(sg(k,i*.05,.32+i*.05));rb('b1',['#2c5a20','#5f9a34','#8fbf4a'][i],qb(bx,-40-i*22,mx,-190-i*18,x-s*i*16,-12),q,p,[34,22,13][i],al,24)}
    const h=ein(sg(k,.12,.34)),y=mix(-215,-88,h);tx('隱',x,-14,mix(34,20,h),'#7d7a6c',al*eo(k*5),PAPER);seal('顯',x,y,62,k+.2,al*eo(k*6),.06);if(h>=1)rg('#2c5a20',x,2,30+90*eo(sg(k,.34,.8)),8+20*eo(sg(k,.34,.8)),0,1,al*(1-sg(k,.34,.9)))}
  else if(v===3){const R=58*eo5(k*2.6),a=k*8,y=-66;for(const[c,o]of[['#e3bd2f',0],['#4f8f33',3.1416]]){ctx.save();ctx.translate(x,y);ctx.rotate(a+o);ctx.globalAlpha=al*.92;ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,R,-1.5708,1.5708);ctx.arc(0,R/2,R/2,1.5708,-1.5708,true);ctx.arc(0,-R/2,R/2,1.5708,-1.5708);ctx.fill();ctx.restore()}
    for(const[c,o]of[['#4f8f33',0],['#e3bd2f',3.1416]]){ctx.globalAlpha=al;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+Math.sin(a+o)*R/2,y-Math.cos(a+o)*R/2,R*.15,0,6.283);ctx.fill()}
    rg(INK,x,y,R*1.12,R*1.12,0,a*.6,al);['AA','Aa','Aa','aa'].forEach((t,i)=>{const e=eo5(sg(k,.12+i*.07,.3+i*.07)),g=-.785+i*1.5708+k*.8,r=98*e,px=x+Math.cos(g)*r,py=y+Math.sin(g)*r*.86;ctx.globalAlpha=al*e;ctx.fillStyle=i===3?'#7fb257':'#efcf55';ctx.strokeStyle=INK;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(px,py,17,0,6.283);ctx.fill();ctx.stroke();tx(t,px,py+1,15,INK,al*e)})}
  else if(v===4&&!m){const p=eo5(k*3);for(let i=-3;i<=3;i++)flame(x+i*19,(132-Math.abs(i)*22+Math.sin(k*21+i*2)*12)*p,38-Math.abs(i)*3,k,i+4,al);for(let i=0;i<2;i++)rg(i?'#f0762a':'#7a1c0c',x,2,p*(66+i*16),p*(13+i*4),0,k*5+i*2,al);if(Math.random()<.4)embers(x,-60,1)}
  else if(v===4){const p=eo5(k*2.8),y=-68;const g=ctx.createRadialGradient(bx,y,10,bx,y,108);g.addColorStop(0,'rgba(255,214,96,.62)');g.addColorStop(1,'rgba(255,196,50,0)');ctx.globalAlpha=al*p;ctx.fillStyle=g;ctx.beginPath();ctx.arc(bx,y,108,0,6.283);ctx.fill();ctx.globalAlpha=1;
    rb('b1',GOLD,qb(bx-66,4,bx-62,-154,bx,-160),0,p,20,al,16);rb('b1',GOLD,qb(bx+66,4,bx+62,-154,bx,-160),0,p,20,al,16);for(let i=0;i<4;i++)rg(i%2?'#a8740a':GOLD,bx,-4-i*40,p*(67-i*i*3.2),p*(13-i),0,k*4+i*2,al);
    for(let i=0;i<8;i++){const o=eo(sg(k,.1,.5)),a=i/8*6.283+k*3.4,ex=mix(bx+(fr(sd,i)-.5)*210,bx+Math.cos(a)*92,o),ey=mix(-20-fr(sd,i+9)*140,y+Math.sin(a)*78,o);ctx.globalAlpha=al;ctx.fillStyle=i%2?'#c8321e':'#e9b733';ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ex,ey,7,0,6.283);ctx.fill();ctx.stroke()}}
  else if(v===5&&!m){const p=eo5(k/.18),r=eo5(sg(k,.2,.42)),e=-s;const aw=(x0,x1,y,w,c,p,al)=>{rb('b1',c,ln(x0,y,x1,y),0,p,w,al,8);if(p>.7){const d=Math.sign(x1-x0),z=w*.75;rb('b1',c,ln(x1-d*z*1.2,y-z,x1+d*5,y),0,1,w*.5,al,4);rb('b1',c,ln(x1-d*z*1.2,y+z,x1+d*5,y),0,1,w*.5,al,4)}};
    aw(x+s*20,bx-e*24,-104,22,'#2a63a8',p,al*(1-sg(k,.3,.6)));tx('作用力',mx,-130,15,'#2a63a8',al*p*(1-sg(k,.3,.6)),PAPER);aw(bx-e*10,x+s*58,-58,54,INK,r,al);aw(bx-e*10,x+s*46,-58,24,CIN,r,al);tx('反作用力',mx,-98,20,CIN,al*sg(k,.24,.34),PAPER);if(r>0)for(let i=0;i<2;i++)rg(INK,x+s*(i*26-10),-58,8+r*14,20+r*(48-i*12),0,k*3+i,al*(1-sg(k,.4,.9)))}
  else if(v===5){const h=ein(sg(k,0,.2)),y=mix(-330,-26,h),b=k>.2?-Math.sin(sg(k,.2,.34)*3.14)*10:0;rb('b4',INK,ln(x,-420,x,y-92+b),0,1,11,al*(1-sg(k,.3,.5)),4);
    ctx.save();ctx.translate(x,y+b);ctx.globalAlpha=al;ctx.beginPath();ctx.moveTo(-24,-66);ctx.lineTo(24,-66);ctx.quadraticCurveTo(50,-26,54,24);ctx.lineTo(-54,24);ctx.quadraticCurveTo(-50,-26,-24,-66);const g=ctx.createLinearGradient(-54,0,54,0);g.addColorStop(0,'#26262c');g.addColorStop(.35,'#74747e');g.addColorStop(1,'#1c1c22');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.stroke();ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,-78,13,0,6.283);ctx.stroke();ctx.restore();rb('b2',INK,ln(x-44,y+b+12,x+48,y+b+8),0,1,22,al*.7,5);tx('千鈞',x,y+b-14,29,'#f1e3c0',al,INK);
    if(h>=1){crack(x,eo(sg(k,.2,.4)),al,165,sd,1);for(let i=0;i<3;i++){const r=eo(sg(k,.2+i*.05,.75));rg(i%2?'#8d7f6b':INK,x,4,r*(110+i*36),r*(18+i*6),0,i*2,al*(1-r*.6))}}}
  else if(v===6&&!m){const n=4,p=k/.3,fl=k*24|0;rb('b4',INK,ln(bx,-70,x,-70),q,eo(k*6),7,al,6);for(let i=0;i<n;i++)if(p*n>i){const a=mix(bx,x,i/n),b=mix(bx,x,(i+1)/n);bolt(a,-70,b,-70,sd+i+fl,13,al*(k<.55?1:.6),1)}for(let i=1;i<n;i++)bulb(mix(bx,x,i/n),-70,p*n>i,al*eo(k*6));if(p>1){st('s2','#e0a800',x,-66,120*eo5(sg(k,.3,.42)),120*eo5(sg(k,.3,.42)),k,al);for(let i=0;i<3;i++)bolt(x,-66,x+Math.cos(i*2.1+fl)*64,-66+Math.sin(i*2.1+fl)*58,sd+fl+i*5,7,al,0)}}
  else if(v===6){const R=66*eo5(k*3),y=-68,a=k*15,fl=k*20|0;for(let i=0;i<3;i++)for(const o of[-1,1]){const w=(40+i*30)*eo(k*2.4);rb('b4',i%2?'#e0a800':'#3b4f94',ar(x+o*w*.95,y,w,w*(.62+i*.1),o>0?3.14:0,o>0?-3.14:6.283),q,eo(sg(k,.05+i*.05,.4+i*.05)),8,al*.85,26)}
    rg(INK,x,y,R*1.1,R*1.1,0,a,al);rg('#e0a800',x,y,R*.86,R*.86,0,-a*.8,al);for(let i=0;i<6;i++){const g=a*.7+i*1.0472;rb('b2',i%2?INK:'#b87a10',ar(x+Math.cos(g)*R*.42,y+Math.sin(g)*R*.42,R*.42,R*.42,g+3.14,g+5.4),0,1,13,al,8)}tx('N',x-R-15,y,20,CIN,al,PAPER);tx('S',x+R+15,y,20,'#2a4fa8',al,PAPER);
    for(let i=0;i<4;i++){const g=i*1.57+fl*.7;bolt(x+Math.cos(g)*R,y+Math.sin(g)*R,x+Math.cos(g+.35)*(R+58),y+Math.sin(g+.35)*(R+50),sd+fl+i*3,8,al,0)}}
  else if(v===7&&!m){const y=-172,R=44,u=eo(k/.34);shade('#0b0c1c',al*.62*u);for(let i=0;i<12;i++){ctx.globalAlpha=al*u*(.4+.6*Math.abs(Math.sin(k*13+i)));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cam.x+(fr(sd,i)-.5)*360,-70-fr(sd,i+40)*200,1.7,0,6.283);ctx.fill()}ctx.globalAlpha=1;const g=ctx.createRadialGradient(mx,y,R*.8,mx,y,R*2.7);g.addColorStop(0,'rgba(255,226,150,.95)');g.addColorStop(.3,'rgba(255,190,90,.4)');g.addColorStop(1,'rgba(255,180,80,0)');ctx.globalAlpha=al;ctx.fillStyle=g;ctx.beginPath();ctx.arc(mx,y,R*2.7,0,6.283);ctx.fill();
    for(let i=0;i<14;i++){const a=i/14*6.283+k*.5,r=R*(1.5+fr(sd,i)*.9);rb('b4','#ffe6a8',ln(mx+Math.cos(a)*r,y+Math.sin(a)*r,mx+Math.cos(a)*R,y+Math.sin(a)*R),0,1,9,al*.75,3)}
    ctx.globalAlpha=al;ctx.fillStyle='#ffdf8a';ctx.beginPath();ctx.arc(mx,y,R,0,6.283);ctx.fill();ctx.fillStyle='#0d0e1a';ctx.beginPath();ctx.arc(mx+(1-u)*96,y-(1-u)*18,R*.985,0,6.283);ctx.fill();rg('#fff3cf',mx,y,R*1.08,R*1.08,0,k*2,al*u);
    for(let i=0;i<3;i++)rb('b4',i===1?'#fff0c2':'#b9a6ff',ln(mx+(i-1)*9,y+R*1.1,x+(i-1)*24,-6),q,eo5(sg(k,.32+i*.03,.48+i*.03)),[9,17,9][i],al*.9,7);st('s1','#b9a6ff',x,-58,96*eo5(sg(k,.42,.56)),96*eo5(sg(k,.42,.56)),k,al*.8);}
  else if(v===7){const e=eo(k/.32),sh=mix(-s*190,0,e);[['#97a5ae',.55,210,64],['#56636e',.78,165,30],[INK,.8,112,0]].forEach(([c,a,h,o],j)=>{ctx.globalAlpha=al*a;ctx.fillStyle=c;ctx.beginPath();const w=250-j*26;ctx.moveTo(x-w/2+sh*(1+j*.25)+o*-s,6);for(let i=0;i<=12;i++){const u=i/12,pk=Math.max(0,1-Math.abs(u-.5)*2)**.8;ctx.lineTo(x-w/2+w*u+sh*(1+j*.25)+o*-s,6-h*e*pk*(.72+.4*fr(j+3,i)))}ctx.lineTo(x+w/2+sh*(1+j*.25)+o*-s,6);ctx.fill();for(let i=0;i<4;i++)rb('b2',j===2?'#5d6a74':PAPER,ln(x+sh*(1+j*.25)-o*s+(i-1.5)*15,6-h*e*(.62-Math.abs(i-1.5)*.12),x+sh*(1+j*.25)-o*s+(i-1.5)*42,-6),0,1,12,al*.4,4)});
    for(let i=0;i<5;i++)st('c1','#dfe3e2',x+(i-2)*52+sh*.6,-4,112*e,52*e,0,al*.8);for(let i=0;i<3;i++){const p=eo(sg(k,.14+i*.05,.46+i*.05));rb('b1',['#1d3f6e','#3b78b5','#a8d0ea'][i],u=>{const c=Math.max(0,u-.62)/.38,a=c*2.75;return[mix(bx+s*20,x-s*10,Math.min(1,u/.62))+s*Math.sin(a)*(52-i*9),-12-i*15-Math.sin(Math.min(1,u/.62)*1.57)*104+(1-Math.cos(a))*(38-i*7)]},q,p,[40,26,12][i],al,24)}}
  else if(v===8&&!m){const p=eo(k/.36),X=mix(bx,x+s*46,p);for(let i=0;i<6;i++)rb(i%2?'b2':'b4',i%2?'#5f93bb':'#2f5a80',u=>[mix(bx-s*40,X,u),-20-i*25+Math.sin(u*6+i-k*8)*8],q,1,17-i,al*.85,14);
    const F=u=>[X-s*Math.sin(u*3.14)*-26,-168+u*172];rb('b1','#1f4f8a',F,0,1,15,al,14);for(let i=0;i<5;i++){const c=F((i+.5)/5);ctx.globalAlpha=al;ctx.fillStyle='#2a63a8';ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(c[0],c[1]-13);ctx.lineTo(c[0]+s*22,c[1]);ctx.lineTo(c[0],c[1]+13);ctx.closePath();ctx.fill();ctx.stroke()}
    ctx.strokeStyle='#eef6fc';ctx.lineWidth=1.8;for(let i=0;i<16;i++){const u=(k*1.3+fr(sd,i))%1,px=mix(bx,x+s*90,u),py=-170+fr(sd,i+20)*165+u*22,r=4+fr(sd,i+50)*3.5;ctx.globalAlpha=al*Math.sin(u*3.14);ctx.beginPath();for(let j=0;j<3;j++){const a=j*1.047+k*4+i;ctx.moveTo(px-Math.cos(a)*r,py-Math.sin(a)*r);ctx.lineTo(px+Math.cos(a)*r,py+Math.sin(a)*r)}ctx.stroke()}}
  else{const y=-74,R=eo(k*2.2),a=-k*9;for(let i=0;i<5;i++){const g=a*.6+i*1.257;st('c1',i%2?'#5b6b7a':'#8a97a3',x+Math.cos(g)*62*R,y+Math.sin(g)*42*R,104*R,78*R,g,al*.55)}
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){const g=a+j*3.1416+i*.42;rb(i?'b2':'b1',j?['#a82414','#e8622a','#ffb25c'][i]:['#1b4680','#3f86cf','#a5d2ef'][i],u=>{const r=(1-u)*(108-i*11)*R+8,t=g+u*4.1;return[x+Math.cos(t)*r,y+Math.sin(t)*r*.78]},q*.6,1,[34,20,10][i],al,22)}
    ctx.strokeStyle='#3b5f80';ctx.lineWidth=2;for(let i=0;i<14;i++){const u=(k*2.6+fr(sd,i))%1,px=x+(fr(sd,i+9)-.5)*200;ctx.globalAlpha=al*.7;ctx.beginPath();ctx.moveTo(px,-150+u*150);ctx.lineTo(px-6,-132+u*150);ctx.stroke()}tx('冷',x-72*Math.cos(k*3),y-72*Math.sin(k*3)*.7,21,'#1b4680',al*R,PAPER);tx('暖',x+72*Math.cos(k*3),y+72*Math.sin(k*3)*.7,21,'#a82414',al*R,PAPER)}
  ctx.restore();ctx.globalAlpha=1}
/* 自動畫質：連續掉幀時減少粒子與切片，流暢後恢復 */
function fxPerf(ms){if(ms>0&&ms<200)BR.ms+=(ms-BR.ms)*.04;if(!BR.low&&BR.ms>27){BR.low=1;if(!BR.cut)return BR.cut=1}else if(BR.low&&BR.ms<19)BR.low=0}
return{bind,BR,INK,CIN,GOLD,BC,eo,rg,wfxAdd,drawWf,drawImp,drawBoss2,drawChg,drawTrail,drawPart,bossFx,fxPerf,rb}})();
