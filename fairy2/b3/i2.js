/* 第三冊第 2 島「銅瓶島」：課本第 2 章 認識物質的世界；《一千零一夜》漁夫與瓶中精靈、四色魚的湖 */
(function(){const K=X7K,{X,at_,q,quiz3,day,svg,O_,wrap,man,adobe,sh,eye,EMO,card}=K,SB=K.SB,FM=['earth',2,8,'hasan'];
K.bank('c2.json?v=3','第 2 章 認識物質的世界');
/* 鹽田：把「雪地」換成白色的鹽 */
K.setPic('tx_snow',svg(256,256,`<rect width="256" height="256" fill="#f4f6f4"/><path d="M0 64H256M0 192H256M64 0V256M192 0V256" stroke="#d4dee0" stroke-width="7"/><g fill="#fff"><path d="M30 24l14 8l-14 8l-14 -8zM120 100l16 9l-16 9l-16 -9zM220 40l14 8l-14 8l-14 -8zM96 220l14 8l-14 8l-14 -8zM214 150l16 9l-16 9l-16 -9z"/></g><g fill="#cfe4ec"><circle cx="150" cy="40" r="5"/><circle cx="40" cy="130" r="5"/><circle cx="160" cy="222" r="5"/></g>`));K.PIC('tx3_salt')&&K.setPic('tx_snow',K.PIC('tx3_salt'));
/* ---- 圖（暫代） ---- */
const JF=(m=1)=>`${eye(100,96,8)}${eye(146,96,8)}${m?'<path d="M84 78L112 88M162 78L134 88" stroke="#1a3a5a" stroke-width="7" stroke-linecap="round"/>':'<path d="M86 82Q98 74 110 82M136 82Q148 74 160 82" stroke="#1a3a5a" stroke-width="5" fill="none" stroke-linecap="round"/>'}`,HAT=`<path fill="#ffb13d" ${O_} d="M78 66Q84 28 123 26Q162 28 168 66Q123 48 78 66Z"/><path fill="#e2453a" d="M123 34l9 11l-9 11l-9 -11z"/>`;
const GAS=m=>svg(246,270,`<g ${O_}><path fill="#8fc8ea" opacity=".92" d="M112 262Q150 240 118 214Q96 194 60 186Q22 170 40 140Q20 110 58 98Q62 46 123 46Q184 46 188 98Q226 110 206 140Q224 170 186 186Q150 196 146 214Q140 244 112 262Z"/></g><g fill="#fff" opacity=".6"><circle cx="58" cy="142" r="16"/><circle cx="190" cy="150" r="14"/><circle cx="160" cy="172" r="10"/><circle cx="84" cy="170" r="11"/></g>${HAT}${JF(m)}<path d="M98 126Q123 ${m?112:146} 148 126" stroke="#1a3a5a" stroke-width="6" fill="none" stroke-linecap="round"/>`);
K.pics({
 c_jgas:GAS(1),c_jinn:GAS(0),
 c_jliq:svg(246,270,`${sh(123,254,96)}<g ${O_}><path fill="#4aa8e0" d="M20 236Q40 214 62 218Q50 150 60 104Q66 48 123 46Q180 48 186 104Q196 150 184 218Q210 214 228 236Q200 262 123 260Q46 262 20 236Z"/></g><path d="M74 130Q70 180 82 214M170 140Q176 180 166 208" stroke="#bfe6ff" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#8fd0f4" stroke="#fff" stroke-width="3"><path d="M40 150q12 18 0 26q-12 -8 0 -26zM212 140q12 18 0 26q-12 -8 0 -26z"/></g>${HAT}${JF(1)}<path d="M100 130q12 -10 23 0t23 0" stroke="#1a3a5a" stroke-width="6" fill="none" stroke-linecap="round"/>`),
 c_jsol:svg(246,270,`${sh(123,254,90)}<g ${O_}><path fill="#a8dcf4" d="M52 250L36 170L62 108L86 58L123 42L164 60L186 108L212 172L194 250Z"/></g><path d="M62 108L100 140L86 200L52 250M186 108L150 142L164 204L194 250M100 140H150M86 200H164" stroke="#fff" stroke-width="5" fill="none"/><path fill="#d8f2ff" d="M100 140H150L164 200H86Z"/>${HAT}${JF(1)}<path d="M104 126H144" stroke="#1a3a5a" stroke-width="7" stroke-linecap="round"/>`),
 hasan:man({robe:'#6a8a5a',vest:'#e8d8b0',sash:'#a8683a',hat:'cap',hc:'#c8603a',hc2:'#fff3dc',beard:'#8a7a6a',ex:'<path d="M168 226V110" stroke="#7a4a1a" stroke-width="7"/><path d="M168 110Q206 120 196 176Q180 196 150 180Q150 130 168 110Z" fill="#fff6" stroke="#e8dcc0" stroke-width="4"/><path d="M160 130L194 150M154 152L190 176M184 122L158 176" stroke="#e8dcc0" stroke-width="3"/>'}),
 c_jar:svg(170,210,`${sh(84,198,56)}<path ${O_} fill="#c8823a" d="M66 34H104V62Q150 86 140 140Q132 196 84 198Q38 196 30 140Q20 86 66 62Z"/><path fill="#e8a858" d="M56 90Q44 130 56 168Q66 180 62 150Q58 120 68 92Z"/><path fill="#7a8490" stroke="#fff" stroke-width="5" d="M58 18H112V40H58Z"/><path d="M34 120H138M34 134H138" stroke="#8a4a1a" stroke-width="5"/><g fill="#5ab0a0"><circle cx="108" cy="104" r="8"/><circle cx="120" cy="156" r="7"/><circle cx="90" cy="172" r="6"/></g>`),
 c_net:svg(210,170,`${sh(104,160,80)}<path d="M28 158V44M182 158V44" stroke="#fff" stroke-width="15"/><path d="M28 158V44M182 158V44" stroke="#8a5a34" stroke-width="9"/><path fill="#fff5" stroke="#d8c8a0" stroke-width="4" d="M28 50Q104 96 182 50V110Q104 160 28 110Z"/><path d="M54 62L90 134M90 76L130 134M130 76L160 122M156 62L118 136M122 78L82 132M86 74L46 120" stroke="#d8c8a0" stroke-width="3"/><path fill="#ff9a5a" stroke="#fff" stroke-width="3" d="M96 104Q112 92 126 104L136 96V114L126 108Q112 118 96 104Z"/>`),
 c_sep:svg(230,190,`${sh(115,178,90)}<path ${O_} fill="#a8683a" d="M18 172V112H212V172Z"/><path fill="#8a5230" d="M18 112H212V124H18Z"/><g ${O_}><path fill="#fff" d="M24 108Q30 84 58 84Q86 84 92 108Z"/></g><g fill="#a87a4a"><circle cx="48" cy="96" r="4"/><circle cx="66" cy="100" r="4"/></g><g fill="#4a5060"><circle cx="58" cy="92" r="4"/><circle cx="76" cy="98" r="4"/></g><path d="M120 108V34M106 60H168" stroke="#7a828c" stroke-width="7"/><path ${O_} fill="#dff4ff" d="M134 44H176L160 72V92H150V72Z"/><path fill="#5ab4e8" stroke="#fff" stroke-width="4" d="M138 94H174V112H138Z"/><path fill="#d83a3a" stroke="#fff" stroke-width="4" d="M184 78Q184 54 198 54Q212 54 212 78H204Q204 64 198 64Q192 64 192 78Z"/>`),
 c_sweet:svg(220,210,`${sh(110,198,84)}<path ${O_} fill="#e86a8a" d="M14 74L44 30H176L206 74Z"/><path fill="#fff" d="M52 74L68 30H92L82 74ZM138 74L128 30H152L168 74Z"/><path ${O_} fill="#a8683a" d="M24 196V128H196V196Z"/><path d="M30 78V130M190 78V130" stroke="#8a5230" stroke-width="8"/><g stroke="#fff" stroke-width="4"><path fill="#ffe0f0" d="M50 126V92H78V126Z"/><path fill="#ffb8d0" d="M96 126V88H124V126Z"/><path fill="#ff8ab0" d="M142 126V92H170V126Z"/></g>`),
 c_gas3:svg(220,170,`${sh(110,158,88)}<path ${O_} fill="#8a5230" d="M14 152V118H206V152Z"/>${[['#ffd0d0',44],['#e0ffe0',110],['#dfe8ff',176]].map(([c,x])=>`<path ${O_} fill="${c}" d="M${x-10} 30H${x+10}V56Q${x+28} 66 ${x+26} 114H${x-26}Q${x-28} 66 ${x-10} 56Z"/><path fill="#8a5a34" d="M${x-12} 20H${x+12}V36H${x-12}Z"/><text x="${x}" y="98" font-size="32" font-weight="900" text-anchor="middle" fill="#3a4a5a">?</text>`).join('')}`),
 c_saltp:svg(170,130,`${sh(84,118,66)}<path ${O_} fill="#fff" d="M18 112L62 38Q84 14 106 38L152 112Q84 128 18 112Z"/><path d="M62 60L48 98M88 48V104M112 66L126 100" stroke="#cfdfe4" stroke-width="5"/>`),
 c_saltbag:svg(100,110,`${sh(50,102,32)}<path ${O_} fill="#d8c090" d="M20 98Q12 56 36 40L32 22H68L64 40Q88 56 80 98Z"/><path d="M34 40H66" stroke="#8a5a34" stroke-width="6"/><path fill="#fff" d="M36 22Q50 6 64 22Z"/><path d="M40 72h20M50 62v20" stroke="#8a5a34" stroke-width="5"/>`),
 c_fish4:svg(180,130,`<ellipse cx="90" cy="114" rx="70" ry="10" fill="#0001"/><g stroke="#fff" stroke-width="4">${[['#fff',30,34],['#e2453a',90,24],['#3a7ad8',42,84],['#ffd34a',104,78]].map(([c,x,y])=>`<path fill="${c}" ${c==='#fff'?'stroke="#b8c8d4"':''} d="M${x} ${y}Q${x+22} ${y-20} ${x+44} ${y}L${x+58} ${y-12}V${y+12}L${x+44} ${y}Q${x+22} ${y+20} ${x} ${y}Z"/>`).join('')}</g><g fill="#1a1a24"><circle cx="40" cy="32" r="3"/><circle cx="100" cy="22" r="3"/><circle cx="52" cy="82" r="3"/><circle cx="114" cy="76" r="3"/></g>`),
 c_inn2:adobe('#e8d0a8','#c8823a','#fff3dc','<path fill="#fff3dc" stroke="#c8823a" stroke-width="5" d="M88 88H162V106H88Z"/><path fill="#c8823a" d="M118 91h14v4q8 4 4 9h-22q-4 -5 4 -9z"/>'),
 c_fhome:adobe('#c8b48a','#5a8ab0','#ffd97a','<path d="M170 86Q206 100 226 190" stroke="#e8dcc0" stroke-width="3" fill="none"/><path fill="#fff4" stroke="#e8dcc0" stroke-width="3" d="M176 84Q214 110 224 180L196 190Q200 130 176 84Z"/>'),
 c_saltho:adobe('#f4efe4','#8ab8c8','#fff','<path fill="#fff" stroke="#cfdfe4" stroke-width="4" d="M14 216L38 178Q46 168 56 178L80 216Z"/>'),
 c_lab:adobe('#d4c4e4','#7a5ab0','#ffe9a0','',`<path ${O_} fill="#dff4ff" d="M92 76V44Q92 14 125 14Q158 14 158 44V76Z"/><circle cx="116" cy="50" r="9" fill="#8fd0f4"/><circle cx="134" cy="38" r="7" fill="#ffb8d0"/><circle cx="136" cy="62" r="6" fill="#b8f0b8"/>`),
 c_dye:adobe('#f0c8a8','#e2453a','#3a7ad8','<path d="M20 60Q125 96 232 60" stroke="#7a4a1a" stroke-width="4" fill="none"/><g stroke="#fff" stroke-width="3"><path fill="#ffd34a" d="M40 66h28v40h-28z"/><path fill="#5a9a5a" d="M80 74h28v40h-28z"/><path fill="#c85a9a" d="M142 74h28v40h-28z"/><path fill="#3a7ad8" d="M182 66h28v40h-28z"/></g>'),
 c_sweetm:man({robe:'#e86a8a',hc:'#fff',gem:'#e86a8a',sash:'#fff3dc',vest:'#ffd0dc'}),
 c_gasdr:man({robe:'#6a5ab0',hat:'scarf',hc:'#ffe9a0',sash:'#fff',ex:'<g fill="none" stroke="#3a2a1a" stroke-width="4"><circle cx="84" cy="98" r="13"/><circle cx="120" cy="98" r="13"/><path d="M97 98H107"/></g><path fill="#b8f0ff" stroke="#fff" stroke-width="4" d="M150 176V160H164V176L176 206H138Z"/>'}),
 c_saltm:man({robe:'#8ab8c8',hc:'#e8f0f0',beard:'#c8d0d4',skin:'#c88a54',sash:'#5a7a8a'}),
 c_dyer:man({robe:'#c85a9a',hat:'scarf',hc:'#ffd34a',sash:'#3a7ad8',vest:'#e88ab8'}),
 c_hold:man({robe:'#5a9a8a',hc:'#d8c0f0',skin:'#a88ac8',ex:'<path d="M78 124Q102 108 126 124Q124 138 102 136Q80 138 78 124Z" fill="#8a6ab0"/>'})});
PICS.maze_gate=PICS.c_jar;
const ST=['c_jsol','c_jliq','c_jgas'],SN=['固態','液態','氣態'],setJ=k=>{const p=PICS[ST[k]];PICS.jinn={h:1.45,src:p.src,img:p.img};try{SPR.delete('pic:jinn');}catch(e){}};setJ(2);
Object.assign(FACE,{'瓶中精靈':'c_jinn','漁夫哈山':'hasan','糖水姐姐':'c_sweetm','氣體博士':'c_gasdr','鹽田老闆':'c_saltm','染布娘':'c_dyer','憋氣的居民':'c_hold','四色魚':'c_fish4','旅館老闆':'v_trader'});
GUEST.hasan={hero:'漁夫哈山',short:'哈山',atk:21,hp:120,spd:8,move:3,rng:2,def:.92,atkName:'撒網',ultName:'第四次撒網'};HITFX.hasan='earth';
/* ---- 魔王：固態太硬、氣態打不到，答對把他變成液態 ---- */
FOE.jinn={hero:'瓶中精靈',short:'精靈',move:3,rng:3,atk:28,hp:420,spd:8,layers:3};J9BOSS.jinn=1;HITFX.jinn='fire';
const JN=()=>units.find(u=>u.alive&&u.kind==='jinn'),stt=e=>e.st===undefined?2:e.st;
{const b0=j9BossAct;j9BossAct=function(e){if(e.kind!=='jinn')return b0(e);const s=e.step=((e.step===undefined?-1:e.step)+1)%3;
  if(s===0){tip('jinn1','精靈會變成三種狀態。固態太硬，氣態抓不到，只有液態才打得痛！答對一題，就用加熱或冷卻把他變成液態。他是火屬性，讓辛巴達的水主攻。');return false;}
  if(e.wet>0){e.wet--;popup(e.x,e.y,'嘩啦……站不直','#8fd0ff',true);busy=performance.now()+650;setMsg('精靈還是一灘水，趁現在快打！');return s===1;}
  if(s===1){const to=stt(e)===0?2:0;e.st=to;e.layers=3;setJ(to);popup(e.x,e.y,to?'蒸發！變成氣態':'結冰！變成固態',to?'#e0f4ff':'#bfe8ff',true);SFX.step&&SFX.step();busy=performance.now()+850;setMsg(to?'精靈變成一團煙，拳頭都打不到。答對就降溫，讓他凝結成水！':'精靈凍成一大塊冰，硬邦邦。答對就加熱，讓他熔化成水！');return true;}
  if(stt(e)===1)return false;const gas=stt(e)===2;SFX.hit();popup(e.x,e.y,gas?'熱蒸氣噴發！':'冰塊衝撞！','#ffd0a0',true);alive('P').forEach((p,i)=>{if(md(p,e)<=(gas?4:2)){hit(p,Math.round(st(p).hp*(gas?.09:.15)));addFx(gas?'splash':'impact',p.x,p.y,i*60,500,{c:'#dff4ff',shake:10});}});busy=performance.now()+900;setMsg(gas?'熱騰騰的蒸氣噴了出來，4 格內都燙傷':'冰塊撞過來，2 格內的人受重傷');return true;};
 const c0=j9Cool;j9Cool=function(b){if(LV&&LV.kind==='jinn'&&!b){const e=JN();if(e){const g=stt(e);if(g!==1){e.st=1;setJ(1);popup(e.x,e.y,g===2?'降溫，凝結成水！':'加熱，熔化成水！','#ffe46b',true);if(e.layers>0)breakShield(e,e.layers);}e.wet=2;}return;}return c0(b);};
 const h0=j9Heat;j9Heat=function(){const b=JN();return b?`　精靈現在是：${SN[stt(b)]}${stt(b)===1?'，快打！':stt(b)===2?'，打不到':'，太硬了'}`:h0();};
 const s0=startLevel;startLevel=function(...a){setJ(2);return s0(...a);};}
/* ---- 關卡 ---- */
const Z=[[['water',5,3,7,9],['grass',0,2,1,4],['soil',2,5,4,6]],[['soil',2,2,5,5],['rock',0,0,1,1],['grass',6,6,7,8]],[['mud',0,2,1,7],['soil',3,3,4,5],['grass',6,2,7,7]],[['water',3,3,5,5],['grass',0,6,2,8],['rock',6,1,7,2]],[['rock',1,2,2,3],['water',5,4,7,5],['soil',2,6,5,8]],[['water',2,4,5,5],['grass',0,6,1,8],['soil',6,6,7,8]]];
const levels=[
 {name:'撒四次網',goal:'all',brave:1.6,soft:.95,tip:'小妖來搶漁網了！水剋火，火屬性的交給辛巴達；木屬性的讓小紅帽燒。',h:[RED,SB],e:[m('fire',2,3),m('wood',5,3),m('fire',4,1)],obs:['2,5'],z:Z[0]},
 {name:'全村憋著氣',goal:'pages',pages:['0,3','7,4','2,1','5,0'],n:27,itemName:'空氣樣本',brave:1.5,soft:1.1,tip:'走到樣本瓶上結束行動就能撿起。帶四瓶空氣回去化驗，看看黑煙到底是什麼！',h:[RED,SB],e:[m('fire',1,4),m('wood',5,4),m('wood',3,2)],obs:['2,3','5,3'],traps:['3,5'],z:Z[1]},
 {name:'打開瓶蓋',goal:'escape',exit:['3,0','4,0'],n:38,brave:1.6,soft:.95,tip:'漁夫哈山（土）加入，土剋雷。精靈出來了！38 次行動內讓小紅帽跑到出口。',h:[RED,SB,FM],e:[m('fire',2,3),m('lightning',5,3),m('wood',3,2)],obs:['2,5','5,5'],traps:['3,4'],z:Z[2]},
 {name:'四色湖變黑了',goal:'survive',n:16,winText:'湖水洗乾淨了，四色魚游回來了！',brave:1.35,soft:1.35,tip:'撐過 16 次行動，保護四色湖。小妖會分兩批來，體力少的人先退後。',h:[RED,SB,FM],e:[m('fire',1,3),m('lightning',6,3),m('wood',3,2)],waves:[[m('fire',0,0),m('lightning',7,0)]],obs:['1,6','6,6'],z:Z[3]},
 {name:'鹽田大作戰',goal:'all',brave:1.35,soft:1.4,tip:'小妖分兩批來偷鹽。先存能量，等第二批到了再放必殺！',h:[RED,SB,FM],e:[m('fire',1,2),m('lightning',5,2),m('wood',3,4),['fire',4,1,'golem']],waves:[[m('fire',1,0),m('wood',4,0),m('lightning',6,0)]],obs:['3,3','4,5'],traps:['2,5','5,5'],z:Z[4]},
 {name:'瓶中精靈',goal:'kill',kind:'jinn',bossHp:460,deploy:true,brave:1.25,soft:1.05,tip:'答對一題就把他變成液態，只有液態打得痛！他是火屬性，讓辛巴達主攻。',h:[RED,SB,FM],e:[m('fire',1,3),m('lightning',6,3),['fire',4,1,'jinn']],obs:['0,4','7,5','3,5'],traps:['2,6','5,6'],z:Z[5]}];
const talks=[
 [['漁夫哈山','我每天只撒四次網，多一次都不撒。這是我爺爺的規矩。'],['系統','第一次，撈到一隻破靴子。第二次，一罐泥沙。第三次，一堆碎瓦片。'],['辛巴達','你撈到的東西，跟我船底的東西一樣。'],['漁夫哈山','第四次……好重！是一個銅瓶，瓶口用鉛封起來了。'],['小紅帽','瓶子裡有聲音：「你們瓶什麼把我關起來！」'],['飛毯','（嚇到捲成一條春捲）'],['小妖','那個瓶子是黑影大人的！交出來！']],
 [['憋氣的居民','（臉色發紫，拚命比手畫腳）'],['小紅帽','你們怎麼都不呼吸？'],['憋氣的居民','（用力吐一口氣）瓶子會冒黑煙！黑煙是詛咒，吸到會變成青蛙！'],['辛巴達','誰說的？'],['憋氣的居民','大家都說啊！（又吸一大口氣，閉緊嘴巴）'],['小紅帽','人不呼吸才會出事。我們把空氣裝起來化驗，就知道那是什麼了。'],['小妖','不准化驗！不然就沒有人會怕了！']],
 [['小紅帽','試紙從藍色變成粉紅色，黑煙裡面有水！'],['氣體博士','石灰水沒有變混濁，也沒有怪味道。這就是熱熱的水蒸氣，遇到冷空氣變成小水滴。'],['漁夫哈山','那我就放心打開囉。（啵！）'],['瓶中精靈','哈——啊——！四百年了！'],['漁夫哈山','恭喜你自由了！是不是要給我三個願望？'],['瓶中精靈','第一個一百年，我想報答救我的人。第二個一百年，我也這麼想。第三個一百年，還是沒有人來。'],['瓶中精靈','第四個一百年，我發誓：誰放我出來，我就罰誰！'],['小紅帽','這是什麼規定啊！快跑！']],
 [['四色魚','救命，我們分不出誰是誰了！'],['小紅帽','湖水怎麼是黑的？白魚、紅魚、藍魚、黃魚，全部變成黑魚了！'],['染布娘','黑墨水不是一種顏色，是好多種顏色混在一起。用紙條沾水，讓顏色慢慢爬，就會分開來。'],['小紅帽','這叫「層析」！好，我們把整座湖洗乾淨！'],['小妖','我們好不容易才弄髒的耶！']],
 [['鹽田老闆','海水曬一曬，水跑掉了，鹽就留下來。這塊田，我們家曬了一百年。'],['辛巴達','我以為鹽是從罐子裡長出來的。'],['小紅帽','精靈是熱的，等他變冷，就會縮回去。可是要怎麼讓他自己進瓶子呢？'],['漁夫哈山','我有一個辦法。……不過要先把這些偷鹽的趕走。'],['小妖','鹽歸正傳，這些鹽我們全都要了！']],
 [['瓶中精靈','跑啊！怎麼不跑了？'],['漁夫哈山','精靈先生，我可以問一個問題嗎？你這麼大，瓶子這麼小，你真的是從裡面出來的？'],['瓶中精靈','當然是！'],['漁夫哈山','我不信。聽說的事，我要親眼看到才算。'],['小紅帽','（小聲）高招！他氣炸了，要動手了！'],['瓶中精靈','等我教訓完你們，再證明給你看！'],['小紅帽','記得：固態、氣態都不好打。答對一題，把他變成液態！']]];
/* ---- 迷宮 ---- */
const maze={id:'cm2',name:'銅瓶的裡面',gate:5,wall:'R',gn:'鹽晶石像',gear:'cjar',who:'fire',loot:[{gold:180},{item:'glass'},{gold:240}],easy:1,party:3,spot:at_(20,11),map:['###############','#X#...#......c#','#Q#.#.#.#####.#','#...#...#...#.#','#c#.#####.#.#.#','#...#..g..#...#','#.###.#####.###','#...#...#...g.#','###.###.#.###.#','#...#...#...#.#','#.###.#.###.#.#','#.....#.P.H.#.#','###.###.#.###.#','#g..#...#...c.#','#.###.#####.#.#','#S....#E......#','###############'],
 intro:[['小紅帽','瓶子裡面……怎麼比外面還大？'],['漁夫哈山','難怪他說很擠還住了四百年。'],['小紅帽','有一扇用鹽結成的門，旁邊放著一只蒸發皿。答對問題，鹽就會溶掉！']],
 end:[['系統','瓶底刻滿了一條一條的線，一條代表一天。整整四百年。'],['小紅帽','他一定很寂寞吧。'],['系統','角落放著一個小小的銅瓶，上面寫著：「送給第一個聽我說話的人。」']]};
const mq=[['食鹽水裡，食鹽是什麼？','溶質',['溶劑','溶液','沉澱'],'被溶解的是溶質，水是溶劑。'],['水蒸氣變成小水滴，叫做什麼？','凝結',['熔化','蒸發','燃燒'],'氣態變液態就是凝結。'],['10 公克的鹽加 90 公克的水，濃度是多少？','10%',['9%','90%','11%'],'10÷（10＋90）＝10%。'],['讓餘燼的線香重新燒起來的是？','氧氣',['氮氣','二氧化碳','水蒸氣'],'氧氣會幫助燃燒。'],['從沙裡面挑出鐵粉，用什麼最快？','磁鐵',['濾紙','火','水'],'鐵會被磁鐵吸引，沙不會。']];
K.mazeSkin('cm2',{door:'鹽結成的門',panel:'蒸發皿',shut:'門是一整塊鹽，敲不破。旁邊的蒸發皿好像有機關。',open:'水流出來，鹽慢慢溶掉，門不見了！',bad:'蒸發皿冒出一個「×」形的泡泡。',c:'#cfe4ec',draw(cx,cy,h,v){R('#dfeaec',cx-h*.62,cy-h*1.3,h*1.24,h*1.4);for(let i=0;i<9;i++)R(['#fff','#cfe0e6','#eef6f8'][i%3],cx-h*.56+(i%3)*h*.38,cy-h*(1.22-Math.floor(i/3)*.44),h*.34,h*.38);}});
/* ---- 委託 ---- */
const done2=()=>cleared(5),SN_=()=>[0,1,2].filter(i=>q()['c2_s'+i]).length;
function saltm(){const n='鹽田老闆',s=q().c2salt;
 if(s===1&&SN_()===3){q().c2salt=2;save.gold+=160;save.items.glass+=1;store();SFX.win();hud();return say([[n,'一袋、兩袋……第三袋怎麼溼溼的，還變輕了？'],['小紅帽','它掉在水邊。鹽溶進水裡，看不到，可是沒有消失。'],[n,'那我把那邊的水舀回來曬一曬，鹽就回來了！'],['系統','委託完成：💰+160　沙漏×1']]);}
 if(s===1)return say([[n,`還差 ${3-SN_()} 袋。記得，不要用溼的手拿！`]]);
 if(!s)return say([[n,'小妖打翻了我的車，有三袋鹽滾走了。'],['小紅帽','我幫你找！'],[n,'你真是「鹽」而有信。……我每天都講這句，我太太已經不笑了。']],[['我去找',()=>{q().c2salt=1;store();say([['系統','委託「滾走的鹽袋」：找回 3 袋鹽。']]);}],['等一下']]);
 return say([[n,['溶解不是消失，曬乾就回來了。跟我的薪水不一樣。','今天太陽很好，鹽會長得又大又漂亮。慢慢曬，顆粒才會大。'][Math.floor(Math.random()*2)]]]);}
/* 小遊戲一：分開沙、鹽、鐵粉 */
function sep(){const n='漁夫哈山';
 const play=()=>{let iron=0,wet=0,sand=0,dry=0,msg='盤子裡有沙、鹽和鐵粉。要分成三堆，第一步用什麼？',good=1,steps=0,t=0;
  const P=[...Array(54)].map((_,i)=>({k:i%3,x:Math.random(),y:Math.random()}));
  const S=j9Scene('c2_sep','#e8c890','#c8a070','把三種東西分開','',(g,W,H,now,S)=>{t+=S.dt||.016;const f=Math.round(Math.min(19,W*.045)),cx=W/2,cy=H*.3;
   g.fillStyle='#fff';g.beginPath();g.ellipse(cx,cy,W*.36,H*.115,0,0,7);g.fill();g.fillStyle=wet&&!dry?'#8fd0f4':'#eef0ee';g.beginPath();g.ellipse(cx,cy,W*.33,H*.1,0,0,7);g.fill();
   P.forEach(p=>{if(p.k===0&&iron||p.k===1&&sand||p.k===2&&wet&&!dry)return;const a=p.x*6.28,r=Math.sqrt(p.y)*.85;g.fillStyle=['#3a4050','#b8864a','#fff'][p.k];g.strokeStyle=p.k===2?'#8aa0ac':'#0000';g.lineWidth=1.5;const x=cx+Math.cos(a)*r*W*.33,y=cy+Math.sin(a)*r*H*.1,s=p.k===2?7:5;g.fillRect(x-s/2,y-s/2,s,s);if(p.k===2)g.strokeRect(x-s/2,y-s/2,s,s);});
   [['鐵粉',iron,'#3a4050'],['沙',sand,'#b8864a'],['鹽',dry,'#fff']].forEach(([a,on,c],i)=>{const x=W*(.2+i*.3),y=H*.52;g.fillStyle='#fff8';g.beginPath();g.ellipse(x,y,W*.12,H*.028,0,0,7);g.fill();if(on){g.fillStyle=c;g.beginPath();g.moveTo(x-W*.08,y+4);g.lineTo(x,y-H*.05);g.lineTo(x+W*.08,y+4);g.fill();}g.fillStyle='#3a2a1a';g.textAlign='center';g.font='900 '+f+'px sans-serif';g.fillText(a+(on?' ✔':''),x,y+H*.055);});
   if(wet&&!dry){g.fillStyle='#1a5a8a';g.font='900 '+f+'px sans-serif';g.textAlign='center';g.fillText('（鹽溶在水裡，看不見）',cx,H*.17);}
   card(g,W,H*.61,f*3.9,good?'#3a5a3a':'#a83a2a',msg,f);});
  const B=K.bar(S),fin=()=>{if(iron&&sand&&dry){SFX.win();B.clear();B.add('完成！',()=>{S.close();end();},'#e2553d');}},act=(k)=>{steps++;good=1;
   if(k==='m'){if(iron)msg='鐵粉已經吸走了。';else if(sand&&dry){iron=1;}else{iron=1;msg='鐵粉被磁鐵吸走了！剩下沙和鹽。';}}
   if(k==='w'){if(wet){msg='已經加過水了。';}else{wet=1;msg='鹽溶進水裡了，沙不會溶。'+(iron?'':'鐵粉還混在裡面喔。');}}
   if(k==='f'){if(!wet){good=0;msg='沒有加水，倒不過去啦！濾紙是用來過濾液體的。';}else if(sand)msg='沙已經在濾紙上了。';else if(!iron){good=0;msg='沙和鐵粉一起留在濾紙上了！先用磁鐵把鐵粉吸走。';}else{sand=1;msg='沙留在濾紙上，鹽水穿過去了！';}}
   if(k==='e'){if(!wet){good=0;msg='盤子裡沒有水，不用蒸發。';}else if(!sand){good=0;wet=0;msg='水蒸發掉，沙和鹽又混在一起了！要先過濾。';}else if(!dry){dry=1;msg='水蒸發了，白白的鹽留下來。全部分開了！';}}
   good?SFX.ok():SFX.no();S.T.textContent=`用了 ${steps} 步`;fin();};
  [['🧲 磁鐵','m','#a83a3a'],['💧 加水','w','#2f7ab8'],['過濾','f','#6a6a8a'],['🔥 蒸發','e','#c8702a']].forEach(([a,k,c])=>B.add(a,()=>act(k),c));
  const end=()=>{const w=1;const f=!q().c2sep;q().c2sep=1;if(f)save.gold+=120;store();hud();say([[n,steps<=4?`只用 ${steps} 步！比我女婿厲害，他用挑的，挑了三天。`:`分好了，用了 ${steps} 步。最快只要四步喔。`],['小紅帽','磁鐵吸鐵粉、加水溶鹽、過濾出沙、蒸發得到鹽。每一步都用到不同的性質！']].concat(day('c2sep_d',steps<=4?40:22)));};};
 say([[n,'第二次撒網撈到的罐子，裡面是沙、鹽和鐵粉混在一起。'],['小紅帽','都還是原來的東西，只是混在一起，可以分開的！'],[n,'鹽可以煮湯，鐵粉可以賣錢，沙嘛……還給海。']],[['來分分看',play],['改天']]);}
/* 小遊戲二：調糖水 */
function sweet(){const n='糖水姐姐',RD=[['小朋友','10%',10],['老爺爺','20%',20],['螞蟻先生','25%',25]];
 const play=()=>{let r=0,ok=0,s=0,w=0,msg='',good=1,done=0,tries=0;
  const S=j9Scene('c2_sug','#ffd8e4','#ffb0c4','幫客人調糖水','',(g,W,H)=>{const f=Math.round(Math.min(19,W*.045)),cx=W*.34,cy=H*.5,bw=W*.36,bh=H*.29,tot=s+w,lv=Math.min(1,tot/220),p=tot?s/tot:0;
   card(g,W,H*.07,f*2.4,'#a83a6a',`${RD[r][0]}要一杯 ${RD[r][1]} 的糖水`,f+1);
   g.fillStyle='#fff9';g.fillRect(cx-bw/2,cy-bh,bw,bh);g.fillStyle=`rgba(${255},${Math.round(225-p*420)},${Math.round(235-p*330)},.95)`;g.fillRect(cx-bw/2,cy-bh*lv,bw,bh*lv);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(cx-bw/2,cy-bh,bw,bh);
   /* 有水糖就溶了，不留方糖；只有乾的糖才看得到顆粒 */
   if(!w)for(let i=0;i<s/5;i++){g.fillStyle='#fff';g.fillRect(cx-bw*.42+(i%8)*bw*.11,cy-9-Math.floor(i/8)*10,7,7);}
   g.textAlign='left';g.fillStyle='#5a1a3a';g.font='900 '+(f+2)+'px sans-serif';g.fillText(`糖 ${s} 公克`,W*.58,H*.27);g.fillText(`水 ${w} 公克`,W*.58,H*.32);g.font='700 '+f+'px sans-serif';g.fillText('糖水一共',W*.58,H*.39);g.font='900 '+(f+5)+'px sans-serif';g.fillText(`${tot} 公克`,W*.58,H*.435);
   card(g,W,H*.54,f*3.9,msg?good?'#1f7a3a':'#b02a1a':'#0003',msg||'濃度＝糖 ÷（糖＋水）。分母是整杯糖水！',f);});
  const B=K.bar(S),ui=()=>{S.T.textContent=`第 ${r+1}／3 位客人`;B.clear();if(done)return B.add(r<2?'下一位':'收攤',()=>{if(r>=2){S.close();return end();}r++;s=w=0;msg='';done=0;ui();},'#e2553d');
   B.add('糖 +10',()=>{if(s<100)s+=10;msg='';SFX.step&&SFX.step();},'#c85a8a');B.add('水 +30',()=>{if(w<210)w+=30;msg='';SFX.step&&SFX.step();},'#2f7ab8');B.add('水 +10',()=>{if(w<210)w+=10;msg='';SFX.step&&SFX.step();},'#4a8ac8');B.add('倒掉',()=>{s=w=0;msg='';},'#8a8494');B.add('端給客人',()=>{if(!s||!w){good=0;msg='杯子裡要有糖，也要有水啦！';SFX.no();return;}const p=s/(s+w)*100;good=Math.abs(p-RD[r][2])<.01;tries++;msg=`${s} ÷ ${s+w} ＝ ${Math.round(p*10)/10}%　`+(good?'剛剛好！':p>RD[r][2]?'太甜了，再加點水。':'不夠甜，再加點糖。');if(good){ok++;done=1;SFX.ok();ui();}else SFX.no();},'#e2553d');};ui();K._sug={set:(a,b)=>{s=a;w=b;}};
  const end=()=>{const f=!q().c2sug;q().c2sug=1;if(f)save.items.pie+=2;store();say([[n,tries<=3?'三位客人都一次就調對！你要不要來當店長？':'三位客人都滿意！調錯的那幾杯……飛毯喝光了。'],['飛毯','（黏答答地貼在地上）'],['小紅帽','90 公克的水加 10 公克的糖，才是 10%。因為整杯是 100 公克。']].concat(day('c2sug_d',tries<=3?40:24)));};};
 say([[n,'大家都說「甜一點」、「淡一點」，到底是多甜？我每天都被退貨。'],['小紅帽','用重量百分濃度就清楚了！'],[n,'好，那客人就用百分之幾來點！']],[['幫忙調糖水',play],['改天']]);}
/* 小遊戲三：看不見的三瓶氣體 */
function gas(){const n='氣體博士',NAME=['氧氣','二氧化碳','氮氣'];
 const play=()=>{const A=shuffle([0,1,2]),seen=[{},{},{}],lab=[-1,-1,-1];let sel=0,fx=null,t=0,res=null;
  const S=j9Scene('c2_gas','#5a4a8a','#b8a8d8','三瓶看不見的氣體','',(g,W,H,now,S)=>{t+=S.dt||.016;const f=Math.round(Math.min(18,W*.043));
   card(g,W,H*.07,f*2.4,'#ffffff22','點一個瓶子，用兩種方法試試看',f);
   A.forEach((k,i)=>{const w=W*.27,x=W*(.035+i*.32),y=H*.18,h=H*.24;g.fillStyle=i===sel?'#fffbe0':'#ffffffb0';g.beginPath();g.roundRect(x,y+h*.2,w,h*.8,16);g.fill();g.fillRect(x+w*.33,y,w*.34,h*.25);g.fillStyle='#8a5a34';g.fillRect(x+w*.3,y-6,w*.4,14);if(i===sel){g.strokeStyle='#ffd34a';g.lineWidth=6;g.beginPath();g.roundRect(x,y+h*.2,w,h*.8,16);g.stroke();}
    g.fillStyle='#3a2a5a';g.textAlign='center';g.font='900 '+(f+2)+'px sans-serif';g.fillText('甲乙丙'[i],x+w/2,y+h*.4);
    if(seen[i].a)EMO(g,k===0?'🔥':'💨',x+w*.28,y+h*.66,w*.3);if(seen[i].b){g.fillStyle=k===1?'#e8e8e0':'#bfe6ff';g.fillRect(x+w*.55,y+h*.52,w*.32,h*.28);g.strokeStyle='#5a4a8a';g.lineWidth=2;g.strokeRect(x+w*.55,y+h*.52,w*.32,h*.28);}
    g.fillStyle=res?(lab[i]===k?'#1f7a3a':'#b02a1a'):'#3a2a5a';g.font='900 '+f+'px sans-serif';g.fillText(lab[i]<0?'？':NAME[lab[i]],x+w/2,y+h*.95);});
   const k=A[sel],o=seen[sel];let m='線香：'+(o.a?k===0?'重新燒起來了！':'熄滅了':'還沒試')+'　石灰水：'+(o.b?k===1?'變混濁了！':'沒有變化':'還沒試');if(res)m=res===3?'三瓶全部答對！':`答對 ${res} 瓶。綠色是對的，紅色再想想。`;card(g,W,H*.47,f*3.8,res?res===3?'#1f7a3a':'#8a5a1a':'#0004',(res?'':'甲乙丙'[sel]+'瓶　')+m,f);},(px,py,S)=>{const i=Math.floor((px-S.W*.035)/(S.W*.32));if(i>=0&&i<3&&py>S.H*.15&&py<S.H*.45){sel=i;res=null;}});
  const B=K.bar(S);B.add('放餘燼線香',()=>{seen[sel].a=1;SFX.step&&SFX.step();},'#c8702a');B.add('倒石灰水',()=>{seen[sel].b=1;SFX.step&&SFX.step();},'#4a8ac8');NAME.forEach((a,k)=>B.add('是'+a,()=>{lab[sel]=k;res=null;SFX.step&&SFX.step();if(sel<2&&lab[sel+1]<0)sel++;},'#6a5ab0'));B.add('交給博士',()=>{if(lab.includes(-1)){res=null;SFX.no();S.T.textContent='三瓶都要貼上名字喔';return;}res=lab.filter((x,i)=>x===A[i]).length||.1;if(res===3){SFX.win();B.clear();B.add('完成！',()=>{S.close();end();},'#e2553d');}else{SFX.no();if(res<1)res=0.4;}},'#e2553d');K._gas={A};
  const end=()=>{const f=!q().c2gas;q().c2gas=1;if(f)save.gold+=130;store();hud();say([[n,'完全正確！火變旺的是氧氣，石灰水變混濁的是二氧化碳，兩個都沒反應的是氮氣。'],['小紅帽','氮氣好冷淡喔。'],[n,'所以叫「淡」氣嘛。……咳，這是我唯一的笑話。']].concat(day('c2gas_d',34)));};};
 say([[n,'糟糕，我把標籤弄掉了！三瓶氣體都透明，也沒有味道。'],['小紅帽','看不見，就用實驗讓它「露出馬腳」！'],[n,'不可以用鼻子猛吸喔。要用餘燼的線香和澄清石灰水。']],[['來化驗',play],['改天']]);}
/* ---- 住戶 ---- */
Object.assign(FOLK,{c2inn:{name:'旅館老闆',art:'v_trader'},c2fish:{name:'漁夫的女兒',art:'v_girl'},c2salt:{name:'曬鹽的婆婆',art:'grandma'},c2lab:{name:'研究所助手',art:'v_boy'},c2dye:{name:'染布娘',art:'c_dyer'}});
J9INN.c2inn='歡迎來到瓶水相逢旅館！房間通風良好，請放心呼吸。';
{const t0=talkFolk;talkFolk=function(id){if(id==='c2inn')return innStay();
 if(id==='c2lab')return q().c2lab?say([['研究所助手','博士說，沒有味道的氣體也不可以亂聞。'],['小紅帽','要用手搧一搧，對吧！']]):quiz3('研究所助手','進研究所要先通過三題，不然博士會說我偷懶。','c2lab',()=>{save.gold+=150;save.items.eraser+=1;return '💰+150　🧽×1';},['通過！請穿好鞋子，上次飛毯進來，沾走了半罐石灰。','博士說你可以當她的正式助手。……那我呢？']);
 if(id==='c2fish')return say([['漁夫的女兒','爸爸說一天只能撒四次網，因為魚也要休息。'],['小紅帽','你爸爸好會想。'],['漁夫的女兒','對啊。不過撈到精靈那天，他忘記買菜，還是被媽媽罵了。']]);
 if(id==='c2salt')return say([['曬鹽的婆婆','你把這杯鹽水放在窗邊，明天再來看。'],['小紅帽','水會不見，只剩下白白的鹽。'],['曬鹽的婆婆','對。水不是不見，是飛到天上去了。過幾天又下雨回來，害我收鹽收到腰痠。']]);
 if(id==='c2dye')return say([['染布娘','這塊紫色的布，是紅色加藍色染的。'],['小紅帽','拿紙條沾一下水，紅色和藍色就會分開爬！'],['染布娘','所以客人罵我「你給我差不多一點」的時候，我真的可以給他看「差多少」。']]);
 return t0(id);};}
const J=J9DI;J.c_net=()=>say([['小紅帽','漁網上打了好多結。'],['漁夫哈山','網子就是一種「篩子」。小魚漏過去，大魚留下來。']]);J.c_sep=()=>sep();J.c_sweet=()=>sweet();J.c_gas3=()=>gas();
J.c_saltp=()=>say([['小紅帽','一堆白白的鹽，閃閃發亮。'],['辛巴達','（偷舔一口）……鹹的。'],['小紅帽','實驗室裡的東西不可以這樣試喔！']]);
J.c_fish4=()=>say(cleared(3)?[['四色魚','白的、紅的、藍的、黃的，都到齊了！'],['四色魚','謝謝你把墨水分開來。我們照鏡子照了一整天。']]:cleared(2)?[['四色魚','（全部黑黑的）你猜我是什麼顏色？'],['四色魚','……其實我也忘了。']]:[['四色魚','我們是四色魚。白、紅、藍、黃，一個都不能少。']]);
/* ---- 開場、結尾 ---- */
const EM=[{img:'c2_em1',k:'網',c1:'#d8f0f8',c2:'#c8a86a',fg:'#4a3a1a',t:'瓶子形狀的小島上，有一位老漁夫。他每天只撒四次網，多一次都不撒。前三次撈到的，都是別人不要的東西。'},{img:'c2_em2',k:'煙',c1:'#e8e0f0',c2:'#6a5a8a',fg:'#2a1a4a',t:'第四次，他撈到一個銅瓶。瓶口冒出一縷黑煙，大家都說那是詛咒，吸到會變成青蛙。整個村子，從此憋著氣走路。'},{img:'c2_em3',k:'墨',c1:'#e0e8f0',c2:'#3a3a4a',fg:'#1a1a2a',t:'村子中間的湖裡，住著白、紅、藍、黃四種顏色的魚。有一天，湖水忽然變成黑色，連魚自己都分不出誰是誰了。'},{img:'c2_em4',k:'瓶',c1:'#fff3d8',c2:'#c8823a',fg:'#6a3a0a',t:'「你看好了！」精靈深吸一口氣，越縮越小，先變成一滴一滴的水，再滴滴答答，全部流回瓶子裡。漁夫輕輕蓋上了瓶蓋。'}];
const epi=()=>{if(done2()&&!q().end2c){q().end2c=1;save.gold+=190;store();
  say([['瓶中精靈','呼……呼……算你們厲害。不過，我真的是從那個瓶子出來的！'],['漁夫哈山','那你再進去一次，我就相信。'],['瓶中精靈','哼，有什麼難的！']],null,()=>j9Emaki('回到瓶子裡',EM.slice(3),()=>say([['瓶中精靈','（在瓶子裡）看到了吧！……咦？怎麼變暗了？'],['漁夫哈山','氣體冷了會凝結成水，體積變得很小，當然裝得下。謝謝你親自示範。'],['瓶中精靈','你、你騙我！放我出去！'],['漁夫哈山','你說要罰放你出來的人。我為什麼要放？'],['瓶中精靈','……對不起。'],['瓶中精靈','我等了四百年，每天都在想，是不是大家把我忘記了。後來有一個黑影跟我說：「沒有人要救你。」我就信了。'],['小紅帽','他有證據嗎？'],['瓶中精靈','……沒有。'],['小紅帽','哈山爺爺今天就救你了啊。這就是證據。'],['系統','漁夫想了想，把瓶蓋打開了。'],['瓶中精靈','（變成小小一團）……我可以留下來嗎？我會燒開水，也會吹涼。'],['漁夫哈山','可以。不過，三個願望要照規矩來。'],['瓶中精靈','那我要先設計一張申請表！'],['憋氣的居民','所以……可以呼吸了嗎？'],['小紅帽','可以！大家一起，吸——吐——'],['系統','瓶底黏著一張溼溼的紙：莎赫札德的第二個結局！'],['無知獸的黑影','嘖。「害怕」這麼好用，居然輸給一張試紙。'],['無知獸的黑影','下一座島，連山都會說話。看你們怎麼化驗！']],null,()=>K.palace('飛毯溼答答地飛進王宮，在地板上印出一個大大的水印。',[['莎赫札德','「……精靈縮回瓶子，漁夫卻把蓋子打開了。」故事說完了。'],['國王','煙沒有毒？你怎麼知道？'],['莎赫札德','他們用試紙試過，也用石灰水試過。'],['國王','……拿一張試紙來。'],['系統','國王把試紙放進自己的茶杯。試紙變成粉紅色。'],['國王','茶裡面有水。'],['莎赫札德','是的，陛下。'],['國王','（又拿了一張，貼在水果上。）……這裡面也有！'],['系統','那天晚上，國王試了四十七樣東西。沒有人被關進高塔，因為他忘記了。'],['系統','找回第二個結局：「先試一試，再害怕。」　💰+190'],['系統','銅瓶島完成！找飛毯，飛往第 3 島「芝麻島」吧。']]))));return true;}
 if(cleared(4)&&!q().c2plan){q().c2plan=1;store();say([['漁夫哈山','精靈最愛面子。只要說「我不信」，他就會想證明給你看。'],['小紅帽','那瓶子要先準備好！'],['系統','銅瓶就放在瓶頸的路上。裡面好像比外面還大……進去看看吧。']]);return true;}
 if(cleared(2)&&!q().c2ink){q().c2ink=1;store();j9Emaki('黑色的湖',EM.slice(2,3),()=>say([['小紅帽','湖那邊有人在喊救命！']]));return true;}
 if(cleared(0)&&!q().c2smo){q().c2smo=1;store();j9Emaki('不敢呼吸的村子',EM.slice(1,2),()=>say([['小紅帽','瓶子先不要開。我們去村子裡，問問看大家在怕什麼。']]));return true;}
 if(!q().c2in){q().c2in=1;store();j9Emaki('銅瓶島',EM.slice(0,1),()=>say([['辛巴達','這座島我來過！我的船就是在那邊沉的。那邊也是。還有那邊。'],['小紅帽','你在同一個地方沉了三次？'],['辛巴達','所以我說，路很熟嘛。'],['系統','沿著路往碼頭走，找到漁夫旁邊的「！」。']]));return true;}return false;};
/* ---- 地圖：一個大瓶子。瓶口在北邊，瓶身是村子，西邊鹽田，東邊四色湖 ---- */
const W=46,HH=35,C=23,salt=(x,y)=>x>=8&&x<=14&&y>=22&&y<=27,lake=(x,y)=>Math.hypot((x-32)/4.4,(y-20)/2.7)<1;
K.world({name:'銅瓶島',W,HH,start:[23,31],trees:['c_palm','c_fig','c_palm','c_fig'],
 land:(x,y)=>{const d=Math.abs(x-C);if(y>=2&&y<=4)return d<=6;if(y>=5&&y<=10)return d<=4;if(y>=11&&y<=14)return d<=4+(y-10)*3;if(y>=15&&y<=29)return d<=18-(y>26?(y-26)*1.2:0);return y>=30&&y<=33&&d<=14-(y-30)*2.2;},
 paint({set,get,near,seg}){for(let y=0;y<HH;y++)for(let x=0;x<W;x++){if(get(x,y)==='~')continue;if(lake(x,y))set(x,y,'~');else if(salt(x,y))set(x,y,'w');else if(near(x,y,1))set(x,y,'s');}
  [[12,16],[16,14],[20,15],[27,13],[33,15],[37,17],[39,23],[36,27],[30,27],[27,29],[17,30],[13,29],[7,20],[18,20],[26,20],[20,24],[28,24],[38,20],[25,12],[20,9],[27,8],[31,30],[34,25],[16,27],[21,27]].forEach(([x,y])=>{if('.gfs'.includes(get(x,y)))set(x,y,'TSA'[(x+y)%3]);});
  seg(23,4,23,31);seg(9,18,26,18);seg(23,18,27,18);seg(27,16,27,18);seg(27,16,38,16);seg(9,18,9,21);seg(15,25,38,25);seg(38,16,38,25);seg(15,25,15,28);seg(15,28,23,28);},
 bt:[[20,30],[17,17],[25,21],[37,21],[13,24],[23,5]],
 dec:[{art:'c_carpet',n:1,x:26,y:31,w:2.2},{art:'c_net',n:1,x:18,y:31,w:2.3},{art:'c_sep',n:1,x:28,y:31,w:2.4},{art:'c_sweet',n:1,x:22,y:20,w:2.4},{art:'c_gas3',n:1,x:35,y:15,w:2.3},{art:'c_saltp',n:1,x:9,y:23,w:1.9},{art:'c_saltp',n:1,x:11,y:26,w:2},{art:'c_saltp',n:1,x:13,y:22,w:1.7},{art:'c_fish4',n:1,x:32,y:23,w:1.9},{art:'c_cactus',n:1,x:7,y:17,w:1.2},{art:'c_cactus',n:1,x:20,y:13,w:1.2}],
 houses:[{x:29,y:15,name:'瓶水相逢旅館',art:'c_inn2',inn:1,who:'c2inn',find:[]},{x:25,y:27,name:'漁夫的家',art:'c_fhome',who:'c2fish',bed:1,find:[{item:'pie',text:'漁網下面藏著一塊派，好像是要留給孫子的。'}]},{x:12,y:20,name:'曬鹽倉庫',art:'c_saltho',who:'c2salt',find:[{gold:80,text:'鹽堆裡挖出一小袋金幣。鹹鹹的。'}]},{x:33,y:14,name:'氣體研究所',art:'c_lab',who:'c2lab',find:[{item:'eraser',text:'抽屜裡有一塊橡皮擦，寫著：「錯的標籤要擦掉重寫」。'}]},{x:34,y:27,name:'染坊',art:'c_dye',who:'c2dye',find:[{gold:90,text:'染缸後面有幾枚金幣，被染成藍色了。'}]}],
 npcs:[{id:'smith',name:'鐵匠',x:19,y:16,col:'#8a5a3a'},{id:'shop',name:'雜貨商',x:25,y:24,col:'#b98a4a'}],
 walkers:[{name:'漁夫哈山',art:'hasan',x:27,y:32,act:sep},{name:'糖水姐姐',art:'c_sweetm',x:21,y:21,act:sweet},{name:'氣體博士',art:'c_gasdr',x:36,y:17,act:gas},{name:'鹽田老闆',art:'c_saltm',x:16,y:23,act:saltm},{name:'憋氣的居民',art:'c_hold',x:19,y:19,when:()=>!cleared(2),say:['（憋氣中……已經兩分鐘了……臉好紫）','（呼——吸——）呼！剛剛那口不算！']},{name:'放心的居民',art:'v_boy',x:19,y:19,when:()=>cleared(2),say:['原來呼吸這麼舒服！我以前是怎麼回事？','我跟大家說黑煙是水，他們說：「聽誰說的？」我說：「試紙說的！」']},{name:'染布娘',art:'c_dyer',x:35,y:24,say:['黑色是最忙的顏色，裡面擠了好多種顏色。','不要叫我「染」一個就好，我會認真染到完。']},{name:'駱駝',art:'c_camel',x:28,y:26,say:['（牠舔了一口鹽，很滿意。）','（牠喝了一百公升的水，看起來還是一樣酷。）']},{name:'瓶中精靈',art:'c_jinn',x:21,y:6,when:done2,say:['許願嗎？請先填申請表。願望請寫清楚，字不要太醜。','我今天幫三個人燒開水。被需要的感覺，讓我好「沸」騰。','「瓶什麼」這句話我現在不講了。我有自己的房間了。']}],
 chests:[[9,28,{gold:130}],[38,28,{item:'pie',q:1}],[8,16,{gold:160,q:1}],[28,11,{item:'glass'}],[31,31,{item:'eraser',q:1}],[29,3,{gold:140}]],
 picks:[{id:'c2_s',name:'鹽袋',art:'c_saltbag',when:()=>q().c2salt===1,at:[[14,31],[36,22],[30,24]],back:'拿回去給鹽田老闆吧！'}],
 groves:[[16,21,2],[29,22,1]],
 maze,mq,levels,talks,epi,
 marks:{漁夫哈山:()=>q().c2sep?'':'？',糖水姐姐:()=>q().c2sug?'':'？',氣體博士:()=>q().c2gas?'':'？',鹽田老闆:()=>q().c2salt===2?'':q().c2salt===1&&SN_()===3?'！':'？'},
 quests:Q=>[['滾走的鹽袋',Q.c2salt===2?'完成':SN_()===3&&Q.c2salt?'可回報':Q.c2salt?'進行中':'未接',Q.c2salt===1?`找到 ${SN_()}／3 袋。`:'西邊的鹽田老闆在煩惱。'],['分開沙、鹽、鐵粉',Q.c2sep?'完成':'未完成','用不同的性質分成三堆。碼頭的漁夫哈山。'],['調出剛剛好的糖水',Q.c2sug?'完成':'未完成','照客人要的濃度調三杯。村子裡的糖水姐姐。'],['看不見的三瓶氣體',Q.c2gas?'完成':'未完成','用線香和石灰水分辨。東北邊的氣體博士。'],['研究所的考驗',Q.c2lab?'完成':'未完成','到氣體研究所答對三題。']],
 story:['第三冊　一千零一夜・銅瓶島','海上有一座瓶子形狀的小島。\n\n島上安安靜靜，\n沒有人說話，\n也沒有人敢大口呼吸。','「煙裡面有詛咒。」\n「誰說的？」\n「大家都這麼說。」'],
 txt:{doneTxt:'銅瓶島完成！搭飛毯去「芝麻島」',endTxt:'銅瓶島完成！先試一試，再害怕',slowTxt:'太慢了，熱蒸氣把路都遮住了…',bart:{0:'c_net',1:'cloud',2:'c_jgas',3:'ink',4:'golem',5:'c_jgas'}}});
Object.assign(window.X7D,{sep,sweet,gas,saltm});
})();
