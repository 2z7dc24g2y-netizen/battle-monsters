// 童話勇者2 共用：①第二～五冊的農地和賣種子的人（各在第 1 座島）②偏遠山區每天能採的花藥 ③進度帶到下一冊以後的敵人強度
// 在 x7.js 和島的檔案之後載入。座標都是島上的格子（不加 X 位移）
(function(){
if(!X7)return;
const N=save.x7i||1,OX=-WOX,D=dayKey;
/* ---------- 農地：plots 田、mk 攤位、at 賣種子的人 ---------- */
const FARM={
 2:{who:'花農阿姨',art:'v_flowergirl',stall:'花田種子攤',mk:[6,15],at:[8,16],plots:[[9,15],[10,15],[11,15],[9,16],[10,16],[11,16]],
  hi:[['花農阿姨','種子是花的寶寶，裡面有胚，還有養分便當。'],['小紅帽','還自己帶便當出門？'],['花農阿姨','對呀，所以發芽前不用曬太陽。送你幾包，去田裡試試！']],
  say:['蜜蜂幫花傳粉，花請牠喝花蜜，這叫公平交易。','豌豆的高莖是顯性，矮莖是隱性。我也是「隱性」的，隱藏的好心人。','花藥用在戰鬥裡很厲害，記得帶著。']},
 3:{who:'駱駝隊種子商',art:'v_trader',stall:'沙漠種子攤',mk:[31,31],at:[30,32],plots:[[26,31],[27,31],[28,31],[26,32],[27,32],[28,32]],
  hi:[['駱駝隊種子商','別看這裡靠近沙漠，澆水就種得出來！'],['小紅帽','你的駱駝呢？'],['駱駝隊種子商','牠吃掉了三包種子，現在不敢出來見我。這幾包先送你，免得牠又偷吃。']],
  say:['水、陽光、空氣，種田三寶，缺一不可。','植物晚上不行光合作用，但是還會呼吸。','我的種子秤重賣，質量不會騙人。']},
 4:{who:'香草婆婆',art:'grandma',stall:'魔法香草攤',mk:[20,24],at:[20,25],plots:[[16,24],[17,24],[18,24],[16,25],[17,25],[18,25]],
  hi:[['香草婆婆','魔法廚房的祕密，就是新鮮的香草。'],['小紅帽','不是用魔法嗎？'],['香草婆婆','魔法是藉口，香草才是「香」辛苦苦種出來的。拿去，先種幾包！']],
  say:['草木灰是鹼性的，太酸的土撒一點，剛剛好。','薄荷要現摘，放久了香氣就跑光了。','肥料不是越多越好，太多反而會害植物脫水。']},
 5:{who:'土地婆',art:'grandma',stall:'土地公菜園',mk:[27,15],at:[27,16],plots:[[23,15],[24,15],[25,15],[23,16],[24,16],[25,16]],
  hi:[['土地婆','這塊菜園本來是我家老頭子在顧的。'],['小紅帽','那土地公呢？'],['土地婆','跑去曬太陽了，說他在做「光合作用」。……這幾包種子送你，田你來顧！']],
  say:['蘿蔔要拔，不要推。力的方向很重要。','猴子最近一直來偷菜，還說是「檢查品質」。','扁擔兩邊要一樣重，挑起來才會平。']}};
/* ---------- 花藥：每天每座島從候選位置開 3 朵 ---------- */
const HILL={2:{1:['花田島北邊的小山丘',[[25,7],[26,9],[23,3],[24,6],[19,3]]],4:['鼠鎮島東北邊的石頭山',[[38,6],[40,8],[38,13],[36,6],[32,7]]],5:['夜鶯島西南邊的山腳',[[4,26],[4,28],[6,31],[4,31],[3,27]]]},
 3:{1:['大鵬島西邊的岩山',[[6,8],[9,8],[7,10],[7,12],[15,13]]],3:['芝麻島北邊的山洞外',[[26,4],[27,8],[22,4],[26,7],[24,7]]],6:['黃銅城北邊的高地',[[30,9],[29,7],[28,5],[30,11],[31,13]]]},
 4:{2:['青蛙島最東邊的山坡',[[48,12],[48,14],[47,11],[47,13],[47,15]]],5:['鞋匠島西北邊的山上',[[11,4],[11,6],[13,4],[8,4],[12,5]]],6:['布萊梅島東北邊的山頂',[[44,6],[43,7],[45,7],[42,6],[45,5]]]},
 5:{1:['花果山的後山',[[19,5],[12,5],[13,6],[24,5],[8,6]]],2:['鷹愁澗東邊的懸崖',[[30,12],[32,13],[33,12],[31,11],[31,16]]],3:['高老莊東北邊的山裡',[[36,7],[35,5],[35,8],[31,6],[32,5]]]}};
const F=N===1?FARM[BOOK]:null,H=(HILL[BOOK]||{})[N],soft=(x,y)=>{const r=WMAP[y];if(r&&'fg'.includes(r[x]))WMAP[y]=r.slice(0,x)+'.'+r.slice(x+1);};
const wild=()=>{if(!H)return [];const k=D();let h=BOOK*31+N;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;const R=()=>(h=(h*1103515245+12345)>>>0)/4294967296;
 const L=H[1].slice(),out=[],g=save.wf&&save.wf.d===k?save.wf.got:{};
 for(let i=0;i<3;i++){const [x,y]=L.splice(Math.floor(R()*L.length),1)[0],s=FLOWERS[Math.floor(R()*FLOWERS.length)],id='b'+N+':'+x+','+y;if(!g[id])out.push({x:x+OX,y,k:s,id,kind:'wild',name:SEEDS[s].n});}return out;};
const hills=()=>Object.values(HILL[BOOK]||{}).map(a=>a[0]).join('、');
if(F){
 [...F.plots,F.mk,F.at].forEach(([x,y])=>soft(x,y));if(VMAP!==WMAP)VMAP=WMAP.slice();
 X7C.solid.add((F.mk[0]+OX)+','+F.mk[1]);FACE[F.who]=F.art;
 const chat=()=>{const w=F.who,L=[['買種子',seedShop],['賣作物、看行情',marketUse],['聊聊',()=>say([[w,F.say[Math.floor(Math.random()*F.say.length)]],[w,'對了，偏遠的山上每天都會開花藥，一天可以採一次。去'+hills()+'找找看！']])],['離開']];
  if(!save.quest.farm0){save.quest.farm0=1;addTo('seeds','tomato',2);addTo('seeds','mint',2);store();SFX.ok();return say([...F.hi,['系統','獲得 蕃茄種子 ×2、薄荷花種子 ×2。到旁邊的田地種種看！']]);}
  say([[w,'要買種子，還是要賣作物？']],L);};
 WALKERS.push({name:F.who,art:F.art,x:F.at[0]+OX,y:F.at[1],act:chat});wander=null;
 const m0=j9SQMark;j9SQMark=o=>o&&o.name===F.who?(save.quest.farm0?'':'？'):m0(o);
}
if(F||H){const o0=objects;objects=function(){const o=o0();if(mz||room)return o;
 if(F){F.plots.forEach(([x,y],i)=>o.push({x:x+OX,y,kind:'plot',i,name:'田地'}));o.push({x:F.mk[0]+OX,y:F.mk[1],kind:'market',name:F.stall});}
 for(const w of wild())if(!o.some(q=>q.x===w.x&&q.y===w.y))o.push(w);
 return o;};}
window.FARMX={who:F?F.who:(FARM[BOOK]||{}).who,F,H,wild};
/* ---------- 敵人強度：各島是照「從 1 級開始玩」調的。等級比那時高，敵人就跟著變強（只補九成，練功還是有好處） ---------- */
const E0=[1,5.5,7.5,9.5,11,12.2,13.5],exp=i=>N===1?1+Math.min(i,5)*.9:(E0[N-1]||13)+Math.min(i,5)*.4;
const B=l=>1+.06*(l-1),s0=j9Scaled;
window.X7SCALE=i=>{const L=save.level||1,e=exp(i),r=L>e?1+(B(L)/B(e)-1)*.9:1;
 const c=save.carry?1:0,g=c?[1.3,1.2,1.1][N-1]||1:1;   // 帶著舊裝備來，前三座島再加一點
 return {hp:r*g*(c?1+save.forge*2/(24*B(L)):1),atk:r*(1+(g-1)*.7)};};
j9Scaled=function(i){const L=s0(i);if(!L||L.brawl||L.net)return L;const f=X7SCALE(i);if(f.hp<1.01&&f.atk<1.01)return L;
 const o=Object.assign({},L,{tough:+((L.tough||1)*f.hp).toFixed(2),soft:+((L.soft||1)*f.atk).toFixed(2)});
 const bs=(L.e||[]).find(u=>isBoss(u)||isBoss({kind:u[3]}));if(L.bossHp)o.bossHp=Math.round(L.bossHp*f.hp);else if(bs){const k=bs.kind||bs[3];if(FOE[k])o.bossHp=Math.round(FOE[k].hp*f.hp);}
 return o;};
})();
/* 這一冊沒有的裝備先收到 save.gearX（shSave 會合回去）；帶著舊裝備第一次翻開這一冊，先幫夥伴穿好 */
try{save.gearX=save.gearX||{};for(const g in save.gear)if(!GEAR[g]){save.gearX[g]=save.gear[g];delete save.gear[g];}
 for(const g in save.gearX)if(GEAR[g]){save.gear[g]=save.gearX[g];delete save.gearX[g];}
 if(save.carry===1){save.equip={};autoGear();save.carry=2;}
 for(const h in save.equip)if(!GEAR[save.equip[h]])delete save.equip[h];}catch(e){}
