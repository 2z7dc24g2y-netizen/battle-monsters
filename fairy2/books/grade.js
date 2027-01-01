// 童話勇者＋：電影色調（2027-01-01 老師要求）。要放在 paper.js、moves*.js 後面載入。
// 戰鬥：地板的光影直接烤進棋盤快取（bcRender 完成後蓋一次），平常每一格畫面不用多算；遠景縮小再放大＝景深模糊；人物不調暗，所以會從場景裡跳出來。
// 大地圖：地面畫完、人物樹木之前蓋一層薄暗色（MOOD.low 後面），四周用 DOM 壓暗。
// 色調在 LOOK：s＝暗部顏色、k＝主光顏色、a＝整體多暗。冒險手冊可以切「色調：電影／明亮」，記在 localStorage fairy2.film。
(()=>{'use strict';
if(!window.BOOK&&typeof BOOK==='undefined')return;
let on=true;try{on=localStorage.getItem('fairy2.film')!=='0';}catch(e){}
const L=(s,k,a=.5)=>({s,k,a}),
 ICE=L([10,34,70],[206,230,255],.46),
 LOOK={1:L([8,30,46],[255,198,118]),2:L([14,26,62],[255,208,148]),3:L([38,16,48],[255,176,84]),4:L([10,30,40],[255,188,106]),6:L([32,14,44],[255,182,112]),
  '5-1':L([8,38,46],[255,212,140]),'5-2':L([8,34,42],[226,236,190]),'5-3':L([26,22,42],[255,186,96]),'5-4':L([20,16,62],[255,168,92],.54),'5-5':ICE,'5-6':L([52,10,12],[255,134,54],.5),'5-7':L([14,18,66],[186,206,255],.5),
  '2-4':L([12,24,58],[255,198,110]),'3-2':L([6,36,62],[190,240,240]),'4-4':ICE};
const night=()=>!!(window.MOOD&&MOOD.night()),look=()=>{const b=(typeof LV!=='undefined'&&LV&&LV.snow)?ICE:LOOK[BOOK+'-'+(save.x7i||1)]||LOOK[BOOK]||LOOK[1];return night()?{s:b.s.map((v,i)=>Math.round(v*.72+[6,8,26][i]*.5)),k:b.k,a:Math.min(.64,b.a+.07)}:b;};
const C=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
/* ---- 棋盤：光從左上照進來，中間亮、外圈沉下去 ---- */
const mid=()=>{const X=[wx(0,0),wx(COLS,0),wx(COLS,ROWS),wx(0,ROWS)],Y=[wy(0,0),wy(COLS,0),wy(COLS,ROWS),wy(0,ROWS)],a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y);return[(a+b)/2,(c+d)/2,(b-a)/2,(d-c)/2];};
const tint=(q,u)=>{const m=Math.max(...q.s),e=q.s.map(v=>46+v/m*82);return e.map(v=>Math.round(255+(v-255)*Math.min(1,u)));},T_=c=>`rgb(${c.map(v=>Math.round(v)).join()})`;   // 相乘用的顏色：u＝多暗
function light(g,ox,oy,w,h){const q=look(),[mx,my,rw,rh]=mid(),R=Math.max(rw,rh*1.7)*1.02,cx=mx-ox-rw*.08,cy=my-oy-rh*.1,f=()=>g.fillRect(-cx,-cy/.66,w,h/.66),a=q.a*1.25;
  g.save();g.translate(cx,cy);g.scale(1,.66);
  const r=g.createRadialGradient(0,0,0,0,0,R);r.addColorStop(0,T_(tint(q,a*.2)));r.addColorStop(.36,T_(tint(q,a*.46)));r.addColorStop(.7,T_(tint(q,a*.95)));r.addColorStop(1,T_(tint(q,a*1.4)));
  g.globalCompositeOperation='multiply';g.fillStyle=r;f();
  const k=g.createRadialGradient(-rw*.16,-rh*.1,0,-rw*.16,-rh*.1,R*.8);k.addColorStop(0,C(q.k,.62));k.addColorStop(1,C(q.s.map(v=>v+40),.3));g.globalCompositeOperation='soft-light';g.fillStyle=k;f();
  g.restore();}
const r0=bcRender,MA=mk(1,1);bcRender=function(W,H){r0(W,H);if(!on)return;const c=BC.c,g=c.getContext('2d'),m=MA.getContext('2d');
  if(MA.width!==c.width||MA.height!==c.height){MA.width=c.width;MA.height=c.height;}else m.clearRect(0,0,c.width,c.height);m.drawImage(c,0,0);   // 先留一份形狀，蓋完光影再裁回來
  g.save();g.setTransform(dpr,0,0,dpr,0,0);light(g,BC.x,BC.y,BC.w,BC.h);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.drawImage(MA,0,0);g.restore();if(ang===angT)MA.width=MA.height=1;};
/* 開戰拼地板時，底板是直接畫的，也要一起變暗 */
const e0=drawBoardEdge;drawBoardEdge=function(){e0();if(!on||ctx===BC.c.getContext('2d'))return;const q=look(),p=[[0,0],[COLS,0],[COLS,ROWS],[0,ROWS]].map(([x,y])=>[wx(x,y)-camX,wy(x,y)-camY]),x=p.map(v=>v[0]),y=p.map(v=>v[1]),n=x.indexOf(Math.min(...x)),m=x.indexOf(Math.max(...x)),t=y.indexOf(Math.min(...y)),b=y.indexOf(Math.max(...y));P(C(q.s.map(v=>v*.6),q.a*.8),[p[n],p[t],p[m],[p[m][0],p[m][1]+32],[p[b][0],p[b][1]+32],[p[n][0],p[n][1]+32]]);};
/* 岩石、樹這些擺設也跟著場景壓暗（每張圖只調一次）；人物、陷阱、寶箱保持原本的亮度 */
let PL=0;const pr0=prop,p0=drawPillar,TN={};
const toned=k=>{const i=picOK(k);if(!i)return null;const t=TN[k];if(t&&t.src===i)return t.k;const w=i.naturalWidth,h=i.naturalHeight;if(!w)return null;const c=mk(w,h),g=c.getContext('2d'),n=k+'~film';try{g.drawImage(i,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle=T_(tint(look(),.42));g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(i,0,0,w,h);}catch(e){return null;}c.complete=true;c.naturalWidth=w;c.naturalHeight=h;c.src=i.src;PICS[n]={h:PICS[k].h,src:PICS[k].src,img:c};TN[k]={src:i,k:n};return n;};
prop=function(k,...a){if(PL&&on){const n=toned(k);if(n)return pr0(n,...a);}return pr0(k,...a);};
drawPillar=function(x,y){PL=1;try{return p0(x,y);}finally{PL=0;}};
/* ---- 遠景：景深模糊＋壓暗（小畫布放大，比原本的大圖省） ---- */
const B={k:'',c:null},s0=drawSky;
const sky=(g,W,H,mul)=>{const q=look(),v=g.createLinearGradient(0,0,0,H);
  if(mul){v.addColorStop(0,T_(tint(q,q.a*1.05)));v.addColorStop(.35,T_(tint(q,q.a*1.45)));v.addColorStop(1,T_(tint(q,q.a*2.1).map(x=>x*.72)));g.globalCompositeOperation='multiply';}
  else{const d=q.s.map(x=>x*.6);v.addColorStop(0,C(d,q.a*.5));v.addColorStop(.35,C(d,q.a*.8));v.addColorStop(1,C(d,Math.min(.9,q.a*1.5)));}
  g.fillStyle=v;g.fillRect(0,0,W,H);const r=g.createRadialGradient(W*.2,0,0,W*.2,0,Math.max(W,H)*.62);r.addColorStop(0,C(q.k,.5));r.addColorStop(1,C(q.k,0));g.globalCompositeOperation=mul?'soft-light':'source-over';if(!mul)g.globalAlpha=.5;g.fillStyle=r;g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over';};
drawSky=function(now,W,H){if(!on)return s0(now,W,H);const i=window.X7BG&&X7BG();
  if(!i){s0(now,W,H);const k='d'+[W,H,night()].join();if(B.k!==k){B.k=k;B.c=mk(64,64);const g=B.c.getContext('2d');g.scale(64/W,64/H);sky(g,W,H);}ctx.drawImage(B.c,0,0,W,H);return;}
  const k=[W,H,dpr,i.src,night(),LV.snow?1:0].join();if(B.k!==k){B.k=k;const s=Math.min(1,300/Math.max(W,H)),c=B.c=mk(Math.ceil(W*s),Math.ceil(H*s)),g=c.getContext('2d',{alpha:false}),q=Math.max(c.width/i.naturalWidth,c.height/i.naturalHeight),w=i.naturalWidth*q,h=i.naturalHeight*q,t=mk(Math.ceil(w/2),Math.ceil(h/2));
    t.getContext('2d').drawImage(i,0,0,t.width,t.height);g.imageSmoothingQuality='high';g.drawImage(t,(c.width-w)/2,(c.height-h)/2,w,h);sky(g,c.width,c.height,1);const F=mk(Math.ceil(W*dpr),Math.ceil(H*dpr)),f=F.getContext('2d',{alpha:false});f.imageSmoothingQuality='high';f.drawImage(c,0,0,F.width,F.height);B.c=F;}
  ctx.drawImage(B.c,0,0,W,H);};
/* ---- 最上層：斜斜的光、四個角壓暗 ---- */
const V=document.getElementById('vign'),V0=V&&V.style.background,wv=document.createElement('div');wv.id='filmW';wv.style.cssText='position:absolute;inset:0;pointer-events:none';
{const w=document.querySelector('#eWorld canvas');if(w)w.after(wv);}
const css=(q0,d,q={k:q0.k,s:q0.s.map(v=>Math.round(v*.5))})=>`linear-gradient(118deg,${C(q.k,.17*d)} 0%,${C(q.k,.03)} 13%,${C(q.k,.12*d)} 19%,${C(q.k,0)} 27%,${C(q.k,.07*d)} 33%,${C(q.k,0)} 44%),radial-gradient(ellipse 78% 70% at 48% 46%,${C(q.s,0)} 52%,${C(q.s,.34*d)} 80%,${C(q.s,.72*d)} 108%)`;
let vk='';const paint=()=>{const q=look(),k=on+JSON.stringify(q);if(k===vk)return;vk=k;if(V)V.style.background=on?css(q,1):V0||'';wv.style.background=on?css(q,.72):'none';if(typeof BC!=='undefined'){BC.k='';SCN.k='';B.k='';}};
setInterval(()=>{if(!document.hidden)paint();},1500);paint();
/* ---- 大地圖：地面壓低一點，樹和人就立體了 ---- */
if(window.MOOD){const l0=MOOD.low;MOOD.low=function(now,W,H,h,v,tall){if(on){const q=look();if(!night()){ctx.globalCompositeOperation='multiply';ctx.fillStyle=T_(tint(q,.34).map((v,i)=>v*[1,.97,.9][i]));ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';}}return l0.call(MOOD,now,W,H,h,v,tall);};}
/* ---- 手冊的開關 ---- */
{const f=document.getElementById('hbFx');if(f){const b=f.cloneNode();b.id='hbFilm';b.style.marginLeft='8px';const t=()=>b.textContent='色調：'+(on?'電影':'明亮');t();b.onclick=()=>{on=!on;try{localStorage.setItem('fairy2.film',on?'1':'0');}catch(e){}t();paint();};f.after(b);}}
window.GRADE={get on(){return on;},look};
})();
