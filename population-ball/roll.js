// 滾人球：從一個人滾到全人類。app 由 index.html 傳入共用函式。
window.ROLL=app=>{
const {C,by,fN,fD,fP,beep,load,save,LM,pick,talk,music}=app,PH=window.PHOTO,SP=PH.spr,$=i=>document.getElementById(i),cv=$('rc'),g=cv.getContext('2d'),WORLD=by['全人類'].p;
const dia=n=>Math.cbrt(n*.062*6/Math.PI),R=a=>a[Math.random()*a.length|0],rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const SIN=.6,COS=.8;
let ql=0,slow=0,W=0,H=0,S=null,raf=0,last=0,ptr=null;const keys={};
// ---- 圖 ----
const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const pics={};
function art(){['people','scene'].forEach(PH.need);for(const q of['floor','track','street','field','sea'])PH.need('g_'+q)}
const ADULT=[...Array(6)].flatMap((_,i)=>['off'+i,'pas'+i]),STU=[...Array(6)].map((_,i)=>'stu'+i),TEA=['tea0','tea1','tea2','tea3'],FLY=[...Array(6)].map((_,i)=>'fly'+i);
// 一群站著的人：畫布高度以公尺記在 mh，大小才會和真人一致（1 公尺 = 200 像素 × z）
const crowd=(n,rows,set,v)=>{const z=n>4?.5:.8,k=Math.ceil(n/rows),step=(n>4?82:96)*z,dy=34*z,w=(k+.6)*step+70*z,h=(1.8*200)*z+dy*(rows-1);const c=cnv(Math.ceil(w),Math.ceil(h),g=>{for(let i=0;i<n;i++){const row=i/k|0,q=i%k,m=SP(set[(i*5+v*3+row)%set.length]),W=m.width*z,H=m.height*z;g.drawImage(m,35*z+(q+.5+(row%2)*.5)*step-W/2,h-H-(rows-1-row)*dy,W,H)}});c.mh=h/(200*z);return c};
const DRAW={p1:o=>{const m=SP(o.v<10?STU[o.v%6]:o.v<14?TEA[o.v-10]:STU[(o.v+3)%6]);return m},p2:o=>crowd(2,1,STU,o.v),p4:o=>crowd(4,1,STU,o.v),p9:o=>crowd(9,2,o.v>2?TEA:STU,o.v)};
for(const k of['cls','grade','sch','bus','mrt','apt','tower','stad','town','city','mega'])DRAW[k]=()=>SP(k);
// 名稱、人數、圖、固定人數、畫面寬度（球直徑的倍數）
const TYPES=[['同學',1,'p1'],['聊天的兩個人',2,'p2'],['一組四人',4,'p4'],['打掃小組',9,'p9'],['一個班級',30,'cls',1,2.2],['滿載公車',55,'bus',0,2.3],['一棟公寓',140,'apt',0,1.55],['一個年級',300,'grade',1,2.3],['一所學校',900,'sch',1,3],['一列捷運',1500,'mrt',0,2.7],['社區大樓',5000,'tower',0,2],['體育場',16000,'stad',0,2.3],['一個小鎮',5e4,'town',0,2.3],['一座小城市',25e4,'city',0,2.3],['一座大城市',15e5,'city',0,2.4],['超大都會區',8e6,'mega',0,2.4]];
// 關卡：目標人數、名稱、可出現的物件範圍
const ST=[[30,'一個班級','30 人',1,9],[300,'一個年級','10 班',4,30],[900,'一所學校','3 個年級',30,300],[3e4,'一個鄉鎮','3 萬人',55,2e4],[1e6,'百萬城市','100 萬人',900,3e5],[by['台灣'].p,'全台灣','2,301 萬人',16000,9e6],[WORLD,'全人類','83 億人',1e5,1e12]];
function land(o){const[x,y,s,p]=window.MAP[o.n];return cnv(380,380,g=>{const k=o.c,mid=c=>{g.save();g.globalAlpha=1;g.fillStyle=c;g.fill();g.restore()};const main=k[0]==='#fff'||k[0]==='#ffffff'?k[1]:k[0];
  const base=(dy,c)=>{g.save();g.translate(190,190+dy);g.fillStyle=c;if(p&&s>1.5){const z=330/s;g.scale(z,z);g.translate(-x,-y);g.fill(new Path2D(p))}else{g.beginPath();g.ellipse(0,0,120,80,.2,0,7);g.fill()}g.restore()};
  for(let i=16;i>0;i-=2)base(i,'#4b443b');base(0,main);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(90,80,70,.38)';g.fillRect(0,0,380,380);g.globalCompositeOperation='source-over';
  for(let i=0;i<21;i++){const m=SP(ADULT[(o.n.charCodeAt(0)+i*5)%12]),h=m.height*.15,w=m.width*.15;g.drawImage(m,190+(i%7-3)*19+((i/7|0)%2?9:0)-w/2,178+(i/7|0)*19-h+20,w,h)}})}
const pic=o=>{const k=o.k+(o.v||0);if(pics[k])return pics[k];const c=o.co?land(o.co):DRAW[o.k](o);if(PH.ok('people')&&PH.ok('scene'))pics[k]=c;return c};
// ---- 3D 畫面（view3d.js）。載不到或太慢就用原本的 2D ----
let nd=0,c3=0,V3=null,off3=false,k3=1,dt3=.016,vms=[];const use3=()=>V3&&!off3;
const P1=o=>o.v<10?STU[o.v%6]:o.v<14?TEA[o.v-10]:STU[(o.v+3)%6],cast=o=>{if(o.cast3)return o.cast3;const n={p1:1,p2:2,p4:4,p9:9}[o.k];if(!n)return null;if(n===1)return o.cast3=[[P1(o),0,0,o.v%2]];const set=n===9&&o.v>2?TEA:STU,rows=n===9?3:n===4?2:1,per=Math.ceil(n/rows);return o.cast3=Array.from({length:n},(_,i)=>{const w=i/per|0,q=i%per;return[set[(i*5+(o.v||0)*3+w)%set.length],(q-(per-1)/2+(w%2)*.35)*.56,(w-(rows-1)/2)*.55,i%2]})};
function init3(){if(V3||off3||!window.VIEW3D)return;try{V3=VIEW3D($('r3'),{SPR:window.SPR,MAP:window.MAP,STU,TEA,ADULT,cast})}catch(e){console.warn(e)}if(!V3)off3=true;else{V3.warm();$('r3').hidden=false}}
// ---- 世界 ----
const SAY=Object.keys(LINES).filter(k=>k[0]==='s'),OUCH=['o1','o2','o3'];
const mul=(a,c,s,M)=>{const r=v=>{const d=(a[0]*v[0]+a[1]*v[1])*(1-c);return[v[0]*c+a[1]*v[2]*s+a[0]*d,v[1]*c-a[0]*v[2]*s+a[1]*d,v[2]*c+(a[0]*v[1]-a[1]*v[0])*s]};return M.map(r)}; // M 為三個基底向量
// 球上的人固定約 1.2 公尺（蜷著身體），不跟著球放大；太小看不清時停在最小的大小
const plen=n=>clamp(1.2*2/dia(n),.17,2.1);
function recoil(){S.coil=PH.mass(S.n,plen(S.n))}
// 撞到就黏在撞到的那一點，跟著球轉
const loc=v=>S.M.map(c=>c[0]*v[0]+c[1]*v[1]+c[2]*v[2]);
function stick(o,r0){const dx=o.x-S.x,dy=o.y-S.y,l=Math.hypot(dx,dy)||1,man=o.n<30,cnt=man?o.n:1,img=pic(o),r=dia(S.n)/2;
  for(let i=0;i<cnt;i++){const t=cnt>1?(i-(cnt-1)/2)*Math.min(.5,2.4/cnt):0,c=Math.cos(t),s=Math.sin(t),v=PH.nz([(dx*c-dy*s)/l,(dx*s+dy*c)/l,cnt>1?rnd(-.35,.75):.12]),up=[0,0,1],b=PH.nz([v[2]*v[0],v[2]*v[1],v[2]*v[2]-1]),a=PH.cr(b,v),sp=man?(o.k==='p1'?DRAW.p1(o):SP((o.k==='p9'&&o.v>2?TEA:STU)[(i*5+(o.v||0)*3)%(o.k==='p9'&&o.v>2?4:6)])):img;
    const w=rnd(-.5,.5),A=a.map((q,k)=>q*Math.cos(w)+b[k]*Math.sin(w)),B=b.map((q,k)=>q*Math.cos(w)-a[k]*Math.sin(w));
    const h0=man?sp.height/200:o.H,X=dx*S.sc+(cnt>1?(i-(cnt-1)/2)*.38*S.sc:0),Y=dy*S.sc*SIN-h0*S.sc/2;
    const pj=[v[0]*r*S.sc*.97,(v[1]*SIN-v[2]*COS)*r*S.sc*.97];
    S.stuck.push({sk:man?(o.k==='p1'?P1(o):(o.k==='p9'&&o.v>2?TEA:STU)[(i*5+(o.v||0)*3)%(o.k==='p9'&&o.v>2?4:6)]):o.co?'':o.k,co:o.co,w0:{x:dx+(cnt>1?(i-(cnt-1)/2)*.38:0),z:dy,w:man?h0*sp.width/sp.height:o.W,h:h0},c:sp,man,p:loc(v),a:loc(A),b:loc(B),lay:1+Math.random(),h0,t:-i*.03,X:X-pj[0],Y:Y+r*S.sc*COS*2-pj[1],asp:sp.width/sp.height,f:1,bend:1,len:1,al:0,goal:1,m:0})}
  if(S.stuck.length>34)S.stuck.splice(0,S.stuck.length-34)}
function settle(dt){const r=dia(S.n)/2;for(const q of S.stuck){q.t+=dt;const k=clamp(q.t/.3,0,1),e=1-(1-k)**3,tg=q.man?plen(S.n)*1.08:Math.min(1.45/Math.max(1,q.asp),q.h0/r);if(k>=1&&!q.m&&!q.man)q.m=tg*r;const L=q.m?q.m/r:tg;q.len=(q.h0/r)*(1-e)+L*e+Math.sin(k*9.4)*(1-k)*.14*L;q.goal=L;q.len=L*(1+Math.sin(clamp((q.t-.2)/.35,0,1)*9.4)*(1-clamp((q.t-.2)/.35,0,1))*.12);q.bend=1;q.al=q.m&&q.len<.5?clamp((q.len-.3)/.2,0,1):clamp((q.t-.14)/.12,0,1)}S.stuck=S.stuck.filter(q=>q.man?q.t<.3||q.len>.3:!q.m||q.len>.3);S.coil.stuck=S.stuck.filter(q=>q.al>0)}
function reset(){S={n:1,x:0,y:0,vx:0,vy:0,t:45,st:0,hold:0,obs:[],eat:[],fly:[],txt:[],ate:new Set,sc:0,inv:0,on:true,k:0,M:[[1,0,0],[0,1,0],[0,0,1]],stuck:[],ang:0,deco:[],sq:0,sv:0,tm:0,shake:0};recoil();S.sc=rpx()*2/dia(1);for(let i=0;i<9;i++)spawn(true)}
const cap=()=>(S.n<8?10:S.n<30?14:S.st<3?17:22)+(use3()?S.st>2?3:7:H>700?3:0);
const rpx=()=>Math.min(W,H*1.1)*(.1+.04*clamp(Math.log(S.n)/Math.log(200),0,1));
function make(v){ // 找出大約 v 人的東西
  const[, , ,lo,hi]=ST[S.st];v=clamp(v,lo,hi);if(S.st===6&&(v>1.3e7||Math.random()<.8)){const on=new Set(S.obs.map(o=>o.co?.n)),L=C.filter(c=>!S.ate.has(c.n)&&!on.has(c.n));
    let q=L.filter(c=>c.p>v*.55&&c.p<v*1.8);if(!q.length&&v<=S.n)q=L.filter(c=>c.p<=S.n&&c.p>S.n*.02).slice(0,5);if(!q.length&&v>S.n)q=L.filter(c=>c.p>S.n).slice(-2);
    if(q.length){const c=R(q);return{co:c,k:'c'+c.n,name:c.n,n:c.p,wd:1.7}}if(v>1.3e7)return null}
  const t=TYPES.filter(q=>q[1]>=lo*.9&&q[1]<=hi*1.1).reduce((a,b)=>Math.abs(Math.log(b[1]/v))<Math.abs(Math.log(a[1]/v))?b:a),n=t[1]<30||t[3]?t[1]:clamp(v,t[1]*.55,t[1]*1.75);
  return{k:t[2],v:t[1]===1?Math.random()*20|0:t[3]||t[1]<10?Math.random()*4|0:0,name:t[0],n:Math.round(n),wd:t[4]||0}}
function spawn(first){const small=S.obs.filter(o=>o.n<=S.n).length,eatable=small<10||Math.random()<.6,o=make(S.n*(eatable?(S.n<12?1:Math.exp(rnd(Math.log(.07),Math.log(.5)))):Math.exp(rnd(Math.log(1.25),Math.log(6)))));if(!o)return;
  const e=dia(o.n);const im=pic(o);o.h=o.wd;if(o.wd){o.W=e*o.wd;o.H=o.W*im.height/im.width}else{o.H=im.mh||im.height/200;o.W=o.H*im.width/im.height}o.r=o.wd?Math.min(o.W,o.H*1.5)*.38:.25*Math.sqrt(o.n)+.05;
  const br0=dia(S.n);for(let i=0;i<14;i++){const a=rnd(0,7),vw=W/2/S.sc,vh=H/2/S.sc/SIN,q=first?rnd(.35,1.25):rnd(1.15,1.6);if(use3()){const mv=Math.hypot(S.vx,S.vy)>br0*.6,b=mv?Math.atan2(S.vy,S.vx)+rnd(-1.25,1.25):first?a:-rnd(.2,2.94),D=(first?rnd(2.3,12):rnd(8.5,14))/k3,sy=Math.sin(b);o.x=S.x+Math.cos(b)*D*.8;o.y=S.y+sy*D*(sy>0?.62:1.15);o.in3=first}else{o.x=S.x+Math.cos(a)*vw*q*1.15;o.y=S.y+Math.sin(a)*vh*q*1.1}const br=dia(S.n)/2;
    if(Math.hypot(o.x-S.x,o.y-S.y)>o.r+br*2.4&&S.obs.every(b=>Math.hypot(b.x-o.x,b.y-o.y)>(b.r+o.r)*1.15)){S.obs.push(o);return}}}
function hit(o){const d=dia(S.n);
  if(o.n<=S.n){S.obs.splice(S.obs.indexOf(o),1);const was=S.n;S.n=Math.min(WORLD,S.n+o.n);if(use3())V3.hit(o.n>was*.25&&o.n>=30);if(o.co)S.ate.add(o.co.n);stick(o);
    if(!S.txt.some(q=>q.t<.75)){if(o.co)S.txt.push({s:LT(`${o.name}全部加入`,`All of ${tr(o.name)} joined`,`${tr(o.name)}が全員参加`,`${tr(o.name)} 전원 합류`),t:0,x:0});else if(Math.random()<.75){const k=R(SAY);S.txt.push({s:LX.ln(k),t:0,x:rnd(-50,50)});talk(k)}}
    recoil();S.sv=Math.min(S.sv+1.7,2.2);
    beep(300+Math.random()*260,.09,'triangle');if(S.st<6&&S.n>=ST[S.st][0])clear();
    if(S.n>1e9&&!C.some(c=>!S.ate.has(c.n)&&c.p>S.n*.02)){S.n=WORLD;finish(true)}
  }else if(S.inv<=0){const a=Math.atan2(S.y-o.y,S.x-o.x),v=d*4.2;S.vx=Math.cos(a)*v;S.vy=Math.sin(a)*v;S.inv=.9;S.shake=1;S.sv-=3.2;const lost=Math.max(0,S.n*.12|0);S.n-=lost;if(lost)S.stuck.splice(-Math.min(3,Math.max(0,S.stuck.length-1)));recoil();
    for(let i=0;i<(lost?8:2);i++)S.fly.push({i:Math.random()*20|0,x:0,y:0,vx:rnd(-190,190),vy:rnd(-330,-120),a:rnd(0,6),w:rnd(-9,9),t:0});const k=R(OUCH);S.txt=[{s:LX.ln(k),t:0,x:0,r:1}];talk(k,1);beep(120,.3,'sawtooth')}}
function clear(){const q=ST[S.st];talk('c'+(S.st+1),1);S.st++;S.t+=q[0]<1000?20:25;S.hold=1.9;S.obs=[];S.txt=[];S.ban=q;music(track());if(S.st===1)music.warm('music2');if(S.st===4)music.warm('music3');[523,659,784,1047].forEach((f,i)=>beep(f,.2,'triangle',i*.1));marks()}
function marks(){$('rst').innerHTML=ST.map((q,i)=>`<li class="${i<S.st?'ok':i===S.st?'on':''}" title="${q[1]}"></li>`).join('');{const a=tr(ST[S.st][1]),b=tr(ST[S.st][2]);$('rg').textContent=LT(`目標：滾滿${a}，${b}`,`Goal: ${a} (${b})`,`目標：${a}、${b}`,`목표: ${a}, ${b}`)}}
function step(dt){
  if(S.hold>0){S.hold-=dt;settle(dt);S.sc+=(rpx()*2/dia(S.n)-S.sc)*(1-Math.exp(-dt*3.2));S.vx=S.vy=0;S.eat=[];if(S.hold<=0)for(let i=0;i<cap();i++)spawn(true);return}
  S.tm+=dt;settle(dt);S.sv+=(-S.sq*210-S.sv*7)*dt;S.sq=clamp(S.sq+S.sv*dt,-.16,.16);
  S.t-=dt;S.inv-=dt;S.shake*=.9;if(S.t<=0){S.t=0;return finish(false)}
  k3=S.sc/(2*rpx());const d=dia(S.n);let ax=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),ay=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);
  if(ptr){const q=Math.hypot(ptr.dx,ptr.dy),m=clamp(q/46,0,1);if(q>5){ax=ptr.dx/q*m;ay=ptr.dy/q*m}}else if(ax&&ay){ax*=.7;ay*=.7}
  const slow=S.n<12?1.9:1,V=d*3.5*slow,e=1-Math.exp(-dt*(S.inv>.45?1.2:5.5));S.vx+=(ax*V-S.vx)*e;S.vy+=(ay*V-S.vy)*e;
  const mx=S.vx*dt,my=S.vy*dt,L=Math.hypot(mx,my);S.x+=mx;S.y+=my;
  if(L>1e-9){const a=Math.min(.5,L/(d/2)),c=Math.cos(a),s=Math.sin(a),ax=[-my/L,mx/L];S.M=mul(ax,c,s,S.M);S.ang+=(mx+my*(mx<0?-.7:.7))/(d/2)}
  S.sc+=(rpx()*2/d-S.sc)*(1-Math.exp(-dt*3.2));
  const vw=W/S.sc,vh=H/S.sc/SIN;S.obs=S.obs.filter(o=>use3()?Math.abs(o.x-S.x)*k3<15&&(o.y-S.y)*k3>-21&&(o.y-S.y)*k3<10&&o.H*k3>.06&&(o.n>S.n*.02||S.n<60):Math.abs(o.x-S.x)<vw*1.05+o.r&&Math.abs(o.y-S.y)<vh*1.05+o.r&&o.H*S.sc>7&&(o.n>S.n*.02||S.n<60));
  for(const o of[...S.obs])if(S.on&&Math.hypot(o.x-S.x,o.y-S.y)<o.r+d*.43)hit(o);
  for(let i=0;i<3&&S.obs.length<cap();i++)spawn();decor();
  for(const a of[S.eat,S.fly,S.txt])for(const q of a)q.t+=dt;S.eat=S.eat.filter(q=>q.t<.3);S.fly=S.fly.filter(q=>q.t<1.3);S.txt=S.txt.filter(q=>q.t<1.5).slice(-4);
}
// 地面：同一張材質用兩種大小交疊，球變大時會一直拉遠
const GT=['floor','track','track','street','field','field','sea'],GC=['#a9a7a2','#a5654f','#a5654f','#7d7e7a','#93977f','#93977f','#6b8796'],pat={};
function ground(){g.fillStyle=GC[S.st];g.fillRect(0,0,W,H);const k='g_'+GT[S.st],im=PH.need(k);if(!im.ok)return;const p=pat[k]??=g.createPattern(im,'repeat'),px=S.sc,lv=Math.log(330/512/px)/Math.log(3),f=Math.floor(lv),T=g.getTransform();
  for(const q of[f+1,f]){const a=q===f?clamp((1-(lv-f))*1.6-.3,0,1):1;if(a<=0)continue;const u=3**q*px;p.setTransform(new DOMMatrix([u,0,0,u*SIN,W/2-S.x*px%(512*u),H*.58-S.y*px*SIN%(512*u*SIN)]));g.globalAlpha=a;g.fillStyle=p;g.fillRect(-8,-8,W+16,H+16)}g.globalAlpha=1}
// 校園擺設：照真實高度畫，不會撞到
const PROP=[['prop0',.8],['prop1',1.15],['prop2',1.8],['prop3',3.9],['prop4',3.6],['prop5',2.3]];
function decor(){if(S.st>2){S.deco=[];return}const set=S.st===0?[0,0,0,1,2]:[3,4,5],vw=use3()?13/k3:W/S.sc,vh=use3()?15/k3:H/S.sc/SIN;S.deco=S.deco.filter(o=>o.st===S.st&&Math.abs(o.x-S.x)<vw&&Math.abs(o.y-S.y)<vh);
  for(let i=0;i<2&&S.deco.length<(S.st?4:7);i++){const first=S.deco.length<3&&S.tm<.2,[k,h]=PROP[R(set)],a=rnd(0,7),q=first?rnd(.5,1):rnd(.75,.95),z=window.SPR[k],o={deco:k,st:S.st,x:S.x+Math.cos(a)*vw*q,y:S.y+Math.sin(a)*vh*q,H:h,W:h*z[3]/z[4]};if((Math.abs(o.x-S.x)>vw*.5+o.W/2||Math.abs(o.y-S.y)>vh*.5||first)&&S.deco.every(b=>Math.hypot(b.x-o.x,b.y-o.y)>(b.W+o.W)*.8))S.deco.push(o)}}
function label(o,X,Y){if(o.n<9)return;const bad=o.n>S.n,a=tr(o.name),b=fP(o.n);g.font='700 13px "Noto Sans TC",sans-serif';const w=Math.max(g.measureText(a).width,g.measureText(b).width)+12;g.fillStyle=bad?'#c4161c':'rgba(22,24,26,.86)';g.fillRect(X-w/2,Y,w,34);g.fillStyle='#fff';g.textAlign='center';g.fillText(a,X,Y+14);g.fillText(b,X,Y+29)}
function ball(cx,cy,r){const M=S.M,sp=Math.hypot(S.vx,S.vy)/(dia(S.n)*3.5),w=Math.sin(S.tm*11)*.022*sp,q=S.sq+w;g.save();g.translate(cx,cy+r*COS);g.scale(1+q*.75,1-q);g.translate(0,-r*COS);
  PH.draw(g,0,0,r,S.coil,v=>[M[0][0]*v[0]+M[1][0]*v[1]+M[2][0]*v[2],M[0][1]*v[0]+M[1][1]*v[1]+M[2][1]*v[2],M[0][2]*v[0]+M[1][2]*v[1]+M[2][2]*v[2]],SIN,COS,S.ang);g.restore()}
function draw3(){k3=S.sc/(2*rpx());const d=dia(S.n),t0=performance.now(),rr=d*k3/2,v=V3.render(S,k3,{r:rr,T:2.6,len:plen(S.n),dt:dt3});c3+=(performance.now()-t0-c3)*.1;if(v<0){drop3();return false}if(!v)return false;
  const P=(x,y,z)=>V3.proj((x-S.x)*k3,y,(z-S.y)*k3);g.clearRect(0,0,W,H);const[bx,by0]=V3.proj(0,0,0),top=V3.proj(0,rr*2,0)[1];
  const R3=(by0-top)/2,used=[[W/2-90,top-62,W/2+90,top-18]];for(const o of[...S.obs].sort((a,b)=>b.y-a.y)){if(o.n<9)continue;const dz=(o.y-S.y)*k3;if(dz<-13)continue;const[X,Y,ok]=P(o.x,0,o.y);if(!ok||X<10||X>W-10||Y<H*.16||Y>H-44)continue;const y=Y+4,b=[X-44,y-2,X+44,y+36];if(dz<0&&b[0]<bx+R3*.95&&b[2]>bx-R3*.95&&b[1]<by0&&b[3]>top)continue;if(used.some(u=>u[0]<b[2]&&u[2]>b[0]&&u[1]<b[3]&&u[3]>b[1]))continue;used.push(b);g.globalAlpha=clamp((dz+13)/3,0,1);label(o,X,y);g.globalAlpha=1}
  for(const q of S.fly){const fh=clamp(1.6*S.sc,20,92);g.save();g.translate(bx+q.vx*q.t,(by0+top)/2+q.vy*q.t+420*q.t*q.t);g.rotate(q.a+q.w*q.t);const m=SP(FLY[q.i%6]),z=fh/m.height;g.drawImage(m,-m.width*z/2,-fh/2,m.width*z,fh);g.restore()}
  hudText(bx,by0,(by0-top)/2);return true}
function drop3(){off3=true;$('r3').hidden=true;try{V3=null}catch{}}
function draw(){if(!W||!S)return;if(use3()&&draw3())return;g.save();if(S.shake>.05)g.translate(rnd(-5,5)*S.shake,rnd(-5,5)*S.shake);ground();
  const s=S.sc,d=dia(S.n),r=d*s/2,bx=W/2,by0=H*.58,P=o=>[W/2+(o.x-S.x)*s,by0+(o.y-S.y)*s*SIN];
  const L=[...S.obs,...S.deco,{me:1,y:S.n<30?1e99:S.y}].sort((a,b)=>a.y-b.y);g.fillStyle='rgba(0,0,0,.28)';for(const o of S.obs){const[X,Y]=P(o);g.beginPath();g.ellipse(X,Y,o.W*s*(o.h?.44:.3),o.W*s*(o.h?.13:.09),0,0,7);g.fill()}
  for(const o of L){if(o.me){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(bx,by0,r*.95,r*.42,0,0,7);g.fill();if(!(S.inv>0&&(S.inv*14|0)%2))ball(bx,by0-r*COS,r);continue}
    const[X,Y]=P(o),w=o.W*s,h=o.H*s;if(o.deco){g.globalAlpha=o.y>S.y&&Math.abs(X-bx)<w*.5+r&&Y-h<by0?.3:1;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(X,Y-h*.06,w*.5,w*.15,0,0,7);g.fill();g.drawImage(SP(o.deco),X-w/2,Y-h,w,h);g.globalAlpha=1;continue}if(X+w<0||X-w>W||Y-h>H||Y<-40)continue;g.globalAlpha=o.y>S.y&&Math.abs(X-bx)<w*.5+r*.8&&Y-h*(o.co?.72:1)<by0-r*.4?.35:1;if(o.h)g.drawImage(pic(o),X-w/2,Y-h*(o.co?.72:1)+h*.04,w,h);else{g.save();g.translate(X,Y+2);g.transform(1,0,Math.sin(S.tm*2+o.x*3)*.045,1,0,0);g.drawImage(pic(o),-w/2,-h,w,h);g.restore()}g.globalAlpha=1}
  for(const o of S.obs){const[X,Y]=P(o);if(X>-40&&X<W+40&&Y>0&&Y<H)label(o,X,Math.min(H-36,Y+(o.co?o.H*s*.24:5)))}
  for(const q of S.stuck)if(q.t<.28){const k=clamp(q.t/.24,0,1),e=k*k*(3-2*k),w=v=>[0,1,2].map(i=>S.M[0][i]*v[0]+S.M[1][i]*v[1]+S.M[2][i]*v[2]),p=w(q.p),b=w(q.b),px=p[0]*r*.97,py=(p[1]*SIN-p[2]*COS)*r*.97,h=q.h0*s*(1-e)+q.goal*r*e;let t=Math.atan2(-b[0],b[1]*SIN-b[2]*COS);g.save();g.translate(bx+px+q.X*(1-e),by0-r*COS+py+(q.Y-r*COS)*(1-e));g.rotate(t*e);g.globalAlpha=1-clamp((q.t-.18)/.1,0,1);g.drawImage(q.c,-h*q.asp/2,-h/2,h*q.asp,h);g.restore()}
  for(const q of S.fly){g.save();g.translate(bx+q.vx*q.t,by0-r+q.vy*q.t+420*q.t*q.t);g.rotate(q.a+q.w*q.t);const m=SP(FLY[q.i%6]),fh=clamp(1.6*s,20,92),z=fh/m.height;g.transform(1,0,Math.sin(q.t*14)*.25,1,0,0);g.drawImage(m,-m.width*z/2,-fh/2,m.width*z,fh);g.restore()}
  g.restore();hudText(bx,by0,r)}
function hudText(bx,by0,r){g.textAlign='center';S.txt.forEach((q,i)=>{if(q.t<0)return;g.globalAlpha=clamp(2.6-q.t*1.8,0,1);g.font=`900 ${q.b||q.r?19:16}px "Noto Serif TC",serif`;const X=clamp(bx+q.x,90,W-90),Y=by0-r*2-26-q.t*34-(q.b?24:0);g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#fff';g.strokeText(q.s,X,Y);g.fillStyle=q.r?'#c4161c':'#16181a';g.fillText(q.s,X,Y)});g.globalAlpha=1;
  scale();if(S.hold>0)banner();
  if(ptr){g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=3;g.beginPath();g.arc(ptr.x,ptr.y,46,0,7);g.stroke();const q=Math.hypot(ptr.dx,ptr.dy)||1,m=Math.min(46,q);g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(ptr.x+ptr.dx/q*m,ptr.y+ptr.dy/q*m,18,0,7);g.fill()}}
// 比例尺：同一把尺畫球、成人、建築
function scale(){const d=dia(S.n),lm=pick(d),h=Math.max(d,lm.h),bw=172,bh=104,x=8,y=H-bh-8,k=Math.min(52/h,(bw-74)/(d+lm.w+.01));g.fillStyle='rgba(255,255,255,.93)';g.fillRect(x,y,bw,bh);g.fillStyle='#16181a';g.fillRect(x+6,y+66,bw-12,1.5);g.save();g.translate(x+44,y+66);lm.f(g,0,Math.max(1,lm.h*k));g.restore();
  const cx=x+128,r=Math.max(1,d*k/2);g.fillStyle='#6f625a';g.beginPath();g.arc(cx,y+66-r,r,0,7);g.fill();g.strokeStyle='#2a1e1b';g.lineWidth=1.5;g.stroke();g.fillStyle='#16181a';g.textAlign='center';g.font='700 12px "Noto Sans TC",sans-serif';if(!LANG.zh)g.font='700 11px "Noto Sans TC",sans-serif';g.fillText(tr(lm.n),x+46,y+81,86);g.fillText(LANG.zh?lm.h+' 公尺':LX.len(lm.h,1),x+44,y+96);g.fillText(tr('你的球'),cx,y+81);g.fillText(fD(d),cx,y+96);
  if(lm.h>5){const mx=x+86;g.fillStyle='#c4161c';const mh=Math.max(1.5,1.7*k);g.fillRect(mx-1,y+66-mh,2,mh);g.beginPath();g.moveTo(mx,y+62-mh);g.lineTo(mx-4,y+54-mh);g.lineTo(mx+4,y+54-mh);g.fill();g.fillText(tr('成人'),mx,y+48-mh)}
  const m=(q=>{const p=10**Math.floor(Math.log10(q));return[1,2,5,10].map(a=>a*p).filter(a=>a<=q).pop()})(110/S.sc),w=m*S.sc,X=W-12-w,Y=H-18;g.strokeStyle='#fff';g.lineWidth=5;const br=()=>{g.beginPath();g.moveTo(X,Y-7);g.lineTo(X,Y);g.lineTo(X+w,Y);g.lineTo(X+w,Y-7);g.stroke()};br();g.strokeStyle='#16181a';g.lineWidth=2;br();const L3=(v,u)=>LANG.zh?v+[' 公分',' 公尺',' 公里'][u]:LX.len(v,u),s=m>=1000?L3(m/1000,2):m>=1?L3(m,1):L3(Math.round(m*100),0);g.lineWidth=4;g.strokeStyle='#fff';g.strokeText(s,X+w/2,Y-9);g.fillText(s,X+w/2,Y-9)}
function banner(){const q=ST[S.st-1],n=ST[S.st],d=dia(S.n);g.fillStyle='rgba(22,24,26,.9)';g.fillRect(0,H*.2,W,128);g.fillStyle='#fff';g.textAlign='center';g.font='900 28px "Noto Serif TC",serif';const A=tr(q[1]),F=(d/1.7).toFixed(1),G2=(d/3.5).toFixed(0);g.fillText(LT(`${A}，滾完了`,`${A}: done!`,`${A}、クリア！`,`${A} 완료!`),W/2,H*.2+40,W-20);g.font='700 15px "Noto Sans TC",sans-serif';g.fillText(LT(`球的直徑 ${fD(d)}，${d<1.7?'還比成人矮':d<12?`約 ${F} 個成人高`:d<508?`約 ${G2} 層樓高`:'比台北101還高'}`,`${fD(d)} across, ${d<1.7?'still shorter than an adult':d<12?`about ${F} adults tall`:d<508?`about ${G2} floors high`:'taller than Taipei 101'}`,`直径 ${fD(d)}、${d<1.7?'まだ大人より低い':d<12?`大人約${F}人分の高さ`:d<508?`約${G2}階建ての高さ`:'台北101より高い'}`,`지름 ${fD(d)}, ${d<1.7?'아직 어른보다 작아요':d<12?`어른 약 ${F}명 높이`:d<508?`약 ${G2}층 높이`:'타이베이 101보다 높아요'}`),W/2,H*.2+70,W-20);g.fillText(LT(`下一關：${n[1]}（${n[2]}）`,`Next: ${tr(n[1])} (${tr(n[2])})`,`次は：${tr(n[1])}（${tr(n[2])}）`,`다음: ${tr(n[1])} (${tr(n[2])})`),W/2,H*.2+100,W-20)}
// ---- 開頭動畫：累的人滑倒，把自己滾成球 ----
let I=null,seen=false,nr='台灣';const END=8.2,ez=x=>x<0?0:x>1?1:x*x*(3-2*x);
function intro(dt){const t=I.t+=dt,u=H*.44/1.72,gy=H*.76,say=(k,a,b)=>{if(t>a&&!I[k]){I[k]=1;talk(k,1)}if(t>a&&t<b)I.sub=LX.ln(k)};I.sub='';
  const zoom=1+ez((t-4.3)/1.6)*.75;g.save();g.translate(W/2,gy);g.scale(zoom,zoom);g.translate(-W/2,-gy);
  ground();const w=g.createLinearGradient(0,0,0,H*.56);w.addColorStop(0,'#b9b4a6');w.addColorStop(1,'#d5cfbf');g.fillStyle=w;g.fillRect(-9,-9,W+18,H*.56+9);g.fillStyle='#7d8a7c';g.fillRect(-9,H*.44,W+18,H*.12);g.fillStyle='#55524b';g.fillRect(-9,H*.555,W+18,5);
  const put=(k,x,y,h,r=0,f=1,sx=1)=>{const m=SP(k),z=h*u/m.height;g.save();g.translate(x,y);g.rotate(r);g.scale(f*sx,1/sx);g.drawImage(m,-m.width*z/2,-m.height*z/2,m.width*z,m.height*z);g.restore()},sh=(x,y,a)=>{g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(x,y,a,a*.26,0,0,7);g.fill()};
  put('prop5',W*.24,H*.56-1.05*u,2.1);put('prop2',W*.84,H*.56-.8*u,1.8);
  const B=W*.5; // 滑倒點
  const stu=(k,x,d)=>{const q=ez((t-d)/.45);if(q>=1)return;const y=gy-u*.1;sh(x,y,u*.2*(1-q));put(k,x+(B-x)*q,y-u*.8+(u*.55)*q,1.62*(1-q*.6),q*2.2+Math.sin(t*2+x)*.03)};
  if(t<3.3){g.save();g.translate(B+6,gy+4);g.fillStyle='#e3bd35';for(const r of[-1.1,0,1.1]){g.save();g.rotate(r);g.beginPath();g.ellipse(0,-9,4.5,12,0,0,7);g.fill();g.restore()}g.fillStyle='#6b4a1c';g.beginPath();g.arc(0,-18,3,0,7);g.fill();g.restore()}
  stu('stu1',W*.12,6.9);stu('stu4',W*.9,7.3);
  if(t<2.9){const q=t/2.9,x=-W*.15+(B+W*.15)*q,st=Math.sin(t*6.4);sh(x,gy,u*.26);put('off2',x,gy-.86*u-Math.abs(st)*u*.035,1.72,st*.045+.05,1,1+st*.012)}
  else if(t<3.8){const q=(t-2.9)/.9,h=Math.sin(q*3.14);sh(B+q*u*.3,gy,u*.3*(1-h*.5));put('fly0',B+q*u*.3,gy-.75*u-h*u*.75,1.3,-.5-q*5.2)}
  else if(t<4.9){const q=(t-3.8)/1.1,k=['lie0','lie0','lie2','lie2'][Math.min(3,q*4|0)],h=Math.abs(Math.sin(q*6.3))*.3*(1-q);sh(B+(1-q)*u*.3,gy,u*.34);put(k,B+(1-q)*u*.3,gy-.34*u-h*u,.95-q*.25,q*10)}
  else{const q=Math.min(1,(t-4.9)/1.6),r=u*.3,sq=Math.exp(-(t-4.9)*3)*Math.sin((t-4.9)*16)*.22,a=(1-Math.pow(1-q,3))*12.566+Math.max(0,t-7.4)*5;sh(B,gy,r*1.05);g.save();g.translate(B,gy+2);g.scale(1+sq,1-sq);PH.draw(g,0,-r,r,{core:1,it:[]},null,0,1,a);g.restore()}
  if(t<2.9){g.fillStyle='#16181a';g.font='900 22px "Noto Serif TC",serif'}
  g.restore();g.fillStyle='#16181a';g.fillRect(0,0,W,H*.07);g.fillRect(0,H*.9,W,H*.1+1);
  say('i1',.5,2.7);say('i2',3,3.9);say('i3',5.3,7);say('i4',7,8.1);
  g.textAlign='center';g.fillStyle='#fff';g.font='700 18px "Noto Sans TC",sans-serif';if(I.sub)g.fillText(I.sub,W/2,H*.9+30);g.font='700 13px "Noto Sans TC",sans-serif';g.textAlign='right';g.fillStyle='#cfd2d2';g.fillText(LT('點一下跳過','Tap to skip','タップでスキップ','탭하면 건너뛰기'),W-12,H*.07-9);
  for(const[k,a]of[['a',3],['b',3.85],['c',4.25],['d',4.9]])if(t>a&&!I[k]){I[k]=1;beep(k==='a'?520:150,k==='a'?.5:.16,k==='a'?'sine':'triangle')}
  if(t>END)begin()}
// 片頭：電影影片。放不出來就用原本的畫布動畫
const SUB=[['i1',1.4,2.9],['i2',8.05,1],['i3',12.45,2.4]];
function film(){const v=$('iv'),want=innerWidth>innerHeight?'intro_w.mp4':'intro.mp4';if(!v.src.endsWith(want))v.src=want;v.currentTime=0;v.muted=!app.on();I.v=v;$('ivw').hidden=false;$('iskip').textContent=LT('點一下跳過','Tap to skip','タップでスキップ','탭하면 건너뛰기');const bad=()=>{if(I?.v){I.v=null;I.t=0;$('ivw').hidden=true}};v.onerror=bad;v.onended=()=>{if(I?.v)begin()};v.play().catch(bad);setTimeout(()=>{if(I?.v&&v.currentTime<.05)bad()},5000)}
function filmTick(){const t=I.t=I.v.currentTime;let s='';for(const[k,a,d]of SUB){if(t>a&&!I[k]){I[k]=1;talk(k,1)}if(t>a&&t<a+d)s=LX.ln(k)}if($('isub').textContent!==s)$('isub').textContent=s}
function begin(){if(I?.v){I.v.pause();$('ivw').hidden=true}if(!load('gw-tip',0)||S?.n<12){$('rtip').hidden=false;save('gw-tip',1)}I=null;talk.stop();seen=true;$('rh').hidden=false;reset();marks()}
function hud(){$('rn').textContent=fP(S.n);$('rd2').textContent=LT('直徑 ','','直径 ','지름 ')+fD(dia(S.n));$('rt').textContent=Math.ceil(S.t)+LT(' 秒',' s','秒','초');if(S.tm>5)$('rtip').hidden=true;$('rt').className=S.t<10?'hot':'';{const a=S.st?ST[S.st-1][0]:1;$('rp').style.width=clamp(Math.log(S.n/a)/Math.log(ST[S.st][0]/a),0,1)*100+'%'}}
function loop(t){const dt=Math.min(.04,(t-last)/1000||0);if(last&&S&&S.tm<3&&!I)slow=0;else if(last&&t-last>(use3()?ql>1?48:36:24))slow++;else slow=Math.max(0,slow-.5);if(!nd&&slow>25&&(ql<2||use3())){if(ql<2)ql++;else drop3();slow=0;size()}dt3=dt;last=t;if(I){I.v?filmTick():intro(dt);if(I||S.on)raf=requestAnimationFrame(loop);return}if(S.on)step(dt);draw();hud();if(S.on)raf=requestAnimationFrame(loop)}
function finish(win){if(!S.on)return;S.on=false;music(null);talk(win?'e1':'e2',1);const b=Math.max(S.n,load('gw-roll',1));save('gw-roll',b);const c=C.reduce((a,x)=>Math.abs(Math.log(x.p/S.n))<Math.abs(Math.log(a.p/S.n))?x:a),d=dia(S.n);
  nr=c.n;$('rtip').hidden=true;{const q=ST[S.st],A=tr(q[1]),D0=fD(d),left=fN(q[0]-S.n),ind=(S.n/by['印度'].p).toFixed(1),cn=tr(c.n),X=fN(d/dia(1)),P=LANG.zh?fP(S.n).replace(/ ?人$/,'').replace(' ','').trim()+' 倍':LX.big(S.n)+LT('','×','倍','배'),sh=S.st<3,bi=S.n>1.6e9;$('rmsg').innerHTML=`<h2>${win?LT('全人類都在球裡了','All of humanity is in the ball','全人類が玉の中です','전 인류가 공 안에 있어요'):LT('時間到',"Time's up",'時間切れ','시간 종료')}</h2><p class="sf n">${fP(S.n)}</p><p>${LT(`直徑 ${D0}${win?'。沒有人能逃過，連你也在裡面。':sh?`。離${A}還差 ${left} 人。`:bi?`，等於 ${ind} 個印度。`:`，差不多是整個${cn}。`}`,`${D0} across${win?'. Nobody got away, not even you.':sh?`. ${left} short of: ${A.toLowerCase()}.`:bi?`, equal to ${ind} Indias.`:`, about all of ${cn}.`}`,`直径 ${D0}${win?'。誰も逃げられません。あなたも中にいます。':sh?`。${A}まであと${left}人。`:bi?`、インド${ind}個分。`:`、ほぼ${cn}全体。`}`,`지름 ${D0}${win?'. 아무도 빠져나가지 못했어요. 당신도 안에 있어요.':sh?`. ${A}까지 ${left}명 남았어요.`:bi?`, 인도 ${ind}개와 같아요.`:`, 거의 ${cn} 전체예요.`}`)}</p><p style="font-size:15px">${LT(`人數變 ${P}，直徑只變 ${X} 倍。`,`${P} the people, but only ${X}× the diameter.`,`人数は${P}、でも直径は${X}倍だけ。`,`인원은 ${P}, 지름은 겨우 ${X}배.`)}<br>${S.n>=b&&S.n>1?LT('這是你的最高紀錄！','A new personal best!','最高記録です！','최고 기록이에요!'):LT('最高紀錄：','Best: ','最高記録：','최고 기록: ')+fP(b)}</p>`}$('rov').hidden=false}
function size(){const q=cv.getBoundingClientRect(),p=Math.min([2,1.5,1][ql],devicePixelRatio||1);if(!q.width)return;W=q.width;H=q.height;cv.width=W*p;cv.height=H*p;g.setTransform(p,0,0,p,0,0);if(V3){V3.quality(ql);V3.size(W,H,Math.min([1.6,1.25,1][ql],devicePixelRatio||1))}if(S&&!I)draw()}
const track=()=>'music'+(I||!S||S.st<3?1:S.st<5?2:3);talk.said=d=>music.duck(d);const ro=new ResizeObserver(size);ro.observe(cv);
const play=()=>{paused=false;$('rpo').hidden=true;$('rtip').hidden=true;talk.warm();music('music1');init3();art();PH.warm();size();reset();marks();$('rov').hidden=true;if(!seen){I={t:0};$('rh').hidden=true;film()}cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop)};let paused=false;$('rgo').onclick=$('rre').onclick=play;$('rpz').onclick=()=>{if(!S?.on||I)return;paused=true;pause();$('rpo').hidden=false};$('rgoon').onclick=()=>{paused=false;$('rpo').hidden=true;resume()};
const at=e=>{const q=cv.getBoundingClientRect();return[e.clientX-q.left,e.clientY-q.top]};
cv.onpointerdown=e=>{if(I){if(I.t>.4)begin();return}try{cv.setPointerCapture(e.pointerId)}catch{}const[x,y]=at(e);ptr={id:e.pointerId,x,y,dx:0,dy:0}};cv.onpointermove=e=>{if(ptr&&ptr.id===e.pointerId){const[x,y]=at(e);ptr.dx=x-ptr.x;ptr.dy=y-ptr.y}};cv.onpointerup=cv.onpointercancel=()=>ptr=null;
addEventListener('keydown',e=>{if(I&&I.t>.4&&!cv.closest('[hidden]')){begin();return}const k=e.key.length===1?e.key.toLowerCase():e.key;if(S?.on&&!cv.closest('[hidden]')){keys[k]=1;if(k.startsWith('Arrow'))e.preventDefault()}});addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=0});
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
function pause(){if(I?.v)I.v.pause();cancelAnimationFrame(raf);talk.stop();if(S?.on||I)wasM=track();music(null);ptr=null}let wasM=null;function resume(){if((S?.on||I)&&!paused&&!cv.closest('[hidden]')){if(wasM)music(wasM);if(I?.v)I.v.play().catch(()=>{});cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop)}}
$('ivw').onclick=()=>{if(I?.v&&I.t>.4)begin()};
return{get cost(){return+c3.toFixed(1)},sim(k,f){cancelAnimationFrame(raf);for(let i=0;i<k&&S.on;i++){if(i%3===0)f(S);step(.016)}},dbg(n){S.sc=rpx()*2/dia(n);recoil();for(let i=0;i<cap();i++)spawn(true)},set nodrop(v){off3=false;nd=v},preload(){const v=$('iv');if(!v.src){v.preload='auto';v.src=innerWidth>innerHeight?'intro_w.mp4':'intro.mp4'}},get three(){return use3()?V3.info:null},sound(v){if(I?.v)I.v.muted=!v;if(!v)talk.stop();music.sync()},redraw(){if(S&&!S.on&&W)draw()},play,near:()=>S&&S.n>1.6e9?'全人類':S&&S.n<900?S.n<100?'一班 30 人':'一個年級 300 人':nr,show(){art();size()},hide(){pause();$('iv').pause();$('ivw').hidden=true;I=null;if(S)S.on=false;paused=false;$('rpo').hidden=$('rov').hidden=true},get state(){return S}}};
