/* 第五冊第 2 島「鷹愁澗」：課本第 2 章 力與運動；西遊記第 7、13～15 回 */
(function(){const K=X7K,{X,at_,q,quiz3,day,tintFrom,setPic,TMP}=K;
K.bank('c2.json?v=3','第 2 章 力與運動');
/* ---- 圖（暫代） ---- */
tintFrom('x_tang','v_monk','sepia(.5) saturate(1.8) hue-rotate(-18deg) brightness(1.1)');tintFrom('boqin','hunter','hue-rotate(40deg) saturate(1.2)');tintFrom('bailong','sea_king','grayscale(.85) brightness(1.5)');tintFrom('x_guanyin','v_flowergirl','grayscale(.75) brightness(1.35)');
PICS.maze_gate=PICS.x_cave;
Object.assign(FACE,{'唐僧':'x_tang','劉伯欽':'boqin','小白龍':'bailong','白龍馬':'x_horse','觀音菩薩':'x_guanyin','毛賊老大':'ink','毛賊':'mush','投壺先生':'v_trader','推車大叔':'v_farmer','賣胡餅大娘':'v_baker','馬夫':'v_mason','里社老人':'v_monk','竹馬小孩':'v_boy','蝦兵':'cloud','山腳客棧老闆':'v_inn2','漁夫':'v_farmer','劉媽媽':'grandma'});
/* ---- 夥伴、魔王 ---- */

FOE.bailong={hero:'玉龍三太子',short:'小白龍',move:3,rng:2,atk:28,hp:400,spd:8,layers:3};J9BOSS.bailong=1;HITFX.bailong='splash';
const free=(x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS&&!obs.has(key(x,y))&&!at(x,y);
const away=(u,f)=>{const ex=u.x-f.x,ey=u.y-f.y;return Math.abs(ex)>=Math.abs(ey)?[Math.sign(ex)||1,0]:[0,Math.sign(ey)||1];};
{const b0=j9BossAct;j9BossAct=function(e){if(e.kind!=='bailong')return b0(e);const step=(e.step=(e.step||0)+1)%3;
  if(step===1)tip('bai1','小白龍躲在水柱後面，還會用水柱把大家推開。每答對一題，就用反作用力把他推退一步、打掉一層水柱。悟空的雷剋他的水！');
  if(step)return false;if((e.layers||0)<4)e.layers=(e.layers||0)+1;popup(e.x,e.y,'水柱 '+e.layers+' 層','#8be0ff',true);
  alive('P').forEach((p,i)=>{if(md(p,e)>3)return;hit(p,Math.round(st(p).hp*.08));addFx('mvring',p.x,p.y,i*60,500,{c:'#8be0ff'});const [a,b]=away(p,e);if(p.alive&&free(p.x+a,p.y+b)){p.x+=a;p.y+=b;popup(p.x,p.y,'被推開！','#8be0ff',true);}});
  SFX.hit();busy=performance.now()+900;setMsg('小白龍噴出水柱：3 格內的人受傷，還被推開一步！');return true;};
 const c0=j9Cool;j9Cool=function(b){if(LV&&LV.kind==='bailong'&&!b){const e=units.find(u=>u.alive&&u.kind==='bailong');if(e){if(sel){const [a,c]=away(e,sel);if(free(e.x+a,e.y+c)){e.x+=a;e.y+=c;}}popup(e.x,e.y,'反作用力！','#ffe46b',true);if(e.layers>0)breakShield(e,1);}return;}return c0(b);};
 const h0=j9Heat;j9Heat=function(){const b=units.find(u=>u.alive&&u.kind==='bailong');return b?`　水柱：${b.layers?b.layers+' 層':'沒了，快打！'}`:h0();};}
/* ---- 關卡 ---- */
const WK=['lightning',4,8,'wukong'],BQ=['earth',2,8,'boqin'];
const Z=[[['rock',0,0,2,2],['grass',2,6,5,9],['soil',5,3,7,5],['rock',6,0,7,1]],[['soil',2,2,5,5],['grass',0,7,3,9],['rock',6,5,7,7],['mud',0,3,1,4]],[['grass',1,3,4,6],['water',6,1,7,3],['soil',4,7,6,8]],[['rock',0,0,1,6],['rock',6,2,7,8],['soil',3,4,4,6]],[['water',0,0,7,1],['mud',2,3,5,4],['grass',0,7,3,9]]];
const levels=[
 {name:'五行山下',goal:'all',brave:1.7,soft:.7,tip:'先觀察敵人的屬性：悟空的雷剋水，小紅帽的火剋木。',h:[RED,WK],e:[m('wood',2,3),m('water',5,3),m('earth',4,2)],obs:['2,5','6,4'],z:Z[0]},
 {name:'六個毛賊',goal:'all',brave:1.45,soft:.9,tip:'六個毛賊分兩批來。劉伯欽（土）來幫忙，讓他站前面擋。',h:[RED,WK,BQ],e:[m('wood',1,3),m('water',4,2),m('fire',6,3)],waves:[[m('wood',1,0),m('water',4,0),m('lightning',6,0)]],obs:['3,5','5,5'],z:Z[1]},
 {name:'緊箍兒的真言',goal:'pages',pages:['0,3','7,4','2,1','5,0'],n:26,itemName:'真言',brave:1.5,soft:.95,tip:'走到真言上結束行動就能撿起。悟空跑得最快，讓他去撿最遠的。',h:[RED,WK,BQ],e:[m('wood',1,4),m('earth',5,4),m('water',3,2)],obs:['2,3','5,3'],traps:['3,5','1,2'],z:Z[2]},
 {name:'蛇盤山落石',goal:'escape',exit:['3,0','4,0'],n:27,brave:1.8,soft:.75,tip:'27 次行動內讓小紅帽跑到上方出口。石頭滾下來不會自己停！',h:[RED,WK,BQ],e:[m('earth',2,3),m('earth',5,3),m('wood',3,2)],obs:['2,5','5,2','4,6','1,3'],traps:['3,5','4,4'],z:Z[3]},
 {name:'守住唐三藏',goal:'survive',n:18,winText:'唐僧一根頭髮都沒少！（他本來就沒有）',brave:1.25,soft:1.15,tip:'撐過 18 次行動。水屬性的蝦兵最多，讓悟空打頭陣。',h:[RED,WK,BQ],e:[m('water',1,3),m('water',6,3),m('wood',3,2)],waves:[[m('water',0,0),m('wood',7,0)]],obs:['1,6','6,6'],z:Z[4]},
 {name:'玉龍三太子',goal:'kill',kind:'bailong',bossHp:520,deploy:true,brave:1.1,soft:1.35,tip:'小白龍會用水柱推開你們。答對一題，就用反作用力把他推回去！',h:[RED,WK,BQ],e:[m('water',1,3),m('wood',6,3),['water',4,1,'bailong']],obs:['0,4','7,5','3,5'],traps:['2,6','5,6'],z:Z[4]}];
const talks=[
 [['孫悟空','小紅孩兒！你說「明天就來」，俺老孫等了五百年！'],['小紅帽','我真的只睡了一晚！還有，我叫小紅帽。'],['唐僧','阿彌陀佛。貧僧唐三藏，要去西天取經。這位是……壓在山下的施主？'],['孫悟空','師父！把山頂那張金字帖撕掉，俺老孫就能出來！'],['小紅帽','原來你也在找書？我也是！'],['唐僧','（撕下帖子）施主為什麼壓了五百年都不動？'],['小紅帽','因為山壓他的力，和地面撐他的力一樣大，合力是零，當然不會動。'],['小妖','誰准你們把猴子放出來的！']],
 [['劉伯欽','我是獵戶劉伯欽，人稱鎮山太保。過了前面那座山，我就不能再送了。'],['毛賊老大','站住！我們是六個大王！留下馬匹和行李！'],['孫悟空','報上名來！'],['毛賊老大','眼看喜、耳聽怒、鼻嗅愛、舌嘗思、意見欲、身本憂！'],['小紅帽','你們的名字比課文還難背。'],['孫悟空','（一把推過去）'],['毛賊','哎喲！你推我，你怎麼也往後退？'],['小紅帽','你推他，他也推你，兩個力一樣大！']],
 [['唐僧','悟空，你下手太重了，出家人慈悲為懷，想當年……（以下省略三千字）'],['孫悟空','俺老孫不幹了！（咻——）'],['系統','悟空飛去東海龍宮喝茶，喝完想想不對，又飛回來了。包袱旁邊多了一頂漂亮的花帽。'],['孫悟空','這帽子真好看！（戴上）……咦？拿不下來？'],['唐僧','這是觀音菩薩給的「緊箍兒」。貧僧還要背一段真言……哎呀，風把真言吹走了！'],['小妖','撿到了！這寫的是什麼咒語？唸唸看！'],['孫悟空','不要唸！我的頭好痛！快搶回來！'],['劉伯欽','過了前面那座山，我就真的不能再送了。']],
 [['唐僧','這條山路彎來彎去，像一條大蛇。'],['劉伯欽','這裡叫蛇盤山。小心，山上常常有石頭滾下來。'],['系統','轟隆隆隆……'],['孫悟空','等石頭自己停下來不就好了？'],['小紅帽','沒有東西擋它，它會一直滾下去，這就是慣性！'],['唐僧','那我們現在應該……'],['小紅帽','跑！'],['劉伯欽','過了前面那座……算了，先跑再說！']],
 [['系統','嘩啦！澗水裡竄出一條白龍，一口把唐僧的馬吞下去，連馬鞍都沒吐出來。'],['唐僧','我的馬！這千山萬水，叫貧僧怎麼走啊……（哭）'],['孫悟空','師父別哭！俺去把馬討回來！'],['小紅帽','你走了，誰保護他？'],['唐僧','（哭得更大聲）'],['孫悟空','哎呀，又要顧師父又要找馬，俺老孫分身乏術！'],['小紅帽','你不是會分身嗎？'],['蝦兵','龍太子還沒吃飽，那個白白胖胖的和尚也抓下去！']],
 [['小白龍','吵什麼？我只是吃了一匹馬當點心。'],['孫悟空','潑泥鰍！還我師父的馬！'],['小白龍','我是西海龍王的三太子！你才是潑猴！（噴水柱）'],['小紅帽','哇！好大的力氣，我一直往後退！'],['劉伯欽','他噴水的時候，自己也往後退了一點！'],['小紅帽','對！他推水，水也推他。我們答對一題，就把這個力還給他！'],['孫悟空','小紅孩兒，你來推，我來打！'],['小紅帽','小、紅、帽！']]];
/* ---- 迷宮：澗底水道 ---- */
const M0={m:['###############','#X.G..#......E#','#.###.#.#####.#','#.#...Q.#...#.#','#.#.###.#.#.#.#','#...#g..#.#...#','###.#.###.#####','#c..#.........#','#.###.#.#####.#','#...#.#...#H#.#','#.#.#.###.#.#.#','#.#...#P..#...#','#.#####.#######','#...g...#..g.c#','#####.#.#.###.#','#c....#S......#','###############']};
const maze={id:'x2',name:'澗底水道',gate:5,wall:'R',gn:'看門蟹將',gear:'xfu',who:'fire',loot:[{gold:150},{item:'glass'},{gold:220}],easy:1,party:4,spot:at_(24,12),map:M0.m.map(r=>[...r].reverse().join('')),
 intro:[['劉伯欽','這條水道通到小白龍的洞口。小時候我爹說，裡面有我們家祖傳的鋼叉。'],['孫悟空','祖傳的東西怎麼會在龍的家裡？'],['劉伯欽','我爹釣魚的時候，手滑。'],['小紅帽','有石門擋住，要答對石碑上的題目才會開。']],
 end:[['劉伯欽','前面就是龍潭了。過了這裡，我就真的……'],['孫悟空','你已經說四次了，乾脆一起打完！'],['劉伯欽','……好！']]};
const mq=[['公車緊急煞車，乘客會往哪裡倒？','往前',['往後','往上','不會動'],'身體因慣性保持向前。'],['2 公斤的物體加速度是 3 公尺／秒²，合力是多少？','6 牛頓',['5 牛頓','1.5 牛頓','9 牛頓'],'F＝ma＝2×3＝6。'],['作用力和反作用力的大小有什麼關係？','一樣大',['作用力較大','反作用力較大','沒有關係'],'兩力大小相等、方向相反。'],['甩圈的繩子斷了，球會往哪裡飛？','沿切線方向',['往圓心','背離圓心','停在原地'],'球因慣性沿切線方向飛出。'],['合力是 0，正在運動的物體會怎麼樣？','等速直線前進',['馬上停下','越來越快','轉彎'],'合力為 0，速度不會改變。']];
K.mazeSkin('x2',{door:'石閘門',panel:'龍宮石碑',shut:'石門緊緊關著。附近應該有一塊石碑。',open:'轟隆隆……石門升起來了。',bad:'石碑噴了你一臉水。',c:'#8fb0b8',draw(cx,cy,h,v){R('#6d7f8a',cx-h*.6,cy-h*1.3,h*1.2,h*1.4);for(let i=0;i<3;i++)R('#87a0ac',cx-h*.5+i*h*.35,cy-h*1.2,h*.28,h*1.2);O('#d9b95a',cx,cy-h*.6,h*.16);}});
/* ---- 委託與對話 ---- */
const LUG=['通關文牒','紫金缽盂','錦襴袈裟'],LH=()=>[0,1,2].filter(i=>q()['y_lug'+i]).length;
let lec=0;
function tang(){const n='唐僧',s=q().ylug;
 if(s===1&&LH()===3){q().ylug=2;save.gold+=120;save.items.glass+=1;store();SFX.win();hud();return say([[n,'一件都沒少！善哉善哉。'],['系統','委託完成：💰+120　⏳×1'],[n,'說到行李，貧僧想起一個道理……'],['小紅帽','（快跑）']]);}
 if(s===1)return say([[n,`還差 ${3-LH()} 件。那匹馬一停，貧僧和行李就一起飛出去了。`],['小紅帽','那是慣性。馬停了，你們沒有停。']]);
 if(!s)return say([[n,'施主，貧僧的行李散落一地，可以幫忙找嗎？'],[n,'一件是通關文牒，一件是紫金缽盂，還有一件是錦襴袈裟。']],[['我去找',()=>{q().ylug=1;store();say([['系統','委託「飛出去的行李」：在島上找到 3 件行李。']]);}],['等一下']]);
 const L=()=>say([[n,'施主，凡事要心平氣和，正所謂……（一炷香過去了）……所以說，貧僧剛剛講到哪裡？']],[['我懂了，師父！',()=>{if(++lec%2)say([[n,'你懂了？那貧僧再從頭講一次，確認你真的懂了。']],[['救命啊',()=>say([['孫悟空','師父，馬要跑了！'],[n,'啊！在哪裡？'],['孫悟空','（小聲）快走。']])]]);else say([[n,'善哉，孺子可教。']]);}],['繼續聽',()=>{save.gold+=0;L();}]]);L();}
function tudi(){const n='土地公';if(!q().ytudi){q().ytudi=1;save.items.eraser+=1;store();return say([['孫悟空','土地公！出來！（咚咚咚）'],[n,'來了來了！'],['小紅帽','……你怎麼只穿一隻襪子，還圍著浴巾？'],[n,'我正在洗澡！你們每次都這樣！'],[n,'澗裡那條白龍，是觀音菩薩叫他在這裡等取經人的。他等太久，肚子餓。'],['孫悟空','那他怎麼不先問問我們是誰？'],[n,'你有報上名字嗎？'],['孫悟空','……沒有。'],['系統','土地公塞給你一個 🧽']]);}return say([[n,['我的肥皂不見了……','下次可以先寄信嗎？','頭髮還沒乾，你先等一下。'][Math.floor(Math.random()*3)]]]);}
function cake(){const n='賣胡餅大娘';say([[n,'胡餅！剛出爐的胡餅！撒滿芝麻，外脆內軟！'],[n,'這是從西域傳來的，跟你們要去的方向一樣。']],[['買一個（25 金幣）',()=>{if(save.gold<25){SFX.no();return say([[n,'錢不夠喔，先聞香味就好。']]);}save.gold-=25;save.items.pie+=1;store();hud();SFX.ok();say([['系統','胡餅裝進背包（和蘋果派一樣能回復體力）🥧×1']]);}],['離開']]);}
const has5=()=>cleared(5);
/* ---- 小遊戲一：別讓師父飛出去（慣性、煞車） ---- */
function brake(){const n='馬夫',RD=[{v:6,d:20},{v:8,d:28},{v:10,d:38}];
 const play=()=>{let r=0,ok=0,x=0,v=RD[0].v,lean=0,b=0,ph='go',rt=0,msg='',fly=0;
  const S=j9Scene('y_brake','#bfe3f5','#cfe6b0','別讓師父飛出去','',(g,W,H,now,S)=>{const dt=S.dt||.016,Q=RD[r],gy=H*.62,mx=W/22,hx=W*.26,left=Q.d-x;
   if(ph==='go'){const a=b===2?5:b===1?2:0;v=Math.max(0,v-a*dt);if(v<.15||(b===0&&v<.6&&Q.d-x<3.5))v=0;x+=v*dt;lean=Math.max(0,lean+(b===2&&v>0?1.5:-.8)*dt);
    if(lean>1){ph='end';fly=.01;msg='煞太猛！馬停了，師父還在往前飛。';}
    else if(v<=0){ph='end';const L=Q.d-x;if(L>=0&&L<=3.5){ok++;msg='停得剛剛好！師父還在打瞌睡。';SFX.ok();}else msg=L>3.5?`太早停了，離寺門還有 ${L.toFixed(1)} 公尺。`:'衝過頭了，撞到寺門！';if(L<0||L>3.5)SFX.no();}
    else if(left<-1.5){ph='end';msg='衝過頭了！要早一點輕輕煞車。';SFX.no();}if(ph==='end'){rt=3.2;if(fly)SFX.no();}}
   else{rt-=dt;if(fly)fly+=dt;if(rt<=0){if(++r>2){S.close();return end();}x=0;v=RD[r].v;lean=0;b=0;fly=0;ph='go';hi();}}
   g.fillStyle='#8fb36a';for(let i=0;i<8;i++){const k=((i*W*.22-x*mx*.35)%(W*1.5)+W*1.5)%(W*1.5)-W*.2;g.beginPath();g.arc(k,gy,W*.16,Math.PI,0);g.fill();}
   g.fillStyle='#c9a66a';g.fillRect(0,gy,W,H*.12);g.fillStyle='#a8854f';for(let i=0;i<14;i++){const k=((i*mx*2-x*mx)%(mx*28)+mx*28)%(mx*28)-mx*2;g.fillRect(k,gy+H*.05,mx*.9,4);}
   const px=hx+left*mx;g.fillStyle='#5fd36a88';g.fillRect(px-3.5*mx,gy,3.5*mx,H*.12);g.fillStyle='#b0392c';g.fillRect(px+mx*.6,gy-H*.2,mx*.35,H*.2);g.fillRect(px+mx*2.4,gy-H*.2,mx*.35,H*.2);g.fillStyle='#4d6f7e';g.beginPath();g.moveTo(px,gy-H*.19);g.lineTo(px+mx*1.7,gy-H*.26);g.lineTo(px+mx*3.4,gy-H*.19);g.fill();
   const im=(k,cx,by,h,rot=0)=>{const p=picOK(k);if(!p)return;const w=h*(p.naturalWidth||p.width)/(p.naturalHeight||p.height);g.save();g.translate(cx,by);g.rotate(rot);g.drawImage(p,-w/2,-h,w,h);g.restore();};
   const bob=v>0&&ph==='go'?Math.abs(Math.sin(now/90))*5:0;im('x_horse',hx,gy+H*.06-bob,H*.17);if(fly)im('x_tang',hx+fly*mx*7,gy-H*.06-Math.sin(Math.min(1,fly/1.2)*3.1)*H*.1+Math.min(1,fly/1.2)*H*.1,H*.14,Math.min(1.5,fly*3));else im('x_tang',hx-mx*.3+lean*mx,gy-H*.045-bob,H*.14,lean*.5);
   g.fillStyle='#fff';g.beginPath();g.roundRect(W*.05,H*.11,W*.9,H*.13,12);g.fill();g.fillStyle='#3a2a1a';g.textAlign='left';g.font='900 '+Math.round(Math.min(19,W*.046))+'px sans-serif';g.fillText(`速度 ${v.toFixed(1)} 公尺／秒`,W*.09,H*.155);g.fillText(`離寺門 ${Math.max(0,left).toFixed(1)} 公尺`,W*.52,H*.155);g.font='700 14px sans-serif';g.fillText('師父前傾',W*.09,H*.21);g.fillStyle='#eadfc8';g.fillRect(W*.29,H*.192,W*.6,14);g.fillStyle=lean>.6?'#e23b45':'#f0a02a';g.fillRect(W*.29,H*.192,W*.6*Math.min(1,lean),14);
   if(ph==='end'){g.fillStyle='#5a2f12';g.textAlign='center';g.font='900 '+Math.round(Math.min(20,W*.047))+'px sans-serif';g.fillText(msg,W/2,H*.32);}});
  const hi=()=>{S.T.textContent=`第 ${r+1}／3 次：停在綠色區域裡`;};hi();S.T.style.color='#1f4a6a';S.T.style.textShadow='0 0 5px #fff';
  const box=document.createElement('div');box.style.cssText='position:absolute;left:0;right:0;bottom:18px;display:flex;gap:12px;justify-content:center;padding:0 12px';S.root.appendChild(box);
  [['輕輕拉韁繩',1],['用力拉！',2]].forEach(([t,k])=>{const e=document.createElement('button');e.textContent=t;e.style.cssText='flex:1;max-width:220px;min-height:64px;font-size:19px;touch-action:none;user-select:none;-webkit-user-select:none'+(k===2?';background:#c4362c':'');e.onpointerdown=v_=>{v_.preventDefault();b=k;};e.onpointerup=e.onpointerleave=e.onpointercancel=()=>{if(b===k)b=0;};box.appendChild(e);});
  const end=()=>{if(ok>=2){q().ybrake=1;store();}say([[n,ok===3?'三次都停得穩穩的！':ok===2?'不錯，師父只歪了一點點。':'師父的額頭腫了一個包……'],['唐僧','貧僧明明坐得好好的，為什麼會往前飛？'],['小紅帽','因為慣性。馬停了，可是你的身體還想繼續往前。']].concat(day('ybrake_d',ok*20)));};};
 say([[n,'騎馬最難的不是跑，是停！'],[n,'按住「輕輕拉」慢慢減速，「用力拉」停得快，可是師父會飛出去。'],['唐僧','貧僧可以選擇走路嗎？']],[['上馬！',play],['改天']]);}
/* ---- 小遊戲二：甩圈投壺（圓周運動、切線） ---- */
function touhu(){const n='投壺先生';
 const play=()=>{let r=0,ok=0,a=0,ph='spin',rt=0,msg='',ox=0,oy=0,vx=0,vy=0,tx=.2,ty=.3;const T=[[.8,.24],[.18,.3],[.55,.17]],SP=[2.6,-3.1,3.7];
  const S=j9Scene('y_touhu','#f3e2c0','#d9b98a','甩圈投壺','',(g,W,H,now,S)=>{const dt=S.dt||.016,cx=W/2,cy=H*.6,R_=Math.min(W*.24,H*.15),w=SP[r];[tx,ty]=T[r];const PX=tx*W,PY=ty*H;
   if(ph==='spin'){a+=w*dt;ox=cx+Math.cos(a)*R_;oy=cy+Math.sin(a)*R_;}
   else if(ph==='fly'){ox+=vx*dt;oy+=vy*dt;if(Math.hypot(ox-PX,oy-PY)<Math.max(34,W*.085)){ph='end';rt=2.4;ok++;msg='套中了！';SFX.ok();ox=PX;oy=PY;}else if(ox<-30||oy<-30||ox>W+30||oy>H+30){ph='end';rt=2.6;msg='沒中。放手後，圈圈會沿切線直直飛。';SFX.no();}}
   else{rt-=dt;if(rt<=0){if(++r>2){S.close();return end();}ph='spin';hi();}}
   const k=picOK('x_touhu');if(k){const h=H*.17,q_=h*(k.naturalWidth||k.width)/(k.naturalHeight||k.height);g.drawImage(k,PX-q_/2,PY-h*.45,q_,h);}
   g.strokeStyle='#b98a5a';g.setLineDash([5,8]);g.lineWidth=2;g.beginPath();g.arc(cx,cy,R_,0,7);g.stroke();g.setLineDash([]);
   if(ph==='spin'){g.strokeStyle='#8a5a34';g.lineWidth=4;g.beginPath();g.moveTo(cx,cy);g.lineTo(ox,oy);g.stroke();if(r===0||r===1){const sx=-Math.sin(a)*Math.sign(w),sy=Math.cos(a)*Math.sign(w),L=r===0?R_*1.6:R_*.7;g.strokeStyle='#2f6fd0';g.lineWidth=4;g.setLineDash([8,8]);g.beginPath();g.moveTo(ox,oy);g.lineTo(ox+sx*L,oy+sy*L);g.stroke();g.setLineDash([]);}}
   const m_=picOK('wukong');if(m_){const h=H*.13,q_=h*(m_.naturalWidth||m_.width)/(m_.naturalHeight||m_.height);g.drawImage(m_,cx-q_/2,cy-h*.55,q_,h);}
   g.strokeStyle='#fff';g.lineWidth=13;g.beginPath();g.arc(ox,oy,17,0,7);g.stroke();g.strokeStyle='#e0a02a';g.lineWidth=8;g.beginPath();g.arc(ox,oy,17,0,7);g.stroke();
   if(ph==='end'){g.fillStyle='#5a2f12';g.textAlign='center';g.font='900 '+Math.round(Math.min(21,W*.048))+'px sans-serif';g.fillText(msg,W/2,H*.81);}});
  const hi=()=>{S.T.textContent=`第 ${r+1}／3 圈：`+['看準藍線再放手','換邊轉了！','這次沒有藍線'][r];};hi();S.T.style.color='#5a2f12';S.T.style.textShadow='0 0 6px #fff';
  S.rel=()=>{if(ph!=='spin')return;const s=Math.sign(SP[r]),V=Math.max(420,innerHeight*.7);vx=-Math.sin(a)*s*V;vy=Math.cos(a)*s*V;ph='fly';SFX.step();};S.st=()=>({a,r,ph,tx,ty});window.X7D.th=S;
  const b=document.createElement('button');b.textContent='放手！';b.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:18px;font-size:21px;padding:14px 44px;touch-action:manipulation';b.onpointerdown=e=>{e.preventDefault();S.rel();};S.root.appendChild(b);
  const end=()=>{if(ok>=2){const f=!q().ytouhu;q().ytouhu=1;if(f)save.items.glass+=1;store();}say([[n,ok===3?'三投三中！古時候的客人都要拍手了！':ok===2?'好身手！':'圈圈都送給石頭了。'],['孫悟空','俺老孫的緊箍兒要是也能這樣甩掉就好了。'],['小紅帽','繩子拉著，圈圈才會繞圓；一放手，就沿切線直直飛出去。']].concat(day('ytouhu_d',ok*20)));};};
 say([[n,'投壺！古時候的客人吃飽飯，就來比誰投得準。'],[n,'今天換個玩法：用繩子甩著圈圈轉，看準了就放手！'],['小紅帽','放手以後，會往哪裡飛呢？']],[['我來試',play],['等一下']]);}
/* ---- 小遊戲三：推糧車（F＝ma） ---- */
function cart(){const n='推車大叔',RD=[{m:10,f:10,a:2},{m:20,f:10,a:2},{m:30,f:20,a:2}];
 const play=()=>{let r=0,ok=0,p=1,ph='set',t=0,a=0,tr=0;
  const S=j9Scene('y_cart','#cfe8f5','#d6c08a','推糧車','',(g,W,H,now,S)=>{const dt=S.dt||.016,Q=RD[r],gy=H*.52;if(ph==='go')t+=dt;const off=ph==='go'?Math.max(0,.5*a*t*t)*W*.05:0;
   g.fillStyle='#8fb36a';for(let i=0;i<6;i++){g.beginPath();g.arc(((i*W*.3-off*.4)%(W*1.6)+W*1.6)%(W*1.6)-W*.2,gy,W*.15,Math.PI,0);g.fill();}g.fillStyle='#c9a66a';g.fillRect(0,gy,W,H*.1);g.fillStyle='#a8854f';for(let i=0;i<10;i++)g.fillRect(((i*W*.16-off)%(W*1.6)+W*1.6)%(W*1.6)-W*.2,gy+H*.055,W*.06,4);
   const im=(k,cx,by,h)=>{const q_=picOK(k);if(!q_)return;const w=h*(q_.naturalWidth||q_.width)/(q_.naturalHeight||q_.height);g.drawImage(q_,cx-w/2,by-h,w,h);};
   for(let i=p-1;i>=0;i--)im(i%2?'v_boy':'v_farmer',W*.52-i*W*.055,gy+H*.03+(i%2)*H*.025+(ph==='go'&&a>0?Math.sin(now/80+i)*3:0),H*.12);im('x_cart',W*.72,gy+H*.06,H*.15);
   const ar=(x,y,l,c,tx_)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=7;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y);g.stroke();const s=Math.sign(l);g.beginPath();g.moveTo(x+l+s*13,y);g.lineTo(x+l-s*4,y-11);g.lineTo(x+l-s*4,y+11);g.fill();g.font='900 15px sans-serif';g.textAlign='center';g.fillText(tx_,x+l/2,y-14);};
   ar(W*.45,H*.31,p*W*.045,'#d1442c',`推力 ${p*10} 牛頓`);ar(W*.84,H*.38,-Q.f*W*.0045,'#4a6a8a',`摩擦力 ${Q.f} 牛頓`);
   g.fillStyle='#fff';g.beginPath();g.roundRect(W*.05,H*.115,W*.9,H*.115,12);g.fill();g.fillStyle='#3a2a1a';g.textAlign='center';g.font='900 '+Math.round(Math.min(19,W*.046))+'px sans-serif';g.fillText(`糧車 ${Q.m} 公斤，要用 ${Q.a} 公尺／秒² 加速`,W/2,H*.16);g.font='700 15px sans-serif';g.fillText('每個人出力 10 牛頓　　合力＝質量×加速度',W/2,H*.205);
   if(ph==='go'){g.font='900 '+Math.round(Math.min(20,W*.048))+'px sans-serif';g.fillStyle='#5a2f12';const s=a===Q.a?'加速度剛剛好！':a>Q.a?'太快了，米都灑出來了！':a>0?'太慢了，天黑都到不了。':'完全推不動……';g.fillText(`合力 ${Math.max(0,p*10-Q.f)} 牛頓，加速度 ${a>0?Math.round(a*10)/10:0}`,W/2,H*.7);g.fillText(s,W/2,H*.745);if(t>3.2){if(a===Q.a||++tr>=2){r++;tr=0;if(r>2){S.close();return end();}}ph='set';t=0;p=1;ui();}}});
  S.T.style.color='#1f4a6a';S.T.style.textShadow='0 0 5px #fff';const box=document.createElement('div');box.style.cssText='position:absolute;left:0;right:0;bottom:18px;display:flex;gap:10px;justify-content:center;align-items:center;padding:0 10px';S.root.appendChild(box);
  const ui=()=>{S.T.textContent=`第 ${r+1}／3 車：要幾個人推？`;box.innerHTML='';const B=(t_,f,c)=>{const e=document.createElement('button');e.textContent=t_;e.style.cssText='min-height:56px;min-width:58px;font-size:21px'+(c?';background:'+c:'');e.onclick=f;box.appendChild(e);return e;};B('－',()=>{if(ph==='set'&&p>1){p--;s.textContent=p+' 人';SFX.step();}},'#8a7a5a');const s=document.createElement('b');s.style.cssText='font-size:24px;min-width:74px;text-align:center;color:#4a2f1a';s.textContent=p+' 人';box.appendChild(s);B('＋',()=>{if(ph==='set'&&p<10){p++;s.textContent=p+' 人';SFX.step();}},'#8a7a5a');B('推！',()=>{if(ph!=='set')return;const Q=RD[r];a=(p*10-Q.f)/Q.m;ph='go';t=0;if(a===Q.a){if(!tr)ok++;SFX.ok();}else SFX.no();});};ui();
  const end=()=>{if(ok>=2){q().ycart=1;store();}say([[n,ok===3?'一次就叫對人！你當工頭好了！':ok===2?'省了不少力氣！':'大家都喘得說不出話了……'],['小紅帽','先用質量乘加速度，算出需要的合力，再把摩擦力加回去。'],[n,'原來如此！我以前都是看誰有空就叫誰。']].concat(day('ycart_d',ok*20)));};};
 say([[n,'這幾車糧食要送過橋。推太輕不會動，推太重米會灑出來。'],[n,'每個人出力 10 牛頓，你幫我算要叫幾個人好不好？']],[['來算',play],['等一下']]);}
/* ---- 住戶 ---- */
Object.assign(FOLK,{yinn:{name:'山腳客棧老闆',art:'v_inn2'},yliu:{name:'劉媽媽',art:'grandma'},yshrine:{name:'里社老人',art:'v_monk'},yfish:{name:'漁夫',art:'v_farmer'}});
J9INN.yinn='客官，住店嗎？本店的床特別穩，因為合力永遠是零。';
{const t0=talkFolk;talkFolk=function(id){if(id==='yinn')return innStay();
 if(id==='yliu')return say([['劉媽媽','我家伯欽說「過了前面那座山就不能送」，結果每次都送到人家家門口。'],['劉媽媽','他從小就這樣，一動起來就停不下來。'],['小紅帽','那是慣性。']]);
 if(id==='yfish')return say([['漁夫',has5()?'龍太子變成馬以後，魚都回來了。可是澗邊常常聽到有人在「嘶——」。':'這條澗叫鷹愁澗，水太清了，老鷹看見自己的影子，以為是同伴，就飛下去……撲通。'],['小紅帽','老鷹也太可憐了。']]);
 if(id==='yshrine')return q().yshr?say([['里社老人','那副鞍轡好用吧？我可沒說我是誰，你們也別問。'],['孫悟空','（聞）一股菩薩身邊的味道。']]):quiz3('里社老人','你們的馬沒有鞍轡吧？答對三題，我這副送給你們。','yshr',()=>{save.gold+=100;save.items.pie+=1;return '獲得漂亮的鞍轡（白龍馬很喜歡）、💰+100　🥧×1';},['好孩子，拿去吧。','記得，馬停的時候，人要抓緊。']);
 return t0(id);};}
const J=J9DI;J.x_five=()=>say([['小紅帽',cleared(0)?'山裂成兩半了。悟空說他五百年來都看同一隻螞蟻。':'山頂貼著一張金色的帖子。山腳下好像有一顆毛茸茸的頭。']]);J.x_touhu=()=>touhu();J.x_cart=()=>cart();
/* ---- 開場、結尾 ---- */
const EM=[{img:'y_em1',k:'壓',c1:'#e8dcc0',c2:'#b9a06a',fg:'#6a4a2a',t:'悟空被壓在五行山下，一壓就是五百年。渴了喝露水，餓了吃鐵丸子。他一直記得有個紅帽子的小女孩說：「我明天就來。」'},{img:'y_em2',k:'馬',c1:'#dff0fa',c2:'#8fb8d8',fg:'#2f5f8a',t:'觀音摘下小白龍頸下的明珠，用柳枝沾甘露，往他身上一拂，喊聲「變！」。他就變成一匹白馬，馱著唐僧往西走。'}];
const epi=()=>{if(cleared(5)&&!q().end2){q().end2=1;save.gold+=180;store();
  say([['小白龍','等一下！你們要去哪裡？'],['唐僧','貧僧要去西天取經。'],['小白龍','取經？你怎麼不早說！菩薩叫我在這裡等的就是你啊！'],['孫悟空','你也沒問啊！'],['小紅帽','你們兩個都沒有先問清楚……'],['觀音菩薩','三太子，你吃了人家的馬，就自己當馬吧。']],null,()=>j9Emaki('白龍馬',EM.slice(1),()=>say([['唐僧','你把貧僧的馬吃了？'],['白龍馬','嘶——'],['唐僧','那貧僧騎你，也不算換馬。'],['白龍馬','嘶……'],['劉伯欽','過了前面那座山，我就真的不能再送了。後會有期！'],['孫悟空','他真的走了？'],['劉伯欽','（回頭）……路上小心啊！'],['無知獸的黑影','哼，一個要找書，一個要取經……湊在一起，更麻煩了。'],['系統','奪回《知識之書》第五冊第 2 章：「一推一還，誰也不欠誰」。　💰+180'],['系統','鷹愁澗完成！白龍馬入隊。搭筋斗雲去第 3 島「高老莊」吧。']])));return true;}
 if(!q().yin){q().yin=1;store();j9Emaki('五行山下',EM.slice(0,1),()=>say([['系統','咚！小紅帽從筋斗雲上滾下來。'],['小紅帽','我說明天就來，我真的來了！悟空呢？'],['土地公','（只探出半顆頭）他在五行山下，已經等你五百年啦。'],['小紅帽','五百年？！書裡的時間怎麼過得這麼快！'],['土地公','對了，前面還有個和尚也在找他，說是要去取經。'],['系統','沿著路往北走，找到五行山旁邊的「！」。']]));return true;}return false;};
/* ---- 地圖 ---- */
const N=(x,y)=>K.hs(x>>2,y>>2,21)*.12;
K.world({name:'鷹愁澗',W:36,HH:33,start:[6,28],tree:'x_pinecn',
 land:(x,y)=>{const a=Math.abs((x-17.5)/16.4),b=Math.abs((y-16)/15.2);return a**3.2+b**3.2+.09*Math.sin(x*.9+y*.5)+.07*Math.cos(y*.8-x*.4)<.93-N(x,y);},
 paint({set,get,near,seg,W,HH}){
  for(let y=0;y<HH;y++)for(let x=0;x<W;x++)if(get(x,y)!=='~'){if(y>26&&near(x,y,1))set(x,y,'s');else if((x<9&&y<17&&y>10||x>30&&y>9&&y<21)&&K.hs(x,y,3)<.6)set(x,y,'R');}
  const river=x=>9+Math.round(1.3*Math.sin(x*.42));for(let x=0;x<W;x++){const r=river(x);set(x,r,'~');set(x,r-1,'~');if(river(x+1)!==r)set(x,river(x+1),'~');}
  seg(6,22,6,28);seg(6,22,28,22);seg(28,17,28,22);seg(10,17,28,17);seg(10,13,10,17);seg(10,13,24,13);seg(17,4,17,13);seg(8,5,28,5);seg(6,28,27,28);seg(20,22,20,28);},
 bt:[[14,21],[22,21],[27,18],[10,15],[19,14],[15,12]],
 dec:[{art:'x_five',n:3,x:12,y:20},{art:'x_nimbus',n:1,x:4,y:27,w:2},{art:'x_touhu',n:1,x:17,y:25,w:2},{art:'x_cart',n:1,x:23,y:25,w:2.3},{art:'x_lamp',n:1,x:19,y:24,w:.9},{art:'x_lamp',n:1,x:21,y:24,w:.9},{art:'x_lamp',n:1,x:19,y:27,w:.9},{art:'x_lamp',n:1,x:21,y:27,w:.9},{art:'x_lamp',n:1,x:16,y:6,w:.9},{art:'x_lamp',n:1,x:18,y:6,w:.9},{art:'x_table',n:1,x:14,y:26,w:1.9}],
 houses:[{x:10,y:26,name:'劉伯欽的家',art:'x_hut',bed:1,rm:'xdao',who:'yliu',find:[{gold:30,text:'虎皮底下壓著幾枚銅錢。'}]},{x:26,y:26,name:'山腳客棧',art:'x_inn',inn:1,who:'yinn',find:[]},{x:21,y:4,name:'里社祠',art:'x_temple',rm:'xdao',who:'yshrine',find:[{item:'glass',text:'供桌旁邊有一個沙漏。'}]},{x:12,y:4,name:'漁家',art:'x_hut',rm:'xdao',who:'yfish',find:[{item:'eraser',text:'漁網裡卡著一塊橡皮擦。'}]}],
 npcs:[{id:'smith',name:'打鐵師傅',x:13,y:29,col:'#8a5a3a'},{id:'shop',name:'雜貨擔',x:18,y:29,col:'#b98a4a'}],
 walkers:[{name:'唐僧',art:'x_tang',x:8,y:20,act:tang},{name:'馬夫',art:'v_mason',x:24,y:19,act:brake},{name:'投壺先生',art:'v_trader',x:18,y:25,act:touhu},{name:'推車大叔',art:'v_farmer',x:23,y:27,act:cart},{name:'賣胡餅大娘',art:'v_baker',x:22,y:26,act:cake},{name:'土地公',art:'x_tudi',x:12,y:15,act:tudi},
  {name:'竹馬小孩',art:'v_boy',x:15,y:27,say:['我的竹馬跑得比白馬還快！因為是我自己在跑。','停下來的時候我會往前跌一步，我的竹馬不會，因為它沒有感情。']},{name:'蝦兵',art:'cloud',x:21,y:11,say:['我在站崗，合力是零，所以我一動也不動。','龍太子說他等取經人等到肚子餓。我說可以吃便當，他說便當會動比較新鮮。']},{name:'說書人',art:'v_trader',x:24,y:6,say:['話說那孫悟空，一根毫毛變出百萬猴兵！……他要付多少便當錢啊？','下回分解！什麼？現在就想聽？那要加錢。']},{name:'白龍馬',art:'x_horse',x:20,y:7,when:has5,act:()=>say([['白龍馬','嘶——'],['小紅帽','他好像有話想說？'],['白龍馬','（搖頭）嘶！']])}],
 chests:[[29,27,{gold:60}],[4,23,{item:'pie',q:1}],[31,23,{item:'eraser'}],[27,14,{gold:80,q:1}],[26,6,{item:'glass',q:1}],[9,6,{gold:70}]],
 picks:[{id:'y_lug',names:LUG,art:'x_bundle',when:()=>q().ylug===1,at:[[4,20],[25,15],[13,6]],back:'拿回去給唐僧吧！'}],
 groves:[[9,24,1.6],[17,20,1.8],[24,24,1.4],[30,25,2],[18,15,1.4],[23,15,1.6],[14,15,1.4],[25,20,1.4],[30,6,2],[8,3,1.8],[14,6,1.4],[24,3,1.6],[4,18,1.6],[12,24,1.4],[21,19,1.5],[31,14,1.5],[28,11,1.6],[7,8,1.4]],
 maze,mq,levels,talks,epi,
 marks:{唐僧:()=>q().ylug===2?'':q().ylug===1&&LH()===3?'！':'？',馬夫:()=>q().ybrake?'':'？',投壺先生:()=>q().ytouhu?'':'？',推車大叔:()=>q().ycart?'':'？',土地公:()=>q().ytudi?'':'？'},
 quests:Q=>[['飛出去的行李',Q.ylug===2?'完成':LH()===3&&Q.ylug?'可回報':Q.ylug?'進行中':'未接',Q.ylug===1?`找到 ${LH()}／3 件。`:'唐僧在五行山附近找東西。'],['別讓師父飛出去',Q.ybrake?'完成':'未完成','3 次停穩 2 次。找馬夫。'],['甩圈投壺',Q.ytouhu?'完成':'未完成','3 圈套中 2 圈。在村子廣場。'],['推糧車',Q.ycart?'完成':'未完成','3 車有 2 車一次算對。在村子廣場。'],['里社老人的鞍轡',Q.yshr?'完成':'未完成','過橋到北岸的里社祠，答對三題。']],
 story:['第五冊　西遊記・鷹愁澗','「我明天就來。」\n\n小紅帽只睡了一晚，\n書裡卻過了五百年。','五行山下，\n有隻猴子一直看著路口。\n\n路的另一頭，\n走來一位騎白馬的和尚。'],
 txt:{doneTxt:'鷹愁澗完成！搭筋斗雲去「高老莊」',endTxt:'鷹愁澗完成！白龍馬入隊',slowTxt:'太慢了，石頭把路堵住了…',bart:{0:'mush',1:'ink',2:'cloud',3:'golem',4:'cloud',5:'bailong'}}});
Object.assign(window.X7D,{brake,touhu,cart,epi2:epi});
})();
