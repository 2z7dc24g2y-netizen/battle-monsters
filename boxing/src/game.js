'use strict';
// ---------- 狀態
let G=null,scr='home',fx=[],pops=[],shake=0,stop=0,slow=0,flash=0,inv=0,clockT=0,queued=null,cam={z:1,x:360,y:-260,t:1,tx:360,ty:-260};
const ME={n:'挑戰者',gear:['#ff5a52','#9c0a1a'],shirt:'#cdd2d9',pants:'#aeb5c0',glove:'#fdfaf2',trim:'#d6a93c',petal:['#ff8cbf','#ffd6e8'],tail:'#ff5a52'};
const DUR={jab:.3,heavy:.5,duck:.58,back:.54,special:1.35,rush:2.05,heal:1.05,time:1.05},HIT={jab:.1,heavy:.22,special:.86,heal:.5,time:.5};
const F=(o,side,hp)=>({o,side,st:'idle',t:0,d:0,hp,max:hp,p:null,h:[[],[]],hurt:0,k:'',done:0,next:1.1,rot:0,hv:0});
function dress(){const l=LOOK[save.look];Object.assign(ME,{gear:l.gear,petal:l.petal,trim:l.trim,tail:l.tail,deco:l.deco,hd:'h_me'+(save.look||'')});const t=TRAIL[save.trail].c;BL[0]=t?t[0]:'#0c56ff';BL[1]=t?t[1]:'#7ce6ff'}
let A=F(ME,1,100),B=F(FO[0],-1,100);
const lv=k=>save.st[k],mhp=()=>100+lv('vit')*10;
function set(f,st,d=0,k=''){f.st=st;f.t=0;f.d=d;f.k=k;f.done=0;f.e=(f.e||0)+1}
const calm=()=>{shake=stop=slow=flash=inv=acc=0;cam={z:1,x:360,y:-260,t:1,tx:360,ty:-260};fx=[];pops=[];sps=[];queued=null};
function foe(i,m){const o={...FO[i]};if(o.mirror)Object.assign(o,{deco:ME.deco});if(m=='fast')o.tel*=.8;if(m=='dark')o.dark=1;if(m=='tiny'){o.z=.66;o.tel*=.88}return o}
// mode：career 生涯、daily 每日、endless 無盡、train 打靶
function start(mode,i=0,x={}){au();calm();dress();const m=x.mod,o=foe(i,m),k=mode=='endless'?.42+x.n*.045:x.ease?.92:1;if(x.ease)o.tel*=1.14;if(mode=='endless'){o.lives=1;o.atk=9+x.n*1.1;o.tel=Math.max(.46,o.tel*(1-x.n*.012))}
 G={mode,i,x,time:mode=='train'?45:o.lives>2?180:o.lives?140:99,all:0,en:0,combo:0,max:0,dodge:0,perfect:0,counter:0,read:0,score:0,ok:0,miss:0,hits:0,phase:'intro',pt:0,blk:0,q:[],fast:0,life:1,down:0,mash:0,cnt:0,ups:0,froze:0,tut:mode=='career'&&i==0&&!save.tut?0:-1,tn:0,rushN:0};
 A=F(ME,1,mhp());if(x.hp)A.hp=x.hp;B=F(o,-1,Math.round(o.hp*k));rest(A);rest(B);amb=[];
 img(ME.hd);img(o.hd);img('cut_'+save.ult);if(typeof o.bg=='string')img(o.bg);$('f1').src=face(ME);$('f2').src=face(o);hush();music(mode=='train'?'train':o.boss?'boss':CH[o.ch].mus);if(o.boss&&o.ch==4)music('b2');get('s_win');get('s_lose');for(const f of['black','petal','gold','impact','volt','water','fire','burst','wind',o.el])img('fx_'+f);
 show('play');sfx.bell();hud(1)}
function pop(s,x,y,o={}){if(pops.length>12)pops.shift();pops.push({s,x,y,t:0,d:.8,z:54,a:'#fff27a',b:'#ff4a12',...o})}
const num=(n,x,y,big)=>pop(Math.round(n)+'',x+R()*70-35,y+R()*40-20,{z:big?74:44,a:big?'#ffd21f':'#fff',b:big?'#e5262b':'#ffb02e',d:.6,num:1});
const buzz=n=>{if(save.vib)try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const energy=n=>{G.en=cl(G.en+n*(1+lv('eng')*.08)*(G.x.mod=='full'?3:1),0,100)};
// ---------- 玩家輸入
function act(k){
 if(scr!='play'||!G)return;au();
 if(G.phase=='down'){G.mash+=1;sfx.tick();shake=6;return}
 if(G.phase!='fight')return;
 if(k=='special'){if(G.en<100)return;k=save.ult}
 if(G.tut>=0&&!tutOk(k))return;
 if(G.froze){if(G.froze!=k)return;G.froze=0;hint()}
 if(A.st=='rush'){if(k=='jab'||k=='heavy')G.rushN++;return}
 const busy=A.st!='idle'&&!(A.t>A.d*.66&&!ULT[A.st]&&A.st!='hit');
 if(busy){queued={k,t:.24};return}
 queued=null;set(A,k,DUR[k]);
 if(ULT[k]){G.en=0;G.rushN=0;G.cut={k,t:0};pops=[];sfx.zap();sfx.charge();buzz(30);vol(.35,.05);setTimeout(()=>vol(1,.3),2300);cam.t=1.12;cam.tx=330;if(k=='rush')cam.tx=430}else sfx.whoosh();hud()}
const pw=()=>(1+lv('pow')*.06)*(G.x.mod=='glass'?2:1);
function hurtB(n,big){n*=pw();B.hp=Math.max(0,B.hp-n);B.hurt=.22;kick(B,A.st=='rush'?'rush':big?'big':A.st=='jab'?'jab':'heavy');num(n,470,(big?-330:-470)*(B.o.z||1),big);if(B.hp<=0)fallB()}
function land(){
 const k=A.st,big=k=='special',hy=k=='jab'?-405:-372,px=452,py=hy;
 if(k=='heal'){A.hp=Math.min(A.max,A.hp+A.max*.3);sp('wind',215,-20,520,.9,{l:1});pop('回復！',215,-520,{a:'#b8ffe0',b:'#0a9a6a'});sfx.ding();if(B.st!='down'){hurtB(12);set(B,'open',1.1)}hud();return}
 if(k=='time'){sp('burst',360,-300,900,.7);set(B,'open',3.5);G.stopT=3.5;pop('時間停止！',360,-560,{z:80,a:'#e6dcff',b:'#5a10d0',d:1.1});sfx.boom();hud();return}
 if(G.mode=='train'){
  if(B.st=='mitt'&&!B.done&&(B.k==k||big)){const q=B.t/B.d,pf=q<.45;G.combo++;G.ok++;G.score+=(pf?150:100)+Math.min(G.combo,20)*10+(big?300:0);energy(pf?14:9);burst(px,py,big||k=='heavy',k);sp(k=='jab'?'water':'impact',px,py,300,.45);if(pf)sp('gold',px,py,300,.5);pop(pf?'完美！':'不錯！',px,py-150);sfx.hit(k!='jab');sfx.ding();hitstop(k!='jab');B.hurt=.15;set(B,'idle');kick(B,'blk',k=='jab'?1.2:1.9);B.next=.28}
  else if(B.st=='mitt'&&!B.done){miss('打錯了');set(B,'idle');B.next=.5}else{sfx.block();spark(px,py),kick(B,'blk',k=='jab'?.6:1)}
  G.max=Math.max(G.max,G.combo);return}
 if(B.st=='down')return;
 if(B.st=='stance'&&!big){sfx.no();pop('中計了！',470,-590,{z:60,a:'#fff',b:'#5b6478'});set(B,'wind',.2,'high');B.sure=1;return}
 let dmg={jab:4,heavy:9,special:34}[k],crit=false;const open=B.st=='open'||B.st=='recover';
 // 只有紅光重擊能用重拳打斷；高拳、低拳一定要閃，搶著出手只會擦到一點
 if(B.st=='wind'&&k=='heavy'&&B.k=='smash'&&B.t>B.d*.52){crit=true;dmg=24}
 else if(B.st=='wind'&&B.k=='smash'&&!big){G.combo=0;spark(px,py),kick(B,'blk',k=='jab'?.6:1);sfx.block();pop(k=='heavy'?'太早了！':'要用重拳！',px,py-130,{z:44,a:'#8d96a8',b:'#4a5162'});A.d=k=='heavy'?.95:.42;hud();return}
 else if(!open&&!big&&(B.st=='strike'||B.st=='wind'&&B.k!='smash')){dmg=(k=='jab'?.8:1.6)*(B.o.armor?0:1);B.hp=Math.max(1,B.hp-dmg);G.combo=0;spark(px,py),kick(B,'blk',k=='jab'?.6:1);sfx.block();pop('打不斷！',px,py-130,{z:44,a:'#8d96a8',b:'#4a5162'});if(k=='heavy')A.d=.72;hud();return}
 else if(!open&&!big){if(k=='heavy')A.d=.72;dmg=B.o.armor?0:k=='jab'?.6:1.6;B.hp=Math.max(1,B.hp-dmg);G.combo=0;G.blk++;spark(px,py),kick(B,'blk',k=='jab'?.6:1);sfx.block();pop('擋住',px,py-130,{z:34,a:'#8d96a8',b:'#4a5162'});if(G.blk>2&&B.st=='idle'){G.blk=0;B.next=0}hud();return}
 G.combo++;G.max=Math.max(G.max,G.combo);G.ok++;energy(big?0:k=='jab'?5:8);
 burst(px,py,big||crit,k);sp(big?'black':crit?'burst':k=='jab'?'water':'impact',px+10,py,big?940:crit?520:k=='jab'?250:360,big?.75:.42,{r:R()*6});if(big)sp('fire',px+20,py,600,.8);
 sfx.hit(k!='jab');hitstop(k!='jab'||crit);buzz(big?60:k=='jab'?8:18);
 if(crit){G.counter++;G.q=[];pop('打斷！',px-60,py-265,{z:78});set(B,'open',1.35);slow=.22;cam.t=1.1;cam.tx=440}
 if(big){sfx.boom();flash=.5;inv=.1;shake=26;G.q=[];set(B,'open',1.2);pop('爆擊！',400,-520,{z:96,a:'#ffb3a8',b:'#d8001c',d:1.1})}
 hurtB(dmg*(1+Math.min(G.combo,30)*.006),crit||big);hud()}
function rushHit(){const n=A.t/.1|0;if(n==A.done||A.t<.25||A.t>1.8)return;A.done=n;const y=-330-(n%4)*40;B.hurt=.12;G.combo++;G.max=Math.max(G.max,G.combo);burst(445,y,false,n%2?'jab':'heavy');if(n%3==0)sp('water',450,y,260,.35);sfx.hit(n%4==0);shake=8;if(B.st!='down'){if(B.st!='open')set(B,'open',2.2-A.t);const e=Math.min(G.rushN,2);G.rushN-=e;hurtB(1.7+e*.55)}hud()}
function hitstop(b){stop=b?.085:.04;shake=Math.max(shake,b?14:7)}
function miss(s){G.combo=0;G.miss++;pop(s,360,-600,{z:44,a:'#8d96a8',b:'#4a5162'})}
function enemyHit(){
 const k=B.k,z=B.o.z||1,safe=(k=='high'&&A.st=='duck')||(k=='low'&&A.st=='back'),win=.24+lv('ref')*.012;
 if(safe&&A.t<A.d*.95){const pf=A.t<win;G.dodge++;energy(pf?20:11);if(pf){G.perfect++;slow=.3;sfx.ding();sp('petal',215,-300,460,.6)}pop(pf?'完美閃避！':'閃避！',215,-540,{z:pf?58:46,a:'#4cc4ff',b:'#0a4fd6'});if(G.mode=='train'){G.combo++;G.ok++;G.score+=(pf?150:100)+Math.min(G.combo,20)*10;G.max=Math.max(G.max,G.combo)}B.dodged++}
 else if(ULT[A.st]&&A.t>.2){B.dodged++}
 else{const y=k=='high'?-415:k=='smash'?-300:-250;G.hits++;B.dodged=-9;burst(238,y,k=='smash','foe');sp(B.o.el||'impact',235,y,k=='smash'?560:330,.5);sfx.hurt();shake=k=='smash'?26:16;stop=.08;A.hurt=.3;buzz(k=='smash'?90:40);if(!ULT[A.st])set(A,'hit',k=='smash'?.5:.32,k);queued=null;
  if(G.mode=='train')miss('被打到了');else if(G.tut<0){const n=B.o.atk*(k=='smash'?1.6:1)*(G.x.mod=='glass'?2:1)*(G.life>1?1.08:1);A.hp=Math.max(0,A.hp-n);G.combo=0;num(n,215,-520,k=='smash');if(A.hp<=0)fallA()}}
 hud()}
// ---------- 倒地
function fallB(){if(B.st=='down')return;slow=.8;flash=.35;shake=24;sfx.boom();G.q=[];sp('burst',470,-300,700,.7);
 if(G.life<(B.o.lives||1)){G.life++;G.down=0;set(B,'ko',99);B.st='ko';G.phase='bdown';G.pt=0;pop('擊倒！',360,-330,{z:140,d:1.2});cam.t=1.12;cam.tx=430}else end(true)}
function fallA(){slow=.8;flash=.4;shake=24;sfx.boom();set(A,'ko',99);queued=null;
 if(!G.down){G.down=1;G.phase='down';G.pt=0;G.mash=0;G.cnt=0;vol(.3,.05);cam.t=1.12;cam.tx=260;tip('<b>站起來！</b><small>快速連點任何地方</small>')}else end(false)}
function end(w){if(w)sp('gold',480,-330,900,1);G.phase='end';G.pt=0;G.win=w;vol(.3,.05);const f=w?B:A;set(f,'ko',99);slow=.9;cam.t=1.2;cam.tx=w?420:300;pop('K.O.!',360,-300,{z:170,d:1.7});buzz([80,60,160]);tip()}
// ---------- 對手的腦袋：依招式組合出招
const TOK={h:'high',l:'low',s:'smash',H:'high',L:'low',c:'stance'};
const rnd=a=>mix(a[0],a[1],R());
function next(){const o=B.o,ch=G.q.shift();if(ch=='o'){set(B,'open',.7);return}const k=TOK[ch];let d=o.tel*(G.fast?.68:mix(1,.9,1-B.hp/B.max))*(G.life>1?.92:1);if(o.jit)d*=1+(R()*2-1)*o.jit;if(k=='smash')d=Math.max(.75,o.tel*1.4);
 if(k=='stance'){set(B,'stance',1.15,'stance');sfx.warn('stance')}else{set(B,'wind',d,k);B.fake=ch=='H'||ch=='L'?1:0;B.sure=0;sfx.warn(k)}G.fast=1;teach(B.fake?'feint':k)}
function brain(dt){
 const o=B.o,tr=G.mode=='train',pr=tr?1-G.time/45:0;
 if(B.st=='idle'){B.next-=dt;if(B.next<=0){
   if(tr){if(R()<.7)set(B,'mitt',mix(1.25,.7,pr),R()<.55?'jab':'heavy');else{set(B,'wind',mix(.85,.55,pr),R()<.55?'high':'low');B.fake=B.sure=0;sfx.warn(B.k)}return}
   if(!G.q.length){const s=G.life>2?o.seq3:G.life>1?o.seq2:o.seq;let q;do q=s[R()*s.length|0];while(s.length>1&&q==G.last);G.last=q;G.q=[...q];G.fast=0;B.dodged=0;G.len=q.length}
   next()}}
 else if(B.st=='mitt'){if(B.t>=B.d){if(!B.done)miss('太慢了');set(B,'idle');B.next=.3}}
 else if(B.st=='wind'){if(B.fake&&B.t>B.d*.6){B.fake=0;const k=B.k=='high'?'low':'high';set(B,'wind',Math.max(.42,o.tel*.72),k);sfx.warn(k);pop('假動作！',500,-650,{z:42,a:'#5ce0c8',b:'#0a7a6a'})}else if(B.t>=B.d){const k=B.k;set(B,'strike',k=='smash'?.32:.2,k);sfx.whoosh()}}
 else if(B.st=='strike'){if(!B.done&&B.t>.09){B.done=1;enemyHit()}if(B.t>=B.d&&B.st=='strike'){
   if(tr){set(B,'idle');B.next=.4}
   else if(G.q.length){set(B,'idle');B.next=.1}
   else set(B,'recover',B.dodged>0?1.05+.14*Math.min(3,G.len)+(o.armor?.25:0)+lv('ref')*.02:.35)}}
 else if(B.st=='stance'){if(B.t>=B.d){G.read++;energy(10);pop('識破！',470,-600,{z:56,a:'#fff',b:'#1c80ff'});if(G.q.length){set(B,'idle');B.next=.12}else set(B,'open',1.15)}}
 else if((B.st=='open'||B.st=='recover')&&B.t>=B.d){set(B,'idle');if(G.q.length){B.next=.1}else B.next=rnd(o.gap)}}
// ---------- 教學
const tip=h=>{$('tip').hidden=!h;if(h)$('tip').innerHTML=h};
function hint(k){for(const b in BTN)$(b).classList.toggle('hint',!!k&&(BTN[b]==k||b=='sp'&&!!ULT[k]));$('pad').classList.toggle('lock',!!k);if(!k&&G&&G.tut<0)tip()}
function freeze(k,h){G.froze=k;tip(h);hint(k)}
// 第一次遇到重擊、假動作、架式時停下來說明
function teach(k){if(G.mode=='train'||save.seen[k]||G.tut>=0||!/smash|stance|feint/.test(k))return;save.seen[k]=1;store();if(k=='smash')G.wait=k;else{tip(k=='stance'?'<b>白光是陷阱！</b><small>先別出手，等他放下雙手再打</small>':'<b>小心假動作！</b><small>拳光會變色，看最後的顏色再閃</small>');G.tipT=2.6}}
const TUT=[['jab',3,'<b>對手露出破綻了！</b><small>按「刺拳」打 3 下</small>'],['heavy',2,'<b>換重拳！</b><small>比較慢，但是很痛。打 2 下</small>'],['duck',2,'<b>紫光是高拳</b><small>按「蹲下」躲過去</small>'],['back',2,'<b>橘光是低拳</b><small>按「後閃」躲過去</small>'],['special',1,'<b>能量滿了！</b><small>按上面的能量條，放大絕招</small>']];
function tutOk(k){const t=TUT[G.tut];return t&&(t[0]==k||t[0]=='special'&&ULT[k])}
function tutStep(){const t=TUT[G.tut];if(!t){G.tut=-1;save.tut=1;store();$('skip').hidden=true;hint();tip('<b>學會了！正式開打</b>');G.tipT=1.6;B.hp=B.max;A.hp=A.max;G.en=0;G.combo=0;G.time=99;G.all=0;set(B,'idle');B.next=1.4;sfx.win();return}
 if(G.tn>=t[1]){if(A.st=='idle'){G.tut++;G.tn=0;G.froze=0;sfx.ding();hint();tip()}return}
 if(t[0]=='jab'||t[0]=='heavy'){if(B.st!='open')set(B,'open',99);tip(t[2]);hint(t[0])}
 else if(t[0]=='special'){if(A.st=='idle'){G.en=100;if(B.st!='open')set(B,'open',99);tip(t[2]);hint(save.ult)}}
 else{if(B.st=='open'||B.st=='recover'){set(B,'idle');B.next=.5}if(B.st=='idle'){B.next-=1/120;if(B.next<=0){set(B,'wind',.8,t[0]=='duck'?'high':'low');B.fake=B.sure=0;sfx.warn(B.k);tip(t[2])}}else if(B.st=='wind'){if(B.t>.66&&A.st=='idle'){freeze(t[0],t[2])}if(B.t>=B.d)set(B,'strike',.2,B.k)}else if(B.st=='strike'){if(!B.done&&B.t>.09){B.done=1;const q=G.dodge;enemyHit();if(G.dodge>q)G.tn++}if(B.t>=B.d){set(B,'idle');B.next=.6}}}}
// ---------- 主迴圈
let last=0,acc=0,demo=0;
function step(dt){
 if(G&&G.froze&&scr=='play'){clockT+=dt;return}
 if(G&&G.cut&&scr=='play'){clockT+=dt;if((G.cut.t+=dt)>.95){G.cut=null;sfx.whoosh()}return}
 clockT+=dt;
 const hold=G&&G.stopT>0;if(hold)G.stopT-=dt;
 A.t+=dt;B.t+=dt;for(const f of[A,B])f.hurt=Math.max(0,f.hurt-dt);
 if(scr=='play'&&G){
  G.pt+=dt;if(G.tipT>0&&(G.tipT-=dt)<=0&&G.tut<0&&G.phase=='fight')tip();
  if(G.phase=='intro'&&G.pt>1.5){G.phase='fight';sfx.bell()}
  if(G.phase=='fight'){
   if(G.tut<0){G.time-=dt;G.all+=dt}if(queued&&(queued.t-=dt)<=0)queued=null;
   const wasT=A.st;
   if(A.st=='rush')rushHit();
   if(HIT[A.st]&&!A.done&&A.t>=HIT[A.st]){A.done=1;const o=G.ok;land();if(G.tut>=0&&tutOk(wasT)&&(G.ok>o||ULT[wasT]))G.tn++}
   if(G.wait=='smash'&&B.st=='wind'&&B.k=='smash'&&B.t>B.d*.52&&A.st=='idle'){G.wait='';freeze('heavy','<b>紅光重擊，閃不掉！</b><small>看到「打！」就按「重拳」打斷，太早會失敗</small>')}
   if(G.phase=='fight')G.tut>=0?tutStep():brain(dt);
   if(A.st!='idle'&&A.st!='ko'&&A.t>=A.d*(queued&&!ULT[A.st]&&A.st!='hit'?.66:1)){if(A.st=='rush'&&G.tut>=0)G.tn++;const q=queued;set(A,'idle');cam.t=1;if(q)act(q.k)}
   if(G.time<=0&&G.phase=='fight'){G.time=0;G.phase='end';G.pt=.6;G.tout=1;G.win=G.mode=='train'||(G.life>=(B.o.lives||1)&&A.hp/A.max>B.hp/B.max);tip();pop('時間到！',360,-330,{z:110,d:1.5});sfx.bell();set(G.win?A:B,'win',9)}
  }else if(G.phase=='down'){
   const n=Math.min(10,1+(G.pt-.9)/.75|0);if(G.pt>.9&&n>G.cnt){G.cnt=n;sfx.tick();pop(n+'',360,-470,{z:150,d:.7,a:'#fff',b:'#ffd21f'})}
   G.mash=Math.max(0,G.mash-dt*(save.soft?.4:1.1));if(G.mash>=11){G.phase='fight';G.ups=1;A.hp=A.max*.35;set(A,'rise',.7);set(B,'idle');B.next=1.3;G.q=[];tip();vol(1);cam.t=1;sfx.win();pop('站起來了！',300,-500,{z:80,a:'#b8ffe0',b:'#0a9a6a',d:1});sp('fire',215,-60,480,.8,{l:1});energy(50);hud()}
   else if(G.pt>.9+.75*10){end(false)}
  }else if(G.phase=='bdown'){
   const n=1+(G.pt-.8)/.45|0;if(G.pt>.8&&n<=5&&n>G.cnt){G.cnt=n;sfx.tick();pop(n+'',360,-470,{z:130,d:.45,a:'#fff',b:'#ffd21f'})}
   if(G.pt>3.1&&B.st!='rise'&&B.st!='idle'){set(B,'rise',.7);sfx.boom();shake=18;sp('fire',500,-80,720,.9,{l:1});pop(G.life>2?'最後一口氣！':'怒氣爆發！',400,-600,{z:76,a:'#ffb347',b:'#d8001c',d:1.2});B.hp=B.max;B.next=1;hud()}
   if(G.pt>4.1){G.cnt=0;G.phase='fight';set(B,'idle');B.next=.8;cam.t=1}
  }else if(G.phase=='end'){if(!G.tout&&G.pt>1.1){const w=G.win?A:B;if(w.st!='win'&&(!G.win||w.st!='ko'))set(w,'win',9)}if(G.win&&G.pt>1&&!G.fwk){G.fwk=1}if(G.pt>2.9)result()}
 }else if(scr=='home'){demo-=dt;if(A.st!='idle'&&A.t>=A.d)set(A,'idle');if(B.st!='idle'&&B.t>=B.d)set(B,'idle');if(demo<=0){demo=1.05;const k=['jab','heavy','duck','jab','back'][R()*5|0];if(k=='duck'||k=='back'){set(B,'strike',.3,k=='duck'?'high':'low');set(A,k,.58)}else set(A,k,DUR[k])}if(HIT[A.st]&&!A.done&&A.t>=HIT[A.st]){A.done=1;const y=A.st=='jab'?-405:-372;burst(450,y,false,A.st);kick(B,A.st=='jab'?'jab':'heavy');sp(A.st=='jab'?'water':'impact',455,y,300,.42);B.hurt=.2}}
 if(A.st!='idle'&&A.st=='rise'&&A.t>=A.d)set(A,'idle');
 upd(A,dt);upd(B,dt);
 for(const f of[A,B])['f','r'].forEach((k,i)=>{const h=f.h[i];h.push(gl(f,k));if(h.length>13)h.shift()});
 for(const e of fx){e.t+=dt;if(e.p){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=700*dt}}fx=fx.filter(e=>e.t<e.d);
 for(const e of sps)e.t+=dt;sps=sps.filter(e=>e.t<e.d);
 for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<p.d);
 ambient(scr=='play'?B.o.amb:'',dt);const q=1-Math.exp(-dt*7);cam.z=mix(cam.z,cam.t,q);cam.x=mix(cam.x,cam.t>1?cam.tx:360,q);cam.y=mix(cam.y,cam.ty,q)}
function draw(){
 const n=scr=='home'?0:B.o.bg,o=B.o;bgDraw(n);const sh=save.soft?0:shake,sx=(R()-.5)*sh*S,sy=(R()-.5)*sh*S,z=save.soft?1:cam.z,cx=W/2,cy=H-GY();
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.scale(D,D);
 // 背景跟著鏡頭小幅放大，有前後景的層次
 const bz=1+(z-1)*.6,fxp=cx+(cam.x-360)*S,fyp=cy+cam.y*S;c.save();c.translate(fxp+sx*.5,fyp+sy*.5);c.scale(bz,bz);c.translate(-fxp,-fyp);c.drawImage(bg,0,0,W,H);c.restore();
 const ult=!!ULT[A.st],dk=o.dark&&scr=='play'?(o.dark==1?.74:.5):0,dark=ult?.62:G&&G.stopT>0?.5:fx.some(e=>e.big)?.5:fx.some(e=>!e.p)?.2:0;
 if(dark&&!save.soft&&!dk){c.fillStyle=`rgba(8,4,18,${dark})`;c.fillRect(0,0,W,H)}
 c.save();c.translate(fxp+sx,fyp+sy);c.scale(z,z);c.translate(-fxp,-fyp);c.translate(cx,cy);c.scale(S,S);c.translate(-360,0);
 const sp_=A.st=='special',am=A.st=='heavy'?GD:sp_?(A.t>.72?RD:BL):BL,bc={low:OR,smash:RD,stance:['#8fa0c8','#fff']}[B.k]||PU;
 if(save.trail==5&&scr!='x'){const h=clockT*160%360;BL[0]=hx(h);BL[1]=hx(h+40,80)}
 man(B);if(dk){c.fillStyle=`rgba(4,3,14,${dk})`;c.fillRect(-900,-1400,2600,2200)}
 if(B.st=='wind'){const u=B.t/B.d;for(const k of B.k=='smash'?['f','r']:['r']){const[x,y]=gl(B,k);flame(x,y,bc,(B.k=='smash'?1.5:1.25)+.4*u,clockT);c.save();c.globalCompositeOperation='lighter';glow(x,y,(B.k=='smash'?120:90)+50*u,bc[0],.8);c.restore()}}
 if(B.st=='stance'){c.save();c.globalCompositeOperation='lighter';glow(490,-330,170+12*Math.sin(clockT*14),'#aebfff',.75);c.restore();for(const k of['f','r'])flame(...gl(B,k),['#5b6cff','#fff'],.9,clockT)}
 trail(B.h[1],bc,B.st=='strike'||B.st=='recover'?1:0);if(B.k=='smash')trail(B.h[0],bc,B.st=='strike'?1:0);
 man(A);if(scr=='play'&&G.en>=100||ult)for(const k of['f','r'])flame(...gl(A,k),sp_?am:BL,1,clockT);
 trail(A.h[0],BL,A.st=='rush'?.7:1);trail(A.h[1],am,sp_?1.7:A.st=='rush'?.7:1.15);
 if(sp_&&A.t<.86){const[x,y]=gl(A,'r');orb(x,y,14+70*eo(A.t/.7),clockT)}
 drawSp();drawFx();drawAmb(scr=='play'?o.amb:'');
 if(B.st=='wind'||B.st=='stance'){const K=KIND[B.k];label(B.k=='smash'&&B.t>B.d*.52-.16?'打！':K[0],B.k=='smash'?420:W2.o+10,B.k=='smash'?-650:-578*Math.max(.92,o.z||1),B.k=='smash'?92:78,K[2],K[3],1+.12*Math.sin(clockT*18),1,0)}
 if(B.st=='wind'&&scr=='play'){const[x,y]=gl(B,'r'),u=1-B.t/B.d;c.lineWidth=6;c.strokeStyle='#fff';c.globalAlpha=.85;c.beginPath();c.arc(x,y,34+u*70,0,7);c.stroke();c.globalAlpha=1}
 if(B.st=='mitt'){const k=B.k,[x,y]=gl(B,k=='jab'?'f':'r'),u=1-B.t/B.d,co=k=='jab'?'#1f9bff':'#ff2f34';c.lineWidth=16;c.strokeStyle='#17141d';c.beginPath();c.arc(x,y,48,0,7);c.stroke();c.strokeStyle=co;c.lineWidth=10;c.beginPath();c.arc(x,y,48,-PI/2,-PI/2+u*2*PI);c.stroke();label(k=='jab'?'刺拳':'重拳',W2.o-10,-566,78,k=='jab'?'#5cc0ff':'#ff7a74',k=='jab'?'#0a4fd6':'#cc0018',1,1,0)}
 if(scr=='play'&&G&&G.phase=='down'){c.fillStyle='#17141d';c.beginPath();c.roundRect(110,-420,500,54,27);c.fill();c.fillStyle='#ffd21f';c.beginPath();c.roundRect(118,-412,Math.max(38,484*cl(G.mash/11)),38,19);c.fill()}
 for(const p of pops){const s=1+.9*(1-eo(p.t/.14));label(p.s,p.x,p.y-p.t*(p.num?90:34),p.z,p.a,p.b,s,cl((p.d-p.t)/.2),p.num?0:-.06)}
 c.restore();c.save();c.translate(cx,cy);c.scale(S,S);c.translate(-360,0);
 if(scr=='play'&&G){if(G.combo>1&&G.phase=='fight'){const w=G.combo>9?46:0,h=G.combo>=20?['#ffb3a8','#d8001c']:G.combo>=10?['#fff27a','#ff4a12']:['#fff','#ffb02e'];label(G.combo+'',84+w*.6,-640,112,...h);label('連擊',204+w*1.3,-622,48,'#ffc01a','#f06a00')}
  if(G.phase=='intro'){const u=G.pt,t=G.mode=='train'?'打靶訓練':G.mode=='endless'?'第 '+(G.x.n+1)+' 位':o.boss?'館主登場':'第 '+(G.i%3+1)+' 戰';if(u<.95)label(G.mode=='career'&&o.boss?['巨漢登場','掌門登場','鬼面登場','熔岩登場','拳王登場'][o.ch]:t,360,-300,112,'#4cc4ff','#0a4fd6',1+1.4*(1-eo(u/.2)));else label('開打！',360,-300,150,'#fff27a','#ff4a12',1+1.4*(1-eo((u-.95)/.18)))}}
 c.restore();
 if(G&&G.cut&&scr=='play'){drawCut();return}
 if(!save.soft){if(inv>0){c.globalCompositeOperation='multiply';c.fillStyle='#ff1030';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}else if(flash>0){c.fillStyle=`rgba(255,240,235,${flash*.6})`;c.fillRect(0,0,W,H)}}
 if(G&&scr=='play'&&G.mode!='train'&&A.hp/A.max<.3&&G.phase=='fight'){const g=c.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.75);g.addColorStop(0,'#e5262b00');g.addColorStop(1,'#e5262b');c.globalAlpha=.3+.12*Math.sin(clockT*5);c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=1}
}
// 大絕招特寫：斜切的畫格從左滑入、停住、往右衝出
function drawCut(){const{k,t}=G.cut,m=img('cut_'+k),a=eo(t/.16),z=cl((t-.8)/.15),w=Math.max(Math.min(W,H*1.35),1),h=w*2/3,y=H*.47-h/2,X=-W*(1-a)*1.1+W*z*z*1.2;c.save();c.fillStyle=`rgba(8,4,18,${.72*a*(1-z)})`;c.fillRect(0,0,W,H);
 c.translate(X,0);const s=26*S+8;c.beginPath();c.moveTo(-40,y+s);c.lineTo(W+40,y-s);c.lineTo(W+40,y+h-s);c.lineTo(-40,y+h+s);c.closePath();c.fillStyle='#17141d';c.fill();c.save();c.clip();if(m.ok){const q=1.08+t*.07,iw=Math.max(w+60,W+70)*q,ih=iw*2/3;c.drawImage(m,W/2-iw/2-t*14,y+h/2-ih/2,iw,ih)}c.restore();c.strokeStyle='#fff';c.lineWidth=6;c.stroke();
 const f=cl((t-.12)/.14);if(f>0)label(ULT[k].n,W/2+(1-eo(f))*W,y+h+4,Math.min(64,W*.15),'#fff27a','#ff4a12',1,1,-.09);c.restore();if(!save.soft&&t<.07){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(0,0,W,H)}}
const hx=(h,l=50)=>{const f=n=>{const k=(n+h/30)%12,a=Math.min(l,100-l)/100;return Math.round(255*(l/100-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
let tick=0;
function loop(t){requestAnimationFrame(loop);let dt=Math.min(.05,(t-last)/1000||0);if(scr=='side'||scr=='play'||scr=='bun')pace(t-last);last=t;if(scr=='side'){sLoop(dt);return}if(scr=='bun'){bunLoop(dt);return}if(scr!='play')return;
 shake=Math.max(0,shake-dt*60);flash=Math.max(0,flash-dt*2.4);inv=Math.max(0,inv-dt);
 if(stop>0)stop-=dt;else{if(slow>0){slow-=dt;dt*=.4}const n=Math.max(1,Math.round(dt*120));for(let i=0;i<n;i++){step(dt/n);if(scr=='res')return}}
 draw();if(++tick%6==0&&scr=='play')hud()}
