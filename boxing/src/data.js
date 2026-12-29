// 咒光拳擊：所有可以調的數值和關卡都在這個檔案
// 招式代號：h 高拳(紫，蹲下) l 低拳(橘，後閃) s 重擊(紅，用重拳打斷) c 看破架式(白，先別出手) H 假高拳真低拳 L 假低拳真高拳 o 露出破綻
const CH=[
 {n:'街角健身房',s:'學會看招、閃躲、反打',img:'bg_gym',bg:0,mus:'b0'},
 {n:'水墨武館',s:'假動作與看破架式',img:'bg_hall',mus:'b3'},
 {n:'雪夜神社',s:'黑暗裡只看得見拳光',img:'bg_moon',mus:'b4'},
 {n:'雷火之境',s:'連續重擊，不能只靠閃',img:'bg_lava',mus:'b1'},
 {n:'世界冠軍賽',s:'最後三位，全部本事都用上',img:'bg_neon',mus:'b2'}];
// obj：第三顆星的條件 [種類, 數量]；lives：要打倒幾次；el：打中你時的特效
const FO=[
 {ch:0,n:'藍盔教練',s:'基本功的老師傅',say:'來，先把基本功練好。',hp:150,atk:9,tel:.95,gap:[.7,1.3],seq:['h','l'],obj:['dodge',4],bg:'bg_gym',gy:.8,el:'water',gear:['#4d9bff','#0a2f9c'],shirt:'#23252e',sleeve:'#23252e',pants:'#16181e',glove:'#2c2e38',trim:'#8d93a5',petal:['#73adff','#cce6ff']},
 {ch:0,n:'跳繩小妹',s:'腳步快，喜歡連出兩拳',say:'我的節奏，你跟得上嗎？',hp:190,atk:11,tel:.78,gap:[.5,1],seq:['h','l','hh','l'],obj:['combo',10],bg:'bg_gym',gy:.8,z:.9,el:'petal',deco:'ear',tail:'#ffb3d6',gear:['#ff86be','#b02a72'],shirt:'#fff',sleeve:'#eab78f',pants:'#ff6fae',glove:'#ffe3f0',trim:'#ff4d9a',mark:1,petal:['#ff9ccb','#ffe1ef']},
 {ch:0,n:'沙包巨漢',s:'雙手重擊，閃不掉只能打斷',say:'站好！我只要一下就夠了。',hp:290,atk:17,tel:.9,gap:[.7,1.2],seq:['h','ls','l','hs','lh'],obj:['counter',2],bg:'bg_gym',gy:.8,z:1.13,fat:1.34,el:'earth',boss:1,gear:['#ff9a3d','#8a3d00'],shirt:'#8a5a34',sleeve:'#d99a6c',skin:'#d99a6c',pants:'#3a2a20',glove:'#c3202b',trim:'#ffd21f',petal:['#ffb05c','#ffe7c2']},
 {ch:1,n:'木人弟子',s:'上下連打，一板一眼',say:'師父說，一招接一招。',hp:270,atk:14,tel:.72,gap:[.5,1],seq:['hl','lh','h','l'],obj:['perfect',4],bg:'bg_dojo',dim:.3,gy:.8,el:'impact',deco:'knot',gear:['#c99762','#6d4218'],shirt:'#f0e6d2',gi:'#c9b48e',pants:'#e6dac2',glove:'#7a4a22',trim:'#8a1f1a',petal:['#d8b07a','#f4e6cb']},
 {ch:1,n:'醉拳師父',s:'會做假動作，拳頭忽快忽慢',say:'嗝……你看我要打哪裡？',hp:300,atk:15,tel:.78,jit:.3,gap:[.4,1.2],seq:['H','l','L','h','oh'],obj:['hp',70],bg:'bg_hall',dim:.3,gy:.8,el:'fire',deco:'straw',gear:['#7a9b5c','#2f4a1c'],shirt:'#5d6b4a',gi:'#d9cfa6',pants:'#3b3a2c',glove:'#a86a3a',trim:'#c3202b',petal:['#a9c77e','#e7f1cf']},
 {ch:1,n:'武館掌門',s:'擺出白光架式時，出手就中計',say:'心急的人，先輸一半。',hp:250,atk:17,tel:.7,gap:[.5,1],seq:['c','hl','c','lh','s'],seq2:['cH','hlh','c','sh','L'],lives:2,obj:['read',3],bg:'bg_storm',dim:.36,gy:.8,el:'volt',boss:1,deco:'knot',tail:'#c3202b',gear:['#e8e2d6','#8d857a'],shirt:'#1c1a20',gi:'#c3202b',pants:'#1c1a20',glove:'#c3202b',trim:'#e8e2d6',petal:['#ff8c7a','#ffe0d8']},
 {ch:2,n:'雪球少年',s:'專打下盤，一次三拳',say:'雪地裡我最快！',hp:340,atk:16,tel:.62,gap:[.45,.9],seq:['ll','h','lhl','lh'],obj:['combo',18],bg:'bg_snow',dim:.38,gy:.8,amb:'snow',z:.88,el:'water',deco:'pom',tail:'#e5262b',gear:['#7fd4ff','#1f6aa8'],shirt:'#e9f6ff',pants:'#31577a',glove:'#ff5a52',trim:'#e5262b',petal:['#8fd8ff','#e6f7ff']},
 {ch:2,n:'燈籠浪人',s:'把燈吹熄，只剩拳頭的光',say:'燈滅了，你還看得見嗎？',hp:350,atk:17,tel:.76,gap:[.5,1],seq:['h','l','hl','c','L'],dark:1,obj:['perfect',5],bg:'bg_dusk',gy:.8,amb:'snow',el:'fire',deco:'straw',tail:'#3b4a7a',gear:['#ff8a3d','#7a2c0c'],shirt:'#2b3358',gi:'#8fa0d8',pants:'#1b2038',glove:'#e8a13a',trim:'#ff8a3d',petal:['#ffb36b','#ffe8c9']},
 {ch:2,n:'月下鬼面',s:'重擊後面還藏著一拳',say:'月圓之夜，沒有人站著離開。',hp:300,atk:19,tel:.66,gap:[.4,.9],seq:['hh','sl','lh','H','c'],seq2:['hhl','sh','cL','lhl','s'],lives:2,obj:['time',75],bg:'bg_moon',gy:.85,amb:'petal',el:'petal',boss:1,deco:'horn',tail:'#fff3d6',gear:['#d8323c','#5a0812'],shirt:'#2a1020',gi:'#d8a23a',pants:'#20101c',glove:'#f2ead8',trim:'#d8a23a',petal:['#ff7a6b','#ffd9d0']},
 {ch:3,n:'水晶守衛',s:'防禦滴水不漏，等破綻再打',say:'你的拳頭，連刮痕都留不下。',hp:430,atk:20,tel:.76,armor:1,gap:[.6,1],seq:['hls','hl','ls','cs','lh'],obj:['counter',3],bg:'bg_sky',dim:.22,gy:.8,amb:'spark',z:1.1,fat:1.2,el:'wind',deco:'gem',gear:['#7ef0e4','#127a86'],shirt:'#4a6b8a',pants:'#2c4058',glove:'#b8fff4',trim:'#e8ffff',petal:['#8ff0e6','#e4fffb']},
 {ch:3,n:'雷塔技師',s:'電流三連拳，快得像閃電',say:'電壓……全開！',hp:420,atk:20,tel:.56,gap:[.45,.95],seq:['hlh','l','lhl','h','L'],obj:['perfect',6],bg:'bg_tower',gy:.86,amb:'volt',el:'volt',deco:'bolt',gear:['#a98bff','#3a1a9c'],shirt:'#3b3560',pants:'#221f3a',glove:'#ffe23d',trim:'#7ce6ff',mark:1,petal:['#b9a3ff','#eee6ff']},
 {ch:3,n:'熔岩鐵拳',s:'怒氣一來，重擊接重擊',say:'把你的意志燒成灰！',hp:370,atk:23,tel:.68,gap:[.4,.9],seq:['s','hs','lh','sl','H'],seq2:['ss','hls','lhs','H','L'],lives:2,obj:['nodown',1],bg:'bg_lava',gy:.82,amb:'ember',z:1.1,fat:1.22,el:'fire',boss:1,deco:'flame',gear:['#ff6a2a','#6a0f00'],shirt:'#2a1512',sleeve:'#b5603a',skin:'#b5603a',pants:'#1c0f0d',glove:'#ff4a12',trim:'#ffb02e',petal:['#ff8a4a','#ffe0b0']},
 {ch:4,n:'紫電快手',s:'全世界出拳最快的人',say:'眨眼之前，比賽就結束了。',hp:500,atk:22,tel:.5,gap:[.4,.85],seq:['hh','ll','hlh','H','lhh'],obj:['combo',25],bg:'bg_neon',gy:.82,amb:'conf',el:'volt',tail:'#d8c4ff',gear:['#b06bff','#4a139c'],shirt:'#5b2a9e',sleeve:'#eab78f',pants:'#241a3a',glove:'#d8c4ff',trim:'#ffd21f',mark:1,petal:['#b58cff','#ead9ff']},
 {ch:4,n:'影子的你',s:'你會的，他全都會',say:'……（他擺出和你一樣的架式）',hp:520,atk:23,tel:.58,gap:[.4,.85],seq:['hl','cs','s','L','lhl','cH'],obj:['counter',2],bg:'bg_rain',gy:.8,amb:'rain',dark:.6,el:'burst',mirror:1,tail:'#5a5f78',gear:['#4a4e60','#0c0d14'],shirt:'#1b1d28',pants:'#12131b',glove:'#3a3e50',trim:'#e5262b',skin:'#6a6f88',petal:['#6a6f88','#b9bdd0']},
 {ch:4,n:'黃金拳王',s:'站在頂點的男人',say:'王座只有一個。來拿啊。',hp:420,atk:25,tel:.56,gap:[.35,.8],seq:['hl','s','H','c','lh','L'],seq2:['hls','ch','lhl','sL','Hh','s'],seq3:['hlhl','ss','cHl','lhs','LH'],lives:3,obj:['time',130],bg:'bg_gold',gy:.85,dim:.24,amb:'conf',z:1.06,fat:1.1,el:'gold',boss:1,deco:'crown',tail:'#ffd21f',gear:['#ffd84a','#b06a00'],shirt:'#1a1416',gi:'#ffd21f',pants:'#7d0c12',glove:'#e5262b',trim:'#ffd21f',petal:['#ff9d5c','#ffe0b8']}];
// 立繪 p_、頭像 f_、比賽中的頭 h_，編號照關卡順序
FO.forEach((o,i)=>o.hd='h_'+String(i+1).padStart(2,'0'));
const OBJ={dodge:n=>`閃避 ${n} 次`,combo:n=>`打出 ${n} 連擊`,counter:n=>`打斷重擊 ${n} 次`,perfect:n=>`完美閃避 ${n} 次`,hp:n=>`剩餘體力 ${n}% 以上`,read:n=>`識破架式 ${n} 次`,time:n=>`${n} 秒內獲勝`,nodown:()=>`一次都沒倒地`};
const KIND={high:['高拳','#8a3cff','#b985ff','#5a10d0','紫光：按「蹲下」'],low:['低拳','#e06a00','#ffb347','#e04e00','橘光：按「後閃」'],smash:['重擊','#d8001c','#ff7a74','#b80016','紅光：看到「打！」用「重拳」打斷'],stance:['架式','#5b6478','#aeb8cc','#4a5468','白光：先別出手，等他放下'],feint:['假動作','#0a7a6a','#5ce0c8','#0a7a6a','拳光會突然變色，看清楚再閃'],dark:['熄燈','#2b3358','#8fa0d8','#2b3358','場地變暗，只看拳頭的光'],armor:['鐵壁','#127a86','#7ef0e4','#127a86','平常打不動，等破綻或打斷']};
// 第一次遇到的新機制（寫在對戰前的卡片上）
const NEW={0:['high','low'],2:['smash'],4:['feint'],5:['stance'],7:['dark'],9:['armor']};
const STAT=[{k:'pow',n:'拳力',s:l=>`傷害 +${l*6}%`,i:'9e12b7978f'},{k:'vit',n:'體力',s:l=>`體力上限 ${100+l*10}`,i:'item_shield'},{k:'eng',n:'集氣',s:l=>`能量增加 +${l*8}%`,i:'item_luck'},{k:'ref',n:'反應',s:l=>`完美閃避時間 +${(l*.012).toFixed(2)} 秒`,i:'item_wing'}];
const MAXL=8,COST=l=>Math.round((60+l*55+l*l*9)/10)*10;
// 大絕招。un：打贏第幾場後取得
const uIx={special:-1,rush:3,heal:7,time:11},uSide={rush:'1-4',heal:'2-4',time:'3-4'},uOpen=k=>ULT[k].un<0||((save.star[ULT[k].un]||0)&1)||((save.side[uIx[k]]||0)&1);
const ULT={special:{n:'黑雷一閃',s:'聚起光球，一拳爆出黑紅閃電',un:-1},rush:{n:'百裂光拳',s:'兩秒連打，狂點拳頭鍵打更多下',un:5},heal:{n:'生命脈動',s:'震退對手，回復三成體力',un:8},time:{n:'時間停止',s:'對手定住三秒半，隨你打',un:11}};
const LOOK=[
 {n:'赤焰紅',gear:['#ff5a52','#9c0a1a'],petal:['#ff8cbf','#ffd6e8'],trim:'#d6a93c',tail:'#ff5a52',c:0},
 {n:'向日葵',gear:['#ffcf3d','#b86a00'],petal:['#ffb22e','#fff0b8'],trim:'#5a3a12',tail:'#7dbb3a',c:200},
 {n:'薄荷貓',gear:['#6fe3c0','#14705a'],petal:['#8ff0d2','#e4fff6'],trim:'#ff86be',tail:'#fff',deco:'ear',c:350},
 {n:'夜櫻',gear:['#3b3558','#120e24'],petal:['#ff9ccb','#ffe1ef'],trim:'#ff86be',tail:'#ff9ccb',c:500},
 {n:'雪帽',gear:['#e8f4ff','#7a9cc0'],petal:['#8fd8ff','#e6f7ff'],trim:'#1f6fe0',tail:'#1f6fe0',deco:'pom',c:700},
 {n:'雷神',gear:['#4a5cff','#141a7a'],petal:['#ffe23d','#fff8c2'],trim:'#ffe23d',tail:'#ffe23d',deco:'bolt',c:900},
 {n:'赤鬼',gear:['#b0121e','#3a0208'],petal:['#ff7a6b','#ffd9d0'],trim:'#fff3d6',tail:'#fff3d6',deco:'horn',star:24},
 {n:'拳王金冠',gear:['#ffd84a','#b06a00'],petal:['#ff9d5c','#ffe0b8'],trim:'#e5262b',tail:'#e5262b',deco:'crown',star:40}];
const TRAIL=[{n:'咒光藍',c:['#0c56ff','#7ce6ff'],p:0},{n:'櫻花粉',c:['#ff2a8a','#ffc4e2'],p:150},{n:'翡翠',c:['#00a860','#a8ffd0'],p:250},{n:'日輪金',c:['#ff8a00','#fff0a8'],p:400},{n:'紫雷',c:['#7b1cff','#dcaaff'],p:600},{n:'彩虹',c:null,p:1200}];
const ACH=[['first','初次勝利','打贏一場',50],['ch0','街角之星','完成街角健身房',80],['ch1','武館認可','完成水墨武館',100],['ch2','破月','完成雪夜神社',120],['ch3','雷火不侵','完成雷火之境',150],['ch4','世界拳王','打敗黃金拳王',300],['c30','三十連擊','一場打出 30 連擊',80],['p10','看破一切','一場完美閃避 10 次',80],['nohit','毫髮無傷','沒被打中就獲勝',120],['up','絕地反攻','倒地後站起來並獲勝',80],['e8','不倒的人','無盡賽連贏 8 場',150],['bun5','大胃王','五區搖包子大賽全部獲勝',200],['fr10','童話好夥伴','救出 10 位童話人物',150],['fr20','全員平安','救出全部 20 位童話人物',400],['sd5','走出夜街','闖關模式完成第一區',80],['sd20','魔王退散','闖關模式打敗元素魔王',300],['s60','星光滿路','闖關模式拿滿 60 顆星',400],['s45','滿天星','集滿 45 顆星',400]];
const DAY=[['glass','玻璃拳頭','雙方傷害都加倍'],['fast','快轉','對手出招快兩成'],['dark','停電','全場熄燈'],['tiny','迷你對手','對手變小，出拳更快'],['full','能量滿載','能量增加三倍']];
