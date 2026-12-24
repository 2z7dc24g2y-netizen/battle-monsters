// ===== 轉場動畫：舊章節（故事書、金星）與九下（紙門、櫻花、毛筆字）共用一套程式 =====
// 做法：先把舊畫面拍下來蓋在最上層，遊戲立刻切到新畫面，再用動畫把舊畫面收掉。遊戲流程不必等動畫，所以不會卡死。
// 點一下就跳過；「特效：簡化」、減少動態效果的裝置改成短淡出；真人連線對戰不播。
// 新的一集只要在 LOOK 加一組花樣，再讓 look() 認得它。
(()=>{'use strict';
const KAI='"Kaiti TC","BiauKai","DFKai-SB","STKaiti","Noto Serif CJK TC",serif',SANS='"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif';
const LOOK={
 book:{font:SANS,w:900,ink:'#5a2f12',sub:'#9a6a3a',dark:'#1a1030',cut:'#fff3c4',bits:['#ffd24a','#fff3b0','#ff9a3c'],bit:'star',hole:5},
 wa:{font:KAI,w:900,ink:'#2a1410',sub:'#a8322a',dark:'#140a12',cut:'#ffffff',bits:['#ffc2d6','#ff9dbd','#ffe6ee'],bit:'petal',hole:'ume'}};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(t,a,d)=>cl((t-a)/d),out=x=>1-(1-x)**3,inn=x=>x*x*x,io=x=>x*x*(3-2*x),R=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x);};
let cv=null,g,W,H,D=1,shot=null,cur=null,won=null,lastLv=-1;
const lite=()=>{try{return calm||fxLite();}catch(e){return true;}};
const onJ9=()=>{try{if(mz)return +mz.id.slice(1)>=5;const p=room?roomBack.pos:inWorld?[P0.x,P0.y]:save.pos;if(!p)return false;const ids=j9Ids();return ids.includes(ISLID.get(p[0]+','+p[1]));}catch(e){return false;}};
const look=o=>LOOK[(o&&o.lv>=25&&o.lv<NCH)||(!(o&&o.lv<NCH)&&onJ9())?'wa':'book'];
const snd=(f)=>{try{f((f,d,ty,v,at,to)=>window.tone2(f,d,{type:ty,vol:v,at:at||0,to:to||0}),(d,v,f,ty,at)=>window.noise2(d,{vol:v,f,type:ty,at:at||0}));}catch(e){}};
function layer(){if(cv)return;cv=document.createElement('canvas');cv.id='eTrans';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:170;display:none;touch-action:none';document.body.appendChild(cv);g=cv.getContext('2d');shot=document.createElement('canvas');
 cv.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(cur&&cur.t>140)end();});}
function end(){if(!cur)return;const c=cur;cur=null;clearTimeout(c.dog);cv.style.display='none';shot.width=shot.height=1;cv.width=cv.height=1;}
function snap(){const s=typeof inWorld!=='undefined'&&inWorld?document.getElementById('eWcv'):document.getElementById('c');shot.width=W*D;shot.height=H*D;const q=shot.getContext('2d');q.fillStyle='#efe2c4';q.fillRect(0,0,shot.width,shot.height);if(s&&s.width>2){const b=s.getBoundingClientRect();try{q.drawImage(s,b.left*D,b.top*D,(b.width||W)*D,(b.height||H)*D);}catch(e){}}}
// 開始一段轉場。要在切換畫面「之前」呼叫
function start(kind,o={}){
 if(cur||document.hidden)return false;
 try{if(window.padRel)padRel();layer();W=innerWidth;H=innerHeight;D=lite()?1:Math.min(1.5,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;snap();const L=look(o);
  const K=lite()?'fade':kind;cur={kind:K,o,L,t:0,d:DUR[K],hold:0,last:0};if(o.sound!==0&&SOUND[kind])snd(SOUND[kind]);cur.dog=setTimeout(end,4500);cv.style.display='block';paint();requestAnimationFrame(step);return true;
 }catch(e){end();return false;}}
function step(now){const c=cur;if(!c)return;try{
  if(c.last){let dt=Math.min(50,now-c.last);
   if(c.o.wait&&c.t>=HOLD[c.kind]*c.d&&c.hold<900&&!c.o.wait()){c.hold+=dt;dt=0;}
   c.t+=dt;}
  c.last=now;if(c.t>=c.d)return end();paint();requestAnimationFrame(step);}catch(e){end();}}
function paint(){g.setTransform(D,0,0,D,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.save();DRAW[cur.kind](cur.t/cur.d,cur.L,cur.o,cur);g.restore();}
const DUR={slash:560,door:1150,boss:2050,win:850,lose:950,iris:820,house:460,sleep:1900,fade:260},HOLD={slash:9,door:.5,boss:.3,win:9,lose:9,iris:.5,house:9,sleep:9,fade:9};
const SOUND={slash:(T,N)=>{N(.16,.32,5200,'highpass',.02);T(2600,.3,'sine',.12,.05,1400);T(90,.25,'sine',.35,.14,40);},door:(T,N)=>{N(.22,.18,900,'bandpass',0);T(120,.14,'sine',.4,.26,60);N(.24,.16,1100,'bandpass',.78);},
 boss:(T,N)=>{T(55,1.1,'sawtooth',.2,0,38);T(70,.5,'sine',.55,.72,34);N(.5,.35,700,'lowpass',.72);N(.14,.3,5200,'highpass',1.72);},win:(T,N)=>{N(.6,.12,3200,'bandpass',0);[784,988,1175,1568].forEach((f,i)=>T(f,.35,'triangle',.12,.05+i*.07));},
 lose:(T,N)=>{N(.7,.22,420,'lowpass',0);T(196,.7,'sine',.2,0,98);},iris:(T)=>{T(520,.3,'triangle',.14,0,180);T(180,.3,'triangle',.14,.44,560);},house:(T,N)=>{N(.2,.2,1000,'bandpass',0);T(140,.1,'sine',.3,.02,80);},sleep:(T)=>{[659,587,494,440].forEach((f,i)=>T(f,.7,'sine',.14,i*.2));[784,988,1175].forEach((f,i)=>T(f,.4,'triangle',.12,1.35+i*.1));}};
const old=()=>g.drawImage(shot,0,0,W,H);
function bit(L,x,y,s,r,c){g.save();g.translate(x,y);g.rotate(r);g.fillStyle=c;g.beginPath();if(L.bit==='petal'){g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.95,s,-s*.2);g.lineTo(s*.7,0);g.lineTo(s,s*.2);g.quadraticCurveTo(0,s*.95,-s,0);}else for(let i=0;i<10;i++){const a=i*.6283-1.571,k=i%2?s*.45:s;g.lineTo(Math.cos(a)*k,Math.sin(a)*k);}g.fill();g.restore();}
function hole(L,cx,cy,r){g.beginPath();g.rect(-9,-9,W+18,H+18);if(r>0){if(L.hole==='ume'){for(let i=0;i<=80;i++){const a=i/80*6.2832,k=r*(.8+.2*Math.abs(Math.cos(a*2.5+.785*2)));g[i?'lineTo':'moveTo'](cx+Math.cos(a)*k,cy+Math.sin(a)*k);}}else for(let i=0;i<=10;i++){const a=i*.6283-1.571,k=i%2?r*.55:r;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*k,cy+Math.sin(a)*k);}g.closePath();}g.fill('evenodd');}
function txt(L,s,x,y,z,c,o={}){g.save();g.globalAlpha*=o.a??1;g.font=`${L.w} ${z}px ${o.f||L.font}`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(s).width,m=o.max||W*.86,k=(o.s||1)*Math.min(1,m/w);g.translate(x,y);g.scale(k,k);if(o.st){g.lineJoin='round';g.lineWidth=z*.18;g.strokeStyle=o.st;g.strokeText(s,0,0);}g.fillStyle=c;g.fillText(s,0,0);g.restore();}
// 一片門／書頁，x0 起、寬 w；side -1 左 1 右
function leaf(L,x0,w,side){g.save();g.beginPath();g.rect(x0,0,w,H);g.clip();const inX=side<0?x0+w:x0;
 if(L===LOOK.wa){const q=g.createLinearGradient(x0,0,x0+w,0);q.addColorStop(0,'#f6ecd4');q.addColorStop(.5,'#fffaf0');q.addColorStop(1,'#efe0c0');g.fillStyle=q;g.fillRect(x0,0,w,H);
  // 金雲與青海波
  g.fillStyle='rgba(214,170,80,.34)';for(let i=0;i<5;i++){const cx=x0+w*(R(i+side)*1.1-.05),cy=H*(.12+R(i*3+side)*.42),r=Math.min(W,H)*(.07+R(i*5)*.08);g.beginPath();g.ellipse(cx,cy,r*2.6,r*.55,0,0,7);g.ellipse(cx+r,cy-r*.45,r*1.5,r*.45,0,0,7);g.fill();}
  const s=Math.max(26,Math.min(W,H)*.075);g.lineWidth=1.6;for(let row=0;row<4;row++)for(let x=x0-s;x<x0+w+s;x+=s*2){const cx=x+(row%2?s:0),cy=H-(3-row)*s*.5+s*.2;for(let k=3;k>0;k--){g.beginPath();g.arc(cx,cy,s*k/3,0,7);g.fillStyle=k%2?'#2f5a8a':'#dfe9f2';g.fill();}}
  const fr=Math.max(10,W*.014);g.fillStyle='#3a1c14';g.fillRect(x0,0,w,fr);g.fillRect(x0,H-fr,w,fr);g.fillRect(x0,0,fr,H);g.fillRect(x0+w-fr,0,fr,H);const hx=inX-side*-1*0+(side<0?-1:1)*Math.min(w*.16,58),hr=Math.max(13,Math.min(W,H)*.032);g.fillStyle='#3a1c14';g.beginPath();g.arc(hx,H*.62,hr,0,7);g.fill();g.fillStyle='#c9962e';g.beginPath();g.arc(hx,H*.62,hr*.62,0,7);g.fill();
 }else{const q=g.createLinearGradient(side<0?x0+w:x0,0,side<0?x0:x0+w,0);q.addColorStop(0,'#c9a468');q.addColorStop(.07,'#efd9a8');q.addColorStop(.3,'#fbf0d2');q.addColorStop(1,'#f3e0b4');g.fillStyle=q;g.fillRect(x0,0,w,H);
  const m=Math.max(14,Math.min(W,H)*.035);g.strokeStyle='#b8792c';g.lineWidth=4;g.strokeRect(x0+(side<0?m:-20),m,w-m+20,H-2*m);g.lineWidth=1.5;g.strokeRect(x0+(side<0?m+8:-20),m+8,w-m+12,H-2*m-16);for(const y of [m,H-m])bit(LOOK.book,side<0?x0+m:x0+w-m,y,m*.62,0,'#e0a030');}
 g.restore();}
const DRAW={
 fade(p){g.globalAlpha=1-p;old();},
 slash(p,L){const u=P(p,.16,.84),q=inn(u),a=-.42,far=W+H;
  if(p<.16)old();else for(const k of [-1,1]){g.save();g.translate(0,k*q*(H*.55+W*.24));g.translate(W/2,H/2);g.rotate(a);g.beginPath();g.rect(-far,k<0?-far:0,2*far,far);g.clip();g.rotate(-a);g.translate(-W/2,-H/2);old();g.fillStyle='rgba(10,6,20,'+.35*u+')';g.fillRect(0,0,W,H);g.restore();}
  const s=out(P(p,0,.2)),f=1-P(p,.3,.4);if(f>0){g.save();g.translate(W/2,H/2);g.rotate(a);g.globalAlpha=f;const w=Math.min(W,H)*.022;g.fillStyle=L.cut;g.beginPath();g.moveTo(-far/2,0);g.lineTo(-far/2+far*s,-w);g.lineTo(-far/2+far*s*.99,w);g.fill();g.restore();for(let i=0;i<16;i++){const r=(R(i)-.5)*W,k=out(P(p,.1,.6));bit(L,W/2+r+(R(i*3)-.5)*160*k,H/2+r*Math.tan(a)+(R(i*5)-.5)*260*k,(5+R(i*7)*9)*(1-P(p,.3,.5)),i+p*6,L.bits[i%3]);}}
  if(p<.12){g.fillStyle=`rgba(255,255,255,${.5*(1-p/.12)})`;g.fillRect(0,0,W,H);}},
 door(p,L,o){const c=out(P(p,0,.27)),op=io(P(p,.7,.3)),k=c-op;if(p<.68){old();g.fillStyle=`rgba(20,10,10,${.45*c})`;g.fillRect(0,0,W,H);}else{g.fillStyle=`rgba(20,10,10,${.4*(1-op)})`;g.fillRect(0,0,W,H);}
  const w=W/2+1;leaf(L,-w*(1-k),w,-1);leaf(L,W-w*k,w,1);const t=P(p,.24,.14)*(1-P(p,.7,.1));if(t>0){const z=Math.min(W*.13,H*.15,84),y=H*.46;g.save();g.globalAlpha=t;
   if(L===LOOK.wa){g.fillStyle='rgba(255,250,238,.94)';g.strokeStyle='#a8322a';g.lineWidth=3;const bw=Math.min(W*.9,z*Math.max(4,(o.name||'').length+1.4)),bh=z*2.5;g.fillRect(W/2-bw/2,y-bh/2,bw,bh);g.strokeRect(W/2-bw/2+6,y-bh/2+6,bw-12,bh-12);}
   txt(L,o.sub||'',W/2,y-z*.72,z*.4,L.sub);txt(L,o.name||'',W/2,y+z*.22,z,L.ink,{s:1+.25*(1-out(P(p,.24,.2))),max:W*.8});g.restore();}
  if(L===LOOK.wa)for(let i=0;i<14;i++){const u=P(p,.62+R(i)*.08,.36);if(u>0&&u<1)bit(L,W/2+(R(i*3)-.5)*W*1.1*out(u),H*R(i*5)+u*120,7+R(i*7)*8,u*7+i,L.bits[i%3]);}},
 boss(p,L,o){const im=o.img&&o.img(),dark=P(p,0,.2),op=io(P(p,.84,.16));if(p<.84){old();g.fillStyle=`rgba(8,3,10,${dark})`;g.fillRect(0,0,W,H);}
  const far=W+H,body=()=>{g.fillStyle='#08030a';g.fillRect(-9,-9,W+18,H+18);const hit=P(p,.35,.08),c=o.col||'#c8281e';if(hit>0){const q=g.createRadialGradient(W/2,H*.55,0,W/2,H*.55,Math.max(W,H)*.75);q.addColorStop(0,c);q.addColorStop(.55,'#3a0a16');q.addColorStop(1,'#08030a');g.globalAlpha=hit;g.fillStyle=q;g.fillRect(0,0,W,H);g.globalAlpha=.16*hit;g.fillStyle='#fff';g.beginPath();const sd=Math.floor(p*26);for(let i=0;i<44;i++){const a=(i+R(sd+i))/44*6.283,r=Math.min(W,H)*(.42+R(i)*.2),e=.004+R(i*3)*.012;g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a-e)*far,H/2+Math.sin(a-e)*far);g.lineTo(W/2+Math.cos(a+e)*far,H/2+Math.sin(a+e)*far);}g.fill();g.globalAlpha=1;}
   const wide=W>H*1.15,ih=Math.min(H*(wide?.92:.56),W*(wide?.6:1.02)),z=1+.35*(1-out(hit))*(hit>0?1:0)+p*.05,bx=wide?W*.62:W/2,by=wide?H*.98:H*.68;
   if(im){const iw=ih*im.naturalWidth/im.naturalHeight||ih*im.width/im.height;if(hit>0||P(p,.14,.1)>0){const s=o.sil=o.sil||sil(im);g.save();g.translate(bx,by);g.scale(z,z);g.globalAlpha=P(p,.14,.12);if(hit<1)g.drawImage(s,-iw/2,-ih,iw,ih);if(hit>0){g.globalAlpha=hit;g.drawImage(im,-iw/2,-ih,iw,ih);}g.restore();}}
   const ey=P(p,.17,.06)*(1-hit);if(ey>0&&!im)for(const s of [-1,1]){g.fillStyle='#ffd23a';g.globalAlpha=ey;g.beginPath();g.ellipse(bx+s*26,H*.4,14,5*ey,s*.25,0,7);g.fill();g.globalAlpha=1;}
   const n=o.name||'';if(hit>0&&n){const t0=.42;if(wide){const z2=Math.min(H*.8/Math.max(4,n.length),W*.11,120);[...n].forEach((ch,i)=>{const u=P(p,t0+i*.018,.07);if(u>0)txt(LOOK.wa,ch,W*.2,H/2+(i-(n.length-1)/2)*z2*1.04,z2,'#fff',{a:u,s:1.7-.7*out(u),st:'#1a0408'});});}else{const z2=Math.min(W*.86/n.length,H*.1,92);[...n].forEach((ch,i)=>{const u=P(p,t0+i*.018,.07);if(u>0)txt(LOOK.wa,ch,W/2+(i-(n.length-1)/2)*z2*1.04,H*.8,z2,'#fff',{a:u,s:1.7-.7*out(u),st:'#1a0408'});});}}
   const fl=1-P(p,.35,.12);if(p>=.35&&fl>0){g.fillStyle=`rgba(255,240,225,${fl*.75})`;g.fillRect(0,0,W,H);}};
  if(p<.84){if(dark>=1||p>.2)body();}else{const a=-.42;for(const k of [-1,1]){g.save();g.translate(0,k*op*(H*.55+W*.24));g.translate(W/2,H/2);g.rotate(a);g.beginPath();g.rect(-far,k<0?-far:0,2*far,far);g.clip();g.rotate(-a);g.translate(-W/2,-H/2);body();g.restore();}g.save();g.translate(W/2,H/2);g.rotate(a);g.globalAlpha=1-op;g.fillStyle='#fff';g.fillRect(-far,-3,2*far,6);g.restore();}},
 win(p,L){const u=io(p),e=-.28,x=-H*.35+u*(W+H*.7);g.save();g.beginPath();g.moveTo(x-H*e*.5,0);g.lineTo(W+H,0);g.lineTo(W+H,H);g.lineTo(x+H*e*.5,H);g.clip();old();g.fillStyle='rgba(255,240,210,'+.25*P(p,0,.2)+')';g.fillRect(0,0,W,H);g.restore();const n=Math.round(cl(W*H/5200,60,130));for(let i=0;i<n;i++){const y=R(i)*H*1.1-H*.05,b=x+(.5-y/H)*H*-e*1,sp=Math.min(W,H)*.34,dx=(R(i*3)-.62)*sp*1.5;bit(L,b+dx,y+Math.sin(p*9+i)*18,(9+R(i*7)*17)*Math.min(1,H/500+.35),p*8+i,L.bits[i%3]);}},
 lose(p,L){const a=P(p,0,.55),b=P(p,.62,.38);g.globalAlpha=1-b;if(b<=0)old();g.fillStyle=L.dark;if(a>=1)g.fillRect(0,0,W,H);else{g.fillStyle=`rgba(20,10,22,${.5*a})`;g.fillRect(0,0,W,H);g.fillStyle=L.dark;g.beginPath();const M=Math.hypot(W,H);for(let i=0;i<26;i++){const q=out(P(a,R(i)*.4,.6)),x=R(i*3)*W,y=R(i*5)*H,r=q*M*(.14+R(i*7)*.16);if(r<=0)continue;for(let k=0;k<=24;k++){const an=k/24*6.283,rr=r*(1+.12*Math.sin(an*5+i)+.07*Math.sin(an*9+i*2));g[k?'lineTo':'moveTo'](x+Math.cos(an)*rr,y+Math.sin(an)*rr);}}g.fill();if(a>.75){g.globalAlpha=(a-.75)*4;g.fillRect(0,0,W,H);}}},
 iris(p,L){const M=Math.hypot(W,H)*(L.hole==='ume'?.68:1.02),c=P(p,0,.46),o=P(p,.54,.46);if(p<.5)old();g.fillStyle=L.dark;const r=p<.5?M*(1-out(c)):M*inn(o);hole(L,W/2,H/2,r);if(r>4&&r<M*.9){g.save();g.strokeStyle=L.bits[0];g.globalAlpha=.8;g.lineWidth=3;g.restore();}for(let i=0;i<10;i++){const u=P(p,.4,.35);if(u>0&&u<1){const a=i*.6283+u;bit(L,W/2+Math.cos(a)*u*Math.min(W,H)*.36,H/2+Math.sin(a)*u*Math.min(W,H)*.36,11*(1-u)+2,a*2,L.bits[i%3]);}}},
 house(p,L){const q=io(p),w=W/2;for(const k of [-1,1]){g.save();g.beginPath();g.rect(k<0?-w*q:w+w*q,0,w,H);g.clip();g.translate(k*w*q,0);old();g.fillStyle='rgba(30,16,8,.18)';g.fillRect(0,0,W,H);g.restore();g.fillStyle=L===LOOK.wa?'#3a1c14':'#8a5a2b';const e=k<0?w-w*q-9:w+w*q;g.fillRect(e,0,9,H);}},
 sleep(p){const n=P(p,0,.22),d=P(p,.62,.2),f=1-P(p,.84,.16);if(n<1)old();g.globalAlpha=n*f;const q=g.createLinearGradient(0,0,0,H);const mix=(a,b)=>{const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),x=h(a),y=h(b);return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*d)).join()})`;};q.addColorStop(0,mix('#0a1030','#7fc4f0'));q.addColorStop(.6,mix('#22336a','#ffd9a0'));q.addColorStop(1,mix('#3a4a86','#fff0cc'));g.fillStyle=q;g.fillRect(0,0,W,H);const m=Math.min(W,H);g.fillStyle='#fff';for(let i=0;i<50;i++){g.globalAlpha=n*f*(1-d)*(.4+.6*Math.abs(Math.sin(p*12+i)));g.fillRect(R(i)*W,R(i*3)*H*.75,2,2);}
  const arc=(u,c,gl)=>{const x=W*(.12+.76*u),y=H*(.62-.42*Math.sin(u*3.14)),r=m*.09;g.save();g.shadowColor=gl;g.shadowBlur=40;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore();};if(d<1){g.globalAlpha=n*f*(1-d);arc(P(p,.05,.62),'#fff6d0','#cfe0ff');[0,1,2].forEach(i=>{const u=P(p,.2+i*.12,.3);if(u>0&&u<1){g.globalAlpha=n*(1-u)*(1-d);txt(LOOK.book,'Z',W*.5+i*26+u*30,H*.66-u*70,20+i*9,'#fff');}});}if(d>0){g.globalAlpha=d*f;const r=m*.13,y=H*(1.05-.35*d);g.save();g.shadowColor='#ffb84a';g.shadowBlur=60;g.fillStyle='#ffcf5a';g.beginPath();g.arc(W/2,y,r,0,7);g.fill();g.restore();}}};
function sil(im){const c=document.createElement('canvas'),k=Math.min(1,500/(im.naturalHeight||im.height));c.width=Math.max(1,(im.naturalWidth||im.width)*k);c.height=Math.max(1,(im.naturalHeight||im.height)*k);const q=c.getContext('2d');q.drawImage(im,0,0,c.width,c.height);q.globalCompositeOperation='source-in';q.fillStyle='#000';q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='source-over';return c;}
document.addEventListener('visibilitychange',()=>{if(document.hidden)end();});addEventListener('resize',()=>{if(cur&&(Math.abs(innerWidth-W)>40||Math.abs(innerHeight-H)>120))end();});
// ---------- 接到遊戲的切換點 ----------
const COL={fire:'#c8381e',water:'#1f6fc8',wood:'#2f8a4a',lightning:'#8a5ae0',earth:'#b8742a'};
const s0=startLevel,w0=showWorld,m0=mazeEnter,x0=mazeExit,r0=roomEnter,e0=roomExit,f0=finish;
startLevel=function(i){let k=null,o={lv:i};try{const L=LEVELS[i];if(L&&!L.net){const again=i===lastLv&&!inWorld;
   if(i>=NCH||again){k='slash';if(i>=NCH&&onJ9())o={};}
   else{const b=L.e&&L.e.find(e=>isBoss({kind:e[3]}));o.sub='第 '+lvName(i)+' 關';o.name=L.name;k=b?'boss':'door';}}}catch(e){k=null;}
 if(k)start(k,o);const r=s0.apply(this,arguments);lastLv=i;won=null;
 if(cur&&cur.o===o&&k!=='slash')try{const us=units.map(artOf),b=units.find(isBoss);o.wait=()=>us.every(a=>!PICS[a]||picOK(a));if(k==='boss'&&b){const a=artOf(b);o.name=(FOE[b.kind]||{}).hero||o.name;o.col=COL[b.type];o.img=()=>picOK(a);}}catch(e){}
 return r;};
finish=function(w){won=!!w;return f0.apply(this,arguments);};
showWorld=function(){let k=null;try{const st=document.getElementById('eStory');if(!inWorld&&!(LV&&LV.net)){if(st&&st.style.display!=='none'&&st.offsetParent!==null)k='iris';else if(typeof LV!=='undefined'&&LV&&typeof lv!=='undefined')k=won===true?'win':won===false?'lose':'iris';}}catch(e){}
 if(k)start(k,k==='iris'?{}:{lv:lastLv});won=null;return w0.apply(this,arguments);};
mazeEnter=function(i){start('iris',{lv:+(MAZES[i]&&MAZES[i].id||'m1').slice(1)>=5?25:0});return m0.apply(this,arguments);};
mazeExit=function(){if(mz&&inWorld)start('iris',{});return x0.apply(this,arguments);};
roomEnter=function(){start('house',{});return r0.apply(this,arguments);};
roomExit=function(){if(room&&inWorld)start('house',{});return e0.apply(this,arguments);};
const tm=document.getElementById('bToMap');if(tm)tm.onclick=()=>showWorld();
window.TRANS={start,end,get on(){return !!cur;},demo(k,p,o={}){layer();W=innerWidth;H=innerHeight;D=1;cv.width=W;cv.height=H;snap();cur={kind:k,o,L:look(o),t:p*DUR[k],d:DUR[k]};cv.style.display='block';paint();cur.dog=0;}};
})();
