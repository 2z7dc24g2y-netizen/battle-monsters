// ===== 紙板感：整個遊戲像在書桌上玩的厚紙板桌遊（只有童話勇者2）=====
// 做法：不改原本的規則和資料，只把「畫圖的函式」包一層。網址加 &paper=0 可以看原本的樣子。
//  地面＝把 tx_ 地磚烤成有纖維的紙；側面＝瓦楞波浪；背景＝木桌；人物＝插在紙板底座上
//  動作＝開戰拼地板、換人翻面、傷害爆炸牌、碎紙片、倒下後被收走
//  「特效：簡化」或裝置設定減少動態時，碎紙片、拼地板、翻面會關掉
(()=>{'use strict';
if(/[?&]paper=0/.test(location.search))return;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lite=()=>calm||fxLite(),BK=+((location.search.match(/[?&]b=(\d)/)||[])[1]||1);
let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;

// ---- 紙纖維 ----
const GR=mk(256,256);{const g=GR.getContext('2d');for(let i=0;i<4200;i++){g.fillStyle=R()<.5?'rgba(255,249,234,.17)':'rgba(90,55,20,.11)';g.fillRect(R()*256,R()*256,1+R()*1.6,1);}
 for(let i=0;i<110;i++){g.strokeStyle=R()<.5?'rgba(255,250,236,.3)':'rgba(110,70,30,.17)';g.lineWidth=.7;const x=R()*256,y=R()*256,a=R()*6.28,l=4+R()*9;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+2,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}}
// 地磚圖烤成印在紙板上的樣子（每張只做一次）
function bake(k){const p=PICS[k],i=p&&p.img;if(!i||i.paper||!i.complete||!i.naturalWidth)return;
  const w=i.naturalWidth,h=i.naturalHeight,c=mk(w,h),g=c.getContext('2d'),dark=k==='tx_water'&&window.X7STAR;
  try{g.drawImage(i,0,0);g.globalCompositeOperation='saturation';g.fillStyle='rgba(140,130,120,.2)';g.fillRect(0,0,w,h);
   if(!dark){g.globalCompositeOperation='multiply';g.fillStyle=k==='tx_water'?'rgba(250,238,214,.6)':'rgba(247,228,194,.72)';g.fillRect(0,0,w,h);}
   g.globalCompositeOperation='source-over';g.fillStyle=g.createPattern(GR,'repeat');g.globalAlpha=dark?.5:1;g.fillRect(0,0,w,h);}catch(e){i.paper=1;return;}
  c.paper=1;c.complete=true;c.naturalWidth=w;c.naturalHeight=h;c.src=i.src;PICS[k]={h:p.h,src:p.src,img:c};}

// ---- 瓦楞側面 ----
function corr(q,r,e,right){
  if(q[0]>r[0])[q,r]=[r,q];const f=(a,b)=>[[q[0],q[1]+a],[r[0],r[1]+a],[r[0],r[1]+b],[q[0],q[1]+b]],ln=(y,c,w)=>line([[q[0],q[1]+y],[r[0],r[1]+y]],c,w);
  if(e<6){P(right?'#b98852':'#d3a268',f(0,e));return;}
  const n=Math.max(1,Math.round(e/11)),t=e/n,L=Math.hypot(r[0]-q[0],r[1]-q[1]),N=Math.max(6,Math.round(L/3)),am=Math.max(1,t*.5-2.2);
  P(right?'#8a5c33':'#a06d40',f(0,e));
  ctx.beginPath();for(let k=0;k<n;k++)for(let i=0;i<=N;i++){const u=i/N,x=q[0]+(r[0]-q[0])*u,y=q[1]+(r[1]-q[1])*u+(k+.5)*t+Math.sin(u*L/2.4)*am;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.strokeStyle=right?'#c99a63':'#e0b47c';ctx.lineWidth=1.4;ctx.lineJoin='round';ctx.stroke();
  for(let k=0;k<n;k++){ln(k*t+1,right?'#d5a873':'#f0cf9f',2);ln((k+1)*t-.8,right?'#b98a56':'#d3a56c',1.6);}
}
cliff=function(q,r,hh,grassy,n){if(ctx===WSTUB)return !!picOK('tx_cliff');corr(q,r,hh,q[1]>r[1]===q[0]<r[0]);return true;};
drawSides=function(x,y){const e=elev(x,y);if(!e)return;const p=quad(x,y),mx=cX(x,y),my=cY(x,y);
  for(let k=0;k<4;k++){const q=p[k],r=p[(k+1)%4];if((q[1]+r[1])/2<=my)continue;corr(q,r,e,(q[0]+r[0])/2>=mx);}};
// 刀模壓線：外圈暗、靠前兩邊亮
function crease(p,w){let b=0;for(let i=1;i<4;i++)if(p[i][1]>p[b][1])b=i;const m=[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2],s=([a,c])=>[m[0]+(a-m[0])*.955,m[1]+(c-m[1])*.955];
  line([...p,p[0]],'rgba(84,50,20,.42)',w);line([s(p[(b+3)%4]),s(p[b]),s(p[(b+1)%4])],'rgba(255,247,225,.6)',w);}

// ---- 地面 ----
const ground0=ground;
ground=function(t,x,y,p0,p1,p3){if(ctx===WSTUB)return !!picOK('tx_'+t);bake('tx_'+t);const ok=ground0(t,x,y,p0,p1,p3);
  if(ok&&inWorld&&!room){const p2=[p1[0]+p3[0]-p0[0],p1[1]+p3[1]-p0[1]];
    crease([p0,p1,p2,p3],1.2);
    // 還沒拼上去的邊：露出底板的厚度
    if(!mz&&fogOn()){const up=wup(x,y),E=11,d=q=>[q[0],q[1]+up];if(fogUn(x,y+1))corr(d(p3),d(p2),E,false);if(fogUn(x+1,y))corr(d(p2),d(p1),E,true);}}
  return ok;};
const cell0=drawCell;
drawCell=function(x,y,atk,dyn){if(dyn&&!landed(x,y))return;if(dyn===0)bake('i17');cell0(x,y,atk,dyn);if(dyn!==0)return;
  const p=quad(x,y);if((x*7+y*3)%3===0){tilePath(x,y);ctx.fillStyle='rgba(120,80,40,.05)';ctx.fill();}
  tilePath(x,y);ctx.save();ctx.clip();ctx.globalAlpha=.8;ctx.fillStyle=ctx.createPattern(GR,'repeat');const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),a=Math.min(...xs),b=Math.min(...ys);ctx.fillRect(a,b,Math.max(...xs)-a,Math.max(...ys)-b);ctx.restore();
  crease(p,2.2);};
drawBoardEdge=function(){const S=edgePts(),E=32,mx=(S[0][0]+S[2][0])/2,my=(S[0][1]+S[2][1])/2;
  ctx.save();ctx.shadowColor='rgba(40,20,5,.6)';ctx.shadowBlur=26*dpr;ctx.shadowOffsetY=16*dpr;ctx.shadowOffsetX=9*dpr;P('#6e4a2a',S.map(([x,y])=>[x,y+E]));ctx.restore();
  for(let k=0;k<4;k++){const q=S[k],r=S[(k+1)%4];if((q[1]+r[1])/2<=my)continue;corr(q,r,E,(q[0]+r[0])/2>=mx);}
  P('#cda06b',S);line([...S,S[0]],'#fff3d8',5);};
const edgePts=()=>[[0,0],[COLS,0],[COLS,ROWS],[0,ROWS]].map(([x,y])=>[wx(x,y)-camX,wy(x,y)-camY]);

// ---- 書桌 ----
const DESK=mk(768,384),DESK2=mk(768,384);{const g=DESK.getContext('2d'),T=6.28318/768;sd=5;
  for(let i=0;i<4;i++){const y=i*96;g.fillStyle=['#b98350','#ae7845','#bf8a57','#b27d4b'][i];g.fillRect(0,y,768,96);
   for(let j=0;j<44;j++){g.strokeStyle=`rgba(${R()<.6?'92,54,24':'228,182,128'},${.07+R()*.13})`;g.lineWidth=.6+R()*1.9;const yy=y+4+R()*88,a=R()*4,f=1+Math.floor(R()*3),ph=R()*6;g.beginPath();for(let x=-4;x<=784;x+=16)g.lineTo(x,yy+Math.sin(x*T*f+ph)*a);g.stroke();}
   g.fillStyle='rgba(58,30,10,.5)';g.fillRect(0,y+94,768,2);g.fillStyle='rgba(255,222,176,.22)';g.fillRect(0,y,768,1);g.fillStyle='rgba(58,30,10,.42)';g.fillRect([120,520,300,660][i],y,2,94);}
  g.globalCompositeOperation='multiply';g.fillStyle=window.X7STAR?'#5a62a8':{2:'#fff2dc',3:'#f3c9a4',4:'#d8b490',5:'#e6b79a',6:'#d9b596'}[BK]||'#ffffff';g.fillRect(0,0,768,384);const q=DESK2.getContext('2d');q.drawImage(DESK,0,0);q.fillStyle='rgba(36,18,6,.3)';q.fillRect(0,0,768,384);}
// 桌面整張先合成好；鏡頭沒動就直接貼，走路時貼木紋和一層光影
let VG=null;const DC={k:'',l:'',c:null};
function deskRaw(g,W,H,ox,oy,dim){const w=768,h=384;ox=((ox%w)+w)%w;oy=((oy%h)+h)%h;for(let y=oy-h;y<H;y+=h)for(let x=ox-w;x<W;x+=w)g.drawImage(dim?DESK2:DESK,Math.round(x),Math.round(y));}
function vig(g,W,H){if(!VG){VG=mk(128,128);const g=VG.getContext('2d'),v=g.createRadialGradient(44,30,8,64,64,96);v.addColorStop(0,'rgba(255,238,200,.3)');v.addColorStop(.45,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(40,18,4,.55)');g.fillStyle=v;g.fillRect(0,0,128,128);}g.drawImage(VG,0,0,W,H);}
function desk(W,H,ox,oy,dim){if(dim)return deskRaw(ctx,W,H,ox,oy,1);
  const k=[W,H,Math.round(ox),Math.round(oy),dpr].join();if(DC.k===k){ctx.drawImage(DC.c,0,0,W,H);return;}
  if(DC.l===k){DC.c=DC.c||document.createElement('canvas');DC.c.width=W*dpr;DC.c.height=H*dpr;const g=DC.c.getContext('2d',{alpha:false});g.scale(dpr,dpr);deskRaw(g,W,H,ox,oy,0);vig(g,W,H);DC.k=k;ctx.drawImage(DC.c,0,0,W,H);return;}
  DC.l=k;deskRaw(ctx,W,H,ox,oy,0);vig(ctx,W,H);}
drawSky=function(now,W,H){desk(W,H,-camX,-camY,0);};

// ---- 底座 ----
const BASE={P:['#5b94d6','#2c5f9e'],E:['#e0645c','#a5322e'],N:['#e0b880','#a87646']};
function shadeBase(cx,b,w,h,t){P('rgba(50,28,10,.26)',[[cx-w+w*.2,b+t],[cx+w*.2,b-h+t],[cx+w*1.35,b+t],[cx+w*.25,b+h+t*2]]);}
function foot(cx,b,w,h,t,c){P(c[1],[[cx-w,b],[cx,b+h],[cx+w,b],[cx+w,b+t],[cx,b+h+t],[cx-w,b+t]]);P(c[0],[[cx-w,b],[cx+w,b],[cx,b+h]]);line([[cx-w,b],[cx,b+h],[cx+w,b]],'rgba(255,255,255,.7)',1.4);}
// 紙板背面（翻面時看到的）
const BK_=new WeakMap();let PB=false;
function backOf(s){let c=BK_.get(s);if(c)return c;c=mk(s.width,s.height);const g=c.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#cfa06c';g.fillRect(0,0,c.width,c.height);g.fillStyle=g.createPattern(GR,'repeat');g.fillRect(0,0,c.width,c.height);
  g.fillStyle='rgba(120,78,40,.28)';g.fillRect(c.width*.46,0,c.width*.08,c.height);for(const k of ['pic','asp','ph','sh'])c[k]=s[k];BK_.set(s,c);return c;}
const spr0=sprite;sprite=function(a,c){const s=spr0(a,c);return PB?backOf(s):s;};

// 換人上場：翻一圈
let FL=null,lastA=null;
const unit0=drawUnit;
drawUnit=function(u,now){const st_=ASM.on?landT(Math.round(u.x),Math.round(u.y))+60:0;if(ASM.on&&now<st_)return;
  if(active!==lastA){lastA=active;if(active&&active.alive&&!lite()&&visible(active)){FL={u:active,t:now};flipS();}}
  const g=geom(u),cx=g.cx,b=g.base,w=HW*.44,h=HH*.3,t=Math.max(4,HW*.12);
  ctx.save();if(ASM.on){const p=cl((now-st_)/260);ctx.translate(0,-HW*4*(1-p)*(1-p));if(p>=1&&!u._pd){u._pd=1;tap(0,.1);}}
  shadeBase(cx,b,w,h,t);
  let f=null,ff=0;if(FL&&FL.u===u){const k=(now-FL.t)/520;if(k>=1||u.lunge||u.cast)FL=null;else{const e=k<.5?2*k*k:1-2*(1-k)*(1-k),c=Math.cos(e*6.2832);f=u.face||1;ff=Math.abs(c)<.07?.07*(c<0?-1:1):c;u.face=f*ff;PB=c<0;}}
  try{unit0(u,now);}finally{PB=false;if(f!==null&&u.face===f*ff)u.face=f;}
  foot(cx,b,w,h,t,BASE[u.side==='P'?'P':'E']);
  const bw=HW*.7,y=b+h+t+2;ctx.fillStyle='#fff6e2';ctx.fillRect(cx-bw/2-1.5,y-1.5,bw+3,8);ctx.fillStyle='#6b5040';ctx.fillRect(cx-bw/2,y,bw,5);ctx.fillStyle=u.side==='P'?'#38c24a':'#ee3e45';ctx.fillRect(cx-bw/2,y,bw*cl((u.flashUntil-900>now&&u.hpOld!=null?u.hpOld:u.hp)/st(u).hp),5);
  ctx.restore();};
// 大地圖、迷宮、房子裡的人物也站在底座上；小紅帽走路會左右搖
const pic0=pic;
pic=function(art,color,sx,sy,h,f=1){if(!inWorld)return pic0(art,color,sx,sy,h,f);
  const me=color===ELEM.fire.color,w=h*.33,hh=h*.12,t=Math.max(3,h*.07),c=me?BASE.P:color==='#4aa8ff'||color==='#c9a24a'?BASE.E:BASE.N;shadeBase(sx,sy,w,hh,t);
  const mv=me&&Math.abs(P0.dx-P0.x)+Math.abs(P0.dy-P0.y)>.05;ctx.save();if(mv&&!calm){ctx.translate(sx,sy);ctx.rotate(Math.sin(performance.now()/95)*.09);ctx.translate(-sx,-sy);}
  pic0(art,color,sx,sy,h,f);foot(sx,sy,w,hh,t,c);ctx.restore();};

// ---- 開戰：地板一塊一塊拼起來 ----
const ASM={on:false,id:-1,t:0,m:new Map(),end:0,k:0};
const landT=(x,y)=>ASM.t+(ASM.m.get(x+','+y)||0)+230,landed=(x,y)=>!ASM.on||performance.now()>=landT(x,y);
const bc0=bcDraw;
bcDraw=function(W,H){
  if(ASM.id!==LVID){ASM.id=LVID;ASM.on=!lite()&&!LV.brawl&&!LV.net;ASM.t=performance.now()+80;ASM.m.clear();ASM.k=0;lastA=null;FL=null;const o=cellOrder(),n=o.length;o.forEach(([d,x,y],i)=>ASM.m.set(x+','+y,i/n*560));ASM.end=1150;}
  const now=performance.now();if(ASM.on&&((window.TRANS&&TRANS.on)||(window.CINE&&CINE.on)))ASM.t=now+80;
  if(ASM.on&&now>ASM.t+ASM.end)ASM.on=false;
  if(!ASM.on)return bc0(W,H);
  const real=ctx;ctx=WSTUB;try{bc0(W,H);}finally{ctx=real;}
  drawBoardEdge();
  for(const [,x,y] of cellOrder()){const p=cl((now-landT(x,y)+230)/230);if(p<=0)continue;const cx=cX(x,y);if(cx<-HW*2||cx>W+HW*2)continue;
    ctx.save();ctx.translate(0,-(1-p*p)*HW*3.2);ASD=true;try{bcCover(x,y);}finally{ASD=false;}ctx.restore();}
  const q=Math.floor(cl((now-ASM.t)/800)*7);if(q>ASM.k){ASM.k=q;tap(0,.13);}};
const pil0=drawPillar;drawPillar=function(x,y){if(landed(x,y))pil0(x,y);};

// ---- 聲音：紙板的啪、喀、沙沙 ----
const tap=(at=0,v=.2)=>{noise(.045,{at,f:1250,type:'bandpass',vol:v*1.6});tone(230,.07,{at,to:95,type:'triangle',vol:v});};
const flipS=()=>{noise(.13,{f:2600,type:'bandpass',vol:.12});tap(.42,.12);};
{const h0=SFX.hit;SFX.hit=function(at=.19){h0.call(SFX,at);noise(.06,{at,f:850,type:'bandpass',vol:.6});tap(at+.05,.16);};SFX.step=()=>{tap(0,.2);tap(.09,.1);};}

// ---- 碎紙片（最多 90 片，重複使用）----
const SC=Array.from({length:90},()=>({t:-1e9}));let si=0;const COL=['#f0b429','#e2483d','#fff4dc','#5aa7d6','#7ab648','#cfa06c'];
function scraps(gx,gy,delay,n,pw,cols=COL){if(lite())return;const t=performance.now()+delay;for(let i=0;i<n;i++){const q=SC[si=(si+1)%90],a=Math.random()*6.283,v=pw*(.35+Math.random()*.75);Object.assign(q,{t,gx,gy,vx:Math.cos(a)*v,vy:-Math.abs(Math.sin(a))*v*.9-1.6,s:.1+Math.random()*.13,c:cols[i%cols.length],r:Math.random()*6,w:3+Math.random()*7,L:1000+Math.random()*700,fl:(Math.random()-.3)*.7});}}
const parts0=drawParts;
drawParts=function(now){parts0(now);let any=0;for(const q of SC){const a=now-q.t;if(a<0||a>q.L)continue;if(!any){any=1;ctx.save();}
  const s=a/1000,dr=1-Math.exp(-s*3.2),x=cX(q.gx,q.gy)+(q.vx*dr/2.2+Math.sin(s*q.w+q.r)*.12)*HW,fy=cY(q.gx,q.gy)+HH*q.fl;let y=cY(q.gx,q.gy)-HW*.8+(q.vy*dr/2.2+1.15*s*s*1.4+s*.5)*HW,ld=y>=fy;if(ld)y=fy;
  const z=q.s*HW,tw=ld?.45:Math.cos(s*q.w+q.r);ctx.globalAlpha=cl((q.L-a)/260);
  if(!ld){ctx.fillStyle='rgba(50,28,8,.2)';ctx.fillRect(x+3,Math.min(fy,y+z*1.8),z,z*.4);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.translate(x,y);ctx.rotate(q.r+(ld?0:s*2));ctx.scale(1,Math.abs(tw)<.12?.12:tw);ctx.fillStyle=tw<0?'#e3c597':q.c;ctx.beginPath();ctx.moveTo(-z,-z*.5);ctx.lineTo(z*.3,-z*.75);ctx.lineTo(z,z*.2);ctx.lineTo(z*.2,z*.8);ctx.lineTo(-z*.7,z*.4);ctx.fill();ctx.setTransform(dpr,0,0,dpr,0,0);}
  if(any)ctx.restore();};
const hit0=fxHit;fxHit=function(a,d,counter,sty){hit0(a,d,counter,sty);scraps(d.x,d.y,fxD,counter?20:9,counter?5.2:3.6,[elC(a),'#fff4dc','#f0b429','#cfa06c']);};
const kill0=fxKill;fxKill=function(d){kill0(d);scraps(d.x,d.y,fxD+480,16,3.4,[elC(d),'#cfa06c','#fff4dc']);};

// ---- 傷害數字：爆炸形紙牌 ----
const STAR={};
function star_(c1,c2){const k=c1+c2;if(STAR[k])return STAR[k];const c=mk(280,250),g=c.getContext('2d'),s=(r1,r2,col,dx,dy)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12-.1,r=i%2?r2:r1*(.85+.15*((i*7)%5)/4);g.lineTo(134+dx+Math.cos(a)*r,112+dy+Math.sin(a)*r*.8);}g.closePath();g.fill();};
  g.save();g.shadowColor='rgba(45,22,4,.5)';g.shadowBlur=10;g.shadowOffsetX=8;g.shadowOffsetY=11;s(122,86,'#8f6237',9,7);g.restore();for(let d=9;d>0;d-=2)s(122,86,d>6?'#8f6237':d>3?'#e0b47c':'#b98852',d,d*.75);s(122,86,'#fff8e6',0,0);s(110,77,c1,0,0);s(86,62,c2,0,0);return STAR[k]=c;}
const pops0=drawPops;
drawPops=function(now){const all=pops,S=all.filter(p=>p.big&&(/^-\d/.test(p.text)||p.text==='KO'));pops=all.filter(p=>!S.includes(p));pops0(now);const live=[];
  for(const p of S){const a=(now-p.t)/1150;if(a>=1)continue;live.push(p);if(a<0)continue;const ko=p.text==='KO',n=ko?0:-p.text,z=HW*(ko?.95:.66+Math.min(.36,n/260)),k=a<.09?.3+a/.09*.95:a<.16?1.25-(a-.09)/.07*.25:1,o=cl((1-a)/.22),dn=a>.78?(a-.78)*(a-.78)*HW*16:0;
    ctx.save();ctx.globalAlpha=o;ctx.translate(cX(p.x,p.y)+(p.n%2?1:-1)*(p.n?HW*.55:0),cY(p.x,p.y)-HW*1.55-p.n*HW*.75+dn);ctx.rotate(-.1+(p.n%2)*.2+(a>.78?(a-.78)*2:0));ctx.scale(k*z/110,k*z/110);
    ctx.drawImage(star_(ko?'#4a3a8a':'#e2483d',ko?'#fff0c0':'#ffc93c'),-134,-112);ctx.font='900 '+(ko?78:n>99?70:82)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=16;ctx.strokeStyle='#fff8e6';const tx=ko?'KO':''+n;ctx.strokeText(tx,0,4);ctx.fillStyle=ko?'#4a3a8a':'#7a1710';ctx.fillText(tx,0,4);ctx.restore();}
  pops=pops.concat(live);};

// ---- 倒下以後，像被人從桌上收走 ----
FXDRAW.pdead=(f,t,x0,y0)=>{const ms=t*f.dur,d=f.dir||1,k=cl(ms/500),hop=(a,b,m)=>ms>a&&ms<b?Math.sin((ms-a)/(b-a)*Math.PI)*m:0,gx=cX(f.x,f.y),gy=cY(f.x,f.y)+HH*.3;
  const g=cl((ms-1250)/650),e=g*g*(3-2*g),ang=d*(k*k*k*1.57-hop(500,820,.28)-hop(820,1000,.08)-e*.5);
  if(!f.s1&&ms>480){f.s1=1;tap(0,.3);tap(.33,.14);}if(!f.s2&&ms>1250){f.s2=1;noise(.3,{f:1900,type:'bandpass',vol:.12});}
  ctx.translate(gx+d*e*innerWidth*.35,gy-e*innerHeight*.75);if(e>0)ctx.scale(1+e*.35,1+e*.35);ctx.globalAlpha=1-cl((g-.75)/.25);topple(f.img,f.figH,ang);paste(f.img,f.figH);
  if(ms>500&&ms<1000){ctx.setTransform(dpr,0,0,dpr,0,0);const q=(ms-500)/500;ctx.globalAlpha=(1-q)*.8;for(let i=0;i<7;i++)O('#efe0c4',gx+d*f.figH*(.15+i*.16)+(i-3)*q*8,gy-q*14*(i%3+1),6+q*11,4+q*7);}};
const fx0=drawFx;drawFx=function(now){if(!lite())for(const f of fx)if(f.type==='dead'){f.type='pdead';f.dur=1900;}fx0(now);};

const cov0=bcCover;let ASD=false;bcCover=function(x,y){if(ASD||landed(x,y))cov0(x,y);};
// 地圖的底：島和迷宮放在桌上；房子是一個打開的紙盒
function back(W,H){if(mz&&mz.pal)return;desk(W,H,camw[0],camw[1],1);if(!room)return;
  let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(tile(x-WOX,y-WOY)!=='W'){const X=x-WOX,Y=y-WOY;a=Math.min(a,X);b=Math.min(b,Y);c=Math.max(c,X);d=Math.max(d,Y);}
  if(c<a)return;const h=W_h,v=h*.56,q=(x,y,i,j)=>{const p=wpos(x,y);return [p[0]+i*h,p[1]+j*v];},L=q(a,d,-1,0),B=q(c,d,0,1),Q=q(c,b,1,0),T=q(a,b,0,-1),E=h*.36;
  P('rgba(30,14,4,.4)',[[L[0]+6,L[1]+E],[T[0],T[1]],[Q[0]+h*.5,Q[1]+E],[B[0]+h*.3,B[1]+E*1.7]]);corr(L,B,E,false);corr(B,Q,E,true);}
window.PAPER={desk,ASM,landed,back};
SKYC.k='';BC.k='';WCH.m.clear();WCH.pk='';
})();
