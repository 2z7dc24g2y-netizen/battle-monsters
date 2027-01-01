// 倉鼠陪你冒險（只有童話勇者＋有）：①六冊共用同一隻、撿禮物、戰鬥幫忙 ②各冊小窩 ③觀察日記、看圖小考、獎狀
// 在 ham.js 之後載入。倉鼠怎麼餓、怎麼死的規則都在 index.html 的 hamSync，這裡只用 HAMGO.f(k) 讓小窩把某一項變慢。
(function(){
if(typeof hamRender!=='function')return;
const live=H=>H&&H.st==='live',esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---------- 六冊共用：以前每一冊各養各的，第一次合併時多出來的那隻放第二籠，再多就變成密碼收著 ---------- */
{const X=(window.__hamX||[]).filter(live);delete window.__hamX;
 for(const H of X){if([save.ham,save.hamB].some(q=>live(q)&&q.born===H.born))continue;
  if(!live(save.ham)&&(!save.ham||save.ham.st==='none'))save.ham=Object.assign(H,{gone:(save.ham||{}).gone||[]});
  else if(!save.hamB||save.hamB.st==='none')save.hamB=H;
  else if(window.HAMBOX)(save.hamBox=save.hamBox||[]).push({c:HAMBOX.pack(H),n:H.name});}
 save.hamS=1;}
/* ---------- 小窩：id:[冊,名稱,價錢,慢的項目,效果,介紹] ---------- */
const NEST={
 1:['蘋果小屋',400,'food','比較不容易餓','把大蘋果挖空做的窩。倉鼠說：「這不是房子，是宵夜。」'],
 2:['鬱金香搖籃',500,'mood','心情掉得比較慢','拇指姑娘睡過的同款搖籃。風一吹，就變成「搖搖鼠墜」。'],
 3:['飛毯睡墊',500,'bond','每天照顧完成，感情多 +2','老闆保證會飛。倉鼠躺上去，果然——飛快睡著了。'],
 4:['薑餅屋窩',600,'clean','籠子比較不容易髒','女巫親手烤的。注意事項第一條：不可以吃自己的房子。'],
 5:['蟠桃抱枕',600,'health','身體恢復得比較快','王母娘娘的桃園紀念品。抱著睡，夢裡都是桃花運。'],
 6:['暖桌小窩',600,'water','比較不容易渴','日本來的暖桌，桌上永遠有一杯茶。進去以後，就不想出來了。']};
const ART='2 3 4 5 6';   // 正式圖到了，把號碼寫進來（例如 '1 2 3'），圖放 art/ham_n1.webp
const O='stroke="#4a2f1a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"',hole='<path d="M70 176V132Q70 104 100 104Q130 104 130 132V176Z" fill="#3a2418"/>';
const PIC={
 1:`<path ${O} fill="#d8362c" d="M100 40Q150 14 180 62Q204 122 154 172Q100 194 46 172Q-4 122 20 62Q50 14 100 40Z"/><path fill="#ff8a78" d="M40 66Q50 46 72 46Q48 66 44 98Q34 84 40 66Z"/><path ${O} fill="none" d="M100 42Q98 22 108 8"/><path ${O} fill="#6fae3a" d="M108 26Q130 2 156 14Q140 36 108 26Z"/>${hole}`,
 2:`<path ${O} fill="#4f9a3a" d="M20 176Q30 132 74 150M180 176Q170 132 126 150"/><path ${O} fill="#e8557a" d="M30 60L62 84L100 38L138 84L170 60Q184 140 150 172H50Q16 140 30 60Z"/><path fill="#ffa3b8" d="M62 84L100 38L138 84Q124 120 100 122Q76 120 62 84Z"/><path d="M66 176Q66 128 100 128Q134 128 134 176Z" fill="#5a2438"/>`,
 3:`<path ${O} fill="#7a3a9a" d="M14 142Q60 112 100 136T186 130L176 168Q140 186 100 170T24 180Z"/><path d="M34 148Q66 130 100 148T168 142" stroke="#ffd34a" stroke-width="7" fill="none"/><path d="M14 142l-8 10M18 158l-9 8M186 130l9 8M182 148l9 8" stroke="#e8b84a" stroke-width="5" stroke-linecap="round"/><path ${O} fill="#e8a03a" d="M44 132Q40 98 78 98Q112 100 108 132Q74 148 44 132Z"/><circle cx="76" cy="116" r="8" fill="#7a3a9a"/>`,
 4:`<path ${O} fill="#b8733a" d="M30 88H170V178H30Z"/><path ${O} fill="#8a4a22" d="M100 14L188 92H12Z"/><path d="M16 92Q30 112 44 92Q58 112 72 92Q86 112 100 92Q114 112 128 92Q142 112 156 92Q170 112 184 92" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><circle cx="100" cy="56" r="10" fill="#e2453a" stroke="#fff" stroke-width="4"/><circle cx="48" cy="130" r="8" fill="#6fae3a"/><circle cx="152" cy="130" r="8" fill="#ffd34a"/>${hole}`,
 5:`<path ${O} fill="#5f9a3a" d="M100 160Q40 194 14 150Q58 126 100 160ZM100 160Q160 194 186 150Q142 126 100 160Z"/><path ${O} fill="#ff9aa8" d="M100 28Q118 48 148 56Q186 84 168 128Q144 172 100 166Q56 172 32 128Q14 84 52 56Q82 48 100 28Z"/><path d="M100 30Q88 84 104 128" stroke="#e0607a" stroke-width="6" fill="none" stroke-linecap="round"/><path fill="#ffd0d6" d="M46 88Q52 68 72 66Q54 84 54 110Q42 102 46 88Z"/>`,
 6:`<path ${O} fill="#c8402e" d="M22 96H178L194 176H6Z"/><path d="M50 98L40 174M100 98V174M150 98L160 174M14 134H186" stroke="#ffd8b0" stroke-width="6"/><path ${O} fill="#b87a3c" d="M14 78H186V98H14Z"/><path ${O} fill="#6a9a7a" d="M58 52H92V78H58Z"/><path d="M68 42q-6 -10 2 -18M82 42q-6 -10 2 -18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="136" cy="64" r="14" fill="#f29a2a" stroke="#4a2f1a" stroke-width="4"/><path d="M76 176Q76 140 100 140Q124 140 124 176Z" fill="#3a1a14"/>`};
const nestPic=(n,x,y,w,h)=>ART.split(' ').includes(String(n))?`<image href="art/ham_n${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`:`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 200 186" preserveAspectRatio="xMidYMax meet">${PIC[n]}</svg>`;
const icon=(n,s=64)=>`<svg width="${s}" height="${s}" viewBox="0 0 200 186" style="flex:none">${nestPic(n,0,0,200,186)}</svg>`;
const own=n=>!!(save.hamGear||{})[n],put=()=>own(save.hamNest)?save.hamNest:0;
/* ---------- 陪你冒險 ---------- */
const best=()=>[save.ham,save.hamB].filter(live).sort((a,b)=>b.bond-a.bond)[0]||null;
const FRIEND=30,BUDDY=60,day=()=>new Date(hamNow()).toLocaleDateString('en-CA');
const giftFor=()=>{const r=Math.random();
 if(r<.4){const g=30+Math.floor(Math.random()*5)*10;return [()=>{save.gold+=g;},`${g} 枚金幣`];}
 if(r<.75&&typeof SEEDS!=='undefined'){const K=Object.keys(SEEDS),k=K[Math.floor(Math.random()*K.length)];return [()=>{save.seeds[k]=(save.seeds[k]||0)+1;},`一顆${SEEDS[k].n}的種子`];}
 const k=['pie','eraser','glass'][Math.floor(Math.random()*3)];return [()=>{save.items[k]=(save.items[k]||0)+1;},`一個${ITEM[k][1]}`];};
const JOKE=['牠把頰囊一擠，東西就「噗」一聲掉出來。有一點濕，擦一擦就好。','牠說這是「鼠於你的」。','牠從哪裡拿來的？牠用小爪子摀住嘴巴，不肯說。','牠昨天晚上偷跑出去逛了一圈，這是伴手禮。','牠本來想自己留著，看了你一眼，嘆口氣，還是給你了。'];
function gift(){const H=best();if(!H||H.bond<FRIEND||H.health<45||save.hamGift===day())return false;save.hamGift=day();const [f,t]=giftFor();f();store();
 const who='倉鼠'+H.name;FACE[who]='ham_happy';playSnd('ham_squeak');say([[who,'吱！吱吱！'],['小紅帽',`${H.name}撿到${t}要送我！`],['系統',`獲得${t}！\n${JOKE[Math.floor(Math.random()*JOKE.length)]}`]]);return true;}
// 在地圖上站穩幾秒、沒有對話和視窗時才送，不打斷劇情
let calm=0;setInterval(()=>{try{const open=['eStory','eEnd','eQuiz','eMap','eTalk','eHb','eMini','eMod'].some(i=>{const e=$(i);return e&&getComputedStyle(e).display!=='none';})||(document.getElementById('hamUI')||{classList:{contains:()=>0}}).classList.contains('show')||document.querySelector('#j9e,.j9e,#eFly,#eLd');
 if(inWorld&&!mz&&!room&&!talking&&!cutscene&&!open&&!path.length&&!document.hidden&&(save.stars||[])[0]>0){if(++calm>=4){calm=0;gift();}}else calm=0;}catch(e){}},1000);
/* ---------- 戰鬥答題：每場幫一次，刪掉一個錯的選項 ---------- */
let help=0;const HI=`<img src="${hamURL('ham_idle')}" alt="" style="height:24px;vertical-align:-6px;margin-right:4px">`;{const f0=fight;fight=function(){help=1;return f0.apply(this,arguments);};}
const HB_=document.createElement('button');HB_.id='bHam';{const a=document.querySelector('#eQuiz #bGlass');a&&a.after(HB_);}
{const q0=openQuiz;openQuiz=function(u){const r=q0(u);try{hamSync();hamSyncB();}catch(e){}const H=best(),ok=H&&H.bond>=BUDDY&&!(typeof NET!=='undefined'&&NET.on)&&!LV.brawl;HB_.style.display=ok?'':'none';if(!ok)return r;
 const sl=hamSleeping(),bad=H.health<45||H.mood<25;HB_.disabled=!help||bad;HB_.innerHTML=HI+(!help?`${esc(H.name)} 幫過了`:bad?`${esc(H.name)} 沒精神`:sl?`叫醒${esc(H.name)}`:`${esc(H.name)} 幫忙`);
 HB_.onclick=()=>{if(!quiz||quiz.done||!help)return;const w=shuffle([...eQo.children].filter(o=>o.textContent!==quiz.item.a&&!o.disabled))[0];if(!w)return;help=0;w.disabled=true;w.style.visibility='hidden';HB_.disabled=true;HB_.innerHTML=HI+`${esc(H.name)} 幫過了`;playSnd('ham_crunch');
  if(sl)H.mood=Math.max(0,H.mood-8);$('eFb').textContent=sl?`${H.name}揉揉眼睛，咬掉一個錯的選項，又倒頭就睡。（心情 −8）`:`${H.name}咔滋咔滋，把一個錯的選項啃掉了！`;store();};return r;};}
/* ---------- 觀察日記：每天量一次體重，食量和跑步自動累計 ---------- */
const LOG=()=>save.hamLog=save.hamLog||{n:0,l:{}};
function book(H){const L=LOG(),used=[save.ham,save.hamB].filter(q=>q&&q!==H&&q.lg).map(q=>q.lg),a=hamAge(H);
 if(H.lg&&L.l[H.lg])return L.l[H.lg];
 const k=Object.keys(L.l).map(Number).filter(i=>!used.includes(i)&&L.l[i].n===H.name&&L.l[i].d.length&&L.l[i].d[L.l[i].d.length-1][0]<=a+1).pop();   // 從密碼放回來的，接著寫同一本
 H.lg=k||++L.n;if(!k){L.l[H.lg]={n:H.name,d:[]};const old=Object.keys(L.l).map(Number).filter(i=>i!==H.lg&&!used.includes(i));while(old.length>5)delete L.l[old.shift()];}
 return L.l[H.lg];}
// 體重（公克）：越大長得越慢，吃得好、身體好才會到標準
const weigh=H=>{const a=hamAge(H),std=125*(1-Math.exp(-(a+9)/26)),k=.86+.08*H.food/100+.08*H.health/100;return Math.round(std*k);};
// 一列：[第幾天, 體重, 食量公克, 跑步公里]
const today=H=>{const B=book(H),a=hamAge(H),r=B.d[B.d.length-1];return r&&r[0]===a?r:null;};
const eat={seed:3,veg:5,cheese:1};
{const a0=hamAct;hamAct=function(a,arg){const H=hamH();
 if(a==='v'){view=arg||'';hamMsg='';qz=null;hamRender();hamEl().scrollTop=0;return;}   // 換頁從最上面看起
 if(a==='close'||a==='swap'||a==='out'){view='';qz=null;}
 if(a==='nest'){save.hamNest=+arg||0;hamNpcK='';hamMsg=+arg?`換上${NEST[arg][0]}了！${live(H)?H.name+'繞了三圈，滿意地趴下來。':''}`:'換回原本的小木屋。';store();SFX.ok();playSnd('ham_bedding');view='';hamRender();hamEl().scrollTop=0;return;}
 if(a==='weigh'){if(!live(H)||today(H))return hamRender();hamSync();if(!live(H))return hamRender();const D=hamDay(H),B=book(H);B.d.push([hamAge(H),weigh(H),D.g||0,D.r||0]);if(B.d.length>90)B.d.shift();save.gold+=10;hamMsg=`量好了：${B.d[B.d.length-1][1]} 公克。寫日記獎勵 10 金幣！`;store();hud();SFX.ok();playSnd('ham_squeak');return hamRender();}
 if(a==='chart'){ch=+arg;return hamRender();}
 if(a==='qz'){ch=1;qz=mkQ(book(H).d);return hamRender();}
 if(a==='qa'){if(!qz||qz.done)return;qz.done=1;qz.pick=arg;if(arg===String(qz.a)){SFX.ok();if(save.hamQ!==day()){save.hamQ=day();save.gold+=30;qz.g=1;}}else SFX.no();store();hud();return hamRender();}
 if(a==='cert')return cert(+arg);
 const f=H.food,w=H.wheelAt,p=H.st==='live'?hamDay(H).p:1,r=a0(a,arg);
 if(live(H)){const D=hamDay(H);let c=0;if(a==='feed'&&eat[arg]&&H.food>f){D.g=(D.g||0)+eat[arg];c=1;}if(a==='wheel'&&H.wheelAt!==w){D.r=Math.round(((D.r||0)+.5)*10)/10;c=1;}
  if(!p&&D.p&&put()===3){H.bond+=2;hamMsg+='\n飛毯睡墊：感情多 +2。';c=1;}
  if(c){const t=H.lg&&today(H);if(t){t[2]=D.g||0;t[3]=D.r||0;}store();if(!p)hamRender();}
  award(H);}
 return r;};}
/* 獎狀 */
const AW=[[7,'新手飼主','照顧滿七天，沒有三分鐘熱度',100],[30,'用心飼主','照顧滿三十天，比月租費還準時',300],[100,'模範飼主','照顧滿一百天，倉鼠點頭認證',800],[365,'一年好夥伴','陪伴滿一整年，感情比金幣還重',2000]];
function award(H){const W=save.hamAw=save.hamAw||{};for(const [d,n,,g] of AW)if(!W[d]&&hamAge(H)>=d){W[d]={n:H.name,t:day()};save.gold+=g;store();hud();SFX.win();return cert(d);}}
function cert(d){const w=(save.hamAw||{})[d],A=AW.find(x=>x[0]===d);if(!w||!A)return;const e=document.createElement('div');e.className='hamCert';
 e.innerHTML=`<div class="pp"><h3>獎　狀</h3><p>倉鼠<b>${esc(w.n)}</b>的主人</p><p>${A[2]}。</p><p>特頒「<b>${A[1]}</b>」獎狀，<br>以資鼓勵。</p><img src="${hamURL('ham_happy')}" alt=""><p class="s">童話王國倉鼠協會<br>${w.t.replace(/-/g,'．')}</p><small>獎金 ${A[3]} 金幣已收下　點一下關閉</small></div>`;e.onclick=()=>e.remove();document.body.appendChild(e);}
/* 折線圖：沒量的那幾天不補點，直接連過去 */
let view='',ch=1,qz=null;
const UN={1:['體重','公克','#c8502a'],2:['食量','公克','#4f8a3a'],3:['跑步','公里','#3a6fb0']};
function chart(D,c){const R=D.slice(-14),[n,u,col]=UN[c],V=R.map(r=>r[c]),x0=R[0][0],x1=Math.max(R[R.length-1][0],x0+1);
 let lo=c===1?Math.floor((Math.min(...V)-4)/10)*10:0,hi=Math.max(...V);const st=[1,2,5,10,20,50].find(s=>(hi-lo)/s<=5)||50;hi=Math.max(lo+st*2,Math.ceil((hi+.01)/st)*st);
 const X=d=>52+(d-x0)/(x1-x0)*330,Y=v=>196-(v-lo)/(hi-lo)*160;let s='';
 for(let v=lo;v<=hi+1e-6;v+=st)s+=`<path d="M52 ${Y(v)}H388" stroke="#e2d3b0"/><text x="46" y="${Y(v)+5}" text-anchor="end">${v}</text>`;
 const xs=Math.max(1,Math.ceil((x1-x0)/7));for(let d=x0;d<=x1;d+=xs)s+=`<path d="M${X(d)} 196v5" stroke="#8a6a44"/><text x="${X(d)}" y="217" text-anchor="middle">${d}</text>`;
 return `<svg class="hch" viewBox="0 0 400 244" role="img" aria-label="${n}的折線圖"><path d="M52 24V196H392" stroke="#8a6a44" stroke-width="2.5" fill="none"/>${s}<text x="8" y="16">${n}（${u}）</text><text x="392" y="238" text-anchor="end">第幾天</text><polyline points="${R.map(r=>X(r[0])+','+Y(r[c])).join(' ')}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linejoin="round"/>${R.map(r=>`<circle cx="${X(r[0])}" cy="${Y(r[c])}" r="5" fill="${col}" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`;}
/* 看圖小考：用牠自己的體重圖出題 */
const mix=(a,L)=>shuffle([...new Set([a,...L].map(String))].slice(0,4));
function mkQ(D){const R=D.slice(-14),T=[],A=R[0],Z=R[R.length-1],i=Math.floor(Math.random()*(R.length-1)),p=R[i],q=R[i+1],mx=Math.max(...R.map(r=>r[1])),M=R.filter(r=>r[1]===mx);
 if(M.length===1)T.push(()=>({q:'體重最重的是第幾天？',a:`第 ${M[0][0]} 天`,o:mix(`第 ${M[0][0]} 天`,shuffle(R.filter(r=>r!==M[0])).map(r=>`第 ${r[0]} 天`)),e:'找折線圖上最高的那一點，再往下看橫軸。'}));
 {const d=q[1]-p[1],w=d>0?'增加':'減少',b=Math.abs(d);if(d)T.push(()=>({q:`從第 ${p[0]} 天到第 ${q[0]} 天，體重怎麼變？`,a:`${w} ${b} 公克`,o:mix(`${w} ${b} 公克`,[`${d>0?'減少':'增加'} ${b} 公克`,`${w} ${b+2} 公克`,'沒有改變']),e:`${q[1]} 和 ${p[1]} 相差 ${b} 公克。`}));}
 {const n=Z[0]-A[0],d=Z[1]-A[1];if(n>1&&d>0&&d%n===0)T.push(()=>({q:`從第 ${A[0]} 天到第 ${Z[0]} 天，平均每天增加多少公克？`,a:`${d/n} 公克`,o:mix(`${d/n} 公克`,[`${d} 公克`,`${d/n+1} 公克`,`${n} 公克`]),e:`增加的 ${d} 公克 ÷ 經過的 ${n} 天。`}));}
 T.push(()=>({q:'這張體重圖的橫軸，代表什麼？',a:'第幾天（時間）',o:mix('第幾天（時間）',['體重','食量','跑步的距離']),e:'橫軸是時間，縱軸是體重。'}));
 const N=T.filter((_,k)=>k<T.length-1);return (N.length&&Math.random()<.85?N[Math.floor(Math.random()*N.length)]:T[T.length-1])();}
const B=(h,a,t,c='')=>`<button data-h="${h}" data-a="${a}" class="${c}">${t}</button>`;
function pgNest(){const n=put();return `<h2>小窩</h2><div class="hsub">一次擺一個，擺出來的才有效果</div><div class="hng">${[1,2,3,4,5,6].map(k=>{const N=NEST[k],o=own(k),kn=o||bookOpen(k)||k===BOOK;return `<div class="hnst${o?'':' no'}">${icon(k,58)}<div><b>${kn?N[0]:'？？？'}</b><br><small>${kn?N[3]:'還沒去過的地方'}${o?'':`<br>${BOOKS[k].n}的雜貨攤有賣　${N[1]} 金`}</small></div>${o?n===k?'<i>擺著</i>':B('nest',k,'擺出來'):''}</div>`;}).join('')}</div><div class="hbs">${n?B('nest',0,'換回小木屋'):''}${B('v','','回到籠子',n?'pri':'w pri')}</div>`;}
function pgLog(H){const L=book(H),D=L.d,t=today(H),W=save.hamAw||{};let h=`<div class="hL"><h2>${esc(H.name)}的觀察日記</h2><div class="hsub">第 ${hamAge(H)} 天　已經寫了 ${D.length} 篇</div>`;
 h+=t?`<div class="hnar">今天：體重 ${t[1]} 公克，吃了 ${t[2]} 公克，跑了 ${t[3]} 公里。</div>`:`<div class="hbs">${B('weigh','','把牠放上小秤，量今天的體重','w pri')}</div>`;
 h+=`<div class="hmsg">${hamMsg}</div>`;
 if(D.length>1)h+=`<div class="hbs m3 tb">${[1,2,3].map(c=>B('chart',c,UN[c][0],ch===c?'pri':'')).join('')}</div>${chart(D,ch)}`;else h+=`<div class="hhint">${D.length?'明天再來量一次，就能畫出折線圖了。':'每天量一次，日記會畫成折線圖。'}</div>`;
 h+='</div><div class="hR">';   // 橫拿：左邊圖、右邊題目，看著圖作答；作答時先收起獎狀
 if(qz)h+=`<div class="hq"><b>${qz.q}</b><div class="hbs">${qz.o.map(o=>`<button data-h="qa" data-a="${o}" ${qz.done?'disabled':''} class="${qz.done?o===String(qz.a)?'ok':o===qz.pick?'bad':'':''}">${o}</button>`).join('')}</div>${qz.done?`<p>${qz.pick===String(qz.a)?'答對了！'+(qz.g?'獲得 30 金幣。':''):'差一點。'}${qz.e}</p>`:''}</div>`;
 else if(D.length>2)h+=`<div class="hbs">${B('qz','','看圖小考'+(save.hamQ===day()?'（今天領過獎金了）':'（答對 30 金幣）'),'w')}</div>`;
 if(!qz)h+=`<h4>獎狀</h4><div class="hbs haw">${AW.map(([d,n])=>`<button data-h="cert" data-a="${d}" ${W[d]?'':'disabled'}>${n.replace('好夥伴','<wbr>好夥伴')}<br><small>${W[d]?'點我看':'滿 '+d+' 天'}</small></button>`).join('')}</div>`;return h+`<div class="hbs">${B('v','','回到籠子','w pri')}</div></div>`;}
// 橫拿：折線圖和獎狀都要一眼看得完。最後一段是直拿的籠子頁：籠子跟著螢幕高度縮放（裁掉上下邊，倉鼠不變小），有訊息時先收起旁白，按鈕才不用捲
const css=document.createElement('style');css.textContent=`#hamUI .hnst{display:flex;align-items:center;gap:10px;padding:7px 8px;margin:7px 2px;border:2px solid #d8bd92;border-radius:12px;background:#fffaf0;font-size:16px;line-height:1.35}#hamUI .hnst>div{flex:1}#hamUI .hnst small{font-size:14px;color:#7a5a3a}#hamUI .hnst.no svg{filter:grayscale(1);opacity:.45}#hamUI .hnst i{font-style:normal;color:#2f6f3f;font-weight:700;padding:0 8px}#hamUI .hch{display:block;width:100%;background:#fffaf0;border:2px solid #d8bd92;border-radius:12px;margin-top:8px;font:14px sans-serif;fill:#4a3428}#hamUI .hch text{fill:#4a3428}#hamUI .hbs.m3.tb button{min-height:40px;font-size:16px}#hamUI .hq{margin-top:10px;padding:10px;border-radius:12px;background:#fff;border:2px solid #d8bd92;font-size:17px;line-height:1.5}#hamUI .hq p{margin:8px 0 0}#hamUI .hq button[disabled]{opacity:1}#hamUI button.ok{background:#bfe5a8}#hamUI button.bad{background:#f4b8a8}#hamUI h4{margin:14px 2px 0;font-size:17px}
.hamCert{position:fixed;inset:0;z-index:10001;background:rgba(36,24,14,.82);display:flex;align-items:center;justify-content:center;padding:14px;font-family:"Noto Serif TC","Songti TC",serif}.hamCert .pp{width:min(440px,100%);background:#fffaea;border:10px double #c8902e;border-radius:10px;padding:18px 20px;text-align:center;color:#4a2f1a;font-size:19px;line-height:1.7}.hamCert h3{margin:0 0 8px;font-size:34px;color:#b8362a}.hamCert p{margin:4px 0}.hamCert img{height:120px;margin:8px 0}.hamCert small{font-size:14px;color:#8a6a44}#eQuiz #eItems{flex-wrap:wrap}#bHam{white-space:nowrap}
.hamCert .pp{box-sizing:border-box;max-height:100%;overflow:auto}#hamUI .hch{box-sizing:border-box}
@media(orientation:landscape) and (max-height:500px){#hamUI .hch{height:min(240px,68vh)}.hamCert{padding:8px}.hamCert .pp{width:min(600px,100%);display:grid;grid-template-columns:1fr 150px;column-gap:14px;align-items:center;padding:8px 18px;font-size:clamp(15px,4.6vh,18px);line-height:1.5}.hamCert h3{font-size:28px;line-height:1.3;margin:0}.hamCert p{margin:2px 0}.hamCert img{grid-column:2;grid-row:1/span 5;height:auto;width:100%;margin:0}.hamCert small{grid-column:1/-1}}
@media(orientation:landscape) and (min-width:540px){#hamUI .hbk.wide{max-width:min(960px,100%)}#hamUI .two{display:grid;grid-template-columns:minmax(0,46fr) minmax(0,54fr);gap:0 14px;align-items:start}#hamUI .two h2{margin:0}#hamUI .hR{display:flex;flex-direction:column}#hamUI .hR>.hbs:first-child{margin-top:4px}#hamUI .hR .hhint{order:9}}
@media(orientation:landscape) and (min-width:540px) and (max-height:500px){#hamUI .two h2{padding:6px 0;font-size:17px}#hamUI .two .hsub{margin:0 0 3px;font-size:12px;white-space:nowrap}#hamUI .two .hsv{box-sizing:border-box;height:calc(100vh - 226px);min-height:130px}#hamUI .two .hnar{margin:4px 2px 0;font-size:14px;line-height:1.4}#hamUI .two .hmsg{font-size:14px;margin:2px}#hamUI .two .hnpc{margin:2px 0;align-items:center}#hamUI .two .hnpc>img{width:auto;height:50px}#hamUI .two .hbar{margin:1px 2px}#hamUI .hR .hbs{margin-top:6px;gap:6px}#hamUI .hR button{padding:7px 4px}#hamUI .hR .hbs.m3 button{min-height:50px;padding:2px}}
@media(orientation:portrait){#hamUI .two .hnar,#hamUI .two .hmsg{box-sizing:border-box;min-height:46px;margin:4px 2px;font-size:15px;line-height:1.5}#hamUI .two .hmsg:empty,#hamUI .two .hnar.off{display:none}#hamUI .two h2{padding:7px 0}#hamUI .two .hsub{margin:0 0 4px}#hamUI .two .hsv{box-sizing:border-box;height:calc(100vh - 520px);height:calc(100dvh - 520px);min-height:150px;max-height:min(62vh,75vw)}#hamUI .two .hnpc{margin:4px 2px;align-items:center}#hamUI .two .hnpc>img{width:auto;height:46px}#hamUI .two .hbars{grid-template-columns:repeat(3,1fr);gap:0 10px}#hamUI .two .hbar{grid-template-columns:32px 1fr 22px;gap:4px;margin:2px 0}#hamUI .hR{display:flex;flex-direction:column}#hamUI .hR .hhint{order:9}#hamUI .hR .hbs{margin-top:7px;gap:7px}#hamUI .hR button{padding:8px 4px}#hamUI .hR .hbs.m3 button{min-height:50px;padding:2px;gap:0}#hamUI .hR .hbs.m3 button .hic{height:23px}}
#hamUI .two .had{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;margin-top:7px}#hamUI .two .had input{margin:0}#hamUI .two .had button{grid-column:auto;padding:8px 12px;white-space:nowrap}#hamUI .two .hcode{margin:9px 0 0;padding:6px 8px 8px}#hamUI .two.non .hnar{display:block;min-height:0}#hamUI .two .hgv{order:10}#hamUI .two .hgv img{max-height:100px;object-fit:contain}#hamUI .two.non .hnpc>img{width:auto;height:72px}#hamUI .two.cod .hnpc{display:none}
@media(orientation:portrait){#hamUI .two.non .hsv{height:calc(100vh - 510px);height:calc(100dvh - 510px);min-height:120px}#hamUI .two.ded .hsv{height:calc(100vh - 400px);height:calc(100dvh - 400px)}}
@media(orientation:landscape) and (min-width:540px) and (max-height:500px){#hamUI .two.non .hsv,#hamUI .two.ded .hsv{height:calc(100vh - 176px);min-height:120px}}
#hamUI .hbs.haw{grid-template-columns:repeat(4,1fr)}#hamUI .hbs.haw button{font-size:14px;line-height:1.35;padding:7px 1px;word-break:keep-all}#hamUI .hbs.haw small{font-size:12px}#hamUI .log h4{margin:10px 2px 0}#hamUI .two.log .hnar{min-height:0}
@media(max-height:620px){#hamUI .log.qz .hL .hnar,#hamUI .log.qz .hL .hmsg,#hamUI .log.qz .hL .hbs:not(.tb){display:none}}
@media(orientation:landscape) and (min-width:540px) and (max-height:500px){#hamUI .log .hL{display:flex;flex-direction:column;height:calc(100vh - 54px);min-height:250px}#hamUI .log .hL .hch{flex:1 1 0;height:auto;min-height:0}#hamUI .log .hL .hmsg:empty{display:none}#hamUI .log .hL .hbs{margin-top:4px}#hamUI .log .hL button{padding:6px 4px}#hamUI .log .hL .tb button{min-height:36px;padding:2px}#hamUI .log .hq{margin-top:4px;padding:8px;font-size:16px}}
@media(orientation:landscape) and (min-width:540px) and (max-height:350px){#hamUI .log .hL .hnar:has(+.hmsg:not(:empty)){display:none}}
/* 小窩頁橫拿：六個小窩排兩欄，手機再縮矮，按鈕不用捲 */
@media(orientation:landscape) and (min-width:540px){#hamUI .hng{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#hamUI .hng .hnst{margin:0;min-width:0}}
@media(orientation:landscape) and (min-width:540px) and (max-height:500px){#hamUI .nst h2{padding:5px 0;font-size:17px}#hamUI .nst .hsub{margin:0 0 3px;font-size:12px}#hamUI .hng{gap:5px}#hamUI .hng .hnst{padding:2px 6px;gap:7px;font-size:15px;line-height:1.25}#hamUI .hng .hnst svg{width:46px;height:46px}#hamUI .hng .hnst small{font-size:13px}#hamUI .hng button{padding:8px 6px}#hamUI .nst .hbs{margin-top:6px}#hamUI .nst .hbs button{padding:7px 4px}}
@media(orientation:landscape) and (min-width:540px) and (max-height:350px){#hamUI .hng .hnst{padding:1px 6px;line-height:1.15}#hamUI .nst .hbs{margin-top:4px}#hamUI .nst .hbs button{padding:5px 4px}}`;document.head.appendChild(css);
// 空籠子、離開的倉鼠：也分成兩半。領養排最前面，貼密碼收成一排，老闆的話縮短；剛取出來時先看到密碼
let nmT='';
function split(H){const pg=hamEl().querySelector('.hpg'),sv=pg&&pg.querySelector('.hsv');if(!sv||pg.querySelector('.hR'))return;const q=x=>pg.querySelector(x),L=document.createElement('div'),R=document.createElement('div'),none=H.st==='none',row=(...k)=>{const d=document.createElement('div');d.className='had';d.append(...k);return d;};
 const nar=q('.hnpc')||q('.hnar'),C=[...pg.querySelectorAll('.hcode')],top=[q('h2'),q('.hsub'),sv,nar];L.className='hL';R.className='hR';
 if(none){const n=q('#hamName'),buy=q('[data-h=buy]'),ci=q('#hamCode'),put=q('[data-h=in]'),g=q('.hgr'),back=ci&&ci.closest('.hcode');if(!n||!buy)return;
  nar.querySelector('.hnar').textContent='倉鼠是小生命，每天都要餵食、換水、清理、陪牠玩。照顧不好會生病，甚至離開你。';
  const ob=n.parentNode;n.placeholder='取名字，最多 6 字';n.value=nmT;n.oninput=()=>{nmT=n.value;};buy.textContent=`領養（${HAMP} 金幣）`;const ad=row(n,buy);ob.remove();
  if(back&&put){const pb=put.parentNode;const mk=document.createElement('i');ci.before(mk);mk.replaceWith(row(ci,put));pb.remove();}
  if(g){const d=document.createElement('div');d.className='hgv';const im=g.previousElementSibling;if(im&&im.tagName==='IMG')d.append(im);d.append(g);pg.append(d);}
  R.append(...C.filter(c=>c!==back),q('.hmsg'),ad,...(back?[back]:[]));if(C.length>1)pg.classList.add('cod');}
 L.append(...top.filter(Boolean));R.append(...[...pg.children]);pg.append(L,R);pg.classList.add('two',none?'non':'ded');sv.setAttribute('preserveAspectRatio','xMidYMid slice');pg.parentNode.classList.add('wide');}
{const r0=hamRender;hamRender=function(p){const H=hamH();if(live(H))hamSync();if(view&&!(live(H)||view==='nest'))view='';
 if(!view){r0(p);const pg=hamEl().querySelector('.hpg'),at=pg&&pg.querySelector('.hhint');if(at&&live(H)&&!pg.querySelector('[data-a=log]'))at.insertAdjacentHTML('beforebegin',`<div class="hbs">${B('v','log',today(H)?'觀察日記':'寫觀察日記')}${B('v','nest','換小窩')}</div>`);
  // 分成兩半：左邊籠子和數值、右邊按鈕；直拿時照樣上下排，橫拿才左右排（樣式在上面）
  if(at&&live(H)&&!pg.querySelector('.hR')){const L=document.createElement('div'),R=document.createElement('div'),K=[...pg.children],i=K.findIndex(x=>x.classList.contains('hbars'))+1;if(i){L.className='hL';R.className='hR';L.append(...K.slice(0,i));R.append(...K.slice(i));pg.append(L,R);pg.classList.add('two');const nr=L.querySelector('.hnar');if(nr&&hamMsg)nr.classList.add('off');const sv=L.querySelector('.hsv');if(sv&&innerHeight>innerWidth)sv.setAttribute('preserveAspectRatio','xMidYMid slice');pg.parentNode.classList.add('wide');}}if(live(H))nmT='';else split(H);return;}
 const e=hamEl();e.innerHTML=(view==='nest'?'<div class="hbk wide"><div class="hpg nst">':`<div class="hbk wide"><div class="hpg two log${qz?' qz':''}">`)+(view==='nest'?pgNest():pgLog(H))+'</div></div>';e.classList.add('show');};}
/* ---------- 冒險手冊的「倉鼠」頁：每一冊都能照顧 ---------- */
const page=()=>{hamSync();hamSyncB();const L=[save.ham,save.hamB].filter(live),H=best();
 const row=(n,t,d)=>`<div class="card"><div><b>${t}</b> <span class="tag ${H&&H.bond>=n?'':'go1'}">${H&&H.bond>=n?'已學會':H?`感情 ${Math.min(H.bond,n)}／${n}`:'要先養一隻'}</span><br><small>${d}</small></div></div>`;
 return `<div class="card" style="display:block"><b style="font-size:19px">倉鼠陪你冒險</b><br><small>六冊共用同一個籠子。不用回家，在這裡就能照顧牠。</small>${L.map(q=>`<div style="display:flex;align-items:center;gap:10px;margin-top:8px"><img src="${hamURL('ham_'+(hamSleeping()?'sleep':'idle'))}" style="height:64px" alt=""><div><b>${esc(q.name)}</b>　第 ${hamAge(q)} 天<br><small>和你${hamBond(q)}${Math.min(q.food,q.water,q.clean)<35||q.health<45?'　<b style="color:#c4122f">需要照顧！</b>':''}</small></div></div>`).join('')}<button data-hamo style="width:100%;margin-top:10px;min-height:48px">${L.length?'打開籠子':'看看空籠子'}</button></div>`+
 row(FRIEND,'撿禮物','每天送你一樣小東西：金幣、種子或道具。')+row(BUDDY,'戰鬥幫忙','每場戰鬥一次，啃掉一個錯的選項。白天牠在睡覺，硬叫起來心情會變差。')+
 `<h4>各地小窩　${Object.keys(save.hamGear||{}).length}／6</h4><div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center">${[1,2,3,4,5,6].map(k=>`<div style="${own(k)?'':'opacity:.4;filter:grayscale(1)'}">${icon(k,62)}<br><small>${own(k)||bookOpen(k)||k===BOOK?NEST[k][0]:'？？？'}</small></div>`).join('')}</div>`;};
if(typeof HBT!=='undefined'){const i=HBT.indexOf('錯題本'),k=i>=0?i:HBT.length;HBT.splice(k,0,'倉鼠');HB.splice(k,0,page);const d0=drawHb;drawHb=function(){d0();const b=$('hbBody').querySelector('[data-hamo]');if(b)b.onclick=()=>{view='';hamOpen();};};
 const c0=hamClose;hamClose=function(){c0();if($('eHb').style.display&&$('eHb').style.display!=='none')drawHb();};}
/* ---------- 雜貨商：每一冊賣自己的小窩 ---------- */
const SLOW={food:1,mood:1,clean:1,water:1};
/* 出錯時不影響原本的籠子 */
window.HAMGO={f:k=>{const n=put();return n&&NEST[n][2]===k?(SLOW[k]?.75:k==='health'?1.5:1):1;},house:()=>{const n=put(),w={3:296,5:262,6:290}[n]||236;return n?nestPic(n,180-w/2+(w>240?-8:0),316,w,230):'';},NEST,best,gift,
 shop:(who,o)=>{const N=NEST[BOOK];if(!N||own(BOOK))return [];return [[`倉鼠小窩：${N[0]} 💰${N[1]}\n${N[3]}`,()=>{if(save.gold<N[1])return say([[who,'錢不夠喔。']],null,()=>interact(o));save.gold-=N[1];(save.hamGear=save.hamGear||{})[BOOK]=1;if(!put())save.hamNest=BOOK;store();hud();SFX.chest();say([[who,N[4]],['系統',`買到${N[0]}了！在「冒險手冊 → 倉鼠」打開籠子，就能換小窩。`]],null,()=>interact(o));}]];}};
})();
