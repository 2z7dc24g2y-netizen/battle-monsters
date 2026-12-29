'use strict';
// ---------- 橫向捲軸闖關
let T=null,P=null;const DY=230,RUN=440,sIn={x:0,y:0,k:{}},sWon=i=>(save.side[i]||0)&1,sOpen=i=>i==0||sWon(i-1),sStars=()=>SL.reduce((a,_,i)=>{const s=save.side[i]||0;return a+(s&1)+(s>>1&1)+(s>>2&1)},0),sProg=()=>{let i=0;while(i<SL.length&&sWon(i))i++;return i};
const sBg=l=>l.img||'sb_'+l.bg,sgn=v=>v<0?-1:1,near=(a,b,r)=>Math.abs(a-b)<r;
// 視野：直拿看得高，橫拿看得遠
const wide=()=>W>H*1.15,sScale=()=>wide()?Math.min(H/1090,W/1500):Math.min(W/1360,H/1360);
const VW=()=>W/S,VH=()=>H/S,YB=()=>wide()?VH()-DY-200:VH()*.56+130;
const DH={s0:560,s1:560,s2:540,s3:560,s4:560,s5:560,oak:780,birch:800,mush:520,lolly:600,cane:600,fern:230,hay:360,jars:270,sack:200,grock:240,srock:270,pine:820,lan:400,andon:270,drum:380,barrel:210,chest:190,spike:200,rock:220,snowb:210,berg:300,plum:760,maple:760};
// 打擊資料：hit 打中的時間、d 整招長度、r 距離、t 輕／中／上鉤／重
const ATK={jab:{hit:.095,d:.27,dm:8,r:318,t:'l',y:-405},cross:{hit:.125,d:.31,dm:10,r:335,t:'l',y:-380},upper:{hit:.15,d:.46,dm:19,r:325,t:'u',y:-440},heavy:{hit:.212,d:.5,dm:25,r:352,t:'h',y:-375},jkick:{hit:.07,d:.6,dm:17,r:300,t:'h',y:-190}};
const CHAIN=['jab','cross','jab','upper'];
// ---------- 開始
function sStart(i){au();calm();dress();hush();tip();G=null;$('sboss').hidden=true;shK='';const l=SL[i],r=rg(i*97+13);
 T={i,l,w:l.w,cx:0,ph:'intro',pt:0,time:0,E:[],pr:[],zap:[],ring:[],prop:[],item:[],haz:[],deco:[],wi:0,lock:null,go:0,combo:0,ct:0,max:0,kill:0,got:0,life:1,perf:0,en:100,fz:0,hzT:3,wind:0,boss:null,q:null,coin:0,du:[],ev:[],rg:[],bo:[],sl:[],pi:[],fi:[],pt_:[],ti:null,bm:null,ua:0,zm:1,uk:save.ult,packs:[],en0:0,shown:{},cut:null,warnE:0};
 P=Object.assign(F(ME,1,mhp()),{x:200,y:120,hz:0,vx:0,vy:0,vz:0,inv:0,ci:0,cw:0,wp:0,run:1,ns:1,dcd:0,pl:1});rest(P);
 // 佈景、箱子、星星金幣、尖刺：位置固定，每次玩都一樣
 for(let x=380,k=0;x<l.w-200&&l.de.length;x+=620+r()*560,k++)T.deco.push({k:l.de[k%l.de.length],x,y:-10-r()*26});
 const mid=l.wv.map((w,k)=>w[0]+520+((l.wv[k+1]?l.wv[k+1][0]:l.w-300)-w[0]-520)*.5).filter(x=>x<(/B/.test(l.wv[l.wv.length-1][1])?l.wv[l.wv.length-1][0]-90:l.w-350));
 const B_=(x,y,k,dr)=>T.prop.push({x,y,k,hp:k=='chest'?2:1,dr,t:9,hw:k=='sack'?60:70});
 B_(560,40,'barrel','food');mid.forEach((x,k)=>{B_(x-60,30+r()*60,k%2?'sack':'barrel',k==0?'star':k%2?'food':'coin');B_(x+120,150+r()*50,k%3==1?'chest':'barrel',k==1?'star':'coin')});
 if(mid.length<2)B_(700,190,'chest','star');
 T.item.push({x:mid[mid.length-1]+(mid.length>1?-230:300),y:110,h:330,k:'star',fl:1});
 if(l.hz&&l.hz.includes('spike'))mid.forEach((x,k)=>{T.haz.push({k:'spike',x:x+330,y:60+r()*110,t:0})});
 if(!l.wv[l.wv.length-1][1].includes('B'))T.goal={x:l.w-220,y:90,t:0};
 T.W=l.wv.map(([x,s],k)=>{const g=s.split('/').map(g=>g.trim().split(/\s+/));if(k&&!s.includes('B')){g.push([...g[g.length>1?0:g.length-1]].reverse());if(i>9&&g[g.length-1].length<3)g[g.length-1].push(g[0][0])}return{x,g,k:0}});T.nw=T.W.length;
 for(const n of[sBg(l),ME.hd,'cut_'+save.ult,'sd_star','item_coin','item_luck','sd_f0','sd_f1','sd_f2','sd_f3','sd_barrel','sd_sack','sd_chest','sd_chesto','sd_spike',...l.de.map(k=>'sd_'+k),'fx_impact','fx_water','fx_burst','fx_fire','fx_black','fx_gold','fx_volt','fx_petal','fx_wind','fx_earth'])img(n);if(l.hz)for(const h of l.hz){if(h=='rock')img('sd_rock');if(h=='snow')img('sd_snowb')}
 for(const w of T.W)for(const g of w.g)for(const e of g){const o=FOE[e];if('i'in o)img(FO[o.i].hd);else for(const q of'iash')img('mo_'+(o.m||e)+'_'+q)}
 T.packs=mid.map((x,k)=>({x:x+60,n:4+(i/4|0)}));npcInit();img(FO[13].hd);arcInit();$('sf').src=face(ME);amb=[];music(l.mus||SCH[i>>2].mus);get('s_win');get('s_lose');show('side');sfx.bell();shudUp();if(i==0&&!sWon(0))T.tut=0;if(i==1&&!sWon(1)){T.tut=0;T.tips=TIPS2}}
// ---------- 敵人
function mkE(k,x,y){const o=FOE[k],rig='i'in o,L=T.i,m=o.m||k,e=rig?F({...FO[o.i],z:o.z||.92,hd:FO[o.i].hd},-1,1):{o:{z:1},st:'idle',t:0,d:0,k:'',hurt:0,side:-1,e:0};
 const hp=Math.round(o.hp*(o.boss?1.7+L*.02:1.3+L*.1));Object.assign(e,{c:k,D:o,rig,m,hp,max:hp,atk:o.atk*(o.boss?1.35+L*.012:1.35+L*.06),x,y,hz:o.fly?26:0,vx:0,vy:0,vz:0,ph:'free',pt:0,pd:0,cd:.3+R()*.8,q:[],mv:'',arm:o.arm?1:0,brk:0,poise:0,wp:R()*6,run:.9,ns:1,tk:0,ty:y,sl:R()<.5?-1:1,oy:R()*160-80,hw:rig?(o.boss?60:26):o.mob?30:MON[m].w*.3,ht:rig?490*(o.z||.92):o.mob?400:MON[m].H,boss:o.boss,show:0,phs:0,inv:0});if(rig)rest(e);return e}
function spawn(k,n){const b=FOE[k].boss,vw=VW()/2+170,s=n%3==2?-1:1;let x=T.cx+s*(vw+n*90);if(b)x=T.cx+Math.min(320,VW()*.28);const e=mkE(k,x,b?110:20+R()*190);if(b){e.hz=1300;e.ph='drop';e.inv=9;T.boss=e;$('sbn').textContent=FOE[k].n;$('sboss').hidden=false;T.np={n:FOE[k].n,t:0};sfx.bell();sfx.charge()}T.E.push(e);
 sp('petal',x,e.y-200,b?1:360,.6);return e}
const alive=()=>T.E.filter(e=>e.ph!='dead'&&e.ph!='bully'&&!e.mob).length;
const est=(e,s,d=0,k='')=>set(e,s,d,k);
function eHurt(e,d,t,dir,src){if(e.ph=='dead'||e.ph=='held'||e.ph=='thrown'||e.inv>0||e.ph=='drop')return false;
 const smash=e.ph=='wind'&&e.mv=='s',ar=(e.arm&&e.brk<=0)||smash,lt=t=='l';let k=1;
 if(ar){if(lt){k=.35;spark(e.x-dir*30,e.y-e.ht*.6);sfx.block()}else{k=1.25;if(e.arm){e.brk=4;pop('破甲！',e.x,e.y-e.ht-60,{z:58,a:'#b8fff4',b:'#127a86'})}if(smash){pop('打斷！',e.x,e.y-e.ht-60,{z:64,a:'#fff27a',b:'#ff4a12'});gain(12)}}}
 if(e.ph=='stun')k*=1.25;const n=Math.max(1,Math.round(d*k*(1+lv('pow')*.06)*(.93+R()*.14)));e.hp-=n;e.hurt=.2;e.show=e.mob?0:2.5;if(!e.mob||pops.length<9)num(n,e.x,e.y-e.hz-e.ht*.8,!lt);
 if(e.rig&&!e.boss)kick(e,lt?'jab':'heavy');else if(e.rig)kick(e,'blk');
 if(src!='w'){T.combo++;T.ct=1.9;T.max=Math.max(T.max,T.combo);if(src!='u')gain(e.mob?(lt?1.5:2.2):lt?4:7)}
 if(e.hp<=0){die(e,dir);return true}
 if(ar&&lt)return true;
 if(e.boss){e.poise+=n*(lt?.8:1.5);if((smash&&!lt)||e.poise>e.max*.17){e.poise=0;stun(e,1.7);pop('破綻！',e.x,e.y-e.ht-70,{z:80})}return true}
 rel(e);if(lt&&e.hz<30){e.ph='hit';e.pt=0;e.pd=.34;e.vx=dir*110;est(e,'hit',.34,R()<.5?'high':'low')}
 else{e.ph='air';e.vx=dir*(t=='u'?170:t=='h'?560:260);e.vz=t=='u'?940:t=='h'?460:Math.max(e.vz,380);est(e,'ko',9);e.bn=0}
 return true}
function stun(e,d){rel(e);e.q=[];e.ph='stun';e.pt=0;e.pd=d;est(e,'open',d);sfx.zap()}
function rel(e){e.tk=0}
function die(e,dir){rel(e);e.ph='dead';e.pt=0;e.vx=dir*(e.boss?240:520);e.vz=e.boss?420:640;est(e,'ko',9);T.kill++;if(e.mob){e.vx*=.8+R()*.8;e.vz*=.7+R()*.7;if(R()<.14)drop('coin',e.x,e.y,90);if(R()<.025)drop('luck',e.x,e.y,90);return}if(e.boss){T.vic={n:e.D.n,t:0};T.np=null;after(.75,()=>{sfx.bell();shake=30});slow=1.4;stop=.22;shake=34;sp('gold',e.x,e.y-e.ht*.5,1100,1);sp('burst',e.x,e.y-e.ht*.5,900,.8);sfx.boom();for(const q of T.E)if(q!=e&&q.ph!='dead'){q.hp=0;die(q,dir)}T.zap=[];T.pr=T.pr.filter(p=>p.own);if(T.npc.boss&&!T.npc.fr)npcFree()}
 const n=e.boss?14:1+(R()*2|0)+(e.max>90?2:0);for(let i=0;i<n;i++)drop('coin',e.x+(R()-.5)*(e.boss?420:90),e.y+(R()-.5)*60,e.ht*.4);if(!e.boss&&R()<.1)drop('food',e.x,e.y,100)}
function drop(k,x,y,h=60){T.item.push({k:k=='food'?'f'+(R()*4|0):k,x:cl(x,60,T.w-60),y:cl(y,6,DY-6),h,vz:300+R()*260,vx:(R()-.5)*220,t:0})}
const gain=n=>{T.en=cl(T.en+n*(1+lv('eng')*.08),0,300)};
// ---------- 玩家受傷
function pHurt(d,dir,kn){if(P.ride&&T.ph=='go'&&!T.cut)return rideHurt(d,dir);if(P.inv>0||T.ph!='go'||T.fz>0||P.hp<=0||/ko|rise|win/.test(P.st)||T.cut||ULT[P.st])return false;
 if(P.st=='dash'){if(!P.pf){P.pf=1;T.perf++;gain(10);slow=.22;sfx.ding();pop('閃過！',P.x,P.y-560,{z:62,a:'#b8f0ff',b:'#1f6fe0'});sp('petal',P.x,P.y-260,460,.5)}return false}
 d=Math.max(1,Math.round(d));P.hp-=d;P.hurt=.25;P.side=-dir||1;T.combo=0;shake=Math.max(shake,kn?20:9);sfx.hurt();buzz(kn?60:25);num(d,P.x,P.y-P.hz-470,kn);burst(P.x,P.y-P.hz-300,false,'foe');gain(3);
 if(P.hp<=0||kn||P.hz>20){P.hp=Math.max(0,P.hp);set(P,'ko',9);P.vx=dir*430;P.vz=430;P.dn=0;if(P.hp<=0){slow=.7;sfx.boom()}}else if(T.sft&&(ATK[P.st]||R()<.5))P.inv=.3;else{set(P,'hit',.3,R()<.5?'high':'low');P.vx=dir*190;P.inv=.42}T.q=null;return true}
// ---------- 玩家操作
function sact(k){if(scr!='side'||!T)return;au();if(T.talk){talkNext();return}if(T.ph!='go'&&T.ph!='intro')return;if(k=='punch')T.lp=clockT;if(k=='jump')T.lj=clockT;if(Math.abs(T.lp-T.lj)<.13&&(k=='punch'||k=='jump')&&!P.ride){k='spin';T.lp=T.lj=-9}T.q={k,t:.24}}
const free=()=>/^(idle|walk|land)$/.test(P.st);
function aim(){const ix=sIn.x;let b=null,bd=1e9;for(const e of[...T.E,...T.prop]){if(e.ph=='dead'||e.gone)continue;const dx=e.x-P.x,dy=e.y-P.y;if(!near(dx,0,480)||!near(dy,0,120))continue;let q=Math.abs(dx)+Math.abs(dy)*1.5+(e.dr?180:0);if(Math.abs(ix)>.25&&sgn(dx)!=sgn(ix))q+=600;else if(sgn(dx)!=P.side)q+=130;if(q<bd){bd=q;b=e}}
 if(Math.abs(ix)>.25)P.side=sgn(ix);else if(b&&bd<600)P.side=sgn(b.x-P.x||P.side);if(b&&bd<600){const dy=b.y-P.y;P.my=cl(dy,-60,60);const dx=Math.abs(b.x-P.x);P.mx=dx>250?Math.min(120,dx-240):dx<130?-Math.min(50,130-dx)*.6:0}else{P.my=0;P.mx=30}}
function doAct(k){const f=P,s=f.st,air=f.hz>4||f.vz>0,at=ATK[s];
 if(k=='ult'){if(T.en<100||s=='dash'&&f.t<.05)return false;aim();const sup=T.en>=300;T.en-=sup?300:100;f.hz=f.vz=0;T.nu=(T.nu||0)+1;ultGo(save.ult,sup);set(P,save.ult,DUR[save.ult]);sfx.charge();return true}
 if(k=='spin'){if(f.hz>170||s=='spin')return false;T.spn=1;return spinGo()}if(/^(grab|spin)$/.test(s))return false;
 if(k=='dash'){if(f.dcd>0||!(free()||(at&&!air&&f.t>at.hit*.6)))return false;if(Math.hypot(sIn.x,sIn.y)>.3){f.ddx=sIn.x;f.ddy=sIn.y;if(Math.abs(sIn.x)>.2)f.side=sgn(sIn.x)}else{f.ddx=f.side;f.ddy=0}const l=Math.hypot(f.ddx,f.ddy)||1;f.ddx/=l;f.ddy/=l;f.pf=0;set(P,'dash',.34);f.dcd=.5;sfx.whoosh();return true}
 if(k=='jump'){if(!(free()||(at&&!air&&f.t>at.hit)))return false;f.vz=T.low?900:1060;f.jk=0;set(P,'jump',3);tone(300,620,.12,.16,'triangle');return true}
 if(air){if(s!='jump'||f.jk)return false;f.jk=1;f.hits=new Set();if(Math.abs(sIn.x)>.3)f.side=sgn(sIn.x);set(P,'jkick',.6);f.vx=f.side*Math.max(420,Math.abs(f.vx));sfx.whoosh();return true}
 if(s=='dash'&&f.t>.07){aim();set(P,'heavy',.5);f.vx=f.side*760;f.mx=0;f.dp=1;sfx.whoosh();return true}
 if(!free()&&!(at&&f.t>=at.d*.74))return false;if(k=='heavy'){const g=grabT();if(g){T.thr1=1;grabGo(g);return true}}aim();f.dp=0;let n='heavy';if(f.wpn){if(k=='punch'){n=f.cw>0&&f.ci%2?'slash2':'slash';f.ci=n=='slash'?1:0;f.cw=.62}else{n='wspin';f.ci=0}}else if(k=='punch'){n=CHAIN[f.cw>0?f.ci:0];f.ci=((f.cw>0?f.ci:0)+1)%4;f.cw=.62}else f.ci=0;set(P,n,ATK[n].d);f.vx=0;sfx.whoosh();return true}
function swing(a,opt={}){const f=P,hv0=a.t!='l',r=((opt.r||a.r)+(f.wpn&&a.y&&ATK[f.st]&&/slash|wspin/.test(f.st)?WP[f.wpn.k].r||0:0))*(hv0?1.28:1.12);let n=0;const wd=(opt.dy||74)+(hv0?52:26);if(hv0&&!opt.back)opt.back=130;
 for(const e of[...T.E]){if(f.hits&&f.st=='jkick'&&f.hits.has(e))continue;const dx=(e.x-f.x)*f.side;if(dx<-60-(opt.back||0)||dx>r+e.hw||!near(e.y,f.y,wd+(e.boss?34:0))||e.hz-f.hz>330||f.hz-e.hz>e.ht*.9)continue;if(!eHurt(e,a.dm*(f.dp?1.15:1),a.t,e.mob&&hv0?sgn(e.x-f.x||f.side):f.side))continue;if(f.hits)f.hits.add(e);n++;
  if(n<3){const x=e.x-f.side*Math.min(40,e.hw),y=e.y-e.hz-Math.min(e.ht*.72,-a.y||380),hv=a.t!='l';if(hv)burst(x,y,false,'heavy');else spark(x,y);sp(hv?'impact':'water',x,y,hv?380:250,hv?.4:.3)}}
 for(const b of T.prop){if(b.gone)continue;const dx=(b.x-f.x)*f.side;if(dx<-60||dx>r+40||!near(b.y,f.y,96)||f.hz>200)continue;if(f.hits&&f.st=='jkick'){if(f.hits.has(b))continue;f.hits.add(b)}n++;b.hp-=a.t=='l'?1:2;b.t=0;sfx.block();spark(b.x,b.y-(b.k=='cage'?300:90));if(b.k=='cage'){if(b.hp<=0)npcFree();continue}if(b.hp<=0){b.gone=1;sfx.hit(true);sp('earth',b.x,b.y-90,330,.45);for(let i=0;i<8;i++)fx.push({p:1,x:b.x,y:b.y-90,vx:(R()-.5)*700,vy:-R()*600,t:0,d:.5,col:['#a86a3a','#e0b070']});if(b.dr=='coin')for(let i=0;i<(b.k=='chest'?7:4);i++)drop('coin',b.x+(R()-.5)*80,b.y);else drop(b.dr,b.x,b.y);if(R()<.25)drop('luck',b.x+40,b.y)}}
 for(const p of T.pr){if(p.own||p.k=='torn')continue;const dx=(p.x-f.x)*f.side;if(dx>-40&&dx<r+60&&near(p.y,f.y,90)&&p.h<430){p.own=1;p.vx=f.side*Math.max(900,Math.abs(p.vx)*1.5);p.vy=0;p.t=0;n++;pop('打回去！',p.x,p.y-520,{z:54,a:'#b8f0ff',b:'#1f6fe0'});sfx.ding();burst(p.x,p.y-p.h,false,'jab');T.refl=(T.refl||0)+1}}
 for(const h of T.haz)if((h.k=='rock'||h.k=='snow')&&!h.gone){const dx=(h.x-f.x)*f.side;if(dx>-40&&dx<r+80&&near(h.y,f.y,90)){h.gone=1;n++;sfx.boom();shake=14;sp('earth',h.x,h.y-100,420,.5);drop('coin',h.x,h.y);drop('coin',h.x+30,h.y)}}
 if(n){const hv=a.t!='l';stop=hv?.085:.038;shake=Math.max(shake,hv?13:5);sfx.hit(hv);buzz(hv?28:10)}return n}
// ---------- 玩家更新
function pStep(dt){const f=P,s=f.st,a=ATK[s];f.inv=Math.max(0,f.inv-dt);f.dcd=Math.max(0,f.dcd-dt);if(f.cw>0&&!a)f.cw-=dt;
 let ix=sIn.x,iy=sIn.y;const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}if(T.ph!='go'&&T.ph!='intro'){ix=iy=0}if(T.auto){ix=T.auto;iy=0}
 const g=T.low?1500:2700;
 if(f.ride){if(T.q&&(T.q.t-=dt)<=0)T.q=null;rideStep(dt,ix,iy);return}
 if(T.q&&(T.q.t-=dt)<=0)T.q=null;if(T.q&&T.ph=='go'&&(!/hit|ko|rise|win/.test(s)||(s=='hit'&&/ult|spin/.test(T.q.k)))&&!ULT[s]){if(doAct(T.q.k))T.q=null}
 const S_=f.st;
 if(f.hz>0||f.vz>0){f.vz-=g*dt;f.hz+=f.vz*dt;if(S_=='jump'||S_=='jkick'){const t=S_=='jump'?ix*RUN*1.05:f.vx;f.vx=mix(f.vx,t,1-Math.exp(-dt*7));f.y+=iy*230*dt;if(S_=='jump'&&Math.abs(ix)>.3)f.side=sgn(ix);if(S_=='jkick'&&f.t>.07){swing(ATK.jkick)}if(S_=='jump')f.t=Math.min(f.t,T.low?.55+0*f.t:.7)}
  if(f.hz<=0){f.hz=0;const v=f.vz;f.vz=0;if(S_=='ko'){if(!f.dn){f.dn=1;f.vz=Math.min(260,-v*.35);f.hz=.1;shake=12;sfx.block();dust(f.x,f.y,8)}}else if(S_!='idle'&&!/dash|rush|special|heal|time/.test(S_)){set(P,'land',.16);dust(f.x,f.y,4);f.vx*=.4}}}
 else if(/^(idle|walk|land)$/.test(S_)){const mv=Math.hypot(ix,iy)>.16,tx=ix*RUN,ty=iy*300,q=1-Math.exp(-dt*(T.slip?2.2:16));f.vx=mix(f.vx,tx,q);f.vy=mix(f.vy,ty,T.slip?q*2:q);if(Math.abs(ix)>.2)f.side=sgn(ix);if(mv){if(S_!='walk')set(P,'walk',9)}else if(S_=='walk')set(P,'idle');else if(S_=='land'&&f.t>.16)set(P,'idle');
  const w=Math.hypot(tx,ty);if(mv){const o=f.wp;f.wp+=dt*PI/150*w;f.run=mix(f.run,w>300?1.12:.7,.05);if((o/PI|0)!=(f.wp/PI|0)&&w>200){dust(f.x-f.side*30,f.y,1);noise(260,1,.05,.09)}}}
 else if(S_=='dash'){const v=f.t<.2?1250:mix(1250,200,cl((f.t-.2)/.14));f.vx=f.ddx*v;f.vy=f.ddy*v*.62;f.inv=Math.max(f.inv,0);if(f.t>=.34)set(P,Math.hypot(ix,iy)>.16?'walk':'idle')}
 else if(a){const q=f.t<a.hit?1/a.hit:0;f.x+=(f.mx||0)*q*dt*f.side;f.y+=(f.my||0)*q*dt;f.vx*=Math.exp(-dt*(f.dp?4.5:12));f.vy=0;if(!f.done&&f.t>=a.hit){f.done=1;f.hits=null;const w_=f.wpn&&/slash|wspin/.test(f.st),n_=swing(w_?{...a,dm:a.dm*WP[f.wpn.k].m}:a,f.st=='heavy'?{dy:92}:f.st=='wspin'?{dy:120,back:400}:{});if(w_)wpHit(n_)}if(f.t>=a.d){const mv=Math.hypot(ix,iy)>.16;set(P,mv?'walk':'idle')}}
 else if(S_=='grab')grabStep();
 else if(S_=='spin')spinStep();
 else if(S_=='hit'){f.vx*=Math.exp(-dt*7);f.vy=0;if(f.t>=f.d)set(P,'idle')}
 else if(S_=='ko'){f.vx*=Math.exp(-dt*5);f.vy=0;if(f.t>1.15&&T.ph=='go'){if(P.hp>0){set(P,'rise',.7);f.inv=1.7}else if(T.life>0){T.life--;P.hp=P.max*.7;T.en=Math.max(T.en,50);set(P,'rise',.7);f.inv=2.6;pop('再站起來！',f.x,f.y-560,{z:80,a:'#b8ffe0',b:'#0a9a6a',d:1.2});sfx.win();sp('fire',f.x,f.y-60,620,.8,{l:1});shake=16;for(const e of T.E)if(!e.boss&&near(e.x,f.x,560))eHurt(e,8,'h',sgn(e.x-f.x));T.pr=T.pr.filter(p=>p.own);T.used=1}else if(!T.over){T.over=1;T.ph='lose';T.pt=0}}}
 else if(S_=='rise'){f.vx=0;if(f.t>=.7)set(P,'idle')}
 else if(ULT[S_]){f.vx=f.vy=0;ultStep();if(f.t>=DUR[S_])set(P,'idle')}
 if(T.wind&&f.st!='ko')f.x-=T.wind*dt*(f.st=='walk'?1:.6);
 f.x+=f.vx*dt;f.y=cl(f.y+f.vy*dt,0,DY);const k=T.lock;f.x=cl(f.x,k?k.a+70:70,k?k.b-70:T.w-70)}
function dust(x,y,n){for(let i=0;i<n;i++)if(T.du.length<40)T.du.push({x:x+(R()-.5)*50,y,h:6,vx:(R()-.5)*160,vh:30+R()*70,t:0,d:.35+R()*.3,r:12+R()*20})}
// ---------- 敵人招式
const KN={h:'high',l:'low',s:'smash',H:'low',L:'high',fire:'high',ball:'high',leap:'low',stomp:'smash',charge:'smash'};
function expand(m){return/^[hlsHL]+$/.test(m)?[...m]:[m]}
function begin(e,first){const m=e.q.shift();e.mv=m;e.ph='wind';e.pt=0;e.pd=e.D.tel*(first?1:.62)*(e.phs?.86:1)*(.92+R()*.2);if(T.fast)e.pd*=T.fast;e.side=sgn(P.x-e.x);e.tx=P.x;e.ty=P.y;e.hitd=0;e.n=0;est(e,'wind',e.pd,KN[m]||'high');if(near(e.x,P.x,900))sfx.warn(m=='s'||m=='stomp'||m=='charge'?'smash':m=='l'?'low':'high')}
function zap(x,y,k,o={}){T.zap.push({x:cl(x,50,T.w-50),y:cl(y,10,DY-10),k,t:0,d:.9,r:125,dm:14,...o})}
function shot(e,k,o={}){T.pr.push({k,x:e.x+e.side*(e.hw+90),y:e.y,h:Math.min(e.ht*.62,330),vx:e.side*(560+T.i*9),vy:0,t:0,dm:e.atk,own:0,e,...o})}
function eHit(e,r,dy,dm,kn,low){if(e.hitd)return;const dx=(P.x-e.x)*e.side;if(dx>-70&&dx<r+e.hw&&near(P.y,e.y,dy)&&P.hz<(low?70:e.ht*.8)){e.hitd=1;T.sft=e.mob;const ok=pHurt(dm,e.side,kn);T.sft=0;if(ok&&!e.mob)sp(e.D.el||(e.rig&&e.o.el)||'burst',P.x,P.y-300,330,.45)}}
function actStart(e){const m=e.mv;e.ph='act';e.pt=0;e.hitd=0;e.n=0;e.pd=.34;
 if(e.rig){if(/^[hlsHL]$/.test(m)){est(e,'strike',m=='s'?.32:.2,KN[m]);e.pd=m=='s'?.34:.22}else if(m=='leap'||m=='stomp'){est(e,'jump',2);e.pd=.62}else if(m=='charge'){est(e,'dash',2);e.pd=.8}else{est(e,'strike',.2,'high');e.pd=.3}}
 else{est(e,'act',.4,'');e.pd=m=='leap'?.6:m=='charge'?(e.boss?.95:.7):m=='fire2'?.6:m=='warp'?.7:/bite/.test(m)?.36:.5}
 if(m=='leap'||m=='stomp'){e.fx=e.x;e.fy=e.y;e.side=sgn(e.tx-e.x||e.side)}
 if(m=='charge')sfx.whoosh()}
function act_(e,dt){const m=e.mv,t=e.pt,B=e.boss,kn=!!B;
 if(/^[hlsHL]$/.test(m)){if(t<.09)e.x+=e.side*260*dt;if(t>.085&&t<.16)eHit(e,318*(e.o.z||1),66,e.atk*(m=='s'?1.7:1),m=='s',m=='l'||m=='H')}
 else if(m=='bite'){if(t<.2)e.x+=e.side*620*dt;if(t>.08&&t<.24)eHit(e,B?300:170,B?92:66,e.atk*1.1,kn)}
 else if(m=='fire'||m=='fire2'||m=='ball'){const N=m=='fire2'?2:1;if(e.n<N&&t>.1+e.n*.24){e.n++;shot(e,m=='ball'?'ball':'fire')}}
 else if(m=='fan'){if(!e.n&&t>.12){e.n=1;const N=e.phs?5:3;for(let i=0;i<N;i++)shot(e,e.D.el=='water'?'water':e.D.el=='black'?'dark':'fire',{vy:(i-(N-1)/2)*(e.phs?95:120),vx:e.side*620})}}
 else if(m=='charge'){e.x+=e.side*(B?1250:980)*dt;eHit(e,150,B?96:66,e.atk*1.3,1);if(e.rig)e.t=Math.min(e.t,.18);if((e.pt*30|0)%3==0)dust(e.x,e.y,1);const k=T.lock;if(k&&(e.x<k.a+80||e.x>k.b-80)&&t>.15){e.pt=e.pd;shake=12;if(B&&e.q.length==0){stun(e,1.1);sfx.boom()}}}
 else if(m=='leap'||m=='stomp'){const u=cl(t/e.pd);e.x=mix(e.fx,e.tx,u);e.y=mix(e.fy,e.ty,u);e.hz=4*u*(1-u)*(m=='stomp'?520:B?420:300);if(u>=1){e.hz=0;const r=m=='stomp'?250:B?210:140;shake=B?22:9;B?sfx.boom():sfx.hit(1);dust(e.x,e.y,10);sp(e.D.el||'earth',e.x,e.y-120,r*3,.5);if(Math.hypot(P.x-e.x,(P.y-e.y)*1.6)<r&&P.hz<90)pHurt(e.atk*1.25,sgn(P.x-e.x||1),1);if(m=='stomp'||(B&&e.phs))ring(e,430)}}
 else if(m=='slam'){if(!e.n&&t>.14){e.n=1;shake=B?24:12;sfx.boom();ring(e,B?620:360);sp('earth',e.x+e.side*60,e.y-100,B?700:420,.5)}}
 else if(m=='spore'){if(!e.n&&t>.1){e.n=1;zap(P.x,P.y,'petal',{dm:e.atk});if(T.i>9)zap(P.x+sgn(P.vx||1)*220,P.y,'petal',{dm:e.atk,d:1.15})}}
 else if(/rockrain|geyser|volts|lava/.test(m)){if(!e.n){e.n=1;const k={rockrain:'rock',geyser:'water',volts:'bolt',lava:'lava'}[m],N=e.phs?8:5;for(let i=0;i<N;i++)zap(i?P.x+(R()-.5)*1000:P.x,i?R()*DY:P.y,k,{dm:e.atk*.95,d:.85+i*.17})}}
 else if(m=='heal'){if(!e.n&&t>.2){e.n=1;for(const q of T.E)if(q.ph!='dead'&&near(q.x,e.x,800)){const h=Math.round(q.max*.24);q.hp=Math.min(q.max,q.hp+h);q.show=2;pop('+'+h,q.x,q.y-q.ht-20,{z:46,a:'#b8ffe0',b:'#0a9a6a'});sp('wind',q.x,q.y-q.ht/2,300,.6)}tone(520,1040,.3,.15,'triangle')}}
 else if(m=='torn'){if(!e.n&&t>.12){e.n=1;shot(e,'torn',{vx:e.side*250,h:0,life:3.4});if(e.phs)shot(e,'torn',{vx:-e.side*250,h:0,life:3.4})}}
 else if(m=='warp'){if(!e.n){e.n=1;sp('black',e.x,e.y-260,620,.5);e.inv=.5;e.gone_=1}if(t>.45&&e.gone_){e.gone_=0;const s=-P.side,k=T.lock||{a:0,b:T.w};e.x=cl(P.x+s*330,k.a+120,k.b-120);e.y=P.y;e.side=sgn(P.x-e.x);sp('black',e.x,e.y-260,620,.5);sfx.zap()}}
 else if(m=='call'){if(!e.n){e.n=1;if(alive()<4){spawn('r0',1);spawn('rd',2)}}}}
function ring(e,R_){T.ring.push({x:e.x,y:e.y,r:40,R:R_,dm:e.atk,hit:0})}
const RNG={bite:230,h:262,l:262,s:262,H:262,L:262,slam:220,charge:560,leap:480,stomp:520};
function eStep(e,dt){if(e.ph=='held'||e.ph=='thrown'){e.hurt=Math.max(0,e.hurt-dt);thrownStep(e,dt);return}if(e.ph=='bully'){e.t+=dt;bullyStep(e,dt);if(e.rig)upd(e,dt);return}const f=T.fz>0&&e.ph!='dead'&&e.ph!='air';e.hurt=Math.max(0,e.hurt-dt);e.show-=dt;e.brk=Math.max(0,e.brk-dt);if(e.ph!='act')e.inv=e.ph=='drop'?9:Math.max(0,e.inv-dt);
 if(f){if(e.rig&&e.hurt>0)upd(e,dt);return}e.t+=dt;e.pt+=dt;const D_=e.D,z=e.o.z||1,g=2700;
 if(e.ph=='drop'){e.vz-=g*dt;e.hz+=e.vz*dt;if(e.hz<=0){e.hz=0;e.vz=0;e.ph='rec';e.pt=0;e.pd=.9;e.inv=0;shake=30;sfx.boom();dust(e.x,e.y,16);sp('earth',e.x,e.y-100,900,.7);est(e,'idle')}}
 else if(e.ph=='air'||e.ph=='dead'){e.vz-=g*dt;e.hz+=e.vz*dt;e.x+=e.vx*dt;if(e.hz<=0){e.hz=0;if(e.bn<1&&e.vz<-300){e.vz=-e.vz*.36;e.bn=1;dust(e.x,e.y,6);sfx.block()}else{e.vz=0;e.vx*=Math.exp(-dt*9);if(e.ph=='air'){e.ph='down';e.pt=0}}}
  if(e.ph=='dead'&&e.pt>(e.boss?1.6:.95)){e.rm=1;sp('petal',e.x,e.y-60,e.boss?800:260,.6)}}
 else if(e.ph=='down'){e.vx*=Math.exp(-dt*9);e.x+=e.vx*dt;if(e.pt>.55){e.ph='up';e.pt=0;e.inv=.75;est(e,'rise',.7)}}
 else if(e.ph=='up'){if(e.pt>.7){e.ph='free';e.hz=D_.fly?26:0;e.cd=.3+R()*.7;est(e,'idle')}}
 else if(e.ph=='hit'){e.vx*=Math.exp(-dt*8);e.x+=e.vx*dt;if(e.pt>=e.pd){e.ph='free';e.cd=Math.max(e.cd,.25);est(e,'idle')}}
 else if(e.ph=='stun'){if(e.pt>=e.pd){e.ph='free';e.cd=.3;est(e,'idle')}}
 else if(e.ph=='wind'){if((e.mv=='H'||e.mv=='L')&&e.k!=KN[e.mv=='H'?'l':'h']&&e.pt>e.pd*.5)e.k=KN[e.mv];if(e.mv=='leap'||e.mv=='stomp'){if(e.pt<e.pd*.7){e.tx=P.x;e.ty=P.y}}else if(/^[hlsHL]$|bite/.test(e.mv)&&e.pt<e.pd*.6){const dx=P.x-e.x;e.y+=cl(P.y-e.y,-1,1)*70*dt;if(Math.abs(dx)>250+e.hw)e.x+=sgn(dx)*160*dt}if(e.pt>=e.pd)actStart(e)}
 else if(e.ph=='act'){act_(e,dt);if(e.ph=='act'&&e.pt>=e.pd){e.hz=D_.fly?26:0;if(e.mv=='warp'&&!e.q.length)e.q=['bite'];if(e.q.length)begin(e,0);else{e.ph='rec';e.pt=0;e.pd=e.boss?(e.phs?.55:.85):.6;est(e,e.rig?'recover':'idle',.35)}}}
 else if(e.ph=='rec'){if(e.pt>=e.pd){rel(e);e.ph='free';e.cd=e.boss?(e.phs?.2:.5):(.75+R()*.95)*(1-T.i*.016);est(e,'idle')}}
 else brainE(e,dt);
 const k=T.lock;if(k&&e.ph!='dead'){if(e.in)e.x=cl(e.x,k.a+40,k.b-40);else if(e.x>k.a+60&&e.x<k.b-60)e.in=1}e.y=cl(e.y,0,DY);if(e.rig)upd(e,dt)}
function brainE(e,dt){const D_=e.D,dx=P.x-e.x,dy=P.y-e.y,ad_=Math.abs(dx);e.cd-=dt;e.side=sgn(dx);
 if(e.boss&&!e.phs&&e.hp<e.max*.5){e.phs=1;pop('狂暴！',e.x,e.y-e.ht-90,{z:96,a:'#ffb347',b:'#d8001c',d:1.3});sfx.boom();shake=26;ring(e,300);sp('fire',e.x,e.y-e.ht*.4,900,.8,{l:1});e.mi=0}
 if(!e.nx){const L=e.phs?D_.mv2:D_.mv;if(e.boss){e.mi=(e.mi||0)%L.length;e.nx=L[e.mi++]}else{e.nx=L[R()*L.length|0];if(e.nx=='heal'&&!T.E.some(q=>q.ph!='dead'&&q.hp<q.max*.75))e.nx=D_.mv[0]}}
 const first=expand(e.nx)[0],far=!RNG[first],rn=far?(first=='fan'||first=='fire'||first=='fire2'||first=='ball'||first=='torn'?640:760):RNG[first]+e.hw*.7,al=first in{spore:1,heal:1,volts:1,rockrain:1,geyser:1,lava:1,warp:1,call:1,leap:1,stomp:1};
 if(!e.tk&&e.cd<=0){const n=T.E.filter(q=>q.tk&&q.ph!='dead'&&!q.mob==!e.mob).length,M=e.mob?2+(T.i>=8):1+(T.i>=2)+(T.i>=11);if(e.boss||n<M||T.ph!='go'){e.tk=1;e.tt=0}}
 let gx=0,gy=0,ok=false;if(P.hp<=0||T.ph!='go'){est_(e,0,0,dt);return}
 if(e.tk){e.tt+=dt;const w=far?(ad_>rn?1:ad_<300&&!e.boss?-1:0):(ad_>rn?1:ad_<140&&!e.boss?-1:0);gx=w*e.side;gy=al?0:near(dy,0,24)?0:sgn(dy);ok=ad_<rn+30&&(al||near(dy,0,46))&&(e.in||near(e.x,T.cx,VW()/2-40));if(e.tt>4&&!e.boss){rel(e);e.cd=.8}}
 else{const want=e.mob?e.wt:D_.far?600:440,tx=P.x-e.side*want,ty=cl(P.y+e.oy,10,DY-10);gx=near(tx,e.x,50)?0:sgn(tx-e.x);gy=near(ty,e.y,20)?0:sgn(ty-e.y);if(R()<dt*.4)e.oy=R()*240-120}
 if(ok){e.q=expand(e.nx);e.nx=null;begin(e,1);return}
 const k=T.lock;if(k){if(!e.in)gx=e.x<k.m?1:-1;else if((e.x<k.a+110&&gx<0)||(e.x>k.b-110&&gx>0))gx=0}
 est_(e,gx,gy,dt,e.tk||!e.in?1.1:.7)}
function est_(e,gx,gy,dt,k=1){const v=e.D.sp*k;for(const q of T.E)if(q!=e&&q.ph!='dead'&&near(q.x,e.x,120)&&near(q.y,e.y,44)){e.x+=sgn(e.x-q.x||e.sl)*60*dt;e.y+=sgn(e.y-q.y||e.sl)*60*dt}
 const l=Math.hypot(gx,gy*.7)||1;e.x+=gx/l*v*dt;e.y+=gy/l*v*.7*dt;const mv=gx||gy;if(mv&&e.st!='walk')est(e,'walk',9);else if(!mv&&e.st=='walk')est(e,'idle');if(mv)e.wp+=dt*PI/140*v/(e.o.z||1)*(gx?gx*e.side:1)}
// ---------- 機關、飛行物、道具
function world(dt){const l=T.l,hz=l.hz||[],go=T.ph=='go';T.slip=hz.includes('slip')?1:0;T.low=hz.includes('low')?1:0;
 if(hz.includes('wind')){const u=(T.time%7);T.wind=mix(T.wind,u>4?150:0,dt*3)}
 if(go&&!T.boss&&(T.hzT-=dt)<=0&&T.time>4){const k=hz.filter(h=>/rock|snow|bolt|ice|lava/.test(h));T.hzT=(T.lock?4.4:3.4)-T.i*.045+R()*1.4;if(k.length){const h=k[R()*k.length|0];if(h=='rock'||h=='snow')T.haz.push({k:h,x:T.cx+VW()/2+500,y:cl(P.y+(R()-.5)*70,15,DY-15),t:0,rt:0,v:-(560+T.i*10)});else{const n=T.i>14?3:2;for(let i=0;i<n;i++)zap(P.x+P.vx*.4+(i?(R()-.5)*600:0),i?R()*DY:P.y,h,{dm:9+T.i*.5,own:'w',d:1+i*.2})}}}
 for(const h of T.haz){h.t-=dt;if(h.k=='spike'){if(h.t<=0&&P.hz<34&&near(P.x,h.x,84)&&near(P.y,h.y,36)&&pHurt(8+T.i*.4,sgn(P.x-h.x||-1),0))h.t=.9}else{h.x+=h.v*dt;h.rt+=h.v*dt/100;if(near(P.x,h.x,95)&&near(P.y,h.y,56)&&P.hz<150&&!h.hit){if(pHurt(10+T.i*.6,-1,1))h.hit=1}if(h.x<T.cx-VW()/2-300)h.gone=1}}T.haz=T.haz.filter(h=>!h.gone);
 for(const z of T.zap){z.t+=dt;if(z.t>=z.d&&!z.b){z.b=1;const n={bolt:'volt',ice:'water',lava:'fire',petal:'petal',rock:'earth',water:'water'}[z.k];sp(n,z.x,z.y-(z.k=='petal'?60:190),z.k=='petal'?380:560,.55,z.k=='lava'||z.k=='water'?{l:1}:{});if(near(z.x,T.cx,VW()/2+100)){shake=Math.max(shake,9);z.k=='bolt'?sfx.zap():sfx.hit(1)}const inn=(q,r)=>Math.hypot(q.x-z.x,(q.y-z.y)*2)<r;if(inn(P,z.r+12)&&P.hz<(z.k=='bolt'?999:110))pHurt(z.dm,sgn(P.x-z.x||1),z.k=='rock');if(z.own=='w')for(const e of T.E)if(inn(e,z.r))eHurt(e,16,'h',sgn(e.x-z.x||1),'w')}}T.zap=T.zap.filter(z=>z.t<z.d+.25);
 for(const r of T.ring){r.r+=(r.R/.55)*dt;const d=Math.hypot(P.x-r.x,(P.y-r.y)*2);if(!r.hit&&near(d,r.r,46)&&P.hz<36){r.hit=1;pHurt(r.dm,sgn(P.x-r.x||1),1)}}T.ring=T.ring.filter(r=>r.r<r.R);
 for(const p of T.pr){p.t+=dt;if(p.k=='torn'){p.vx=cl(p.vx+sgn(P.x-p.x)*230*dt,-300,300);p.y+=cl(P.y-p.y,-1,1)*75*dt}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y<0||p.y>DY)p.vy*=-1;if(p.own){for(const e of T.E)if(!p.rm&&e.ph!='dead'&&near(e.x,p.x,60+e.hw)&&near(e.y,p.y,80)&&eHurt(e,24,'h',sgn(p.vx))){p.rm=1;burst(p.x,p.y-p.h,false,'heavy')}}
  else if(near(P.x,p.x,p.k=='torn'?80:62)&&near(P.y,p.y,p.k=='torn'?44:46)&&P.hz<(p.k=='torn'?200:p.h-40)){if(pHurt(p.dm,sgn(p.vx||1),p.k=='torn')){p.rm=1;sp({fire:'fire',torn:'wind',water:'water',ball:'water',dark:'black'}[p.k],p.x,p.y-250,360,.4)}else if(P.inv<=0&&P.st!='dash')p.rm=1}
  if(p.t>(p.life||4)||!near(p.x,T.cx,VW()/2+700))p.rm=1}T.pr=T.pr.filter(p=>!p.rm);
 for(const o of T.item){o.t=(o.t||0)+dt;if(!o.fl){o.vz=(o.vz||0)-1500*dt;o.h+=o.vz*dt;if(o.h<=0){o.h=0;o.vz=o.vz<-160?-o.vz*.4:0;o.vx*=.5}o.x=cl(o.x+(o.vx||0)*dt,60,T.w-60)}
  const mg=(o.k=='coin'&&(o.t>.5)&&!T.lock)?420:150;if(!o.fl&&o.t>.45&&near(o.x,P.x,mg)&&near(o.y,P.y,130)&&o.k=='coin'){o.x+=(P.x-o.x)*dt*9;o.y+=(P.y-o.y)*dt*9}
  if(o.t>.3&&near(o.x,P.x,o.fl?95:78)&&near(o.y,P.y,o.fl?90:62)&&near(o.h,P.hz+(o.fl?240:0),o.fl?230:130)&&(!o.fl||P.hz>70)&&P.hp>0){o.rm=1;if(o.k=='coin'){T.coin+=2;sfx.coin()}else if(o.k=='star'){T.got++;sfx.star(T.got-1);pop('星星金幣 '+T.got+' / 3',P.x,P.y-600,{z:58,a:'#fff27a',b:'#ff9a00',d:1.2});sp('gold',o.x,o.y-o.h-60,360,.6)}else if(o.k[1]=='_')pickW(o);else if(o.k=='book')bookGo();else if(o.k=='luck'){gain(35);sfx.star(1);pop('能量 +35',P.x,P.y-560,{z:52,a:'#b8f0ff',b:'#1f6fe0'})}else{const n=Math.round(P.max*.25);P.hp=Math.min(P.max,P.hp+n);sfx.star(0);pop('體力 +'+n,P.x,P.y-560,{z:56,a:'#b8ffe0',b:'#0a9a6a'})}}}
 // 體力滿的時候食物留著，等需要再撿
 T.item=T.item.filter(o=>!o.rm);
 for(const d of T.du){d.t+=dt;d.x+=d.vx*dt;d.h+=d.vh*dt}T.du=T.du.filter(d=>d.t<d.d);for(const b of T.prop)b.t+=dt}
const TIPS=[['<b>用左邊的搖桿走路</b><small>往右邊前進</small>',()=>P.x>420],['<b>連按「拳」打出四連擊</b><small>先把木桶打開看看</small>',()=>T.prop[0].gone||P.x>820],['<b>按「衝」可以閃過攻擊</b><small>對手拳頭發光時，衝過去或上下走開</small>',()=>T.kill>0||T.perf>0],['<b>「重」能把對手打飛</b><small>空中按拳是飛踢</small>',()=>T.kill>5],['<b>按「絕招」清場</b><small>打人會累積能量，最多存 3 格</small>',()=>(T.nu||0)>0]];
// ---------- 主迴圈
function sStep(dt){clockT+=dt;if(T.cut){if((T.cut.t+=dt)>T.cut.d){T.cut=null;sfx.whoosh()}return}
 if(T.talk){const k=T.talk;k.t+=dt;if(!$('tip').hidden)tip();P.t+=dt;for(const f of T.E){f.t+=dt;if(f.rig){if(f.st!='idle'&&f.t>.3)est(f,'idle');upd(f,dt)}}upd(P,dt);T.npc.t+=dt;if(k.t>sayT(k.L[k.i][1]))talkNext();if(!T.talk)return;const h=VW()/2,o=k.L[k.i][0],dx=o.x-P.x,tx=P.x+(Math.abs(dx)>h-230?sgn(dx)*(Math.abs(dx)-h+230):0);T.cx=mix(T.cx,tx,1-Math.exp(-dt*4));return}
 T.pt+=dt;P.t+=dt;P.hurt=Math.max(0,P.hurt-dt);if(T.fz>0)T.fz-=dt;if(T.ct>0&&(T.ct-=dt)<=0)T.combo=0;
 if(T.ph=='intro'&&T.pt>1.3){T.ph='go';T.pt=0}
 if(T.ph=='go'){T.time+=dt;const w=T.W[T.wi];
  if(!T.lock&&w&&P.x>w.x-120){const h=Math.max(VW()/2+240,820),m=cl(P.x+180,h,Math.max(h,T.w-h+200));T.lock={a:m-h,b:m+h,m};w.k=0;if(T.npc.w==T.wi&&!T.npc.boss){npcPre();sfx.warn('stance');npcMeet()}else{wave(w);sfx.warn('stance')}}
  if(T.lock&&w){const n=alive();if(w.g[w.k+1]&&n<=(w.g[w.k].length>2?1:0)&&!w.wt)w.wt=.5;if(w.wt&&(w.wt-=dt)<=.02){w.wt=0;w.k++;wave(w)}else if(!n&&!w.g[w.k+1]&&!w.wt&&T.npc.w==T.wi&&!T.npc.fr&&T.npc.cage&&!T.npc.boss){}else if(!n&&!w.g[w.k+1]&&!w.wt&&!(w.mq>0&&w.mq<900)&&!mobs()){if(T.npc.w==T.wi&&!T.npc.fr)npcFree();T.lock=null;T.wi++;T.go=1;sfx.win();if(T.wi>=T.nw&&!T.goal){T.ph='win';T.pt=0;tip()}}}
  if(T.goal&&T.wi>=T.nw&&near(P.x,T.goal.x,150)){T.goal.t=.01;T.ph='win';T.pt=0;T.go=0;sfx.win();sp('gold',T.goal.x,T.goal.y-120,700,1);for(let i=0;i<10;i++)drop('coin',T.goal.x-60+R()*120,T.goal.y+40);T.coin+=20}
  if(T.tut>=0){const t=(T.tips||TIPS)[T.tut];if(!t){T.tut=-1;tip()}else if(t[1]()){T.tut++;sfx.ding();tip()}else if($('tip').hidden&&!T.talk)tip(t[0])}
 }else if(T.ph=='win'){if(T.pt>.7&&P.st!='win'&&P.hz<=0&&P.hp>0&&/idle|walk|land/.test(P.st))set(P,'win',9);if(T.pt>(T.i==19?6.5:T.vic&&!T.say.length?3.4:T.say.some(b=>b.o==T.npc&&b.d-b.t>.4)?6:2.6))return sResult(true)}
 else if(T.ph=='lose'){if(T.pt>.6)return sResult(false)}
 arcStep(dt);musouStep(dt);mobStep(dt);npcStep(dt);world(dt);for(const e of T.E)eStep(e,dt);T.E=T.E.filter(e=>!e.rm);pStep(dt);upd(P,dt);
 // 光軌用世界座標記錄
 for(const f of[P,...T.E]){if(!f.p||f.ph=='dead')continue;const on=f==P||f.ph=='wind'||f.ph=='act';for(const[i,k]of[[0,'f'],[1,'r']]){const h=f.h[i];if(!on){if(h.length)h.length=0;continue}const q=f.p[k],z=f.o.z||1;h.push([f.x+f.side*q[0]*z,q[1]*z+f.y-f.hz]);if(h.length>12)h.shift()}}
 for(const e of fx){e.t+=dt;if(e.p){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=700*dt}}fx=fx.filter(e=>e.t<e.d);for(const e of sps)e.t+=dt;sps=sps.filter(e=>e.t<e.d);for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<p.d);
 T.cx=T.cx?mix(T.cx,P.x,1-Math.exp(-dt*18)):P.x;ambient(T.l.amb||'',dt)}
function wave(w){w.g[w.k].forEach((k,n)=>spawn(k,n))}
function sLoop(dt){shake=Math.max(0,shake-dt*60);flash=Math.max(0,flash-dt*2.4);if(stop>0)stop-=dt;else{if(slow>0){slow-=dt;dt*=.42}const n=Math.max(1,Math.round(dt*120));for(let i=0;i<n;i++){sStep(dt/n);if(scr!='side')return}}sDraw();if(++tick%5==0)shudUp()}
// ---------- 畫面
let sbK='',sbC=document.createElement('canvas');
function bgSide(){const n=sBg(T.l),m=img(n),q=T.l.q||.66;if(!m.ok)return null;const yb=YB()+36,h=Math.max(yb/q,(VH()-yb)/(1-q)),w=h*m.width/m.height,k=[n,W,H,D,S].join();if(k!=sbK){sbK=k;const cw=Math.min(2600,Math.ceil(w*S*D)),ch=Math.ceil(cw*h/w);sbC.width=cw;sbC.height=ch;const b=sbC.getContext('2d');b.drawImage(m,0,0,cw,ch);const y=yb-h*q,g=b.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#0a061840');g.addColorStop(.3,'#0a061800');g.addColorStop(.85,'#0a061800');g.addColorStop(1,'#0a061866');b.fillStyle=g;b.fillRect(0,0,cw,ch);if(T.l.fl){const u=ch/h,f0=(h*q-62)*u,fg=b.createLinearGradient(0,f0,0,ch);fg.addColorStop(0,T.l.fl[0]);fg.addColorStop(1,T.l.fl[1]);b.fillStyle=fg;b.fillRect(0,f0,cw,ch);b.fillStyle='#c9b4ff';b.fillRect(0,f0,cw,7*u);b.fillStyle='#0a061888';b.fillRect(0,f0+7*u,cw,16*u);b.strokeStyle='#0a061866';b.lineWidth=4*u;let yy=f0+23*u,st=52*u,rw=0;while(yy<ch){b.beginPath();b.moveTo(0,yy);b.lineTo(cw,yy);b.stroke();const n=8;for(let i=0;i<=n;i++){const x=(i+(rw%2)*.5)*cw/n;b.beginPath();b.moveTo(x,yy);b.lineTo(x+(x-cw/2)*.05,yy+st);b.stroke()}yy+=st;st*=1.28;rw++}}}return{w,h,y:yb-h*q}}
let shC=null;function shadow(x,y,w,h){if(!shC){shC=mkC(128,24);const b=shC.getContext('2d');b.fillStyle='#0a0618';b.beginPath();b.ellipse(64,12,63,11.5,0,0,7);b.fill()}c.globalAlpha=.36*cl(1-h/700,.3);const k=1-cl(h/900)*.4;c.drawImage(shC,x-w*k,y+3-w*.17*k,w*k*2,w*.34*k);c.globalAlpha=1}
function spr(n,x,y,h,o={}){const m=img('sd_'+n);if(!m.ok)return;const w=h*m.width/m.height;c.save();c.translate(x,y);if(o.r){c.translate(0,-h/2);c.rotate(o.r);c.translate(0,h/2)}if(o.s)c.scale(o.s,1);c.drawImage(m,-w/2,-h,w,h);c.restore()}
function drawMon(e){const M=MON[e.m];let q='i',i=clockT*8|0,n;const s=e.st,sk=/fire|fan|spore|heal|torn|slam|rain|geyser|volts|lava|call|warp/.test(e.mv)?'s':'a';
 if(T.fz>0)i=e.fr||0;if(e.ph=='wind'){q=sk;n=M[q][0];i=Math.min(n*.55|0,(e.pt/e.pd)*n*.6|0)}else if(e.ph=='act'){q=sk;n=M[q][0];i=Math.min(n-1,(n*.6+(e.pt/e.pd)*n*.4)|0)}else if(/hit|air|down|dead|stun/.test(e.ph)){q='h';i=e.ph=='hit'?Math.min(3,e.pt/.34*4|0):e.ph=='stun'?1+((clockT*5|0)%2):2}
 const a=M[q]||M.i;if(!Array.isArray(a))return;const m=img('mo_'+e.m+'_'+q);if(!m.ok)return;i=((i%a[0])+a[0])%a[0];e.fr=i;const[N,w,h,g,ax,k]=a;c.save();
 let by=0,rt=0,sx=1,sy=1;if(s=='walk'){const u=Math.abs(Math.sin(e.wp*1.1));by=-u*(e.D.fly?6:22);rt=Math.sin(e.wp*1.1)*.035;sy=1+(.5-u)*.05;sx=2-sy}if(e.D.fly)by-=10*Math.sin(clockT*4+e.wp);
 if(e.ph=='wind'){const u=cl(e.pt/e.pd);sx=1+.09*u;sy=1-.1*u;by=0;if(!save.soft)c.translate(Math.sin(clockT*70)*2.5*u,0)}if(e.ph=='act'&&e.pt<.18){sx=1.12-.6*e.pt;sy=.92+.4*e.pt}
 if(e.ph=='air'||e.ph=='dead')rt=-1.1*cl(e.pt/.3)*(e.boss?.5:1);else if(e.ph=='down')rt=-1.1*(1-0);else if(e.ph=='up')rt=-1.1*(1-ss(e.pt/.45));if(e.ph=='stun')rt=.08*Math.sin(clockT*5);
 c.translate(e.x,e.y-e.hz+by-(rt<-.4?MON[e.m].H*.16:0));if(stop>0&&e.hurt>0&&!save.soft)c.translate(Math.sin(performance.now()*.11)*7,0);c.scale(e.side*sx,sy);c.rotate(rt);if(e.ph=='dead'&&e.pt>.6)c.globalAlpha=cl(1-(e.pt-.6)/(e.boss?1:.35));if(e.gone_)c.globalAlpha=0;
 const dr=()=>c.drawImage(m,i*w,0,w,h,-ax*k,-g*k,w*k,h*k);dr();if(e.hurt>.1&&!save.soft){c.globalCompositeOperation='lighter';c.globalAlpha*=.7;dr()}else if(e.arm&&e.brk<=0||e.phs){c.globalCompositeOperation='lighter';c.globalAlpha*=.12+.1*Math.sin(clockT*6);dr()}c.restore();
 if(e.ph=='stun')dizz(e.x,e.y-e.ht-40)}
function dizz(x,y){for(let k=0;k<4;k++){const a=clockT*5+k*PI/2;spr('star',x+Math.cos(a)*70,y+Math.sin(a)*16+20,34)}}
const TINT={high:PU,low:OR,smash:RD};
function drawE(e){if(e.mob){drawMob(e);return}if(!e.rig){drawMon(e);if(e.ph=='wind')warnMark(e);return}
 c.save();c.translate(0,e.y-e.hz);W2.m=W2.o=e.x;if(e.ph=='dead'&&e.pt>.6)c.globalAlpha=cl(1-(e.pt-.6)/.35);man(e);const z=e.o.z||1;
 if(e.ph=='wind'){const u=cl(e.pt/e.pd),bc=TINT[e.k]||PU;for(const k of e.k=='smash'?['f','r']:['r']){const q=e.p[k],x=e.x+e.side*q[0]*z,y=q[1]*z;flame(x,y,bc,1.15+.4*u,clockT);c.save();c.globalCompositeOperation='lighter';glow(x,y,80+50*u,bc[0],.8);c.restore()}}
 if(e.arm&&e.brk<=0){c.save();c.globalCompositeOperation='lighter';glow(e.x,-240*z,250*z,'#4fe0d0',.26+.08*Math.sin(clockT*6));c.restore()}
 c.restore();if(e.ph=='act'&&/^[hlsHL]$/.test(e.mv)){const bc=TINT[e.k]||PU;trail(e.h[1],bc,.95);if(e.k=='smash')trail(e.h[0],bc,1)}if(e.ph=='wind')warnMark(e)}
function warnMark(e){const u=e.pt/e.pd,y=e.y-e.hz-e.ht-(e.boss?70:46),s=/^s$|stomp|charge|slam|leap/.test(e.mv);label('！',e.x,y,s?96:70,s?'#ff7a74':'#fff27a',s?'#b80016':'#ff9a00',1+.25*(1-eo(u*4))+.06*Math.sin(clockT*20),1,0)}
function ground(){// 地上的預告：圓圈、直線、震波
 for(const e of T.E){if(e.ph=='wind'&&e.mv=='charge'){const u=e.pt/e.pd,L=e.boss?1250:760;c.globalAlpha=.25+.3*u;c.fillStyle='#ff2030';c.beginPath();c.roundRect(e.side>0?e.x:e.x-L,e.y-(e.boss?56:36),L,e.boss?100:66,20);c.fill();c.globalAlpha=1}
  if((e.mv=='leap'||e.mv=='stomp')&&(e.ph=='wind'||e.ph=='act'))circ(e.tx,e.ty,e.mv=='stomp'?250:e.boss?210:140,e.ph=='act'?1:e.pt/e.pd*.8,'#ff2030')}
 for(const z of T.zap)if(!z.b)circ(z.x,z.y,z.r,z.t/z.d,{bolt:'#ffe23d',ice:'#7ce6ff',water:'#4cc4ff',lava:'#ff5a12',petal:'#ff86be',rock:'#d8a060'}[z.k]);
 for(const r of T.ring){c.lineWidth=26*(1-r.r/r.R)+8;c.strokeStyle='#ffd06a';c.globalAlpha=1-.6*r.r/r.R;c.beginPath();c.ellipse(r.x,r.y,r.r,r.r*.5,0,0,7);c.stroke();c.lineWidth=5;c.strokeStyle='#fff';c.stroke();c.globalAlpha=1}}
function circ(x,y,r,u,co){u=cl(u);c.globalAlpha=.22+.2*u;c.fillStyle=co;c.beginPath();c.ellipse(x,y,r,r*.5,0,0,7);c.fill();c.globalAlpha=.5;c.beginPath();c.ellipse(x,y,r*u,r*.5*u,0,0,7);c.fill();c.globalAlpha=.95;c.lineWidth=6;c.strokeStyle=co;c.beginPath();c.ellipse(x,y,r,r*.5,0,0,7);c.stroke();c.globalAlpha=1}
function drawPr(p){const x=p.x,y=p.y-p.h;if(p.k=='torn'){c.save();for(let i=0;i<9;i++){const h=i*34,w=(26+i*13)*(1+.1*Math.sin(clockT*9+i));c.globalAlpha=.8-.05*i;c.lineWidth=15;c.strokeStyle=i%2?'#d8fff4':'#6fd8c0';c.beginPath();c.ellipse(x+Math.sin(clockT*8+i*.8)*12,p.y-h-12,w,w*.26,0,clockT*14+i,clockT*14+i+4.6);c.stroke()}c.restore();return}
 if(p.k=='ball'){spr('snowb',x,y+50,100,{r:p.t*9*sgn(p.vx)});return}
 const co=p.own?BL:p.k=='water'?['#0a7aff','#b8f0ff']:p.k=='dark'?['#ff0a24','#ffb0a8']:['#ff5a00','#ffe08a'];c.save();c.translate(x,y);c.rotate(p.vx>0?PI/2:-PI/2);flame(0,0,co,1.5,clockT+p.x*.001);c.restore();c.save();c.globalCompositeOperation='lighter';glow(x,y,100,co[0],.9);glow(x,y,46,'#ffffff',.9);c.restore()}
function sDraw(){const b=bgSide(),sh=save.soft?0:shake,sx=(R()-.5)*sh,sy=(R()-.5)*sh,yb=YB(),h=VW()/2,L=T.cx-h-120,R_=T.cx+h+120,vis=(x,m=300)=>x>L-m&&x<R_+m;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.scale(D*S,D*S);if(!b){c.fillStyle='#26212f';c.fillRect(0,0,VW(),VH())}
 if(T.zm>1.005){const zx=h+P.x-T.cx,zy=yb+P.y-270;c.translate(zx,zy);c.scale(T.zm,T.zm);c.translate(-zx,-zy)} c.translate(h-T.cx+sx,sy);if(b){for(let i=Math.floor((T.cx-h-40)/b.w);i*b.w<T.cx+h+40;i++){c.save();if(i&1){c.translate((i+1)*b.w,b.y);c.scale(-1,1)}else c.translate(i*b.w,b.y);c.drawImage(sbC,0,0,b.w+1,b.h);c.restore()}}
 c.translate(0,yb);const ult=!!ULT[P.st]||!!T.cut;
 for(const d of T.deco)if(vis(d.x)){shadow(d.x,d.y,DH[d.k]*.2,0);spr(d.k,d.x,d.y,DH[d.k])}
 walls(yb);ultBack(L,R_,yb);if(T.fz>0&&T.ua<.5){c.fillStyle='rgba(40,10,90,.45)';c.fillRect(L,-yb-40,R_-L,VH()+80)}
 ground();
 for(const z of T.haz)if(z.k=='spike'&&vis(z.x))spr('spike',z.x,z.y+44,150);
 // 影子
 for(const e of T.E)if(vis(e.x)&&!e.gone_)shadow(e.x,e.y,e.mob?96:e.rig?118*(e.o.z||1)*(e.o.fat||1)**.5:MON[e.m].w*.42,e.hz);shadow(P.x,P.y,120,P.hz);
 const Z=[];npcZ(Z,vis);horseZ(Z,vis);for(const o of T.prop)if(!o.gone&&o.k!='cage'&&vis(o.x))Z.push([o.y,()=>{const s=o.t<.18?Math.sin(o.t*70)*.05:0;shadow(o.x,o.y,80,0);spr(o.k,o.x,o.y+8,DH[o.k],{r:s});if(o.dr=='star'&&clockT%2<.9)glint(o.x+30,o.y-DH[o.k]*.7)}]);
 for(const o of T.item)if(vis(o.x))Z.push([o.y,()=>{const s=o.k=='star'?92:o.k=='coin'?58:o.k=='luck'?90:104,y=o.y-o.h-(o.fl?200+10*Math.sin(clockT*3):6);if(!o.fl||1)shadow(o.x,o.y,34,o.h);if(o.k=='star'||o.k=='coin'){const q=Math.cos(clockT*(o.k=='star'?3:6)+o.x);o.k=='star'?spr('star',o.x,y,s,{s:Math.abs(q)*.85+.15}):im_('item_coin',o.x,y,s,Math.abs(q)*.85+.15)}else if(o.k[1]=='_')weapon(o.k.slice(2),o.x-60,y-26,-.32,.8);else if(o.k=='book')scroll_(o.x,y-50);else if(o.k=='luck')im_('item_luck',o.x,y,s,1);else spr(o.k,o.x,y-6-5*Math.sin(clockT*5),s);if(o.k=='star'){c.save();c.globalCompositeOperation='lighter';glow(o.x,y-46,110,'#ffd21f',.5);c.restore()}}]);
 for(const e of T.E)if(vis(e.x,500))Z.push([e.y,()=>drawE(e)]);for(const p of T.pr)if(vis(p.x))Z.push([p.y+2,()=>{if(p.k!='torn')shadow(p.x,p.y,50,p.h);drawPr(p)}]);
 for(const z of T.haz)if(z.k!='spike'&&vis(z.x))Z.push([z.y,()=>{shadow(z.x,z.y,110,0);spr(z.k=='snow'?'snowb':'rock',z.x,z.y+10,DH[z.k=='snow'?'snowb':'rock'],{r:z.rt})}]);
 if(T.goal&&vis(T.goal.x))Z.push([T.goal.y,()=>{shadow(T.goal.x,T.goal.y,130,0);spr(T.goal.t?'chesto':'chest',T.goal.x,T.goal.y+10,260);c.save();c.globalCompositeOperation='lighter';glow(T.goal.x,T.goal.y-130,260,'#ffd21f',.45+.15*Math.sin(clockT*4));c.restore()}]);
 for(const d of T.du)Z.push([d.y,()=>{const u=d.t/d.d;c.globalAlpha=.5*(1-u);c.fillStyle='#fff4e0';c.beginPath();c.arc(d.x,d.y-d.h,d.r*(1+u),0,7);c.fill();c.globalAlpha=1}]);
 Z.push([P.y+1,()=>{const am=P.st=='heavy'||P.st=='upper'?GD:P.st=='special'?(P.t>.72?RD:BL):BL;c.save();c.translate(0,P.y-P.hz-(P.ride?112+Math.abs(Math.sin(T.horse.hop))*30:0));W2.m=W2.o=P.x;if(P.inv>0&&P.st!='rise'&&P.st!='hit'&&(clockT*14|0)%2)c.globalAlpha=.55;if(save.trail==5){const h=(clockT*160%360/30|0)*30;BL[0]=hx(h);BL[1]=hx(h+40,80)}man(P);c.globalAlpha=1;heroGear();if(T.en>=100||ult)for(const k of['f','r']){const q=P.p[k];flame(P.x+P.side*q[0],q[1],P.st=='special'?am:BL,.9,clockT)}if(P.st=='special'&&P.t<.86){const q=P.p.r;orb(P.x+P.side*q[0],q[1],14+70*eo(P.t/.7),clockT)}c.restore();
  if(P.ride)rideDraw();if(P.st!='walk'&&P.st!='spin'&&!P.ride&&!(P.wpn&&ATK[P.st])){if(P.st!='dash')trail(P.h[0],BL,P.st=='rush'?.7:.9);trail(P.h[1],am,P.st=='special'?1.7:P.st=='dash'?.5:1.05)}if(P.st=='jkick'){const z=P.p.a,x=P.x+P.side*z[0],y=P.y-P.hz+z[1];c.save();c.globalCompositeOperation='lighter';glow(x,y-10,110,GD[0],.8);c.restore()}}]);
 Z.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());
 for(const z of T.zap)if(z.b&&z.k=='bolt'&&!save.soft)bolt(z.x+30,-yb,z.x,z.y,rg(R()*1e6|0),9,'#fff6b0',1-(z.t-z.d)/.25);
 arcDraw();ultFront(L,R_,yb);
 // 敵人體力條
 for(const e of T.E)if(!e.boss&&e.show>0&&e.ph!='dead'&&vis(e.x)){const y=e.y-e.hz-e.ht-34;c.fillStyle='#17141d';c.beginPath();c.roundRect(e.x-74,y,148,22,11);c.fill();c.fillStyle=e.arm&&e.brk<=0?'#5ce0d0':'#ff5a4a';c.beginPath();c.roundRect(e.x-69,y+5,Math.max(12,138*cl(e.hp/e.max)),12,6);c.fill()}
 c.save();drawSp();drawFx();c.restore();c.save();c.translate(T.cx-360,DY*.6);if(T.l.amb)drawAmb(T.l.amb);c.restore();
 if(T.wind>20){c.strokeStyle='#ffffff77';c.lineWidth=5;c.lineCap='round';for(let i=0;i<12;i++){const y=-700+i*80,x=R_-((clockT*1700+i*431)%(R_-L));c.beginPath();c.moveTo(x,y);c.lineTo(x+150,y);c.stroke()}}
 for(const p of pops){const s=1+.9*(1-eo(p.t/.14));label(p.s,p.x,p.y-p.t*(p.num?90:34),p.z*(wide()?1:1.24),p.a,p.b,s,cl((p.d-p.t)/.2),p.num?0:-.06)}
 npcTalkDraw();
 // 螢幕上的字
 c.setTransform(D*S,0,0,D*S,0,0);const w=VW(),H_=VH();
 if(T.combo>2&&!T.ti){const k=T.combo>=30?['#ffb3a8','#d8001c']:T.combo>=12?['#fff27a','#ff4a12']:['#fff','#ffb02e'],y=wide()?Math.max(270,86/S):T.boss?440:330;label(T.combo+'',120,y,110,...k,1+.3*(1-eo((1.9-T.ct)/.12)));label('連擊',(T.combo>9?270:225)+(wide()?0:20),y+16,wide()?46:62,'#ffc01a','#f06a00')}
 ultTitle();plate();if(!T.ti){const k=T.kill;label(k+'',wide()?w-158/S:w-150,wide()?25/S:250,wide()?31/S:86,'#fff','#ff9a00',1+.25*(k!=T.k0?(T.k0=k,T.kt=clockT,1):cl(1-(clockT-(T.kt||0))/.15)));label('擊破',wide()?w-158/S:w-150,wide()?51/S:328,wide()?17/S:54,'#fff27a','#ff4a12')}
 if(T.go&&!T.lock&&T.ph=='go'){const e=T.wi>=T.nw,q=1/S,wd=wide(),x=wd?w-262*q:w-210,y=wd?32*q:yb-520,z=wd?30*q:76;label(e?'終點！':'前進',x,y,z,e?'#fff27a':'#fff',e?'#ff9a00':'#4cc4ff',1,1,0);c.save();c.translate(x+z*1.55+z*.18*Math.sin(clockT*8),y);c.scale(z/76,z/76);c.beginPath();c.moveTo(-26,-44);c.lineTo(40,0);c.lineTo(-26,44);c.closePath();c.lineJoin='round';c.lineWidth=18;c.strokeStyle=INK;c.stroke();c.fillStyle='#ffd21f';c.fill();c.restore()}
 for(const e of[...T.E,...T.haz.filter(h=>h.k=='rock'||h.k=='snow')])if(e.ph!='dead'){const s=e.x<T.cx-h-30?-1:e.x>T.cx+h+30?1:0;if(s){c.save();c.translate(s>0?w-34:34,yb+e.y-120);c.scale(s,1);c.fillStyle=e.v?'#ffb02e':'#ff3b30';c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.moveTo(-18,-30);c.lineTo(24,0);c.lineTo(-18,30);c.closePath();c.stroke();c.fill();c.restore()}}
 if(T.ph=='intro'){const u=T.pt;label((T.i>>2)+1+'-'+(T.i%4+1),w/2,H_*.36,130,'#4cc4ff','#0a4fd6',1+1.2*(1-eo(u/.2)),cl((1.3-u)/.2));label(T.l.n,w/2,H_*.36+120,84,'#fff27a','#ff4a12',1,cl(u/.2)*cl((1.3-u)/.2),0)}
 if(T.ph=='win'&&T.pt>.7&&!T.vic)label('過關！',w/2,H_*.34,170,'#fff27a','#ff4a12',1+1.4*(1-eo((T.pt-.7)/.2)));
 c.setTransform(D,0,0,D,0,0);if(T.cut){G=G||{};G.cut={k:T.cut.k,t:T.cut.t/T.cut.d*.95};drawCut();G=null}
 if(!save.soft&&flash>0){c.fillStyle=`rgba(255,240,235,${flash*.6})`;c.fillRect(0,0,W,H)}
 if(P.hp/P.max<.3&&T.ph=='go'){const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.4,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'#e5262b00');g.addColorStop(1,'#e5262b');c.globalAlpha=.3+.12*Math.sin(clockT*5);c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=1}}
const im_=(n,x,y,s,q)=>{const m=img(n);if(m.ok){c.save();c.translate(x,y);c.scale(q,1);const w=s*m.width/m.height;c.drawImage(m,-w/2,-s,w,s);c.restore()}};
function scroll_(x,y){c.save();c.translate(x,y);c.rotate(-.18);for(const[a,b,w,h,co]of[[-46,-34,92,68,'#f6e2b0'],[-60,-40,18,80,'#c0392b'],[42,-40,18,80,'#c0392b']]){c.fillStyle=INK;c.beginPath();c.roundRect(a-5,b-5,w+10,h+10,9);c.fill();c.fillStyle=co;c.beginPath();c.roundRect(a,b,w,h,6);c.fill()}c.fillStyle='#d8001c';c.font='900 44px "Noto Sans TC","PingFang TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('天',0,3);c.restore();c.save();c.globalCompositeOperation='lighter';glow(x,y,100,'#ffb02e',.5);c.restore()}
function glint(x,y){c.save();c.globalCompositeOperation='lighter';glow(x,y,60,'#ffe88a',.9);c.restore()}
// ---------- 資訊列與按鈕
let shK='';function shudUp(){if(!T||scr!='side')return;const a=cl(P.hp/P.max);for(const e of $('sb1').children)e.style.transform=`scaleX(${a})`;$('sb1').classList.toggle('low',a<.3);const e=T.en|0,nk=e/100|0;$('sult').style.setProperty('--e',(nk>2?100:e%100)+'%');$('sult').classList.toggle('full',e>=100);$('sult').classList.toggle('max',nk>2);const k=[T.got,T.life,T.wi,T.nw,save.ult,nk].join();if(k!=shK){shK=k;$('sinf').innerHTML=[0,1,2].map(i=>`<img src="a/sd_star.webp" alt="" class="${i<T.got?'':'no'}">`).join('')+`<span>${T.life?'還能再站起來 1 次':'最後機會'}</span>`;$('sult').innerHTML=`<img src="a/u_${save.ult}.webp" alt=""><span>${nk>2?'真！':nk?'放！':'絕招'}</span>${nk?`<b>${nk}</b>`:''}`;$('spg').innerHTML=T.W.map((_,i)=>`<i class="${i<T.wi?'y':''}"></i>`).join('')}
 if(T.boss){$('sbb').style.transform=`scaleX(${cl(T.boss.hp/T.boss.max)})`;if(T.boss.rm)$('sboss').hidden=true}}
const spause=()=>{if(scr=='side'){show('spause');vol(.25)}},sgo=()=>{show('side');vol(1);last=performance.now()};
// 搖桿：手指按到哪裡，中心就在哪裡
cv.addEventListener('pointerdown',()=>{if(scr=='side'&&T&&T.talk)talkNext()});
{const j=$('joy'),n=$('joyn'),b=$('joyb');let id=null,cx=0,cy=0;const mv=e=>{let x=e.clientX-cx,y=e.clientY-cy;const l=Math.hypot(x,y),m=52;if(l>m){cx+=(x/l)*(l-m)*.6;cy+=(y/l)*(l-m)*.6;x*=m/l;y*=m/l}n.style.transform=`translate(${x}px,${y}px)`;const q=Math.hypot(x,y)/m;sIn.x=q<.2?0:x/m;sIn.y=q<.2?0:y/m},end=e=>{if(e.pointerId!=id)return;id=null;sIn.x=sIn.y=0;n.style.transform='';b.style.left=b.style.top=''};
 j.addEventListener('pointerdown',e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;try{j.setPointerCapture(id)}catch(q){}const r=j.getBoundingClientRect();cx=e.clientX;cy=e.clientY;b.style.left=cx-r.left+'px';b.style.top=cy-r.top+'px';mv(e)});j.addEventListener('pointermove',e=>{if(e.pointerId==id)mv(e)});for(const x of['pointerup','pointercancel','lostpointercapture'])j.addEventListener(x,end);
 for(const[i,k]of[['sp1','punch'],['sp2','heavy'],['sp3','jump'],['sp4','dash'],['sult','ult']]){const e=$(i);e.addEventListener('pointerdown',v=>{v.preventDefault();e.classList.add('on');sact(k)});for(const x of['pointerup','pointercancel','pointerleave'])e.addEventListener(x,()=>e.classList.remove('on'));e.addEventListener('click',v=>{if(v.detail==0)sact(k)})}
 const K={KeyJ:'punch',KeyK:'heavy',Space:'jump',KeyL:'dash',ShiftLeft:'dash',KeyU:'ult',KeyI:'ult'},A_={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]},ax=()=>{let x=0,y=0;for(const k in sIn.k)if(sIn.k[k]){x+=A_[k][0];y+=A_[k][1]}sIn.x=cl(x,-1,1);sIn.y=cl(y,-1,1)};
 addEventListener('keydown',e=>{if(scr=='spause'&&(e.code=='KeyP'||e.code=='Escape')){sgo();return}if(scr!='side')return;if(e.code=='KeyP'||e.code=='Escape'){spause();return}if(A_[e.code]){e.preventDefault();sIn.k[e.code]=1;ax()}else if(K[e.code]&&!e.repeat){e.preventDefault();sact(K[e.code])}});addEventListener('keyup',e=>{if(A_[e.code]&&sIn.k[e.code]){sIn.k[e.code]=0;ax()}});addEventListener('blur',()=>{sIn.k={};sIn.x=sIn.y=0})}
// ---------- 關卡地圖、出發卡、結算
function smap(){T=null;hush();music('home');dress();const p=sProg();$('smap').innerHTML=top_('橫向闖關')+`<p>${sStars()} / ${SL.length*3} 顆星　手機橫著拿，可以看得更遠</p><button class="go b" data-go="alb"><span>童話朋友</span><small>救出 ${frN()} / ${NPC.length} 位</small></button>${moveBox()}`+SCH.map((h,k)=>{const op=sOpen(k*4);return`<section class="chap" id="sc${k}"><header style="background-image:url(a/${h.img}.webp)${op?'':';filter:grayscale(1) brightness(.6)'}"><h3>第${'一二三四五'[k]}區　${h.n}</h3><p>${op?h.s:'先完成第'+'一二三四五'[k-1]+'區'}</p></header><div class="nodes n4">${[0,1,2,3].map(j=>{const i=k*4+j,s=save.side[i]||0,o=sOpen(i);return`<button class="node lvn ${i==p?'nx':''}" data-lv="${i}" ${o?'':'disabled'}><i style="background-image:url(a/${sBg(SL[i])}.webp)">${j==3?'<b>魔王</b>':''}</i><span>${k+1}-${j+1}<br>${o?SL[i].n:'？？？'}</span>${o?st3((s&1)+(s>>1&1)+(s>>2&1)):''}</button>`}).join('')}</div>${sWon(k*4+3)?`<button class="go c d bnb" data-bn="${k}">搖包子大賽${save.bun&&save.bun[k]?'　最佳 '+save.bun[k]+' 個':''}</button>`:''}</section>`}).join('');$('smap').querySelectorAll('[data-bn]').forEach(b=>b.onclick=()=>{sfx.ui();bunCard(+b.dataset.bn,null)});$('smap').querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{sfx.ui();sCard(+b.dataset.lv)});show('smap');const t=$('sc'+Math.min(4,p>>2));t&&p>3&&t.scrollIntoView({block:'center'})}
function sFace(k){const o=FOE[k];return'i'in o?`<img src="${face(FO[o.i])}" alt="">`:`<i class="mo" style="background-image:url(a/mo_${o.m||k}_i.webp)"></i>`}
const sName=k=>{const o=FOE[k];return o.n||('i'in o?FO[o.i].n+'・分身':{fi:'火鳥',wa:'小水龍',wo:'草木精靈',ea:'岩晶獸',el:'雷獸',wi:'風精靈'}[k.slice(0,2)]+(k[2]>1?'（強）':''))};
function sCard(i){dress();const l=SL[i],s=save.side[i]||0,n=SNEW[i],bs=l.wv.map(w=>w[1].match(/B\w+/)).filter(Boolean)[0],fl=save.sf&&save.sf[i]||0;$('vs').style.backgroundImage=`linear-gradient(#17141d22,#17141dee 52%),url(a/${sBg(l)}.webp)`;
 $('vs').innerHTML=`<div class="top" style="background:none">${backB('smap')}<h2>${(i>>2)+1}-${i%4+1}　${l.n}</h2>${money()}</div><div style="flex:1 1 40px"></div><div class="box say">${l.s}</div><div class="box nf"><img class="np" src="a/n_${NPC[i].k}.webp" alt=""><div><h3>有人需要幫忙</h3><b>${NPC[i].n}</b><p>${NPC[i].c?'被關在籠子裡了':'正被一群分身欺負'}</p></div></div>${bs?`<div class="box nf">${sFace(bs[0])}<div><h3>魔王</h3><b>${FOE[bs[0]].n}</b><p>血量剩一半時會狂暴</p></div></div>`:''}${n?`<div class="box"><h3>新敵人</h3>${n.map(k=>`<div class="nf">${sFace(k)}<div><b>${sName(k)}</b><p>${STIP[k]}</p></div></div>`).join('')}</div>`:''}<div class="box"><h3>三星目標</h3>${['過關','沒有倒下重來，剩餘體力 50% 以上','找到 3 枚星星金幣'].map((t,k)=>`<div class="ln"><span class="s ${s>>k&1?'y':''}">★</span>${t}</div>`).join('')}</div>${fl>1?'<div class="box"><div class="ln">卡關了嗎？先去「升級」加體力和拳力，會輕鬆很多。</div></div>':''}<div class="box"><h3>帶哪個大絕招？</h3>${ultSeg()}<p style="font-size:14px">能量最多存 3 格，一格就能放；三格全滿再放，會變成更強的「真・」絕招。</p></div><button class="go y c" id="fight" style="font-size:24px;min-height:64px">出發</button>`;
 $('vs').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{save.ult=b.dataset.u;store();sfx.ui();$('vs').querySelectorAll('[data-u]').forEach(q=>q.setAttribute('aria-pressed',q==b));$('us').textContent=SU[save.ult]});$('us').textContent=SU[save.ult];$('fight').onclick=()=>sStart(i);img(sBg(l));show('vs')}
function sResult(w){const i=T.i,l=T.l,s0=save.side[i]||0,s=w?1|(!T.used&&P.hp/P.max>=.5?2:0)|(T.got>=3?4:0):0,fr=s&~s0,ns=(fr&1)+(fr>>1&1)+(fr>>2&1),bn=w?(s0&1?15+i*2:50+i*9)+ns*20:5,n=bn+T.coin;$('sboss').hidden=true;sIn.x=sIn.y=0;save.sf=save.sf||{};if(w){save.side[i]=s0|s;save.sf[i]=0}else save.sf[i]=(save.sf[i]||0)+1;
 pay(n);if(w){award('first');if(i==3)award('sd5');if(i==19)award('sd20');if(sStars()>=60)award('s60')}if(T.max>=30)award('c30');store();
 $('res').style.backgroundImage=`linear-gradient(#17141d00 38%,#17141d 72%),url(a/${w?'res_win':'res_lose'}.webp)`;$('rt').textContent=w?(i==19?'魔王退散！':'過關！'):'再來一次';$('rm').textContent=w?(i==19?'分身全部消失，童話國的朋友都平安了。':l.n+'　完成'):['看到腳下的紅圈就離開。','對手拳頭發光時按「衝」，會直接穿過去。','飛過來的火球和雪球，都可以打回去。','先打補血的草木精靈，再打其他人。','打不動的敵人有護甲，用「重」敲開。'][R()*5|0];
 $('stars').style.display='';$('stars').innerHTML=[0,1,2].map(k=>`<svg viewBox="0 0 24 24" class="${s>>k&1?'y':''}" style="animation-delay:${.35+k*.3}s"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>`).join('');[0,1,2].forEach(k=>s>>k&1&&setTimeout(()=>scr=='res'&&sfx.star(k),500+k*300));
 const m=T.time|0;$('stats').innerHTML=[['最高連擊',T.max],['打倒',T.kill],['時間',(m/60|0)+':'+String(m%60).padStart(2,'0')]].map(([a,b])=>`<span>${a}<b>${b}</b></span>`).join('');
 $('gain').innerHTML=`<div class="ln" style="justify-content:center;font-weight:900">${coinI.replace('<img','<img width="28" height="28"')} +${n} 金幣</div>${w&&s<7?`<p style="font-size:14px;font-weight:500">還差：${[s&2?'':'沒倒下、體力 50% 以上',s&4?'':'星星金幣 '+T.got+' / 3'].filter(Boolean).join('、')}</p>`:''}${w&&T.npc.nw?`<p class="bg"><img src="a/n_${NPC[i].k2||NPC[i].k}.webp" alt="" height="58">${NPC[i].n}成為你的朋友！</p>`:''}${w&&!(s0&1)?Object.keys(uSide).filter(k=>uIx[k]==i&&!((save.star[ULT[k].un]||0)&1)).map(k=>`<p class="bg"><img src="a/u_${k}.webp" alt="" height="44">學會大絕招：${ULT[k].n}</p>`).join(''):''}${w&&i%4==3&&i<19&&!(s0&1)?`<p class="bg">開放新的一區：${SCH[(i>>2)+1].n}</p>`:''}`;
 const nx=$('next');nx.textContent=w?(i<19?'下一關：'+SL[i+1].n:'看看闖關地圖'):'再挑戰一次';const bu=w&&i%4==3&&!(save.bun&&save.bun[i>>2]);if(bu)nx.textContent='獎勵關：搖包子大賽';nx.onclick=()=>bu?bunCard(i>>2,i<19?i+1:null):w?(i<19?sCard(i+1):smap()):sCard(i);$('retry').hidden=!w;$('retry').onclick=()=>sStart(i);$('retry').parentNode.style.gridTemplateColumns=w?'1fr 1fr':'1fr';const smb=$('menu');smb.textContent='闖關地圖';smb.onclick=()=>{T=null;smap()};
 show('res');music('');sting(w?'s_win':'s_lose');setTimeout(()=>sfx.coin(),1500)}
$('sgo').onclick=()=>{sfx.ui();smap()};
