'use strict';
// ---------- 畫面切換
const SCR=['home','map','vs','gym','look','ach','set','res'],coinI='<img src="a/item_coin.webp" alt="金幣">',money=()=>`<div class="money">${coinI}<span class="cn">${save.coin}</span></div>`;
const backB=(to='home')=>`<button class="rb" data-go="${to}" aria-label="返回"><svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>`;
const top_=(t,to)=>`<div class="top">${backB(to)}<h2>${t}</h2>${money()}</div>`;
const starN=i=>{const s=save.star[i]||0;return(s&1)+(s>>1&1)+(s>>2&1)},won=i=>(save.star[i]||0)&1,stars=()=>FO.reduce((a,_,i)=>a+starN(i),0),prog=()=>{let i=0;while(i<FO.length&&won(i))i++;return i};
const st3=n=>`<span class="st" aria-label="${n} 顆星">${[0,1,2].map(k=>k<n?'★':'<i>★</i>').join('')}</span>`;
function show(s){scr=s;for(const k of SCR)$(k).hidden=k!=s;$('pz').hidden=s!='pause';const p=s=='play'||s=='pause';$('hud').hidden=$('tools').hidden=$('pad').hidden=!p;$('skip').hidden=!(p&&G&&G.tut>=0);if(!p){tip();hint()}if(s!='play'&&s!='pause'&&s!='home'&&$(s))$(s).scrollTop=0;size()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){sfx.ui();({home,map,gym,look,ach,set:sett})[b.dataset.go]()}});
let toastT=0;const tq=[];function toast(h){tq.push(h);if(tq.length==1)tnext()}
function tnext(){if(!tq.length){$('toast').hidden=true;return}const t=$('toast');t.hidden=true;void t.offsetWidth;t.innerHTML=tq[0];t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{tq.shift();tnext()},2300)}
function pay(n){save.coin+=n;for(const e of document.querySelectorAll('.cn'))e.textContent=save.coin}
function award(k){const a=ACH.find(x=>x[0]==k);if(!a||save.ach[k])return;save.ach[k]=1;pay(a[3]);store();toast(`成就達成：${a[1]}　+${a[3]} 金幣`);sfx.star(2)}
// ---------- 比賽中的資訊列
let hk='';
function hud(full){if(!G||scr!='play')return;const a=cl(A.hp/A.max),b=cl(B.hp/B.max),tr=G.mode=='train';for(const e of $('b1').children)e.style.transform=`scaleX(${a})`;for(const e of $('b2').children)e.style.transform=`scaleX(${b})`;$('b1').classList.toggle('low',a<.3);$('b1').style.visibility=$('b2').style.visibility=tr?'hidden':'';
 $('clock').textContent=Math.ceil(G.time);const k=[tr?G.score:0,G.life,B.o.n,full].join();if(k!=hk){hk=k;$('n1').innerHTML=tr?'分數 '+G.score:ME.n;const L=B.o.lives||1;$('n2').innerHTML=B.o.n+(L>1?[...Array(L)].map((_,i)=>`<i class="${i<L-G.life+1?'':'x'}"></i>`).join(''):'')}
 const e=G.en|0,s=$('sp');s.children[0].style.transform=`scaleX(${e/100})`;s.children[1].textContent=e>=100?ULT[save.ult].n+'！按這裡':'能量 '+e+'%';s.classList.toggle('full',e>=100)}
// ---------- 主選單
function home(){G=null;calm();dress();const i=Math.min(prog(),FO.length-1);A=F(ME,1,100);B=F(FO[i],-1,100);A.p=pose(A);B.p=pose(B);show('home');menu();hush();music('home')}
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function daily(){let h=7;for(const ch of dayKey())h=(h*31+ch.charCodeAt(0))%99991;const n=Math.max(3,prog());return{i:h%Math.min(n,FO.length),m:DAY[(h>>3)%DAY.length]}}
function menu(){pay(0);const p=prog(),c=p>=FO.length;$('nx').innerHTML=c?`全部通關<br>${stars()} / ${FO.length*3} 星`:`${CH[FO[p].ch].n}<br>對手：${FO[p].n}`;const lk=p<3;
 for(const[k,t]of[['daily',save.day==dayKey()?'今天完成了':'+150 金幣'],['endless',save.run?'最佳 '+save.run+' 連勝':'能贏幾場？']]){$(k).disabled=lk;$(k).lastElementChild.textContent=lk?'完成第一章開放':t}
 $('train').lastElementChild.textContent=save.best?'最高 '+save.best:'45 秒';
 const can=STAT.some(s=>lv(s.k)<MAXL&&save.coin>=COST(lv(s.k)));$('tGym').querySelector('.dot')?.remove();if(can)$('tGym').insertAdjacentHTML('beforeend','<i class="dot"></i>');$('mute').classList.toggle('off',save.mute)}
// ---------- 關卡地圖
function map(){const p=prog();$('map').innerHTML=top_('生涯挑戰')+CH.map((h,k)=>{const L=FO.map((f,i)=>[f,i]).filter(x=>x[0].ch==k),op=L[0][1]<=p;return`<section class="chap" id="ch${k}"><header style="${h.img?`background-image:url(a/${h.img}.webp)`:'background:linear-gradient(#8a90a0,#c98a3c)'}${op?'':';filter:grayscale(1) brightness(.6)'}"><h3>第${'一二三四五'[k]}章　${h.n}</h3><p>${op?h.s:'先完成第'+'一二三四五'[k-1]+'章'}</p></header><div class="nodes">${L.map(([f,i])=>`<button class="node ${i==p?'nx':''}" id="nd${i}" ${i>p?'disabled':''}><img src="${face(f)}" alt=""><span>${i>p?'？？？':f.n}</span>${i>p?'':st3(starN(i))}</button>`).join('')}</div></section>`}).join('');
 FO.forEach((f,i)=>$('nd'+i).onclick=()=>{sfx.ui();vs('career',i)});show('map');const t=$('ch'+Math.min(4,FO[Math.min(p,14)].ch));t&&t.scrollIntoView({block:'center'})}
// ---------- 對戰卡
let ease=false;
function ultSeg(){return`<div class="seg" role="group" aria-label="大絕招">${Object.entries(ULT).map(([k,u])=>{const ok=u.un<0||won(u.un);return`<button data-u="${k}" aria-pressed="${save.ult==k}" ${ok?'':'disabled'}>${ok?u.n:'？<br>第'+'一二三四五'[FO[u.un].ch]+'章後'}</button>`}).join('')}</div><p id="us" style="font-size:14px;font-weight:500;padding-top:6px">${ULT[save.ult].s}</p>`}
function vs(mode,i,x={}){const o=FO[i],s=save.star[i]||0,car=mode=='career',bgi=typeof o.bg=='string'?`linear-gradient(#17141d55,#17141d 78%),url(a/${o.bg}.webp)`:`linear-gradient(${['#6b7080','#4a1f8a','#8a1018'][o.bg]},#17141d 60%)`,n=car?NEW[i]:null,fl=save.fail[i]||0;if(!car||fl<2)ease=false;
 $('vs').style.backgroundImage=bgi;$('vs').innerHTML=`<div class="top" style="background:none">${backB(car?'map':'home')}<h2>${car?CH[o.ch].n:'每日挑戰'}</h2>${money()}</div><div class="duel"><div class="l"><img src="${face(ME)}" alt=""><span>${ME.n}</span></div><b>VS</b><div class="r"><img src="${face(o,'mad')}" alt="" style="transform:scaleX(-1)"><span>${o.n}</span></div></div><div class="box say">「${o.say}」<p style="font-size:14px;font-weight:500">${o.s}</p></div>${x.mod?`<div class="box"><h3>今天的規則</h3><div class="ln"><b style="background:#1f6fe0">${x.mn[1]}</b>${x.mn[2]}</div></div>`:''}${n?`<div class="box"><h3>新招式</h3>${n.map(k=>`<div class="ln"><b style="background:${KIND[k][1]}">${KIND[k][0]}</b>${KIND[k][4]}</div>`).join('')}</div>`:''}${car?`<div class="box"><h3>三星目標</h3>${['打贏比賽','剩餘體力 50% 以上',OBJ[o.obj[0]](o.obj[1])].map((t,k)=>`<div class="ln"><span class="s ${s>>k&1?'y':''}">★</span>${t}</div>`).join('')}</div>`:''}<div class="box"><h3>帶哪個大絕招？</h3>${ultSeg()}</div>${car&&fl>1?`<button class="go d" id="ez" aria-pressed="${ease}"><span>放慢對手</span><small>${ease?'已開啟':'卡關時可以開'}</small></button>`:''}<button class="go y c" id="fight" style="font-size:24px;min-height:64px">開打</button>`;
 $('vs').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{save.ult=b.dataset.u;store();sfx.ui();$('vs').querySelectorAll('[data-u]').forEach(q=>q.setAttribute('aria-pressed',q==b));$('us').textContent=ULT[save.ult].s});
 if($('ez'))$('ez').onclick=()=>{ease=!ease;sfx.ui();vs(mode,i,x)};$('fight').onclick=()=>start(mode,i,{...x,mn:0,ease});show('vs')}
// ---------- 升級、外觀、成就、設定
function gym(){$('gym').innerHTML=top_('升級')+STAT.map(s=>{const l=lv(s.k),m=l>=MAXL;return`<div class="card"><img src="a/${s.i}.webp" alt=""><div><h3>${s.n}　Lv.${l}</h3><p>${s.s(l)}${m?'':' → '+s.s(l+1).replace(/^\D*/,'')}</p></div><button class="go ${m?'d':'y'}" data-s="${s.k}" ${m||save.coin<COST(l)?'disabled':''}>${m?'滿級':COST(l)+' 金幣'}</button><div class="pip">${[...Array(MAXL)].map((_,i)=>`<i class="${i<l?'y':''}"></i>`).join('')}</div></div>`}).join('')+`<div class="box" style="background:var(--pan)"><h3>大絕招</h3>${ultSeg()}</div><p style="font-size:14px;font-weight:500">打贏比賽、拿新的星星、完成成就都會給金幣。遊戲沒有廣告，也沒有要花錢的東西。</p>`;
 $('gym').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k=b.dataset.s,p=COST(lv(k));if(save.coin<p||lv(k)>=MAXL)return;save.coin-=p;save.st[k]++;store();sfx.star(1);const y=$('gym').scrollTop;gym();$('gym').scrollTop=y});
 $('gym').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{save.ult=b.dataset.u;store();sfx.ui();const y=$('gym').scrollTop;gym();$('gym').scrollTop=y});show('gym')}
function look(){dress();const ss=stars();$('look').innerHTML=top_('外觀')+`<h3>頭盔</h3><div class="grid">${LOOK.map((l,i)=>{const h=save.own.includes(i);return`<button class="it ${h?'':'lk'}" data-l="${i}" aria-pressed="${save.look==i}"><img src="${face({...ME,...l,deco:l.deco})}" alt=""><span>${l.n}</span><span>${save.look==i?'使用中':h?'換上':l.star?l.star+' 顆星':l.c+' 金幣'}</span></button>`}).join('')}</div><h3>拳頭光軌</h3><div class="grid">${TRAIL.map((t,i)=>{const h=save.town.includes(i);return`<button class="it" data-t="${i}" aria-pressed="${save.trail==i}"><i class="sw" style="background:${t.c?`linear-gradient(90deg,${t.c})`:'linear-gradient(90deg,#f33,#fb0,#3d6,#3bf,#a4f)'}"></i><span>${t.n}</span><span>${save.trail==i?'使用中':h?'換上':t.p+' 金幣'}</span></button>`}).join('')}</div>`;
 const pick=(own,i,p,key,need)=>{if(!save[own].includes(i)){if(need?ss<need:save.coin<p){sfx.no();toast(need?`再拿 ${need-ss} 顆星就能換`:`還差 ${p-save.coin} 金幣`);return}if(!need)save.coin-=p;save[own].push(i);sfx.star(2)}else sfx.ui();save[key]=i;store();const y=$('look').scrollTop;look();$('look').scrollTop=y};
 $('look').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const i=+b.dataset.l;pick('own',i,LOOK[i].c,'look',LOOK[i].star)});$('look').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const i=+b.dataset.t;pick('town',i,TRAIL[i].p,'trail')});show('look')}
function ach(){$('ach').innerHTML=top_('成就')+`<p>${Object.keys(save.ach).length} / ${ACH.length} 完成，共 ${stars()} 顆星</p>`+ACH.map(a=>`<div class="ach ${save.ach[a[0]]?'':'no'}"><img src="a/${save.ach[a[0]]?'crown':'crown'}.webp" alt=""><div><b>${a[1]}</b><p>${a[2]}</p></div><span>${save.ach[a[0]]?'完成':'+'+a[3]}</span></div>`).join('');show('ach')}
let wipe=0;
function sett(){const T=[['music','音樂'],['mute','全部靜音'],['soft','柔和特效（關掉閃光和震動畫面）'],['tap','點畫面也能出拳'],['vib','手機震動']];$('set').innerHTML=top_('設定')+T.map(([k,n])=>`<button class="go d" data-k="${k}" aria-pressed="${!!save[k]}"><span>${n}</span><small>${save[k]?'開':'關'}</small></button>`).join('')+`<div class="box" style="background:var(--pan)"><h3>怎麼看招</h3>${['high','low','smash','stance','feint'].map(k=>`<div class="ln"><b style="background:${KIND[k][1]}">${KIND[k][0]}</b>${KIND[k][4]}</div>`).join('')}<h3 style="padding-top:8px">點畫面操作</h3><div class="ln">點左半邊刺拳，點右半邊重拳，往下滑蹲下，往左或往上滑後閃。</div><h3 style="padding-top:8px">電腦鍵盤</h3><div class="ln">A 蹲下、S 後閃、J 刺拳、K 重拳、空白鍵大絕招、P 暫停</div></div><button class="go d" id="retut">重看新手教學</button><button class="go d" id="wipe"><span>清除所有進度</span><small>${wipe?'再按一次就清除，不能復原':''}</small></button><p style="font-size:14px;font-weight:500;text-align:center">製作：辛巴王　進度存在這支裝置裡</p>`;
 $('set').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;save[k]=!save[k];store();sfx.ui();if(k=='music'){au();cut();want='';if(save.music)music('home');else want='home'}vol(1,.02);const y=$('set').scrollTop;sett();$('set').scrollTop=y});
 $('retut').onclick=()=>{save.tut=0;save.seen={};store();start('career',0)};$('wipe').onclick=()=>{if(!wipe){wipe=1;const y=$('set').scrollTop;sett();$('set').scrollTop=y;return}wipe=0;save={...JSON.parse(JSON.stringify(FRESH)),music:save.music,mute:save.mute,soft:save.soft};store();toast('已經清除，重新開始');home()};show('set')}
// ---------- 結算
function objOk(o){const[k,n]=o.obj;return k=='dodge'?G.dodge>=n:k=='combo'?G.max>=n:k=='counter'?G.counter>=n:k=='perfect'?G.perfect>=n:k=='hp'?A.hp/A.max>=n/100:k=='read'?G.read>=n:k=='time'?G.all<=n:!G.down}
function result(){const w=G.win,m=G.mode,i=G.i,o=FO[i],nxB=$('next'),x=G.x;let rt,rm,got=[],n=0,sh=false,nb=0;const p0=prog();
 if(m=='train'){const nb=G.score>save.best;save.best=Math.max(save.best,G.score);const gr=G.score>=9000?'S':G.score>=6000?'A':G.score>=3000?'B':'C';rt='評價 '+gr;rm=nb?'刷新最高分！':'最高分 '+save.best;n=Math.min(60,G.score/150|0);nxB.textContent='再練一次';nxB.onclick=()=>start('train')}
 else if(m=='endless'){const k=x.n+(w?1:0);if(w){rt=k+' 連勝！';rm='體力回復兩成，繼續挑戰下一位';n=12+x.n*3;nxB.textContent='下一位';const hp=Math.min(A.max,A.hp+A.max*.2),lim=Math.max(3,prog());let j;do j=R()*Math.min(lim,15)|0;while(j==i);nxB.onclick=()=>start('endless',j,{n:k,hp})}else{rt='挑戰結束';rm=`連勝 ${k} 場${k>save.run?'，新紀錄！':'，最佳 '+save.run+' 場'}`;nxB.textContent='重新挑戰';nxB.onclick=endless}save.run=Math.max(save.run,k);if(k>=8)award('e8')}
 else{sh=m=='career';if(w){const s0=save.star[i]||0,s=1|(A.hp/A.max>=.5?2:0)|(objOk(o)?4:0);
   if(m=='career'){nb=s;const fresh=s&~s0,ns=(fresh&1)+(fresh>>1&1)+(fresh>>2&1);save.star[i]=s0|s;save.fail[i]=0;n=s0&1?25+i*4:70+i*14;if(ns)n+=ns*30;rt=i==14?'新拳王！':'勝利！';rm=s==7&&s0!=7?'三星全拿，打得漂亮！':s0&1?'打敗了'+o.n:'擊敗'+o.n+'！';
    for(const k in ULT)if(ULT[k].un==i&&!(s0&1))got.push('新的大絕招：'+ULT[k].n);if(i<14&&!(s0&1))got.push('解鎖對手：'+FO[i+1].n);if(i==2&&!(s0&1))got.push('開放每日挑戰和無盡賽');if(i%3==2)award('ch'+o.ch)}
   else{rt='挑戰成功！';rm=x.mt||'';if(save.day!=dayKey()){save.day=dayKey();n=150}else n=20}
   award('first');if(!G.hits)award('nohit');if(G.ups)award('up')}
  else{rt='再來一次';if(m=='career')save.fail[i]=(save.fail[i]||0)+1;n=10;rm=G.tout?'時間到，體力比對手少。':[`${o.n}：${o.s}。`,'紫光蹲下，橘光後閃，只有紅光能用重拳打斷。','躲過之後對手會冒星星，那時再連打。','先去升級拳力或體力，會輕鬆一點。'][(save.fail[i]||0)%4]}
  const go=w&&m=='career'&&i<14;nxB.textContent=go?'下一位：'+FO[i+1].n:w?(m=='career'?'看看生涯地圖':'回主選單'):'重新挑戰';nxB.onclick=go?()=>vs('career',i+1):w?(m=='career'?map:home):()=>m=='career'?vs('career',i):start(m,i,x)}
 if(m!='train'){if(G.max>=30)award('c30');if(G.perfect>=10)award('p10')}pay(n);if(stars()>=45)award('s45');store();
 const lost=!w&&m!='train';$('res').style.backgroundImage=lost?'linear-gradient(#17141d33,#17141d 70%),url(a/bg_rain.webp)':'linear-gradient(#17141d00 40%,#17141d 78%),url(a/bg_win.webp)';
 $('rt').textContent=rt;$('rm').textContent=rm;$('stars').style.display=sh?'':'none';if(sh)$('stars').innerHTML=[0,1,2].map(k=>`<svg viewBox="0 0 24 24" class="${nb>>k&1?'y':''}" style="animation-delay:${.35+k*.3}s"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>`).join('');
 if(sh&&w)[0,1,2].forEach(k=>nb>>k&1&&setTimeout(()=>scr=='res'&&sfx.star(k),500+k*300));
 const all=G.ok+G.miss;$('stats').innerHTML=(m=='train'?[['分數',G.score],['最高連擊',G.max],['命中率',(all?Math.round(G.ok/all*100):0)+'%']]:[['最高連擊',G.max],['完美閃避',G.perfect],['打斷重擊',G.counter]]).map(([a,b])=>`<span>${a}<b>${b}</b></span>`).join('');
 $('gain').innerHTML=`<div class="ln" style="justify-content:center;font-weight:900">${coinI.replace('<img','<img width="28" height="28"')} +${n} 金幣</div>${sh&&w&&nb<7?`<p style="font-size:14px;font-weight:500">還差：${[,'剩餘體力 50% 以上',OBJ[o.obj[0]](o.obj[1])].filter((t,k)=>k&&!(nb>>k&1)).join('、')}</p>`:''}${got.map(g=>`<p>${g}</p>`).join('')}`;
 $('retry').hidden=m=='endless'||nxB.textContent=='重新挑戰'||m=='train';$('retry').onclick=()=>start(m,i,x);$('retry').parentNode.style.gridTemplateColumns=$('retry').hidden?'1fr':'1fr 1fr';
 show('res');music('');sting(lost?'s_lose':'s_win');n>0&&setTimeout(()=>sfx.coin(),1500)}
// ---------- 按鈕
const endless=()=>start('endless',R()*Math.min(3,prog())|0,{n:0});
$('play').onclick=()=>{sfx.ui();prog()==0?vs('career',0):map()};$('daily').onclick=()=>{const d=daily();sfx.ui();vs('daily',d.i,{mod:d.m[0],mn:d.m,mt:d.m[1]+'：'+d.m[2]})};$('endless').onclick=endless;$('train').onclick=()=>start('train');
$('tGym').onclick=gym;$('tLook').onclick=look;$('tAch').onclick=ach;$('tSet').onclick=()=>{wipe=0;sett()};$('menu').onclick=$('quit').onclick=home;$('skip').onclick=()=>{G.tut=TUT.length;G.froze=0;G.tn=0};
$('again').onclick=()=>start(G.mode,G.i,G.x);
const pause=()=>{if(scr=='play'){show('pause');vol(.25)}},go=()=>{show('play');vol(1)};$('pause').onclick=pause;$('resume').onclick=go;$('mute').onclick=()=>{save.mute=!save.mute;store();$('mute').classList.toggle('off',save.mute);vol(1,.02)};
const BTN={duck:'duck',back:'back',jab:'jab',heavy:'heavy',sp:'special'};
for(const b in BTN){const e=$(b);e.addEventListener('pointerdown',v=>{v.preventDefault();e.classList.add('on');act(BTN[b])});for(const x of['pointerup','pointercancel','pointerleave'])e.addEventListener(x,()=>e.classList.remove('on'));e.addEventListener('click',v=>{if(v.detail==0)act(BTN[b])})}
// 點畫面和滑動
let pd=null;cv.addEventListener('pointerdown',e=>{if(scr!='play')return;pd=[e.clientX,e.clientY,0];if(G.phase=='down')act('jab')});
cv.addEventListener('pointermove',e=>{if(!pd||pd[2]||!save.tap)return;const dx=e.clientX-pd[0],dy=e.clientY-pd[1];if(Math.hypot(dx,dy)>28){pd[2]=1;act(dy>Math.abs(dx)?'duck':'back')}});
cv.addEventListener('pointerup',e=>{if(pd&&!pd[2]&&save.tap&&scr=='play'&&G.phase!='down')act(e.clientX-cv.getBoundingClientRect().left<W/2?'jab':'heavy');pd=null});
const KEY={KeyA:'duck',ArrowDown:'duck',KeyS:'back',ArrowLeft:'back',KeyJ:'jab',KeyK:'heavy',Space:'special'};
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code=='KeyP'||e.code=='Escape'){scr=='pause'?go():pause();return}if(scr=='play'&&KEY[e.code]){e.preventDefault();act(KEY[e.code])}});
addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();ac&&ac.suspend().catch(()=>{})}else if(ac)ac.resume().catch(()=>{})});
for(const v of['pointerup','keydown'])addEventListener(v,()=>{const f=!ac;au();if(f&&want){const w=want;want='';music(w)}},true);
const ro=new ResizeObserver(size);ro.observe($('stage'));
function boot(d){home();if(d&&d.g&&d.g.phase=='fight'&&d.g.tut<0){start(d.g.mode,d.g.i,d.g.x||{});Object.assign(G,d.g,{q:[],froze:0});A.hp=d.a;B.hp=d.b;hud(1);show('pause')}requestAnimationFrame(loop)}
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>G?{g:G,a:A.hp,b:B.hp}:{});
hot&&hot.ready?hot.ready(boot):boot(hot&&hot.data);
