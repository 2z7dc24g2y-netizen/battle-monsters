'use strict';
// ---------- 童話人物串場：每關一位，被欺負或被關起來，救出後一路幫忙
// c：1 關在籠子裡、0 被圍著欺負；w 第幾波（從 0 算）；h 身高；a 幫忙的方式；fx 特效
// say：[壞人的話, 他的求救, 主角的話, 得救後的話]
const NPC=[
 {k:'red',n:'小紅帽',h:350,c:0,w:1,a:'heal',s:'帶著蛋糕去看外婆的女孩',say:['籃子裡的蛋糕交出來！','這是要給外婆的，不可以！','一群人圍一個，好意思嗎？','謝謝你！蛋糕分你一塊，這叫「糕」人一等！']},
 {k:'rabbit',n:'白兔先生',h:370,c:0,w:1,a:'stop',s:'永遠都在趕時間的懷錶兔',say:['懷錶借我們玩，不會還的那種！','我要遲到了！別丟我的錶！','把錶還他，現在。','好險！再晚一點，我就「錶」現不好了。']},
 {k:'aladin',n:'阿拉丁',h:420,c:0,w:1,a:'hit',fx:'volt',s:'擦擦神燈就有好事發生',say:['神燈呢？叫精靈幫我們寫作業！','他是我朋友，不是你們的僕人！','我也許個願：你們全部躺平。','太強了！你這拳真是「燈」峰造極！']},
 {k:'piper',n:'吹笛手',h:430,c:1,w:1,a:'stop',s:'笛聲一響，老鼠都會跟著走',say:['吹啊！沒有配樂我不會打架！','他不准我停，我吹了三天三夜……','今天換我點歌。','終於能休息了，我真的是「笛」盡心血。']},
 {k:'duck',k2:'swan',n:'醜小鴨',n2:'天鵝',h:230,h2:360,c:0,w:1,a:'wind',s:'被嫌醜的孩子，後來變成天鵝',say:['你長得好奇怪，不要跟我們站一起！','我只是跟你們不一樣……','不一樣又怎樣？欺負人才難看。','原來我是天鵝！那些話，我就當「鵝」邊風！']},
 {k:'thumb',n:'拇指姑娘',h:270,c:1,w:2,a:'heal',s:'從鬱金香裡出生的小小女孩',say:['這麼小一隻，抓來當吊飾！','我不是吊飾！放我出去！','把人當玩具？你們完了。','謝謝你！你是我心中的「拇」範生！']},
 {k:'gretel',n:'葛麗特',h:370,c:1,w:1,a:'hit',fx:'fire',s:'和哥哥一起逃出糖果屋',say:['再養胖一點，就能進烤箱了。','我不吃了！我在減肥！','廚房重地，閒人滾開。','那間糖果屋的味道，我真的很「屋」言。']},
 {k:'snow',n:'白雪公主',h:410,c:1,w:2,a:'heal',s:'這位白雪公主會做化學實驗',say:['吼——！（蘋果全部是我的！）','我是來採樣的，怎麼變成被抓的？','先放人，蘋果再慢慢談。','蘋果我都驗過了，「蘋」安無事！']},
 {k:'mermaid',n:'人魚公主',h:380,c:1,w:1,a:'hit',fx:'water',s:'住在海底，嚮往陸地的公主',say:['抓到人魚了，可以賣個好價錢！','我不是海鮮！','她是朋友，不是商品。','嚇死我了，差點「魚」生就這樣結束。']},
 {k:'sinbad',n:'辛巴達',h:450,c:1,w:2,a:'gold',s:'出海七次都平安回來的船長',say:['七次航海？第八次就關在這裡吧！','大風大浪我都見過，沒見過這麼小的船艙！','船長退後，我來開門。','好身手！上我的船，這叫「船」承！']},
 {k:'horse',n:'飛天黑馬',h:420,c:0,w:1,a:'wind',s:'轉一下機關就能飛上天的木馬',say:['會飛的馬？騎到壞掉為止！','嘶——！（我不是搖搖馬！）','牠說不要，聽不懂嗎？','嘶！（你一出手，就是「馬」到成功！）']},
 {k:'alibaba',n:'阿里巴巴',h:440,c:1,w:2,a:'gold',s:'知道藏寶洞密碼的樵夫',say:['吼——！（開門密碼是什麼？）','芝麻、綠豆、花生，我全都試過了！','密碼是拳頭。','開了開了！我就「芝」道你會來！']},
 {k:'elf',n:'鞋匠小精靈',h:300,c:0,w:1,a:'hit',fx:'impact',s:'半夜偷偷幫鞋匠做鞋',say:['半夜做鞋？再幫我們做一百雙！','我的手都腫起來了……','加班要給錢，欺負人要挨打。','送你一雙鞋！以後我們「鞋」手合作！']},
 {k:'rose',n:'睡美人',h:400,c:1,w:1,a:'stop',s:'一睡就是一百年的公主',say:['噓！吵醒她就搬不動了。','呼……再五分鐘……','都被綁走了，還在睡？','咦，天亮了？你真是「睡」不可擋！']},
 {k:'tang',n:'唐三藏',h:450,c:1,w:2,a:'heal',s:'要去西天取經的師父',say:['聽說咬一口就能長生不老！','施主，貧僧很瘦，真的不好吃。','師父別怕，輪不到他們動口。','善哉！施主的拳頭很有「經」神！']},
 {k:'momo',n:'桃太郎',h:370,c:1,w:2,a:'hit',fx:'petal',s:'從桃子裡蹦出來的男孩',say:['吼——！（糰子是我的宵夜！）','糰子可以給你，別把我當配菜！','打完這場，再請你吃桃子。','謝謝！「桃」之夭夭的，換成他了！']},
 {k:'bajie',n:'豬八戒',h:430,c:1,w:2,a:'gold',s:'貪吃又愛睏的二師兄',say:['火候剛好，準備上架！','別烤我！我油多，會冒煙！','今天不開烤肉店。','好險！差點從「豬」角變成配菜。']},
 {k:'wukong',n:'孫悟空',h:420,c:1,w:2,a:'hit',fx:'gold',s:'會七十二變的齊天大聖',say:['把猴子關好，他會七十二變！','俺老孫忘了鑰匙怎麼變……','大聖也有今天？退後一點。','謝啦！這份情，俺「猴」會有期一定還！']},
 {k:'jade',n:'玉兔',h:360,c:0,w:1,a:'heal',s:'在月亮上搗藥的兔子',say:['月餅拿來！藥也拿來！','那是給病人的藥，不可以搶！','搶藥？我開幾拳給你們吃。','謝謝！你出拳太快，我來不及「兔」槽。']},
 {k:'puss',n:'長靴貓',h:380,c:1,w:1,a:'hit',fx:'black',s:'穿著長靴的機智劍客',say:['嘎——！（貓不准過！）','本劍客只是一時大意，不是打輸！','靴子還在就好，一起上。','大家都來了！這一戰，我們「貓」足全力！']}];
const frN=()=>Object.keys(save.fr||{}).length,nImg=q=>'n_'+(q.sw?q.o.k2:q.o.k);
function npcInit(){const o=NPC[T.i],w=T.W[o.w],b=/^B/.test(w.g[0][0]);T.say=[];T.talk=null;T.pal=[];const q=T.npc={o,w:o.w,x:w.x+(b?430:250),y:b?50:78,h:o.h,boss:b,fr:0,t:0,cd:5,s:-1,hop:0};img(nImg(q));if(o.k2)img('n_'+o.k2);
 // 不要讓木桶擋住他
 T.prop=T.prop.filter(p=>p.dr=='star'||Math.abs(p.x-q.x)>190);for(const p of T.prop)if(Math.abs(p.x-q.x)<190)p.x=q.x-260;
 if(o.c){q.cage={x:q.x,y:q.y+4,k:'cage',hp:b?7:4,dr:'npc',t:9,hw:120};T.prop.push(q.cage)}if(T.i==19)for(const i in save.fr||{})img('n_'+(NPC[i].k2||NPC[i].k))}
// 欺負人的分身先站在旁邊
function npcPre(){const q=T.npc,w=T.W[q.w];if(q.pre||q.boss||P.x<w.x-1500)return;q.pre=1;w.g[0].forEach((k,n)=>{const s=n%2?-1:1,e=mkE(k,q.x+s*(FOE[k].i==null?235:205)+(n>1?s*110:0),n>1?190:n?160:40);e.ph='bully';e.inv=99;e.side=-s;e.in=1;e.bt=.4+n*.7;T.E.push(e)})}
function bullyStep(e,dt){e.side=sgn(T.npc.x-e.x);if((e.bt-=dt)<=0){e.bt=1.3+R();if(e.rig){est(e,'strike',.2,R()<.5?'high':'low');if(!T.npc.cage)T.npc.sh=.35}else est(e,'walk',.5)}else if(e.st!='idle'&&e.t>(e.rig?.24:.5))est(e,'idle')}
function talk(L,end){T.talk={L,i:0,t:0,end};tip();sfx.ui()}
function talkNext(){const k=T.talk;if(!k||k.t<.18)return;k.i++;k.t=0;if(k.i>=k.L.length){T.talk=null;k.end&&k.end()}else sfx.ui()}
const sayT=s=>1.1+s.length*.085;
function npcMeet(){const q=T.npc,L=q.o.say,e=T.E.find(e=>q.boss?e.boss:e.ph=='bully')||T.E[0];if(q.met)return;q.met=1;P.side=sgn(q.x-P.x);if(P.hz<=0&&free())set(P,'idle');P.vx=P.vy=0;const go=()=>{for(const e of T.E)if(e.ph=='bully'){e.ph='free';e.inv=0;e.cd=.35+R()*.7;est(e,'idle')}pop('住手！',P.x,P.y-640,{z:96,a:'#fff27a',b:'#ff4a12'});sfx.bell()};
 talk([[e,L[0]],[q,L[1]],[P,L[2]]],go)}
function npcFree(){const q=T.npc;if(q.fr)return;q.fr=1;q.sc=0;q.cd=4.5;if(q.cage){q.cage.gone=1;for(let i=0;i<16;i++)fx.push({p:1,x:q.x+(R()-.5)*160,y:q.y-R()*400,vx:(R()-.5)*900,vy:-R()*800,t:0,d:.6,col:['#7a7f90','#d5dae6']});sfx.boom();shake=16}
 if(q.o.k2){q.sw=1;q.h=q.o.h2;sp('petal',q.x,q.y-180,700,.8);sp('gold',q.x,q.y-180,500,.7)}else sp('gold',q.x,q.y-200,420,.6);sfx.win();pop((q.sw?q.o.n2:q.o.n)+'　得救了！',q.x,q.y-q.h-(wide()?60:330),{z:64,a:'#b8ffe0',b:'#0a9a6a',d:1.6});bub(q,q.o.say[3],sayT(q.o.say[3])+1.6);for(let i=0;i<6;i++)drop('coin',q.x+(R()-.5)*160,q.y+40);save.fr=save.fr||{};q.nw=!save.fr[T.i];save.fr[T.i]=1;if(frN()>=10)award('fr10');if(frN()>=20)award('fr20');store()}
function bub(o,s,d){T.say=T.say.filter(b=>b.o!=o);T.say.push({o,s,t:0,d})}
const HELP={heal:['補充體力！','加油！'],hit:['看我的！','一起上！'],wind:['風來了！','退後！'],stop:['時間暫停！','聽我的！'],gold:['能量給你！','接好！']};
function npcStep(dt){const q=T.npc;q.t+=dt;q.sh=Math.max(0,(q.sh||0)-dt);npcPre();for(const b of T.say)b.t+=dt;T.say=T.say.filter(b=>b.t<b.d);
 if(q.boss&&!q.met&&T.boss&&T.boss.ph!='drop'&&(!T.np||T.np.t>1.9)&&P.hp>0&&P.hz<=0)npcMeet();
 if(q.fr){const tx=P.x-P.side*190,ty=cl(P.y-34,4,DY-4),dx=tx-q.x,dy=ty-q.y,far=Math.hypot(dx,dy);if(T.say.some(b=>b.o==q)&&T.ph=='win'){}else if(far>60){const v=Math.min(560,far*3.2);q.x+=dx/far*v*dt;q.y+=dy/far*v*dt;q.s=sgn(dx);q.hop+=dt*Math.min(13,v*.03+4)}else{q.hop=0;q.s=P.side}
  if(T.ph=='go'&&P.hp>0){const E=T.E.filter(e=>!/dead|drop|bully/.test(e.ph)&&near(e.x,P.x,900)&&e.inv<=0);if(E.length&&(q.cd-=dt)<=0){const a=q.o.a;if(a=='heal'&&P.hp>P.max*.92)q.cd=1.5;else{q.cd=9.5;npcHelp(q,E)}}}}
 // 最後決戰：被救的朋友一個接一個衝進來
 if(T.i==19&&T.boss&&T.boss.phs&&!T.fin&&T.boss.ph!='dead'&&P.hp>0){T.fin=1;const L=Object.keys(save.fr||{}).map(Number).filter(i=>i!=19).sort(()=>R()-.5).slice(0,7);if(L.length){talk([[T.boss,'就憑你一個人，打得贏我？'],[P,'誰說我一個人？']],()=>{T.q2=L;T.qt=.2;pop('朋友們，上！',T.cx,-700,{z:100,d:1.6})})}}
 if(T.q2&&T.q2.length&&(T.qt-=dt)<=0){T.qt=.62;const o=NPC[T.q2.shift()];T.pal.push({o,k:'n_'+(o.k2||o.k),h:o.h2||o.h,x:T.cx-VW()/2-160,y:20+R()*180,t:0,hit:0})}
 for(const p of T.pal){p.t+=dt;const b=T.boss;p.x+=1500*dt*(p.hit?1.1:1);if(!p.hit&&b&&p.x>b.x-120){p.hit=1;if(b.ph!='dead'){const iv=b.inv;b.inv=0;eHurt(b,b.max*.032/(1+lv('pow')*.06),'h',1,'w');b.inv=Math.min(iv,.5)}sp(p.o.fx||'burst',b.x,b.y-260,560,.45);burst(b.x,b.y-280,false,'heavy');shake=18;sfx.hit(true)}}T.pal=T.pal.filter(p=>p.x<T.cx+VW()/2+400);
 if(T.ph=='win'&&T.i==19&&!T.party&&T.pt>.5){T.party=Object.keys(save.fr||{}).map(Number).filter(i=>i!=19).map((i,n,a)=>({o:NPC[i],x:T.cx+((n+.5)/a.length-.5)*Math.min(VW()*.9,1700),y:[0,-62,56][n%3],z:wide()?.8:.66,t:R()*3}));for(const p of T.party)img('n_'+(p.o.k2||p.o.k))}
 if(T.party)for(const p of T.party)p.t+=dt}
function npcHelp(q,E){const a=q.o.a,w=HELP[a];bub(q,w[R()*w.length|0],1.4);q.act=.5;const near3=E.sort((x,y)=>Math.abs(x.x-P.x)-Math.abs(y.x-P.x)).slice(0,3),dm=13+T.i*1.3;
 if(a=='heal'){const n=Math.round(P.max*.12);P.hp=Math.min(P.max,P.hp+n);sp('wind',P.x,P.y-240,520,.6);pop('體力 +'+n,P.x,P.y-600,{z:56,a:'#b8ffe0',b:'#0a9a6a'});sfx.star(1)}
 else if(a=='gold'){gain(28);sp('gold',P.x,P.y-300,480,.6);pop('能量 +28',P.x,P.y-600,{z:56,a:'#b8f0ff',b:'#1f6fe0'});sfx.star(2)}
 else if(a=='stop'){T.fz=Math.max(T.fz,1.8);sp('burst',P.x,P.y-300,800,.6);sfx.zap()}
 else for(const e of near3){sp(a=='wind'?'wind':q.o.fx,e.x,e.y-e.hz-e.ht*.5,430,.5);eHurt(e,dm,'h',sgn(e.x-P.x),'w');sfx.hit(true);shake=Math.max(shake,10)}}
// ---------- 畫
function nSpr(n,x,y,h,s,hop,o={}){const m=img(n);if(!m.ok)return;const w=h*m.width/m.height,j=Math.abs(Math.sin(hop)),k=1+(hop?(.5-j)*.07:.018*Math.sin(clockT*4+x));c.save();c.translate(x+(o.dx||0),y-j*(hop?34:0)-(o.up||0));c.rotate((o.r||0)+(hop?Math.sin(hop)*.07:0));c.scale(s*(2-k),k);c.drawImage(m,-w/2,-h,w,h);c.restore()}
function npcZ(Z,vis){const q=T.npc;if(vis(q.x,400))Z.push([q.y,()=>{shadow(q.x,q.y,q.h*.26,0);if(q.cage&&!q.fr)cage(q,0);const sc=!q.fr,sleep=q.o.k=='rose'&&sc;nSpr(nImg(q),q.x,q.y+4,q.h,q.s,q.hop,{dx:sc&&!sleep?Math.sin(clockT*46)*(q.sh>0?9:2.4):0,r:sleep?.1+.03*Math.sin(clockT*2):q.sh>0?.09:0,up:q.act>0?70*Math.sin((q.act-=.016)*6.28):0});
  if(sc&&!q.cage&&!save.soft)for(let i=0;i<3;i++){const u=(clockT*1.3+i/3)%1;c.globalAlpha=1-u;c.fillStyle='#8fd8ff';c.beginPath();c.ellipse(q.x+(i-1)*70+(i-1)*40*u,q.y-q.h-10-50*u,7,12,(i-1)*.6,0,7);c.fill();c.globalAlpha=1}
  if(q.cage&&!q.fr)cage(q,1);if(sc&&q.met&&!T.talk&&T.lock&&T.W[q.w]&&T.wi==q.w&&!alive()&&q.cage)label('打開籠子！',q.x,q.y-540-10*Math.sin(clockT*8),62,'#fff27a','#ff4a12',1,1,0)}]);
 for(const p of T.pal)Z.push([p.y,()=>{shadow(p.x,p.y,p.h*.26,40);nSpr(p.k,p.x,p.y,p.h,1,p.t*15,{up:40,r:.2});for(let i=1;i<4;i++){c.globalAlpha=.2;nSpr(p.k,p.x-i*60,p.y,p.h,1,p.t*15,{up:40,r:.2});c.globalAlpha=1}}]);
 if(T.party)for(const p of T.party)Z.push([p.y-1,()=>{const u=cl((p.t)/.4);shadow(p.x,p.y,p.o.h*.2,0);nSpr('n_'+(p.o.k2||p.o.k),p.x,p.y,(p.o.h2||p.o.h)*u*p.z,p.x<P.x?1:-1,p.t*7)}])}
function cage(q,front){const w=Math.max(150,q.h*.5),h=Math.max(400,q.h+60),b=q.cage,j=b.t<.2?Math.sin(b.t*80)*7:0;c.save();c.translate(q.x+j,q.y+10);c.lineCap='round';const D_=(co,lw,k)=>{c.strokeStyle=co;c.lineWidth=lw;c.beginPath();if(front){for(let i=-2;i<=2;i++){c.moveTo(i*w*.46,0);c.lineTo(i*w*.46,-h+Math.abs(i)*10)}}else for(let i=-1.5;i<=1.5;i++){c.moveTo(i*w*.5,-22);c.lineTo(i*w*.5,-h)}c.stroke()};
 if(!front){c.globalAlpha=.75;D_('#3a3e4c',12)}else{D_(INK,20);D_('#8b91a4',12);D_('#e2e6f0',3.5);for(const[y,hh]of[[-14,30],[-h,34]]){c.fillStyle=INK;c.beginPath();c.roundRect(-w-14,y-hh/2-5,w*2+28,hh+10,14);c.fill();c.fillStyle='#6a7084';c.beginPath();c.roundRect(-w-8,y-hh/2,w*2+16,hh,10);c.fill();c.fillStyle='#a9b0c4';c.beginPath();c.roundRect(-w-2,y-hh/2+4,w*2+4,7,4);c.fill()}
  c.strokeStyle=INK;c.lineWidth=15;c.beginPath();c.arc(0,-h*.5-26,24,PI,0);c.stroke();c.strokeStyle='#d5dae6';c.lineWidth=7;c.stroke();c.fillStyle='#ffc62e';c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.roundRect(-34,-h*.5-28,68,56,10);c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(0,-h*.5-6,9,0,7);c.fill();c.fillRect(-4,-h*.5-4,8,20)}c.restore()}
// 對白框：跟著說話的人，自動換行
function bubble(o,s,u=1,hint){const z=wide()?50:57,mw=wide()?660:770,h=VW()/2;let x,y;if(o==P){x=P.x;y=P.y-P.hz-560}else if(o==T.npc){x=o.x;y=o.y-(o.cage&&!o.fr?Math.max(400,o.h+60):o.h)-60}else{x=o.x;y=o.y-o.hz-o.ht-60}
 c.save();c.font=`900 ${z}px "Noto Sans TC","PingFang TC",sans-serif`;const L=[];let q='';for(const ch of s){if(c.measureText(q+ch).width>mw&&!'！？，。…」）'.includes(ch)){L.push(q);q=ch}else q+=ch}L.push(q);const w=Math.max(...L.map(l=>c.measureText(l).width))+64,H_=L.length*z*1.3+40,top=-YB()+100,sd=wide()&&y-H_<top;if(sd){const r=x<T.cx?1:-1,X=r>0?x+100:x-100-w,Y=Math.max(top,y+20),k=eo(u/.12);c.translate(x+r*90,Y+H_*.6);c.scale(k,k);c.translate(-x-r*90,-Y-H_*.6);const p2=()=>{c.beginPath();c.roundRect(X,Y,w,H_,26);const e_=r>0?X+3:X+w-3;c.moveTo(e_,Y+H_*.45);c.lineTo(e_-r*42,Y+H_*.62);c.lineTo(e_,Y+H_*.8)};c.lineJoin='round';p2();c.strokeStyle=INK;c.lineWidth=14;c.stroke();c.fillStyle=o==P?'#fff8ea':o==T.npc?'#eafff4':'#ffe9e6';p2();c.fill();c.fillStyle=INK;c.textAlign='left';c.textBaseline='middle';L.forEach((l,i)=>c.fillText(l,X+32,Y+20+z*1.3*(i+.5)));c.restore();return}
 const by=Math.max(y-H_,-YB()+(wide()?150:330)),bx=cl(x-w/2,T.cx-h+20,T.cx+h-20-w),px=cl(x,bx+50,bx+w-50),k=eo(u/.12);
 c.translate(px,by+H_);c.scale(k,k);c.translate(-px,-by-H_);c.lineJoin='round';const col=o==P?'#fff8ea':o==T.npc?'#eafff4':'#ffe9e6';const path=()=>{c.beginPath();c.roundRect(bx,by,w,H_,26);c.moveTo(px-24,by+H_-3);c.lineTo(px+4,by+H_+40);c.lineTo(px+26,by+H_-3)};path();c.strokeStyle=INK;c.lineWidth=14;c.stroke();c.fillStyle=col;path();c.fill();c.fillStyle=INK;c.textAlign='left';c.textBaseline='middle';L.forEach((l,i)=>c.fillText(l,bx+32,by+20+z*1.3*(i+.5)));
 if(hint&&clockT%1<.6){c.fillStyle='#8a8296';c.beginPath();c.moveTo(bx+w-40,by+H_-26);c.lineTo(bx+w-20,by+H_-26);c.lineTo(bx+w-30,by+H_-13);c.fill()}c.restore()}
function npcTalkDraw(){if(T.talk){const k=T.talk,l=k.L[k.i];bubble(l[0],l[1],k.t,1)}else for(const b of T.say)bubble(b.o,b.s,b.t)}
// ---------- 朋友圖鑑
function alb(){const n=frN();$('alb').innerHTML=top_('童話朋友','smap')+`<p>救出 ${n} / ${NPC.length} 位。救出來的朋友，最後會一起對抗元素魔王。</p><div class="alb">${NPC.map((o,i)=>{const y=save.fr&&save.fr[i];return`<div class="fr ${y?'':'no'}"><img src="a/n_${y&&o.k2||o.k}.webp" alt=""><div><b>${y?o.n+(o.n2?'・'+o.n2:''):'？？？'}</b><p>${y?o.s:(i>>2)+1+'-'+(i%4+1)+'　'+SL[i].n}</p>${y?`<p class="q">「${o.say[3]}」</p>`:''}</div></div>`}).join('')}</div>`;show('alb')}
