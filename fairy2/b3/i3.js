/* 第三冊第 3 島「芝麻島」：課本第 3 章 波動與聲音的世界；《一千零一夜》阿里巴巴與四十大盜（熱油改成敲甕聽音調） */
(function(){const K=X7K,{X,at_,q,quiz3,day,svg,O_,wrap,man,adobe,sh,eye,EMO,card}=K,SB=K.SB,AL=K.AL,MJ=['wood',5,8,'morg'];
K.bank('c3.json?v=3','第 3 章 波動與聲音的世界');
/* ---- 圖（暫代） ---- */
const jar=(c,ex='')=>svg(150,190,`${sh(75,180,52)}${ex}<path ${O_} fill="${c}" d="M48 40H102V56Q142 82 130 140Q122 178 75 180Q28 178 20 140Q8 82 48 56Z"/><ellipse cx="75" cy="40" rx="30" ry="9" fill="#4a2a18" stroke="#fff" stroke-width="5"/><path d="M20 104H130M20 118H130" stroke="#fff6" stroke-width="5"/>`);
K.pics({
 chief:svg(260,280,`${sh(130,266,88)}<g ${O_}><path fill="#3a3a5a" d="M46 262L70 150Q130 128 190 150L214 262Q130 280 46 262Z"/><path fill="#3a3a5a" d="M76 156L24 196L44 222L100 188ZM184 156L236 196L216 222L160 188Z"/><path fill="#c8905a" d="M74 102Q74 48 130 48Q186 48 186 102Q186 158 130 162Q74 158 74 102Z"/><path fill="#1f1a24" d="M76 116Q80 196 130 198Q180 196 184 116Q170 136 150 128Q130 118 110 128Q90 136 76 116Z"/><path fill="#a8323a" d="M62 88Q54 22 130 16Q206 22 198 88Q166 58 130 60Q94 58 62 88Z"/></g><path fill="#ffd34a" d="M130 30l13 16l-13 16l-13 -16z"/><path fill="#3a0f0f" d="M104 136Q130 124 156 136Q160 172 130 176Q100 172 104 136Z"/><path fill="#fff" d="M112 138H148V146H112Z"/>${eye(106,98,8)}${eye(154,98,8)}<path d="M88 78L120 92M172 78L140 92" stroke="#1f1a24" stroke-width="9" stroke-linecap="round"/><path d="M148 88L170 116" stroke="#8a4a3a" stroke-width="5"/><path fill="#ffd34a" d="M54 222Q130 242 206 222L210 242Q130 262 50 242Z"/><path d="M226 210Q262 160 240 108Q232 158 208 188Z" fill="#c9d4de" stroke="#fff" stroke-width="6"/>`),
 morg:man({robe:'#d8506a',hat:'scarf',hc:'#f4c04a',sash:'#3a8a7a',vest:'#f08a9a',ex:'<g><circle cx="160" cy="176" r="26" fill="#ffe9c0" stroke="#fff" stroke-width="6"/><circle cx="160" cy="176" r="26" fill="none" stroke="#c8602a" stroke-width="6"/><g fill="#ffd34a"><circle cx="160" cy="150" r="6"/><circle cx="186" cy="176" r="6"/><circle cx="160" cy="202" r="6"/><circle cx="134" cy="176" r="6"/></g></g>'}),
 c_kasim:man({robe:'#8a4a9a',hc:'#f0e0c0',gem:'#ffd34a',beard:'#2f2a34',vest:'#ffd34a',ex:'<path d="M86 124Q102 112 118 124Q116 138 102 138Q88 138 86 124Z" fill="#6a1a1a"/>'}),
 c_kasimw:man({robe:'#c87a9a',hat:'scarf',hc:'#a8d0c8',sash:'#fff3dc'}),
 c_drumt:man({robe:'#c86a2a',hat:'cap',hc:'#3a6a8a',beard:'#fff',ex:'<g><ellipse cx="102" cy="206" rx="44" ry="13" fill="#fff3dc" stroke="#a8432e" stroke-width="6"/><path fill="#a8432e" d="M58 208Q64 244 102 246Q140 244 146 208Q102 228 58 208Z"/></g>'}),
 c_sesm:man({robe:'#e8c88a',hc:'#fff',beard:'#8a7a6a',vest:'#8a5a34',ex:'<path fill="#8a5a34" stroke="#fff" stroke-width="4" d="M70 188H134L126 226H78Z"/><g fill="#fff3dc"><circle cx="84" cy="186" r="4"/><circle cx="96" cy="182" r="4"/><circle cx="108" cy="185" r="4"/><circle cx="120" cy="183" r="4"/></g>'}),
 c_tailor:man({robe:'#4a7a9a',hc:'#e8d8f0',beard:'#c8c0b8',ex:'<path d="M66 100H138" stroke="#2a2a3a" stroke-width="16"/><path d="M160 150l16 -40" stroke="#c9d4de" stroke-width="5"/>'}),
 c_door:svg(240,230,`${sh(120,218,100)}<path ${O_} fill="#9a8a78" d="M8 216Q10 120 52 66Q90 14 130 18Q196 26 220 110Q234 160 232 216Z"/><path fill="#7a6a5a" d="M66 214V120Q66 74 120 74Q174 74 174 120V214Z"/><path fill="#b8a894" d="M76 214V122Q76 84 118 84V214ZM122 214V84Q164 84 164 122V214Z"/><g fill="none" stroke="#6a5a4a" stroke-width="5"><path d="M84 150q8 -12 16 0t16 0M126 150q8 -12 16 0t16 0M84 176q8 -12 16 0t16 0M126 176q8 -12 16 0t16 0"/></g><g fill="#5a9a4a"><circle cx="36" cy="150" r="13"/><circle cx="208" cy="142" r="13"/><circle cx="60" cy="70" r="11"/></g>`),
 c_cliff:svg(230,220,`${sh(115,208,98)}<path ${O_} fill="#a89078" d="M12 206L30 80L60 96L84 22L128 50L150 14L186 70L214 90L220 206Z"/><path d="M84 22L78 120L96 206M150 14L144 110L160 206M30 80L48 206" stroke="#8a7460" stroke-width="5" fill="none"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M40 150Q26 128 40 106"/><path d="M58 160Q36 128 58 96"/></g>`),
 c_jars:svg(240,180,`${sh(120,168,104)}${[[46,'#c8763a'],[120,'#b8603a'],[194,'#d88a4a']].map(([x,c])=>`<path ${O_} fill="${c}" d="M${x-18} 40H${x+18}V54Q${x+44} 74 ${x+36} 126Q${x+30} 164 ${x} 166Q${x-30} 164 ${x-36} 126Q${x-44} 74 ${x-18} 54Z"/><ellipse cx="${x}" cy="40" rx="20" ry="6" fill="#4a2a18" stroke="#fff" stroke-width="4"/>`).join('')}<path d="M112 28q-12 -14 0 -24M130 28q12 -14 0 -24" stroke="#ffe27a" stroke-width="5" fill="none"/>`),
 c_sesstall:svg(220,200,`${sh(110,188,86)}<path ${O_} fill="#e8b84a" d="M14 74L42 30H178L206 74Z"/><path fill="#fff" d="M54 74L70 30H92L82 74ZM138 74L128 30H150L166 74Z"/><path ${O_} fill="#a8683a" d="M24 188V128H196V188Z"/><path d="M30 78V130M190 78V130" stroke="#8a5230" stroke-width="8"/><g stroke="#fff" stroke-width="4"><path fill="#d8c090" d="M44 128Q46 96 66 96Q86 96 88 128Z"/><path fill="#d8c090" d="M92 128Q94 90 112 90Q132 90 134 128Z"/><path fill="#d8c090" d="M138 128Q140 96 158 96Q176 96 178 128Z"/></g><g fill="#3a2a1a"><circle cx="60" cy="104" r="3"/><circle cx="70" cy="108" r="3"/><circle cx="108" cy="100" r="3"/><circle cx="118" cy="104" r="3"/><circle cx="156" cy="104" r="3"/></g>`),
 c_chalk:svg(100,80,`${sh(50,72,34)}<path ${O_} fill="#fff" d="M18 52L66 20L80 38L32 68Z"/><path d="M26 58L74 28" stroke="#d8dce4" stroke-width="4"/>`),
 c_inn3:adobe('#f0d8a8','#e8b84a','#fff3dc','<path fill="#fff3dc" stroke="#a8683a" stroke-width="5" d="M86 88H164V106H86Z"/><g fill="#3a2a1a"><circle cx="106" cy="97" r="3"/><circle cx="118" cy="94" r="3"/><circle cx="130" cy="99" r="3"/><circle cx="142" cy="95" r="3"/></g>'),
 c_alihome:adobe('#d8b48a','#5a8a4a','#fff3dc','<path d="M168 206l24 -8M172 212l30 -4M178 198l22 -14" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/><path d="M160 178l12 12M172 178l-12 12" stroke="#fff" stroke-width="5"/>'),
 c_rich:adobe('#f4e4f0','#8a4a9a','#ffd34a','<g fill="#ffd34a" stroke="#fff" stroke-width="3"><path d="M50 60l10 -20l10 20zM115 60l10 -20l10 20zM180 60l10 -20l10 20z"/></g>'),
 c_music:adobe('#c8d8e8','#c86a2a','#ffe9a0','<path fill="#a8602a" stroke="#fff" stroke-width="4" d="M44 196Q36 172 54 162Q50 146 62 140L88 104L96 110L74 146Q84 160 72 172Q74 200 58 204Q48 204 44 196Z"/><path d="M190 190v-34l22 -6v32" stroke="#3a4a6a" stroke-width="6" fill="none"/><ellipse cx="184" cy="192" rx="8" ry="6" fill="#3a4a6a"/><ellipse cx="206" cy="184" rx="8" ry="6" fill="#3a4a6a"/>'),
 c_tailorh:adobe('#e4d0b8','#4a7a9a','#f0a0a8','<path d="M26 62Q125 88 224 62" stroke="#7a4a1a" stroke-width="4" fill="none"/><g stroke="#fff" stroke-width="3"><path fill="#a8323a" d="M46 68h44v44h-44z"/><path fill="#3a5a8a" d="M160 68h44v44h-44z"/></g>')});
PICS.maze_gate=PICS.c_door;PICS.chief.h=1.35;
Object.assign(FACE,{'強盜頭目':'chief','莫吉安娜':'morg','卡西姆':'c_kasim','卡西姆太太':'c_kasimw','鼓手老師':'c_drumt','賣芝麻的老闆':'c_sesm','裁縫師傅':'c_tailor','回音小弟':'v_boy','旅館老闆':'v_trader','回音':'c_cliff'});
GUEST.morg={hero:'莫吉安娜',short:'莫吉',atk:24,hp:108,spd:13,move:4,rng:2,atkName:'鈴鼓飛旋',ultName:'最後一支舞'};HITFX.morg='wood';
/* ---- 魔王：大吼一次、回音再打一次；答對就掛吸音布簾 ---- */
FOE.chief={hero:'強盜頭目',short:'頭目',move:3,rng:1,atk:30,hp:460,spd:9,layers:2};J9BOSS.chief=1;HITFX.chief='zap';
const CH=()=>units.find(u=>u.alive&&u.kind==='chief');
{const b0=j9BossAct;j9BossAct=function(e){if(e.kind!=='chief')return b0(e);const s=e.step=((e.step===undefined?-1:e.step)+1)%3;
  if(s===0){tip('chief1','強盜頭目吼一聲，會打兩次：第一次是吼聲，第二次是回音！答對一題就掛上吸音布簾，回音就不見了，他還會愣住。他是雷屬性，怕阿里巴巴的土。');return false;}
  const boom=(r,k,c)=>{SFX.hit();alive('P').forEach((p,i)=>{if(md(p,e)<=r){hit(p,Math.round(st(p).hp*k));addFx('impact',p.x,p.y,i*60,500,{c,shake:12});}});};
  if(s===1){if(e.curt){popup(e.x,e.y,'……聲音呢？','#d8d0f0',true);busy=performance.now()+800;setMsg('布簾把吼聲吸走了，頭目吼了個寂寞');return true;}
   e.echo=1;e.layers=Math.min(3,(e.layers||0)+2);popup(e.x,e.y,'通通不——准——動！','#ffd060',true);boom(3,.07,'#ffe07a');busy=performance.now()+950;setMsg('大吼！3 格內受傷。小心，聲音碰到山壁會彈回來……');return true;}
  if(e.curt){e.curt=0;return false;}
  if(e.echo){e.echo=0;popup(e.x,e.y,'准——動——動——','#c0d8ff',true);boom(9,.1,'#c0d8ff');busy=performance.now()+950;setMsg('回音來了！不管站在哪裡都會受傷');return true;}return false;};
 const c0=j9Cool;j9Cool=function(b){if(LV&&LV.kind==='chief'&&!b){const e=CH();if(e){popup(e.x,e.y,e.echo?'布簾吸掉回音！':'掛上吸音布簾！','#ffe46b',true);e.echo=0;e.curt=1;if(e.layers>0)breakShield(e,e.layers);}return;}return c0(b);};
 const h0=j9Heat;j9Heat=function(){const b=CH();return b?`　山谷裡：${b.curt?'布簾掛好了，沒有回音':b.echo?'回音正要彈回來！':'空蕩蕩的，很容易有回音'}`:h0();};}
/* ---- 關卡 ---- */
const Z=[[['grass',0,3,2,6],['rock',5,2,7,4],['soil',3,6,5,7]],[['rock',0,1,2,3],['mud',4,4,6,6],['grass',1,7,3,8]],[['rock',0,1,1,8],['rock',6,1,7,8],['soil',3,3,4,5]],[['soil',2,2,5,5],['grass',0,6,1,8],['mud',6,3,7,5]],[['rock',0,2,2,4],['rock',5,2,7,4],['grass',2,6,5,8]],[['rock',1,2,3,4],['mud',4,4,6,6],['grass',0,7,2,8]]];
const levels=[
 {name:'樹上的砍柴人',goal:'all',brave:1.35,soft:1.55,tip:'阿里巴巴（土）加入！土剋雷，雷屬性的小妖交給他。他很耐打，讓他站前面。',h:[RED,SB,AL],e:[m('lightning',2,3),m('fire',5,3),m('wood',3,2)],obs:['2,5','6,4'],z:Z[0]},
 {name:'忘記口令的人',goal:'pages',pages:['0,3','7,4','2,1','5,0'],n:30,itemName:'音叉',brave:1.3,soft:1.75,tip:'走到音叉上結束行動就能撿起。四支音叉湊齊，就能敲出打開石門的聲音！',h:[RED,SB,AL],e:[m('lightning',1,4),m('lightning',5,4),m('wood',3,2)],obs:['2,3','5,3'],traps:['3,5'],z:Z[1]},
 {name:'逃出寶庫',goal:'escape',exit:['3,0','4,0'],n:40,brave:1.5,soft:1.2,tip:'四十大盜回來了！40 次行動內讓小紅帽跑到出口，別擋住她的路。',h:[RED,SB,AL],e:[m('lightning',2,3),m('fire',5,3),m('water',3,2)],obs:['2,5','5,5'],traps:['3,4'],z:Z[2]},
 {name:'油甕裡的客人',goal:'survive',n:17,winText:'天亮了，躲在甕裡的強盜全部被請出去了！',brave:1.2,soft:2,tip:'莫吉安娜（木）來幫忙！撐過 17 次行動。木剋土，土屬性的交給她。',h:[RED,AL,MJ],e:[m('earth',1,3),m('lightning',6,3),m('lightning',3,2)],waves:[[m('earth',0,0),m('lightning',7,0)]],obs:['1,6','6,6'],z:Z[3]},
 {name:'回音山谷',goal:'all',brave:1.25,soft:1.65,tip:'小妖分兩批來。先存能量，等第二批到了再放必殺！',h:[RED,SB,AL],e:[m('lightning',1,2),m('fire',5,2),m('wood',3,4),['lightning',4,1,'golem']],waves:[[m('lightning',1,0),m('wood',4,0),m('fire',6,0)]],obs:['3,3','4,5'],traps:['2,5','5,5'],z:Z[4]},
 {name:'強盜頭目',goal:'kill',kind:'chief',bossHp:520,deploy:true,brave:1.25,soft:1.1,tip:'他吼一次會打兩次。答對一題就掛上吸音布簾，把回音擋掉！他是雷屬性，讓阿里巴巴主攻。',h:[RED,SB,AL],e:[m('wood',1,3),m('lightning',6,3),['lightning',4,1,'chief']],obs:['0,4','7,5','3,5'],traps:['2,6','5,6'],z:Z[5]}];
const talks=[
 [['小紅帽','這座島好像一隻耳朵喔。'],['回音','……像一隻耳朵喔……耳朵喔……喔……'],['飛毯','（鑽進小紅帽的斗篷裡，全身發抖）'],['阿里巴巴','噓！上來，快上來！樹上比較安全。'],['小紅帽','你是誰？為什麼蹲在樹上？'],['阿里巴巴','我叫阿里巴巴，是砍柴的。剛剛有四十個強盜，走到大石頭前面喊了一句話，石頭就打開了！'],['辛巴達','喊什麼？'],['阿里巴巴','芝麻——'],['賣芝麻的老闆','來了來了！客人要買幾斤？'],['小妖','樹上有人偷聽！抓下來！']],
 [['阿里巴巴','糟了，我告訴哥哥口令，他一個人跑進寶庫去了！'],['卡西姆','（隔著石門）救命啊——我忘記口令了！大麥開門！小麥開門！綠豆開門！紅豆薏仁開門！'],['小紅帽','他把整間雜糧行都喊完了……'],['卡西姆','珍珠奶茶開門！半糖少冰開門！'],['小紅帽','石門只認得一種聲音：頻率要對，大小也要對。我們去找音叉，敲給它聽！'],['小妖','音叉？你說的是這幾支叉子嗎？我們拿來吃水果了！']],
 [['系統','「芝麻開門！」石門轟隆隆打開了。'],['卡西姆','（沙啞）我……喊了……三百種……穀物……'],['小紅帽','先不要說話，喉嚨的聲帶振動太久，會受傷的。'],['阿里巴巴','你們看，好多寶物！金幣、珠寶、還有……一整櫃的耳塞？'],['小紅帽','為什麼強盜需要耳塞？'],['強盜頭目','因——為——我——講——話——很——大——聲——！'],['辛巴達','快跑！']],
 [['莫吉安娜','我是莫吉安娜，在阿里巴巴家幫忙。今天來了一個賣油的客人，帶了三十九個大油甕，說要借住一晚。'],['小紅帽','賣油的？三十九個？'],['莫吉安娜','我敲了一下。「噹——」這個是空的。「咚。」這個裡面有東西。'],['小紅帽','一樣大的甕，裡面裝了東西，敲起來音調會變低！'],['莫吉安娜','油不會打噴嚏。這個剛剛打了一個。'],['小妖','（從甕裡探出頭）……哈啾！啊。']],
 [['回音小弟','你們要去山谷嗎？那裡有鬼！會學我說話！'],['小紅帽','我們來做實驗。我拍一下手，你數幾秒。'],['系統','啪！……一秒……兩秒……啪。'],['小紅帽','兩秒！聲音走了 680 公尺，一去一回，所以山壁在 340 公尺遠的地方。'],['回音小弟','鬼會量距離嗎？'],['小紅帽','不會。是聲音碰到山壁，彈回來了。這叫「回音」！'],['小妖','我們當鬼當得好好的，你為什麼要說出來！']],
 [['強盜頭目','我——的——寶——物——呢——！'],['回音','寶物呢……物呢……呢……'],['小紅帽','他的聲音好大！連回音都會打人！'],['莫吉安娜','頭目，你每次講話都這麼大聲，是因為生氣嗎？'],['強盜頭目','不——是——！我——聽——不——到——！'],['小紅帽','（咦？他好像不是在兇……）'],['裁縫師傅','接住！這是最厚的布簾，軟軟的，最會吸聲音！'],['小紅帽','謝謝！答對一題，就掛上去！']]];
/* ---- 迷宮 ---- */
const maze={id:'cm3',name:'四十大盜的寶庫',gate:5,wall:'R',gn:'守寶石獅',gear:'caxe',who:'alibaba',loot:[{gold:210},{item:'glass'},{gold:280}],easy:1,party:3,spot:at_(27,13),map:['###############','#E......#..G.X#','#.#####.#.###.#','#.#...#.Q...#.#','#.#.#.#.###.#.#','#...#.#..g#...#','#####.###.#.###','#.........#..c#','#.#####.#.###.#','#.#H#...#.#...#','#.#.#.###.#.#.#','#...#..P#...#.#','#######.#####.#','#c.g..#...g...#','#.###.#.#.#####','#......S#....c#','###############'].reverse(),
 intro:[['阿里巴巴','白天強盜出去了，寶庫裡沒有人。'],['小紅帽','我們不是來拿寶物的，是來找結局的那一頁。'],['卡西姆','那我可以拿一點點……'],['莫吉安娜','不可以。'],['小紅帽','裡面還有一道聲紋門，旁邊放著一排音叉。答對問題，它才會響！']],
 end:[['系統','最裡面沒有金幣，只有一面牆，寫滿了歪歪扭扭的字。'],['小紅帽','「今天大家又說我好兇。」「今天他們跟我說話，我沒聽到。」「今天……」'],['莫吉安娜','這是頭目的日記。'],['系統','牆角靠著一把金色的斧頭，上面刻著：「還給砍柴的人，對不起。」']]};
const mq=[['聲音的高低，由什麼決定？','頻率',['振幅','聲速','顏色'],'振動越快，音調越高。'],['聲音不能在哪裡傳播？','真空',['水裡','鐵裡','空氣裡'],'聲音要靠介質傳播。'],['聲速 340 m/s，2 秒後聽到回音，山壁多遠？','340 公尺',['680 公尺','170 公尺','1360 公尺'],'340 × 2 ÷ 2 ＝ 340。'],['聲波是哪一種波？','縱波',['橫波','光波','繩波'],'介質振動的方向和前進的方向平行。'],['哪一種材料最會吸收聲音？','厚布簾',['石牆','玻璃','鐵板'],'柔軟多孔的材料會吸音。']];
K.mazeSkin('cm3',{door:'聲紋石門',panel:'音叉架',shut:'門上刻著波浪一樣的花紋。旁邊的音叉好像在等人敲。',open:'「嗡——」頻率對了！石門跟著振動，打開了。',bad:'音叉發出「噗」的一聲。',c:'#c8b8e0',draw(cx,cy,h,v){R('#6a5a7a',cx-h*.62,cy-h*1.3,h*1.24,h*1.4);R('#8a7a9a',cx-h*.5,cy-h*1.18,h,h*1.24);for(let r=0;r<3;r++)for(let i=0;i<10;i++)R('#ffe27a',cx-h*.42+i*h*.085,cy-h*(1-r*.32)+Math.sin(i*1.3+r)*h*.08,h*.06,h*.06);}});
/* ---- 委託 ---- */
const done3=()=>cleared(5),CN=()=>[0,1,2].filter(i=>q()['c3_k'+i]).length;
function morg(){const n='莫吉安娜',s=q().c3chk;
 if(s===1&&CN()===3){q().c3chk=2;save.gold+=190;save.items.pie+=1;store();SFX.win();hud();return say([[n,'粉筆齊了！（唰唰唰，跑了一圈）好，全部畫完了。'],['小紅帽','你把每一家的門都畫上同樣的記號？'],[n,'強盜在我們家門口畫了一個「×」，要晚上來。現在每一家都有「×」，讓他們慢慢找。'],['小紅帽','好聰明！'],[n,'缺點是，郵差剛剛坐在地上哭。'],['系統','委託完成：💰+190　🥧×1']]);}
 if(s===1)return say([[n,`還差 ${3-CN()} 支粉筆。天黑以前要畫完喔。`]]);
 if(!s)return say([[n,'你看這扇門，被人用白粉筆畫了一個「×」。'],['小紅帽','是誰畫的？'],[n,'強盜的記號。他們找不到路，就做記號，晚上再來。幫我找三支粉筆，我有一個好主意。']],[['我去找',()=>{q().c3chk=1;store();say([['系統','委託「門上的記號」：找回 3 支粉筆。']]);}],['等一下']]);
 return say([[n,done3()?['頭目現在在我們家幫忙搬油。他說話小聲多了，因為戴了助聽器。','跳舞的時候，我聽得到鼓聲的頻率。心跳會跟著一起跳喔。'][Math.floor(Math.random()*2)]:'聽聲音，比看外表可靠。空的甕最會裝滿的樣子。']]);}
/* 小遊戲一：敲甕聽音調 */
const wave=(g,x,y,w,h,f,a,c,t=0,lw=4)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();for(let i=0;i<=80;i++){const p=i/80,yy=y+Math.sin(p*Math.PI*2*f-t)*h*a;i?g.lineTo(x+p*w,yy):g.moveTo(x,yy);}g.stroke();};
function jars(){const n='莫吉安娜';
 const play=()=>{const A=shuffle([1,1,1,0,0,0]),mark=[0,0,0,0,0,0],hd=[0,0,0,0,0,0];let last=-1,t=0,res=0,lt=0;
  const pos=(W,H,i)=>[W*(.2+(i%3)*.3),H*(.2+Math.floor(i/3)*.185)];
  const S=j9Scene('c3_jar','#4a3a5a','#c88a5a','哪幾個甕裡躲著人？','',(g,W,H,now,S)=>{const dt=S.dt||.016;t+=dt;lt+=dt;const f=Math.round(Math.min(18,W*.043)),s=Math.min(W*.24,H*.15);
   card(g,W,H*.065,f*2.4,'#0004','點甕敲敲看。躲著人的甕，音調比較低',f);
   for(let i=0;i<6;i++){const [x,y]=pos(W,H,i),sk=i===last&&lt<.4?Math.sin(lt*60)*3:0,p=picOK(i%2?'c_jarA':'c_jarB');if(p)g.drawImage(p,x-s*.42+sk,y,s*.84,s*1.06);if(mark[i]){g.fillStyle='#fff';g.font='900 '+Math.round(s*.5)+'px sans-serif';g.textAlign='center';g.fillText('×',x,y+s*.78);}g.fillStyle='#fff';g.font='900 '+(f-2)+'px sans-serif';g.textAlign='center';g.fillText(hd[i]?A[i]?'咚。':'噹——':'？',x,y-2);if(res&&A[i]){const e=picOK('mush');if(e)g.drawImage(e,x-s*.25,y-s*.22,s*.5,s*.5);}}
   g.fillStyle='#fffbe8';g.beginPath();g.roundRect(W*.05,H*.575,W*.9,H*.13,14);g.fill();if(last>=0){wave(g,W*.08,H*.655,W*.84,H*.045,A[last]?3:8,Math.max(.25,1-lt*.5),A[last]?'#a8432e':'#2f7ab8',lt*10);g.fillStyle='#3a2a1a';g.textAlign='center';g.font='900 '+f+'px sans-serif';g.fillText(`第 ${last+1} 個甕的聲音`,W/2,H*.6);}else{g.fillStyle='#8a7a6a';g.textAlign='center';g.font='900 '+f+'px sans-serif';g.fillText('敲了以後，這裡會畫出聲音的波形',W/2,H*.65);}
   if(res)card(g,W,H*.72,f*2.4,res===2?'#1f7a3a':'#b02a1a',res===2?'三個都找到了！':'有人沒抓到，再聽聽看',f);},(px,py,S)=>{for(let i=0;i<6;i++){const [x,y]=pos(S.W,S.H,i),s=Math.min(S.W*.24,S.H*.15);if(Math.abs(px-x)<s*.55&&py>y-14&&py<y+s*1.15){last=i;lt=0;hd[i]=1;res=res===2?2:0;tone(A[i]?170:470,A[i]?.35:.7,{type:'triangle',vol:.4});ui();}}});
  const B=K.bar(S),ui=()=>{S.T.textContent=`記號 ${mark.reduce((a,b)=>a+b,0)}／3`;B.clear();if(res===2)return B.add('全部請出來！',()=>{S.close();end();},'#e2553d');if(last>=0)B.add(mark[last]?`第 ${last+1} 個：擦掉記號`:`第 ${last+1} 個：畫上 ×`,()=>{mark[last]^=1;SFX.step&&SFX.step();ui();},'#6a4a8a');B.add('打開檢查',()=>{if(mark.reduce((a,b)=>a+b,0)!==3){S.T.textContent='要剛好畫三個記號';SFX.no();return;}if(mark.every((x,i)=>x===A[i])){res=2;SFX.win();}else{res=1;SFX.no();setTimeout(()=>{if(res===1)res=0;},1600);}ui();},'#e2553d');};ui();K._jar={A};
  const end=()=>{const f=!q().c3jar;q().c3jar=1;if(f)save.gold+=130;store();hud();say([['小妖','你怎麼知道我在裡面？我明明憋著氣！'],[n,'甕告訴我的。裝了東西，振動變慢，聲音就變低了。'],['小妖','……下次我躲在鋼琴裡。'],['小紅帽','那會更明顯喔。']].concat(day('c3jar_d',34)));};};
 say([[n,'院子裡有六個一樣大的油甕，其中三個躲著小妖。'],['小紅帽','打開來看不就好了？'],[n,'打開他們就跑了。先用聽的！']],[['來聽聽看',play],['改天']]);}
/* 小遊戲二：石門的聲音鎖 */
function gate(){const n='阿里巴巴',RD=[['又高又小聲',6,.35,'蚊子'],['又低又大聲',2,1,'老牛'],['不高不低、普通大聲',4,.65,'芝麻老闆']];
 const play=()=>{let r=0,fq=3,am=.65,t=0,ok=0,open=0,tries=0;
  const S=j9Scene('c3_gate','#5a4a6a','#b89a7a','石門的聲音鎖','',(g,W,H,now,S)=>{const dt=S.dt||.016;t+=dt;if(ok)open=Math.min(1,open+dt*1.5);const c=RD[r],f=Math.round(Math.min(19,W*.045));
   card(g,W,H*.07,f*3.8,'#0004',`這道門要聽「${c[0]}」的聲音，像${c[3]}一樣`,f);
   const x=W*.08,w=W*.84,y=H*.19,h=H*.2;g.fillStyle='#8a7a6a';g.fillRect(x,y,w,h);g.fillStyle='#2a2030';g.fillRect(x+w/2-w*.5*open,y,w*open,h);if(open<1){g.save();g.globalAlpha=1-open;wave(g,x+12,y+h/2,w-24,h*.4,c[1],c[2],'#ffe27a',0,6);g.restore();}
   g.fillStyle='#fffbe8';g.beginPath();g.roundRect(x,H*.42,w,h,14);g.fill();wave(g,x+12,H*.42+h/2,w-24,h*.4,fq,am,'#2f7ab8',t*3,5);
   g.fillStyle='#fff';g.textAlign='center';g.font='900 '+f+'px sans-serif';g.fillText('門上的波形',W/2,y-6);g.fillText('你的聲音',W/2,H*.42-6);g.font='700 '+f+'px sans-serif';g.fillText(`音調 ${['','很低','低','偏低','中','偏高','高','很高'][fq]}　　響度 ${am>.9?'大聲':am>.5?'普通':'小聲'}`,W/2,H*.655);});
  const snd=()=>tone(110*fq,.6,{type:'triangle',vol:.12+am*.45});
  const B=K.bar(S),ui=()=>{S.T.textContent=`第 ${r+1}／3 道門`;B.clear();if(ok)return B.add(r<2?'下一道門':'走進去',()=>{if(r>=2){S.close();return end();}r++;ok=0;open=0;ui();},'#e2553d');
   B.add('音調 ▲',()=>{fq=Math.min(7,fq+1);snd();},'#2f7ab8');B.add('音調 ▼',()=>{fq=Math.max(1,fq-1);snd();},'#2f7ab8');B.add('大聲一點',()=>{am=am<.5?.65:1;snd();},'#c86a2a');B.add('小聲一點',()=>{am=am>.9?.65:.35;snd();},'#c86a2a');B.add('對著門喊！',()=>{tries++;snd();const c=RD[r];if(fq===c[1]&&Math.abs(am-c[2])<.05){ok=1;SFX.win();ui();}else{SFX.no();S.T.textContent=fq!==c[1]?(fq<c[1]?'音調太低了，波要擠一點':'音調太高了，波要鬆一點'):am<c[2]?'太小聲，波要高一點':'太大聲，波要矮一點';}},'#e2553d');};ui();K._gate={set:(a,b)=>{fq=a;am=b;},RD};
  const end=()=>{const f=!q().c3gate;q().c3gate=1;if(f)save.items.glass+=1;store();say([[n,tries<=3?'一次就對！你的耳朵比石頭還靈！':'三道門都開了！我哥哥喊了三百次，你只試了 '+tries+' 次。'],['小紅帽','波擠在一起，頻率高，音調就高。波長得高，振幅大，就大聲。'],['卡西姆','（沙啞）原來不是……雜糧的問題……']].concat(day('c3gate_d',tries<=4?38:24)));};};
 say([[n,'石門會聽聲音。音調、大小聲都要對，它才會開。'],['小紅帽','門上畫著波浪，那就是它要的聲音！']],[['來開門',play],['改天']]);}
/* 小遊戲三：回音測距 */
function echo(){const n='回音小弟',RD=[['最近的山壁',340,2],['後面的大山',340,4],['左邊的小懸崖',340,1],['海底（水中聲速 1500）',1500,2]];
 const play=()=>{let r=0,ok=0,ph=0,t=0,sel=null;const ans=()=>RD[r][1]*RD[r][2]/2,opts=()=>{const [,v,s]=RD[r],a=ans();return shuffle([a,v*s,...shuffle([a/2,v*s*2,a+v/2]).slice(0,2)].filter((x,i,A)=>A.indexOf(x)===i));};
  const S=j9Scene('c3_echo','#8fc8e8','#e8d0a0','用回音量距離','',(g,W,H,now,S)=>{const dt=S.dt||.016;const c=RD[r],T=c[2],sea=r===3,f=Math.round(Math.min(19,W*.045));if(ph===1){t+=dt*1.2;if(t>=T){t=T;ph=2;SFX.tick();ui();}}
   if(sea){g.fillStyle='#2f7ab8';g.fillRect(0,H*.24,W,H*.34);}
   card(g,W,H*.07,f*2.4,'#0004',c[0]+'有多遠？',f+1);
   const x0=W*.16,x1=W*.84,y=H*.38,p=t/T,go=p<.5?p*2:2-p*2;g.fillStyle=sea?'#0000':'#a89078';g.beginPath();g.moveTo(x1,H*.24);g.lineTo(W,H*.2);g.lineTo(W,H*.56);g.lineTo(x1-W*.02,H*.56);g.fill();
   /* 海底：聲納往正下方打，碰到海床再回來 */
   if(sea){const yt=H*.27,yb=H*.55,cx=W*.14;g.fillStyle='#2f7ab8';g.fillRect(0,H*.24,W,H*.34);g.fillStyle='#8fc8e8';g.fillRect(0,H*.19,W,H*.05);g.fillStyle='#5a4a3a';g.beginPath();g.moveTo(0,H*.585);g.lineTo(0,yb);for(let i=0;i<=8;i++)g.lineTo(W*i/8,yb+(i%2?H*.008:0));g.lineTo(W,H*.585);g.fill();EMO(g,'⛵',cx,H*.225,W*.13);if(ph){const yy=yt+(yb-yt-26)*go,d=p<.5?1:-1;g.strokeStyle='#fff';g.lineWidth=5;for(let i=0;i<3;i++){g.beginPath();g.arc(cx,yy-d*i*12,20+i*2,(d>0?Math.PI/2:-Math.PI/2)-.8,(d>0?Math.PI/2:-Math.PI/2)+.8);g.stroke();}}}
   else{EMO(g,sea?'⛵':'🙋',x0,sea?H*.27:y+H*.06,W*.13);if(ph){const xx=x0+W*.06+(x1-x0-W*.08)*go;g.strokeStyle=p<.5?'#e2553d':'#2f5ab8';if(sea)g.strokeStyle='#fff';g.lineWidth=5;for(let i=0;i<3;i++){g.beginPath();const d=p<.5?1:-1;g.arc(xx-d*(i*12),y,20+i*2,d>0?-.8:Math.PI-.8,d>0?.8:Math.PI+.8);g.stroke();}}}
   g.fillStyle='#fff';g.beginPath();g.roundRect(W*.28,H*.47,W*.44,f*2.6,12);g.fill();g.fillStyle='#2a3a4a';g.textAlign='center';g.font='900 '+(f+6)+'px sans-serif';g.fillText(`${t.toFixed(1)} 秒`,W/2,H*.47+f*1.75);
   if(ph===2)card(g,W,H*.585,f*3.9,sel===null?'#0004':sel===ans()?'#1f7a3a':'#b02a1a',sel===null?`聲速 ${c[1]} m/s，來回 ${T} 秒。單程是多少公尺？`:`${sel===ans()?'答對！':'要記得除以 2！'}${c[1]} × ${T} ÷ 2 ＝ ${ans()} 公尺`,f);});
  const B=K.bar(S),ui=()=>{S.T.textContent=`第 ${r+1}／4 個　答對 ${ok}`;B.clear();if(ph===0)B.add(r===3?'發出聲納！':'大喊一聲！',()=>{ph=1;t=0;tone(520,.35,{type:'triangle',vol:.4});setTimeout(()=>tone(520,.35,{type:'triangle',vol:.14}),RD[r][2]/1.2*1000);B.clear();},'#e2553d');
   if(ph===2&&sel===null)opts().forEach(o=>B.add(o+' m',()=>{sel=o;if(o===ans()){ok++;SFX.ok();}else SFX.no();ui();},'#2f7ab8'));if(sel!==null)B.add(r<3?'下一個':'完成',()=>{if(r>=3){S.close();return end();}r++;ph=0;t=0;sel=null;ui();},'#e2553d');};ui();
  const end=()=>{const w=ok>=3;if(w){const f=!q().c3echo;q().c3echo=1;if(f)save.gold+=140;store();hud();}say([[n,w?`答對 ${ok} 個！所以……真的沒有鬼？`:`答對 ${ok} 個。時間是一去一回，要除以 2 喔！`],['小紅帽','沒有鬼，只有你自己的聲音，走很遠以後回家。'],[n,'那我以後都要跟它說「歡迎回來」。'],['回音','……歡迎回來……回來……']].concat(w?day('c3echo_d',ok*10):[]));};};
 say([[n,'喂——！'],['回音','喂——喂——'],[n,'你看！牠每次都學我！'],['小紅帽','我們用它來量距離好不好？聲音一秒大約走 340 公尺。']],[['來量量看',play],['改天']]);}
K.pics({c_jarA:jar('#c8763a'),c_jarB:jar('#b0603a')});
/* ---- 住戶 ---- */
Object.assign(FOLK,{c3inn:{name:'旅館老闆',art:'v_trader'},c3ali:{name:'阿里巴巴的太太',art:'v_girl'},c3rich:{name:'卡西姆',art:'c_kasim'},c3mus:{name:'鼓手老師',art:'c_drumt'},c3tail:{name:'裁縫師傅',art:'c_tailor'}});
J9INN.c3inn='歡迎來到芝麻綠豆旅館！牆壁裡塞了棉花，隔壁打呼你也聽不到。';
{const t0=talkFolk;talkFolk=function(id){if(id==='c3inn')return innStay();
 if(id==='c3mus')return q().c3mus?say([['鼓手老師','同樣的 Do，用鼓、用笛子、用琴來演奏，聽起來都不一樣。'],['小紅帽','因為音色不同，波形不一樣！']]):quiz3('鼓手老師','學音樂要先會聽。答對三題，我就讓你敲這面鼓！','c3mus',()=>{save.gold+=170;save.items.eraser+=1;return '💰+170　🧽×1';},['咚咚咚！好耳力！','你的節奏感很好。飛毯的就……牠一直慢半拍。']);
 if(id==='c3ali')return say([['阿里巴巴的太太','他昨天帶了一袋金幣回來，我去跟嫂嫂借秤，她在秤底偷偷塗了蜂蜜。'],['小紅帽','為什麼？'],['阿里巴巴的太太','黏住一枚，她就知道我們在秤什麼了。……做壞事的人，都很有創意。']]);
 if(id==='c3rich')return say(cleared(1)?[['卡西姆','（寫紙條）醫生說，一個月不能說話。'],['小紅帽','聲帶需要休息。'],['卡西姆','（寫紙條）也好。我第一次聽到我太太說了什麼。原來她講話很好笑。']]:[['系統','屋子裡沒有人。桌上留著一張紙條：「我去去就回，帶三十匹驢子的份。」'],['小紅帽','……三十匹？']]);
 if(id==='c3tail')return say([['裁縫師傅','有一天，有人蒙住我的眼睛，帶我去一間屋子補衣服。'],['小紅帽','那你怎麼知道去了哪裡？'],['裁縫師傅','用聽的。左邊有打鐵聲，右邊有水聲，走三十步有回音。我閉著眼睛都找得到。'],['小紅帽','好厲害！'],['裁縫師傅','謝謝。不過這條手帕我忘記拿下來，已經戴三天了。']]);
 return t0(id);};}
const J=J9DI;J.c_jars=()=>jars();J.c_cliff=()=>echo();J.c_door=()=>gate();
J.c_sesstall=()=>say([['小紅帽','攤子上全部都是芝麻。黑芝麻、白芝麻、會開門的芝麻……'],['賣芝麻的老闆','會開門的那種賣完了。']]);
/* ---- 開場、結尾 ---- */
const EM=[{img:'c3_em1',k:'耳',c1:'#e8dcc0',c2:'#a8906a',fg:'#4a3418',t:'有一座小島，形狀像一隻大耳朵。島上的每一座山都會說話。你說一句，它也說一句，一個字都不會漏。'},{img:'c3_em2',k:'開',c1:'#fff0c8',c2:'#c89a4a',fg:'#6a3a0a',t:'砍柴的阿里巴巴躲在樹上，看見四十個強盜走到大石頭前面，喊了一聲：「芝麻，開門！」石頭就轟隆隆地打開了。'},{img:'c3_em3',k:'甕',c1:'#3a2a4a',c2:'#c8763a',fg:'#ffe9b0',t:'半夜，莫吉安娜提著燈走進院子。她拿起湯匙，在油甕上輕輕敲了一下。「噹——」空的。「咚。」……這一個，裡面有人。'},{img:'c3_em4',k:'聽',c1:'#e0ecff',c2:'#ffb86a',fg:'#2a3a6a',t:'布簾落下來，山谷第一次變得這麼安靜。頭目愣在那裡，用手摸著自己的耳朵。他說：「原來……外面的聲音，這麼小。」'}];
const epi=()=>{if(done3()&&!q().end3c){q().end3c=1;save.gold+=210;store();
  say([['強盜頭目','（愣愣地看著布簾）……好……安靜……'],['小紅帽','你可以小聲一點說話，我們都聽得到喔。'],['強盜頭目','什——麼——？'],['莫吉安娜','他不是在兇我們。他是聽不清楚，所以以為大家也聽不清楚。']],null,()=>j9Emaki('安靜的山谷',EM.slice(3),()=>say([['強盜頭目','我年輕的時候在打鐵店工作，一天敲十個小時，沒有戴耳塞。後來，大家講話我都聽不清楚。'],['強盜頭目','我講話越來越大聲，大家就越來越怕我。怕久了，就說我是強盜。'],['小紅帽','那……寶庫裡的耳塞？'],['強盜頭目','是想送給打鐵店的學徒的。可是我一開口，他們就跑了。'],['阿里巴巴','所以你們沒有搶東西？'],['強盜頭目','……搶了。對不起。別人說我是強盜，說久了，我就想，那就當強盜吧。'],['莫吉安娜','東西還回去，明天來我們家幫忙搬油。薪水照算。'],['卡西姆','（舉起紙條）我也要當他的朋友。我現在也不能說話。'],['小紅帽','噪音會傷害聽力，傷了就很難好。耳塞要一開始就戴！'],['系統','頭目從最大的油甕裡，拿出一張捲起來的紙：莎赫札德的第三個結局！'],['無知獸的黑影','「聽起來很兇，就是壞人」……多好用啊。他們怎麼會停下來聽他說話呢？'],['無知獸的黑影','好，那下一座島，我讓你們連影子都不敢看。'],['阿里巴巴','我也跟你們去！我什麼都不會，就會砍柴。'],['辛巴達','船壞的時候很需要你。我的船常常壞。']],null,()=>K.palace('今天的王宮特別安靜。國王坐在寶座上，兩隻手摀著耳朵，又放開，又摀住。',[['莎赫札德','「……於是，頭目聽見了自己的心跳聲。」故事說完了。'],['國王','你說山裡沒有鬼，只有回音。你怎麼知道？'],['莎赫札德','他們拍了手，數了秒，還量出了距離。'],['國王','（對著空蕩蕩的大廳）……喂。'],['回音','……喂……'],['國王','（數手指）……不到一秒。這個大廳，比我想的小。'],['國王','把高塔裡的人帶來。他們在上面喊了那麼久，我從來沒有仔細聽，他們到底在喊什麼。'],['系統','那天晚上，高塔第一次開了一扇窗。塔裡的人喊的是：「晚餐可以不要再吃豆子了嗎——」'],['系統','找回第三個結局：「先聽清楚，再下結論。」　💰+210'],['系統','芝麻島完成！找飛毯，飛往第 4 島「神燈島」吧。']]))));return true;}
 if(cleared(4)&&!q().c3val){q().c3val=1;store();say([['回音小弟','原來是回音！我要去跟大家說！大——家——！'],['回音','大家……家……'],['小紅帽','頭目往寶庫那邊去了。我們也進去看看，他到底在藏什麼。'],['系統','寶庫就在石門旁邊，阿里巴巴還記得口令。']]);return true;}
 if(cleared(2)&&!q().c3jars){q().c3jars=1;store();j9Emaki('油甕裡的聲音',EM.slice(2,3),()=>say([['阿里巴巴','跑回家了，應該安全了吧。……咦，院子裡怎麼有那麼多油甕？']]));return true;}
 if(cleared(0)&&!q().c3tree){q().c3tree=1;store();j9Emaki('芝麻開門',EM.slice(1,2),()=>say([['阿里巴巴','我把這件事告訴我哥哥，他說他要去「看一看」。已經去半天了。'],['小紅帽','我有不好的預感……去中間那座山看看！']]));return true;}
 if(!q().c3in){q().c3in=1;store();j9Emaki('芝麻島',EM.slice(0,1),()=>say([['辛巴達','哇，這麼大的耳朵！喂——有人在嗎——！'],['回音','……有人在嗎……在嗎……嗎……'],['辛巴達','有喔！在這裡！'],['回音','……在這裡……這裡……裡……'],['辛巴達','那你出來啊！'],['小紅帽','大叔，你在跟自己聊天。'],['系統','沿著路走，找到大樹旁邊的「！」。']]));return true;}return false;};
/* ---- 地圖：一隻大耳朵。外圈是村子，中間是寶庫山，兩個中間隔著一條彎彎的水道，耳垂是碼頭 ---- */
const W=45,HH=38,CX=22,CY=17,rr=(x,y)=>Math.hypot((x-CX)/18.6,(y-CY)/14.6);
K.world({name:'芝麻島',W,HH,start:[17,33],trees:['c_fig','c_palm','c_fig','c_cactus'],
 land:(x,y)=>rr(x,y)<1&&!(x>34&&y>13&&y<21)||Math.hypot((x-17)/8,(y-31)/4.8)<1,
 paint({set,get,near,seg}){for(let y=0;y<HH;y++)for(let x=0;x<W;x++){if(get(x,y)==='~')continue;const r=rr(x,y),a=Math.atan2(y-CY,x-CX);if(r>.52&&r<.64&&!(a>1.75&&a<2.5))set(x,y,'~');else if(near(x,y,1)&&r>.6)set(x,y,'s');else if(r<.52)set(x,y,(x*7+y*5)%11<2?'R':'.');}
  [[6,14],[12,7],[15,9],[25,3],[29,5],[34,10],[33,24],[29,28],[24,30],[5,20],[10,27],[12,32],[23,32],[19,27],[33,7],[12,24],[36,23],[20,8],[14,20],[30,16],[21,20],[26,22],[18,30],[24,34],[8,11]].forEach(([x,y])=>{if('.gfsR'.includes(get(x,y)))set(x,y,'TSA'[(x+y)%3]);});
  [[27,13],[26,13],[27,14],[28,13],[25,15],[26,15]].forEach(([x,y])=>set(x,y,'.'));
  seg(17,27,17,33);seg(7,10,7,24);seg(7,10,12,10);seg(12,6,12,10);seg(12,6,32,6);seg(32,6,32,9);seg(32,9,36,9);seg(36,9,36,12);seg(7,24,10,24);seg(10,24,10,27);seg(10,27,31,27);seg(31,25,31,27);seg(31,25,35,25);seg(17,17,17,27);seg(17,17,27,17);seg(24,14,24,17);},
 bt:[[15,29],[26,18],[19,15],[8,17],[24,5],[35,11]],
 dec:[{art:'c_carpet',n:1,x:20,y:32,w:2.2},{art:'c_door',n:2,x:24,y:13,w:3.4},{art:'c_cliff',n:1,x:28,y:4,w:2.8},{art:'c_jars',n:1,x:9,y:20,w:2.6},{art:'c_sesstall',n:1,x:14,y:33,w:2.4},{art:'c_cactus',n:1,x:21,y:23,w:1.2}],
 houses:[{x:20,y:29,name:'芝麻綠豆旅館',art:'c_inn3',inn:1,who:'c3inn',find:[]},{x:9,y:14,name:'阿里巴巴的家',art:'c_alihome',who:'c3ali',bed:1,find:[{gold:100,text:'米缸底下藏著一袋金幣，上面寫：「買鞋子給孩子」。……放回去一半。'}]},{x:15,y:5,name:'卡西姆的豪宅',art:'c_rich',who:'c3rich',away:()=>!cleared(1),find:[{item:'pie',text:'冰窖裡有一塊派，標籤上寫著「不准吃」。'}]},{x:20,y:4,name:'樂器行',art:'c_music',who:'c3mus',find:[{item:'eraser',text:'樂譜夾裡有一塊橡皮擦，擦掉走音專用。'}]},{x:27,y:29,name:'裁縫鋪',art:'c_tailorh',who:'c3tail',find:[{gold:90,text:'布捲裡掉出幾枚金幣。落在軟布上，一點聲音都沒有。'}]}],
 npcs:[{id:'smith',name:'鐵匠',x:33,y:26,col:'#8a5a3a'},{id:'shop',name:'雜貨商',x:13,y:26,col:'#b98a4a'}],
 walkers:[{name:'莫吉安娜',art:'morg',x:9,y:22,act:morg},{name:'阿里巴巴',art:'alibaba',x:26,y:15,act:gate},{name:'回音小弟',art:'v_boy',x:30,y:7,act:echo},{name:'賣芝麻的老闆',art:'c_sesm',x:15,y:31,say:['芝麻——？有有有！要黑的還是白的？','拜託大家不要再對我的攤子喊「開門」了。我這是攤子，沒有門。']},{name:'鼓手老師',art:'c_drumt',x:22,y:7,when:()=>q().c3mus,say:['敲輕一點，振幅小；敲重一點，振幅大。音調都一樣喔。','飛毯！不要在鼓上睡覺！']},{name:'卡西姆太太',art:'c_kasimw',x:17,y:7,say:['他說要去「散散步」，還帶了三十匹驢子。誰散步帶驢子？','我以前都不知道，安靜的先生這麼可愛。']},{name:'駱駝',art:'c_camel',x:26,y:26,say:['（牠的耳朵轉來轉去，好像聽到了什麼。）','（「哞——」）……這聲音，好像不太對。']},{name:'強盜頭目',art:'chief',x:10,y:17,when:done3,say:['（小聲）……這樣的音量，可以嗎？','我戴了助聽器。原來鳥叫是這樣的聲音。','我去打鐵店教學徒戴耳塞。他們這次沒有跑。']}],
 chests:[[5,17,{gold:150}],[34,22,{item:'pie',q:1}],[20,13,{gold:190,q:1}],[37,10,{item:'glass'}],[11,31,{item:'eraser',q:1}],[27,21,{gold:160}]],
 picks:[{id:'c3_k',name:'粉筆',art:'c_chalk',when:()=>q().c3chk===1,at:[[22,31],[10,8],[20,20]],back:'拿回去給莫吉安娜吧！'}],
 groves:[[14,28,2],[28,26,2]],
 maze,mq,levels,talks,epi,
 marks:{莫吉安娜:()=>q().c3chk===2?'':q().c3chk===1&&CN()===3?'！':'？',阿里巴巴:()=>q().c3gate?'':'？',回音小弟:()=>q().c3echo?'':'？'},
 quests:Q=>[['門上的記號',Q.c3chk===2?'完成':CN()===3&&Q.c3chk?'可回報':Q.c3chk?'進行中':'未接',Q.c3chk===1?`找到 ${CN()}／3 支粉筆。`:'西邊的莫吉安娜需要幫忙。'],['哪個甕裡躲著人',Q.c3jar?'完成':'未完成','敲甕聽音調，找出三個小妖。阿里巴巴家旁邊的油甕。'],['石門的聲音鎖',Q.c3gate?'完成':'未完成','調對音調和大小聲。中間山上的阿里巴巴。'],['用回音量距離',Q.c3echo?'完成':'未完成','4 題對 3 題。北邊山壁的回音小弟。'],['鼓手的考驗',Q.c3mus?'完成':'未完成','到樂器行答對三題。']],
 story:['第三冊　一千零一夜・芝麻島','飛毯載著大家，\n飛進一座像耳朵的小島。\n\n「你好！」\n「……你好……你好……」','每個人都說，山裡住著鬼，\n會學人說話。\n\n「有人看過嗎？」\n「……看過嗎……過嗎……」'],
 txt:{doneTxt:'芝麻島完成！搭飛毯去「神燈島」',endTxt:'芝麻島完成！先聽清楚，再下結論',slowTxt:'太慢了，石門又關起來了…',bart:{0:'alibaba',1:'c_door',2:'ink',3:'c_jarA',4:'c_cliff',5:'chief'}}});
Object.assign(window.X7D,{jars,gate,echo,morg});
})();
