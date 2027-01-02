// 童話勇者＋：村民真的會在島上生活（2027-01-01 老師要求）。取代 index.html 的 wanderStep。
// 固定不動：攤販、小遊戲負責人、石碑佛像看板這類（規則在 stay()，特例寫 STAY／ROAM）。其他人會挑目的地走過去：閒逛、找人聊天、回家（進屋一下再出來）。
// 有委託的人只在自己附近走（RAD），免得玩家找不到。玩家點了他或站到旁邊，他會停下來面向玩家；玩家正要走的路會讓開。
// w.x,w.y＝邏輯格子（點選、擋路用），w.dx,w.dy＝畫面位置（等速前進）。w.md：idle／walk／chat／in（在屋裡）。測試：?live=0 關掉，LIVE.dump() 看狀態。
(()=>{'use strict';
if(/[?&]live=0/.test(location.search)||typeof BOOK==='undefined'||!BOOK)return;
const STAY=/^(port_|fw_|os_(sign|shateki|pingpong|manju|milk|bandai|massage)$|j9_sakurasign|j_karegi|j_peach|jizo|j_kame|j_tai|x_stele|x_fo|x_guanyin|x_ling|x_sealm|d_mirror|d_pot4|b_tadpole|minnow|npc_seagrandma|b_perch|b_owl|b_dormouse|c_hold|c_mute|c_jinn|d_bros|b_cheshire|b_smile)/,
 ROAM=/^(pun_|x_tang|bajie|shaseng|x_horse|x_tudi|x_gold|x_mk|thumb|b_swan|rabbit|b_wduck|d_dog6|d_cat6|d_girl4|dog|x_rabbit|os_kid|hansel)/,
 KID=/^(v_boy|v_bao|v_girl|x_mk|x_gold|dog|j_boy|j9_snowkid|npc_islandkid|os_kid|hansel|x_hong|b_ratbake|rabbit|x_rabbit|d_girl4|d_fgirl|x_yaob|b_wduck|b_turkeykid)/,
 OLD=/^(grandma|tongbei|x_gao|x_chen|x_tudi|b_oldduck|cobbler|v_mason|c_camel|x_ox|j9_baasan|j_baasan|npc_captain|b_mole|pun_pian)/,
 DULL=/lamp|nimbus|carpet|perch|duck|hay|shroom|well|flag|page|note|coral|shell|lava|rose|spine|tree|dew|stele|nest/,
 /* 台詞就說自己不會動的人（站崗、排隊、躺著曬太陽、泡湯、冰住、生鏽） */
 HOLD=/老猴|^蝦兵|退休蝦兵|號王子|站著的騎士|生鏽的騎士|番台|喝咖啡牛奶/,HSAY=/在站崗|只會站崗|動不了|我躺在|泡在(溫泉|湯)|走不動/,
 SELL=/老闆|攤|賣|師傅|小販|店|裁判|司儀|畫|博士|團長/;
const hyp=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),K=(x,y)=>x+','+y,R=Math.random,ri=(a,b)=>a+R()*(b-a),any=L=>L[Math.floor(R()*L.length)];
const isNight=()=>!!(window.MOOD&&MOOD.night());
let DEC_=null,decFor=null;
const decs=()=>{if(decFor!==wander){decFor=wander;DEC_=objects().filter(o=>o.kind==='j9d'&&typeof J9DI!=='undefined'&&J9DI[o.art]&&!DULL.test(o.art));}return DEC_;};
const stay=w=>{const a=String(w.art);if(a==='d_clockm'||a==='x_tudi'&&BOOK===5&&(save.x7i||1)===6||STAY.test(a)||HOLD.test(w.name)||HSAY.test((w.say||[]).join()))return true;if(ROAM.test(a))return false;if(!w.act)return false;if(SELL.test(w.name))return true;return decs().some(o=>hyp(o,w)<=3);};
const init=(w,now)=>{w.lv=1;w.stay=stay(w);w.rad=w.act||w.quest||w.fx?8:14;const a=String(w.art);w.sp=KID.test(a)?ri(1.9,2.4):OLD.test(a)?ri(.75,.95):ri(1.1,1.45);w.md='idle';w.t=now+ri(300,7000);w.face=R()<.5?1:-1;w.fs=w.face;w.rt=[];w.wt=0;w.ph=R()*9;};
/* ---- 聊天（短句，一人一句） ---- */
const TALK_=[['吃飽沒？','剛吃飽！'],['今天好熱','心靜自然涼'],['你瘦了！','是衣服變大'],['要去哪？','隨便走走'],['早安！','已經下午了'],['借我十塊','我先走了'],['你看那朵雲','像雞腿'],['好久不見','我們剛剛才見'],['小紅帽來了','快點裝忙'],['最近好嗎？','還在呼吸'],['聽說有魔王','先吃飯再說'],['你走好快','在躲我老婆'],['作業寫完沒','別提了'],['好想放假','你有上班嗎'],['剛剛那是誰','就那個誰'],['天氣真好','適合睡覺'],['腳好痠','才走三步'],['你擋到我了','路是大家的'],['要不要比賽','我認輸'],['小聲一點','我沒說話'],['等我一下','你慢慢來'],['晚餐吃什麼','隨便'],['隨便是什麼','就是都不要']],
 NTALK=[['還不睡？','你也沒睡'],['月亮好圓','像大餅'],['有聲音…','是我肚子'],['我怕黑','那牽手'],['明天見','已經明天了'],['好睏','那回家啊']],
 SOLO=['♪','好舒服','去哪好呢','咦？','嗯…','有點餓','今天運氣不錯'],KSOLO=['衝啊！','等等我！','哇！','呀呼！'];
/* ---- 找路：只走自己島上的地面 ---- */
const fixed=()=>{const s=new Set();for(const o of objects())if(o.kind!=='walker'||o.stay||o.port!==undefined)s.add(K(o.x,o.y));return s;};
let FX_=null,fxT=-1e9;const fx0=now=>{if(now-fxT>900){fxT=now;FX_=fixed();}return FX_;};
const okT=(x,y)=>walkable(x,y)&&!'=Bbcdjklno'.includes(tile(x,y));
function reach(w,now){const F=fx0(now),m=new Map([[K(w.x,w.y),null]]),q=[[w.x,w.y]],o=R()<.5?DIRS:[...DIRS].reverse();for(let i=0;i<q.length&&i<520;i++){const [x,y]=q[i];for(const [a,b] of o){const X=x+a,Y=y+b,k=K(X,Y);if(m.has(k)||Math.abs(X-w.ox)+Math.abs(Y-w.oy)>w.rad+2||!okT(X,Y)||F.has(k)||(X===P0.x&&Y===P0.y)||(fogOn()&&!fogSeen(X,Y)))continue;m.set(k,[x,y]);q.push([X,Y]);}}return{m,q};}
const back=(m,x,y)=>{const p=[];let c=[x,y];while(c){p.unshift(c);c=m.get(K(c[0],c[1]));}p.shift();return p;};
/* 站的地方不要被房子、樹擋住 */
const hid=(x,y)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i+j>0&&Math.abs(i-j)<2){const t=tile(x+i,y+j);if(t==='H'||i+j<3&&'TSAR'.includes(t))return true;if(i+j<3&&typeof X7C!=='undefined'&&X7C&&X7C.solid&&X7C.solid.has(K(x+i,y+j)))return true;}return false;};
const go=(w,p,f)=>{w.rt=p;w.md='walk';w.end=f||null;w.wt=0;};
const rest=(w,now,a=2500,b=9000)=>{w.md='idle';w.rt=[];w.end=null;w.t=now+(KID.test(String(w.art))?ri(a*.5,b*.5):ri(a,b));};
const sayB=(w,t,now,ms=2300)=>{w.bt=t;w.b0=now;w.b1=now+ms;};
function chat(w,o,now){const p=any(isNight()&&R()<.6?NTALK:TALK_);for(const [u,v,s] of [[w,o,0],[o,w,1]]){if(!u.stay){u.md='chat';u.t=now+ri(5200,6400);u.rt=[];}u.face=(v.x-v.y)>(u.x-u.y)?1:-1;u.bt=p[s];u.b0=now+300+s*2300;u.b1=u.b0+2200;u.cd=now+22000;}}
function plan(w,now){const {m,q}=reach(w,now);if(q.length<5)return rest(w,now,6000,12000);const n=isNight(),r=R();
 /* 找人聊天 */
 if(r<.34){const L=walkers().filter(o=>o!==w&&o.lv&&!o.hide&&(o.md==='idle'||o.stay)&&!(o.cd>now)&&(!o.when||o.when())&&!/^(port_|fw_|jizo|os_sign|j9_sak|j_kar|j_pea|x_ste)/.test(o.art)&&hyp(o,w)<w.rad*1.6);for(let i=0;i<4&&L.length;i++){const o=L.splice(Math.floor(R()*L.length),1)[0];for(const s of R()<.5?[1,-1]:[-1,1]){const x=o.x+s,y=o.y-s;if(!m.has(K(x,y))||(x===w.x&&y===w.y)||hid(x,y))continue;if(!o.stay){o.t=Math.max(o.t,now+9000);}return go(w,back(m,x,y),t=>{if(Math.abs(o.x-w.x)===1&&Math.abs(o.y-w.y)===1&&(o.md==='idle'||o.stay)&&!o.hide&&!(o.cd>t))chat(w,o,t);else rest(w,t);});}}}
 /* 回家一下 */
 if(!w.act&&!w.quest&&!w.fx&&r<(n?.78:.5)){const H=HOUSES.filter(h=>hyp(h,w)<w.rad*1.5);for(let i=0;i<3&&H.length;i++){const h=H.splice(Math.floor(R()*H.length),1)[0];for(const [a,b] of [[0,1],[1,0]]){const x=h.x+a,y=h.y+b;if(m.has(K(x,y)))return go(w,back(m,x,y),t=>{w.md='in';w.hs=h;w.t=t+(isNight()?ri(20000,45000):ri(7000,16000));w.fd=1;});}}}
 /* 閒逛：喜歡走到路上、走遠一點 */
 let best=null,bs=-1;for(let i=0;i<26;i++){const [x,y]=any(q),d=Math.abs(x-w.x)+Math.abs(y-w.y);if(d<3||hid(x,y)||narrowAt(x,y)||crowded(w,x,y))continue;const s=R()*5+Math.min(d,10)*.5+(tile(x,y)==='-'?2:0);if(s>bs){bs=s;best=[x,y];}}
 if(!best)return rest(w,now,2000,5000);if(R()<.22)sayB(w,any(KID.test(w.art)?KSOLO:SOLO),now+ri(200,1500),1700);go(w,back(m,...best));}
/* ---- 每一格畫面 ---- */
let last=0,planAt=0;
const LIVE=window.LIVE={mv:0,hid:0,stay,dump:()=>walkers().filter(w=>w.lv).map(w=>[w.name,w.stay?'固定':w.md,w.x,w.y,w.ox,w.oy,w.rt.length])};
wanderStep=function(now){const dt=Math.min(.12,(now-last)/1000);last=now;if(mz||room){LIVE.mv=0;return;}
 const W=walkers(),goal=path.length?path[path.length-1]:null,_g=goal&&(lastGoal=goal),pk=path.length?new Set(path.map(p=>K(p[0],p[1]))):null;let mv=0,hd=0,planned=false;
 for(const w of W){if(!w.lv)init(w,now);if(w.fs!==w.face)w.fs+=Math.sign(w.face-w.fs)*Math.min(Math.abs(w.face-w.fs),dt*9);if(w.stay)continue;
  if(Math.abs(w.x-P0.x)+Math.abs(w.y-P0.y)>34||(w.when&&!w.when()))continue;   // 太遠的先不動，省電
  /* 先把這一步走完 */
  const ex=w.x-w.dx,ey=w.y-w.dy,L=Math.hypot(ex,ey);w.go=0;
  if(L>.001){const s=w.sp*dt;if(s>=L){w.dx=w.x;w.dy=w.y;}else{w.dx+=ex/L*s;w.dy+=ey/L*s;}const d=ex-ey;if(Math.abs(d)>.02)w.face=d>0?1:-1;w.go=1;w.ph+=dt*w.sp*5.2;mv=1;if(s<L)continue;}
  if(w.md==='in'){if(w.hide){hd++;if(now>w.t&&!(P0.x===w.x&&P0.y===w.y)&&!W.some(o=>o!==w&&!o.hide&&o.x===w.x&&o.y===w.y)&&!(pk&&pk.has(K(w.x,w.y)))){w.hide=0;hd--;w.md='out';}}else{w.fd=Math.max(0,w.fd-dt*1.8);mv=1;if(w.fd<=0){w.hide=1;hd++;}}continue;}
  if(w.md==='out'){w.fd=Math.min(1,w.fd+dt*1.8);mv=1;if(w.fd>=1)rest(w,now,500,1800);continue;}
  const near=Math.max(Math.abs(w.x-P0.x),Math.abs(w.y-P0.y))<=1,nar=near&&narrowAt(w.x,w.y);
  /* 玩家要找他：停下來，看著玩家 */
  if(goal&&goal[0]===w.x&&goal[1]===w.y)continue;
  if(near&&talking){w.face=(P0.x-P0.y)>=(w.x-w.y)?1:-1;continue;}
  if(near&&!nar&&!path.length&&w.md!=='chat'){if(!w.lk)w.lk=now;if(now-w.lk<6000){const d=(P0.x-P0.y)-(w.x-w.y);if(d)w.face=d>0?1:-1;continue;}}else if(!near)w.lk=0;
  if(w.md==='walk'){const n=w.rt[0];if(!n){const f=w.end;w.end=null;rest(w,now);if(f)f(now);continue;}
   if(now<w.hw)continue;const [x,y]=n;
   if((pk&&pk.has(K(x,y)))||(x===P0.x&&y===P0.y)||!okT(x,y)||objAt(x,y)){w.hw=now+ri(350,800);if(++w.wt>4)rest(w,now,400,1500);continue;}
   /* 前面是一格寬的窄路：玩家在附近就先讓，不要進去對撞 */
   if(narrowAt(x,y)&&!narrowAt(w.x,w.y)&&Math.abs(x-P0.x)+Math.abs(y-P0.y)<9){rest(w,now,900,2600);continue;}
   w.wt=0;w.rt.shift();w.x=x;w.y=y;mv=1;continue;}
  if(now<w.t)continue;
  if(planned||now-planAt<120)continue;planned=true;planAt=now;plan(w,now);}
 LIVE.mv=mv;LIVE.hid=hd;};
/* 擋在路上的路人：找路時當作可以錯身，走到那格就和他換位置。點他本人還是會說話 */
const soft=o=>o&&o.kind==='walker'&&o.lv&&!o.stay&&!mz&&!room;
let lastGoal=null;
{const r0=route;route=function(tx,ty){const p=r0(tx,ty);if(p||mz||room)return p;
  const ob=objAt;objAt=function(x,y){const o=ob(x,y);return soft(o)&&!(x===tx&&y===ty)?null:o;};try{return r0(tx,ty);}finally{objAt=ob;}};
 const s0=stepTo;stepTo=function(x,y){const o=objAt(x,y);
  if(soft(o)&&(path.length||(!(lastGoal&&lastGoal[0]===x&&lastGoal[1]===y)&&narrowAt(x,y)))){o.x=P0.x;o.y=P0.y;o.rt=[];o.end=null;o.md='idle';o.t=performance.now()+400;sayB(o,'借過借過',performance.now(),1100);}
  return s0.apply(this,arguments);};}
/* 在屋裡的人先不出現 */
{const o0=objects;objects=function(){const L=o0();return LIVE.hid&&!mz&&!room?L.filter(o=>!(o.kind==='walker'&&o.hide)):L;};}
/* ---- 走路的樣子：一步一步、左右搖、轉身翻面 ---- */
{const f0=folkPic;folkPic=function(o,cx,cy,h){if(!o.lv||room||mz)return f0(o,cx,cy,h);h*=npcK(o.art);const t=performance.now(),s=Math.sin(o.ph||0),q=o.fs===undefined?o.face||1:o.fs,sq=Math.max(.12,Math.abs(q)),f=q<0?-1:1;
  ctx.save();ctx.translate(cx,cy-(o.go?Math.abs(s)*h*.09:0));if(!calm)ctx.rotate(o.go?s*.075:Math.sin(t/900+o.n)*.012);
  let a=ctx.globalAlpha;if(o.md==='in'||o.md==='out'){ctx.globalAlpha=a*o.fd;ctx.translate(0,-(1-o.fd)*h*.25);ctx.scale(.75+.25*o.fd,.75+.25*o.fd);}
  ctx.scale(sq,1);pic(o.art,'#c98f6a',0,0,h,f);ctx.restore();};}
/* ---- 頭上的對話泡泡：畫在天色後面，晚上也看得清楚 ---- */
if(window.MOOD){const h0=MOOD.high;MOOD.high=function(now,W,H,h,v){h0.call(MOOD,now,W,H,h,v);if(talking)return;ctx.save();const z=Math.round(Math.max(13,Math.min(20,h*.27)));ctx.font=`800 ${z}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const w of walkers()){if(!w.bt||now<w.b0||now>w.b1||w.hide||(fogOn()&&!fogSeen(w.x,w.y))||(w.when&&!w.when()))continue;const [x,y0]=wpos(w.dx,w.dy);if(x<-60||x>W+60||y0<0||y0>H+h*2)continue;const k=Math.min(1,(now-w.b0)/160,(w.b1-now)/160),tw=ctx.measureText(w.bt).width+z*1.1,th=z*1.75,y=y0-h*(j9SQMark(w)?2.55:2.1)*(npcK(w.art)>1?1:.9);
   ctx.globalAlpha=k;ctx.fillStyle='rgba(60,36,16,.28)';ctx.beginPath();ctx.roundRect(x-tw/2+2,y-th/2+3,tw,th,th*.45);ctx.fill();ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.roundRect(x-tw/2,y-th/2,tw,th,th*.45);ctx.moveTo(x-z*.4,y+th/2-1);ctx.lineTo(x+z*.4,y+th/2-1);ctx.lineTo(x,y+th/2+z*.5);ctx.fill();ctx.fillStyle='#5a3a22';ctx.fillText(w.bt,x,y+1);}
  ctx.restore();};}
})();
