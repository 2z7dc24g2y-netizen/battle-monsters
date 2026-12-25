// ===== 島主專屬特效：普攻＝全螢幕立體書；大招＝戰場被打碎 → 特寫 → 專屬場景 → 三層爆炸 =====
// 新島主：B 表加一列（最後一格是 [普攻名, 大招名]），再寫 S.代號 場景。w＝1 普攻、2 大招（東西加倍）
(()=>{'use strict';
if(!window.MVY)return;
const X=MVX,Y=MVY,{SC,HX,SND,MV,VERT,DARKT,t:Z}=X,{cl,lerp,P,out,out5,io,back,R1,sp,sil,poly,path,disc,ringS,starP,focus,tx,sf,T,N,seq,SANS,KAI,TAU}=Z;
const {pg,ci,ln,RB,I,ics,ic,card,cardC,pop,lg,book,ridge,waves,hero,rise,boom,hang,rain,PW,KR,SH,HY}=Y;
let g,VX=500,VY=1000;const u0=()=>{g=Y.use();[VX,VY]=X.V();};
const BK=+((location.search.match(/[?&]b=(\d)/)||[])[1]||1),DK='#4a2a14';
// ---- 島主用的小圖案 ----
Object.assign(I,{
 blade(q){ln(q,DK,[[-1,0],[-.45,0]],.34);ln(q,'#c8322a',[[-1,0],[-.45,0]],.18);pg(q,'#d8dfe8',[[-.4,-.3],[.6,-.42],[1.1,.1],[.5,.34],[-.4,.24]],.1);ln(q,'#fff',[[-.25,-.12],[.6,-.2]],.08);},
 pearl(q){ci(q,'#e8f6ff',0,0,.9);ci(q,'#fff',-.3,-.32,.26,0);ci(q,null,0,0,.62,.06);},
 bolt(q){pg(q,'#ffe100',[[-.1,-1],[.55,-1],[.15,-.2],[.6,-.2],[-.35,1],[-.05,.1],[-.5,.1]],.13);},
 charm(q){pg(q,'#ffd84a',[[-.45,-.95],[.45,-.95],[.45,.95],[-.45,.95]],.1);ln(q,'#c8322a',[[0,-.7],[-.2,-.35],[.2,-.1],[-.2,.2],[.15,.65]],.13);},
 ice(q,i){pg(q,i%2?'#e8faff':'#a8e0ff',[[0,-1],[.42,-.35],[.3,.8],[-.3,.8],[-.42,-.35]],.09);ln(q,'#fff',[[-.1,-.6],[-.14,.4]],.09);},
 lotus(q){for(const a of [-1,-.5,0,.5,1]){q.save();q.rotate(a);pg(q,'#ff8fb8',[[0,-.95],[.26,-.4],[0,.1],[-.26,-.4]],.08);q.restore();}ln(q,DK,[[0,.1],[0,1]],.26);ln(q,'#c8322a',[[0,.1],[0,1]],.14);},
 fire(q,i){pg(q,'#e5341d',[[0,-1],[.55,-.1],[.62,.5],[0,.9],[-.62,.5],[-.4,-.05],[-.15,-.25]],.1);pg(q,i%2?'#ffd23f':'#ff9a2a',[[.05,-.3],[.32,.3],[0,.72],[-.32,.3]],0);},
 pestle(q){ln(q,DK,[[0,-.7],[0,.7]],.4);ln(q,'#8fd0b0',[[0,-.7],[0,.7]],.24);ci(q,'#a8e4c8',0,-.7,.34);ci(q,'#a8e4c8',0,.7,.34);},
 mud(q){pg(q,'#7a5230',[[-.9,.1],[-.5,-.6],[0,-.45],[.4,-.85],[.7,-.2],[1,.2],[.4,.4],[.3,.9],[-.2,.5],[-.7,.7]],.1);ci(q,'#a87848',-.2,-.1,.17,0);},
 plume(q,i){q.beginPath();q.moveTo(-1,0);q.quadraticCurveTo(0,-.7,1,0);q.quadraticCurveTo(0,.7,-1,0);q.fillStyle=['#c8322a','#e88a2a','#2f8a8a'][i%3];q.fill();q.strokeStyle=DK;q.lineWidth=.1;q.stroke();ci(q,'#ffd23f',.5,0,.2,.07);},
 pcard(q,i){pg(q,'#fff',[[-.62,-.9],[.62,-.9],[.62,.9],[-.62,.9]],.1);const c=i%2?'#d8232a':'#2a2a3a';if(i%2)pg(q,c,[[0,.5],[-.42,-.02],[-.38,-.36],[-.14,-.42],[0,-.2],[.14,-.42],[.38,-.36],[.42,-.02]],0);else{pg(q,c,[[0,-.5],[.42,.08],[.3,.32],[.08,.2],[.18,.5],[-.18,.5],[-.08,.2],[-.3,.32],[-.42,.08]],0);}},
 heart(q){pg(q,'#e5284a',[[0,.85],[-.85,-.05],[-.75,-.6],[-.3,-.75],[0,-.4],[.3,-.75],[.75,-.6],[.85,-.05]],.12);ci(q,'#ffb0c0',-.42,-.36,.14,0);},
 rat(q){pg(q,'#6a5a68',[[-.9,.45],[-.7,-.2],[-.1,-.5],[.6,-.3],[1,.15],[.6,.5]],.1);ci(q,'#e8b0b8',.12,-.5,.24,.09);ci(q,'#ff3a3a',.55,-.08,.1,0);ln(q,'#e8b0b8',[[-.85,.4],[-1.2,.1],[-1.4,.35]],.1);},
 cheese(q){pg(q,'#ffcf3a',[[-.9,.55],[.9,.55],[.9,-.05],[-.2,-.65]],.1);for(const [x,y,r] of [[-.2,.2,.17],[.4,.25,.13],[.15,-.15,.12]])ci(q,'#d89a1a',x,y,r,0);},
 egg(q){q.save();q.scale(.78,1);ci(q,'#fff8e6',0,0,.9);q.restore();for(const [x,y] of [[-.3,-.2],[.25,.1],[-.05,.5]])ci(q,'#c8a878',x,y,.11,0);},
 ghost(q){pg(q,'#3a1a5a',[[-.7,.9],[-.75,-.1],[-.5,-.75],[0,-.98],[.5,-.75],[.75,-.1],[.7,.9],[.35,.55],[0,.9],[-.35,.55]],.1);ci(q,'#ffe100',-.28,-.2,.15,0);ci(q,'#ffe100',.28,-.2,.15,0);},
 rust(q,i){pg(q,i%2?'#c8542a':'#8a3a1a',[[-.8,-.1],[-.3,-.75],[.4,-.55],[.85,.05],[.35,.7],[-.4,.6]],.09);ci(q,'#e88a4a',-.1,0,.18,0);},
 apple(q){ci(q,'#d8232a',-.26,.12,.56);ci(q,'#d8232a',.26,.12,.56);ci(q,'#d8232a',0,.2,.6,0);ln(q,DK,[[0,-.3],[.1,-.85]],.14);pg(q,'#5aa04a',[[.1,-.6],[.6,-.9],[.45,-.45]],.07);ci(q,'#fff',-.42,-.08,.14,0);},
 rice(q){pg(q,'#fff8e8',[[-.8,.2],[-.6,-.5],[0,-.7],[.6,-.5],[.85,.1],[.5,.6],[-.4,.65]],.1);ci(q,'#c83a3a',.1,-.05,.2,.07);},
 tag(q,i){pg(q,'#ffe9b8',[[-.9,-.45],[.6,-.45],[1,0],[.6,.45],[-.9,.45]],.1);ci(q,PW,.6,0,.13,.07);ln(q,DK,[[-.6,-.1],[.2,-.1]],.1);ln(q,DK,[[-.6,.18],[-.05,.18]],.1);},
 heel(q){pg(q,'#ff6aa8',[[-.95,-.55],[-.6,-.6],[-.1,-.05],[.7,.3],[1,.6],[.4,.66],[-.35,.35],[-.6,.05],[-.68,.8],[-.86,.8]],.1);ci(q,'#ffd0e4',.45,.22,.15,.06);},
 fan(q){for(let k=0;k<7;k++){q.save();q.rotate(-1.2+k*.4);pg(q,k%2?'#8fd06a':'#5aa84a',[[0,.55],[-.2,-.5],[0,-1],[.2,-.5]],.07);q.restore();}ln(q,DK,[[0,.3],[0,1]],.24);ln(q,'#c98f4a',[[0,.3],[0,1]],.12);},
 rivet(q){pg(q,'#d89a2a',[[-.5,-.87],[.5,-.87],[1,0],[.5,.87],[-.5,.87],[-1,0]],.12);ci(q,'#ffd87a',0,0,.42,.08);}
});Y.LONG('blade,bolt,charm,lotus,pestle,fan,heel,tag,plume');
const bolt=(x,y0,y1,sd,w,c='#ffe100')=>{const q=[[x,y0]];for(let k=1;k<8;k++)q.push([x+(R1(sd+k)-.5)*170,lerp(y0,y1,k/8)]);q.push([x,y1]);path(q,DK,w*2);path(q,PW,w*1.6);path(q,c,w);};
const hit3=(p,n=3,a=.24,b=.62)=>{let i=-1,q=0;for(let k=0;k<n;k++){const t=lerp(a,b,k/(n-1||1));if(p>=t){i=k;q=P(p,t,.09);}}return[i,q];};   // 連打：現在第幾下、這一下的進度
const fist=(c,x,y,r,f)=>{g.save();g.translate(x,y);g.scale(f*r,r);card(c,[[-1.6,-.42],[-.5,-.5],[-.3,-.72],[.55,-.72],[.8,-.4],[.8,.45],[.5,.72],[-.3,.72],[-.5,.48],[-1.6,.42]],.09);for(let k=0;k<3;k++){g.fillStyle='rgba(60,30,8,.45)';g.fillRect(.18,-.36+k*.34,.6,.06);}g.restore();};
const eyes2=(x,y,z,c='#ffe100')=>{for(const d of [-1,1])poly(c,[[x+d*z*.25,y],[x+d*z,y-z*.42],[x+d*z*.8,y+z*.18]]);};
const big=(i,p,o={})=>hero(i,o.x||0,lerp(1150,o.y||500,rise(p,.14,.14)),(o.h||860),o);

// ---- 場景 ----
const S={
 hunshi(p,s,i,w){book(p,['#1a1a3a','#5a4a8a'],'#8a7aa8');ridge(P(p,.08,.12),HY,'#2a2650',7,380,3,1);for(let k=0;k<3;k++)waves(300+k*140,['#4a5aa8','#3a4890','#2a3678'][k],s*(k%2?1:-1)+k,60,P(p,.1,.1));big(i,p,{r:Math.sin(s*6)*.04});
  const [n,q]=hit3(p,2+w);if(n>=0){const a=(n%2?1:-1)*lerp(2.4,-.9,out5(q));g.save();g.translate(0,60);for(let k=5;k>=0;k--){g.save();g.rotate(a+(n%2?1:-1)*k*.13);g.globalAlpha=k?.1:1;ic(g,'blade',330,0,430);g.restore();}g.restore();}boom(p,'#5a4ab8','#ffd87a','blade',22*w);},
 bailong(p,s,i,w){book(p,['#0a2a5a','#4a9ad8'],'#5ab0d8');const [n,q]=hit3(p,3*w,.22,.6);for(let k=0;k<3*w;k++){const h=k<n?1:k===n?back(q):0;if(h<=0)continue;const x=lerp(-VX*.85,VX*.85,(k*2%(3*w))/(3*w-1||1)),H=VY*1.5*h;const pt=[];for(let z=0;z<=10;z++)pt.push([x-90-Math.sin(z*1.3+s*9)*22,VY-z/10*H]);for(let z=10;z>=0;z--)pt.push([x+90+Math.sin(z*1.3+s*9+2)*22,VY-z/10*H]);card(k%2?'#38a8ff':'#6ac4ff',pt,12);cardC('#ffffff',x,VY-H,120,8);cardC('#ffffff',x-90,VY-H+40,70,8);cardC('#ffffff',x+90,VY-H+40,70,8);}
  waves(420,'#2f7cc0',s*1.4,90,P(p,.1,.1));big(i,p,{y:430,h:900});ics('pearl',Math.sin(s*3)*VX*.6,-VY*.55+Math.cos(s*3)*60,90,0,0);boom(p,'#1f7ad8','#eafaff','wave',26*w);},
 zhu(p,s,i,w){book(p,['#1a1420','#5a4a5a'],'#8a7868');for(let k=0;k<5*w;k++){const y=-VY*.7+k*VY*1.5/(5*w),pt=[];for(let z=0;z<=24;z++)pt.push([-VX*1.1+z/24*VX*2.2,y+Math.sin(z*.5-s*9+k)*70]);path(pt,SH,64);path(pt,k%2?'#3a2e3a':'#54485a',46);}
  big(i,p);const [n,q]=hit3(p,2+w);if(n>=0&&n%1===0){g.save();g.translate((n%2?1:-1)*VX*.42,lerp(-VY*1.1,140,q*q));g.rotate(1.57);ics('rake',0,0,330);g.restore();if(q>.8)starP((n%2?1:-1)*VX*.42,520,420*(q-.8)*5,130,11,'#ffd87a',.1);}rain(s,8*w,'leaf',40,500,1,.5);boom(p,'#4a3a4a','#ffd87a','rake',18*w);},
 daxian(p,s,i,w){book(p,['#141a3a','#5a5a9a'],'#a89868');for(let k=0;k<5;k++)ics('cloud',(k-2)*VX*.46+Math.sin(s+k)*30,-VY*.74+(k%2)*70,170*P(p,.08,.1),0,k);for(let k=0;k<9*w;k++){const a=k*TAU/(9*w)+s*2.2,r=VX*.8*back(P(p,.16,.14));ics('charm',Math.cos(a)*r,40+Math.sin(a)*r*.5,64,Math.sin(a)*.4,k);}big(i,p);
  const f=sf(s,9);if(p>.26)for(let k=0;k<w+1;k++)if((f+k)%2)bolt((R1(f+k*7)-.5)*1.6*VX,-VY*.7,lerp(200,600,R1(f*3+k)),f*5+k,24);if(p>.26&&f%5===0){g.fillStyle='rgba(255,250,200,.35)';g.fillRect(-VX-80,-VY-80,2*VX+160,2*VY+160);}boom(p,'#ffc21a','#fffbe0','bolt',26*w);},
 lingan(p,s,i,w){book(p,['#1a4a7a','#bfe8ff'],'#d8f2ff');const q=P(p,.2,.36);for(let r=0;r<2;r++)for(let k=0;k<8+w*3;k++){const n=8+w*3,x=lerp(-VX*1.05,VX*1.05,k/(n-1)),h=(260+R1(k+r*20)*560*(r?.6:1))*back(cl(q*2.2-R1(k*3+r)*1.1));if(h>0){g.save();g.translate(x,r?VY*.8:HY+30);g.rotate((k/(n-1)-.5)*.5);card(k%2?'#d8f6ff':'#8fd4ff',[[-70,20],[-46,-h*.6],[0,-h],[46,-h*.6],[70,20]],9);g.restore();}if(r===0&&k===n-1)big(i,p,{y:470});}
  rain(s,14*w,'ice',26,260);const [n,z]=hit3(p,1+w,.4,.6);if(n>=0)ics('lotus',(n%2?1:-1)*VX*.5,lerp(-VY,0,z*z),260,z*3);boom(p,'#5ac4ff','#ffffff','ice',28*w);},
 niumo(p,s,i,w){book(p,['#3a0a0a','#c8421a','#ffb03a'],'#7a3a20');pop(P(p,.08,.14),0,HY,()=>{card('#5a2418',[[-VX*.9,0],[-150,-VY*.7],[150,-VY*.7],[VX*.9,0]],12);card('#ff7a1a',[[-150,-VY*.7],[-60,-VY*.45],[0,-VY*.56],[70,-VY*.4],[150,-VY*.7]],6);});for(let k=0;k<12*w;k++){const u=(s*.8+R1(k))%1,a=(R1(k*3)-.5)*2.4;if(p>.18)ics('fire',Math.sin(a)*u*VX*1.4,HY-VY*.7-Math.cos(a)*u*600+u*u*1500,50+R1(k)*40,s*4+k,k);}
  const c=io(P(p,.4,.24));hero(i,Math.sin(s*30)*14*c,lerp(1150,lerp(480,760,c),rise(p,.14,.14)),lerp(760,1500,c),{r:-.06*c});if(c>.1)focus(0,0,46,460-c*120,'#ffd23f',sf(s),.8*c);boom(p,'#e5341d','#ffe04a','fire',30*w);},
 yutu(p,s,i,w){book(p,['#0f1240','#4a4a9a'],'#b8b0d8');cardC('#fff6cc',0,-VY*.3,VX*.78*back(P(p,.08,.16)),20);for(const [x,y,r] of [[-.3,-.5,.12],[.25,-.2,.18],[-.1,-.05,.09]])disc(x*VX*1.2,y*VY,r*VX*P(p,.14,.08),'#ece0a8');big(i,p,{h:820});
  const [n,q]=hit3(p,3*w,.24,.62);if(n>=0){const x=(n%3-1)*VX*.5,d=q<.55?q/.55:1;g.save();g.translate(x,lerp(-VY*1.2,180,d*d));ics('pestle',0,0,330);g.restore();if(q>.5)for(let r=0;r<2;r++){const z=P(q,.5+r*.15,.5);g.save();g.translate(x,520);g.scale(1,.4);ringS(0,0,z*620,r?'#ffd23f':PW,60*(1-z));g.restore();}}rain(s,10*w,'petal',30,220);boom(p,'#ff8ab8','#fff6cc','pestle',22*w);},
 toadma(p,s,i,w){book(p,['#4a6a3a','#d8d88a'],'#6a8a4a');waves(260,'#8a6a3a',s*.6,34,P(p,.1,.1));for(let k=0;k<6;k++)pop(P(p,.12+k*.02,.1),(k%2?1:-1)*(180+(k>>1)*190),360+(k%3)*110,()=>{g.scale(1,.42);cardC('#5aa04a',0,0,130,9);});const b=1+Math.sin(s*14)*.05*P(p,.2,.1);big(i,p,{sx:b,sy:2-b});waves(560,'#7a5a30',-s*.8,40,P(p,.12,.1));
  for(let k=0;k<7*w;k++){const t=.24+k*.36/(7*w),q=P(p,t,.07);if(q<=0)continue;const x=(R1(k*3)-.5)*1.8*VX,y=(R1(k*7)-.6)*1.3*VY,z=lerp(20,150+R1(k)*110,back(q));ics('mud',lerp(0,x,q),lerp(100,y,q),z,k,k);if(q>=1)path([[x,y],[x+6,y+z*(.7+R1(k)*.8)*P(p,t+.07,.2)]],'#7a5230',26);}boom(p,'#7a5230','#d8e88a','mud',26*w);},
 turkey(p,s,i,w){book(p,['#8a2a1a','#ffb04a'],'#d89a5a');const o=back(P(p,.2,.24));for(let r=w+1;r>=0;r--){const n=11-r;for(let k=0;k<n;k++){const a=(k/(n-1)-.5)*3.5*o+Math.sin(s*3)*.03;g.save();g.translate(0,240);g.rotate(a-1.5708);const L=(560+r*170)*o;g.translate(L*.55,0);g.scale(1,.5);ic(g,'plume',0,0,L*.5,0,k+r);g.restore();}}big(i,p,{h:760,r:Math.sin(s*9)*.05});
  if(p>.44)for(let k=0;k<8*w;k++){const u=(s*1.5+R1(k))%1,a=R1(k*3)*TAU;ics('fire',Math.cos(a)*u*VX*1.4,100+Math.sin(a)*u*VY,50*(1+u),a,k);}boom(p,'#e8641a','#ffe08a','plume',26*w);},
 queen(p,s,i,w){book(p,['#7a0f24','#ff9aa8'],'#f0c8c8');for(let k=0;k<9*w;k++){const q=P(p,.16+k*.2/w*.12,.12),n=9*w,x=lerp(-VX*.92,VX*.92,(k%9)/8),y=HY+60+(k/9|0)*170;if(q>0)ics('pcard',lerp((k%2?1:-1)*VX*2,x,out(q)),y-Math.abs(Math.sin(s*8+k))*22,86,(1-q)*6+Math.sin(s*8+k)*.08,k);}big(i,p,{y:560});rain(s,8*w,'heart',38,260);
  const [n,q]=hit3(p,1+w,.42,.6);if(n>=0){g.save();const z=lerp(5,1,out5(q));g.translate((n%2?1:-1)*VX*.3,-VY*.35);g.rotate(n%2?.2:-.2);g.scale(z,z);g.globalAlpha=cl(q*4);card('#d8232a',[[-250,-105],[250,-105],[250,105],[-250,105]],12);tx(['不准！','抓起來','退下！'][n%3],0,6,130,{f:SANS,c:'#fff',st:'#7a0f24',lw:24});g.restore();}boom(p,'#d8232a','#ffe0e4','heart',28*w);},
 ratking(p,s,i,w){book(p,['#141018','#4a3a58'],'#5a4a50');for(let r=0;r<2+w;r++){const q=P(p,.14+r*.05,.14),y=HY+40+r*150,d=r%2?1:-1;for(let k=0;k<9;k++){const x=(((d*s*(420+r*120)+k*290)%2610)+2610)%2610-1305;g.save();g.translate(x*VX/520,y+(1-q)*600-Math.abs(Math.sin(s*14+k))*36);g.scale(d*(1+r*.16),1+r*.16);ics('rat',0,0,96,0,k);g.restore();}if(r===0)big(i,p,{y:540});}
  if(p>.2&&p<.64)for(let k=0;k<6;k++)eyes2((k-2.5)*VX*.36,-VY*(.5+R1(k)*.35),34*(Math.sin(s*3+k*2)>-.8?1:.1),'#ff4a3a');rain(s,5*w,'cheese',46,400);boom(p,'#6a4a7a','#ffcf3a','rat',26*w);},
 mech(p,s,i,w){book(p,['#1a3a3a','#6aa8a0'],'#b8a878');const q=back(P(p,.1,.14));[[-.62,-.5,250,1],[.6,-.62,200,-1],[.72,.1,280,1],[-.78,.25,230,-1],[0,-.72,180,1],[-.2,.62,200,1],[.4,.7,160,-1]].slice(0,4+w*2).forEach(([x,y,r,d],k)=>ics('gear',x*VX,y*VY,r*q,s*d*(1.5+P(p,.2,.4)*7)*160/r,k));big(i,p,{r:Math.sin(s*40)*.03*P(p,.3,.2)});
  if(p>.3)for(let k=0;k<3*w;k++){const u=(s*1.3+k/(3*w))%1;ringS(0,40,u*1200,['#ffd23f','#ff6a5a','#6ae0d0'][k%3],44*(1-u));}for(let k=0;k<7*w;k++){const u=(s*.7+R1(k))%1,a=R1(k*5)*TAU;ics('note',Math.cos(a)*u*VX*1.3,40+Math.sin(a)*u*VY,60,u*6,k);}boom(p,'#2f9a8a','#ffe08a','gear',26*w);},
 roc(p,s,i,w){book(p,['#3a5a8a','#ffd8a0'],'#c8b888');ridge(P(p,.1,.12),HY,'#a87a4a',8,200,4);const f=Math.sin(s*7)*.22,o=back(P(p,.16,.2));for(const d of [-1,1])for(let k=0;k<7;k++){g.save();g.translate(d*120,60);g.rotate(d*(2.15-k*.24+f)*o);const L=lerp(1000,560,k/6)*o;card(k%2?'#8a5a34':'#6a4024',[[-70,0],[-92,-L*.6],[-20,-L],[70,-L*.7],[66,0]],10);g.restore();}big(i,p,{h:880});
  for(let k=0;k<8*w;k++){const u=cl(P(p,.3+R1(k)*.24,.13));if(u>0&&u<1)ics(k%2?'egg':'stone',(R1(k*3)-.5)*1.8*VX,lerp(-VY*1.1,VY,u*u),90,s*3+k,k);}if(p>.2)for(let k=0;k<9*w;k++){const y=(R1(k)-.5)*2*VY,x=((R1(k*7)*2600-s*2600)%2600+2600)%2600-1300;path([[x,y],[x+300,y+Math.sin(k)*30]],'rgba(255,255,255,.75)',10);}boom(p,'#8a5a34','#ffe0a8','stone',28*w);},
 jinn(p,s,i,w){const c=p<.34?0:p<.48?1:2;book(p,[['#7a2a1a','#ffb07a'],['#1a4a8a','#8ad0ff'],['#4a7aa8','#eafaff']][c],['#e8b890','#7ac0e0','#d8f0fa'][c]);const pw=P(p,[.16,.34,.48][c],.07);tx(['氣','液','固'][c],0,-VY*.62,260,{f:KAI,c:'#fff',st:['#a83a1a','#1a4a8a','#3a7aa8'][c],lw:50,s:lerp(1.8,1,out(pw)),a:pw});
  if(c===0)for(let k=0;k<12*w;k++){const u=(s*.6+R1(k))%1;ics('cloud',(R1(k*3)-.5)*1.9*VX,VY*.9-u*2*VY,90+u*80,0,k);}if(c===1)for(let k=0;k<3;k++)waves(160+k*160,['#5ab8f0','#3a9adc','#2a80c4'][k],s*(k%2?1.4:-1.4)+k,90);if(c===2)rain(s,16*w,'ice',60,1300);big(i,p,{sil:null});
  const [n,q]=hit3(p,1+w*2,.26,.62);if(n>=0)fist(['#ffb07a','#5ab8f0','#bfe8ff'][c],(n%2?1:-1)*lerp(VX*1.7,VX*.42,out5(q)),180-(n%3)*170,190,n%2?-1:1);boom(p,'#ff7a3a','#eafaff',c===2?'ice':'cloud',28*w);},
 chief(p,s,i,w){book(p,['#2a1a0a','#a86a2a'],'#d8a868');for(let r=0;r<2+w;r++)for(let k=0;k<10;k++){const q=P(p,.14+(r*10+k)*.006,.06);if(q>0){const x=(k-4.5)*VX*.21+(r%2)*40,y=HY-40+r*105-Math.abs(Math.sin(s*7+k+r))*14;pop(q,x,y+70,()=>{card(['#5a2a1a','#6a3420','#7a3e26','#8a4a2e'][r],[[-40,0],[-46,-90],[-26,-140],[26,-140],[46,-90],[40,0]],6);g.fillStyle='#fff';g.fillRect(-20,-116,13,8);g.fillRect(7,-116,13,8);});}}big(i,p,{y:570});
  const [n,q]=hit3(p,3*w,.32,.62);if(n>=0&&q<.95){const a=[-.6,.5,-.15,.9,-1,.2][n%6];g.save();g.translate(0,-30);g.rotate(a);const L=1500*out5(q),z=80*(1-q);for(const [m,c] of [[1.7,DK],[1.35,PW],[.8,'#ffd23f']])poly(c,[[-L,0],[0,-z*m],[L,0],[0,z*m]]);g.restore();}boom(p,'#c8322a','#ffd23f','blade',26*w);},
 shade(p,s,i,w){book(p,['#05030f','#2a1450'],'#2a1c40');const r=lerp(VX*1.1,VX*.4,io(P(p,.16,.44)))+Math.sin(s*20)*8;g.save();g.beginPath();g.arc(0,60,r,0,TAU);g.fillStyle='rgba(255,220,120,.9)';g.fill();g.restore();big(i,p,{h:900});
  for(let k=0;k<6+w*3;k++){const n=6+w*3,a=k*TAU/n+.3,q=out(P(p,.24+k*.02,.2)),d=lerp(2.6,1.02,q);g.save();{const x=Math.cos(a)*d*Math.max(VX*1,VX>VY?VX*.8:0),y=40+Math.sin(a)*d*Math.min(VY,VX*1.1)*1;g.translate(VX>VY*1.2?x*.78:x,y);}if(VX>VY*1.2)g.scale(.8,.8);g.rotate(a-Math.PI/2+Math.sin(s*4+k)*.12);const f=(x,l)=>[[x-26,0],[x-20,-l],[x,-l-34],[x+20,-l],[x+26,0]];card('#1a0a34',[[-80,900],[-90,40],[90,40],[80,900]],8);for(const [x,l] of [[-72,150],[-24,210],[24,205],[72,150]])card('#1a0a34',f(x,l),8);card('#1a0a34',[[-90,80],[90,80],[96,0],[-96,0]],0);g.restore();}
  if(p>.3)for(let k=0;k<5*w;k++)eyes2((R1(k)-.5)*1.8*VX,(R1(k*3)-.5)*1.7*VY,40*(Math.sin(s*5+k*2)>-.6?1:.12));boom(p,'#4a1a8a','#ffe100','ghost',26*w);},
 sandk(p,s,i,w){book(p,['#5a1a0a','#ff9a3a'],'#d89a4a');for(let k=0;k<7*w;k++){const y=-VY*.9+k*VY*1.9/(7*w),pt=[];for(let z=0;z<=20;z++)pt.push([-VX*1.1+z/20*2.2*VX,y+Math.sin(z*.6-s*(7+k%3*2)+k*2)*46]);path(pt,k%2?'rgba(232,180,90,.8)':'rgba(200,130,50,.75)',50*P(p,.1,.12));}big(i,p,{h:900});
  const [n,q]=hit3(p,2+w*2,.24,.6);for(let k=0;k<=n;k++){const h=k===n?back(q):1-P(p,lerp(.24,.6,k/(1+w*2)),.2)*.6,x=lerp(-VX*.85,VX*.85,(k*3%(2+w*2))/(1+w*2));g.save();g.translate(x,VY*.86);g.scale(1,h);for(const [z,c] of [[1,'#e5341d'],[.68,'#ff9a2a'],[.36,'#ffe86a']]){const H=VY*1.3*(.6+z*.4),j=Math.sin(s*20+k)*30;card(c,[[-150*z,0],[-170*z,-H*.4],[-60*z+j,-H*.62],[j,-H],[80*z+j,-H*.55],[170*z,-H*.35],[150*z,0]],z===1?10:0);}g.restore();}boom(p,'#e5641d','#ffe86a','fire',30*w);},
 brass(p,s,i,w){book(p,['#3a2a10','#c89a3a'],'#b89858');for(let k=0;k<5;k++)ics('gear',(k-2)*VX*.46,-VY*.66+(k%2)*130,130*P(p,.1,.1),s*(k%2?1.6:-1.6),k);const [n,q]=hit3(p,3*w,.24,.62);big(i,p,{h:940,x:n>=0&&q<.4?(n%2?-1:1)*16:0});if(n>=0){const d=n%2?1:-1,x=lerp(VX*1.9,VX*.36,out5(q));for(const e of w>1?[d,-d]:[d])fist('#e0a838',e*x,140-(n%3)*150,240,-e);if(q>.35&&q<.95)starP(0,140-(n%3)*150,560*q,150,13,'#fff3b0',n);}for(let k=0;k<8*w;k++){const u=(s*1.1+R1(k))%1;ics('rivet',(R1(k*3)-.5)*1.9*VX,-VY+u*2*VY,34,s*6+k,k);}boom(p,'#c88a1a','#fff0b0','rivet',30*w);},
 witch4(p,s,i,w){book(p,['#3a1a4a','#d87ab8'],'#a878a8');big(i,p,{h:900,y:470});for(let k=0;k<14*w;k++){const u=(s*.5+R1(k))%1;ics('bubble',(R1(k*3)-.5)*1.5*VX,VY*.6-u*1.7*VY,40+R1(k)*60,0,k);}const [n,q]=hit3(p,4*w,.24,.62);for(let k=0;k<=n;k++){const u=k===n?q:1,x=(R1(k*5)-.5)*1.7*VX,y=(R1(k*9)-.6)*1.2*VY;starP(x,y,210*back(u),110*back(u),9,RB[k%7],k,PW,12);ics('candy',x,y,100*back(u),s*4+k,k);}boom(p,'#d83a9a','#ffe0a8','candy',34*w);},
 rusty(p,s,i,w){book(p,['#3a4a4a','#a8b0a0'],'#9aa090');big(i,p,{h:900});const q=P(p,.2,.42);for(let k=0;k<30*w;k++){const a=R1(k)*TAU,d=lerp(1.5,.55+R1(k*3)*.7,out(cl(q*1.8-R1(k*5)*.8)));ics('rust',Math.cos(a)*d*VX*1.15,Math.sin(a)*d*VY*1.05,(90+R1(k*7)*90)*cl(q*4-R1(k)*2),k,k);}
  for(const d of [-1,1]){const u=io(P(p,.34,.24));g.save();g.translate(d*lerp(VX*1.6,VX*.5,u),120);g.rotate(d*(1-u)*.8);card('#a8481f',[[-d*0,-120],[d*700,-150],[d*700,150],[0,120],[-d*110,70],[-d*150,0],[-d*110,-70]],12);for(let k=0;k<4;k++)disc(d*(60+k*110),0,18,'#5a2410');g.restore();}boom(p,'#b84a1f','#ffd0a0','rust',34*w);},
 queen4(p,s,i,w){book(p,['#1a0f2a','#5a3a7a'],'#7a5a8a');const q=back(P(p,.1,.14));g.save();g.translate(0,-120);g.scale(q,q);g.save();g.scale(.78,1);cardC('#d8a24a',0,0,560,16);disc(0,0,490,'#bfe0f0');g.restore();g.restore();const m=p>.36;for(let k=0;k<(m?5:1);k++){const u=m?P(p,.36+k*.02,.08):1,[x,y,z]=[[0,0,1],[-.55,-.35,.5],[.55,-.35,.5],[-.6,.4,.5],[.6,.4,.5]][k];hero(i,x*VX*u,lerp(1150,440+y*420*u,rise(p,.14,.14)),860*z*(k?u:1),{flip:k%2});}
  if(p>.42)for(let k=0;k<9*w;k++){const a=k*TAU/(9*w)+.2,L=out5(P(p,.42+k*.012,.08))*1200,pt=[[0,-120]];for(let z=1;z<6;z++)pt.push([Math.cos(a+(R1(k*7+z)-.5)*.3)*L*z/5,-120+Math.sin(a+(R1(k*7+z)-.5)*.3)*L*z/5]);path(pt,'#2a1a3a',14);path(pt,'#fff',7);}ics('drop',-VX*.72,200+Math.sin(s*4)*30,90,0,0);ics('drop',VX*.72,200+Math.cos(s*4)*30,90,0,4);rain(s,5*w,'apple',48,460);boom(p,'#7a2ac8','#eafaff','apple',26*w);},
 potty(p,s,i,w){book(p,['#7a5a3a','#ffe0b0'],'#d8b888');pop(P(p,.08,.14),0,HY,()=>{for(let k=0;k<7;k++){const x=-VX*.85+k*VX*.285,h=180+R1(k)*200;card(['#c86a4a','#a85a3a','#d88a5a'][k%3],[[x-70,0],[x-70,-h],[x,-h-110],[x+70,-h],[x+70,0]],8);}});const q=io(P(p,.18,.46));big(i,p,{y:lerp(480,300,q),r:Math.sin(s*12)*.08});for(let k=0;k<3;k++)waves(lerp(VY+260,HY-60+k*170,q),['#f4e4c8','#fff3dc','#fffaf0'][k],s*(k%2?1.2:-1.2)+k,70,1,180);
  for(let k=0;k<10*w;k++){const u=(s*.9+R1(k))%1,x=(R1(k*3)-.5)*1.4*VX;ics('rice',x*(1+u),200-Math.sin(u*3.14)*VY*.95,60,s*5+k,k);}for(let k=0;k<5;k++){const u=(s*.6+k/5)%1;cardC('rgba(255,255,255,.9)',(k-2)*VX*.4,lerp(HY,-VY*.9,u),60+u*70,6);}boom(p,'#d89a5a','#fffaf0','rice',32*w);},
 namer(p,s,i,w){book(p,['#1a3a3a','#6a9a7a'],'#c8b888');big(i,p);const L=['？？？','阿狗','路人甲','無名','某某','隨便','那個誰','小明'];for(let k=0;k<9*w;k++){const t=.2+k*.4/(9*w),q=P(p,t,.07);if(q<=0)continue;const x=(R1(k*3)-.5)*1.7*VX,y=(R1(k*7)-.58)*1.55*VY,z=lerp(3,1,out5(q));g.save();g.globalAlpha=cl(q*3);g.translate(x,y);g.rotate((R1(k)-.5)*.7);g.scale(z,z);card('#ffe9b8',[[-170,-62],[130,-62],[186,0],[130,62],[-170,62]],8);disc(130,0,14,DK);tx(L[k%8],-30,4,74,{f:SANS,c:'#7a1710',st:'#fff8e6',lw:8});g.restore();}boom(p,'#2f8a7a','#ffe9b8','tag',28*w);},
 giant4(p,s,i,w){book(p,['#2a4a6a','#ffd0a0'],'#a8c888');ridge(P(p,.1,.12),HY,'#5a8a5a',12,240,4,1);const [n,q]=hit3(p,3*w,.22,.62);big(i,p,{h:960,y:480+(n>=0&&q>.4&&q<.8?18:0)});if(n>=0){const x=(n%3-1)*VX*.52,d=cl(q/.45);g.save();g.translate(x,lerp(-VY*1.5,Math.min(330,VY*.42),d*d));for(const [z,c] of [[1,'#e8b088']]){card(c,[[-150,-1500],[150,-1500],[120,-150],[-150,-150]],12);}g.scale(1.25,1.25);ics('heel',130,0,270);g.restore();if(q>.42)for(let r=0;r<3;r++){const z=P(q,.42+r*.12,.5);g.save();g.translate(x,Math.min(560,VY*.75));g.scale(1,.38);ringS(0,0,z*820,['#ff6aa8',PW,'#ffd23f'][r],80*(1-z));g.restore();}}boom(p,'#ff5a9a','#fff0c0','heel',24*w);},
 // 小頭目
 beetle(p,s,i,w){book(p,['#2a5a3a','#d8f0a0'],'#8ac06a');for(let k=0;k<14;k++){const a=k*TAU/14+s*3,r=VX*.8*back(P(p,.2,.2));ics('leaf',Math.cos(a)*r,Math.sin(a)*r*.8,80,a,k);}big(i,p,{r:Math.sin(s*26)*.06});boom(p,'#3a9a4a','#fff3a0','leaf',30);},
 shaguai(p,s,i,w){book(p,['#6a4a1a','#e8c27a'],'#c89a4e');for(let k=0;k<4;k++)waves(-60+k*180,['#d8ac60','#c8984c','#b8843c','#a47030'][k],s*(k%2?1.6:-1.6)+k,90,P(p,.12+k*.03,.12));big(i,p);rain(s,16,'sand',50,900);boom(p,'#a87030','#fff0c0','sand',36);},
 guipo(p,s,i,w){book(p,['#1a4a6a','#a8e0f0'],'#c8ecf8');rain(s,20,'ice',50,700);big(i,p);for(let k=0;k<3;k++)waves(380+k*120,['#8fd4ff','#6ac0f0','#4aa8e0'][k],s*(k%2?1:-1)+k,60,P(p,.12,.1));boom(p,'#4ab0e8','#ffffff','ice',32);},
 tieshan(p,s,i,w){book(p,['#7a1a2a','#ffb07a'],'#d8a080');const a=Math.sin(P(p,.24,.38)*TAU*2);for(let k=0;k<12;k++){const y=-VY*.9+k*VY*.16,pt=[];for(let z=0;z<=20;z++)pt.push([-VX*1.1+z/20*2.2*VX,y+Math.sin(z*.55-s*14+k)*50]);path(pt,k%2?'rgba(190,240,190,.8)':'rgba(255,255,255,.8)',26*P(p,.26,.1));}big(i,p,{x:-VX*.22});g.save();g.translate(VX*.4,240);g.rotate(a*1.1);ics('fan',0,-300,420);g.restore();rain(s,14,'leaf',50,900,1,.8);boom(p,'#3a9a4a','#fff3c0','fan',22);},
 jiagz(p,s,i,w){book(p,['#1a1450','#8a7ad0'],'#c0b0e0');cardC('#fff6cc',VX*.35,-VY*.5,190*back(P(p,.1,.12)));big(i,p,{r:Math.sin(s*6)*.06});for(let k=0;k<26;k++){const a=s*2.5+k*.5,r=(80+k*36)*P(p,.2,.2);ics('petal',Math.cos(a)*r,Math.sin(a)*r,50,a,k);}boom(p,'#c05ad8','#fff0ff','petal',40);}
};
// ---- 設定：同 moves2 的 K，最後多一格 [普攻名, 大招名] ----
const Bt={
 hunshi:['皮影',['#5a4ab8','#14142e','#ffd87a'],'整座花果山，都給我慢下來！','斬',0,0,'blade','blade','slash',[98,117,147,175],'sawtooth',['混世大刀','天昏地暗斬']],
 bailong:['龍捲',['#1f7ad8','#0a2448','#eafaff'],'誰吃了誰的馬，還不一定呢。','轟隆',0,0,'wave','wave','ring',[147,220,294,440],'sine',['龍捲水柱','翻江倒海']],
 zhu:['黑風',['#8a6a8a','#1a1420','#ffd87a'],'吃飽了，才有力氣打架！','耙',"swing",460,'rake',0,'slash',[82,98,123,147],'sawtooth',['黑風釘耙','翹翹板重擊']],
 daxian:['符咒',['#ffc21a','#141a3a','#ffffff'],'風來！雷來！帳單別來！','劈啪',0,0,'bolt','charm','star',[880,1175,1568,1175],'square',['呼風喚雨','五雷轟頂']],
 lingan:['冰河',['#5ac4ff','#123a6a','#ffffff'],'一夜之間，通天河全部結冰！','凍',0,0,'ice','lotus','star',[1175,988,784,587],'sine',['冰浪','一夜冰封']],
 niumo:['火山',['#e5341d','#3a0a0a','#ffe04a'],'把扇子，還給我老婆！','哞',"slam",480,'fire',0,'star',[65,82,98,131],'sawtooth',['混鐵棍','火焰山大地震']],
 yutu:['月宮',['#ff8ab8','#1a1450','#fff6cc'],'搗了一千年的藥，手很有力喔。','咚咚',0,0,'pestle','pestle','ring',[659,880,988,1319],'triangle',['搗藥杵','滿月連搗']],
 toadma:['泥塘',['#7a5230','#2a3a1a','#d8e88a'],'我兒子哪裡不好？','呱',0,0,'mud','mud','ring',[98,131,98,82],'square',['泥巴彈','泥巴大合唱']],
 turkey:['屏風',['#e8641a','#5a1a0a','#ffe08a'],'這裡，我說了算！','咕嚕',0,0,'plume','plume','star',[330,415,494,415],'sawtooth',['火羽飛鏢','咕嚕開屏']],
 queen:['撲克牌',['#d8232a','#5a0a1a','#ffffff'],'砍掉他的分數！','啪',0,0,'pcard','pcard','star',[294,370,440,587],'square',['撲克飛牌','士兵集合']],
 ratking:['鼠群',['#8a5a9a','#141018','#ffcf3a'],'一隻不怕，一萬隻呢？','吱吱',0,0,'rat','rat','slash',[1319,1175,1319,988],'square',['老鼠飛撲','萬鼠奔騰']],
 mech:['發條',['#2f9a8a','#12302e','#ffe08a'],'我，不會，唱錯。喀。','喀喀',0,0,'gear','note','ring',[1047,1319,1568,2093],'square',['機械音波','發條大暴走']],
 roc:['遮天',['#a8703a','#3a2010','#ffe0a8'],'離我的蛋，遠一點！','唰',"dive",460,'stone',0,'slash',[110,147,165,220],'sawtooth',['巨岩空投','大翅膀一搧']],
 jinn:['三態',['#ff7a3a','#1a3a6a','#eafaff'],'關了我四百年，你知道多擠嗎？','轟',0,0,'cloud','fire','ring',[131,196,262,392],'triangle',['煙霧巨拳','三態連擊']],
 chief:['黑幫',['#c8322a','#2a1a0a','#ffd23f'],'四十個，一起上！','唰唰',"claw",400,'blade',0,'slash',[110,139,165,220],'sawtooth',['彎刀連斬','四十大盜']],
 shade:['皮影',['#7a3ad8','#0a0518','#ffe100'],'燈越暗，我越大。','影',0,0,'ghost','ghost','ring',[73,87,104,87],'sawtooth',['影子爪','巨大影子手']],
 sandk:['沙暴',['#e5641d','#4a1a08','#ffe86a'],'白天熱死你，晚上冷死你。','呼',"slam",470,'fire',0,'star',[87,104,131,156],'sawtooth',['炎砂拳','熱浪焚城']],
 brass:['機關',['#d89a2a','#3a2a10','#fff0b0'],'我，是真的，金子！','鏗',"slam",500,'rivet',0,'star',[73,110,147,110],'square',['黃銅鐵拳','咚咚重擊']],
 witch4:['糖果鍋',['#d83a9a','#3a1a4a','#ffe0a8'],'隨便加一點，應該沒關係吧？','碰',0,0,'candy','candy','star',[392,494,622,784],'triangle',['糖果炸彈','隨便加大爆炸']],
 rusty:['鐵鏽',['#c8542a','#3a1a0e','#ffd0a0'],'抱一下嘛——','沙沙',"pounce",440,'rust',0,'ring',[110,117,131,117],'sawtooth',['鏽手一抓','全身生鏽抱抱']],
 queen4:['魔鏡',['#8a3ad8','#1a0f2a','#eafaff'],'魔鏡魔鏡，誰最會調藥水？','嘩啦',0,0,'drop','drop','star',[622,740,880,1109],'sine',['毒藥水','魔鏡碎裂']],
 potty:['大鍋',['#d89a5a','#4a2a14','#fffaf0'],'停不下來……誰來喊停！','咕嘟',0,0,'rice','rice','ring',[196,220,247,294],'triangle',['熱粥噴射','粥淹全鎮']],
 namer:['標籤',['#2f8a7a','#12302e','#ffe9b8'],'你的名字，現在是我的了。','貼',0,0,'tag','tag','star',[220,262,311,262],'square',['標籤飛貼','全部改名']],
 giant4:['大腳',['#ff5a9a','#3a1a2a','#fff0c0'],'這雙鞋……真的很痛！','咚',"stomp",500,'heel',0,'ring',[65,65,98,65],'square',['高跟鞋踩踏','大巨人跳舞']],
 beetle:['草葉',['#3a9a4a','#1a3a1a','#fff3a0'],'漂亮的，都要跟我走！','嗡',0,0,'leaf','leaf','slash',[196,208,196,208],'sawtooth',['振翅突擊','嗡嗡大旋風']],
 shaguai:['流沙河',['#c89a4e','#3a2410','#fff0c0'],'過河，先問過我！','沙',0,0,'sand','sand','ring',[98,110,131,110],'sawtooth',['河沙彈','流沙大漩渦']],
 guipo:['冰窖',['#4ab0e8','#123a5a','#ffffff'],'大王，冰我準備好了。','冷',0,0,'ice','ice','star',[784,880,988,880],'sine',['碎冰彈','冰雪婆婆']],
 tieshan:['芭蕉扇',['#3a9a4a','#4a1420','#fff3c0'],'扇你到五萬里外！','搧',0,0,'fan','leaf','ring',[494,587,740,587],'triangle',['芭蕉扇','一扇五萬里']],
 jiagz:['月影',['#c05ad8','#1a1450','#fff0ff'],'我才是真的公主。','幻',0,0,'petal','petal','ring',[740,880,1109,1480],'sine',['月光花瓣','真假公主']]};
const MINI={beetle:1,shaguai:1,guipo:1,tieshan:1,jiagz:1},V5=['hunshi','bailong','zhu','daxian','lingan','niumo','yutu','shaguai','guipo','tieshan','jiagz'];
if(BK===4){S.witch=S.witch4;Bt.witch=Bt.witch4;}delete S.witch4;delete Bt.witch4;
for(const k in Bt){Y.make(k,Bt[k],V5.includes(k));MV[k].n=Bt[k][11];MV[k].boss=1;if(!V5.includes(k))delete VERT[k];
 SC[k]=(p,s,i)=>{u0();S[k](p,s,i,1);fin(k,p,i);};}
// 第一、六冊的舊島主：場景沿用 moves.js，這裡給 [普攻名, 大招名, 圖案]
const OLD={boss:['符咒亂貼','不轉發會倒楣','charm'],bear:['起床氣','一覺睡到下學期','cloud'],braggart:['吹牛泡泡','牛皮吹破天','bubble'],witch:['謠言泡泡','三秒傳遍全校','bubble'],giant:['糊塗大湯匙','全部搞錯','rice'],kettle:['滾水噴射','沸騰一百度','fire'],octopus:['觸手甩打','羅盤大亂轉','wave'],yukioni:['冰雹','大陸冷氣團','ice'],neighbor:['亂燒垃圾','紫爆大濃煙','cloud'],oniking:['狼牙棒','四島大亂鬥','bolt']};
for(const k in OLD)if(MV[k]&&!MV[k].n){MV[k].n=OLD[k];MV[k].boss=1;}
// 打中之後的島主：直排招式名要讓開
function fin(k,p,i){if(p<=.655)return;const q=back(P(p,.655,.08));hero(i,VERT[k]?-VX*.17:0,500,lerp(1500,VERT[k]?900:1000,cl(q)));}

// ---- 大招：戰場打碎 → 特寫 → 場景 → 三層爆炸 ----
let SHOT_=null;
function snap(){const c=document.getElementById('c');if(!c||!c.width)return;SHOT_=SHOT_||document.createElement('canvas');SHOT_.width=c.width>>1;SHOT_.height=c.height>>1;SHOT_.getContext('2d').drawImage(c,0,0,SHOT_.width,SHOT_.height);}
const CELL=[];{const nx=5,ny=8,pt=(i,j)=>[(i/nx+(i&&i<nx?(R1(i*7+j*13)-.5)*.13:0))*2-1,(j/ny+(j&&j<ny?(R1(i*17+j*3)-.5)*.09:0))*2-1];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);CELL.push([a,b,c],[a,c,d]);}}
function shards(q){if(!SHOT_)return;CELL.forEach((t,k)=>{const cx=(t[0][0]+t[1][0]+t[2][0])/3*VX,cy=(t[0][1]+t[1][1]+t[2][1])/3*VY,u=cl(q*1.25-R1(k)*.2),e=u*u,a=Math.atan2(cy,cx),d=e*(900+R1(k*3)*900);if(u>=1)return;g.save();g.translate(cx+Math.cos(a)*d,cy+Math.sin(a)*d+e*500);g.rotate((R1(k*5)-.5)*7*e);const z=1+e*1.5;g.scale(z*Math.max(.1,Math.abs(Math.cos(e*5*R1(k)))),z);const P2=t.map(([x,y])=>[x*VX-cx,y*VY-cy]);if(q>0){poly(KR,P2.map(([x,y])=>[x+7,y+9]));}g.beginPath();P2.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.save();g.clip();g.drawImage(SHOT_,-VX-cx,-VY-cy,2*VX,2*VY);g.restore();if(q>0){g.strokeStyle=PW;g.lineWidth=7;g.stroke();}g.restore();});}
function tape(y,s,d,c,txt){g.save();g.translate(0,y);g.rotate(d*.05);g.fillStyle=SH;g.fillRect(-VX*1.3,-48,VX*2.6,120);g.fillStyle=c;g.fillRect(-VX*1.3,-56,VX*2.6,112);g.fillStyle='#1a1016';for(const z of [-56,38])for(let k=-18;k<18;k++){const x=k*90+((s*400*d)%90);g.beginPath();g.moveTo(x,z);g.lineTo(x+45,z);g.lineTo(x+27,z+18);g.lineTo(x-18,z+18);g.fill();}for(let k=-3;k<4;k++)tx(txt,k*520+((s*420*d)%520),4,58,{f:SANS,c:'#1a1016',lw:0});g.restore();}
function ultScene(k,p,s,i){u0();const M=MV[k],c=M.c,c0=c[0]==='#222222'?'#b8322a':c[0];
 if(p>=.24&&p<.66){const q=(p-.24)/.42,z=1.04+q*.1;g.save();g.rotate(Math.sin(s*5)*.012);g.scale(z,z);const p2=lerp(.2,.654,q);if(S[k])S[k](p2,s,i,2);else{SC[k](p2,s,i);u0();}g.restore();
  // 邊框越來越熱血
  g.save();g.globalAlpha=.35+q*.4;focus(0,0,34,Math.max(VX,VY)*.98,c0,sf(s,14));g.restore();}
 if(p<.27){const a=P(p,.1,.02),q=P(p,.1,.15);
  if(a>0){if(window.KIR)KIR.close(P(p,.1,.14),s,i);else{g.fillStyle=c[1]==='#f4efe2'?'#1a1016':c[1];g.fillRect(-VX-90,-VY-90,2*VX+180,2*VY+180);for(let r=0;r<3;r++){g.save();g.rotate(s*(r%2?1:-1)*.8);starP(0,0,2200-r*520,500-r*110,16,[c0,c[2],c[1]][r],r*.2);g.restore();}
   const z=lerp(.5,1.16,out5(q)),h=VY*2.5*z;hero(i,0,h*.63+Math.sin(s*50)*8*(1-q),h,{r:-.05});focus(0,-40,60,470,'#fff',sf(s,20),.9);}
   const n=HN[k]||'';if(n){const u=out5(P(p,.13,.05));g.save();g.translate((1-u)*2*VX,VY*.55);g.rotate(-.06);g.fillStyle=SH;g.fillRect(-VX*1.3,-96,VX*2.6,220);g.fillStyle='#1a1016';g.fillRect(-VX*1.3,-110,VX*2.6,220);g.fillStyle=c0;g.fillRect(-VX*1.3,-110,VX*2.6,16);g.fillRect(-VX*1.3,94,VX*2.6,16);tx(n,0,8,Math.min(190,1.7*VX/n.length),{f:M.f||SANS,c:['#fff',c[2]==='#ffffff'?c0:c[2]],st:'#000',lw:20});g.restore();}
   if(p>.215){g.fillStyle='#fff';g.globalAlpha=P(p,.215,.022)*(1-P(p,.24,.03));g.fillRect(-VX-90,-VY-90,2*VX+180,2*VY+180);g.globalAlpha=1;}}
  // 裂痕、碎片
  const j=p<.1?P(p,.02,.08)*26:0;g.save();g.translate(Math.sin(s*90)*j,Math.cos(s*77)*j);shards(P(p,.1,.13));if(p<.1){const L=out(P(p,.03,.07));for(let k2=0;k2<11;k2++){const a2=k2*TAU/11+.3,pt=[[0,0]];for(let z=1;z<8;z++){const d=z/7*L*1300;pt.push([Math.cos(a2+(R1(k2*9+z)-.5)*.35)*d,Math.sin(a2+(R1(k2*9+z)-.5)*.35)*d]);}path(pt,'#1a1016',15);path(pt,PW,7);}}g.restore();
  if(p<.12){const u=out5(P(p,0,.04)),e=P(p,.1,.02);tape(lerp(-VY*1.3,-VY*.62,u)-e*600,s,1,'#ffd23f','⚠ 島主大招 ⚠');tape(lerp(VY*1.3,VY*.62,u)+e*600,s,-1,'#ffd23f','⚠ 島主大招 ⚠');}}
 if(p>=.66){const q=P(p,.66,.34),f=['#ffffff',c0,c[2],'#ffd23f','#ff5a5a'];g.fillStyle=c[1]==='#f4efe2'?'#1a1016':c[1];g.fillRect(-VX-90,-VY-90,2*VX+180,2*VY+180);
  for(let r=0;r<2;r++){g.save();g.rotate(s*(r?-.7:.5));starP(0,0,2300,560-r*150,18,r?c0:c[2],r*.17);g.restore();}
  for(let r=0;r<4;r++){const u=P(q,r*.13,.42);if(u>0&&u<1)ringS(0,-40,out(u)*1700,f[r+1],120*(1-u));}
  for(let r=0;r<3;r++){const u=out5(P(q,r*.11,.16));if(u>0){g.save();g.translate(0,-40);g.rotate(r*.25+(r%2?1:-1)*s*.12);const z=(1050-r*250)*u;starP(0,12,z*1.09,z*.68,16-r*2,KR,0);starP(0,0,z*1.05,z*.65,16-r*2,PW,0);starP(0,0,z,z*.61,16-r*2,[c0,c[2],'#ffffff'][r],0);g.restore();}}
  const ico=(Bt[k]&&Bt[k][6])||(OLD[k]&&OLD[k][2])||'stone';for(let n=0;n<64;n++){const a=R1(n)*TAU,u=P(q,R1(n*9)*.34,.62),d=out(u)*(500+R1(n*3)*1100),z=(40+R1(n*5)*60)*(1+u*1.6);if(u>0&&u<1)ics(ico,Math.cos(a)*d,-40+Math.sin(a)*d+u*u*280,z,a+u*8,n,Math.cos(u*9+n));}
  const u=back(P(q,.02,.2)),sh=Math.sin(s*60)*22*(1-P(q,.1,.5));if(P(q,.02,.2)<1)for(let e=3;e>0;e--)hero(i,VERT[k]?-VX*.16:0,540,1100*(1+e*.35*(1-cl(u))),{a:.16,sil:c0});hero(i,(VERT[k]?-VX*.16:0)+sh,540,(VERT[k]?1020:1130)*cl(u,0,1.2));
  if(q<.07){g.fillStyle='#fff';g.globalAlpha=1-q/.07;g.fillRect(-VX-90,-VY-90,2*VX+180,2*VY+180);g.globalAlpha=1;}}
}
const HN={};
const sndU=(k)=>{const a=0;[0,.16,.32].forEach(t=>{T(880,.12,'square',.1,a+t);T(1175,.12,'square',.07,a+t);});N(.5,.42,2400,'highpass',a+.39);N(.35,.4,500,'lowpass',a+.39);T(50,1,'sine',.5,a+.4,26);const r=(Bt[k]&&Bt[k][9])||[131,165,196,262];for(let n=0;n<8;n++){T(r[n%r.length]*(1+(n>>2)),.2,'sawtooth',.07,a+.95+n*.17);N(.07,.2,900,'lowpass',a+.95+n*.17);}T(60,.9,'sawtooth',.2,a+2.05,420);[2.57,2.74,2.92].forEach((t,n)=>{N(.6,.45-n*.08,700,'lowpass',a+t);T(75-n*10,.7,'sine',.5,a+t,28);});seq(r.map(x=>x*4),.07,.4,'triangle',.13,a+2.7);};
function addU(k){if(SC['U_'+k])return;MV['U_'+k]=MV[k];if(VERT[k])VERT['U_'+k]=1;if(DARKT[k])DARKT['U_'+k]=DARKT[k];SC['U_'+k]=(p,s,i)=>ultScene(k,p,s,i);}

// ---- 接上戰鬥 ----
const kOf=u=>u.kind==='witch'&&BK!==4?'witch':u.kind,on=u=>u.side==='E'&&u.kind&&SC[u.kind]&&!LV.brawl&&!LV.net&&(isBoss(u)||J9BOSS[u.kind]||MINI[u.kind]||u.kind==='ignorance'||u.kind==='seaking'||u.kind==='golem'&&LV.goal==='boss');
let gm=-1,cnt={};
const st0=u=>{if(gm!==game){gm=game;cnt={};}return cnt[u.id]=cnt[u.id]||{n:0,u:0};};
const pct=u=>u.hp/st(u).hp;
// 把 fn 造成的所有特效時間往後挪 D 毫秒，等動畫播完才出現
function late(D,fn){const n0=performance.now(),F=new Set(fx),Q=new Set(pops),b0=busy,hs=FX2.hs0,ps=FX2.p.map(q=>q.t);const r=fn();if(D<=0)return r;
 for(const f of fx)if(!F.has(f))f.t+=D;for(const f of pops)if(!Q.has(f))f.t+=D;FX2.p.forEach((q,i)=>{if(q.t!==ps[i])q.t+=D;});if(FX2.hs0!==hs){FX2.hs0+=D;FX2.hs1+=D;}
 for(const u of units){for(const k of ['kb','act','cast','lunge'])if(u[k]&&u[k].t>=n0-1&&!u[k].z){u[k].t+=D;u[k].z=1;}if(u.flashUntil>n0&&u._fz!==u.flashUntil){u.flashUntil+=D;u._fz=u.flashUntil;}if(u.dieAt>=n0-1&&u._dz!==u.dieAt){u.dieAt+=D;u._dz=u.dieAt;}}
 if(window.PAPER)PAPER.shift(D,n0-1);busy=Math.max(busy,n0)+D;return r;}
function play(u,ult,name){const k=kOf(u),M=MV[k],c=st0(u),img=X.pic(artOf(u));if(!SC[k])return 0;const brief=(save.mvMode|0)===2,every=(save.mvMode|0)===1;let d,from;if(window.KIR)KIR.cur=u.type;
 if(ult){addU(k);HN[k]=st(u).hero;const f=!c.u||every;d=brief?2000:f?3900:2900;from=brief?.45:f?0:.24;snap();if(!mvPlay('U_'+k,name||(M.n&&M.n[1])||(GUEST[k]&&GUEST[k].ultName)||'大招',img,d,from,()=>from<.2?sndU(k):SND[k]&&SND[k](0,1)))return 0;c.u++;}
 else{const f=(!c.n||every)&&!brief;d=f?2000:1050;from=f?.08:.42;if(MINI[u.kind]&&c.n){c.n++;return 0;}if(!mvPlay(k,(M.n&&M.n[0])||(GUEST[k]&&GUEST[k].atkName)||'',img,d,from,()=>SND[k]&&SND[k](0,f?1:0)))return 0;c.n++;}
 return d;}
let force=0;
const af0=attackFx;
attackFx=function(a,d){if(!on(a))return af0(a,d);const c=st0(a);let u=0;if(force){u=1;force=0;}else if(!MINI[a.kind]&&((pct(a)<.5&&!c.h)||(c.n&&c.n%4===3))){u=1;c.h=1;}
 const D=play(a,u);if(u)c.n++;if(!D)return af0(a,d);c.lastD=D;let r;r=late(D,()=>af0(a,d));fxD+=D;return r;};
// 特殊行動（會傷到全隊的那一招）＝大招；招式名用它喊的那句
addEventListener('load',()=>setTimeout(()=>{const b=j9BossAct;j9BossAct=function(e){if(!on(e)||calm||fxLite())return b(e);
 const hp=new Map(units.map(u=>[u,u.hp])),Q=new Set(pops);let r=false;const n0=performance.now();let D=0;
 // 先試算：這一招有沒有打到人，等做完才知道，所以先記下新增的特效，再一起往後挪
 const F=new Set(fx),ps=FX2.p.map(q=>q.t);r=b(e);const hurt=r&&units.some(u=>u.side==='P'&&u.hp<hp.get(u));if(!hurt)return r;
 const np=pops.filter(p=>!Q.has(p)&&p.x===e.x&&p.big),nm=np.length?String(np[0].text).replace(/[！!。…⚠\\s]/g,'').replace(/^—+|—+$/g,''):'';
 const ob=busy;D=play(e,1,nm&&nm.length<=9?nm:'');if(!D)return r;st0(e).h=pct(e)<.5?1:st0(e).h;
 for(const f of fx)if(!F.has(f))f.t+=D;for(const f of pops)if(!Q.has(f))f.t+=D;FX2.p.forEach((q,i)=>{if(q.t!==ps[i])q.t+=D;});for(const u of units){if(u.kb&&u.kb.t>=n0-1)u.kb.t+=D;if(u.flashUntil>n0){u.flashUntil+=D;}if(u.dieAt>=n0-1)u.dieAt+=D;}if(window.PAPER)PAPER.shift(D,n0-1);busy=Math.max(ob,n0)+D;return r;};},0));
window.HNset=(k,v)=>HN[k]=v;window.MVB={snap,S,Bt,addU,play,ultScene,demo(k,p,img){addU(k);HN[k]=(FOE[k]||GUEST[k]||{}).hero||'';snap();const n=k;SC['_d']=SC['U_'+k];MV._d=MV[k];if(VERT[k])VERT._d=1;else delete VERT._d;mvDemo('U_'+k,p);},ult(u){force=1;}};
window.mvKeys=Object.keys(SC).filter(k=>!k.startsWith('U_'));
})();
