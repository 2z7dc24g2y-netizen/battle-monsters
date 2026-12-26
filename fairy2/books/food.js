// 童話勇者2：各國美食與文化。①「護照」頁（六冊共用，存在 fairy2.food）②第二～四冊的 9 個小遊戲（FG）和攤位（SPOT）
// 在 farm.js 之後載入。要加一種章：在 F 加一行；要加小遊戲：在 FG、SPOT 各加一個
(function(){
/* ---------- 章：id:[冊,種類(食/藝),國家,名稱,章上的字,顏色,特色,科學,在哪裡,怎麼得到] 
   怎麼得到：{who:跟誰說話}、{q:save.quest 的旗標}、{nm:1}夜市吃過、{re:對話出現的字}，或小遊戲自己呼叫 FOOD.stamp(id) */
const F={
 boba:[1,'食','臺灣','珍珠奶茶','珍','#8a5a3a','臺灣最有名的手搖飲，紅到全世界。','珍珠的密度比奶茶大，所以沉在杯底。','夜市',{nm:1}],
 stinky:[1,'食','臺灣','臭豆腐','臭','#c8862a','聞起來臭、吃起來香，配上酸酸的泡菜。','豆腐經過微生物發酵，才有特別的味道。','夜市',{nm:1}],
 chicken:[1,'食','臺灣','雞排','雞','#d8752a','比臉還大的炸雞排，夜市必吃。','油炸時，水變成水蒸氣跑掉，外皮就變酥。','夜市',{nm:1}],
 potato:[1,'食','臺灣','地瓜球','球','#e0a030','外脆內空，一口一顆。','裡面的氣體受熱膨脹，球就鼓起來。','夜市',{nm:1}],
 sausage:[1,'食','臺灣','烤香腸','腸','#c0453a','配一口蒜頭最對味，還可以擲骰子跟老闆比大小。','炭火的熱用輻射傳過來，不用碰到火也會熟。','夜市',{nm:1}],
 steak:[1,'食','臺灣','夜市牛排','排','#7a4a3a','鐵板滋滋響，旁邊一定有麵和蛋。','鐵板導熱快，又存了很多熱，端上桌還會滋滋叫。','夜市',{nm:1}],
 smor:[2,'食','丹麥','開放式三明治','麥','#7a9a3a','黑麥麵包上面放滿食材，不蓋上面那一片，用刀叉吃。','食材來自植物、動物，還有真菌（蘑菇）。','鴨塘島',{}],
 scone:[2,'食','英國','司康下午茶','茶','#c86a7a','德文郡先抹奶油，康瓦爾先抹果醬，兩邊吵了很久。','奶油的脂質多，果醬的醣類多。','仙境島',{}],
 ginger:[2,'食','德國','薑餅','薑','#a8683a','耶誕節常見的香料餅乾，還會做成小人和小房子。','每個薑餅人長得不一樣，就像生物的性狀。','鴨塘島',{q:'u2gi'}],
 paper:[2,'藝','丹麥','童話剪紙','剪','#3a6fb0','丹麥的童話作家安徒生，也很會剪紙，常常邊說故事邊剪。','對摺再剪，打開就左右對稱，像蝴蝶一樣。','夜鶯島',{}],
 mint:[3,'食','摩洛哥','薄荷茶','薄','#3a9a6a','北非的待客茶，從很高的地方倒進小玻璃杯。','從高處倒，空氣會混進茶裡，起泡又降溫。','木馬島',{}],
 spice:[3,'食','中東','香料市集','香','#d08a2a','番紅花、小茴香、肉桂，堆得像一座座小山。','用天平和砝碼可以量出質量。','大鵬島',{}],
 sesame:[3,'食','中東','芝麻醬','麻','#8a7a5a','芝麻磨成醬，和鷹嘴豆泥拌在一起，沾餅吃。','芝麻含有很多油，磨一磨油就跑出來。','芝麻島',{who:'賣芝麻的老闆'}],
 lentil:[3,'食','中東','扁豆湯','豆','#c8702a','家家戶戶都會煮的熱湯，天冷喝最舒服。','水的比熱大，熱湯涼得慢。','木馬島',{who:'煮湯大嬸'}],
 tile:[3,'藝','波斯','幾何磁磚','磚','#2a7ac0','用星星和多邊形排成的圖案，鋪滿整面牆。','兩面鏡子夾一個角度，就會照出一圈一樣的圖案。','神燈島',{}],
 brezel:[4,'食','德國','扭結麵包','結','#8a4a24','打了一個結的麵包，外皮褐色、撒上粗鹽。','烤之前先泡鹼水，外皮才會又褐又亮。','蘋果島',{}],
 cake:[4,'食','德國','黑森林蛋糕','森','#5a2a34','巧克力蛋糕、鮮奶油和櫻桃，名字來自德國的黑森林。','小蘇打受熱放出二氧化碳，蛋糕就會膨起來。','糖果屋島',{}],
 rye:[4,'食','德國','黑麥麵包','黑','#6a4a34','顏色深、有一點酸，德國人幾乎天天吃。','酵母菌發酵產生二氧化碳，麵包裡才有小洞。','糖果屋島',{who:'麵包師傅'}],
 cuckoo:[4,'藝','德國','咕咕鐘','鐘','#7a5a2a','黑森林的木頭時鐘，整點會有小鳥跑出來叫。','重錘往下掉，重力帶動齒輪轉。','布萊梅島',{}],
 sugar:[5,'食','中國','糖葫蘆','葫','#c8322c','紅紅的山楂串起來，外面是脆脆的糖殼。','糖漿熬到水快跑光，冷了才會脆。','花果山',{q:'xsugar'}],
 huping:[5,'食','中國','胡餅','胡','#d09a4a','唐朝的流行小吃，撒滿芝麻，從西域傳來。','餅貼在熱爐子上，熱就傳進餅裡。','鷹愁澗',{re:/胡餅裝進背包/}],
 tofu:[5,'食','中國','豆腐','腐','#8aa07a','黃豆磨成豆漿，再凝固成豆腐。','用石磨推一圈，要考慮力和轉動。','高老莊',{q:'zmill'}],
 date:[5,'食','中國','棗泥糕','棗','#8a3a2a','紅棗去核磨成泥，做成甜甜的糕。','紅棗含有很多醣類，可以提供能量。','車遲國',{re:/棗泥糕裝進背包/}],
 moon:[5,'食','中國','月餅','月','#e0a83a','中秋節全家一起吃，圓圓的像滿月。','農曆十五附近，看到的是滿月。','月宮',{q:'t7cake'}],
 dough:[5,'藝','中國','捏麵人','捏','#e2553d','糯米粉和麵粉染上顏色，捏成各種人物。','走很多路，位移不一定大。','花果山',{q:'xdough'}],
 shadow:[5,'藝','中國','皮影戲','影','#5a3a6a','燈光照在皮做的人偶上，影子就在布上演戲。','光直線前進，被擋住就有影子。','花果山',{q:'xshadow'}],
 dango:[6,'食','日本','三色糰子','糰','#d86a8a','粉紅、白、綠三種顏色，賞花的時候吃。','糯米的澱粉加熱後，會吸水變黏。','日本島上',{who:'賣糰子的老闆'}],
 mochi:[6,'食','日本','年糕','糕','#8a8a9a','過年要搗年糕，兩個人一個搗、一個翻。','烤年糕會鼓起來，是裡面的水變成水蒸氣。','笠地藏之島',{who:'賣年糕的商人'}],
 imo:[6,'食','日本','烤地瓜','薯','#a8506a','冬天的街上，烤地瓜的車子慢慢開過去。','慢慢烤，澱粉會變成糖，所以越烤越甜。','開花爺爺之島',{who:'賣烤地瓜的紅鬼'}],
 onsen:[6,'食','日本','溫泉蛋','泉','#4a90a8','用溫泉的熱水慢慢泡熟的蛋。','蛋黃比蛋白先凝固，所以蛋黃熟了、蛋白還嫩嫩的。','鬼島溫泉',{who:'賣溫泉蛋的紅鬼'}],
 kakigori:[6,'食','日本','刨冰','冰','#4aa0e0','旗子上寫一個「氷」字，就是刨冰店。','冰熔化會吸熱，所以嘴巴涼涼的。','煙火大會',{who:'冰店老闆'}],
 tako:[6,'食','日本','章魚燒','蛸','#b8502a','大阪的名產，圓圓一顆，裡面有章魚。','上面的白煙，是水蒸氣遇冷凝結成的小水滴。','煙火大會',{who:'章魚燒師傅'}],
 yu:[6,'藝','日本','溫泉澡堂','湯','#3a7a9a','先把身體洗乾淨，再安靜地泡進去。','地底下的岩漿把地下水加熱，就成了溫泉。','鬼島溫泉',{who:'番台婆婆'}],
 hanabi:[6,'藝','日本','煙火大會','花','#7a4ac0','夏天的晚上，穿浴衣去河邊看煙火。','不同的金屬元素，燒起來顏色不同。','日本島上',{who:'煙火師傅'}]};
const KEY='fairy2.food',load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return {};}};
let P=load();const has=id=>!!P[id],put=()=>{try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}},cnt=()=>Object.keys(F).filter(has).length,ALL=Object.keys(F).length;
const seal=(f,on,s=62)=>`<svg viewBox="0 0 80 80" width="${s}" height="${s}" style="transform:rotate(${on?-8:0}deg)">${on?`<circle cx="40" cy="40" r="35" fill="#fffaf0" stroke="${f[5]}" stroke-width="5"/><circle cx="40" cy="40" r="28" fill="none" stroke="${f[5]}" stroke-width="2" stroke-dasharray="3 3"/><text x="40" y="53" font-size="36" font-weight="900" text-anchor="middle" fill="${f[5]}">${f[4]}</text>`:`<circle cx="40" cy="40" r="35" fill="#efe6d4" stroke="#cdbfa4" stroke-width="3" stroke-dasharray="6 5"/><text x="40" y="52" font-size="32" font-weight="900" text-anchor="middle" fill="#b5a686">？</text>`}</svg>`;
const GIFT=[[5,200,{pie:2}],[10,300,{glass:2}],[15,400,{eraser:3}],[20,500,{pie:3}],[25,600,{glass:3}],[30,800,{pie:3,eraser:3}],[ALL,2000,{pie:5,eraser:5,glass:5}]];
const toast=id=>{const f=F[id],d=document.createElement('div');d.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:170;background:#fffaf0;border:4px solid '+f[5]+';border-radius:18px;padding:8px 16px 8px 10px;display:flex;align-items:center;gap:10px;color:#4a2f1a;box-shadow:0 8px 20px #0006;pointer-events:none;width:max-content;max-width:88vw';
 d.innerHTML=seal(f,1,58)+`<div><b style="font-size:18px">護照蓋章！</b><br><span style="font-size:16px">${f[2]}・${f[3]}　${cnt()}／${ALL}</span></div>`;document.body.appendChild(d);try{SFX.win();}catch(e){}setTimeout(()=>d.remove(),3200);};
const stamp=id=>{if(!F[id]||has(id))return false;P=load();P[id]=1;put();toast(id);return true;};
const check=L=>{const who=new Set((L||[]).map(l=>l[0])),tx=(L||[]).map(l=>l[1]).join('');for(const id in F){const f=F[id],c=f[9];if(has(id)||!(f[0]===BOOK||(BOOK===6&&f[0]===1)||(BOOK===1&&f[0]===6)))continue;
 if(c.nm?save.nm&&save.nm.eaten&&save.nm.eaten[id]:c.q?save.quest[c.q]:(c.who||c.re)&&(!c.who||who.has(c.who))&&(!c.re||c.re.test(tx))){stamp(id);return;}}};
{const s0=say;say=function(L,c,d){const r=s0(L,c,d);try{check(L);}catch(e){}return r;};if(typeof fsay==='function'){const f0=fsay;fsay=function(L,c,d){const r=f0(L,c,d);try{check(L);}catch(e){}return r;};}}
/* ---------- 冒險手冊的「護照」頁 ---------- */
const page=()=>{P=load();const n=cnt(),got=P._g||{},B=[1,2,3,4,5,6];
 return `<div class="card" style="display:block"><b style="font-size:19px">美食文化護照　${n}／${ALL}</b><div class="bar"><i style="width:${n/ALL*100}%;background:#e8872a"></i></div><small>吃到各國美食、玩過各國文化就會蓋章。六冊共用一本，點章可以看介紹。</small></div>`+
 `<div class="card" style="display:block"><b>蓋章禮物</b><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">${GIFT.map(([k,g])=>`<button data-fg="${k}" ${n>=k&&!got[k]?'':'disabled'} style="min-height:44px;padding:4px 12px;font-size:15px;${n>=k&&!got[k]?'':'background:#e5dac4;color:#6a5a40'}">${k} 個章　💰${g}${got[k]?'　已領':''}</button>`).join('')}</div></div>`+
 B.map(b=>{const L=Object.keys(F).filter(id=>F[id][0]===b),op=bookOpen(b)||b===BOOK;return `<h4>${BOOKS[b].n}　${[...new Set(L.map(id=>F[id][2]))].join('、')}</h4><div class="card" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:10px 6px">${L.map(id=>{const f=F[id],on=has(id);return `<div data-fd="${id}" style="text-align:center;cursor:pointer">${seal(f,on)}<div style="font-size:14px;font-weight:700;line-height:1.3">${on||op?f[3]:'？？？'}</div></div>`;}).join('')}</div>`;}).join('');};
if(typeof HBT!=='undefined'){const k=HBT.indexOf('錯題本')>=0?HBT.indexOf('錯題本'):HBT.length;HBT.splice(k,0,'護照');HB.splice(k,0,page);
 const d0=drawHb;drawHb=function(){d0();const b=$('hbBody');
  b.querySelectorAll('[data-fd]').forEach(e=>e.onclick=()=>{const id=e.dataset.fd,f=F[id],on=has(id);
   modal(`<div style="text-align:center">${seal(f,on,110)}</div><b style="font-size:22px">${on||bookOpen(f[0])?f[3]:'？？？'}</b>　<span class="tag">${f[2]}</span>`+(on?`<p style="line-height:1.7"><b>特色</b>　${f[6]}</p><p style="line-height:1.7"><b>科學</b>　${f[7]}</p>`:`<p style="line-height:1.7">還沒蓋章。到${BOOKS[f[0]].n}的「${f[8]}」找找看！</p>`)+`<button id="mdX" style="${mbtn}">關閉</button>`,m=>{m.querySelector('#mdX').onclick=modalX;});});
  b.querySelectorAll('[data-fg]').forEach(e=>e.onclick=()=>{const k=+e.dataset.fg,G=GIFT.find(g=>g[0]===k);P=load();P._g=P._g||{};if(!G||cnt()<k||P._g[k])return;P._g[k]=1;put();save.gold+=G[1];for(const i in G[2])save.items[i]=(save.items[i]||0)+G[2][i];store();SFX.win();drawHb();});};}
window.FOOD={F,stamp,has,cnt,check,ALL};
if(BOOK<2||BOOK>4)return;
/* =====================================================================================
   小遊戲
   ===================================================================================== */
const K=X7K,{svg,O_}=K,fs=W=>Math.round(Math.min(20,W*.05)),N='sans-serif';
const bar=S=>{const box=document.createElement('div');box.style.cssText='position:absolute;left:0;right:0;bottom:16px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:0 10px';S.root.appendChild(box);
 return{clear(){box.innerHTML='';},add(a,f,c){const e=document.createElement('button');e.textContent=a;e.style.cssText='min-height:54px;min-width:64px;font-size:18px;padding:6px 14px'+(c?';background:'+c:'');e.onclick=f;box.appendChild(e);return e;}};};
const txt=(g,t,x,y,s,c='#fff',a='center')=>{g.font='900 '+s+'px '+N;g.textAlign=a;g.lineJoin='round';g.lineWidth=s*.28;g.strokeStyle=c==='#fff'?'#3a2010':'#fff';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);};
const el=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),r,0,7);g.fill();},rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
const table=(g,W,H,y,a,b)=>{g.fillStyle=a;g.fillRect(0,y,W,H-y);g.fillStyle=b;for(let i=0;i<5;i++)g.fillRect(0,y+i*(H-y)/5,W,3);};
const snd=k=>{try{SFX[k]();}catch(e){}};
// 每個小遊戲共用的流程：R 回合數、need 過關數；show(ok,說明) 顯示結果並出現「下一個」
const run=o=>{const st={r:0,ok:0,msg:'',busy:false,t:0};let B;
 const S=j9Scene('fd_'+o.id,o.c1,o.c2,o.t,'',(g,W,H,now,S)=>{st.t+=S.dt||.016;o.draw(g,W,H,now,st,S);if(st.msg){const f=fs(W),L=[];let l='';g.font='700 '+f+'px '+N;for(const c of st.msg){if(g.measureText(l+c).width>W*.85&&!'。，！？」'.includes(c)){L.push(l);l='';}l+=c;}L.push(l);const h=L.length*f*1.5+16,y=H*(o.my||.70)-h/2;rr(g,W*.04,y,W*.92,h,14,'#fffaf0f2');g.textAlign='center';g.font='700 '+f+'px '+N;g.fillStyle='#4a2f1a';L.forEach((s,i)=>g.fillText(s,W/2,y+f*1.25+i*f*1.5));}},(x,y,S)=>{if(!st.busy&&o.tap)o.tap(x,y,st,S);});
 for(const [k,v] of [['left','12px'],['right','96px'],['width','auto'],['max-width','none'],['padding','0'],['transform','none'],['text-align','left'],['font-size','17px'],['line-height','1.4'],['top','10px']])S.T.style.setProperty(k,v,'important');window.__fg=st;
 B=bar(S);st.B=B;st.S=S;st.head=t=>{S.T.textContent=`第 ${st.r+1}／${o.R} 個：${t}`;};
 st.show=(ok,m)=>{st.busy=true;st.msg=m;st.good=ok;if(ok)st.ok++;snd(ok?'ok':'no');B.clear();B.add(st.r+1<o.R?'下一個':'完成',()=>{st.msg='';st.busy=false;if(++st.r>=o.R){S.close();const w=st.ok>=o.need;if(w){save.quest['fd_'+o.id]=1;store();}say([...o.end(w,st.ok),...j9Reward('fd_'+o.id+'_d',st.ok*12)]);if(w)FOOD.stamp(o.id);return;}st.t=0;o.go(st);});};
 o.go(st);return st;};
const FG={};
/* ---- 丹麥：開放式三明治（植物、動物、真菌） ---- */
FG.smor=()=>{const n='三明治阿姨',IT=shuffle([['小黃瓜','植物',(g,x,y,u)=>{for(let i=-1;i<2;i++){el(g,x+i*u*.5,y,u*.34,u*.3,'#4f9a4a');el(g,x+i*u*.5,y,u*.27,u*.23,'#d8f0b8');}}],['番茄','植物',(g,x,y,u)=>{for(let i=-1;i<2;i++){el(g,x+i*u*.5,y,u*.34,u*.3,'#d8382c');el(g,x+i*u*.5-u*.08,y,u*.09,u*.12,'#ffb08a');el(g,x+i*u*.5+u*.1,y,u*.09,u*.12,'#ffb08a');}}],['小蝦','動物',(g,x,y,u)=>{g.lineWidth=u*.24;g.lineCap='round';g.strokeStyle='#ff9a7a';for(let i=-1;i<2;i++){g.beginPath();g.arc(x+i*u*.55,y,u*.2,.5,5);g.stroke();}}],['水煮蛋','動物',(g,x,y,u)=>{for(let i=-1;i<2;i++){el(g,x+i*u*.55,y,u*.33,u*.27,'#fff');el(g,x+i*u*.55,y,u*.17,u*.15,'#ffc83a');}}],['醃魚片','動物',(g,x,y,u)=>{for(let i=-1;i<2;i++){el(g,x+i*u*.5,y,u*.4,u*.17,'#8aa4b8',-.4);el(g,x+i*u*.5,y-u*.03,u*.3,u*.07,'#dfe8ee',-.4);}}],['蘑菇片','真菌',(g,x,y,u)=>{for(let i=-1;i<2;i++){rr(g,x+i*u*.55-u*.09,y-u*.02,u*.18,u*.28,4,'#f0e2c8');el(g,x+i*u*.55,y-u*.04,u*.3,u*.17,'#b88a5a');}}]]);
 const WHY={植物:'它是植物，自己會行光合作用。',動物:'它來自動物，要吃別的生物才能活。',真菌:'蘑菇不是植物！它沒有葉綠體，是真菌。'};
 const go=()=>run({id:'smor',R:6,need:5,t:'開放式三明治',c1:'#9cc4d8',c2:'#e8d8b0',
  draw(g,W,H,now,st){table(g,W,H,H*.42,'#c89a64','#b5854f');const u=Math.min(W*.2,H*.12),cx=W/2,cy=H*.54;el(g,cx,cy+u*.5,u*2.5,u*.95,'#fff');el(g,cx,cy+u*.5,u*2.1,u*.75,'#dfe9f0');rr(g,cx-u*1.6,cy-u*.35,u*3.2,u*1.1,u*.3,'#5a3a24');rr(g,cx-u*1.5,cy-u*.45,u*3,u*.95,u*.28,'#8a5f3e');for(let i=0;i<16;i++)el(g,cx-u*1.3+(i%8)*u*.37,cy-u*.2+(i>7?u*.4:0),u*.05,u*.03,'#c9a076');
   const done=IT.slice(0,st.r+(st.busy?1:0));done.forEach((it,i)=>it[2](g,cx+(i%2?u*.65:-u*.65),cy-u*.3-Math.floor(i/2)*u*.3+(i===done.length-1&&st.busy?-Math.max(0,1-st.t*3)*u:0),u*.75));
   if(!st.busy&&IT[st.r]){const y=H*.27+Math.sin(now/300)*6;el(g,cx,y,u*1.35,u*.95,'#fffdf4');IT[st.r][2](g,cx,y,u*1.1);txt(g,IT[st.r][0],cx,y+u*1.3,fs(W)+4,'#4a2f1a');}},
  go(st){st.head(`「${IT[st.r][0]}」屬於哪一類？`);st.B.clear();['植物','動物','真菌'].forEach((k,i)=>st.B.add(k,()=>{const it=IT[st.r];st.t=0;st.show(k===it[1],(k===it[1]?'答對了！':'不對喔。')+WHY[it[1]]);},['#4f9a4a','#c8602a','#8a6a4a'][i]));},my:.76,
  end:(w,k)=>[[n,w?'疊得又高又漂亮！記得要用刀叉吃喔。':`對了 ${k} 種。再想想，誰會自己做養分？`],...(w?[['小紅帽','上面那片麵包呢？'],[n,'沒有。丹麥的三明治不蓋被子，這樣才看得到裡面有什麼！']]:[])]});
 say([[n,'這是丹麥的三明治，叫做「開放式三明治」。黑麥麵包上面，什麼都可以放！'],['小紅帽','少了上面那片麵包耶。'],[n,'不是少，是「開放」。幫我把食材分類，分對了我就放上去。']],[['開始做',go],['等一下']]);};
/* ---- 英國：司康（奶油＝脂質、果醬＝醣類；抹的順序） ---- */
FG.scone=()=>{const n='司康太太',C=shuffle([['德文郡的客人','我們那裡先抹奶油！',['奶油','果醬']],['康瓦爾的客人','我們那裡先抹果醬！',['果醬','奶油']],['跑步的兔子','先抹「脂質」多的，再抹「醣類」多的。',['奶油','果醬'],1],['愛吃甜的老鼠','先抹「醣類」多的，再抹「脂質」多的。',['果醬','奶油'],1]]).sort((a,b)=>(a[3]||0)-(b[3]||0));
 const go=()=>run({id:'scone',R:4,need:3,t:'司康下午茶',c1:'#f4c8d4',c2:'#fff0dc',my:.74,
  draw(g,W,H,now,st){table(g,W,H,H*.5,'#fff','#f0dfe4');const u=Math.min(W*.24,H*.15),cx=W/2,cy=H*.55,c=C[st.r];
   el(g,cx,cy+u*.75,u*2,u*.55,'#8ab0d0');el(g,cx,cy+u*.7,u*1.8,u*.45,'#fff');rr(g,cx-u*1.02,cy+u*.02,u*2.04,u*.72,u*.34,'#c98a4a');rr(g,cx-u*.9,cy+u*.3,u*1.8,u*.14,u*.07,'#e0ab68');el(g,cx,cy+u*.08,u*.96,u*.2,'#f6dcaa');
   (st.lay||[]).forEach((k,i)=>{const y=cy-u*.02-i*u*.2;g.fillStyle=k==='奶油'?'#fffbe8':'#c82a44';g.beginPath();g.moveTo(cx-u*.86,y);for(let j=0;j<=8;j++)g.quadraticCurveTo(cx-u*.86+j*u*.215-u*.1,y-u*(k==='奶油'?.34:.24),cx-u*.86+j*u*.215,y-u*.12);g.lineTo(cx+u*.86,y+u*.1);g.quadraticCurveTo(cx,y+u*.2,cx-u*.86,y+u*.1);g.fill();if(k==='果醬')for(let j=0;j<5;j++)el(g,cx-u*.6+j*u*.3,y-u*.08,u*.05,u*.04,'#ff9aa8');else{g.strokeStyle='#e2d3a8';g.lineWidth=2;g.stroke();}});
   rr(g,W*.06,H*.13,W*.88,H*.15,16,'#fffdf6');txt(g,c[0],W/2,H*.175,fs(W)+1,'#a83a5a');g.font='700 '+fs(W)+'px '+N;g.fillStyle='#4a2f1a';g.fillText('「'+c[1]+'」',W/2,H*.235);
   const im=picOK(['b_mouse','rabbit','v_inn1','v_trader'][c[3]?(c[0][0]==='跑'?1:0):2+(c[0][0]==='康'?1:0)]);if(im){const h=u*1.15;g.drawImage(im,W*.5-h*.4,H*.29,h*(im.naturalWidth||im.width)/(im.naturalHeight||im.height),h);}},
  go(st){st.lay=[];st.head('照客人說的順序抹上去');st.B.clear();const put=k=>()=>{if(st.lay.includes(k))return;st.lay.push(k);snd('step');if(st.lay.length<2)return;const c=C[st.r],ok=st.lay.join()===c[2].join();st.show(ok,(ok?'就是這個順序！':'順序反了。')+(c[3]?'奶油的脂質多，果醬的醣類多。':c[0][0]==='德'?'德文郡：先奶油，再果醬。':'康瓦爾：先果醬，再奶油。'));};st.B.add('抹奶油',put('奶油'),'#d8b86a');st.B.add('抹果醬',put('果醬'),'#c82a44');},
  end:(w,k)=>[[n,w?'每個客人都滿意！不過他們又開始吵了。':`有 ${k} 位客人滿意。看清楚他們要先抹什麼喔。`],...(w?[['小紅帽','到底哪一種比較好吃？'],[n,'親愛的，在英國問這個問題，下午茶會喝到晚上。']]:[])]});
 say([[n,'歡迎來喝英國下午茶！這個圓圓的叫司康，要配奶油和果醬。'],['小紅帽','先抹哪一個？'],[n,'噓——！小聲一點！德文郡的人先抹奶油，康瓦爾的人先抹果醬，他們吵了一百多年了。']],[['幫忙抹司康',go],['我先不要選邊站']]);};
/* ---- 丹麥：剪紙（左右對稱） ---- */
FG.paper=()=>{const n='剪紙姐姐',PT=[['愛心',['.##','###','###','.##','..#']],['蝴蝶',['#..#','####','.###','.###','####','#..#']],['天鵝城堡',['#..#','##.#','####','##.#','#..#','####']]];
 const go=()=>run({id:'paper',R:3,need:2,t:'童話剪紙',c1:'#2f4f7a',c2:'#6a8ab0',my:.72,
  geo(W,H,st){const p=PT[st.r][1],w=p[0].length,h=p.length,c=Math.min(W*.86/(w*2),H*.46/h);return{p,w,h,c,x:W/2-w*c,y:H*.15+(H*.46-h*c)/2};},
  draw(g,W,H,now,st){const o=this.geo(W,H,st),{p,w,h,c,x,y}=o;rr(g,x-10,y-10,w*2*c+20,h*c+20,10,'#fff');for(let j=0;j<h;j++)for(let i=0;i<w*2;i++){const L=i<w,on=L?p[j][i]==='#':st.cut.has(i+','+j),bad=st.busy&&!L&&(p[j][w*2-1-i]==='#')!==on;g.fillStyle=on?(L?'#2f6fb0':'#4a90d8'):(i+j)%2?'#f4f7fa':'#eaf0f5';g.fillRect(x+i*c+1,y+j*c+1,c-2,c-2);if(bad){g.strokeStyle='#e2453a';g.lineWidth=5;g.strokeRect(x+i*c+4,y+j*c+4,c-8,c-8);}}
   g.strokeStyle='#e2453a';g.lineWidth=3;g.setLineDash([9,7]);g.beginPath();g.moveTo(W/2,y-14);g.lineTo(W/2,y+h*c+14);g.stroke();g.setLineDash([]);if(!st.busy)txt(g,'紅線是摺線。點右邊的格子，剪出對稱的另一半',W/2,Math.min(H*.7,y+h*c+44),fs(W)-3);},
  tap(X,Y,st,S){const o=this.geo(S.W,S.H,st),i=Math.floor((X-o.x)/o.c),j=Math.floor((Y-o.y)/o.c);if(i<o.w||i>=o.w*2||j<0||j>=o.h)return;const k=i+','+j;st.cut.has(k)?st.cut.delete(k):st.cut.add(k);snd('step');},
  go(st){st.cut=new Set();st.head(`剪一個「${PT[st.r][0]}」`);st.B.clear();st.B.add('打開來看',()=>{const p=PT[st.r][1],w=p[0].length;let e=0;p.forEach((r,j)=>{for(let i=0;i<w;i++)if((r[w-1-i]==='#')!==st.cut.has((w+i)+','+j))e++;});st.show(!e,e?`有 ${e} 格不對稱（紅框）。左邊離摺線幾格，右邊就離幾格。`:['左右一樣，好漂亮的愛心！','蝴蝶的身體也是左右對稱。人和小狗也是喔！','完美！城堡的窗戶都對齊了。'][st.r]);},'#e2453a');},
  end:w=>[[n,w?'剪得真好！掛在窗戶上，太陽一照就會有影子的故事。':'再試一次吧。先看左邊的格子離摺線多遠。'],...(w?[['小紅帽','海星也是對稱的嗎？'],[n,'海星是從中間往外，每個方向都差不多，叫做「輻射對稱」。'],[n,'丹麥有位寫童話的作家叫安徒生。他常常一邊說故事，一邊剪紙，故事說完，紙也剪好了！']]:[])]});
 say([[n,'把紙對摺，剪一半，打開就是一整個！這是丹麥的童話剪紙。'],['小紅帽','那我只要做一半的功課，摺起來就變成全部嗎？'],[n,'……功課不能摺。']],[['開始剪',go],['等一下']]);};
/* ---- 摩洛哥：薄荷茶（從高處倒） ---- */
FG.mint=()=>{const n='薄荷茶大叔',Z=[[30,55],[35,52],[38,50]];
 const go=()=>run({id:'mint',R:3,need:2,t:'薄荷茶',c1:'#2a6a5a',c2:'#d8a85a',my:.71,
  draw(g,W,H,now,st){table(g,W,H,H*.62,'#a8432e','#d8a84a');const gx=W*.42,by=H*.62,px=H*.0055,z=Z[st.r];if(!st.busy)st.h=8+36*(1-Math.cos(st.t*(1.25+st.r*.3)));const y=by-34-st.h*px*.98*1.0;
   const rx=W*.86;g.fillStyle='#fffb';g.fillRect(rx-9,by-34-80*px,18,80*px);g.fillStyle='#4fc46a';g.fillRect(rx-9,by-34-z[1]*px,18,(z[1]-z[0])*px);for(let k=0;k<=80;k+=20){txt(g,k+'',rx-26,by-34-k*px+5,14);}txt(g,'公分',rx,by-34-80*px-12,14);g.fillStyle='#e2453a';g.beginPath();g.moveTo(rx+8,y);g.lineTo(rx+24,y-9);g.lineTo(rx+24,y+9);g.fill();
   // 茶壺
   g.save();g.translate(gx+58,y-12);g.rotate(st.busy?-.5:-.12);el(g,0,0,42,30,'#c8d0d8');el(g,-6,-8,26,12,'#eef3f7');g.strokeStyle='#c8d0d8';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(-34,2);g.quadraticCurveTo(-52,-4,-58,-22);g.stroke();g.lineWidth=8;g.strokeStyle='#9aa6b2';g.beginPath();g.arc(42,0,20,-1.3,1.3);g.stroke();el(g,0,-32,8,8,'#d8a84a');g.restore();
   // 杯子
   const fill=st.busy?Math.min(1,st.t*1.1):0;g.fillStyle='#ffffff55';g.fillRect(gx-24,by-34,48,46);g.fillStyle='#b8a02a';g.fillRect(gx-21,by+9-34*fill,42,34*fill);if(st.busy&&fill<1){g.strokeStyle='#c8b03a';g.lineWidth=5;g.beginPath();g.moveTo(gx,y-20);g.lineTo(gx,by+6);g.stroke();}
   if(st.busy&&fill>.4&&st.res===0)for(let i=0;i<9;i++)el(g,gx-18+i*4.6,by+8-34*fill-3-(i%2)*3,4,4,'#fff6d0');if(st.busy&&st.res===1)for(let i=0;i<10;i++){const k=(now/400+i*.1)%1;el(g,gx+(i-5)*14*k*1.6,by-10-Math.sin(k*3.1)*46,4,5,'#c8b03a');}
   g.strokeStyle='#ffe08a';g.lineWidth=3;g.strokeRect(gx-24,by-34,48,46);for(let i=0;i<3;i++)el(g,gx-24+i*24,by+2,4,4,'#e2453a');for(let i=0;i<3;i++){const k=(now/1500+i/3)%1;g.globalAlpha=(1-k)*.4;el(g,gx+Math.sin(now/400+i)*8,by-50-k*50,8+k*8,7+k*5,'#fff');g.globalAlpha=1;}
   txt(g,`倒茶高度：${Math.round(st.h)} 公分`,W/2,H*.17,fs(W)+3);},
  go(st){st.head('茶壺升到綠色範圍時按「倒！」');st.B.clear();st.B.add('倒！',()=>{const h=st.h,z=Z[st.r];st.t=0;st.res=h<z[0]?-1:h>z[1]?1:0;st.show(!st.res,st.res<0?'太低了，沒有泡泡，茶也還很燙。':st.res>0?'太高了！茶噴到客人的鬍子。':'漂亮的泡泡！空氣混進茶裡，茶也變涼一點，剛好可以喝。');},'#2f8a5a');},
  end:w=>[[n,w?'你倒茶的手，可以在市集開店了！':'多練習幾次，我以前也倒濕過三條地毯。'],...(w?[['小紅帽','杯子上面白白的煙是什麼？'],[n,'那是水蒸氣遇到冷空氣，凝結成很小的水滴。真正的水蒸氣，眼睛看不到。'],['辛巴達','所以我看到的，都是已經變回水的？'],[n,'對！']]:[])]});
 say([[n,'這是摩洛哥的薄荷茶。客人來了，一定要從高高的地方倒！'],['小紅帽','為什麼？'],[n,'一來會起泡泡，二來會變涼，三來……很帥。']],[['我來倒茶',go],['先喝就好']]);};
/* ---- 中東：香料市集（天平） ---- */
FG.spice=()=>{const n='香料大嬸',J=[['番紅花',8,'#e2452a'],['小茴香',37,'#a88a4a'],['肉桂',65,'#8a4a24']],WT=[50,20,10,10,5,2,2,1];
 const go=()=>run({id:'spice',R:3,need:2,t:'香料市集',c1:'#7a3a5a',c2:'#e8b86a',my:.74,
  draw(g,W,H,now,st){table(g,W,H,H*.6,'#8a5230','#a8683a');const u=Math.min(W*.3,H*.17),cx=W/2,cy=H*.3,s=[...st.on].reduce((t,i)=>t+WT[i],0),m=J[st.r][1],want=Math.max(-.28,Math.min(.28,(s-m)*.02+(s===m?0:Math.sign(s-m)*.05)));st.a+=(want-st.a)*Math.min(1,(st.S.dt||.016)*5);
   [['#e2a02a',.1],['#c8402a',.22],['#7a9a3a',.8],['#e8d05a',.92]].forEach(([c,k])=>{g.fillStyle=c;g.beginPath();g.moveTo(W*k-34,H*.6);g.quadraticCurveTo(W*k,H*.6-62,W*k+34,H*.6);g.fill();});
   rr(g,cx-7,cy,14,H*.3,5,'#c8963a');rr(g,cx-u*.5,H*.585,u,14,7,'#a8762a');g.save();g.translate(cx,cy);g.rotate(st.a);rr(g,-u*1.25,-6,u*2.5,12,6,'#e8b84a');g.restore();el(g,cx,cy,12,12,'#fff3c8');
   [-1,1].forEach(d=>{const x=cx+d*u*1.2*Math.cos(st.a),y=cy+d*u*1.2*Math.sin(st.a),py=y+u*.85;g.strokeStyle='#fff0c0';g.lineWidth=2;g.beginPath();g.moveTo(x-u*.45,py);g.lineTo(x,y);g.lineTo(x+u*.45,py);g.stroke();if(d<0){g.fillStyle=J[st.r][2];g.beginPath();g.moveTo(x-u*.36,py);g.quadraticCurveTo(x,py-u*.75,x+u*.36,py);g.fill();txt(g,J[st.r][0],x,py-u*.12,fs(W)-3);}else{let i=0;[...st.on].sort((a,b)=>a-b).forEach(k=>{const w=u*(.16+WT[k]*.0026),X=x-u*.28+(i%4)*u*.19,Y=py-(i>3?u*.3:0);rr(g,X-w/2,Y-w*1.35,w,w*1.35,3,'#d8a83a');rr(g,X-w*.2,Y-w*1.6,w*.4,w*.3,2,'#a8762a');i++;});}g.fillStyle='#e8b84a';g.beginPath();g.ellipse(x,py,u*.5,u*.16,0,0,3.15);g.fill();});
   if(st.on.size)txt(g,'砝碼：'+[...st.on].map(i=>WT[i]).sort((a,b)=>b-a).join('＋')+' 公克',cx,H*.66,fs(W)-1);},
  go(st){st.on=new Set();st.a=-.28;st.head(`放砝碼，讓天平平衡，量出「${J[st.r][0]}」的質量`);const ui=()=>{st.B.clear();WT.forEach((w,i)=>{const b=st.B.add(w+' g',()=>{st.on.has(i)?st.on.delete(i):st.on.add(i);snd('step');ui();},st.on.has(i)?'#4f9a4a':'#a8762a');b.style.minHeight='46px';b.style.minWidth='52px';b.style.padding='4px 8px';});st.B.add('量好了',()=>{const s=[...st.on].reduce((t,i)=>t+WT[i],0),m=J[st.r][1];st.show(s===m,s===m?`平衡了！${J[st.r][0]}是 ${m} 公克。`:`還沒平衡。${s>m?'砝碼那邊太重':'香料那邊比較重'}，正確是 ${m} 公克。`);},'#e2453a');};ui();},
  end:w=>[[n,w?'量得真準！比我那個「一大把」的老公可靠多了。':'先放大的砝碼，再慢慢加小的，會比較快喔。'],...(w?[['小紅帽','為什麼番紅花只有一點點？'],[n,'一朵花只有三根，要摘很多很多花才有一點點。它可是很貴的香料！']]:[])]});
 say([[n,'番紅花、小茴香、肉桂！中東的市集，用鼻子就能逛！'],['小紅帽','哈……哈……哈啾！'],[n,'小心！你剛剛打掉了三個金幣的份量！來，幫我量準一點。']],[['幫忙秤香料',go],['我鼻子好癢']]);};
/* ---- 波斯：幾何磁磚（兩面鏡子的夾角） ---- */
FG.tile=()=>{const n='磁磚師傅',J=[[4,90],[6,60],[8,45]],AG=[120,90,72,60,45];
 const go=()=>run({id:'tile',R:3,need:2,t:'幾何磁磚',c1:'#123a6a',c2:'#2a7a9a',my:.75,
  draw(g,W,H,now,st){const k=360/st.a,R=Math.min(W*.42,H*.24),cx=W/2,cy=H*.42,w=st.a*Math.PI/180;el(g,cx,cy,R*1.12,R*1.12,'#e8b84a');el(g,cx,cy,R*1.06,R*1.06,'#0f2f5a');
   for(let i=0;i<k;i++){g.save();g.translate(cx,cy);g.rotate(-Math.PI/2+i*w);if(i%2)g.scale(1,-1);g.globalAlpha=i?.8:1;const a=w/2,pt=(r,q)=>[Math.cos(q)*r*R,Math.sin(q)*r*R],pl=(c,P)=>{g.fillStyle=c;g.beginPath();P.forEach((p,j)=>g[j?'lineTo':'moveTo'](...pt(...p)));g.fill();};
    pl('#2a9ac0',[[0,0],[1,-a],[1,a]]);pl('#fff3d0',[[0,0],[.5,-a],[.95,0],[.5,a]]);pl('#e2453a',[[0,0],[.3,-a],[.62,0],[.3,a]]);pl('#ffd34a',[[0,0],[.16,-a],[.34,0],[.16,a]]);pl('#1a5a8a',[[.72,-a],[1,-a],[1,-a*.35]]);pl('#4fc48a',[[.72,a],[1,a],[1,a*.35]]);g.restore();}
   g.strokeStyle='#fff';g.lineWidth=6;g.lineCap='round';[-1,1].forEach(d=>{const q=-Math.PI/2+d*w/2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(q)*R*1.2,cy+Math.sin(q)*R*1.2);g.stroke();});
   txt(g,`鏡子夾角 ${st.a} 度`,W/2,H*.15,fs(W)+3);if(!st.busy)txt(g,'白線是兩面鏡子。中間那一片是真的，其他都是像',W/2,H*.71,fs(W)-4);},
  go(st){st.a=120;st.head(`要拼出「${J[st.r][0]} 個角」的星星，鏡子的夾角要幾度？`);const ui=()=>{st.B.clear();AG.forEach(a=>st.B.add(a+'°',()=>{st.a=a;snd('step');ui();},st.a===a?'#4f9a4a':'#2a6a9a'));st.B.add('就是它',()=>{const [k,a]=J[st.r],ok=st.a===a;st.show(ok,ok?`360 ÷ ${a} ＝ ${k}，剛好 ${k} 個角！`:`現在是 ${360/st.a} 個角。算算看：360 ÷ ${k} ＝ ${a} 度。`);},'#e2453a');};ui();},
  end:w=>[[n,w?'好眼光！這面牆就交給你了，只剩……九千八百片。':'數一數有幾個角，再換角度試試看。'],...(w?[['小紅帽','鏡子的夾角越小，像就越多！'],[n,'沒錯。波斯的磁磚師傅，就是把一小片圖案一直重複，拼出滿天的星星。']]:[])]});
 say([[n,'波斯的牆，要用磁磚拼成星星。一片一樣，片片一樣，就變得很不一樣！'],['小紅帽','……你可以再說一次嗎？'],[n,'哈哈，用鏡子看就懂了。來！']],[['轉轉看鏡子',go],['等一下']]);};
/* ---- 德國：扭結麵包（鹼水、烤到褐色） ---- */
FG.brezel=()=>{const n='扭結麵包師傅',P3=[['醋水','pH 3','#e2553d'],['清水','pH 7','#7ac46a'],['鹼水','pH 13','#5a5ad0']];
 const knot=(g,x,y,u,c,salt)=>{g.lineCap=g.lineJoin='round';[['#fff',u*.5],[c,u*.36]].forEach(([k,w])=>{g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x-u*.62,y+u*.62);g.bezierCurveTo(x-u*.1,y+u*.1,x+u*1.3,y-u*.2,x+u*.95,y-u*.75);g.bezierCurveTo(x+u*.6,y-u*1.15,x+u*.1,y-u*.7,x,y-u*.2);g.bezierCurveTo(x-u*.1,y-u*.7,x-u*.6,y-u*1.15,x-u*.95,y-u*.75);g.bezierCurveTo(x-u*1.3,y-u*.2,x+u*.1,y+u*.1,x+u*.62,y+u*.62);g.stroke();});if(salt)[[-.9,-.5],[-.6,-.95],[.6,-.95],[.92,-.5],[0,0],[-.4,.35],[.45,.35],[.8,-.1],[-.8,-.1]].forEach(([a,b])=>rr(g,x+a*u-3,y+b*u-3,6,6,1,'#fff'));};
 const mix=(a,b,k)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join()+')';
 const go=()=>run({id:'brezel',R:3,need:2,t:'扭結麵包',c1:'#6a4a34',c2:'#d8b078',my:.74,
  draw(g,W,H,now,st){table(g,W,H,H*.56,'#b8885a','#a5764a');const u=Math.min(W*.2,H*.11),cx=W/2;if(st.ph==='dip'){P3.forEach(([a,b,c],i)=>{const x=W*(.19+i*.31),y=H*.56,r=Math.min(W*.13,70);el(g,x,y+r*.45,r,r*.5,'#6a7480');g.fillStyle='#8a96a2';g.fillRect(x-r,y,r*2,r*.5);el(g,x,y,r,r*.34,'#a8b4c0');el(g,x,y,r*.88,r*.27,c+'bb');rr(g,x-9,y-r*1.15,18,r*1.05,3,'#fff');g.fillStyle=c;g.fillRect(x-9,y-r*.55,18,r*.45);txt(g,a,x,y+r*1.35,fs(W)-1);txt(g,b,x,y+r*1.35+22,fs(W)-4);});knot(g,cx,H*.27+Math.sin(now/300)*5,u,'#f4e2ba');}
   else{const R=u*2;rr(g,cx-R*1.15,H*.16,R*2.3,H*.4,18,'#3a3034');rr(g,cx-R*1.02,H*.18,R*2.04,H*.33,12,'#1c1416');for(let i=0;i<7;i++)el(g,cx-R*.85+i*R*.28,H*.5,R*.13,5+Math.sin(now/90+i)*2,'#ff7a2a');if(!st.busy){st.bk+=(st.S.dt||.016)*(st.pot===2?.2:.055)*(1+st.r*.18);if(st.bk>=1.15){st.bk=1.15;fin(st);}}const b=st.bk,c=b<.6?mix([244,226,186],[176,98,40],b/.6):mix([176,98,40],[34,20,14],(b-.6)/.55);knot(g,cx,H*.37,u*.95,c,true);
    rr(g,W*.12,H*.61,W*.76,16,8,'#fff8');g.fillStyle='#4fc46a';g.fillRect(W*.12+W*.76*.45/1.15,H*.61,W*.76*.24/1.15,16);el(g,W*.12+W*.76*b/1.15,H*.61+8,12,12,'#e2453a');}},
  go(st){st.ph='dip';st.bk=0;st.head('烤之前要泡「鹼性」的水。選哪一鍋？');st.B.clear();P3.forEach(([a],i)=>st.B.add(a,()=>{st.pot=i;if(i<2){snd('no');}else snd('ok');st.ph='bake';st.head(i===2?'顏色到綠色範圍時按「出爐！」':'嗯……怎麼都烤不出顏色？按「出爐！」');st.B.clear();st.B.add('出爐！',()=>fin(st),'#e2453a');},['#c8402a','#4f9a4a','#4a4ac0'][i]));},
  end:w=>[[n,w?'又褐又亮！這才是真正的扭結麵包！':'顏色不對，賣相差一點。記得選鹼性的那鍋。'],...(w?[['小紅帽','我回家也可以用鹼水泡嗎？'],[n,'不行！專業的鹼水 pH 很高，碰到會傷皮膚。我都戴手套和護目鏡，而且烤熟以後才能吃。'],[n,'在家裡，請大人用小蘇打水就好。']]:[])]});
 function fin(st){if(st.busy)return;const b=st.bk;if(st.pot!==2)return st.show(false,`${P3[st.pot][0]}是${st.pot?'中':'酸'}性的，外皮不容易變褐色。要選 pH 大於 7 的鹼水。`);st.show(b>=.45&&b<=.69,b<.45?'太早了，還白白的。':b>.69?'烤焦了，變成黑色的碳！':'漂亮的褐色！撒上粗鹽，完成！');}
 say([[n,'來自德國的扭結麵包！看，像不像兩隻手抱在一起？'],['小紅帽','比較像我的鞋帶。'],[n,'……外皮要又褐又亮，祕密就是烤之前先泡一下「鹼水」。']],[['做扭結麵包',go],['等一下']]);};
/* ---- 德國：黑森林蛋糕（小蘇打受熱產生二氧化碳） ---- */
FG.cake=()=>{const n='蛋糕師傅',J=[[2,'發到 2 格'],[1,'做薄一點，發到 1 格'],[3,'生日大蛋糕，發到 3 格']];
 const go=()=>run({id:'cake',R:3,need:2,t:'黑森林蛋糕',c1:'#3a2430',c2:'#a86a7a',my:.74,
  draw(g,W,H,now,st){table(g,W,H,H*.62,'#5a3a2a','#6f4a36');const u=Math.min(W*.13,H*.075),cx=W*.46,by=H*.6,g0=st.busy?Math.min(st.sp,st.t*1.6):0,h=u*.9+g0*u,fall=st.busy&&st.sp>=4&&st.t>2.6?Math.min(1,(st.t-2.6)*2):0,hh=h-fall*u*2.2;
   rr(g,cx-u*2.3,by-hh,u*4.6,hh,10,'#4a2418');for(let i=0;i<g0*7;i++)el(g,cx-u*2+(i*37%40)/10*u,by-hh*.2-(i*53%60)/70*hh,u*.09,u*.08,'#7a4a34');if(st.busy&&st.t>1.2&&st.good){g.fillStyle='#fff';g.beginPath();g.roundRect(cx-u*2.4,by-hh-u*.35,u*4.8,u*.55,u*.25);g.fill();rr(g,cx-u*2.3,by-hh*.55,u*4.6,u*.24,2,'#fff');for(let i=0;i<5;i++){el(g,cx-u*1.9+i*u*.95,by-hh-u*.5,u*.27,u*.25,'#c8203a');el(g,cx-u*1.98+i*u*.95,by-hh-u*.58,u*.07,u*.06,'#ff9aa8');}}
   g.strokeStyle='#c8d0d8';g.lineWidth=5;g.beginPath();g.moveTo(cx-u*2.45,by-u*4.6);g.lineTo(cx-u*2.45,by+2);g.lineTo(cx+u*2.45,by+2);g.lineTo(cx+u*2.45,by-u*4.6);g.stroke();for(let k=0;k<=4;k++){const y=by-u*.9-k*u;g.fillStyle='#fff';g.fillRect(cx+u*2.55,y-1,14,3);txt(g,k+' 格',cx+u*2.55+36,y+5,14);}
   const ty=by-u*.9-J[st.r][0]*u;g.strokeStyle='#4fe07a';g.lineWidth=4;g.setLineDash([10,7]);g.beginPath();g.moveTo(cx-u*2.45,ty);g.lineTo(cx+u*2.45,ty);g.stroke();g.setLineDash([]);if(st.busy&&st.t<2.4)for(let i=0;i<st.sp*5;i++){const k=(now/900+i*.17)%1;g.globalAlpha=1-k;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(cx-u*2+(i*31%40)/10*u,by-hh-k*u*1.6,5,0,7);g.stroke();g.globalAlpha=1;}
   txt(g,`小蘇打 ${st.sp} 匙`,W/2,H*.17,fs(W)+3);},
  go(st){st.sp=0;st.head(J[st.r][1]+'（綠線）。1 匙小蘇打會讓蛋糕長高 1 格');st.B.clear();st.B.add('加 1 匙',()=>{if(st.sp<4)st.sp++;snd('step');},'#8a6a9a');st.B.add('倒掉重來',()=>{st.sp=0;snd('step');},'#8a7a5a');st.B.add('放進烤箱',()=>{const k=J[st.r][0],ok=st.sp===k;st.t=0;st.show(ok,ok?'剛剛好！小蘇打受熱，放出二氧化碳，把蛋糕撐高了。':!st.sp?'沒有小蘇打，就沒有氣體，蛋糕扁扁的。':st.sp>k?(st.sp>=4?'氣體太多，蛋糕撐破又塌下去，還會有苦味。':'長太高了，小蘇打放太多。'):'氣體不夠，還沒長到綠線。');},'#e2453a');},
  end:w=>[[n,w?'黑森林蛋糕完成！鮮奶油像雪，巧克力像樹林。':'看綠線在第幾格，就加幾匙。'],...(w?[['小紅帽','怎麼知道跑出來的是二氧化碳？'],[n,'把氣體通進澄清石灰水。變成白白濁濁的，就是二氧化碳！'],['小紅帽','那……蛋糕我可以通進嘴巴嗎？'],[n,'哈哈，請用。']]:[])]});
 say([[n,'德國南邊有一片黑森林，樹多到森林看起來黑黑的。這塊蛋糕就用它的名字！'],['小紅帽','裡面有樹嗎？'],[n,'沒有樹，只有巧克力、鮮奶油和櫻桃。來，先把蛋糕烤高！']],[['烤蛋糕',go],['等一下']]);};
/* ---- 德國：咕咕鐘（重錘、合力） ---- */
FG.cuckoo=()=>{const n='咕咕鐘師傅',J=[[200,0],[250,50],[300,100]];
 const go=()=>run({id:'cuckoo',R:3,need:2,t:'咕咕鐘',c1:'#3a5a44',c2:'#a8c090',my:.75,
  draw(g,W,H,now,st){const u=Math.min(W*.15,H*.085),cx=W/2,cy=H*.29,net=st.w-J[st.r][1],need=J[st.r][0]-J[st.r][1],ok=st.busy&&st.good,sp=st.busy?(ok?1.4:st.w>J[st.r][0]?16:0):0,a=(st.an=(st.an||0)+sp*(st.S.dt||.016)),dn=st.busy&&sp?Math.min(1,st.t*.35)*u*1.1:0;
   g.strokeStyle='#d8b060';g.lineWidth=3;g.beginPath();g.moveTo(cx-u*.6,cy+u);g.lineTo(cx-u*.6,cy+u*2.5+dn);g.moveTo(cx+u*.6,cy+u);g.lineTo(cx+u*.6,cy+u*3.1-dn);g.stroke();
   g.fillStyle='#5a3a1e';g.beginPath();g.moveTo(cx-u*1.9,cy-u*.5);g.lineTo(cx,cy-u*2.05);g.lineTo(cx+u*1.9,cy-u*.5);g.lineTo(cx+u*1.6,cy-u*.3);g.lineTo(cx-u*1.6,cy-u*.3);g.fill();rr(g,cx-u*1.35,cy-u*.6,u*2.7,u*1.95,8,'#8a5a30');[[-1.3,.9],[1.3,.9],[-1.45,-.1],[1.45,-.1]].forEach(([x,y])=>el(g,cx+x*u,cy+y*u,u*.34,u*.18,'#4f8a44',x>0?.6:-.6));
   rr(g,cx-u*.36,cy-u*1.25,u*.72,u*.62,6,'#2a1a10');if(ok){const o=Math.max(0,Math.sin(st.t*5))*u*.32;el(g,cx,cy-u*.92-o*.2,u*.27,u*.24,'#4a90d8');el(g,cx,cy-u*1.12-o*.2,u*.17,u*.16,'#4a90d8');g.fillStyle='#ffb13d';g.beginPath();g.moveTo(cx-6,cy-u*1.1);g.lineTo(cx+6,cy-u*1.1);g.lineTo(cx,cy-u*.94);g.fill();if(o>u*.1)txt(g,'咕咕！',cx+u*1.5,cy-u*1.4,fs(W)+4);}
   el(g,cx,cy+u*.35,u*.78,u*.78,'#fff8e6');g.strokeStyle='#5a3a1e';g.lineWidth=5;g.beginPath();g.arc(cx,cy+u*.35,u*.78,0,7);g.stroke();for(let i=0;i<12;i++)el(g,cx+Math.cos(i*.5236)*u*.63,cy+u*.35+Math.sin(i*.5236)*u*.63,3,3,'#5a3a1e');[[a,.56,5],[a/12-1,.38,7]].forEach(([q,l,w])=>{g.strokeStyle='#2a1a10';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(cx,cy+u*.35);g.lineTo(cx+Math.sin(q)*u*l,cy+u*.35-Math.cos(q)*u*l);g.stroke();});
   const p=(x,y,k)=>{const s=u*(.3+k*.0009);g.fillStyle='#7a4f28';g.beginPath();g.ellipse(x,y+s,s*.62,s*1.2,0,0,7);g.fill();g.strokeStyle='#5a3618';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.arc(x,y+s*.2+i*s*.6,s*.5,.3,2.8);g.stroke();}};if(st.w)p(cx-u*.6,cy+u*2.5+dn,st.w);if(J[st.r][1])p(cx+u*.6,cy+u*3.1-dn,J[st.r][1]);
   txt(g,`左邊 ${st.w} gw`,cx-u*2,cy+u*3.1,fs(W)-1);if(J[st.r][1])txt(g,`右邊 ${J[st.r][1]} gw`,cx+u*2.1,cy+u*3.1,fs(W)-1);txt(g,`齒輪要 ${need} gw 才會準`,cx,H*.66,fs(W));},
  go(st){st.w=0;st.an=0;const [k,c]=J[st.r];st.head(c?`右邊有 ${c} gw 的小錘往反方向拉。左邊要掛多少？`:'在左邊掛上剛好的重錘');st.B.clear();[50,100,200].forEach(w=>st.B.add('＋'+w,()=>{if(st.w+w<=500)st.w+=w;snd('step');},'#7a5a2a'));st.B.add('拿掉',()=>{st.w=0;snd('step');},'#8a7a5a');st.B.add('放手！',()=>{const ok=st.w===k;st.t=0;st.show(ok,ok?(c?`${k} － ${c} ＝ ${k-c}，合力剛剛好！`:'剛剛好！重力帶動齒輪，鐘走得很準。'):st.w>k?`太重了，指針轉到飛起來！`+(c?`要 ${k-c} ＋ ${c} ＝ ${k}。`:''):`力不夠，鐘不會動。`+(c?`兩邊方向相反，要 ${k-c} ＋ ${c} ＝ ${k}。`:''));},'#e2453a');},
  end:w=>[[n,w?'咕咕！準時！連小鳥都對你點頭。':'兩邊往相反的方向拉，合力要用減的喔。'],...(w?[['小紅帽','它不用電池嗎？'],[n,'不用！把重錘拉上去，它慢慢往下掉，就有力氣走一整天。位能變成動能，傳了好幾百年。'],['驢子','那隻鳥每天都要加班耶。']]:[])]});
 say([[n,'這是德國黑森林的咕咕鐘。每到整點，小鳥就會跑出來叫！'],['小紅帽','半夜也會嗎？'],[n,'會。所以我有黑眼圈。……重錘掉了，幫我掛回去好嗎？']],[['掛重錘',go],['等一下']]);};
window.FG=FG;
/* ---------- 攤位和師傅：冊: {島:[攤位x,y, id, 師傅, 圖, 攤位圖]}，師傅站在攤位右邊一格 ---------- */
const stall=(a,b,goods)=>svg(220,220,`<ellipse cx="110" cy="206" rx="86" ry="11" fill="#0002"/><g ${O_}><path fill="#8a5a34" d="M34 70H46V204H34ZM174 70H186V204H174Z"/><path fill="#a8713f" d="M24 136H196V200H24Z"/><path fill="#c98f50" d="M18 126H202V142H18Z"/></g>${goods}<g ${O_}><path fill="${a}" d="M30 26H190L210 76H10Z"/></g>${[0,2,4].map(i=>`<path fill="${b}" d="M${30+i*26.7+13} 26H${30+i*26.7+40}L${10+i*33.4+66} 76H${10+i*33.4+33}Z"/>`).join('')}<g>${[0,1,2,3,4,5].map(i=>`<path d="M${10+i*33.3} 75H${43.3+i*33.3}Q${26.6+i*33.3} 98 ${10+i*33.3} 75Z" fill="${i%2?b:a}" stroke="#fff" stroke-width="3"/>`).join('')}</g>`);
const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#fff" stroke-width="3"/>`,man=o=>K.man?K.man(o):null;
const SPOT={2:{2:[21,4,'smor','三明治阿姨','v_baker',()=>stall('#c8322c','#fff',`<path fill="#6a4228" stroke="#fff" stroke-width="3" d="M40 112H94V126H40Z"/>${c(54,106,8,'#ffc83a')}${c(76,106,8,'#5fae4a')}<path fill="#6a4228" stroke="#fff" stroke-width="3" d="M118 112H176V126H118Z"/>${c(132,106,8,'#ff9a7a')}${c(158,106,8,'#d8382c')}`)],
  3:[9,17,'scone','司康太太','v_inn2',()=>stall('#e8a0b4','#fff',`<path fill="#fff" stroke="#c86a7a" stroke-width="4" d="M44 98H86Q84 126 65 126Q46 126 44 98Z"/><path d="M86 104Q100 106 84 118" fill="none" stroke="#c86a7a" stroke-width="4"/>${c(122,114,13,'#e0a860')}${c(150,114,13,'#e0a860')}${c(136,98,12,'#e8b870')}<circle cx="136" cy="90" r="6" fill="#c82a44"/>`)],
  5:[24,9,'paper','剪紙姐姐','v_girl',()=>stall('#3a6fb0','#cfe2f4',`<path fill="#fff" d="M44 98H88V126H44Z"/><path fill="#3a6fb0" d="M66 122L52 108Q52 100 60 102L66 107L72 102Q80 100 80 108Z"/><path fill="#fff" d="M120 96H176V126H120Z"/><path fill="#c8322c" d="M148 112L128 100V122ZM148 112L168 100V122Z"/>`)]},
 3:{1:[24,12,'spice','香料大嬸','fd_spice',()=>stall('#d08a2a','#7a3a5a',`<g stroke="#fff" stroke-width="3"><path fill="#e2452a" d="M34 126Q54 86 74 126Z"/><path fill="#e8c02a" d="M78 126Q98 80 118 126Z"/><path fill="#8a4a24" d="M122 126Q142 88 162 126Z"/><path fill="#6a9a3a" d="M160 126Q176 100 190 126Z"/></g>`)],
  4:[17,26,'tile','磁磚師傅','fd_tile',()=>stall('#2a7ac0','#e8f4fa',`<g stroke="#fff" stroke-width="3"><path fill="#2a9ac0" d="M46 86H86V126H46Z"/><path fill="#ffd34a" d="M66 90L71 101L82 106L71 111L66 122L61 111L50 106L61 101Z"/><path fill="#1a5a8a" d="M130 86H170V126H130Z"/><path fill="#e2453a" d="M150 90L155 101L166 106L155 111L150 122L145 111L134 106L145 101Z"/></g>`)],
  5:[24,24,'mint','薄荷茶大叔','fd_mint',()=>stall('#2f8a5a','#f4e2b0',`<g stroke="#fff" stroke-width="3"><path fill="#c8d0d8" d="M46 104Q50 84 72 84Q94 84 98 104Q96 126 72 126Q48 126 46 104Z"/><path fill="#c8d0d8" d="M48 100L28 88L34 82L54 92Z"/><path fill="#d8a84a" d="M66 74H78V84H66Z"/><path fill="#b8c03a" d="M122 96H140V126H122ZM150 96H168V126H150Z"/></g><path d="M128 96Q122 78 132 82M156 96Q150 78 162 82" stroke="#3a9a4a" stroke-width="5" fill="none"/>`)]},
 4:{1:[14,32,'cake','蛋糕師傅','v_baker',()=>stall('#5a2a34','#f4d8dc',`<g stroke="#fff" stroke-width="3"><path fill="#4a2418" d="M66 92H154V126H66Z"/><path fill="#fff" d="M62 82H158V96H62Z"/></g><path fill="#fff" d="M66 108H154V113H66Z"/>${[78,99,121,142].map(x=>c(x,78,8,'#c8203a')).join('')}`)],
  3:[24,39,'brezel','扭結麵包師傅','v_inn1',()=>stall('#3a6fb0','#fff',[60,110,160].map(x=>`<g fill="none" stroke-linecap="round"><path id="k" stroke="#fff" stroke-width="12" d="M${x-14} 124Q${x+34} 98 ${x+14} 90Q${x} 88 ${x} 104Q${x} 88 ${x-14} 90Q${x-34} 98 ${x+14} 124"/><path stroke="#9a5426" stroke-width="7" d="M${x-14} 124Q${x+34} 98 ${x+14} 90Q${x} 88 ${x} 104Q${x} 88 ${x-14} 90Q${x-34} 98 ${x+14} 124"/></g>`).join(''))],
  6:[29,30,'cuckoo','咕咕鐘師傅','v_mason',()=>stall('#4f7a44','#e8dcb0',[64,152].map(x=>`<g stroke="#fff" stroke-width="3"><path fill="#5a3a1e" d="M${x-30} 96L${x} 74L${x+30} 96Z"/><path fill="#8a5a30" d="M${x-22} 94H${x+22}V126H${x-22}Z"/></g><circle cx="${x}" cy="110" r="11" fill="#fff8e6"/><path d="M${x} 110V102M${x} 110H${x+6}" stroke="#2a1a10" stroke-width="3"/>`).join(''))]}};
const sp=(SPOT[BOOK]||{})[save.x7i||1];
if(sp){const [x,y,id,who,art,pic]=sp,X=x-WOX,k='fd_st_'+id;K.setPic(k,id==='paper'&&K.PIC('b_paper')||pic());   // 剪紙攤有正式圖
 if(art==='fd_spice')K.setPic(art,man({robe:'#c8602a',vest:'#e8b84a',sash:'#7a3a5a',hat:'scarf',hc:'#7a3a5a'}));if(art==='fd_tile')K.setPic(art,man({robe:'#2a7ac0',vest:'#e8f0f4',sash:'#e8b84a',hat:'cap',hc:'#1a4a7a',beard:'#6a5a4a'}));if(art==='fd_mint')K.setPic(art,man({robe:'#f4ead0',vest:'#2f8a5a',sash:'#d8a84a',hat:'turban',hc:'#c8402e',beard:'#3a2a20'}));
 FACE[who]=art;const act=()=>FG[id]();
 [[x,y],[x+1,y]].forEach(([a,b])=>{const r=WMAP[b];if(r&&'fg'.includes(r[a]))WMAP[b]=r.slice(0,a)+'.'+r.slice(a+1);});if(VMAP!==WMAP)VMAP=WMAP.slice();
 X7C.solid.add(X+','+y);J9DI[k]=act;WALKERS.push({name:who,art,x:X+1,y,act});wander=null;
 const o0=objects;objects=function(){const o=o0();if(!mz&&!room)o.push({kind:'j9d',art:k,n:1,x:X,y,w:1.9});return o;};
 const m0=j9SQMark;j9SQMark=o=>o&&o.name===who?(save.quest['fd_'+id]?'':'？'):m0(o);}
})();
