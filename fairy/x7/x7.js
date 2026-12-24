/* 七上《西遊記篇》第 1 島「花果山」。由 index.html 在 X7 打開時載入，蓋掉原本的地圖、關卡和人物；存檔分開（fairyHeroes.x7）。
   正式圖放 x7/img/代號.webp，並把代號加進 X7HAVE；沒有圖的先用下面的暫代圖。 */
(function(){
const X=200;                       // 世界座標的起點：離原本的地圖很遠，不會碰到寫死座標的舊東西
const X7HAVE=[];                   // 已經有正式圖的代號
const at_=(x,y)=>[X+x,y],q=()=>save.quest;
/* ---------- 圖 ---------- */
const setPic=(k,src,h=1)=>{const i=new Image();i.src=src;PICS[k]={h,src,img:i};try{SPR.delete('pic:'+k);}catch(e){}};
const svg=(w,h,b)=>'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w*2}" height="${h*2}">${b}</svg>`);
const O_='stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"';
const roof=(y,c)=>`<path ${O_} fill="${c}" d="M20 ${y+34}Q60 ${y+30} 100 ${y-22}Q140 ${y+30} 180 ${y+34}Q172 ${y+44} 160 ${y+42}H40Q28 ${y+44} 20 ${y+34}Z"/><path d="M52 ${y+38}L96 ${y-10}M148 ${y+38}L104 ${y-10}M76 ${y+40}L98 ${y}M124 ${y+40}L102 ${y}" stroke="#0002" stroke-width="3"/>`;
const TMP={
 x_stone:svg(200,200,`<ellipse cx="100" cy="178" rx="78" ry="16" fill="#0002"/><path ${O_} fill="#8fa3b5" d="M34 176Q18 110 54 54Q82 12 118 22Q170 40 176 110Q182 160 166 176Z"/><path fill="#ffe27a" d="M106 26L92 70L112 96L94 134L108 174L118 134L104 98L124 72Z"/><g fill="#5d7284"><circle cx="66" cy="92" r="8"/><circle cx="70" cy="132" r="7"/><circle cx="142" cy="84" r="8"/><circle cx="146" cy="128" r="9"/></g><path d="M50 74Q64 40 92 34" stroke="#c9d8e4" stroke-width="7" fill="none" stroke-linecap="round"/>`),
 x_fall:svg(260,260,`<path ${O_} fill="#7f9a76" d="M10 240Q0 150 34 96Q58 30 128 20Q204 26 226 96Q262 160 250 240Z"/><path fill="#5f7a5c" d="M40 230Q34 150 62 104Q80 140 70 230ZM196 230Q186 150 206 110Q232 160 226 230Z"/><path fill="#2f3f4c" d="M84 210V118Q128 62 176 118V210Z"/><path fill="#e9f8ff" opacity=".9" d="M88 64H172V216H88Z"/><g stroke="#9ad4f2" stroke-width="6" stroke-linecap="round"><path d="M102 70V206M122 66V212M142 70V204M160 68V210"/></g><ellipse cx="130" cy="222" rx="76" ry="20" fill="#8fd6f5"/><g fill="#fff"><circle cx="92" cy="216" r="12"/><circle cx="118" cy="222" r="14"/><circle cx="146" cy="220" r="13"/><circle cx="170" cy="214" r="11"/></g><g fill="#ff9dbd"><circle cx="40" cy="98" r="10"/><circle cx="56" cy="84" r="8"/><circle cx="214" cy="92" r="10"/></g>`),
 x_cave:svg(200,200,`<ellipse cx="100" cy="182" rx="80" ry="13" fill="#0002"/><path ${O_} fill="#5b4a72" d="M16 182L30 96L52 110L66 44L92 74L112 24L132 70L160 48L164 108L184 98L188 182Z"/><path fill="#150e22" d="M52 182Q48 96 102 92Q154 98 150 182Z"/><path fill="#efe6d0" d="M62 118L72 140L80 108ZM92 98L100 122L110 98ZM124 104L132 138L142 118Z"/><g fill="#ffb13d"><circle cx="38" cy="140" r="8"/><circle cx="166" cy="140" r="8"/></g><g fill="#7fd2ff"><circle cx="88" cy="150" r="5"/><circle cx="116" cy="162" r="5"/></g>`),
 x_peach:svg(200,240,`<ellipse cx="100" cy="226" rx="50" ry="10" fill="#0002"/><path ${O_} fill="#8a5a3a" d="M86 226Q98 180 84 140L104 146L118 134Q112 184 120 226Z"/><path ${O_} fill="#5fae5a" d="M100 20Q150 14 160 56Q198 74 176 116Q170 156 124 148Q98 166 72 148Q26 152 26 112Q4 74 42 56Q54 16 100 20Z"/><g fill="#ff9aa8"><circle cx="62" cy="80" r="15"/><circle cx="112" cy="56" r="15"/><circle cx="144" cy="100" r="16"/><circle cx="92" cy="116" r="15"/></g><g fill="#ffd0d4"><circle cx="58" cy="75" r="5"/><circle cx="108" cy="51" r="5"/><circle cx="139" cy="95" r="5"/><circle cx="88" cy="111" r="5"/></g>`),
 x_hut:svg(200,190,`<ellipse cx="100" cy="176" rx="82" ry="13" fill="#0002"/><path ${O_} fill="#a7a3ab" d="M30 174Q22 110 50 84H150Q178 110 170 174Z"/><g stroke="#77727e" stroke-width="4" fill="none"><path d="M36 128H70M130 122H168M48 100Q70 108 84 98M140 150H168M34 154H64"/></g><path ${O_} fill="#4f9e55" d="M14 92Q50 38 100 26Q150 38 186 92Q150 84 128 96Q100 84 72 96Q48 84 14 92Z"/><path d="M100 30V84M100 40L60 80M100 40L142 80" stroke="#2f7a3f" stroke-width="4"/><path fill="#3a2a24" d="M78 176V126Q100 104 122 126V176Z"/><path stroke="#7fc26a" stroke-width="4" d="M84 118V160M94 112V150M106 112V156M116 118V148"/>`),
 x_inn:svg(200,220,`<ellipse cx="100" cy="206" rx="84" ry="12" fill="#0002"/><path ${O_} fill="#f3e2c2" d="M36 204V128H164V204Z"/><path fill="#c4362c" d="M36 128H48V204H36ZM152 128H164V204H152ZM92 128H108V204H92Z"/>${roof(94,'#4d6f7e')}<path ${O_} fill="#f3e2c2" d="M56 92V54H144V92Z"/>${roof(26,'#4d6f7e')}<path fill="#8a4a2a" d="M66 60H92V82H66ZM108 60H134V82H108Z"/><path fill="#3a2a24" d="M60 204V152H84V204Z"/><path fill="#8a4a2a" d="M116 148H144V178H116Z"/><g fill="#ff4a3d"><circle cx="52" cy="142" r="9"/><circle cx="148" cy="142" r="9"/></g><circle cx="100" cy="6" r="0"/>`),
 x_temple:svg(200,200,`<ellipse cx="100" cy="186" rx="84" ry="12" fill="#0002"/><path ${O_} fill="#f4f0e6" d="M30 184V104H170V184Z"/>${roof(72,'#6d7580')}<circle cx="100" cy="148" r="28" fill="#3b3a44"/><circle cx="100" cy="148" r="28" fill="none" stroke="#b9b2a4" stroke-width="6"/><g fill="#ffd34a"><path d="M66 22l4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1zM100 8l4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1zM134 22l4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1z"/></g><path fill="#4f8a55" d="M16 184Q8 140 26 118Q44 140 36 184ZM164 184Q158 140 176 118Q192 142 184 184Z"/>`),
 x_table:svg(160,120,`<ellipse cx="80" cy="104" rx="66" ry="11" fill="#0002"/><path ${O_} fill="#9b98a4" d="M66 60H94V98H66Z"/><ellipse ${O_} cx="80" cy="54" rx="50" ry="20" fill="#bdbac4"/><path ${O_} fill="#a7a3ae" d="M10 78H36V102H10ZM124 78H150V102H124Z"/><circle cx="68" cy="46" r="10" fill="#ff9aa8"/><circle cx="86" cy="42" r="10" fill="#ffb3b8"/><circle cx="100" cy="50" r="9" fill="#ff9aa8"/>`),
 x_flag:svg(110,220,`<ellipse cx="34" cy="208" rx="26" ry="8" fill="#0002"/><path ${O_} fill="#8a5a3a" d="M30 206V14H38V206Z"/><path ${O_} fill="#ffc93c" d="M38 22L104 40L84 56L102 74L38 92Z"/><circle cx="60" cy="56" r="14" fill="#a8683a"/><circle cx="60" cy="59" r="9" fill="#ffd9b0"/><g fill="#3a2418"><circle cx="57" cy="57" r="2"/><circle cx="63" cy="57" r="2"/></g><path fill="#8d8794" d="M14 208Q16 190 34 190Q54 190 56 208Z"/>`),
 x_sugar:svg(200,210,`<ellipse cx="100" cy="196" rx="78" ry="12" fill="#0002"/><path ${O_} fill="#a8683a" d="M28 192V126H172V192Z"/><path fill="#8a5230" d="M28 150H172V158H28Z"/><path ${O_} fill="#d9b06a" d="M84 126V44Q100 32 116 44V126Z"/><g stroke="#8a5a3a" stroke-width="4"><path d="M92 60L48 30M92 84L40 66M108 60L152 28M108 84L160 64M100 44V6"/></g><g fill="#e2342c" stroke="#fff" stroke-width="2"><circle cx="50" cy="32" r="11"/><circle cx="66" cy="43" r="11"/><circle cx="42" cy="66" r="11"/><circle cx="60" cy="73" r="11"/><circle cx="150" cy="30" r="11"/><circle cx="134" cy="41" r="11"/><circle cx="158" cy="64" r="11"/><circle cx="140" cy="72" r="11"/><circle cx="100" cy="10" r="11"/><circle cx="100" cy="29" r="11"/></g><path ${O_} fill="#4a4652" d="M128 122H170Q168 144 149 144Q130 144 128 122Z"/><ellipse cx="149" cy="122" rx="21" ry="7" fill="#ffb84a"/>`),
 x_dough:svg(200,210,`<ellipse cx="100" cy="196" rx="78" ry="12" fill="#0002"/><path ${O_} fill="#c4362c" d="M22 66Q100 20 178 66L170 88H30Z"/><path d="M62 44L58 86M100 34V88M138 44L142 86" stroke="#fff3" stroke-width="10"/><path ${O_} fill="#b98048" d="M34 192V128H166V192Z"/><path fill="#7a4a2a" d="M34 88H42V130H34ZM158 88H166V130H158Z"/><g stroke="#e8d8b0" stroke-width="3"><path d="M62 128V96M100 128V90M138 128V96"/></g><g stroke="#fff" stroke-width="2"><circle cx="62" cy="94" r="12" fill="#ffd34a"/><path d="M52 108H72L68 124H56Z" fill="#e2342c"/><circle cx="100" cy="86" r="13" fill="#ffb3c4"/><path d="M88 101H112L108 122H92Z" fill="#3a6fd0"/><circle cx="138" cy="94" r="12" fill="#fff"/><path d="M128 108H148L144 124H132Z" fill="#2b2b33"/></g><g><circle cx="56" cy="152" r="9" fill="#3a6fd0"/><circle cx="78" cy="152" r="9" fill="#fff"/><circle cx="100" cy="152" r="9" fill="#ffd34a"/><circle cx="122" cy="152" r="9" fill="#2b2b33"/><circle cx="144" cy="152" r="9" fill="#e2342c"/></g>`),
 x_shadow:svg(260,230,`<ellipse cx="130" cy="214" rx="108" ry="14" fill="#0002"/><path ${O_} fill="#8a2f28" d="M22 210V70H238V210Z"/><path ${O_} fill="#c4362c" d="M10 74Q130 20 250 74L238 92H22Z"/><path fill="#ffd34a" d="M22 88H238V96H22Z"/><path fill="#fff1c4" d="M42 104H218V176H42Z"/><ellipse cx="130" cy="142" rx="70" ry="32" fill="#ffd98a" opacity=".8"/><g fill="#3a1f1a"><circle cx="96" cy="126" r="9"/><path d="M88 134H104L108 164H84ZM104 138L122 122L124 126L106 144Z"/><path d="M116 116L148 148L145 151L113 119Z"/><circle cx="164" cy="128" r="9"/><path d="M156 136H172L180 166H148Z"/><path d="M156 138Q134 128 140 112Q160 118 158 134Z"/></g><path fill="#5f1f1a" d="M22 180H238V210H22Z"/><g fill="#ff6a3d"><circle cx="30" cy="106" r="9"/><circle cx="230" cy="106" r="9"/></g>`),
 x_lamp:svg(80,200,`<ellipse cx="40" cy="190" rx="20" ry="6" fill="#0002"/><path ${O_} fill="#7a3b2a" d="M36 188V22H44V188Z"/><path ${O_} fill="#7a3b2a" d="M18 22H62V30H18Z"/><ellipse ${O_} cx="40" cy="62" rx="22" ry="26" fill="#ff4a3d"/><path d="M40 36V88M28 40Q22 62 28 84M52 40Q58 62 52 84" stroke="#ffb0a0" stroke-width="2" fill="none"/><path fill="#ffd34a" d="M30 32H50V40H30ZM30 84H50V92H30ZM37 92H43V108H37Z"/>`),
 x_fruit:svg(80,80,`<path ${O_} fill="#ff9aa8" d="M40 72Q8 62 12 34Q16 14 40 20Q64 14 68 34Q72 62 40 72Z"/><path d="M40 22Q34 44 40 70" stroke="#e2697c" stroke-width="3" fill="none"/><path fill="#5fae5a" d="M40 20Q48 4 66 8Q62 22 40 20Z"/>`),
 x_horse:svg(200,180,`<g ${O_}><path fill="#fff" d="M46 150V108Q40 78 74 74H124L142 34L160 28L172 52L160 62L152 104V150H138V118H72V150Z"/><path fill="#a8d8f5" d="M142 34Q122 40 124 74L140 70ZM46 90Q18 90 22 128Q36 112 48 116Z"/></g><circle cx="156" cy="46" r="4" fill="#2a2030"/><g fill="#dff1fb"><ellipse cx="58" cy="160" rx="28" ry="11"/><ellipse cx="144" cy="160" rx="28" ry="11"/></g><circle cx="146" cy="86" r="8" fill="#e63f3f"/>`),
 x_hunshi:svg(240,240,`<g ${O_}><path fill="#3b4a6e" d="M52 226L64 116Q120 84 176 116L188 226Z"/><path fill="#7f98b8" d="M78 98Q72 34 120 30Q168 34 162 98Q120 122 78 98Z"/><path fill="#2b2e3a" d="M70 60Q76 16 120 14Q164 16 170 60Q120 40 70 60Z"/><path fill="#c9d4de" d="M186 40Q236 20 226 96L204 146L190 140Z"/><path fill="#7a3b2a" d="M188 138L206 146L190 184L176 176Z"/></g><g stroke="#8fa3c8" stroke-width="5" fill="none"><path d="M66 132Q120 112 174 132M64 150Q120 130 176 150M62 168Q120 148 180 168M60 186Q120 166 182 186M57 204Q120 184 184 204"/></g><g fill="#fff"><circle cx="102" cy="68" r="9"/><circle cx="138" cy="68" r="9"/><path d="M100 90L106 104L112 92ZM128 92L134 104L140 90Z"/></g><g fill="#1b1424"><circle cx="104" cy="70" r="4"/><circle cx="136" cy="70" r="4"/></g><path d="M88 54L112 62M152 54L128 62" stroke="#1b1424" stroke-width="7" stroke-linecap="round"/>`),
};
for(const k in TMP)setPic(k,X7HAVE.includes(k)?`x7/img/${k}.webp`:TMP[k]);
/* 人物：先借猴子和老和尚的圖調色 */
const tintFrom=(k,src,filter,h=1)=>{if(X7HAVE.includes(k))return setPic(k,`x7/img/${k}.webp`,h);
  PICS[k]=Object.assign({},PICS[src],{h});const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.filter=filter;g.drawImage(i,0,0);setPic(k,c.toDataURL('image/png'),h);};i.src=src.includes('/')?src:PICS[src].src;};
const MK='j9/img/monkey.webp';
tintFrom('wukong','monkey','hue-rotate(18deg) saturate(1.7) brightness(1.06)');tintFrom('x_wukid','monkey','hue-rotate(18deg) saturate(1.7) brightness(1.06)',.8);
tintFrom('tongbei','monkey','grayscale(1) brightness(1.35)');tintFrom('x_mk1','monkey','brightness(1.1)',.72);tintFrom('x_mk2','monkey','hue-rotate(-14deg) brightness(.9)',.8);tintFrom('x_mk3','monkey','saturate(.6) brightness(1.15)',.8);
tintFrom('x_puti','j9_jiisan' in PICS&&PICS.j9_jiisan?'j9_jiisan':'v_monk','hue-rotate(80deg) saturate(.8)');tintFrom('x_tudi','v_farmer','saturate(1.1)',.8);tintFrom('x_dragon','sea_king','hue-rotate(20deg)');
PICS.hunshi=PICS.x_hunshi;PICS.maze_gate=PICS.x_cave;
/* ---------- 年級、題庫 ---------- */
GRADES.g7a={n:'七年級上學期',s:'七年級上',sub:'生物',range:'第 1 章 生命的發現（探究方法、顯微鏡、細胞、物質進出、組成層次）'};
GCACHE.g7a=[];save.grade='g7a';
fetch('x7/q1.json?v=1').then(r=>r.json()).then(L=>{L.forEach(o=>{o.j=1;GCACHE.g7a.push(o);});setGrade('g7a',true);deck=[];}).catch(()=>{});
gradePick=()=>say([['系統','《西遊記篇》每座島考一章。花果山考七上第 1 章「生命的發現」。']]);
Object.assign(X7C,{doneTxt:'花果山完成！下一站「高老莊」還在準備中',endTxt:'花果山完成！小猴子都回家了',slowTxt:'太慢了，瀑布的水把大家沖回岸邊…',bart:{5:'hunshi',0:'mush',1:'ink',2:'cloud',3:'mush',4:'ink'}});
/* ---------- 夥伴、魔王 ---------- */
GUEST.wukong={hero:'孫悟空',short:'悟空',atk:30,hp:105,spd:12,move:4,rng:1,atkName:'猴拳',ultName:'身外身法'};
GUEST.tongbei={hero:'通背猿猴',short:'猿猴',atk:17,hp:118,spd:8,move:3,rng:1,def:.85,atkName:'長臂勾拳',ultName:'老猴長嘯'};
FOE.hunshi={hero:'混世魔王',short:'魔王',move:2,rng:2,atk:28,hp:400,spd:7,layers:5};
J9BOSS.hunshi=1;HITFX.wukong='zap';HITFX.tongbei='earth';HITFX.hunshi='splash';
GEAR.xdao=['🔪','混世大刀',0,'攻擊 +50%、體力 +25%'];
{const g0=j9GearSt;j9GearSt=function(g,b){if(g==='xdao'){b.atk=Math.round(b.atk*1.5);b.hp=Math.round(b.hp*1.25);return;}return g0(g,b);};const s0=gearScore;gearScore=(g,e)=>g==='xdao'?70:s0(g,e);}
const LAY5=['細胞','組織','器官','器官系統','個體'];
{const b0=j9BossAct;j9BossAct=function(e){if(e.kind!=='hunshi')return b0(e);
  const step=(e.step=(e.step||0)+1)%3;
  if(step===1)tip('hun1','混世魔王穿著五層護甲：個體、器官系統、器官、組織、細胞。每答對一題剝掉一層，剝到細胞就打得動。悟空的雷也剋他的水！');
  if(step)return false;
  if((e.layers||0)<5){e.layers=(e.layers||0)+1;popup(e.x,e.y,'護甲長回「'+LAY5[e.layers-1]+'」','#8be0ff',true);}
  alive('P').forEach((p,i)=>{if(md(p,e)<=2){hit(p,Math.round(st(p).hp*.12));addFx('impact',p.x,p.y,i*60,500,{c:'#8be0ff',shake:14});}});
  SFX.hit();busy=performance.now()+900;setMsg('混世魔王揮動大刀：身邊 2 格的人都受傷，護甲長回一層！');return true;};
 const c0=j9Cool;j9Cool=function(b){if(LV&&LV.kind==='hunshi'&&!b){const e=units.find(u=>u.alive&&u.kind==='hunshi');if(e&&e.layers>0){popup(e.x,e.y,'剝掉「'+LAY5[e.layers-1]+'」！','#ffe46b',true);breakShield(e,1);}return;}return c0(b);};
 const h0=j9Heat;j9Heat=function(){const b=units.find(u=>u.alive&&u.kind==='hunshi');return b?`　護甲：${b.layers?LAY5[b.layers-1]+'（剩 '+b.layers+' 層）':'全剝光了，快打！'}`:h0();};}
/* ---------- 關卡 ---------- */
const WK=['lightning',4,8,'wukong'],TB=['earth',2,8,'tongbei'];ALL5.length=0;ALL5.push(RED,WK);
const Z=[[['grass',2,6,4,8],['rock',5,4,6,5],['water',0,1,1,3],['grass',5,7,7,9],['rock',2,2,3,3]],
 [['water',2,0,5,3],['rock',0,2,1,5],['rock',6,2,7,5],['grass',0,7,2,9],['mud',3,4,4,5]],
 [['rock',0,0,2,1],['grass',3,3,5,5],['grass',0,6,3,9],['soil',5,6,7,8],['rock',6,1,7,3]],
 [['water',6,3,7,6],['grass',0,2,2,4],['soil',2,6,5,8],['rock',3,1,4,1],['mud',0,8,1,9]]];
const L1=[
 {name:'石頭裡蹦出來',goal:'all',brave:2,soft:.55,tip:'石猴（雷）加入！火剋木，小紅帽先打木屬性的小妖。土屬性小妖剋雷，石猴別硬碰。',h:[RED,WK],e:[m('wood',3,4),m('water',5,3)],obs:['2,5'],z:Z[0]},
 {name:'跳進水簾洞',goal:'escape',exit:['3,0','4,0'],n:26,brave:2,soft:.65,tip:'26 次行動內讓小紅帽穿過瀑布。不必打倒每個小妖！',h:[RED,WK],e:[m('wood',1,4),m('water',6,4),m('earth',3,2)],obs:['2,5','5,2'],traps:['3,5','4,3'],z:Z[1]},
 {name:'三更後門',goal:'pages',pages:['0,3','7,4','2,1','5,0'],n:22,itemName:'口訣',brave:1.8,soft:.75,tip:'走到口訣上結束行動就能撿起。別讓小妖把口訣踩爛！',h:[RED,WK],e:[m('wood',1,4),m('earth',5,4),m('water',3,2)],obs:['2,3','5,3'],traps:['3,5','1,2'],z:Z[2]},
 {name:'守住猴子猴孫',goal:'survive',n:14,winText:'小猴子一隻都沒少！',brave:1.6,soft:.9,tip:'撐過 14 次行動。悟空跑得快，讓他去擋衝過來的小妖。',h:[RED,WK],e:[m('water',1,3),m('earth',6,3),m('wood',3,2)],waves:[[m('water',0,0),m('wood',7,0)]],obs:['1,6','6,6'],z:Z[0]},
 {name:'身外身法',goal:'all',brave:1.35,soft:1.1,tip:'悟空學會拔毛變小猴了！必殺技能打一大片，先存滿能量。',h:[RED,WK,TB],e:[m('water',1,2),m('water',4,2),m('wood',2,4),['earth',5,3,'golem']],waves:[[m('water',1,0),m('wood',6,0),m('fire',3,0)]],obs:['3,3','4,4'],traps:['2,5','5,5'],z:Z[3]},
 {name:'混世魔王',goal:'kill',kind:'hunshi',bossHp:330,deploy:true,brave:1.35,soft:1,tip:'魔王有五層護甲，答對一題剝一層。他是水屬性，怕悟空的雷。',h:[RED,WK,TB],e:[m('wood',1,3),m('wood',6,3),['water',4,1,'hunshi']],obs:['0,4','7,5','3,5'],traps:['2,5','5,5'],z:Z[3]}];
L1.forEach((d,i)=>{LEVELS[i]=d;});
const T1=[
 [['小紅帽','這顆石頭……在動？'],['系統','轟！仙石裂開，一道金光衝上天。一隻小猴子從石頭裡跳了出來。'],['石猴','哇！這裡是哪裡？你是誰？你頭上那塊紅紅的可以吃嗎？'],['小紅帽','不可以。等等，你是石頭變的，那你算不算生物？'],['石猴','我會長大、會吃桃子、會調皮搗蛋！'],['小紅帽','會長大、會吃東西、會對外面有反應……這些都是生命現象。那你是生物！'],['石猴','我還會打人！'],['小紅帽','……這個不算生命現象。'],['小妖','喂！那顆石頭是我們大王先看到的！把猴子交出來！']],
 [['小猴子','水簾後面有什麼呀？'],['通背猿猴','誰敢穿過瀑布，再平安出來，我們就拜他為王！'],['石猴','我進去！我進去！'],['小紅帽','你要不要先觀察一下水有多深……'],['石猴','（已經跳了）'],['小紅帽','……科學探究的第一步是觀察，不是跳水。'],['小妖','瀑布是我們的！不准過去！'],['小紅帽','26 次行動內衝過瀑布！']],
 [['菩提祖師','悟空，你到底有沒有在聽課？'],['系統','祖師拿戒尺在悟空頭上敲了三下，背著手走進後門，把門關上了。'],['孫悟空','我懂了！敲三下是三更，背著手走後門，是要我半夜從後門去找他！'],['小紅帽','也可能是他生氣了。這只是你的假說，要去驗證。'],['孫悟空','（半夜三更）師父，門果然沒鎖！'],['菩提祖師','算你聰明。這是七十二變的口訣……咦？風把口訣吹走了！'],['小妖','嘿嘿，撿到了！這紙拿來包桃子剛好！'],['孫悟空','那是我的作業！一張都不能少！']],
 [['小猴子','大王！你終於回來了！有妖怪天天來抓我們！'],['孫悟空','俺老孫才去念書幾年，就有人敢欺負我的猴子？'],['小妖','我們是混世魔王的手下！大王說，猴子又小又弱，沒什麼用！'],['小紅帽','小有什麼關係，細胞更小，可是整個身體都是它們組成的。'],['孫悟空','小紅孩兒說得好！'],['小紅帽','我叫小紅帽。'],['孫悟空','守住，一隻猴子都不准少！']],
 [['小妖','大王說了，我們人多，他只有一隻猴子！'],['孫悟空','一隻？看好了！'],['系統','悟空拔下一把毫毛，放進嘴裡嚼碎，往空中一吹：「變！」'],['孫悟空','變成一百隻小猴子！'],['小紅帽','毛的根部有細胞，可是細胞分裂沒有這麼快吧？'],['孫悟空','這叫法術，不叫生物課。'],['通背猿猴','老猴我也來幫忙！']],
 [['混世魔王','哪個是水簾洞洞主？出來！'],['孫悟空','這麼大的眼睛，看不見俺老孫？'],['混世魔王','哈哈哈！你身高不到四尺，手裡連兵器都沒有，也敢來找我？'],['通背猿猴','大王小心，他身上有五層護甲，一層包著一層！'],['小紅帽','個體、器官系統、器官、組織、細胞……就像生物的組成層次！'],['小紅帽','答對一題就剝掉一層，剝到最小的細胞，他就擋不住了！'],['孫悟空','小紅孩兒，你來剝，我來打！'],['小紅帽','小、紅、帽！']]];
T1.forEach((t,i)=>{TALK[i]=t;});
/* ---------- 地圖 ---------- */
const W=34,HH=30,G=[];
const hs=(x,y,k=0)=>{let n=(x*374761393+y*668265263+k*2147483647)|0;n=(n^(n>>>13))*1274126177|0;return((n^(n>>>16))>>>0)/4294967296;};
for(let y=0;y<HH;y++){G.push([]);for(let x=0;x<W;x++){const dx=(x-16.5)/15.4,dy=(y-14.6)/13.4,a=Math.atan2(dy,dx),r=1+.1*Math.sin(3*a+.7)+.07*Math.sin(5*a+2)-.05*Math.cos(2*a);G[y].push(Math.hypot(dx,dy)<r*.97&&x>0&&y>0&&x<W-1&&y<HH-1?'.':'~');}}
const set=(x,y,c)=>{if(G[y]&&G[y][x]!==undefined)G[y][x]=c;},land=(x,y)=>G[y]&&G[y][x]&&G[y][x]!=='~';
const near_=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(!land(x+i,y+j))return true;return false;};
for(let y=22;y<HH;y++)for(let x=0;x<W;x++)if(land(x,y)&&(near_(x,y,1)||(near_(x,y,2)&&hs(x,y)<.7)))set(x,y,'s');
for(let y=0;y<6;y++)for(let x=0;x<W;x++)if(land(x,y)&&(y<4||hs(x,y,3)<.45))set(x,y,'R');
// 溪流：從水簾洞流到東南邊的海
[[15,8],[16,8],[17,8],[17,9],[18,9],[18,10],[18,11],[19,11],[19,12],[19,13],[20,13],[20,14],[20,15],[21,15],[21,16],[22,16],[22,17],[23,17],[24,17],[24,18],[25,18],[26,18],[27,18],[27,19],[28,19],[29,19],[30,19],[31,19],[32,19]].forEach(([x,y])=>set(x,y,'~'));
const road=pts=>{for(let i=1;i<pts.length;i++){let [x,y]=pts[i-1];const [a,b]=pts[i];set(x,y,'-');while(x!==a||y!==b){x+=Math.sign(a-x);if(x===a)y+=Math.sign(b-y);set(x,y,'-');}}};
const seg=(x0,y0,x1,y1)=>{for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)set(x,y,'-');};
seg(15,13,15,26);seg(13,13,15,13);seg(13,10,13,13);seg(13,10,14,10);            // 海灘 → 廣場 → 瀑布
seg(5,16,15,16);seg(5,11,5,16);seg(5,11,9,11);                                  // 往西：仙石
seg(15,13,26,13);seg(26,9,26,13);seg(24,9,26,9);                                // 過溪往東：三星洞
seg(12,20,19,20);seg(12,21,18,21);                                              // 廣場
seg(5,20,12,20);seg(5,20,5,23);seg(5,23,8,23);                                  // 西南：水臟洞
seg(19,20,25,20);seg(25,20,25,23);seg(22,23,25,23);                             // 東南：小妖營地
/* ---------- 人、房子、東西 ---------- */
const bt=[[9,11],[14,10],[24,9],[15,15],[22,23],[8,23]];
BATTLE.length=0;bt.forEach(([x,y])=>BATTLE.push(at_(x,y)));
const DEC=[{art:'x_stone',n:2,x:8,y:9},{art:'x_fall',n:3,x:17,y:7},{art:'x_flag',n:1,x:13,y:19,w:1.3},{art:'x_flag',n:1,x:17,y:19,w:1.3},{art:'x_table',n:1,x:18,y:18,w:1.9},{art:'x_table',n:1,x:10,y:21,w:1.9},{art:'x_flag',n:1,x:24,y:22,w:1.3},{art:'x_shadow',n:2,x:9,y:19},{art:'x_sugar',n:1,x:13,y:24,w:2.3},{art:'x_dough',n:1,x:17,y:24,w:2.3},{art:'x_lamp',n:1,x:14,y:22,w:.9},{art:'x_lamp',n:1,x:16,y:22,w:.9},{art:'x_lamp',n:1,x:10,y:22,w:.9},{art:'x_lamp',n:1,x:20,y:21,w:.9},{art:'x_lamp',n:1,x:14,y:17,w:.9},{art:'x_lamp',n:1,x:16,y:17,w:.9}].map(d=>({...d,x:X+d.x,kind:'j9d'}));
HOUSES.length=0;HOUSES.push(
 {x:X+11,y:19,name:'悟空的石屋',art:'x_hut',bed:1,find:[{gold:20,text:'石碗底下壓著幾枚銅錢。'}]},
 {x:X+20,y:19,name:'仙桃客棧',art:'x_inn',inn:1,who:'xinn',find:[]},
 {x:X+27,y:8,name:'三星洞道觀',art:'x_temple',who:'xputi',find:[{item:'glass',text:'香爐旁邊有一個沙漏。'}]},
 {x:X+8,y:15,name:'猿猴長老家',art:'x_hut',who:'xold',find:[{item:'eraser',text:'石架上有一個橡皮擦。'}]});
HOUSES.forEach(h=>set(h.x-X,h.y,'H'));
Object.assign(FOLK,{xinn:{name:'客棧老闆娘',art:'v_inn1'},xputi:{name:'菩提祖師',art:'x_puti'},xold:{name:'通背猿猴',art:'tongbei'}});
Object.assign(FACE,{'石猴':'wukong','孫悟空':'wukong','通背猿猴':'tongbei','菩提祖師':'x_puti','混世魔王':'hunshi','小猴子':'x_mk1','小妖':'mush','土地公':'x_tudi','東海龍王':'x_dragon','客棧老闆娘':'v_inn1','打鐵猴':'x_mk2','擺攤猴':'x_mk3','馬元帥':'x_mk2','流元帥':'x_mk3','天馬':'x_horse','判官':'j_banto','偷吃猴':'x_mk1','糖葫蘆伯':'v_farmer','麵人師傅':'v_mason','皮影戲團長':'v_trader','拿放大鏡的小猴':'x_mk1'});
NPCS.length=0;NPCS.push({id:'smith',name:'打鐵猴',x:X+12,y:22,col:'#8a5a3a'},{id:'shop',name:'擺攤猴',x:X+18,y:22,col:'#b98a4a'});
PICS.smith=PICS.x_mk2;PICS.shop=PICS.x_mk3;setTimeout(()=>{PICS.smith=PICS.x_mk2;PICS.shop=PICS.x_mk3;['smith','shop'].forEach(k=>SPR.delete('pic:'+k));},1500);
const day=(k,g)=>j9Reward(k,g);
const W1=[
 {name:'偷吃猴',art:'x_mk1',x:14,y:18,act:()=>peach()},
 {name:'馬元帥',art:'x_mk2',x:11,y:16,act:()=>horse()},
 {name:'流元帥',art:'x_mk3',x:19,y:14,act:()=>cloudRide()},
 {name:'判官',art:'j_banto',x:23,y:13,act:()=>judge()},
 {name:'東海龍王',art:'x_dragon',x:20,y:25,act:()=>dragon()},
 {name:'土地公',art:'x_tudi',x:7,y:20,act:()=>tudi()},
 {name:'拿放大鏡的小猴',art:'x_mk1',x:10,y:13,act:()=>micro()},
 {name:'背書猴',art:'x_mk3',x:26,y:11,say:['細胞膜管進出，細胞核管大事，粒線體管力氣……葉綠體管……管……我是猴子，我沒有葉綠體！','師父說組成層次要背：細胞、組織、器官、器官系統、個體。我背到一半就睡著了。']},
 {name:'曬太陽的老猴',art:'tongbei',x:12,y:24,say:['泡海水泡太久，手指頭都皺了。不過那不是細胞縮水，是皮膚自己皺的，方便抓東西。','把紅墨水滴進海裡，不用攪也會慢慢散開，這叫擴散。我就是這樣把龍王的水晶宮染紅的，別說出去。']},
 {name:'糖葫蘆伯',art:'v_farmer',x:14,y:23,act:()=>sugar()},
 {name:'麵人師傅',art:'v_mason',x:18,y:24,act:()=>dough()},
 {name:'皮影戲團長',art:'v_trader',x:10,y:18,act:()=>shadow()},
 {name:'數猴子的小妖',art:'mush',x:20,y:22,say:['一隻、兩隻、三隻……猴子一直動，數不完啦！大王說數錯要扣薪水。','我其實不想抓猴子，我只是來應徵的。']}];
WALKERS.length=0;WALKERS.push(...W1.map(w=>({...w,x:X+w.x})));wander=null;
CHESTS.length=0;CHESTS.push(...[[7,14,{gold:40}],[10,7,{item:'pie',q:1}],[29,11,{gold:60,q:1}],[28,21,{item:'eraser'}],[5,18,{item:'glass',q:1}],[19,27,{gold:50}]].map(([x,y,o])=>({x:X+x,y,...o})));
const PE=[[7,13],[22,10],[27,16]].map(([x,y],i)=>({kind:'xpeach',i,x:X+x,y,name:'仙桃'}));
for(const l of [typeof NOTES!=='undefined'?NOTES:[]])l.length=0;
/* 迷宮：用第一座茶室迷宮的路上下顛倒，牆換成岩石 */
{const M0=MAZES.find(m=>m.id==='m5');MAZES.length=0;
MAZES.push({id:'x1',name:'水臟洞',gate:5,wall:'R',gn:'看門石妖',gear:'xdao',who:'wukong',loot:[{gold:120},{item:'pie'},{gold:180}],easy:1,party:4,spot:at_(5,22),map:M0.map.slice().reverse(),
 intro:[['孫悟空','這就是混世魔王的老巢「水臟洞」？好臭！'],['通背猿猴','小猴子都被關在裡面。洞裡有幾道水門，要答對石碑上的題目才會開。'],['小紅帽','水臟洞……那怎麼不洗一洗？'],['孫悟空','洗乾淨就變成水簾洞了。那是我家。'],['通背猿猴','最深處放著魔王的備用大刀，搶過來，他就少一把兵器！']],
 end:[['小猴子','大王！我們得救了！'],['孫悟空','都回家去，今天桃子吃到飽！'],['小紅帽','外面那個腳步聲……魔王回來了！']]});}
const XQ=[['細胞的「總指揮」是哪一個構造？','細胞核',['細胞壁','液胞','細胞膜'],'細胞核含有遺傳物質，控制細胞的活動。'],
 ['水分子通過細胞膜的擴散，叫做什麼作用？','滲透作用',['光合作用','感應作用','消化作用'],'水通過細胞膜的擴散稱為滲透作用。'],
 ['下列哪一個構造，猴子的細胞沒有？','細胞壁',['細胞膜','細胞核','細胞質'],'動物細胞沒有細胞壁。'],
 ['形狀和功能相似的細胞聚在一起，稱為什麼？','組織',['器官','個體','器官系統'],'細胞組成組織，組織再組成器官。'],
 ['目鏡 10 倍、物鏡 10 倍，總放大倍率是多少？','100 倍',['20 倍','10 倍','1000 倍'],'總倍率＝目鏡×物鏡＝100 倍。']];
{const u0=j9MazeUse,d0=j9MazeDraw;
j9MazeUse=function(o,S,done){if(!mz||mz.id!=='x1')return u0(o,S,done);
 if(o.kind==='ldoor')return say([['水門','水嘩啦嘩啦地擋在前面，過不去。附近應該有一塊石碑。']]);
 if(o.used)return say([['石碑','石碑在發光，水門已經開了。']]);
 const c=XQ[Math.floor(Math.random()*XQ.length)];
 say([['石碑',c[0]]],shuffle([c[1],...c[2]]).map(a=>[a,()=>{if(a===c[1]){S.light=1;done('系統','答對了！'+c[3]+'\n轟隆隆……水門打開了。');}else{SFX.no();say([['石碑','石碑噴了你一臉水。'+c[3]+'再試一次。']]);}}]));};
j9MazeDraw=function(o,cx,cy,h,v,bob,bubble,label){if(!mz||mz.id!=='x1')return d0(o,cx,cy,h,v,bob,bubble,label);
 if(o.kind==='ldoor'){ctx.globalAlpha=.9;R('#dff4ff',cx-h*.6,cy-h*1.3,h*1.2,h*1.4);ctx.globalAlpha=1;for(let i=0;i<5;i++)R('#8fd0f0',cx-h*.52+i*h*.24,cy-h*1.25+((performance.now()/4+i*37)%(h*.7)),h*.08,h*.5);label('水門',cx,cy+v*.75);return;}
 R('#77727e',cx-h*.36,cy-h*1.1,h*.72,h*1.15);R('#a7a3ae',cx-h*.28,cy-h*1.02,h*.56,h*.9);for(let i=0;i<4;i++)R(o.used?'#ffe27a':'#5d5866',cx-h*.18,cy-h*(.9-i*.2),h*.36,h*.07);
 if(!o.used)bubble(cx,cy-h*1.6+bob,'！','#c4122f');label('石碑',cx,cy+v*.75);};}
/* 樹和花：成片的桃林，不沿著島邊排一圈 */
{const busy=new Set();const keep=(x,y,r=1)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)busy.add((x+i)+','+(y+j));};
 bt.forEach(([x,y])=>keep(x,y));HOUSES.forEach(h=>keep(h.x-X,h.y));NPCS.forEach(n=>keep(n.x-X,n.y));W1.forEach(w=>keep(w.x,w.y,2));CHESTS.forEach(c=>keep(c.x-X,c.y));PE.forEach(p=>keep(p.x-X,p.y));MAZES.forEach(m=>keep(m.spot[0]-X,m.spot[1]));
 DEC.forEach(d=>{for(let j=0;j<d.n;j++)for(let i=0;i<d.n;i++)keep(d.x-X-i,d.y-j);});
 const grove=[[9,18,2.2],[24,15,2.4],[29,14,2.2],[11,8,1.8],[21,7,2.2],[3,16,1.6],[23,10,1.8],[30,17,1.5],[17,17,1.4],[27,25,1.6],[8,25,1.6],[21,17,1.4],[8,13,1.5],[11,12,1.3],[17,12,1.5],[24,11,1.6],[30,12,1.6],[7,18,1.3],[28,18,1.6],[19,16,1.3],[13,6,1.6],[23,6,1.6],[22,21,1.3],[3,21,1.4]];
 for(let y=5;y<HH;y++)for(let x=0;x<W;x++){if(G[y][x]!=='.'||busy.has(x+','+y))continue;const road1=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>G[y+b]&&G[y+b][x+a]==='-');
  const ing=grove.some(([a,b,r])=>Math.hypot(x-a,y-b)<=r),k=hs(x,y,5);
  if(ing&&!near_(x,y,1)&&k<.62&&!(road1&&k>.25))set(x,y,k<.44?'T':'A');else if(k>.8)set(x,y,'f');else if(k>.72&&!road1)set(x,y,'g');else if(k<.03&&!road1)set(x,y,'R');}
 // 走不到的草地補通：把擋住的樹拿掉
 const pass=c=>c&&!'~THRSA'.includes(c),sol=new Set();DEC.forEach(d=>{for(let j=0;j<d.n;j++)for(let i=0;i<d.n;i++)sol.add((d.x-X-i)+','+(d.y-j));});
 X7C.solid=new Set([...sol].map(s=>{const [a,b]=s.split(',');return (+a+X)+','+b;}));}
WMAP=G.map(r=>r.join(''));WOX=-X;WOY=0;WW=W;WH=HH;VMAP=WMAP.slice();VOX=WOX;VOY=WOY;ISLID=null;ISLm=null;
j9Solid=(x,y)=>!mz&&!room&&X7C.solid.has(x+','+y);isleClosed=()=>false;
j9TreeKey=function(x,y){if(room||mz)return null;return tile(x,y)==='T'?'x_peach':null;};
objects=function(){if(mz)return mazeObjs();if(room)return roomObjs();
 const o=NPCS.map(n=>({...n,kind:'npc'}));BATTLE.forEach(([x,y],i)=>{if(!cleared(i))o.push({x,y,kind:'battle',i});});
 HOUSES.forEach(h=>o.push({...h,kind:'house'}));o.push(...walkers());MAZES.forEach((m,i)=>o.push({x:m.spot[0],y:m.spot[1],kind:'maze',i}));
 CHESTS.forEach((c,i)=>o.push({...c,kind:'chest',i}));DEC.forEach(d=>o.push({...d}));
 if(q().xpeach===1)PE.forEach(p=>{if(!q()['xpe'+p.i])o.push({...p});});return o;};
{const h0=homeDraw;homeDraw=h0;const m0=mazeDraw;mazeDraw=function(o,cx,cy,h,v,bob,bubble,label){if(o.kind==='xpeach'){O('#0002',cx,cy+v*.2,h*.3,v*.16);prop('x_fruit',cx,cy+v*.2+bob*.4,h*.7);bubble(cx,cy-h*1+bob,'？','#2f7de1');label('仙桃',cx,cy+v*.7);return;}return m0(o,cx,cy,h,v,bob,bubble,label);};}
const X7M={偷吃猴:()=>q().xpeach===2?'':q().xpeach===1&&[0,1,2].every(i=>q()['xpe'+i])?'！':'？',馬元帥:()=>q().xhorse?'':'？',流元帥:()=>q().xcloud?'':'？',判官:()=>q().xjudge?'':'？',東海龍王:()=>cleared(5)&&!q().xstaff?'！':'',拿放大鏡的小猴:()=>q().xmicro?'':'？',糖葫蘆伯:()=>q().xsugar?'':'？',麵人師傅:()=>q().xdough?'':'？',皮影戲團長:()=>q().xshadow?'':'？'};
j9SQMark=o=>o&&X7M[o.name]?X7M[o.name]():'';questMark=id=>'';
J9DI.x_stone=()=>say([['小紅帽',cleared(0)?'石頭裂成兩半，裡面空空的。石頭不會長大，也不會生小石頭，所以它不是生物。悟空是。':'這顆石頭熱熱的，還有一點點光從縫裡透出來。']]);
J9DI.x_fall=()=>say([['小紅帽',cleared(1)?'水簾後面就是水簾洞，猴子們的新家。':'好大的瀑布！後面好像有個洞。']]);
J9DI.x_table=()=>say([['小紅帽','石桌、石凳、石碗，全都是石頭做的。桃子是真的，咬過一口了。']]);
{const i0=interact;interact=function(o){if(o.kind==='xpeach'){q()['xpe'+o.i]=1;store();SFX.ok();const n=[0,1,2].filter(i=>q()['xpe'+i]).length;return say([['系統',`撿到仙桃（${n}／3）${n===3?'，拿去還給偷吃猴吧！':''}`]]);}return i0(o);};}
/* ---------- 屋裡：石室 ---------- */
j9Room=()=>!!room;j9RType=()=>room&&room.inn?'xinn':room&&room.who==='xputi'?'xdao':'xcave';
Object.assign(J9LAY,{xcave:{xstove:[3,1],xshelf:[5,1],bonsai:[1,3],xtable:[4,3]},xinn:{xstove:[3,1],xscroll:[2,1],bonsai:[1,3],xtable:[4,3]},xdao:{xscroll:[3,1],xincense:[5,1],bonsai:[1,3],xtable:[4,3]}});
Object.assign(J9DECO,{xstove:[0,0,'石灶','木柴燒的時候需要氧氣，所以灶口要留洞。'],xshelf:[0,0,'石架','一排石碗、石盆，全是水簾洞裡現成的。原著說「石座石床真可愛，石盆石碗更堪誇」。'],xtable:[0,0,'石桌','桌上的桃子放太久，皮有點皺。細胞裡的水跑掉了。'],xscroll:[0,0,'山水掛軸','畫的是花果山。角落有一個小小的猴掌印。'],xincense:[0,0,'香爐','香味會慢慢飄滿整間屋子，這就是擴散作用。']});
Object.assign(FURN,{xstove:{wall:'A',clear:1},xshelf:{wall:'any',clear:1},xtable:{wall:null,around:1},xscroll:{wall:'A',clear:0},xincense:{wall:'A',clear:0}});
Object.assign(J9DRAW,{
 xstove(cx,cy,h,v){iso(cx,cy,.7,h*.7,'#c2bec9','#a29eaa','#85808f');P('#2a1c18',[[cx+h*.12,cy+v*.5],[cx+h*.52,cy+v*.14],[cx+h*.52,cy-h*.2],[cx+h*.12,cy]]);const f=Math.sin(performance.now()/120)*h*.03;O('#ff8a2a',cx+h*.32,cy+h*.06,h*.13,h*.15+f);O('#3f3a48',cx,cy-h*.72,h*.36,v*.36);O('#ffd9b0',cx,cy-h*.76,h*.28,v*.26);},
 xshelf(cx,cy,h,v){iso(cx,cy,.62,h*1.2,'#c2bec9','#a29eaa','#85808f');[.3,.75].forEach(k=>{for(let i=0;i<3;i++)O(['#e8e4ee','#d8c9a8','#ff9aa8'][i],cx-h*.45+i*h*.2,cy+v*(.12+i*.16)-h*k,h*.09,h*.07);});O('#e8e4ee',cx-h*.05,cy-h*1.28,h*.16,h*.08);},
 xtable(cx,cy,h,v){iso(cx,cy,.3,h*.34,'#a29eaa','#8f8a98','#77727e');O('#8a8594',cx,cy-h*.34+h*.07,h*.74,v*.62);O('#bdb9c6',cx,cy-h*.4,h*.74,v*.62);O('#ff9aa8',cx-h*.15,cy-h*.5,h*.12);O('#ffb3b8',cx+h*.1,cy-h*.46,h*.12);O('#5fae5a',cx-h*.1,cy-h*.62,h*.07,h*.04);},
 xscroll(cx,cy,h,v){J9DRAW.kakejiku(cx,cy,h,v);},
 xincense(cx,cy,h,v){iso(cx,cy,.4,h*.4,'#8a4a2a','#7a3f24','#66331c');O('#b98a3a',cx,cy-h*.55,h*.2,h*.14);R('#b98a3a',cx-h*.14,cy-h*.45,h*.05,h*.12);R('#b98a3a',cx+h*.09,cy-h*.45,h*.05,h*.12);const t=performance.now()/900;for(let i=0;i<4;i++){const k=(t+i*.25)%1;ctx.globalAlpha=.4*(1-k);O('#fff',cx+Math.sin(k*6+i)*h*.08,cy-h*(.7+k*.8),h*.07);}ctx.globalAlpha=1;}});
{const r0=j9RoomTile;j9RoomTile=function(x,y,cx,cy,dia){const h=W_h,v=h*.56,hh=h*1.5,dao=room&&(room.who==='xputi'||room.inn);
 dia((dao?['#c99a66','#c2925e','#cfa26e']:['#b9b4bf','#b1acb8','#c1bcc7'])[(x*7+y*3)%3]);ctx.globalAlpha=.4;line([[cx-h,cy],[cx,cy+v],[cx+h,cy]],dao?'#8a5a34':'#7d7888',1.5);ctx.globalAlpha=1;
 const wall=side=>{const p=(u,w)=>side?[cx+h*u,cy-v+v*u-w*hh]:[cx-h+h*u,cy-v*u-w*hh],box=(c,u0,u1,w0,w1)=>P(c,[p(u0,w0),p(u1,w0),p(u1,w1),p(u0,w1)]);
  if(dao){box('#f2e6cc',0,1,0,1);box('#a8342c',0,1,0,.2);box('#a8342c',0,1,.9,1);box('#a8342c',0,.07,0,1);if(side?x===4:y===5){const [a,b]=p(.5,.58);O('#7a3b2a',a,b,h*.3);O(bhour()>=19||bhour()<6?'#25305e':'#bfe6ff',a,b,h*.25);line([[a,b-h*.25],[a,b+h*.25]],'#7a3b2a',3);line([[a-h*.25,b],[a+h*.25,b]],'#7a3b2a',3);}}
  else{box(side?'#8f8a99':'#a09baa',0,1,0,1);for(let i=0;i<5;i++){const [a,b]=p(.12+((x*3+y*5+i*7)%10)/12,.1+((x*7+y*3+i*3)%9)/10);O(side?'#827d8d':'#b0abb9',a,b,h*.15,h*.09);}if(side?x===4:y===5){const [a,b]=p(.5,.6);O('#5f9e5a',a,b,h*.32,h*.26);O('#bfe6ff',a,b,h*.24,h*.2);}
   if(!side&&y===3){for(const u of [.3,.5,.7])line([p(u,1),p(u,.5+u*.3)],'#4f8a4a',3);}}};
 if(y===1)wall(1);if(x===1)wall(0);};}
/* ---------- 住戶 ---------- */
J9INN.xinn='歡迎光臨！本店招牌是仙桃大餐：仙桃飯、仙桃湯、清蒸仙桃，飯後附水果，是仙桃。';
{const t0=talkFolk;talkFolk=function(id){if(id==='xinn')return innStay();
 if(id==='xputi')return q().xputi?say([['菩提祖師','悟空那孩子要是在外面闖了禍，千萬別說是我教的。'],['小紅帽','他到處說。'],['菩提祖師','……唉。']]):quiz3('菩提祖師','想學筋斗雲？先過我三關。答對三題，送你一點盤纏。','xputi',()=>{save.gold+=80;save.items.glass+=1;return '💰+80　⏳×1';},['不錯，比悟空專心多了。','這戒尺今天就不敲你了。']);
 if(id==='xold')return say([['通背猿猴',cleared(5)?'猴子們晚上睡覺都不用怕了。老猴我活了三百多歲，沒看過這麼熱鬧的花果山。':'老猴我什麼都知道，就是記不住放在哪裡。'],['通背猿猴','顯微鏡裡看到的東西，上下左右都是反的。所以我每次都往反方向找香蕉。'],['小紅帽','香蕉不用顯微鏡吧？']]);
 return t0(id);};}
function quiz3(who,intro,key,prize,endL){const ask=n=>{if(n===3){q()[key]=1;const g=prize();store();SFX.win();hud();return say([...endL.map(t=>[who,t]),['系統','完成：'+g]]);}
 const it=pickQ();say([[who,`第 ${n+1}／3 題：\n${it.q}`]],shuffle([it.a,...it.x]).map(a=>[a,()=>{if(a===it.a){markQ(it);SFX.ok();ask(n+1);}else{SFX.no();wrongAdd(it);say([[who,`不對，是「${it.a}」。${it.e}　想好再來。`]]);}}]));};
 say([[who,intro]],[['來吧',()=>ask(0)],['等一下']]);}
/* ---------- 委託 ---------- */
function peach(){const n='偷吃猴',s=q().xpeach,c=[0,1,2].filter(i=>q()['xpe'+i]).length;
 if(s===2)return say([[n,'我戒桃子了！……今天只吃了五顆。']]);
 if(s===1&&c===3){q().xpeach=2;save.gold+=90;save.items.pie+=1;store();SFX.win();hud();return say([[n,'三顆都找回來了！太好了，大王不會發現了。'],['孫悟空','發現什麼？'],[n,'……發現我今天特別乖。'],['系統','委託完成：💰+90　🥧×1']]);}
 if(s===1)return say([[n,`還差 ${3-c} 顆。我記得一顆在仙石附近，一顆在道觀旁邊，一顆在溪的另一邊。`]]);
 q().xpeach=1;store();return say([[n,'糟了糟了！大王叫我看好三顆仙桃，我邊走邊吃，不小心……'],['小紅帽','你吃掉了？'],[n,'沒有！我不小心把它們「弄丟」了。真的。'],[n,'幫我找回來好不好？'],['系統','委託「弄丟的仙桃」：在島上找到 3 顆仙桃。']]);}
function horse(){const n='馬元帥';const play=()=>j9TapGame({title:'弼馬溫放天馬',hint:'12 秒內，點天馬放牠去跑！別點到桃子和睡著的猴子。',bg:'linear-gradient(#bfe6ff,#fff3d0)',good:['🐎','🦄','🐴'],hit:'💨',badRate:.35,bad:[['🍑',-1,'😋'],['🐵',-2,'😡']]},sc=>{if(sc>=6)q().xhorse=1;store();say([[n,sc>=9?'天馬跑得又快又壯！你比大王還會當弼馬溫！':sc>=5?'不錯不錯，馬都活動過了。':'你怎麼把猴子也放出去跑了……']].concat(day('xhorse_d',sc*5)));});
 say([[n,'大王以前在天上當過大官，叫「弼馬溫」！'],['小紅帽','那是管馬的吧？'],[n,'噓！別提。他後來發現那是最小的官，氣得掀桌子回家了。'],[n,'可是天馬跟著他跑下來了。馬的肌肉細胞有很多粒線體，不跑一跑會悶壞。幫我放馬好嗎？']],[['放馬！',play],['改天']]);}
function judge(){if(q().xjudge)return say([['判官','猴子的名字都劃掉了，我的生死簿現在像漫畫一樣，全是黑條。']]);
 quiz3('判官','你家大王跑來地府，把生死簿上猴子的名字全部劃掉了！我要重新登記「誰是生物」。幫我答對三題。','xjudge',()=>{save.gold+=100;save.items.eraser+=2;return '💰+100　🧽×2';},['登記好了！石頭不算，香菇算，孫悟空……算。','這兩塊橡皮擦給你。拜託別給那隻猴子。']);}
function dragon(){const n='東海龍王';if(!cleared(5))return say([[n,'唉，最近老是聽到有猴子在海邊喊「借個東西」。'],['小紅帽','他要借什麼？'],[n,'我怕他開口，所以都躲在水裡只露一顆頭。']]);
 if(q().xstaff)return say([[n,'他說「借」，借了就沒有還。你們人類是不是也這樣？'],['小紅帽','圖書館的書我都有還。']]);
 q().xstaff=1;save.gold+=200;store();SFX.win();hud();
 say([['孫悟空','老鄰居！俺老孫缺一件兵器，借一件來用用！'],[n,'這、這是三千六百斤的叉子……'],['孫悟空','太輕！'],[n,'七千二百斤的戟……'],['孫悟空','太輕太輕！'],[n,'那……那根壓在海底的鐵柱，一萬三千五百斤，你拿得動就拿走！'],['系統','悟空念了一聲「小」，鐵柱縮成繡花針，被他塞進耳朵裡。如意金箍棒到手！'],['小紅帽','塞進耳朵？那樣很不衛生。'],[n,'快走快走……這 200 金幣也給你們，拜託不要再來了。'],['系統','獲得 💰200　（悟空拿著金箍棒的樣子，下一座島就看得到）']]);}
function tudi(){const n='土地公';if(!q().xtudi){q().xtudi=1;save.items.pie+=1;store();return say([['孫悟空','土地公！出來！（咚咚咚，用腳踩地板）'],[n,'來了來了！等我把另一隻袖子穿好！'],['小紅帽','你的鞋子只有一隻……'],[n,'你們每次都敲這麼急！前面就是水臟洞，混世魔王住裡面。'],[n,'他的護甲有五層，從大到小是：個體、器官系統、器官、組織、細胞。記住了嗎？'],['系統','土地公塞給你一個 🥧']]);}
 return say([[n,['我襪子還沒穿好！','我才剛睡著……','下次可以先按門鈴嗎？'][Math.floor(Math.random()*3)]],[n,'五層護甲，由小到大：細胞、組織、器官、器官系統、個體。']]);}
{const s0=j9Scene;j9Scene=function(...a){const S=s0(...a);S.T.style.padding='0 80px';S.T.style.boxSizing='border-box';if(innerWidth<600)S.T.style.fontSize='15px';return S;};}
/* ---------- 廟會：糖葫蘆、捏麵人、皮影戲 ---------- */
function sugar(){const n='糖葫蘆伯';
 const play=()=>{let T=60,round=0,good=0,ph='cook',pt=0,stir=0,msg='';const res=[];
  const S=j9Scene('x_sugar','#5a2418','#c98a4a','糖葫蘆','糖漿 146 到 160 度時按「沾！」。千萬別攪拌！',(g,W,H,now,S)=>{const dt=S.dt||.016;pt+=dt;
   if(ph==='cook'){T+=(14+round*4)*dt*(T<120?2:1);if(T>=178){ph='show';pt=0;res.push('burn');msg='燒焦了！糖變成苦苦的黑色。';try{SFX.no();}catch(e){}}}
   else if(pt>1.9){round++;if(round>=3){S.close();return end();}ph='cook';T=60;stir=0;pt=0;}
   const cx=W*.42,cy=H*.6,u=Math.min(W,H)*.2,col=T<120?'#fff3d0':T<146?'#ffe39a':T<=160?'#ffc04a':T<172?'#c9742a':'#4a2412';
   g.fillStyle='#ff7a2a';for(let i=0;i<7;i++){const f=Math.sin(now/90+i*2)*8;g.beginPath();g.moveTo(cx-u+i*u*.33-10,cy+u*.95);g.quadraticCurveTo(cx-u+i*u*.33,cy+u*.4-f,cx-u+i*u*.33+12,cy+u*.95);g.fill();}
   g.fillStyle='#3a3640';g.beginPath();g.ellipse(cx,cy+u*.1,u*1.15,u*.62,0,0,Math.PI);g.fill();g.fillStyle='#57525f';g.beginPath();g.ellipse(cx,cy,u*1.2,u*.36,0,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(cx,cy,u*1.05,u*.29,0,0,7);g.fill();
   if(T>100)for(let i=0;i<14;i++){const k=(now/500+i*.37)%1,a=hs(i,3)*6.28,q=hs(i,4)*.85;g.strokeStyle='#fffb';g.lineWidth=2;g.beginPath();g.arc(cx+Math.cos(a)*u*q,cy+Math.sin(a)*u*.24*q,3+k*8,0,7);g.stroke();}
   const tx=W*.82,ty=H*.24,th=H*.5,yy=t=>ty+th*(1-(t-40)/145);g.fillStyle='#fff8';g.beginPath();g.roundRect(tx-15,ty-12,30,th+24,15);g.fill();g.fillStyle='#5fd36a';g.fillRect(tx-15,yy(160),30,yy(146)-yy(160));g.fillStyle='#e23b45';g.fillRect(tx-6,yy(T),12,ty+th-yy(T));g.fillStyle='#fff';g.font='900 20px sans-serif';g.textAlign='center';g.fillText(Math.round(T)+'°C',tx,ty-22);g.font='700 13px sans-serif';g.fillText('146',tx+32,yy(146)+5);g.fillText('160',tx+32,yy(160)+5);
   const skew=(x,y,s,st)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#d9b06a';g.lineWidth=6;g.beginPath();g.moveTo(0,-84);g.lineTo(0,92);g.stroke();for(let i=0;i<4;i++){g.fillStyle=st==='burn'?'#4a2412':'#d8322c';g.beginPath();g.arc(0,-60+i*32,17,0,7);g.fill();if(st==='good'){g.fillStyle='#ffffffcc';g.beginPath();g.ellipse(-6,-66+i*32,5,8,.5,0,7);g.fill();g.strokeStyle='#ffe9a8';g.lineWidth=3;g.beginPath();g.arc(0,-60+i*32,19,0,7);g.stroke();}else if(st==='soft'){g.fillStyle='#ffe9a888';g.beginPath();g.arc(0,-60+i*32,20,0,7);g.fill();}}g.restore();};
   if(ph==='cook')skew(cx,cy-u*1.55+Math.sin(now/400)*4,u/90,'raw');else{skew(cx,cy-u*1.2,u/80,res[res.length-1]);}
   res.forEach((q,i)=>skew(W*.1,H*.2+i*H*.24,.42,q));
   g.fillStyle='#fff';g.font='900 '+Math.round(Math.min(22,W*.052))+'px sans-serif';g.fillText(ph==='cook'?`第 ${round+1}／3 串　`+(T<120?'水還在蒸發，再等等……':T<146?'泡泡變小了，快好了！':T<=160?'就是現在！':'要焦了要焦了！'):msg,W/2,H*.88);});
  const bar=document.createElement('div');bar.style.cssText='position:absolute;left:0;right:0;bottom:14px;display:flex;gap:12px;justify-content:center';bar.innerHTML='<button style="font-size:20px;padding:12px 30px">沾！</button><button style="font-size:20px;padding:12px 22px;background:#8a7a5a">攪拌</button>';S.root.appendChild(bar);
  const judge=st=>{ph='show';pt=0;res.push(st);if(st==='good'){good++;msg='喀嚓！又脆又亮，成功！';try{SFX.ok();}catch(e){}}else try{SFX.no();}catch(e){}};
  bar.children[0].onclick=()=>{if(ph!=='cook')return;if(T<146){msg='溫度不夠，糖還是軟的，會黏牙。';judge('soft');}else if(T<=160)judge('good');else{msg='太焦了，苦苦的。';judge('burn');}};
  bar.children[1].onclick=()=>{if(ph!=='cook')return;msg='一攪拌，糖就變回白白的砂糖了！';judge('soft');};
  const end=()=>{if(good>=2){const f=!q().xsugar;q().xsugar=1;if(f)save.items.pie+=2;store();hud();}say([[n,good===3?'三串都脆！你可以出師了！':good===2?'不錯不錯，剩下那串我自己吃。':'黏牙的糖葫蘆……拿去黏混世魔王的嘴巴好了。'],...(good>=2?[['小紅帽','為什麼不能攪拌？'],[n,'一攪，糖就會結晶，變成一鍋白砂。糖要熬到水幾乎跑光，冷了才會脆。']]:[])].concat(day('xsugar_d',good*20)));};};
 say([[n,'糖葫蘆——又酸又甜的糖葫蘆——'],[n,'紅紅的山楂串在竹籤上，沾一層熱熱的冰糖，冷了就變成脆脆的糖殼。'],['孫悟空','（已經拿了三串）'],[n,'那隻猴子不用付錢嗎？'],['小紅帽','我幫你做三串補回來！']],[['熬糖囉',play],['等一下']]);}
function dough(){const n='麵人師傅';
 const P_={wall:['細胞壁','#4f9a4f'],mem:['細胞膜','#e8b45a'],nuc:['細胞核','#7a4ad0'],mito:['粒線體','#e2553d'],chl:['葉綠體','#2fae4a'],vac:['大液胞','#8fd0f5'],flag:['小旗子','#ffcf3a'],star:['金箍','#f0b000']};
 const JOB=[{t:'桃葉的細胞',kind:'葉肉細胞',need:['wall','mem','nuc','mito','chl','vac'],plant:1},{t:'猴子的口腔皮膜細胞',kind:'動物細胞',need:['mem','nuc','mito'],plant:0},{t:'地下的洋蔥鱗葉細胞',kind:'植物細胞',need:['wall','mem','nuc','mito','vac'],plant:1}];
 const play=()=>{let r=0,ok=0,have=[],done=false,t0=performance.now();
  const S=j9Scene('x_dough','#f4dcb4','#c98f5a','捏麵人','',(g,W,H,now,S)=>{const J=JOB[r],u=Math.min(W*.3,H*.2),cx=W/2,cy=H*.4,has=k=>have.includes(k),bob=Math.sin(now/300)*3;
   g.strokeStyle='#d9b06a';g.lineWidth=12;g.beginPath();g.moveTo(cx,cy+u*.7);g.lineTo(cx,cy+u*1.75);g.stroke();
   const shp=(k)=>{g.beginPath();if(J.plant)g.roundRect(cx-u*1.15*k,cy-u*.85*k+bob,u*2.3*k,u*1.7*k,u*.2*k);else{for(let i=0;i<=24;i++){const a=i/24*6.283,q=u*k*(1.02+.1*Math.sin(a*3)+.06*Math.cos(a*5));g[i?'lineTo':'moveTo'](cx+Math.cos(a)*q*1.1,cy+Math.sin(a)*q*.86+bob);}g.closePath();}};
   g.fillStyle='#0002';g.beginPath();g.ellipse(cx,cy+u*1.75,u*.7,u*.12,0,0,7);g.fill();
   if(has('wall')){shp(1.14);g.fillStyle=P_.wall[1];g.fill();}if(has('mem')){shp(1);g.fillStyle=P_.mem[1];g.fill();}shp(.92);g.fillStyle='#fff1d6';g.fill();
   if(has('vac')){g.fillStyle=P_.vac[1];g.beginPath();g.ellipse(cx+u*.28,cy+u*.05+bob,u*.55,u*.42,0,0,7);g.fill();g.fillStyle='#fff8';g.beginPath();g.ellipse(cx+u*.1,cy-u*.12+bob,u*.13,u*.07,-.5,0,7);g.fill();}
   if(has('nuc')){g.fillStyle=P_.nuc[1];g.beginPath();g.arc(cx-u*.6,cy-u*.2+bob,u*.24,0,7);g.fill();g.fillStyle='#fff7';g.beginPath();g.arc(cx-u*.67,cy-u*.28+bob,u*.07,0,7);g.fill();}
   if(has('chl'))for(const [a,b] of [[-.75,.35],[-.35,.5],[.75,-.52],[.2,-.58],[.85,.4]]){g.fillStyle=P_.chl[1];g.beginPath();g.ellipse(cx+u*a,cy+u*b+bob,u*.15,u*.1,a,0,7);g.fill();}
   if(has('mito'))for(const [a,b] of [[-.25,-.5],[.1,.6],[-.78,.05]]){g.fillStyle=P_.mito[1];g.beginPath();g.ellipse(cx+u*a,cy+u*b+bob,u*.14,u*.075,.6,0,7);g.fill();g.strokeStyle='#fff9';g.lineWidth=2;g.beginPath();g.moveTo(cx+u*(a-.07),cy+u*b+bob);g.lineTo(cx+u*(a+.07),cy+u*b+bob);g.stroke();}
   if(has('flag')){g.fillStyle=P_.flag[1];g.beginPath();g.moveTo(cx,cy-u*.9+bob);g.lineTo(cx+u*.5,cy-u*1.15+bob);g.lineTo(cx,cy-u*1.4+bob);g.fill();}if(has('star')){g.strokeStyle=P_.star[1];g.lineWidth=u*.1;g.beginPath();g.ellipse(cx,cy-u*.7+bob,u*.7,u*.15,0,0,7);g.stroke();}});
  const box=document.createElement('div');box.style.cssText='position:absolute;left:0;right:0;bottom:12px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:0 10px';S.root.appendChild(box);S.T.style.color='#5a2f12';S.T.style.textShadow='0 0 6px #fff';S.T.style.fontSize='18px';S.T.style.padding='0 74px';
  const ui=()=>{const J=JOB[r];S.T.textContent=`第 ${r+1}／3 個：捏一個「${J.t}」，該有的都要有，不該有的別放！`;box.innerHTML='';Object.entries(P_).forEach(([k,[t,c]])=>{const b=document.createElement('button');b.textContent=t;b.style.cssText=`background:${have.includes(k)?c:'#fff8e8'};color:${have.includes(k)?'#fff':'#4a3428'};text-shadow:${have.includes(k)?'0 0 3px #0008':'none'};border:3px solid ${c};min-height:46px`;b.onclick=()=>{if(done)return;have=have.includes(k)?have.filter(z=>z!==k):[...have,k];try{SFX.step();}catch(e){}ui();};box.appendChild(b);});
   const go=document.createElement('button');go.textContent='捏好了！';go.style.cssText='background:#e2553d;min-height:46px;padding:0 26px';go.onclick=chk;box.appendChild(go);};
  const chk=()=>{if(done)return;done=true;const J=JOB[r],miss=J.need.filter(k=>!have.includes(k)),more=have.filter(k=>!J.need.includes(k)),good=!miss.length&&!more.length;if(good){ok++;SFX.ok();}else SFX.no();
   S.T.textContent=good?'一模一樣！栩栩如生！':(miss.length?'少了：'+miss.map(k=>P_[k][0]).join('、')+'。':'')+(more.length?'不該有：'+more.map(k=>P_[k][0]).join('、')+'。':'')+(J.plant?(J.need.includes('chl')?'':'洋蔥長在地下照不到光，沒有葉綠體。'):'動物細胞沒有細胞壁、葉綠體和大液胞。');
   box.innerHTML='';const b=document.createElement('button');b.textContent=r<2?'下一個':'收工';b.onclick=()=>{if(++r>2){S.close();return end();}have=[];done=false;ui();};box.appendChild(b);};
  const end=()=>{if(ok>=2){const f=!q().xdough;q().xdough=1;if(f)save.items.eraser+=2;store();hud();}say([[n,ok===3?'好手藝！三個都活靈活現！':ok===2?'兩個很像，另一個……算是新品種。':'這個細胞，我阿公看了會哭。'],['小紅帽','用五種顏色就能捏出這麼多東西？'],[n,'藍、白、黃、黑、紅，揉一揉就變出其他顏色。細胞也是啊，構造就那幾樣，組合不同，功能就不同。']].concat(day('xdough_d',ok*20)));};
  ui();};
 say([[n,'捏麵人喔！糯米粉加麵粉，揉一揉、搓一搓，要什麼有什麼。'],['孫悟空','捏一個俺老孫！'],[n,'捏了五十個，全被你的猴子吃光了。'],[n,'今天有人訂做「細胞」麵人，我沒看過細胞，你來教我好不好？']],[['我來捏',play],['改天']]);}
function shadow(){const n='皮影戲團長';
 const CAST=[['wukong','孫悟空',1],['x_peach','仙桃樹',1],['x_horse','天馬',1],['mush','香菇',1],['v_girl','小姑娘',1],['pheasant','雉雞',1],['turtle','烏龜',1],['x_stone','大石頭',0],['x_lamp','燈籠',0],['x_flag','旗子',0],['x_table','石桌',0],['x_inn','客棧',0],['bridge_a','木橋',0]];
 const play=()=>{let t=0,sc=0,hit=0,list=[],nx=.3,sil={},say_='',sayT=0;const T=26;
  const mk=k=>{if(sil[k])return sil[k];const i=picOK(k);if(!i)return null;const c=document.createElement('canvas'),z=220/Math.max(i.naturalWidth||i.width,i.naturalHeight||i.height);c.width=(i.naturalWidth||i.width)*z;c.height=(i.naturalHeight||i.height)*z;const g=c.getContext('2d');g.drawImage(i,0,0,c.width,c.height);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(58,24,16,.86)';g.fillRect(0,0,c.width,c.height);return sil[k]=c;};
  const S=j9Scene('x_shadow','#2a0f12','#5a1f1a','皮影戲','',(g,W,H,now,S)=>{const dt=S.dt||.016;t+=dt;nx-=dt;sayT-=dt;const x0=W*.04,y0=H*.14,w=W*.92,h=H*.6;
   g.fillStyle='#8a2f28';g.fillRect(x0-14,y0-14,w+28,h+28);g.fillStyle='#ffd34a';g.fillRect(x0-6,y0-6,w+12,h+12);const f=1+.03*Math.sin(now/110),gr=g.createRadialGradient(W/2,y0+h*.55,20,W/2,y0+h*.55,Math.max(w,h)*.62*f);gr.addColorStop(0,'#fff6d6');gr.addColorStop(.6,'#ffdf98');gr.addColorStop(1,'#c98a3a');g.fillStyle=gr;g.fillRect(x0,y0,w,h);
   if(nx<=0&&t<T-2.4){nx=Math.max(.62,1.25-t*.02);const c=CAST[Math.floor(Math.random()*CAST.length)],L=Math.random()<.5;list.push({c,x:L?-.08:1.08,v:(L?1:-1)*(.17+t*.004),y:.3+Math.random()*.45,st:0,a:0});}
   g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();const s=Math.min(w*.26,h*.34);
   for(const o of list){o.x+=o.v*dt;if(o.st)o.a+=dt;const im=mk(o.c[0]);if(!im)continue;const z=s/Math.max(im.width,im.height),X_=x0+o.x*w,Y=y0+o.y*h+Math.sin(now/260+o.y*9)*6;o.px=X_;o.py=Y;o.s=s;g.save();g.globalAlpha=o.st?Math.max(0,1-o.a*1.6):1;g.strokeStyle='#5a2a1a';g.lineWidth=3;g.beginPath();g.moveTo(X_,Y+s*.2);g.lineTo(X_+Math.sign(o.v)*-18,y0+h+20);g.stroke();g.translate(X_,Y);g.rotate(Math.sin(now/200+o.y*20)*.07);g.scale(o.v<0?-z:z,z);if(o.st===1)g.translate(0,-o.a*120);g.drawImage(im,-im.width/2,-im.height/2);g.restore();}
   g.restore();list=list.filter(o=>o.x>-.2&&o.x<1.2&&!(o.st&&o.a>.7));
   g.fillStyle='#fff';g.font='900 '+Math.round(Math.min(21,W*.05))+'px sans-serif';g.textAlign='center';g.fillText(sayT>0?say_:'點出「生物」的影子，別點到不是生物的！',W/2,H*.86);S.T.textContent=`皮影戲　${sc} 分　${Math.max(0,Math.ceil(T-t))} 秒`;
   if(t>=T){S.close();end();}},(x,y)=>{let b=null,bd=1e9;for(const o of list){if(o.st||!o.px)continue;const d=Math.hypot(x-o.px,y-o.py);if(d<o.s*.62&&d<bd){bd=d;b=o;}}if(!b)return;if(b.c[2]){b.st=1;sc++;hit++;say_=`${b.c[1]}：會生長、會生殖，是生物！`;SFX.ok();}else{b.st=2;sc=Math.max(0,sc-1);say_=`${b.c[1]}：沒有生命現象，不是生物。`;SFX.no();}sayT=1.6;});
  const end=()=>{if(sc>=7){const f=!q().xshadow;q().xshadow=1;if(f)save.items.glass+=2;store();hud();}say([[n,sc>=10?'滿堂彩！你的眼睛比燈還亮！':sc>=7?'演得好！下一場請你來當主演！':'影子戲就是這樣，看影子猜東西，多看幾次就會了。'],['孫悟空','什麼時候演俺老孫？'],[n,'下一齣就是「孫悟空大戰鐵扇公主」，很紅的。'],['孫悟空','鐵扇公主？誰啊？'],['小紅帽','……你以後就知道了。']].concat(day('xshadow_d',sc*7)));};};
 say([[n,'各位鄉親！皮影戲開演囉！一張牛皮，要描、要刻、要上色，好幾天才做得出一個影偶。'],[n,'後面點一盞燈，影子就在布幕上活起來了。'],['小紅帽','光被影偶擋住，所以變成影子！'],[n,'可是我的徒弟把影偶全弄混了。今天這齣叫「誰是生物」，快幫我把生物找出來！']],[['開演！',play],['等下一場']]);}
J9DI.x_sugar=()=>sugar();J9DI.x_dough=()=>dough();J9DI.x_shadow=()=>shadow();J9DI.x_lamp=()=>say([['小紅帽','紅燈籠一亮，廣場就好熱鬧。燈籠會發光，可是它不是生物喔。']]);
/* ---------- 小遊戲：顯微鏡找細胞 ---------- */
const CELLS=[
 {n:'洋蔥表皮細胞',t:'植物',d(g,s){g.fillStyle='#f3e3b0';g.fillRect(0,0,s,s);const w=s/3.2,h=s/5.5;for(let r=-1;r<7;r++)for(let c=-1;c<5;c++){const x=c*w+(r%2)*w*.45,y=r*h;g.strokeStyle='#a9802f';g.lineWidth=5;g.strokeRect(x,y,w,h);g.fillStyle='#8a5a1e';g.beginPath();g.arc(x+w*(.3+((r*3+c*5)%5)*.1),y+h*.5,h*.17,0,7);g.fill();}},why:'排得整整齊齊、方方正正，有細胞壁，是植物細胞。'},
 {n:'口腔皮膜細胞',t:'動物',d(g,s){g.fillStyle='#eaf4fb';g.fillRect(0,0,s,s);[[.28,.3,.2],[.68,.26,.18],[.5,.62,.21],[.18,.72,.16],[.82,.7,.18]].forEach(([x,y,r],k)=>{g.fillStyle='#a9cdec';g.strokeStyle='#5f8fc0';g.lineWidth=3;g.beginPath();for(let i=0;i<=10;i++){const a=i/10*6.283,q=r*s*(1+.16*Math.sin(a*3+k)+.1*Math.cos(a*5+k*2));g[i?'lineTo':'moveTo'](x*s+Math.cos(a)*q,y*s+Math.sin(a)*q);}g.closePath();g.fill();g.stroke();g.fillStyle='#2f4f9a';g.beginPath();g.arc(x*s,y*s,r*s*.2,0,7);g.fill();});},why:'形狀不固定，沒有細胞壁，是動物細胞。'},
 {n:'桃葉的葉肉細胞',t:'植物',d(g,s){g.fillStyle='#e4f3cf';g.fillRect(0,0,s,s);const w=s/4,h=s/2.6;for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=c*w,y=r*h;g.strokeStyle='#5f8a3a';g.lineWidth=5;g.strokeRect(x+3,y+3,w-6,h-6);g.fillStyle='#2f9a3f';for(let i=0;i<9;i++){const a=i/9*6.283;g.beginPath();g.ellipse(x+w/2+Math.cos(a)*w*.3,y+h/2+Math.sin(a)*h*.34,w*.09,w*.06,a,0,7);g.fill();}}},why:'一顆顆綠色的是葉綠體，還有細胞壁，是植物細胞。'},
 {n:'猴子的血液',t:'動物',d(g,s){g.fillStyle='#fff1ec';g.fillRect(0,0,s,s);for(let i=0;i<34;i++){const x=hs(i,1)*s,y=hs(i,2)*s,r=s*.055;g.fillStyle='#e2574f';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#f09a90';g.beginPath();g.arc(x,y,r*.45,0,7);g.fill();}g.fillStyle='#cfc3f0';g.beginPath();g.arc(s*.6,s*.42,s*.1,0,7);g.fill();g.fillStyle='#5a3f9a';for(const [a,b] of [[-.03,0],[.03,-.02],[.01,.035]]){g.beginPath();g.arc(s*(.6+a),s*(.42+b),s*.03,0,7);g.fill();}},why:'紅紅圓圓、中間比較淡的是紅血球，大顆的是白血球，是動物細胞。'},
 {n:'池水裡的草履蟲',t:'單細胞生物',d(g,s){g.fillStyle='#e9f6ef';g.fillRect(0,0,s,s);[[.35,.35,.5],[.68,.66,-.4]].forEach(([x,y,a])=>{g.save();g.translate(x*s,y*s);g.rotate(a);g.fillStyle='#b9dcc4';g.strokeStyle='#4f8f6a';g.lineWidth=3;g.beginPath();g.ellipse(0,0,s*.21,s*.1,0,0,7);g.fill();g.stroke();for(let i=0;i<30;i++){const t=i/30*6.283;g.beginPath();g.moveTo(Math.cos(t)*s*.21,Math.sin(t)*s*.1);g.lineTo(Math.cos(t)*s*.235,Math.sin(t)*s*.125);g.stroke();}g.fillStyle='#4f7f9a';g.beginPath();g.arc(-s*.03,0,s*.035,0,7);g.fill();g.fillStyle='#fff9';g.beginPath();g.arc(s*.1,0,s*.025,0,7);g.fill();g.restore();});},why:'一個細胞就是一隻完整的生物，身上還有纖毛。'}];
function micro(){const n='拿放大鏡的小猴';
 const play=()=>{let r=0,ok=0;const list=shuffle(CELLS.slice()).slice(0,4);
  const root=document.createElement('div');root.id='x7mic';root.style.cssText='position:fixed;inset:0;z-index:150;background:#20263a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;box-sizing:border-box;color:#fff;font-weight:700';
  root.innerHTML='<div id="xmT" style="font-size:17px;text-align:center"></div><div style="width:min(62vw,46vh);aspect-ratio:1;border-radius:50%;overflow:hidden;border:10px solid #0b0e18;box-shadow:0 0 0 4px #8a93b0"><canvas id="xmC" width="420" height="420" style="width:100%;height:100%;display:block"></canvas></div><label style="font-size:15px;display:flex;gap:10px;align-items:center">調節輪<input id="xmR" type="range" min="0" max="100" value="0" style="width:min(60vw,300px);height:32px"></label><div id="xmB" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"></div><button id="xmX" style="position:absolute;right:10px;top:10px;background:#fff8e8;color:#5a2f12">離開</button>';
  document.body.appendChild(root);const $i=s=>root.querySelector(s),cv=$i('#xmC'),g=cv.getContext('2d'),R_=$i('#xmR');let foc=60,done=false;
  const close=()=>{root.remove();hud();};$i('#xmX').onclick=close;
  const blur=()=>{const b=Math.max(0,Math.abs(R_.value-foc)-4)*.32;cv.style.filter=`blur(${b}px)`;const clear=b<.7;$i('#xmB').querySelectorAll('button').forEach(e=>{if(!done)e.disabled=!clear;});if(!done)$i('#xmT').textContent=`第 ${r+1}／${list.length} 片　${clear?'看清楚了！這是哪一種細胞？':'轉動調節輪，把影像調清楚'}`;};
  const round=()=>{done=false;foc=25+Math.floor(Math.random()*65);R_.value=0;R_.disabled=false;list[r].d(g,420);$i('#xmB').innerHTML='';['植物','動物','單細胞生物'].forEach(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{done=true;R_.disabled=true;const good=t===list[r].t;if(good){ok++;SFX.ok();}else SFX.no();$i('#xmT').textContent=(good?'答對了！':'不對喔。')+`這是${list[r].n}。${list[r].why}`;$i('#xmB').innerHTML='';const nx=document.createElement('button');nx.textContent=r<list.length-1?'下一片':'看結果';nx.onclick=()=>{if(++r<list.length)return round();close();if(ok>=3){q().xmicro=1;store();}say([[n,ok===4?'四片全對！你是花果山第一神眼！':ok>=2?'不錯嘛，眼睛比我好。':'沒關係，我第一次把灰塵當成新品種。']].concat(day('xmicro_d',ok*15)));};$i('#xmB').appendChild(nx);};$i('#xmB').appendChild(b);});blur();};
  R_.oninput=blur;round();};
 say([[n,'我撿到一個會把東西變大的筒子！大家說這叫顯微鏡。'],[n,'我看了自己的口水、看了桃葉、還看了洋蔥。看到洋蔥的時候我哭了。'],['小紅帽','那是因為洋蔥辣眼睛。'],[n,'可是我分不出哪個是植物、哪個是動物。幫我看好嗎？']],[['看顯微鏡',play],['等一下']]);}
/* ---------- 名場面：筋斗雲與五根柱子 ---------- */
function cloudRide(){const n='流元帥';if(!cleared(2))return say([[n,'大王去學法術了，聽說要學一種踩著雲飛的，一翻就是十萬八千里。'],['系統','（先通過 1-3 再回來。）']]);
 const fly=()=>{let y=.5,vy=0,hold=false,t=0,hp=3,inv=0,ph='fly',pt=0,items=[],nx=.6,got=0;const T=22,im=()=>picOK('wukong');
  const S=j9Scene('x_sky','#3a7fd0','#ffe0b8','筋斗雲','按住往上飛，放開往下。接桃子、躲雷雲！',(g,W,H,now,S)=>{const dt=S.dt||.016;t+=dt;
   const cl=(x,y,s,c)=>{g.fillStyle=c;for(const [a,b,r] of [[-.9,.1,.5],[-.35,-.15,.62],[.3,-.1,.58],[.9,.12,.46]]){g.beginPath();g.arc(x+a*s,y+b*s,r*s,0,7);g.fill();}};
   for(let i=0;i<9;i++){const s=26+hs(i,9)*46;cl(((hs(i,1)*W*1.4-t*(30+s*1.4))%(W*1.4)+W*1.4)%(W*1.4)-W*.2,H*(.12+hs(i,2)*.8),s,'rgba(255,255,255,.5)');}
   const px=W*.26;
   if(ph==='fly'){vy+=(hold?-1.9:1.5)*dt;vy=Math.max(-.75,Math.min(.75,vy));y+=vy*dt;if(y<.1){y=.1;vy=0;}if(y>.9){y=.9;vy=0;}inv-=dt;nx-=dt;
    if(nx<=0&&t<T-3){nx=.55+Math.random()*.45;items.push({x:1.1,y:.12+Math.random()*.76,b:Math.random()<.5});}
    for(const o of items){o.x-=dt*(.34+t*.008);if(!o.d&&Math.hypot((o.x*W-px),(o.y-y)*H)<44){if(o.b){if(inv<=0){hp--;inv=1.2;try{SFX.no();}catch(e){}if(hp<=0){ph='fall';pt=0;}}}else{o.d=1;got++;try{SFX.ok();}catch(e){}}}
     if(o.d)continue;if(o.b){cl(o.x*W,o.y*H,24,'#5b5470');g.fillStyle='#ffe24a';g.beginPath();g.moveTo(o.x*W+2,o.y*H+8);g.lineTo(o.x*W-9,o.y*H+30);g.lineTo(o.x*W,o.y*H+27);g.lineTo(o.x*W-5,o.y*H+46);g.lineTo(o.x*W+13,o.y*H+20);g.lineTo(o.x*W+3,o.y*H+22);g.fill();}else{g.fillStyle='#ff9aa8';g.beginPath();g.arc(o.x*W,o.y*H,15,0,7);g.fill();g.fillStyle='#5fae5a';g.beginPath();g.ellipse(o.x*W+7,o.y*H-15,9,4,-.5,0,7);g.fill();}}
    items=items.filter(o=>o.x>-.1);S.T.textContent=`桃子 ${got}　體力 ${'♥'.repeat(hp)}　還有 ${Math.max(0,Math.ceil(T-t))} 萬里`;if(t>=T){ph='pil';pt=0;}}
   const pil=(k)=>{const cx=W*.68,b=H*(1.02),w=W*.052;g.save();[.62,.8,.9,.82,.55].forEach((hh,i)=>{const x=cx+(i-2)*w*1.75*1,yy=b-H*hh*.72;const gr=g.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,'#f2b48e');gr.addColorStop(.5,'#ffd9bd');gr.addColorStop(1,'#d8926c');g.fillStyle=gr;g.beginPath();g.moveTo(x-w*.75,b+H*.3);g.lineTo(x-w*.75,yy);g.quadraticCurveTo(x-w*.75,yy-w,x,yy-w);g.quadraticCurveTo(x+w*.75,yy-w,x+w*.75,yy);g.lineTo(x+w*.75,b+H*.3);g.fill();});g.restore();};
   if(ph!=='fly'&&ph!=='fall'){pt+=dt;const slide=Math.min(1,pt/1.6);g.save();const z=ph==='zoom'?Math.max(.34,1-Math.min(1,pt/2.6)*.66):1;g.translate(W*.55,H*.62);g.scale(z,z);g.translate(-W*.55+(1-slide)*(ph==='pil'?W:0),-H*.62);
    if(ph==='zoom'){g.fillStyle='#f0b48e';g.beginPath();g.ellipse(W*.68,H*1.3,W*.33,H*.42,0,0,7);g.fill();g.beginPath();g.ellipse(W*.4,H*1.16,W*.16,H*.1,-.6,0,7);g.fill();}
    pil();if(S.wrote){g.fillStyle='#5a2f1a';g.font=`900 ${Math.round(W*.028)}px "Noto Serif TC",serif`;g.textAlign='center';[...'齊天大聖到此一遊'].forEach((c,i)=>{if(pt>i*.12||ph==='zoom')g.fillText(c,W*.68,H*.46+i*W*.033);});}g.restore();
    if(ph==='pil'&&pt>2&&!S.ask){S.ask=1;S.T.textContent='飛到天邊了！前面有五根大柱子。點一下，在中間那根寫字留念。';}
    if(ph==='write'&&pt>1.8){ph='zoom';pt=0;S.T.textContent='咦……鏡頭怎麼一直往後退？';}
    if(ph==='zoom'&&pt>4&&!S.fin){S.fin=1;S.T.textContent='';setTimeout(()=>{S.close();finish(got);},300);}}
   if(ph==='fall'){pt+=dt;y+=dt*.9;if(pt>1.2){S.close();say([[n,'大王以前也常常摔下來。再試一次就好！']],[['再飛一次',fly],['休息一下']]);return;}}
   if(ph!=='zoom'){const bx=px,by=y*H;cl(bx,by+26,24,'#ffd76a');const k=im();if(k&&(inv<=0||Math.floor(now/90)%2)){const h=74,w=h*k.naturalWidth/k.naturalHeight;g.drawImage(k,bx-w/2,by-h*.62,w,h);}}
  },(x,yy,S)=>{if(ph==='pil'&&S.ask){ph='write';pt=0;S.wrote=1;S.T.textContent='齊天大聖，到此一遊！';try{SFX.ok();}catch(e){}return;}hold=true;});
  const cv=S.root.querySelector('canvas');['pointerup','pointercancel','pointerleave'].forEach(e=>cv.addEventListener(e,()=>{hold=false;}));};
 const finish=got=>{q().xcloud=1;store();say([['孫悟空','那五根柱子……是手指？'],['小紅帽','你飛了一整天，都還在人家的手心裡。'],['孫悟空','俺老孫一個筋斗十萬八千里耶！'],['小紅帽','再大的東西，跟更大的比起來還是很小。要看尺度！'],['小紅帽','原子比細胞小，細胞比螞蟻小，螞蟻比手掌小……'],['孫悟空','那俺老孫算大還是算小？'],['小紅帽','看你跟誰比。']].concat(day('xcloud_d',30+got*4)));};
 say([[n,'大王學會筋斗雲了！一個筋斗十萬八千里。'],[n,'他說要飛到天的盡頭，在那裡寫「到此一遊」。你要不要一起去？']],[['出發！',fly],['我怕高']]);}
/* ---------- 開場、結尾 ---------- */
STORY.splice(0,STORY.length,'七上・西遊記篇\n第一回　花果山','無知獸又撕走了《知識之書》，\n這次是七上篇。\n\n書頁飄呀飄，飄進了另一本書。\n封面寫著三個字：《西遊記》。','小紅帽追著書頁跳了進去。\n故事裡的人，\n都忘了身體是怎麼運作的。\n\n八戒不知道飯吃到哪裡去，\n悟空不知道頭為什麼會痛。','東勝神洲，花果山。\n山頂有一顆石頭，\n曬了好久好久的太陽。\n\n今天，它好像動了一下。');
const EM=[{img:'x_em1',k:'石',c1:'#e8f0dc',c2:'#a9c08a',fg:'#3f5a3a',t:'東勝神洲有一座花果山，山頂有一顆仙石。石頭吸了好多年的日月精華，有一天忽然裂開，蹦出一隻石猴。'},{img:'x_em2',k:'瀑',c1:'#dff0fa',c2:'#8fc3e0',fg:'#2f5f8a',t:'群猴說：誰敢跳進瀑布再出來，就拜他為王。石猴閉上眼睛一跳，發現裡面是一個乾乾爽爽的山洞。大家叫他「美猴王」。'},{img:'x_em3',k:'師',c1:'#e4def0',c2:'#a99ac8',fg:'#4a3a7a',t:'美猴王想要長生不老，划著木筏去找神仙。菩提祖師替他取名「孫悟空」，教他七十二變和筋斗雲。'},{img:'x_em4',k:'山',c1:'#f4dcc0',c2:'#c9895a',fg:'#7a3b2e',t:'悟空本領越來越大，也越來越驕傲。他大鬧天宮，最後被如來佛祖的手掌變成五行山，壓在山下。'}];
const epi=()=>{q().xend=1;save.gold+=150;store();
 say([['混世魔王','不可能……你們怎麼知道我的護甲要一層一層剝？'],['小紅帽','因為生物就是一層一層組成的。最小的那一層，才是最重要的。'],['孫悟空','（搶過大刀）這把刀不錯，歸俺了！'],['小猴子','大王萬歲！'],['通背猿猴','從今天起，花果山再也沒有妖怪了。'],['無知獸的黑影','哼……猴子越厲害，就越驕傲。驕傲的人，最不想學新東西……'],['系統','奪回《知識之書》七上第 1 章：「先觀察，再下結論」。　💰+150']],null,()=>{
  const g=window.__x7em=EM.slice(3);j9Emaki('大鬧天宮',g,()=>say([['孫悟空','（被壓在山下）喂——小紅孩兒！記得來看我！'],['小紅帽','我叫小紅帽！我明天就來！'],['系統','五百年後。'],['小紅帽','……故事書裡的「明天」也太久了吧？'],['系統','花果山完成！第二回「高老莊」準備中。去海邊找東海龍王聊聊，他好像很煩惱。']]));});return true;};
j9Epi=()=>{if(cleared(5)&&!q().xend)return epi();if(!q().xin){q().xin=1;store();
 j9Emaki('花果山',EM.slice(0,1),()=>say([['系統','咚！小紅帽從書頁裡掉出來，跌在沙灘上。'],['小紅帽','好痛……這裡就是《西遊記》裡面？'],['土地公','（從沙子裡冒出一顆頭）小姑娘，你怎麼從天上掉下來？'],['小紅帽','我在找《知識之書》的七上篇。有一隻黑黑的怪獸把它撕走了。'],['土地公','書頁啊……有幾張飄到山頂那顆仙石旁邊了。'],['土地公','那顆石頭最近怪怪的，半夜會打嗝。'],['小紅帽','石頭會打嗝？那我一定要去看看！'],['系統','沿著路往北走，再往西，找到仙石旁邊的「！」。']]));return true;}return false;};
j9Next=()=>{for(let i=0;i<6;i++)if(!cleared(i))return i;return -1;};j9From=()=>0;
Object.assign(save.quest,{epi:1,epi2:1,epi3:1,epi4:1,epi5:1,dark:1,stranger:2,seen:1,rt1:1});save.tutAdv=true;
{const g0=gainToast;}
/* ---------- 冒險手冊 ---------- */
{const iT=HBT.indexOf('任務'),kill=n=>{const i=HBT.indexOf(n);if(i>=0){HBT.splice(i,1);HB.splice(i,1);}};
HB[iT]=()=>{const n=j9Next(),row=(a,s,h)=>`<div class="card"><div><b>${a}</b> <span class="tag ${s==='進行中'||s==='可回報'?'go1':''}">${s}</span><br><small>${h}</small></div></div>`,Q=q(),sum=save.stars.slice(0,6).reduce((t,v)=>t+(v||0),0),M=MAZES[0],S=save.maze.x1||{got:{}},got=Object.keys(S.got||{}).filter(k=>k[0]==='c').length,all=M.map.join('').split('c').length-1,pc=[0,1,2].filter(i=>Q['xpe'+i]).length;
 return `<h4>主線</h4><div class="card"><div><b>${n<0?X7C.doneTxt:!mazeOK(n)&&save.stars[n-1]>0?'走出「水臟洞」':`第 ${lvName(n)} 關「${LEVELS[n].name}」：找地圖上的「！」`}</b><br><small>花果山 ★${sum} / 18</small></div><button id="hbLv">關卡選單</button></div><h4>迷宮</h4>${mazeShown(M)||Q.x1?row(M.name,Q.x1&&save.gear.xdao?'完成':Q.x1?'已走出':'未走出',`寶箱 ${got} / ${all}　傳說寶物：${save.gear.xdao?'混世大刀':'還沒找到'}`):row('？？？','未發現','繼續冒險就會出現。')}<h4>委託</h4>`+
 [row('弄丟的仙桃',Q.xpeach===2?'完成':pc===3?'可回報':Q.xpeach?'進行中':'未接',Q.xpeach===2?'偷吃猴說他戒桃子了。':Q.xpeach?`找到 ${pc}／3 顆。`:'廣場上有隻猴子很慌張。'),row('顯微鏡找細胞',Q.xmicro?'完成':'未完成','4 片玻片答對 3 片。去西邊找拿放大鏡的小猴。'),row('弼馬溫放天馬',Q.xhorse?'完成':'未完成','拿到 6 分。找馬元帥。'),row('重寫生死簿',Q.xjudge?'完成':'未完成','答對判官三題。他在溪的東邊。'),row('飛到天邊',Q.xcloud?'完成':'未完成','通過 1-3 後，找流元帥搭筋斗雲。'),row('廟會・糖葫蘆',Q.xsugar?'完成':'未完成','146 到 160 度沾糖，成功 2 串。'),row('廟會・捏麵人',Q.xdough?'完成':'未完成','捏對 2 個細胞。'),row('廟會・皮影戲',Q.xshadow?'完成':'未完成','點出生物的影子，拿到 7 分。'),row('祖師三問',Q.xputi?'完成':'未完成','去三星洞道觀，答對三題。'),row('龍宮借兵器',Q.xstaff?'完成':cleared(5)?'可以去了':'未發現','打倒混世魔王後，去海邊找東海龍王。')].join('');};
kill('島嶼');kill('大亂鬥');}
{const b=document.getElementById('bWBr');if(b)b.style.display='none';const s=document.getElementById('bWSave');if(s)s.style.display='none';}
/* ---------- 開始 ---------- */
if(!save.pos||!(save.pos[0]>=X))save.pos=at_(15,25);[P0.x,P0.y]=save.pos;P0.dx=P0.x;P0.dy=P0.y;FOG=null;fogMigrate=()=>{fogReveal(P0.x,P0.y,6);fogSave();};fogPos='';
if(typeof save.fog==='string'&&save.fog.length!==W*HH)save.fog=null;
{const s0=showWorld;showWorld=function(){const f=!save.seen,r=s0();if(f&&!mz)setTimeout(j9Epi,350);return r;};}
showPage();if(save.seen)showWorld();
window.X7D={BT:bt,DEC,G,CELLS,EM,epi,micro,cloudRide,sugar,dough,shadow};
})();
