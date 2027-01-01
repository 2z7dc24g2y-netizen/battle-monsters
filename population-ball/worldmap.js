// 世界地圖：人球放在各國位置，可拖曳、縮放、點選
window.WORLDMAP=app=>{
const {C,by,IT,fN,fD,fP,amt,pic,beep,th}=app,$=i=>document.getElementById(i),cv=$('mc'),g=cv.getContext('2d'),M=window.MAP,sea=new Path2D(window.MAPSEA),rest=new Path2D(window.MAPREST),path={};
for(const n in M)if(M[n][3])path[n]=new Path2D(M[n][3]);
let W=0,H=0,z=1,ox=0,oy=0,me='台灣',mode='pop',vals={},lo=0,hi=1,big=1,raf=0;const pt=new Map;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hue=t=>{const a=[236,233,224],b=[240,170,120],c=[176,18,26],q=t<.5?[a,b,t*2]:[b,c,t*2-1];return`rgb(${q[0].map((v,i)=>Math.round(v+(q[1][i]-v)*q[2])).join()})`};
function calc(){vals={};if(mode==='pop')for(const o of C)vals[o.n]={v:o.p,d:o.d,o};else if(mode==='den')for(const o of C)vals[o.n]={v:o.p/o.a,d:0,o};else for(const o of IT[mode].cs)if(M[o.co])vals[o.co]={v:o.q,d:o.d,o};
  const L=Object.entries(vals).filter(([n])=>path[n]).map(x=>Math.log(x[1].v));lo=Math.min(...L);hi=Math.max(...L);if(hi===lo)lo-=1;big=Math.max(...Object.values(vals).map(x=>x.d))||1;draw()}
// 快取圖層：比畫面大一圈；手勢中只平移縮放它，停下來才重畫
const lay=document.createElement('canvas'),lg=lay.getContext('2d'),PAD=.45,box={};let L0=null,ver=0,tmr=0,LW=0,LH=0;
for(const n in path){const m=M[n][3].match(/-?[\d.]+/g).map(Number);let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<m.length;i+=2){a=Math.min(a,m[i]);c=Math.max(c,m[i]);b=Math.min(b,m[i+1]);d=Math.max(d,m[i+1])}box[n]=[a,b,c,d]}
const min=()=>Math.max(W/1000,H*.6/560);
const lim=()=>{z=clamp(z,min(),min()*16);ox=clamp(ox,W-1000*z,0);const h=500*z;oy=h<H?(H-h)/2:clamp(oy,H-h-20,20)};
const ask=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;blit()})};
const draw=()=>{L0=null;ask()}; // 內容變了：重建圖層
function blit(){if(!W)return;const k=L0?z/L0.z:1,dx=L0?ox-L0.ox*k:0,dy=L0?oy-L0.oy*k:0,px=LW*PAD/(1+2*PAD),py=LH*PAD/(1+2*PAD);
  if(!L0){paint();return blit()}
  const x=dx-px*k,y=dy-py*k,cover=x<=0&&y<=0&&x+LW*k>=W&&y+LH*k>=H;g.fillStyle='#9fb1b8';g.fillRect(0,0,W,H);g.drawImage(lay,x,y,LW*k,LH*k);
  clearTimeout(tmr);if(Math.abs(k-1)>.001||!cover)tmr=setTimeout(()=>{if(pt.size&&cover)return ask();draw()},pt.size?220:90)}
const bs=n=>Math.max(4,vals[n].d/big*54*z);
function paint(){const g=lg,dp=Math.min(2,devicePixelRatio||1),X0=W*PAD,Y0=H*PAD;const w=Math.round(W*(1+2*PAD)*dp),h=Math.round(H*(1+2*PAD)*dp);LW=W*(1+2*PAD);LH=H*(1+2*PAD);if(lay.width!==w||lay.height!==h){lay.width=w;lay.height=h}
  L0={z,ox,oy};g.setTransform(dp,0,0,dp,0,0);g.fillStyle='#9fb1b8';g.fillRect(0,0,LW,LH);g.translate(X0,Y0);g.save();g.translate(ox,oy);g.scale(z,z);g.fillStyle='#b4c4c9';g.fill(sea);g.lineWidth=.7/z;g.strokeStyle='#fff';g.fillStyle='#d2d3ce';g.fill(rest);
  const a=(-X0-ox)/z,b=(-Y0-oy)/z,c=(W+X0-ox)/z,d=(H+Y0-oy)/z;
  for(const n in path){const q=box[n];if(q[2]<a||q[0]>c||q[3]<b||q[1]>d)continue;const v=vals[n];g.fillStyle=v?hue((Math.log(v.v)-lo)/(hi-lo)*.9+.05):'#d2d3ce';g.fill(path[n]);g.stroke(path[n])}
  if(path[me]){g.strokeStyle='#16181a';g.lineWidth=2.4/z;g.stroke(path[me])}g.restore();
  const V=Object.keys(vals).filter(n=>M[n]).map(n=>({n,x:ox+M[n][0]*z,y:oy+M[n][1]*z,d:mode==='den'?0:bs(n)})).filter(q=>q.x>-X0-q.d&&q.x<W+X0+q.d&&q.y>-Y0-q.d&&q.y<H+Y0+q.d).sort((a,b)=>b.d-a.d);
  for(const q of V){if(q.d>7){const e=q.d*1.25;g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(q.x,q.y+q.d*.5,q.d*.4,q.d*.09,0,0,7);g.fill();g.drawImage(pic(vals[q.n].o,q.d*dp),q.x-e/2,q.y-e/2,e,e)}else if(!path[q.n]||mode!=='den'){g.fillStyle='#16181a';g.beginPath();g.arc(q.x,q.y,!path[q.n]&&z/min()>2?4:2.3,0,7);g.fill()}}
  const used=[];g.textAlign='center';g.lineJoin='round';const lab=q=>{const t=tr(q.n),w=[...t].reduce((a,c)=>a+(c>'\u2e80'?14:8),6),y=q.y+Math.max(q.d/2,5)+15,b=[q.x-w/2,y-13,q.x+w/2,y+4];if(used.some(u=>u[0]<b[2]&&u[2]>b[0]&&u[1]<b[3]&&u[3]>b[1]))return;used.push(b);g.font=`700 ${q.n===me?15:13}px "Noto Sans TC",sans-serif`;g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.9)';g.strokeText(t,q.x,y);g.fillStyle=q.n===me?'#b3121a':'#16181a';g.fillText(t,q.x,y)};
  const m=V.find(q=>q.n===me);if(m)lab(m);for(const q of V)if(q!==m&&(q.d>26||z*(M[q.n][2]||2)>34||z/min()>7))lab(q)}
function size(){const r=cv.getBoundingClientRect(),p=Math.min(2,devicePixelRatio||1);if(!r.width)return;const first=!W;const cx=W?(W/2-ox)/z:0,cy=W?(H/2-oy)/z:0;W=r.width;H=r.height;cv.width=W*p;cv.height=H*p;g.setTransform(p,0,0,p,0,0);if(first)go(770,200,1.25);else{z=Math.max(z,min());ox=W/2-cx*z;oy=H/2-cy*z;lim();draw()}}
function go(x,y,k){z=min()*k;ox=W/2-x*z;oy=H/2-y*z;lim();draw()}
function zoom(k,x=W/2,y=H/2){const q=(x-ox)/z,r=(y-oy)/z;z=clamp(z*k,min(),min()*16);ox=x-q*z;oy=y-r*z;lim();ask()}
function tap(x,y){let b=null,bd=1e9;for(const n in M){const d=Math.hypot(ox+M[n][0]*z-x,oy+M[n][1]*z-y),r=vals[n]&&mode!=='den'?bs(n)/2:0;const t=!path[n]?Math.max(r,13):r>6?r*.85:0;if(d<t&&t<bd){bd=t;b=n}}
  if(!b){const X=(x-ox)/z,Y=(y-oy)/z;g.save();g.setTransform(1,0,0,1,0,0);for(const n in path)if(g.isPointInPath(path[n],X,Y))b=n;g.restore()}
  if(!b){for(const n in M){const d=Math.hypot(ox+M[n][0]*z-x,oy+M[n][1]*z-y);if(d<16&&d<bd){bd=d;b=n}}}if(b){pick(b);beep(520)}}
function pick(n,fly){me=n;if(fly){const m=M[n];go(m[0],m[1],m[2]>120?1.8:m[2]>30?3.5:7)}card();draw()}
function card(){const o=by[me],r=C.findIndex(x=>x.n===me)+1,v=vals[me];$('mcard').innerHTML=`${th(v&&IT[mode]?v.o:o)}<h2>${tr(me)}</h2><p>${(()=>{const p=`<strong>${fD(o.d)}</strong>`,N=fN(o.p/o.a);return mode==='den'?LT(`每平方公里住 <strong>${N} 人</strong>`,`<strong>${N}</strong> people per km²`,`1km²あたり <strong>${N}人</strong>`,`1km²당 <strong>${N}명</strong>`):IT[mode]?v?`${tr(IT[mode].n)} <strong>${amt(v.o)}</strong>${LT('，直徑 ',', ','、直径 ',', 지름 ')}${fD(v.d)}${LT('',' across','','')}`:LT('不在主要國家名單內','Not among the top countries','主な国のリストにありません','주요 국가 목록에 없음'):LT(`${fP(o.p)}，第 ${r} 名<br>捏成一球，直徑 ${p}`,`${fP(o.p)}, no. ${r}<br>One ball, ${p} across`,`${fP(o.p)}、${r}位<br>丸めると直径 ${p}`,`${fP(o.p)}, ${r}위<br>뭉치면 지름 ${p}`)})()}</p>`}
function legend(){const f=x=>mode==='den'?fN(x)+LT(' 人',' / km²','人/km²','명/km²'):mode==='pop'?fP(x):amt({...IT[mode].cs[0],q:x});$('mleg').innerHTML=`<span>${f(Math.exp(lo))}</span><i></i><span>${f(Math.exp(hi))}</span>`}
const regs=()=>{$('mreg').innerHTML=[['全球',500,250,1],['亞洲',745,190,2],['歐洲',525,105,4],['非洲',525,265,2],['北美',245,150,2],['南美',325,330,2],['大洋洲',850,335,2.2]].map(r=>`<button data-g="${r.slice(1)}">${tr(r[0])}</button>`).join('')};regs();
$('mreg').onclick=e=>{const d=e.target.dataset.g;if(d)go(...d.split(',').map(Number))};
$('min1').onclick=()=>zoom(1.6);$('mout').onclick=()=>zoom(1/1.6);
let mv=0,ld=0;const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}pt.set(e.pointerId,at(e));if(pt.size===1)mv=0;ld=0};
cv.onpointermove=e=>{const a=pt.get(e.pointerId);if(!a)return;const b=at(e);if(pt.size===1){ox+=b[0]-a[0];oy+=b[1]-a[1];mv+=Math.hypot(b[0]-a[0],b[1]-a[1])}pt.set(e.pointerId,b);if(pt.size===2){const[p,q]=[...pt.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(ld)zoom(d/ld,(p[0]+q[0])/2,(p[1]+q[1])/2);ld=d;mv=99}lim();ask()};
cv.onpointerup=e=>{if(pt.size===1&&mv<7)tap(...at(e));pt.delete(e.pointerId);ld=0;ask()};cv.onpointercancel=e=>{pt.delete(e.pointerId);ld=0};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,...at(e))},{passive:false});
const ro=new ResizeObserver(size);ro.observe(cv);
return{relang(){regs();if(W){card();legend();draw()}},set(m){mode=m;calc();card();legend()},get mode(){return mode},get item(){return IT[mode]?vals[me]?.o:null},show(){size();calc();card();legend()},pick,redraw:draw,get me(){return me}}};
