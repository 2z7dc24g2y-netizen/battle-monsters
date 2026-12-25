// ===== 立體書大招：第二到第五冊的夥伴 =====
// 每人四樣：MV（台詞、狀聲字、身體動作）、SC（全螢幕大招，一頁立體書）、HX＋SHOT（棋盤上的命中圖案和飛行道具）、SND（音效）
// 大招節奏：0～.16 書打開、場景立起來；.16～.62 表演；.66 打中；.66 以後出招式名。新夥伴照 K 表加一列就好
(()=>{'use strict';
if(!window.MVX)return;
const {SC,HX,SND,SHOT,VERT,ONO,G,V,t:Z}=MVX,{cl,lerp,P,out,out5,io,back,R1,sp,sil,poly,path,disc,ringS,starP,focus,tx,sf,line2,rn,E,SR,al,e3,T,N,seq,SANS,KAI,SERIF,TAU}=Z;
let g,VX=500,VY=1000;const PW='#fff8e6',KR='#b98852',ED=()=>window.KIR&&KIR.live?'#1a1014':PW,SH='rgba(45,22,5,.34)';
// ---- 小圖案：全螢幕和棋盤共用，q 是畫布，中心 (0,0)，半徑 1 ----
const pg=(q,c,p,w=.12)=>{q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fillStyle=c;q.fill();if(w){q.strokeStyle='#4a2a14';q.lineWidth=w;q.lineJoin='round';q.stroke();}},ci=(q,c,x,y,r,w=.12)=>{q.beginPath();q.arc(x,y,r,0,TAU);if(c){q.fillStyle=c;q.fill();}if(w){q.strokeStyle='#4a2a14';q.lineWidth=w;q.stroke();}},ln=(q,c,p,w)=>{q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.stroke();};
const RB=['#e5484d','#ff8a3d','#ffd23f','#4fb34f','#38a8ff','#4a5ad8','#a05ad8'];
const I={
 flower(q,i){for(let k=0;k<5;k++){const a=k*TAU/5;ci(q,['#ff8fb8','#ffd23f','#ffffff','#c08aff'][i%4],Math.cos(a)*.55,Math.sin(a)*.55,.46,.09);}ci(q,'#ffb52e',0,0,.34,.09);},
 petal(q,i){q.beginPath();q.moveTo(-1,0);q.quadraticCurveTo(0,-.95,1,0);q.quadraticCurveTo(0,.95,-1,0);q.fillStyle=['#ff8fb8','#ffc2d8','#ffe08a'][i%3];q.fill();q.strokeStyle='#8a2a4a';q.lineWidth=.1;q.stroke();},
 bubble(q){ci(q,'rgba(170,228,255,.6)',0,0,.9,.1);ci(q,'#fff',-.32,-.36,.2,0);},
 feather(q){q.beginPath();q.moveTo(-1,.1);q.quadraticCurveTo(-.1,-.75,1,-.1);q.quadraticCurveTo(.1,.6,-1,.1);q.fillStyle='#fff';q.fill();q.strokeStyle='#5a7a9a';q.lineWidth=.1;q.stroke();ln(q,'#9ab8d0',[[-1,.1],[.7,-.08]],.08);},
 gear(q,i){const p=[];for(let k=0;k<16;k++){const a=k*TAU/16,r=k%4<2?1:.74;p.push([Math.cos(a)*r,Math.sin(a)*r]);}pg(q,i%2?'#ffd23f':'#d8a24a',p);ci(q,PW,0,0,.32);},
 note(q,i){ln(q,'#4a2a14',[[.3,.5],[.3,-.9],[.9,-.6]],.22);q.save();q.translate(-.05,.55);q.scale(1.2,.85);ci(q,['#e5484d','#4fb34f','#ffb52e','#a05ad8'][i%4],0,0,.42,.12);q.restore();},
 coin(q){ci(q,'#ffcf3a',0,0,.9);ci(q,null,0,0,.6,.09);pg(q,'#fff3b0',[[0,-.34],[.3,0],[0,.34],[-.3,0]],.05);},
 ray(q,i){pg(q,i%2?'#fff3a0':'#ffd23f',[[-1,-.14],[1,0],[-1,.14]],0);},
 stone(q,i){pg(q,i%2?'#ffffff':'#e4e8ee',[[-.9,.2],[-.5,-.6],[.3,-.7],[.9,-.1],[.6,.6],[-.4,.7]]);},
 candy(q,i){const c=RB[i%7];pg(q,c,[[-.5,0],[-1.05,-.45],[-1.05,.45]],.09);pg(q,c,[[.5,0],[1.05,-.45],[1.05,.45]],.09);ci(q,'#fff',0,0,.6);for(let k=0;k<3;k++){const a=k*TAU/3;q.beginPath();q.moveTo(0,0);q.arc(0,0,.54,a,a+1.05);q.fillStyle=c;q.fill();}},
 band(q){q.beginPath();q.arc(0,.5,1,3.6,5.8);q.strokeStyle='#4a2a14';q.lineWidth=.62;q.stroke();q.strokeStyle='#8a94a4';q.lineWidth=.4;q.stroke();},
 drop(q,i){q.beginPath();q.moveTo(0,-1);q.quadraticCurveTo(.95,.35,0,.85);q.quadraticCurveTo(-.95,.35,0,-1);q.fillStyle=RB[i%7];q.fill();q.strokeStyle='#4a2a14';q.lineWidth=.12;q.stroke();ci(q,'#ffffffcc',-.2,.2,.14,0);},
 shoe(q,i){pg(q,['#e5484d','#38a8ff','#4fb34f','#ffb52e'][i%4],[[-.75,-.85],[-.1,-.85],[0,-.1],[.85,.15],[.95,.6],[-.75,.6]]);pg(q,'#6b3f1f',[[-.8,.55],[1,.55],[1,.8],[-.8,.8]],.08);},
 hair(q){ln(q,'#4a2a14',[[-.9,.3],[-.3,-.3],[.4,.1],[.9,-.4]],.42);ln(q,'#ffc94a',[[-.9,.3],[-.3,-.3],[.4,.1],[.9,-.4]],.22);},
 leaf(q){q.beginPath();q.moveTo(-1,0);q.quadraticCurveTo(0,-.8,1,0);q.quadraticCurveTo(0,.8,-1,0);q.fillStyle='#7ab648';q.fill();q.strokeStyle='#2f5a24';q.lineWidth=.1;q.stroke();},
 bun(q){ci(q,'#fff3dc',0,.1,.85);for(let k=0;k<3;k++)ci(q,'#4a2a14',-.35+k*.35,-.25+(k%2)*.22,.07,0);},
 sand(q,i){pg(q,i%2?'#e8c27a':'#c99a4e',[[-.8,.3],[0,-.7],[.8,.1],[.2,.6]],.07);},
 cloud(q){for(const [x,y,r] of [[-.5,.1,.45],[0,-.2,.55],[.5,.1,.45]])ci(q,'#fff',x,y,r,.14);ci(q,'#fff',0,.12,.5,0);},
 thread(q,i){q.beginPath();for(let k=0;k<=12;k++){const a=k*.7;q.lineTo(-1+k/6,Math.sin(a)*.4);}q.strokeStyle=RB[i*3%7];q.lineWidth=.24;q.stroke();},
 wave(q){q.beginPath();q.moveTo(-1,.6);q.quadraticCurveTo(-.7,-.8,.4,-.7);q.quadraticCurveTo(-.1,-.3,.3,.1);q.lineTo(1,.6);q.closePath();q.fillStyle='#38a8ff';q.fill();q.strokeStyle='#0b3a7a';q.lineWidth=.12;q.stroke();ln(q,'#fff',[[-.75,.1],[-.3,-.45],[.3,-.62]],.14);},
 anchor(q){ln(q,'#2a3a54',[[0,-.7],[0,.8]],.3);ln(q,'#2a3a54',[[-.85,.15],[-.5,.75],[0,.85],[.5,.75],[.85,.15]],.28);ln(q,'#2a3a54',[[-.4,-.35],[.4,-.35]],.2);q.beginPath();q.arc(0,-.9,.22,0,TAU);q.strokeStyle='#2a3a54';q.lineWidth=.16;q.stroke();ln(q,'#9ab0d0',[[-.06,-.6],[-.06,.7]],.08);},
 spoon(q){ln(q,'#4a2a14',[[-1,0],[.4,0]],.34);ln(q,'#c98f4a',[[-1,0],[.4,0]],.18);q.save();q.translate(.62,0);q.scale(1.2,.85);ci(q,'#d8a05a',0,0,.4);ci(q,'#a8703a',.02,0,.22,0);q.restore();},
 hammer(q){ln(q,'#4a2a14',[[0,.95],[0,-.3]],.34);ln(q,'#c98f4a',[[0,.95],[0,-.3]],.18);pg(q,'#8a94a4',[[-.65,-.85],[.55,-.85],[.8,-.55],[.55,-.25],[-.65,-.25]]);},
 staff(q){ln(q,'#4a2a14',[[-1,0],[.7,0]],.24);ln(q,'#7a4a2a',[[-1,0],[.7,0]],.12);q.beginPath();q.arc(1,0,.5,1.9,4.4);q.quadraticCurveTo(.55,0,.84,.47);q.closePath();q.fillStyle='#d8dfe8';q.fill();q.strokeStyle='#4a2a14';q.lineWidth=.1;q.stroke();},
 fork(q){ln(q,'#4a2a14',[[-1,0],[.5,0]],.22);for(const d of [-.36,0,.36])ln(q,'#8a94a4',[[.4,d*.6],[.55,d],[1.05,d]],.16);ln(q,'#8a94a4',[[.5,-.36],[.5,.36]],.16);},
 rake(q){ln(q,'#4a2a14',[[-1.2,0],[.6,0]],.24);ln(q,'#a8703a',[[-1.2,0],[.6,0]],.13);ln(q,'#4a2a14',[[.65,-.8],[.65,.8]],.3);ln(q,'#ffc93c',[[.65,-.8],[.65,.8]],.16);for(let k=0;k<9;k++){const y=-.8+k*.2;pg(q,'#d8dfe8',[[.72,y-.07],[1.2,y],[.72,y+.07]],.04);}},
 mirror(q){ln(q,'#4a2a14',[[0,.5],[0,1.2]],.3);ln(q,'#c98f4a',[[0,.5],[0,1.2]],.16);ci(q,'#d8a24a',0,-.1,.72);ci(q,'#bfe8ff',0,-.1,.5,.06);ln(q,'#fff',[[-.25,.05],[.1,-.35]],.1);},
 trap(q){q.beginPath();for(let k=0;k<=10;k++){const a=Math.PI+k*Math.PI/10,r=k%2?1:.72;q.lineTo(Math.cos(a)*r,Math.sin(a)*r);}q.closePath();q.fillStyle='#8a94a4';q.fill();q.strokeStyle='#4a2a14';q.lineWidth=.1;q.stroke();}};
const ic=(q,k,x,y,r,a=0,i=0,sx=1)=>{if(!(r>0))return;q.save();q.translate(x,y);q.rotate(a);q.scale(r*(Math.abs(sx)<.08?.08:sx),r);I[k](q,i);q.restore();};
// 帶影子的圖案：紙片感
let LONGX='spoon,hammer,staff,fork,rake,mirror,anchor,ray,note';
const ics=(k,x,y,r,a=0,i=0,sx=1)=>{if(!LONGX.includes(k)){g.save();g.globalAlpha*=.32;g.translate(r*.14,r*.2);g.fillStyle='#2d1605';g.beginPath();g.ellipse(x,y,r*.85*Math.max(.1,Math.abs(sx)),r*.85,a,0,TAU);g.fill();g.restore();}ic(g,k,x,y,r,a,i,sx);};
// ---- 紙片元件 ----
const mv=(p,x,y)=>p.map(([a,b])=>[a+x,b+y]);
function card(c,p,b=14){poly(SH,mv(p,12,17));poly(KR,mv(p,6,8),KR,b);poly(c,p,ED(),b);if(typeof c!=='string')return;}
function cardC(c,x,y,r,b=14){if(r<=0)return;disc(x+12,y+17,r+b/2,SH);disc(x+6,y+8,r+b/2,KR);disc(x,y,r+b/2,ED());disc(x,y,r,c);}
const pop=(q,x,y,fn,sx=1)=>{const k=back(cl(q));if(k<=.01)return;g.save();g.translate(x,y);g.scale(sx,k);fn();g.restore();};
const lg=(cs,y0,y1)=>{const q=g.createLinearGradient(0,y0,0,y1);cs.forEach((c,i)=>q.addColorStop(i/(cs.length-1),c));return q;};
const HY=90;
// 書：桌面、攤開的兩頁、立起來的背景
function book(p,sky,page){g.fillStyle=lg(['#7a4c28','#a06a3c'],-VY,VY);g.fillRect(-VX-80,-VY-80,2*VX+160,2*VY+160);for(let i=0;i<7;i++){g.fillStyle='rgba(50,24,6,.35)';g.fillRect(-VX-80,-VY+i*VY/3,2*VX+160,5);}
 const o=out(P(p,0,.13)),w=VX*.93,f=VX*1.06,yb=HY,yf=VY*.93;
 for(const d of [-1,1]){const a=[[0,yb],[d*w*o,yb],[d*f*o,yf],[0,yf+18]];poly('rgba(35,16,4,.4)',mv(a,0,34));poly('#8a3a2a',mv(a,0,22),'#8a3a2a',26);poly('#efe0bd',mv(a,0,10),'#efe0bd',10);poly(page,a,PW,12);}
 g.fillStyle='rgba(70,35,8,.16)';g.beginPath();g.moveTo(-34,yb);g.lineTo(34,yb);g.lineTo(60,yf+16);g.lineTo(-60,yf+16);g.fill();
 pop(P(p,.05,.15),0,yb,()=>{const h=VY+yb-34;card(lg(sky,-h,0),[[-w*.97,0],[-w*.97,-h],[w*.97,-h],[w*.97,0]],16);if(window.KIR&&KIR.live)KIR.sky(g,w*.95,h-12);});}
// 一排山、樹、浪
function ridge(q,y,c,n,h,sd,st=0){pop(q,0,y,()=>{const p=[[-VX*1.02,40]];for(let i=0;i<=n;i++){const x=-VX*1.02+i/n*VX*2.04,k=R1(sd+i);p.push([x,-h*(st?(i%2?.25:.6+k*.4):.45+k*.55)]);}p.push([VX*1.02,40]);card(c,p,10);});}
function waves(y,c,s,am,q=1,len=150){const p=[[-VX*1.1,VY]];for(let x=-VX*1.1;x<=VX*1.1;x+=len/6){const u=x/len+s;p.push([x,y+(1-q)*500-Math.abs(Math.sin(u))*am]);}p.push([VX*1.1,VY]);poly(SH,mv(p,8,-12));poly(c,p,ED(),10);if(window.KIR&&KIR.live)for(let k=1;k<4;k++)path(p.slice(1,-1).map(([x,y])=>[x,y+k*30]),k%2?'rgba(255,248,230,.55)':'rgba(16,10,24,.4)',7-k);}
const hero=(i,x,y,h,o={})=>sp(i,x,y,h,Object.assign({sh:'rgba(45,22,5,.45)',sd:.022},o));
const rise=(p,a=.13,d=.14)=>back(P(p,a,d));
// 打中：爆炸紙卡＋朝鏡頭飛的紙片
function boom(p,c1,c2,k,n=26,y=-60,t0=.655){const q=P(p,t0,.3);if(q<=0)return;const e=out5(P(p,t0,.11));g.save();g.translate(0,y);for(const [r,c] of [[1.09,KR],[1.04,PW],[1,c1],[.72,c2]])starP(0,r===1.09?14:0,900*e*r,620*e*r,15,c,.1);g.restore();for(let i=0;i<n;i++){const a=R1(i)*TAU,d=out(q)*(420+R1(i*3)*900),z=(26+R1(i*5)*46)*(1+q*1.4);ics(k,Math.cos(a)*d,y+Math.sin(a)*d+q*q*220,z,a+q*7,i,Math.cos(q*9+i));}}
const hang=(p,s,x,len,k,r,i=0)=>{const q=out(P(p,.1+i*.02,.14)),a=Math.sin(s*2.4+i)*.07,L=len*q;g.save();g.translate(x,-VY);g.rotate(a);path([[0,0],[0,L]],'#fff3d0',5);ics(k,0,L+r*.8,r,0,i);g.restore();};
const rain=(s,n,k,r,v,al0=1,dx=0)=>{for(let i=0;i<n;i++){const y=((R1(i*3)*2*VY+s*v*(.6+R1(i)*.6))%(2*VY+200))-VY-100;ics(k,(R1(i*7)-.5)*2.1*VX+dx*y,y,r*(.7+R1(i*5)*.6),R1(i)*TAU+s*2,i,Math.cos(s*4+i));}};

// ---- 大招場景 ----
const S={
 thumb(p,s,i){book(p,['#bfe8ff','#fff3d8'],'#cfe8a0');ridge(P(p,.1,.12),HY,'#8fc46a',9,190,3);
  for(let k=0;k<11;k++){const q=P(p,.16+k*.028,.1),x=(k%2?1:-1)*(130+(k>>1)*VX*.17),y=170+(k%3)*110;pop(q,x,y,()=>{path([[0,0],[Math.sin(s*2+k)*14,-150-R1(k)*130]],'#4f8a3a',16);ics('flower',Math.sin(s*2+k)*14,-170-R1(k)*130,74,s*.4,k);});}
  const o=out(P(p,.3,.3));for(let r=0;r<2;r++)for(let k=0;k<9;k++){const a=k*TAU/9+r*.35;g.save();g.translate(0,330);g.scale(1,.5);g.rotate(a);g.translate(0,-o*(250-r*70));g.scale(1,o*1.5);card(r?'#ffb3cf':'#ff7fae',[[-90,120],[-110,-40],[0,-170],[110,-40],[90,120]],10);g.restore();}
  hero(i,0,lerp(700,380,rise(p,.34,.16)),700+60*P(p,.6,.06),{r:Math.sin(s*5)*.03});boom(p,'#ff7fae','#fff0a8','petal',44);if(p>.655)hero(i,0,430,860);},
 minnow(p,s,i){book(p,['#0f6aa8','#8fe0f0'],'#7accE0');for(let k=0;k<4;k++)waves(230+k*110,['#4ab4dc','#3a9cc8','#2f86b4','#2670a0'][k],s*(k%2?.8:-.8)+k,46,P(p,.1+k*.03,.12));
  for(let k=0;k<16;k++){const u=(s*.35+R1(k))%1;ics('bubble',(R1(k*3)-.5)*1.7*VX+Math.sin(s*2+k)*30,VY*.6-u*1.6*VY,24+R1(k*5)*40);}
  const b=lerp(.4,1,io(P(p,.2,.44))),j=P(p,.5,.15)*Math.sin(s*70)*12;if(p<.655){g.save();g.translate(j,-40);cardC('rgba(190,238,255,.55)',0,0,420*b,16);hero(i,0,0,560*b,{mid:1,r:p>.45?s*6:Math.sin(s*2)*.2});disc(-170*b,-190*b,56*b,'#fff');g.restore();}
  boom(p,'#38a8ff','#eafcff','bubble',34);if(p>.655)hero(i,0,360,820,{r:Math.sin(s*20)*.06});},
 duck(p,s,i){book(p,['#26406e','#8fb4dc','#ffd9c0'],'#9cc8e4');cardC('#fff6d8',0,-VY*.42,150*back(P(p,.1,.14)));for(let k=0;k<3;k++)waves(260+k*130,['#7ab4dc','#5a9acc','#4a84b8'][k],s*(k%2?.5:-.5)+k,34,P(p,.1+k*.03,.12),190);
  const o=back(P(p,.34,.26));for(const d of [-1,1])for(let k=0;k<8;k++){const a=d*(1.75-k*.24)*o+Math.sin(s*3)*.05*d;g.save();g.translate(d*90,120);g.rotate(a);const L=lerp(560,340,k/7)*o;card(k%2?'#ffffff':'#e6f0fa',[[-46,0],[-58,-L*.6],[0,-L],[58,-L*.6],[46,0]],8);g.restore();}
  {const w=MVX.pic('b_swan');if(w&&p>.4)hero(w,0,330,1000*back(P(p,.4,.16)),{sil:'#ffffff',a:.92});}hero(i,0,lerp(760,400,rise(p,.14,.2)),lerp(460,700,io(P(p,.3,.25))));rain(s,14,'feather',34,170);boom(p,'#8fc4f0','#cfe2f6','feather',36);if(p>.655)hero(i,0,430,900);},
 rabbit(p,s,i){book(p,['#3a2a6a','#a88ad8'],'#e8dcf4');const q=back(P(p,.1,.16)),R0=430*q;g.save();g.translate(0,-60);cardC('#fff3d0',0,0,R0,24);for(let k=0;k<12;k++){const a=k*TAU/12;g.save();g.rotate(a);g.fillStyle='#4a2a14';g.fillRect(-9,-R0*.93,18,k%3?34:64);g.restore();}
  const h=p<.6?s*(4+p*22):0;for(const [L,w,m] of [[.55,30,1/12],[.82,18,1]]){g.save();g.rotate(h*m);card('#e5484d',[[-w/2,60],[-w/2,-R0*L+50],[0,-R0*L],[w/2,-R0*L+50],[w/2,60]],6);g.restore();}cardC('#ffd23f',0,0,34,8);g.restore();
  for(const [x,y,r,d] of [[-VX*.72,260,150,1],[VX*.74,300,190,-1],[VX*.6,-VY*.62,120,1]])ics('gear',x,y,r*q,s*2*d,1);
  if(p<.655)for(let n=0;n<3;n++){const u=P(p,.18+n*.15,.17);if(u<=0||u>=1)continue;const d=n%2?-1:1,y=330+n*90;for(let k=4;k>=0;k--){const x=d*lerp(-VX-300,VX+300,cl(u-k*.05));sp(i,x,y-Math.abs(Math.sin(u*16))*70,560,{a:k?.16:1,flip:d<0,r:d*.12,sil:k?'#a05ad8':null});}}
  boom(p,'#ffd23f','#fff6c8','gear',26);if(p>.655)hero(i,0,440,900,{r:-.06});},
 piper(p,s,i){book(p,['#ffb86a','#ffe8b8'],'#e8c890');pop(P(p,.08,.14),0,HY,()=>{for(let k=0;k<7;k++){const x=-VX*.85+k*VX*.285,h=200+R1(k)*220;card(['#d8a878','#c88a5a','#e8c098'][k%3],[[x-70,0],[x-70,-h],[x,-h-100],[x+70,-h],[x+70,0]],8);g.fillStyle='#ffe88a';g.fillRect(x-22,-h+30,44,54);}});
  for(let L=0;L<5;L++){const q=out(P(p,.18+L*.02,.3)),pt=[];for(let k=0;k<=50*q;k++)pt.push([-VX+k/50*2*VX,-330+L*44+Math.sin(k*.16+s*3)*90]);if(pt.length>1){path(mv(pt,5,8),SH,9);path(pt,'#5a2a14',7);}}
  for(let k=0;k<9;k++){const u=(s*.28+k/9)%1,q=P(p,.24+k*.02,.08);if(q>0)ics('note',lerp(-VX,VX,u),-250+Math.sin(u*8+s*3)*90,64*back(q),Math.sin(s*6+k)*.3,k);}
  for(let k=0;k<9;k++){const x=((-s*180+k*210)%(9*210)+9*210)%(9*210)-VX-150,y=560-Math.abs(Math.sin(s*9+k))*34;g.save();g.translate(x,y-50);g.scale(1.35,1.35);card('#8a7a88',[[-60,40],[-50,-30],[10,-56],[60,-20],[78,14],[50,40]],6);disc(-4,-58,24,'#4a3a48');disc(-4,-58,17,'#e8b0b8');disc(46,-14,6,'#1a1016');disc(80,14,9,'#e8848c');path([[-58,30],[-96,6],[-120,30]],'#e8b0b8',9);g.restore();}
  hero(i,0,lerp(900,420,rise(p,.16,.18)),780,{r:Math.sin(s*7)*.05});boom(p,'#4fb34f','#fff3a8','note',32);if(p>.655)hero(i,0,440,900,{r:Math.sin(s*12)*.05});},
 sinbad(p,s,i){book(p,['#ff9a5a','#ffe0a0'],'#4a9cc8');cardC('#ffd23f',VX*.4,-VY*.45,150*back(P(p,.1,.14)));const r=Math.sin(s*3)*.1;
  waves(160,'#5ab8e0',s*.9,60,P(p,.1,.12),210);g.save();g.translate(0,Math.sin(s*3)*30+60);g.rotate(r);pop(P(p,.14,.16),0,150,()=>{card('#a8703a',[[-300,0],[-370,-140],[370,-140],[280,0]],10);g.fillStyle='#7a4a24';g.fillRect(-12,-690,24,560);card('#fff3dc',[[20,-660],[330,-420],[20,-210]],8);card('#e5484d',[[-24,-620],[-260,-400],[-24,-230]],8);});hero(i,-40,lerp(500,50,rise(p,.22,.14)),520);g.restore();
  waves(330,'#3a96cc',-s*1.1+1,80,P(p,.13,.12),230);waves(480,'#2f7cb4',s*1.3,90,P(p,.16,.12),260);
  const u=io(P(p,.46,.2));if(u>0){const y=lerp(VY+700,-VY*.35,u),q=[[-VX*1.2,VY+80]];for(let k=0;k<=20;k++){const a=k/20;q.push([lerp(-VX*1.2,VX*.75,a),y+Math.sin(a*3.1)*-180+Math.pow(1-a,2)*520]);}q.push([VX*.95,y+150],[VX*.6,y+230],[VX*.75,y+420],[VX*1.2,VY+80]);poly(SH,mv(q,-20,-26));poly('#1f6aa8',q,PW,20);for(let k=0;k<9;k++)cardC('#ffffff',lerp(-VX*.8,VX*.86,k/8),y+30-Math.sin(k/8*3.1)*170+Math.pow(1-k/8,2)*470,46+R1(k)*34,8);}
  boom(p,'#38a8ff','#eaf8ff','wave',26);if(p>.655)hero(i,0,440,900,{r:-.05});},
 carpet(p,s,i){book(p,['#141a4a','#4a3a8a'],'#6a5aa8');for(let k=0;k<7;k++)hang(p,s,-VX*.84+k*VX*.28,260+R1(k)*420,k===3?'cloud':'coin',k===3?80:36,k);ridge(P(p,.1,.12),HY,'#2a2560',8,200,9);
  const u=P(p,.16,.5),a=u*u*TAU*4.5,R0=lerp(VX*.75,40,io(u));const pt=[];for(let k=0;k<44;k++){const v=Math.max(0,u-k*.007),b=v*v*TAU*4.5,r=lerp(VX*.75,40,io(v));pt.push([Math.cos(b)*r,-40+Math.sin(b)*r*.7]);}if(p<.655){for(const [w,c] of [[60,PW],[42,'#e5484d'],[14,'#ffd23f']])path(pt,c,w);hero(i,Math.cos(a)*R0,-40+Math.sin(a)*R0*.7,420,{mid:1,r:a*(u>.6?1:.15)});}
  boom(p,'#a05ad8','#ffd23f','thread',30);if(p>.655)hero(i,0,-20,760,{mid:1,r:Math.sin(s*14)*.1});},
 alibaba(p,s,i){book(p,['#e8a85a','#ffe0a8'],'#e0b878');const o=io(P(p,.42,.2)),q=back(P(p,.08,.14));
  if(o>0){g.save();g.translate(0,-120);for(let k=0;k<16;k++){const a=k*TAU/16+s*.4;poly(k%2?'#fff3a0':'#ffcf3a',[[0,0],[Math.cos(a)*1100*o,Math.sin(a)*1100*o],[Math.cos(a+.2)*1100*o,Math.sin(a+.2)*1100*o]]);}g.restore();pop(o,0,180,()=>{for(let k=0;k<34;k++)ics('coin',(R1(k)-.5)*VX*1.2,-R1(k*3)*240,48,0,k,.6+R1(k)*.4);});}
  for(const d of [-1,1]){g.save();g.translate(d*(VX*.94*o+VX*.02),150);g.scale(1,q);const w=VX*.96,h=VY*.98;card('#b07a4a',[[0,0],[0,-h],[d*w*.6,-h*1.02],[d*w,-h*.8],[d*w,0]],16);for(let k=0;k<7;k++)path([[d*(40+R1(k)*w*.7),-R1(k*3)*h*.9],[d*(120+R1(k)*w*.7),-R1(k*3)*h*.9+60]],'#8a5a30',12);if(o<.05){tx('芝麻'[d>0?1:0],d*170,-h*.8,190,{f:KAI,c:'#ffe8a0',st:'#6a3a14',lw:22,a:P(p,.2,.1)});}g.restore();}
  hero(i,0,lerp(1000,460,rise(p,.18,.16)),740,{r:p>.4&&p<.6?Math.sin(s*50)*.02:0});boom(p,'#ffcf3a','#fffbe0','coin',44);if(p>.655)hero(i,0,460,900);},
 aladin(p,s,i){book(p,['#3a1f5a','#c85a6a','#ffc070'],'#e8b070');ridge(P(p,.1,.12),HY,'#a84a5a',10,260,5,1);const q=out(P(p,.24,.36)),my=-230;g.save();g.translate(0,my);for(let k=0;k<26;k++){const a=k*TAU/26+s*.5,L=1300*cl(q*1.6-k*.022);if(L>0)poly(k%2?'#ffd23f':'#fff3a0',[[0,0],[Math.cos(a)*L,Math.sin(a)*L],[Math.cos(a+.11)*L,Math.sin(a+.11)*L]]);}g.restore();
  cardC('#ffffff',0,my,90*q+Math.sin(s*20)*8,14);for(let k=0;k<6;k++){const a=k*TAU/6+s*1.2,r=VX*.72*back(P(p,.26+k*.03,.1));ics('mirror',Math.cos(a)*r,-60+Math.sin(a)*r*.62,92,Math.sin(s*3+k)*.2,k);}hero(i,0,lerp(950,440,rise(p,.14,.18)),760);
  if(p>.655){g.fillStyle='#fff3a0';g.globalAlpha=1-P(p,.655,.1);g.fillRect(-VX-90,-VY-90,2*VX+180,2*VY+180);g.globalAlpha=1;}boom(p,'#ffd23f','#fffbe8','ray',44);if(p>.655)hero(i,0,440,900);},
 ebony(p,s,i){const u=P(p,.2,.34),dv=P(p,.55,.11);book(p,['#2a6ac0','#bfe4ff'],'#a8d0a0');ridge(P(p,.1,.12),HY,'#6aa86a',7,170,2);
  for(let k=0;k<12;k++){const v=(R1(k)+s*(dv>0?-1.5:.55)*(.6+R1(k*3)))%1,y=lerp(-VY-160,VY*.9,(v+1)%1);ics('cloud',(R1(k*7)-.5)*2*VX,y,(90+R1(k*5)*110)*P(p,.1,.1),0,k);}
  const y=dv>0?lerp(-VY*.9,420,dv*dv):lerp(700,-VY*.25,io(u)),x=Math.sin(u*5)*170*(1-u);if(p<.655){for(let k=5;k>0;k--)sp(i,x,y+(dv>0?-1:1)*k*70,640,{a:.1,sil:'#ffe08a',r:dv>0?.55:-.35});hero(i,x,y,680,{r:dv>0?.55:-.35+Math.sin(s*9)*.04});}
  if(dv>0)focus(0,300,50,420,'#ffffff',sf(s),.7);boom(p,'#8a5a34','#ffd98a','cloud',26,120);if(p>.655)hero(i,0,460,880,{r:-.08});},
 hansel(p,s,i){book(p,['#0f1a3a','#3a5a8a'],'#4a6a5a');cardC('#fff3c0',0,-VY*.5,170*back(P(p,.08,.14)));ridge(P(p,.1,.12),HY,'#1f3a34',15,420,4,1);ridge(P(p,.14,.12),HY+70,'#2a4a3a',11,300,8,1);
  for(let k=0;k<13;k++){const q=P(p,.2+k*.028,.06),v=k/12;ics('stone',Math.sin(v*7)*VX*.45,VY*.8-v*(VY*.8-HY-40),lerp(56,20,v)*back(q),k,k);}hero(i,-VX*.1,lerp(1000,470,rise(p,.18,.16)),740);
  const f=P(p,.46,.2);for(let k=0;k<30*f;k++){const u=cl(P(p,.46+R1(k)*.1,.12));ics('stone',(R1(k*3)-.5)*1.8*VX,lerp(-VY-80,R1(k*5)*VY*.9-100,u*u),50+R1(k)*40,s*5+k,k);}boom(p,'#8ab4d8','#ffffff','stone',34);if(p>.655)hero(i,0,450,900);},
 gretel(p,s,i){book(p,['#ff9ac0','#ffe8c8'],'#f4d0a0');const q=back(P(p,.1,.16)),w=s*(1+P(p,.2,.45)*9);g.save();g.translate(0,60);g.scale(1,.62);cardC('#4a3a4a',0,0,480*q,22);disc(0,0,430*q,'#ff7fae');for(let a=0;a<3;a++){const pt=[];for(let k=0;k<30;k++){const r=k/30*430*q,b=w+a*TAU/3-k*.14;pt.push([Math.cos(b)*r,Math.sin(b)*r]);}path(pt,'#ffd0e0',46);path(pt,'#fff3f8',16);}
  for(let k=0;k<14;k++){const a=w*.9+k*TAU/14,r=(210+(k%3)*85)*q;g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);g.scale(1,1.6);ics('candy',0,0,44,a+s*3,k);g.restore();}g.restore();
  if(p<.655){g.save();g.translate(Math.cos(w)*200*q,60+Math.sin(w)*120*q);g.rotate(-1.1+Math.sin(w)*.3);ic(g,'spoon',120,0,330*q,Math.PI);g.restore();}hero(i,0,lerp(1100,560,rise(p,.18,.16)),720,{r:Math.sin(w)*.08});
  boom(p,'#ff7fae','#fff3a8','candy',40);if(p>.655)hero(i,0,450,900,{r:Math.sin(s*16)*.05});},
 henry(p,s,i){book(p,['#2a3050','#8a94b8'],'#a8b0c0');ridge(P(p,.1,.12),HY,'#4a5478',9,300,6,1);const n=[.34,.45,.56].filter(t=>p>t).length,last=[0,.34,.45,.56][n],k=n?P(p,last,.07):0;hero(i,(1-k)*(n?Math.sin(s*90)*16:0),lerp(1000,460,rise(p,.14,.18))+20*n,700+n*70+40*(1-k)*(n?1:0));
  for(let b=0;b<3;b++){const y=-40+b*130,br=p>[.34,.45,.56][b],u=br?P(p,[.34,.45,.56][b],.2):0,q=back(P(p,.2,.1));for(const d of [-1,1]){g.save();g.translate(d*u*VX*1.3,y-u*160+u*u*600);g.rotate(d*u*2.4);const w=330*q;card('#7a8496',[[0,-34],[d*w,-54],[d*(w+40),-10],[d*w,24],[0,40]],8);for(let z=0;z<4;z++)disc(d*(50+z*80),-6,11,'#c8622e');g.restore();}if(!br&&q>.5)cardC('#c8cfdc',0,y,34,6);else if(u>0&&u<.5){starP(0,y,520*out(u*2),130,12,'#fff3a0',b);tx('鏘！',(b-1)*250,y-170,150,{c:'#ffd23f',st:'#2a3050',lw:30,r:-.15,a:1-u*2});}}
  boom(p,'#c8622e','#ffe0a0','band',26);if(p>.655)hero(i,0,470,960);},
 snow(p,s,i){book(p,['#dff4f0','#ffffff'],'#e8f0ec');const c=RB;for(let k=0;k<7;k++){const x=(k-3)*VX*.265,q=P(p,.12+k*.03,.12),y=-80;pop(q,x,y+210,()=>{const f=out(P(p,.24+k*.04,.16));card('#c4dfe8',[[-52,-470],[-52,-50],[0,0],[52,-50],[52,-470]],10);g.save();g.beginPath();g.moveTo(-46,-300*f);g.lineTo(-46,-50);g.quadraticCurveTo(0,10,46,-50);g.lineTo(46,-300*f);for(let z=46;z>=-46;z-=8)g.lineTo(z,-300*f-Math.sin(s*7+z*.1+k)*9);g.fillStyle=c[k];g.fill();g.restore();for(let z=0;z<3;z++)disc(-20+z*20,-((s*110+z*90)%(280*f+1)),8,'rgba(255,255,255,.75)');});}
  pop(P(p,.12,.1),0,190,()=>card('#c98f4a',[[-VX*.95,0],[-VX*.95,-70],[VX*.95,-70],[VX*.95,0]],10));hero(i,0,lerp(1100,560,rise(p,.22,.16)),720);
  const f=P(p,.5,.16);for(let k=0;k<36*f;k++){const u=(s*1.6+R1(k))%1;ics('drop',(k%7-3)*VX*.28+(R1(k)-.5)*90,lerp(-VY-60,VY,u),44,0,k%7);}boom(p,'#38a8ff','#ffffff','drop',49);if(p>.655)hero(i,0,460,900);},
 elf(p,s,i){book(p,['#1a2a4a','#4a5a7a'],'#c8a070');cardC('#fff3c0',-VX*.5,-VY*.55,110*back(P(p,.08,.14)));const n=Math.floor(100*io(P(p,.24,.38))),cols=10;for(let k=0;k<n;k++){const r=k/cols|0,x=(k%cols-4.5)*VX*.19+(r%2)*20,y=560-r*82;ics('shoe',x,y,46,0,k,k%2?-1:1);}
  const h=Math.abs(Math.sin(s*24));hero(i,0,lerp(1100,480,rise(p,.14,.16)),700,{r:p<.6?(h-.5)*.12:0});if(p>.22&&p<.64)for(const d of [-1,1]){g.save();g.translate(d*VX*.74,300);g.rotate(d*(-.9*h));ics('hammer',0,-100,150,0,0,d);g.restore();}
  if(n>0){const z=230+(n>=100?60*Math.abs(Math.sin(s*20)):0);tx(n+' 雙',0,-VY*.68,z,{c:['#fff','#ffd23f'],st:'#4a2a14',lw:44,r:-.05});}boom(p,'#4fb34f','#fff3a8','shoe',34);if(p>.655)hero(i,0,460,900);},
 wukong(p,s,i){book(p,['#ff8a3a','#ffe0a0'],'#d8c890');ridge(P(p,.08,.12),HY,'#8aa85a',7,330,2);ridge(P(p,.11,.12),HY+50,'#6a9048',9,210,7);for(let k=0;k<4;k++)ics('cloud',(k-1.5)*VX*.55+Math.sin(s+k)*30,-VY*.62+(k%2)*130,100*P(p,.12,.1),0,k);
  // 三撮毛 → 一變三、三變九、九變二十七
  if(p>.24&&p<.36)for(let k=0;k<9;k++){const u=P(p,.24,.12),a=k*TAU/9;ics('hair',Math.cos(a)*u*VX,60+Math.sin(a)*u*420,60,a+s*9,k);}
  const st=[[.33,[[-1,260,.62],[1,260,.62]]],[.41,[[-1.75,120,.5],[1.75,120,.5],[-.55,40,.5],[.55,40,.5],[-1.2,20,.46],[1.2,20,.46]]],[.49,Array.from({length:18},(_,k)=>[(k%9-4)*.47,-130-(k/9|0)*190,.4])]];
  for(const [t,L] of st.slice().reverse())L.forEach(([x,y,z],k)=>{const q=back(P(p,t+k*.004,.07));if(q>0){const X=x*VX*.42,Y=y+120;hero(i,X,Y-Math.abs(Math.sin(s*8+k))*16,640*z*q,{flip:k%2});if(q<.9)starP(X,Y-190*z,240*z,110*z,8,'#fff',k);}});
  hero(i,0,lerp(1000,500,rise(p,.13,.16)),760);
  const u=P(p,.56,.1);if(u>0&&p<.75){g.save();g.translate(0,lerp(-VY*2.2,-VY*.1,u*u));for(const [w,c] of [[190,SH],[170,PW],[142,'#c8322a']]){g.fillStyle=c;g.fillRect(-w/2,-VY*2,w,VY*2.3);}for(const y of [-VY*2,VY*.12]){g.fillStyle='#ffcf3a';g.fillRect(-80,y,160,150);}g.restore();}
  boom(p,'#ff8a00','#fff3a0','hair',34,40);if(p>.655)hero(i,-VX*.17,470,880);},
 tongbei(p,s,i){book(p,['#a8d0c0','#fff3d8'],'#b8cc98');ridge(P(p,.08,.12),HY,'#8ab09a',6,520,3);ridge(P(p,.12,.12),HY+50,'#5a8a70',8,300,6);const q=P(p,.3,.35);for(let k=0;k<7;k++){const u=(s*.9+k/7)%1;if(q>0){ringS(0,-170,u*1150,`rgba(255,248,230,${.9*(1-u)})`,46*(1-u)+6);ringS(0,-170,u*1150,`rgba(138,90,52,${.8*(1-u)})`,16*(1-u)+2);}}
  hero(i,Math.sin(s*60)*q*8,lerp(1000,470,rise(p,.14,.18)),lerp(700,860,q));rain(s,18,'leaf',36,380,1,.3);if(q>0)tx('嗚——',0,-VY*.66,200+q*60,{f:KAI,c:'#fff',st:'#2f5a44',lw:40,s:1+Math.sin(s*30)*.03,a:P(p,.32,.06)});boom(p,'#5a8a70','#fff3c8','leaf',38);if(p>.655)hero(i,-VX*.17,470,880);},
 boqin(p,s,i){book(p,['#d88a3a','#ffe0a0'],'#c8a868');pop(P(p,.08,.14),0,HY,()=>{for(let k=0;k<9;k++){const x=-VX*.9+k*VX*.225,h=VY*(.5+R1(k)*.35);card('#4a2a14',[[x-26,0],[x-46,-h*.5],[x-10,-h],[x+30,-h*.55],[x+22,0]],6);}});
  const o=1-io(P(p,.52,.1)),q=back(P(p,.26,.14));for(const d of [-1,1]){g.save();g.translate(0,330);g.rotate(d*o*.95);g.scale(d*q,q);const t=[];for(let k=0;k<=12;k++){const a=Math.PI/2-k*Math.PI/12;t.push([Math.cos(a)*560,-420+Math.sin(a)*420]);}for(let k=12;k>=0;k--){const a=Math.PI/2-k*Math.PI/12,z=k%2?.62:.8;t.push([Math.cos(a)*560*z,-420+Math.sin(a)*420*z]);}card('#8a94a4',t,9);for(let k=1;k<6;k++){const a=Math.PI/2-k*Math.PI/6;disc(Math.cos(a)*500,-420+Math.sin(a)*375,13,'#4a5464');}g.restore();}if(p>.61&&p<.7)starP(0,-510,420,130,10,'#fff3a0',.2);
  hero(i,0,lerp(1000,520,rise(p,.14,.18)),700);const u=P(p,.56,.1);if(u>0&&p<.7)ics('fork',lerp(-VX*1.6,0,u*u),-80,420);boom(p,'#d86a2a','#fff0b0','trap',22);if(p>.655)hero(i,-VX*.17,470,880);},
 baima(p,s,i){book(p,['#12305a','#4a9ad0'],'#6ab4d8');for(let k=0;k<3;k++)waves(240+k*140,['#4a9ad0','#3a84bc','#2f70a8'][k],s*(k%2?.8:-.8)+k,70,P(p,.1+k*.03,.12),200);
  const m=P(p,.28,.06);if(p<.36)hero(i,0,lerp(1000,440,rise(p,.13,.15)),720,{fl:m,a:1-P(p,.33,.03)});
  if(p>.3&&p<.7){const u=P(p,.3,.36),seg=30,at=v=>{const a=v*TAU*1.35;return[Math.sin(a)*VX*.72*(1-v*.35),lerp(VY*.8,-VY*.5,v)+Math.cos(a*2)*70];};for(let k=0;k<seg;k++){const v=u*1.25-(seg-k)*.021;if(v<0)continue;const [x,y]=at(cl(v)),r=lerp(34,104,k/seg);cardC(k%2?'#ffffff':'#d8ecf8',x,y,r,7);if(k%2)card('#38a8ff',[[x-22,y-r+6],[x,y-r-50],[x+22,y-r+6]],4);}
   const [x,y]=at(cl(u*1.25)),[x2,y2]=at(cl(u*1.25-.02)),f=x<x2?-1:1;g.save();g.translate(x,y);g.scale(f*1.25,1.25);for(const [a,b] of [[-70,-1.9],[-10,-1.5]]){path([[a,-80],[a-30,-190],[a+24,-230]],PW,30);path([[a,-80],[a-30,-190],[a+24,-230]],'#ffc93c',18);}card('#ffffff',[[-130,60],[-150,-40],[-60,-120],[60,-100],[190,-40],[230,10],[120,40],[210,80],[60,110]],9);disc(40,-36,26,'#1a2a4a');disc(48,-44,9,'#fff');path([[190,-10],[280,-60],[330,10]],'#ffc93c',12);card('#38a8ff',[[-130,60],[-230,10],[-170,-20],[-250,-80],[-120,-70]],6);g.restore();}
  boom(p,'#38a8ff','#a8dcff','wave',30);if(p>.655)hero(i,-VX*.17,460,840);},
 bajie(p,s,i){book(p,['#1f2a5a','#8a6ab0','#ffd0a0'],'#c8b080');cardC('#fff3c0',0,-VY*.36,330*back(P(p,.08,.16)),20);ridge(P(p,.12,.12),HY,'#4a3a70',8,220,5);const u=P(p,.26,.4),a=u*u*TAU*4;if(p<.655){g.save();g.translate(0,20);g.rotate(a);for(let k=4;k>0;k--){g.save();g.rotate(-k*.2*u);g.globalAlpha=.14;ic(g,'rake',250,0,360);g.restore();}ics('rake',250,0,360*back(P(p,.2,.1)));g.restore();hero(i,0,lerp(1000,460,rise(p,.13,.16)),740,{r:Math.sin(a)*.12,flip:Math.cos(a)<0&&u>.1});}
  for(let k=0;k<10;k++){const v=(s*.5+R1(k))%1;ics('bun',(R1(k*3)-.5)*1.8*VX,VY*.9-Math.sin(v*3.14)*VY*1.2,56,s*4+k,k);}boom(p,'#ff8aa0','#fff3dc','bun',28);if(p>.655)hero(i,-VX*.17,470,880,{r:Math.sin(s*10)*.03});},
 shaseng(p,s,i){book(p,['#d8a85a','#fff0c8'],'#d8b068');ridge(P(p,.08,.12),HY,'#c08a44',7,240,4);const q=back(P(p,.16,.16)),u=P(p,.3,.35);g.save();g.translate(0,330);g.scale(1,.5);for(let k=0;k<8;k++){const r=(560-k*66)*q;g.save();g.rotate(s*(1+u*5)*(k%2?1:.8)+k);disc(10,24+k*7,r,SH);disc(0,k*7,r,['#e8c27a','#d8ac60','#c8984c','#b8843c','#a47030','#8a5a26','#6a421a','#4a2c10'][k]);g.strokeStyle='rgba(255,244,214,.6)';g.lineWidth=10;g.beginPath();g.arc(0,k*7,r*.93,0,1.7);g.stroke();g.restore();}g.restore();
  hero(i,0,lerp(1000,430,rise(p,.2,.16)),760);
  for(let k=0;k<26*u;k++){const v=(s*.7+R1(k))%1,a=R1(k*3)*TAU+v*5;ics('sand',Math.cos(a)*(1-v)*VX,330+Math.sin(a)*(1-v)*300,34*(1-v*.5),a,k);}boom(p,'#c8883a','#fff0c0','sand',44);if(p>.655)hero(i,-VX*.17,470,880);}
};

// ---- 每個人的設定：台詞、狀聲字、動作、命中圖案、飛行道具、音效 ----
// look, 色, 台詞, 狀聲字, 動作(沒有＝遠程), 打中毫秒, 命中圖案, 飛行道具, 命中底圖(star/ring/slash), 音階, 音色
const K={
 thumb:['花園',['#ff7fae','#8a2a5a','#fff0a8'],'小小的我，也能開滿整座花園！','朵朵',0,0,'petal','petal','ring',[784,988,1175,1568],'triangle'],
 minnow:['水族箱',['#38a8ff','#0b3a7a','#eafcff'],'咕嚕咕嚕……要爆囉！','啵',0,0,'bubble','bubble','ring',[523,659,880,1175],'sine'],
 duck:['天鵝湖',['#8fc4f0','#26406e','#ffffff'],'我不醜，我只是還沒長大。','啪啪',"combo",440,'feather',0,'star',[440,554,659,880],'sine'],
 rabbit:['懷錶',['#ffd23f','#3a2a6a','#ffffff'],'來不及了，來不及了！','滴答',"zig",330,'gear',0,'slash',[1760,1319,1760,1319],'square'],
 piper:['樂譜',['#4fb34f','#5a2a14','#fff3a8'],'大家跟我走——一、二、一、二！','叭噗',0,0,'note','note','ring',[659,784,988,784,1175],'square'],
 sinbad:['航海圖',['#38a8ff','#0b3a7a','#ffe0a0'],'七次出海，七次活著回來！','嘩啦',0,0,'wave','anchor','star',[196,247,294,392],'triangle'],
 carpet:['織毯',['#a05ad8','#2a1a5a','#ffd23f'],'抓緊我的流蘇！','咻咻',"roll",460,'thread',0,'ring',[587,698,880,1047],'sine'],
 alibaba:['山洞',['#ffcf3a','#6a3a14','#ffffff'],'芝麻——開門！','劈',"slam",430,'coin',0,'slash',[262,392,523,784],'triangle'],
 aladin:['日晷',['#ffd23f','#5a1f4a','#ffffff'],'一面鏡子，也能借到太陽！','閃',0,0,'ray','ray','star',[1047,1319,1568,2093],'triangle'],
 ebony:['機關圖',['#c98f55','#3a2010','#ffd98a'],'轉右邊的鈕，起飛！','喀噠',"pounce",400,'cloud',0,'star',[330,440,554,740],'triangle'],
 hansel:['月光路',['#8ab4d8','#0f1a3a','#ffffff'],'跟著白石頭，就能回家。','叩叩',0,0,'stone','stone','star',[392,494,587,784],'triangle'],
 gretel:['糖果鍋',['#ff7fae','#6a1f3a','#fff3a8'],'攪一攪，全部變好吃！','攪攪',0,0,'candy','spoon','ring',[659,784,880,1047],'triangle'],
 henry:['鐵匠鋪',['#c8622e','#2a3050','#ffe0a0'],'心上的鐵圈，一個一個斷開！','鏘',"slam",460,'band',0,'star',[165,220,277,330],'square'],
 snow:['實驗室',['#38a8ff','#1f4a5a','#ffffff'],'滴一滴，真相就會變顏色。','滴',0,0,'drop','drop','ring',[523,587,659,698,784,880,988],'sine'],
 elf:['鞋鋪',['#4fb34f','#2a3a1a','#ffd23f'],'睡一覺，一百雙就好了！','叮叮',0,0,'shoe','hammer','star',[1319,1568,1319,1760],'triangle'],
 wukong:['連環畫',['#ff8a00','#7a1a10','#fff3a0'],'俺老孫一個，抵你一百個！','打',"combo",470,'hair',0,'star',[294,392,440,587],'square'],
 tongbei:['山水',['#5a8a70','#1f3a2a','#fff3c8'],'老猴子的手，比你想的長。','咚',"swing",420,'leaf',0,'ring',[196,262,294,392],'triangle'],
 boqin:['獵圖',['#d86a2a','#4a2008','#fff0b0'],'老虎都怕我，你算哪一根毛？','刺',"thrust",400,'trap',0,'slash',[147,196,220,294],'sawtooth'],
 baima:['龍宮',['#38a8ff','#0f2a5a','#ffffff'],'別忘了，我本來是龍。','踏',"pounce",390,'wave',0,'star',[440,587,659,880],'sine'],
 bajie:['中秋',['#ff8aa0','#4a1f3a','#fff3dc'],'吃飽了，換我上場！','耙',"swing",440,'bun',0,'slash',[131,165,196,262],'sawtooth'],
 shaseng:['流沙',['#c8883a','#4a2c10','#fff0c0'],'大師兄別急，讓我來。','沉',0,0,'sand','staff','ring',[110,147,165,220],'triangle']};
const make=(k,row,b5)=>{const [look,c,q,on,act,hit,ico,shot,mark,sc,wv]=row;
 MV[k]={look,c,q,ono:on,f:b5?KAI:SANS};if(act){MV[k].act=act;MV[k].hit=hit;}if(b5)VERT[k]=1;ONO[k]={z:1.4,st:c[1],c:c[0]===c[2]?'#fff':c[0]};
 if(S[k])SC[k]=(p,s,i)=>{use();S[k](p,s,i);};
 // 棋盤上的命中：底圖＋一圈彈開的圖案，像從地上彈出來的立體卡片
 HX[k]=(f,t,x,y)=>{const u=e3(Math.min(1,t*3.2)),a=1-cl((t-.62)/.38);ctx.save();al(a);
  if(mark==='star'){SR(x,y+HW*.1,HW*2*u,HW*1.15*u,12,'#8f6237',f.seed);SR(x,y,HW*1.95*u,HW*1.1*u,12,PW,f.seed);SR(x,y,HW*1.74*u,HW*.95*u,12,c[0],f.seed);SR(x,y,HW*1.1*u,HW*.6*u,9,c[2],f.seed+.3);}
  else if(mark==='ring'){for(let r=0;r<3;r++)E(x,y+HW*.8,HW*(2.9-r*.75)*u,r%2?PW:c[0],HW*.26*(1-t));SR(x,y,HW*1.5*u,HW*.95*u,10,PW,t*3);SR(x,y,HW*1.25*u,HW*.75*u,10,c[0],t*3);}
  else for(const [d,r] of [[-.7,0],[.55,.1],[-.1,.2]]){const v=cl((t-r)*5);if(v<=0)continue;ctx.save();ctx.translate(x,y);ctx.rotate(d);const L=HW*2.7*e3(v),w=HW*.5*(1-cl((t-r)*1.6));for(const [z,cc] of [[1.5,'#8f6237'],[1.25,PW],[.8,c[0]]]){ctx.fillStyle=cc;ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(0,-w*z);ctx.lineTo(L,0);ctx.lineTo(0,w*z);ctx.fill();}ctx.restore();}
  const n=f.big?16:10;for(let i=0;i<n;i++){const b=i*TAU/n+f.seed,d=HW*(1+rn(f,i)*1.7)*u,h=Math.sin(Math.min(1,t*1.5)*3.1416)*HW*.9;ic(ctx,ico,x+Math.cos(b)*d,y+Math.sin(b)*d*.62-h+t*t*HW*1.6,HW*(.3+rn(f,i+7)*.18),b+t*6,i,ico==='shoe'||ico==='note'||ico==='bun'?1:Math.cos(t*9+i));}ctx.restore();};
 if(shot){RANGED[k]={wind:shot==='ray'?170:220,per:shot==='ray'?0:shot==='anchor'?105:80,min:shot==='ray'?170:290};
  SHOT[k]=shot==='ray'?(f,t)=>{const [x0,y0]=line2(f,0,0),[x1,y1]=line2(f,Math.min(1,t*1.8),0);for(const [w,cc] of [[.62,'#ffb52e'],[.4,'#ffe46b'],[.16,'#fff']]){ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.strokeStyle=cc;ctx.lineWidth=HW*w*(1-t*.5);ctx.lineCap='round';ctx.stroke();}ic(ctx,'mirror',x0,y0,HW*.6,.1);}
  :'spoon,anchor,hammer,staff,blade,pestle,fan,heel,charm,rake,fork,tag,lotus'.includes(shot)?(f,t)=>{for(let j=3;j>=0;j--){const [x,y]=line2(f,Math.max(0,t-j*.06),HW*1.1);ctx.globalAlpha=j?.16:1;ic(ctx,shot,x,y,HW*.72,(t-j*.06)*20,0);}ctx.globalAlpha=1;}
  :(f,t)=>{for(let b=0;b<4;b++){const v=cl((t-b*.09)/.73);if(v<=0||v>=1)continue;const [x,y]=line2(f,v,HW*(.4+b*.45));ic(ctx,shot,x,y,HW*(shot==='bubble'?.34+v*.2:.42),shot==='note'||shot==='drop'?Math.sin(v*9+b)*.4:v*12+b,b);}};}
 SND[k]=(a,F)=>{if(F){N(.16,.2,1500,'bandpass',a);N(.12,.24,900,'bandpass',a+.16);T(150,.12,'triangle',.18,a+.17,70);seq(sc,.12,.22,wv,wv==='sine'||wv==='triangle'?.17:.085,a+.45);seq(sc.map(x=>x*1.5),.07,.16,wv,wv==='sine'||wv==='triangle'?.13:.06,a+1.05);N(.5,.34,700,'lowpass',a+1.5);T(70,.5,'sine',.4,a+1.5,34);}else{seq(sc.slice(0,2),.06,.14,wv,wv==='sine'||wv==='triangle'?.13:.06,a);N(.06,.16,1500,'bandpass',a);}};};
const use=()=>{g=G();[VX,VY]=V();return g;};
for(const k in K)make(k,K[k],['wukong','tongbei','boqin','baima','bajie','shaseng'].includes(k));
window.MVY={make,use,pg,ci,ln,RB,I,ic,ics,mv,card,cardC,pop,lg,book,ridge,waves,hero,rise,boom,hang,rain,PW,KR,SH,HY,LONG:x=>{LONGX+=','+x;}};
window.mvKeys=Object.keys(SC);
})();
