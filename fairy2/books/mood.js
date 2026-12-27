// 童話勇者2：光線空氣感＋吹笛子。要在 forest.js 後面載入（要知道樹種在哪裡）。
// index.html 的 wdraw 有兩個掛鉤：MOOD.low（地面畫完、人物樹木之前：影子、雲影、排隊的老鼠）、MOOD.high（全部畫完、名字標籤之前：天色、燈光、霧、光束、螢火蟲、雨）。
// 光線：六冊都有，每座島的味道寫在 TH（冊-島；第一、六冊共用一張大地圖，用離玩家最近的關卡判斷在哪一座）。笛子只有鼠鎮島 2-4：曲子在 SONG，效果在 cast，最後是「誰教哪一首」。
(function(){
if(!BOOK)return;
const BIG=BOOK===1||BOOK===6,N=BIG?0:save.x7i||1;
let FL={on:0,notes(){}},RAT={draw(){}};   // 沒有笛子的島用空的
const OX=-WOX,Q=()=>save.quest,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,hs=(x,y,s=1)=>{const n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const TEST=(()=>{try{return localStorage.getItem('fairy2.all')==='1';}catch(e){return false;}})();
/* ================= 一、光線和空氣 ================= */
// 一天 10 分鐘，跟著現實時間：分鐘尾數 0～4 是白天、5～9 是晚上（老師 2026-12-27 決定）。SEG：[第幾秒, 天色的時刻]
const SEG=[[0,.02],[50,.18],[235,.56],[300,.72],[340,.83],[565,.955],[600,1.02]];
const realU=()=>(Date.now()/1000)%600,realT=()=>{const u=realU();let i=0;while(i<SEG.length-2&&u>=SEG[i+1][0])i++;const a=SEG[i],b=SEG[i+1];return (a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]))%1;},realN=()=>realU()>=300;
/* 每座島的味道。c：[清晨, 白天, 黃昏, 夜晚] 相乘的天色；f：同樣四段的遠方薄霧顏色；m 晨霧多少
   day 白天飄什麼、nt 夜裡飄什麼；moon 月光光柱、snow 雪地閃光、aurora 極光、stars 天邊的星星、shoot 流星、lamps 房子燈的顏色、heat 熱氣、still 永遠是這個時刻、bug 有沒有蟲叫鳥叫 */
const C0=[[255,216,196],[255,255,255],[255,204,172],[98,112,186]],F0=[[255,226,206],[226,242,255],[255,164,130],[56,70,146]];
const TB={c:C0,f:F0,m:1,day:'mote',nt:'firefly',bug:1};
const SEA={c:[[255,220,206],[255,255,255],[255,202,170],[92,112,196]],f:[[255,220,206],[214,240,255],[255,160,124],[40,66,150]],m:.6,day:'mote',nt:'star',stars:1,moon:1,bug:0},
 SAND={c:[[255,212,170],[255,250,232],[255,168,112],[84,98,186]],f:[[255,214,168],[255,236,190],[255,120,70],[44,48,124]],m:.25,day:'sand',nt:'star',stars:1,heat:1,bug:0},
 SNOW={c:[[232,226,255],[250,252,255],[255,206,214],[126,146,222]],f:[[240,226,255],[232,244,255],[255,180,200],[86,110,196]],m:.9,day:'snow',nt:'snow',snow:1,moon:1,bug:0},
 INK={c:[[232,232,240],[252,255,252],[255,206,176],[92,112,170]],f:[[240,244,248],[232,244,244],[250,180,150],[70,88,140]],m:1.7,day:'leaf',nt:'firefly',moon:1,bug:1};
const TH={
 '2-1':{c:[[255,214,214],[255,255,255],[255,186,196],[106,108,196]],f:[[255,224,232],[236,246,255],[255,156,180],[84,70,160]],m:1.4,day:'petal',pc:['#ffb8d0','#fff','#ffe08a']},
 '2-2':{c:[[226,232,240],[255,255,255],[255,210,176],[96,120,190]],f:[[236,244,248],[222,242,255],[255,176,140],[64,90,156]],m:2,day:'fluff',moon:1,snow:1},
 '2-3':{c:[[244,212,255],[250,244,255],[255,170,214],[112,92,196]],f:[[250,216,255],[236,226,255],[255,130,200],[90,50,160]],m:1.2,day:'dream',nt:'dream',shroom:1},
 '2-4':{},
 '2-5':{c:[[236,240,214],[250,255,244],[255,206,150],[84,120,176]],f:[[240,246,214],[224,246,226],[255,180,110],[44,96,130]],m:1.2,day:'leaf',pc:['#9ad87a','#d8e88a','#fff0b0'],moon:1},
 '3-1':{...SEA,day:'fluff'},
 '3-2':{...SEA,c:[[214,232,240],[250,255,255],[255,186,160],[78,122,190]],f:[[206,236,240],[206,242,248],[255,150,130],[30,96,140]],m:1.2,nt:'bubble',day:'bubble'},
 '3-3':{...SAND,shoot:0},
 '3-4':{...SAND,c:[[255,214,200],[255,252,240],[240,150,170],[98,86,190]],f:[[255,214,190],[255,238,206],[230,100,150],[70,40,140]],lamps:['#ff6a6a','#6ad87a','#5a9aff','#ffd35a','#d87aff'],heat:0,day:'mote',nt:'lantern'},
 '3-5':{...SAND,c:[[236,220,226],[255,252,236],[255,160,120],[88,108,206]],moon:1,shoot:1},
 '3-6':{...SAND,c:[[255,216,160],[255,244,214],[255,150,86],[84,120,160]],f:[[255,220,160],[255,228,170],[240,110,50],[30,90,110]],day:'gold',nt:'gold',shoot:0},
 '4-1':{c:[[255,218,214],[255,252,246],[255,180,170],[104,98,184]],f:[[255,226,226],[246,240,255],[255,146,160],[80,60,150]],day:'sugar',nt:'sugar',shroom:1,m:1.3},
 '4-2':{c:[[220,240,214],[248,255,244],[250,210,150],[78,122,160]],f:[[224,244,220],[220,244,226],[240,190,110],[40,100,110]],m:2,shroom:1},
 '4-3':{c:[[255,220,186],[255,252,240],[255,178,120],[104,104,176]],f:[[255,230,196],[255,244,224],[255,140,80],[74,60,130]],day:'leaf',pc:['#e8602a','#f0a83a','#c8382a']},
 '4-4':{...SNOW,aurora:1},
 '4-5':{c:[[250,220,196],[255,253,244],[255,192,140],[96,102,176]],f:[[250,232,214],[240,240,246],[255,160,110],[64,64,136]],nt:'elf',m:1.3},
 '4-6':{c:[[255,222,190],[255,252,238],[255,172,110],[100,104,182]],f:[[255,232,200],[250,242,226],[255,130,70],[72,62,140]],day:'leaf',pc:['#e88a2a','#f0c03a','#b8482a'],lamps:['#ffd35a','#ff8a5a','#7ad0ff','#ffd35a'],nt:'lantern'},
 '5-1':{c:[[255,220,214],[255,255,252],[255,196,176],[98,116,190]],f:[[255,232,232],[230,246,250],[255,170,160],[62,80,150]],m:1.5,day:'petal',pc:['#ffb0c4','#ffd8e2','#fff'],moon:1},
 '5-2':{...INK},
 '5-3':{c:[[255,226,190],[255,253,240],[255,184,112],[100,108,178]],f:[[255,236,206],[250,246,226],[255,150,70],[70,66,136]],day:'fluff',lamps:['#ff7a4a','#ffb04a'],nt:'firefly'},
 '5-4':{...INK,c:[[232,226,244],[250,250,255],[244,176,190],[96,96,196]],f:[[232,226,246],[228,232,250],[230,130,170],[70,54,160]],m:1,day:'mote',lamps:['#ff7a4a','#ffb04a'],nt:'lantern'},
 '5-5':{...SNOW,m:1.4},
 '5-6':{c:[[255,196,160],[255,236,214],[255,146,96],[214,126,116]],f:[[255,180,130],[255,206,160],[255,96,40],[150,30,30]],m:.3,day:'ember',nt:'ember',heat:1,bug:0,lamps:['#ff7a3a'],cool:{c:C0,f:F0,m:1,day:'mote',nt:'firefly',heat:0,bug:1}},
 '5-7':{c:[[142,156,226],[142,156,226],[142,156,226],[142,156,226]],f:[[70,80,170],[70,80,170],[70,80,170],[70,80,170]],m:.8,day:'osman',nt:'osman',moon:1,stars:1,shoot:1,snow:1,bug:0,still:.88},
 // 第一、六冊的大地圖：a 開頭是舊島（依章），j 開頭是日本童話的島
 a0:{},a1:{day:'fluff',c:[[255,220,196],[255,254,244],[255,196,146],[100,108,182]]},a2:{c:[[236,232,250],[255,255,255],[255,204,190],[100,116,196]],f:[[246,244,255],[232,242,255],[255,176,170],[70,86,170]],m:1.8,day:'fluff',moon:1},a3:{...SEA},a4:{},
 nm:{c:[[250,232,240],[255,255,255],[255,255,255],[255,255,255]],f:[[220,220,255],[220,220,255],[80,80,160],[30,34,100]],nt:'lantern',market:1},
 j0:{day:'leaf',pc:['#d8482a','#f0953a','#c8302a'],c:[[255,222,196],[255,252,242],[255,176,130],[100,104,180]],lamps:['#ffb04a','#ff8a4a']},j1:{...SEA},j2:{...SNOW,day:'',nt:''},j3:{c:[[255,222,222],[255,255,255],[255,190,190],[106,108,190]],f:[[255,230,236],[240,244,255],[255,164,176],[84,72,156]],day:'',lamps:['#ffb04a','#ff8ab0']},
 j4:{c:[[250,206,190],[255,244,234],[255,150,120],[150,96,130]],f:[[240,190,180],[240,214,206],[240,90,60],[110,30,60]],m:.5,day:'ember',nt:'ember',bug:0,lamps:['#ff7a3a']}};
for(const k in TH)TH[k]={...TB,...TH[k]};
const mixc=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
/* 一天的顏色：[時刻, 天色, 薄霧色, 薄霧濃度] */
const keyOf=t=>t.K||(t.K=(()=>{const [a,d,k0,n]=t.c,k=mixc(k0,[255,250,240],.36),[A,D,U,M]=t.f;return[[0,a,A,.62],[.09,mixc(a,d,.65),mixc(A,D,.55),.46],[.18,d,D,.3],[.5,d,D,.28],[.6,mixc(d,k,.45),mixc(D,U,.55),.42],[.69,k,U,.55],[.77,mixc(k,n,.68),mixc(U,M,.66),.44],[.83,n,M,.4],[.95,n,M,.42],[1,a,A,.62]];})());
let th=TH[BOOK+'-'+N]||TH.a0,rkT=0,rk='';
/* 大地圖：離玩家最近的關卡是第幾章，就是哪一座島；日本童話的島有現成的判斷 */
const region=()=>{const j=typeof j9WorldIsle==='function'?j9WorldIsle():-1;if(j>=0)return'j'+j;if(typeof isle5==='function'&&isle5()&&P0.y>26&&P0.x>=36&&P0.y<46)return'nm';let b=1e9,k=0;for(let i=0;i<25&&i<BATTLE.length;i++){const d=Math.hypot(BATTLE[i][0]-P0.x,BATTLE[i][1]-P0.y);if(d<b){b=d;k=i<6?0:Math.floor((i-1)/5);}}return'a'+Math.min(4,k);};
const pick=now=>{if(BIG){if(now-rkT>500){rkT=now;rk=region();}th=TH[rk]||TH.a0;}else if(th.cool&&cleared(5))th=TH[BOOK+'-'+N]={...TB,...th.cool};};
let T=realT(),hold=null,force=null,fly=null,lastT=0,rain=0,rainA=0,bow=0,slow=0,HIDE=0;
const sky=t=>{const KEY=keyOf(th);let i=0;while(i<KEY.length-2&&t>=KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],u=cl((t-a[0])/(b[0]-a[0])),m=(p,q)=>p.map((v,j)=>Math.round(lerp(v,q[j],u)));return{c:m(a[1],b[1]),f:m(a[2],b[2]),fa:lerp(a[3],b[3],u)};};
const nightOf=t=>t<.04?1-t/.04*.9:t<.09?.1*(1-(t-.04)/.05):t<.68?0:t<.83?(t-.68)/.15:t<.955?1:1-(t-.955)/.045*.0;
const isNight=()=>T>=.72||T<.02,isDay=()=>!isNight();
/* 先畫好的光點、霧、光束，畫面上只是貼圖，手機比較省 */
const dot=(r,g,b,p=1)=>{const c=mk(64,64),x=c.getContext('2d'),e=x.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,`rgba(${r},${g},${b},1)`);e.addColorStop(.28*p,`rgba(${r},${g},${b},.45)`);e.addColorStop(1,`rgba(${r},${g},${b},0)`);x.fillStyle=e;x.fillRect(0,0,64,64);return c;};
const WARM=dot(255,196,110),FIREFLY=dot(214,255,120,.6),MOTE=dot(255,240,200,.7),LAMP=dot(255,214,150,2.2),GLINT=dot(255,255,255,.5);
const FOGS=(()=>{const c=mk(256,128),x=c.getContext('2d');for(let i=0;i<16;i++){const a=50+hs(i,1)*156,b=44+hs(i,2)*40,r=26+hs(i,3)*20,e=x.createRadialGradient(a,b,0,a,b,r);e.addColorStop(0,'rgba(255,255,255,.26)');e.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=e;x.fillRect(0,0,256,128);}return c;})();
const CLOUD=(()=>{const c=mk(256,140),x=c.getContext('2d');for(let i=0;i<14;i++){const a=56+hs(i,5)*144,b=46+hs(i,6)*48,r=30+hs(i,7)*22,e=x.createRadialGradient(a,b,0,a,b,r);e.addColorStop(0,'rgba(30,40,80,.4)');e.addColorStop(1,'rgba(30,40,80,0)');x.fillStyle=e;x.fillRect(0,0,256,140);}return c;})();
const SHAFT=(()=>{const c=mk(160,220),x=c.getContext('2d');[[18,26,.5],[52,16,.85],[78,34,.6],[118,14,.45]].forEach(([a,w,k])=>{for(let i=0;i<w;i++){const e=x.createLinearGradient(0,0,0,220);const v=Math.sin(Math.PI*(i+.5)/w)*k*.72;e.addColorStop(0,'rgba(255,244,205,0)');e.addColorStop(.18,`rgba(255,244,205,${v})`);e.addColorStop(.6,`rgba(255,240,195,${v*.6})`);e.addColorStop(1,'rgba(255,240,195,0)');x.fillStyle=e;x.fillRect(a+i,0,1.2,220);}});return c;})();
/* 島上的東西：樹、水邊、房子（以後才會亮燈） */
const TREES=[],SHORE=[],SPOTS=[];
WMAP.forEach((r,y)=>[...r].forEach((c,x)=>{if('TSA'.includes(c))TREES.push([x+OX,y]);else if(c==='~'&&x>1&&y>1&&x<WW-2&&[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>(WMAP[y+b]||'')[x+a]&&(WMAP[y+b]||'')[x+a]!=='~')&&hs(x,y)<.6)SHORE.push([x+OX,y]);}));
const SH=[];TREES.map(t=>[hs(t[0],t[1],3),t]).sort((a,b)=>a[0]-b[0]).forEach(([,t])=>{if(!SH.some(q=>Math.hypot(q[0]-t[0],q[1]-t[1])<5.5))SH.push(t);});   // 光束彼此隔開，才不會疊成一片白
const SH0=0,FF=TREES.filter(([x,y])=>hs(x,y,4)<.6);
const vis=(sx,sy,W,H,m)=>sx>-m&&sx<W+m&&sy>-m&&sy<H+m;
let LC=null,sm=null;
/* 每座島自己的光 */
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),LMP={},lampOf=k=>{const L=th.lamps;if(!L)return[LAMP,WARM];const c=L[k%L.length];return LMP[c]||(LMP[c]=[dot(...rgb(c).map(v=>Math.round(v*.8+50)),2.2),dot(...rgb(c),1)]);};
const SHC=['#5af0e0','#ff8ad8','#a8ff7a'].map(c=>[dot(...rgb(c),2),dot(...rgb(c),1)]),MOONL=dot(150,180,255,3),ROUND=dot(255,150,60,1.4),
 SHRM=window.X7TK?TREES.filter(([x,y])=>/mush|shroom/i.test((X7TK.get(x+','+y)||{}).k||'')).map(([x,y])=>[x,y,Math.floor(hs(x,y,12)*3)]):[],
 SNOWS=[];WMAP.forEach((r,y)=>[...r].forEach((c,x)=>{if((BOOK===5&&N===7?'.fg-'.includes(c):c==='w')&&hs(x,y,14)<.5)SNOWS.push([x+OX,y]);}));
const MSHAFT=(()=>{const c=mk(160,220),x=c.getContext('2d');x.drawImage(SHAFT,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(150,190,255,.85)';x.fillRect(0,0,160,220);return c;})();
const AUR=['80,255,190','120,190,255','190,120,255'].map(q=>{const c=mk(4,128),x=c.getContext('2d'),e=x.createLinearGradient(0,0,0,128);e.addColorStop(0,`rgba(${q},0)`);e.addColorStop(.55,`rgba(${q},.5)`);e.addColorStop(.82,`rgba(${q},.9)`);e.addColorStop(1,`rgba(${q},0)`);x.fillStyle=e;x.fillRect(0,0,4,128);return c;});
function aurora(now,W,H,n){ctx.globalCompositeOperation='screen';const w=Math.max(10,W/42);AUR.forEach((im,j)=>{for(let x=-w;x<W+w;x+=w){const u=x/W,y=H*(.1+j*.055)+Math.sin(u*5+now*.00022*(1+j*.4)+j*2)*H*.05,hh=H*(.24+.08*Math.sin(u*9-now*.0003+j));ctx.globalAlpha=n*(.36+.2*Math.sin(u*13+now*.0006+j*3));ctx.drawImage(im,x,y,w+1,hh);}});ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
function heat(now,W,H,h,a){ctx.strokeStyle='#fff4d8';ctx.lineWidth=h*.3;ctx.lineCap='round';for(let i=0;i<7;i++){const p=(now*.00009+hs(i,71))%1,y=H*(1-p*.9),x0=((hs(i,72)*W*1.4+camw[0]*.8)%(W*1.4)+W*1.4)%(W*1.4)-W*.2;ctx.globalAlpha=.09*a*Math.sin(p*Math.PI);ctx.beginPath();for(let k=0;k<=8;k++){const x=x0+k*h*.6,q=y+Math.sin(k*.9+now*.003+i)*h*.16;k?ctx.lineTo(x,q):ctx.moveTo(x,q);}ctx.stroke();}ctx.globalAlpha=1;}
/* 夜空：天邊的星星、流星、月光光柱、慢慢升起的燈籠 */
function nightSky(now,W,H,h,v,n,lite){if(th.aurora&&!lite)aurora(now,W,H,n);ctx.globalCompositeOperation='lighter';
 if(th.moon&&!lite){let k=0;for(const [x,y] of SH){const [cx,cy]=wpos(x,y);if(!vis(cx,cy,W,H,h*2)||!fogSeen(x,y))continue;if(++k>5)break;const w=h*3.4,hh=h*5.4;ctx.save();ctx.translate(cx,cy+v*.5);ctx.transform(1,0,.3,1,0,0);ctx.globalAlpha=n*(.42+.12*Math.sin(now*.0005+x+y));ctx.drawImage(MSHAFT,-w/2,-hh,w,hh);ctx.restore();}}
 if(th.stars||th.aurora)for(let i=0;i<46;i++){const y=hs(i,81)**1.6*H*(th.still?.95:.42),z=2.4+hs(i,82)*4.2;ctx.globalAlpha=n*(.45+.45*Math.sin(now*.0012*(1+hs(i,83))+i*3))*(th.still?.8:1-y/H*1.6);if(ctx.globalAlpha>.02)ctx.drawImage(GLINT,hs(i,84)*W-z,y-z,z*2,z*2);}
 if(th.shoot){const q=now%9000/900,i=Math.floor(now/9000);if(q<1){const x=W*(.25+hs(i,85)*.7),y=H*(.04+hs(i,86)*.16),L=h*3.4,X=x-q*h*6,Y=y+q*h*2.6,g=ctx.createLinearGradient(X,Y,X+L,Y-L*.43);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(180,210,255,0)');ctx.globalAlpha=n*Math.sin(q*Math.PI);ctx.strokeStyle=g;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+L,Y-L*.43);ctx.stroke();}}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
/* 雪地（和月宮的地面）一閃一閃 */
function sparkle(now,W,H,h,n){ctx.globalCompositeOperation='lighter';let k=0;for(const [x,y] of SNOWS){const [cx,cy]=wpos(x,y);if(!vis(cx,cy,W,H,h)||!fogSeen(x,y))continue;if(++k>80)break;const s=Math.sin(now*.0011*(1+hs(x,y,15))+hs(x,y,16)*60);if(s<.7)continue;const z=h*.55*(s-.7)/.3*(.5+hs(x,y,17)*.5);ctx.globalAlpha=.75;const X=cx+(hs(x,y,18)-.5)*h,Y=cy+(hs(x,y,19)-.5)*h*.5;ctx.drawImage(GLINT,X-z*1.5,Y-z*.12,z*3,z*.24);ctx.drawImage(GLINT,X-z*.12,Y-z,z*.24,z*2);}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
/* 空中飄的東西。每一種：數量、往右、往下、大小、怎麼畫 */
const DR={petal:[20,-16,24,5],leaf:[16,-22,26,6],fluff:[16,14,-6,5],snow:[46,-10,34,3.4],sugar:[22,-5,16,3.6],osman:[18,-7,14,3.4],sand:[26,260,6,1],gold:[26,10,-10,5],ember:[30,9,-34,5],bubble:[16,4,-22,7],dream:[22,5,-9,9],star:[14,3,-3,5],lantern:[9,5,-12,11]};
const DCOL={petal:['#ffc2d6','#ffe0ea','#fff'],leaf:['#e8902a','#c8502a','#f0c04a'],osman:['#ffd34a','#ffe890','#ffb83a'],sugar:['#fff','#ffd0e4','#d0ecff'],snow:['#fff']},DIM={},dimOf=c=>DIM[c]||(DIM[c]=dot(...rgb(c),1));
function drift(k,now,W,H,h,n,lite){const D=DR[k];if(!D)return;const t=now/1000,m=Math.round(D[0]*(lite?.5:1)*Math.min(1.6,Math.max(1,W/700))),wr=(a,b)=>(a%b+b)%b,col=(k==='petal'||k==='leaf')&&th.pc||DCOL[k];ctx.save();if(!col&&k!=='sand')ctx.globalCompositeOperation='lighter';
 for(let i=0;i<m;i++){const q=.6+hs(i,91)*.9,x=wr(hs(i,92)*W*1.4+(D[1]*q+Math.sin(t*.5+i)*8)*t*(k==='sand'?1:1)+camw[0]*.9,W+80)-40+Math.sin(t*.9+i*2)*12,y=wr(hs(i,93)*H*1.4+D[2]*q*t+camw[1]*.9,H+80)-40,z=D[3]*q;
  if(k==='sand'){ctx.globalAlpha=.2+.18*Math.sin(t*1.3+i);ctx.fillStyle='#fff0c8';ctx.fillRect(x,y,34+q*60,1.3);continue;}
  if(k==='petal'||k==='leaf'||k==='osman'){ctx.globalAlpha=.85;ctx.fillStyle=col[i%col.length];ctx.setTransform(dpr,0,0,dpr,0,0);ctx.translate(x,y);ctx.rotate(t*(.8+q*.5)+i);ctx.scale(1,.35+.65*Math.abs(Math.sin(t*1.6+i)));ctx.beginPath();if(k==='leaf'){ctx.moveTo(-z,0);ctx.quadraticCurveTo(0,-z*.8,z,0);ctx.quadraticCurveTo(0,z*.8,-z,0);}else ctx.ellipse(0,0,z*(k==='osman'?.55:.8),z*(k==='osman'?.55:.48),0,0,6.283);ctx.fill();ctx.setTransform(dpr,0,0,dpr,0,0);continue;}
  if(k==='snow'||k==='sugar'){ctx.globalAlpha=.85;ctx.fillStyle=col[i%col.length];ctx.beginPath();ctx.arc(x,y,z*.62,0,6.283);ctx.fill();continue;}
  const b=.5+.5*Math.sin(t*1.4*q+i*2.1);
  if(k==='fluff'){ctx.globalAlpha=.75;ctx.drawImage(GLINT,x-z*1.3,y-z*1.3,z*2.6,z*2.6);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2,y+z*1.5);ctx.stroke();continue;}
  if(k==='bubble'){ctx.globalAlpha=.55;ctx.strokeStyle='#dff6ff';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,z*.8,0,6.283);ctx.stroke();ctx.drawImage(GLINT,x-z*.6,y-z*.7,z*.6,z*.6);continue;}
  if(k==='lantern'){ctx.globalAlpha=n*.8;const g=z*3;ctx.drawImage(ROUND,x-g,y-g,g*2,g*2);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=n;ctx.fillStyle='#ffb65a';ctx.beginPath();ctx.roundRect(x-z*.55,y-z*.75,z*1.1,z*1.4,z*.35);ctx.fill();ctx.fillStyle='#fff2b8';ctx.beginPath();ctx.ellipse(x,y+z*.25,z*.3,z*.34,0,0,6.283);ctx.fill();ctx.globalCompositeOperation='lighter';continue;}
  const im=k==='ember'?dimOf(i%3?'#ff7a2a':'#ffc04a'):k==='gold'?dimOf('#ffc85a'):k==='dream'?dimOf(['#ff9ae0','#9ab8ff','#b8ffd8'][i%3]):GLINT,g=z*(k==='dream'?1.5:1);ctx.globalAlpha=(.25+.6*b)*(k==='star'?n:1);ctx.drawImage(im,x-g,y-g,g*2,g*2);}
 ctx.restore();ctx.globalAlpha=1;}
/* 夜裡的小聲音：蟲叫、清晨的鳥叫、雨聲（音量都很小） */
let nextS=0,rainN=null;
const amb=now=>{if(!AC||AC.state!=='running'||muted)return;const t=performance.now();
 if(t>nextS){nextS=t+(isNight()?1300+Math.random()*1700:6000+Math.random()*9000);if(rainA<.3&&th.bug){if(isNight()){const f=3900+Math.random()*500;for(let i=0;i<4;i++)tone(f,.05,{at:i*.075,type:'sine',vol:.014});}else if(isDay()&&!talking){const f=2100+Math.random()*700;for(let i=0;i<3;i++)tone(f*(1+i*.07),.09,{at:i*.13,to:f*1.35,type:'sine',vol:.02});}}}
 if(rainA>.02&&!rainN&&noiseBuf){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.frequency.value=2600;f.Q.value=.4;g.gain.value=0;s.connect(f).connect(g).connect(master);s.start();rainN={s,g};}
 if(rainN){rainN.g.gain.setTargetAtTime(inWorld&&!room&&!mz?rainA*.09:0,AC.currentTime,.3);if(rainA<.02&&!rain){try{rainN.s.stop(AC.currentTime+1);}catch(e){}rainN=null;}}
 if(bgmGain&&bgmNow==='village')bgmGain.gain.setTargetAtTime(FL.on?.05:.55*(1-.5*nightOf(T)),AC.currentTime,.5);};
const MOOD=window.MOOD={get T(){return T;},set T(v){force=v;if(v!=null)T=v;},real:realT,get rain(){return rain;},night:isNight,phase:()=>isNight()?'night':T>.58?'sunset':'day',get th(){return th;},TH,TREES,
 low(now,W,H,h,v,tall){
  pick(now);if(th.still)T=th.still;
  const n=nightOf(T),lite=fxLite()||slow>40;
  /* 樹影：早上和傍晚拉長，中午縮短 */
  const u=cl((T-.02)/.68),sun=T<.7?Math.sin(u*Math.PI):0,a=T<.7?.2:n*.16,len=T<.7?lerp(2,.35,sun):.7,dir=T<.7?(u<.5?1:-1):1;
  ctx.fillStyle=`rgba(36,30,72,${a*(1-rainA*.7)})`;ctx.beginPath();
  for(const [x,y] of TREES){const [cx,cy]=wpos(x,y);if(!vis(cx,cy,W,H,h*3)||!fogSeen(x,y))continue;const tk=window.X7TK&&X7TK.get(x+','+y),w=h*(tk?tk.w:1.4)*.36,L=w*(1+len),sx=cx+(tk?tk.j*h:0)+dir*L*.72,sy=cy+v*.35+L*.16;ctx.moveTo(sx+L,sy);ctx.ellipse(sx,sy,L,w*.42,dir*.2,0,6.283);}
  ctx.fill();
  if(!lite&&n<.6){ctx.globalAlpha=.5*(1-n);const S=h*13;for(let i=0;i<4;i++){const wx=((i*17+now*.00022*60)%64)-8,wy=(i*13)%36,[cx,cy]=wpos(OX+wx,wy);if(vis(cx,cy,W,H,S*.6))ctx.drawImage(CLOUD,cx-S/2,cy-S*.27,S,S*.55);}ctx.globalAlpha=1;}
  RAT.draw(now,h,v,tall);},
 high(now,W,H,h,v){
  const dt=Math.min(.2,(now-lastT)/1000||0);lastT=now;const t0=performance.now();
  if(fly){fly.p=Math.min(1,fly.p+dt/3.6);const e=fly.p*fly.p*(3-2*fly.p);T=(fly.a+fly.d*e)%1;if(fly.p>=1){const f=fly.f;fly=null;f&&f();}}
  else if(th.still)T=th.still;
  else if(force!=null)T=force;
  else{const R=realT();if(hold&&realN()===hold.n&&R>=hold.t&&R<hold.t+.2)hold=null;T=hold?hold.t:R;}   // 吹笛子換的天色，撐到現實時間也走到那裡為止
  if(rain>0&&!talking){rain-=dt;if(rain<=0){rain=0;if(isDay())bow=9;}}rainA+=((rain>0?1:0)-rainA)*Math.min(1,dt*1.6);if(rainA<.01&&!rain)rainA=0;if(bow>0)bow-=dt;
  const n=nightOf(T)*(th.market?0:1),S=sky(T),lite=fxLite()||slow>40,[px,py]=wpos(P0.dx,P0.dy);
  if(BIG){const u=Math.min(1,dt*1.5);if(!sm)sm={c:S.c,f:S.f,fa:S.fa};else{sm.c=mixc(sm.c,S.c,u);sm.f=mixc(sm.f,S.f,u);sm.fa+=(S.fa-sm.fa)*u;}S.c=sm.c.map(Math.round);S.f=sm.f.map(Math.round);S.fa=sm.fa;}
  /* 清晨和樹林的薄霧、遠方的空氣 */
  {const g=ctx.createLinearGradient(0,0,0,H*.62),f=S.f.join(',');g.addColorStop(0,`rgba(${f},${S.fa})`);g.addColorStop(.45,`rgba(${f},${S.fa*.35})`);g.addColorStop(1,`rgba(${f},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.62);}
  const mist=Math.min(.72,(T<.16?1-T/.16:n*.45+(th.m>1.5?.35:0))*th.m+rainA*.4);
  if(mist>.03&&!lite){const F=h*11;for(let i=0;i<(th.m>1.5?14:9);i++){const X=((hs(i,21)*1.6*W+now*(.006+hs(i,22)*.008)+camw[0]*.6)%(W+F)+W+F)%(W+F)-F/2,Y=((hs(i,23)*1.4*H+camw[1]*.6)%(H*1.2)+H*1.2)%(H*1.2)-H*.1;ctx.globalAlpha=mist*(.5+.3*Math.sin(now*.0004+i));ctx.drawImage(FOGS,X-F/2,Y-F*.25,F,F*.5);}ctx.globalAlpha=1;}
  /* 樹林裡的光束 */
  const beam=T<.7?cl(T/.05)*(1-cl((T-.6)/.09))*(1-rainA)*(T<.16||T>.5?1:.62):0;
  if(beam>.03&&!lite){ctx.globalCompositeOperation='screen';let k=0;for(const [x,y] of SH){const [cx,cy]=wpos(x,y);if(!vis(cx,cy,W,H,h*2)||!fogSeen(x,y))continue;if(++k>7)break;const w=h*2.9,hh=h*4.6;ctx.save();ctx.translate(cx,cy+v*.5);ctx.transform(1,0,T<.36?-.38:.38,1,0,0);ctx.globalAlpha=beam*(1-Math.min(.45,mist*.45))*(.72+.18*Math.sin(now*.0007+x*2+y));ctx.drawImage(SHAFT,-w/2,-hh,w,hh);ctx.restore();}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
  if(th.heat&&n<.5&&!lite)heat(now,W,H,h,1-n);
  /* 天色：先在小畫布調好顏色、挖出燈光，再整張乘上去 */
  const rc=rainA*.3,c=S.c.map((q,i)=>Math.round(q*(1-rc*(i===2?.6:1))));
  if(c[0]<254||c[1]<254||c[2]<250){
   if(n<.03){ctx.globalCompositeOperation='multiply';ctx.fillStyle=`rgb(${c})`;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';}
   else{const w=Math.ceil(W/5),q=Math.ceil(H/5);if(!LC||LC.width!==w||LC.height!==q)LC=mk(w,q);const x=LC.getContext('2d');x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle=`rgb(${c})`;x.fillRect(0,0,w,q);x.globalCompositeOperation='lighter';
    const L=(cx,cy,r,a,lp)=>{x.globalAlpha=cl(a*n);x.drawImage(lp||LAMP,(cx-r)/5,(cy-r*.72)/5,r*2/5,r*1.44/5);};
    L(px,py-h*.4,h*3,.8+.05*Math.sin(now*.006));
    SPOTS.length=0;for(const o of HOUSES){if(!fogSeen(o.x,o.y))continue;const [cx,cy]=wpos(o.x,o.y);if(vis(cx,cy,W,H,h*4)){const q=lampOf(o.x+o.y);L(cx,cy-h*.5,h*3.4,.85,q[0]);SPOTS.push([cx,cy,o.x,q[1]]);}}
    if(th.shroom)for(const [x0,y0,k] of SHRM){const [cx,cy]=wpos(x0,y0);if(vis(cx,cy,W,H,h*2)&&fogSeen(x0,y0)){const q=SHC[k%3];L(cx,cy-h*.6,h*1.9,.75,q[0]);SPOTS.push([cx,cy-h*.2,k,q[1],1]);}}
    if(th.moon)L(W*.5,H*.3,Math.max(W,H)*.75,.34,MOONL);
    for(const o of objects()){if(!['npc','battle','maze'].includes(o.kind)&&!(o.kind==='walker')&&o.art!=='b_note')continue;if(!fogSeen(o.x,o.y))continue;const [cx,cy]=o.kind==='walker'?wpos(o.dx,o.dy):wpos(o.x,o.y);if(vis(cx,cy,W,H,h*2))L(cx,cy-h*.3,h*(o.art==='b_note'?2.2:1.7),o.art==='b_note'?.8:.45);}
    x.globalAlpha=1;ctx.globalCompositeOperation='multiply';ctx.imageSmoothingEnabled=true;ctx.drawImage(LC,0,0,W,H);
    ctx.globalCompositeOperation='lighter';
    for(const [cx,cy,k,q,one] of SPOTS){if(one){const z=h*1.1;ctx.globalAlpha=n*(.4+.12*Math.sin(now*.0016+k));ctx.drawImage(q,cx-z,cy-h*.4-z,z*2,z*2);continue;}const f=.9+.1*Math.sin(now*.004+k);for(const [a,b,r] of [[-.42,-.35,.75],[.42,-.35,.75],[0,-1.05,.6]]){const z=h*r*X7SZ.h;ctx.globalAlpha=.5*n*f;ctx.drawImage(q||WARM,cx+a*h*X7SZ.h-z,cy+b*h*X7SZ.h-z,z*2,z*2);}}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}}
  if(n>.2)nightSky(now,W,H,h,v,n,lite);
  if(th.snow&&!lite)sparkle(now,W,H,h,n);
  /* 水面反光：黃昏金色、晚上月光 */
  {const w=cl((T-.55)/.1)*(1-cl((T-.72)/.05)),a=Math.max(w,n*.7,.25)*(1-rainA);ctx.globalCompositeOperation='lighter';let k=0;for(const [x,y] of SHORE){const [cx,cy]=wpos(x,y);if(!vis(cx,cy,W,H,h))continue;if(++k>70)break;const s=Math.sin(now*.0018+hs(x,y,8)*40);if(s<.35)continue;const z=h*.34*(s-.35);ctx.globalAlpha=a*(s-.2);ctx.drawImage(w>.3?WARM:GLINT,cx+(hs(x,y,9)-.5)*h-z*1.6,cy-z*.45,z*3.2,z*.9);}ctx.globalAlpha=1;}
  /* 螢火蟲、飄在光裡的小花粉 */
  if(n>.25&&rainA<.5&&(th.nt==='firefly'||th.nt==='elf')){const FY=th.nt==='elf'?WARM:FIREFLY;let k=0;for(const [x,y] of FF){if(!fogSeen(x,y))continue;const [cx,cy]=wpos(x,y);if(!vis(cx,cy,W,H,h*2))continue;if(++k>(lite?14:34))break;for(let j=0;j<2;j++){const s=hs(x,y,30+j)*50,b=Math.max(0,Math.sin(now*.0014+s))**1.5,X=cx+Math.sin(now*.0005+s)*h*1.5+Math.sin(now*.0013+s*2)*h*.4,Y=cy-h*.7+Math.cos(now*.0006+s*3)*h*.8,z=h*.5;ctx.globalAlpha=b*n;ctx.drawImage(FY,X-z,Y-z,z*2,z*2);ctx.globalAlpha=Math.min(1,b*1.4)*n;ctx.drawImage(GLINT,X-z*.3,Y-z*.3,z*.6,z*.6);}}}
  else if(n<=.25&&th.day==='mote'&&!lite&&rainA<.3){for(let i=0;i<22;i++){const X=((hs(i,41)*W*1.3+now*(.008+hs(i,42)*.01)+camw[0])%(W+40)+W+40)%(W+40)-20,Y=((hs(i,43)*H*1.3-now*.005+camw[1]+Math.sin(now*.001+i)*18)%(H+40)+H+40)%(H+40)-20,z=2+hs(i,44)*4;ctx.globalAlpha=(.25+.35*Math.sin(now*.0015+i*2))*(T>.5?1:.7);if(ctx.globalAlpha>0)ctx.drawImage(MOTE,X-z,Y-z,z*2,z*2);}}
  else if(rainA<.3)drift(n>.25?th.nt:th.day,now,W,H,h,n,lite);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  /* 雨和彩虹 */
  if(rainA>0){ctx.strokeStyle=`rgba(214,232,255,${.5*rainA})`;ctx.lineWidth=1.4;ctx.beginPath();const m=lite?50:110;for(let i=0;i<m;i++){const X=((hs(i,51)*W*1.2-now*.12*(1+hs(i,53)*.4))%(W+60)+W+60)%(W+60)-20,Y=(hs(i,52)*H+now*(.75+hs(i,53)*.4))%(H+60)-40,l=13+hs(i,54)*14;ctx.moveTo(X,Y);ctx.lineTo(X-l*.17,Y+l);}ctx.stroke();
   ctx.strokeStyle=`rgba(230,242,255,${.55*rainA})`;ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<26;i++){const p=(now*.0016+hs(i,61))%1,s=Math.floor(now*.0016+hs(i,61)),X=hs(i,s%97)*W,Y=hs(i,s%89+7)*H,r=p*h*.32;ctx.moveTo(X+r,Y);ctx.ellipse(X,Y,r,r*.5,0,0,6.283);}ctx.stroke();}
  if(bow>0){const a=Math.min(1,bow/2,(9-bow)/2)*.42,R=Math.max(W*.62,H*.36);ctx.globalCompositeOperation='screen';ctx.lineWidth=R*.028;['#ff4a4a','#ff9a3a','#ffe94a','#5ad86a','#4ab0ff','#5a6aff','#b05aff'].forEach((c,i)=>{ctx.globalAlpha=a;ctx.strokeStyle=c;ctx.beginPath();ctx.arc(W/2,H*.52,R-i*R*.026,Math.PI*1.03,Math.PI*1.97);ctx.stroke();});ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
  FL.notes(now,px,py,h);amb(now);
  slow=cl(slow+(performance.now()-t0>9?1:-.3),0,80);}   // 這台機器畫太慢，就自動少畫霧和光束
};
/* ================= 二、吹笛子（只有鼠鎮島） ================= */
if(BOOK+'-'+N!=='2-4')return;
const NT=[['Do',523,'#e0563a'],['Re',587,'#e8962a'],['Mi',659,'#4aa84a'],['Sol',784,'#3a8ad8'],['La',880,'#8a5ad0']];
// 曲子都是自己編的六個音；g＝吹完會怎樣
const SONG={
 am:{n:'早安曲',s:[0,2,3,4,3,4],d:'天就亮了，過幾分鐘再回到現在的時間'},
 pm:{n:'晚安曲',s:[4,3,2,3,2,0],d:'天就黑了，過幾分鐘再回到現在的時間'},
 rat:{n:'老鼠進行曲',s:[2,2,3,2,2,1],d:'老鼠會排隊跟著你走'},
 rain:{n:'下雨歌',s:[4,2,4,2,1,1],d:'下一場小雨，白天停雨後會有彩虹'},
 door:{n:'石頭歌',s:[0,3,0,3,4,2],d:'站在會發光的音符旁邊吹'},
 cart:{n:'馬車歌',s:[0,1,2,0,1,3],d:'叫馬車載你去島上別的地方'}};
const Fq=()=>(Q().fl=Q().fl||{}),has=()=>TEST||!!Fq().own||!!(save.gear&&save.gear.bflute),knows=k=>TEST||!!Fq()[k],silver=()=>!!(save.gear&&save.gear.bflute),PITCH=()=>silver()?1.1225:1;
/* 笛聲：正弦波加兩個泛音和一點氣音，再加回音 */
let bus=null;
const out=()=>{if(!AC)return null;if(!bus){bus=AC.createGain();const d=AC.createDelay(1),f=AC.createGain(),l=AC.createBiquadFilter(),w=AC.createGain();d.delayTime.value=.27;f.gain.value=.36;w.gain.value=.4;l.type='lowpass';l.frequency.value=2400;bus.connect(master);bus.connect(d);d.connect(l);l.connect(f);f.connect(d);l.connect(w);w.connect(master);}return bus;};
const blow=(fr,at=0,dur=0,vol=.3)=>{const o=out();if(!o)return null;const t=AC.currentTime+at,g=AC.createGain(),L=AC.createOscillator(),lg=AC.createGain(),N=[];L.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(fr*.008,t+.45);L.connect(lg);L.start(t);
 [[1,1],[2,.22],[3,.07]].forEach(([m,a])=>{const q=AC.createOscillator(),k=AC.createGain();q.frequency.setValueAtTime(fr*m*.985,t);q.frequency.linearRampToValueAtTime(fr*m,t+.06);k.gain.value=a;lg.connect(q.frequency);q.connect(k).connect(g);q.start(t);N.push(q);});
 const s=AC.createBufferSource(),b=AC.createBiquadFilter(),k=AC.createGain();s.buffer=noiseBuf;s.loop=true;b.type='bandpass';b.frequency.value=fr*2;b.Q.value=2;k.gain.value=.12;s.connect(b).connect(k).connect(g);s.start(t);N.push(s,L);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.05);g.connect(o);const stop=(T1)=>{g.gain.cancelScheduledValues(T1);g.gain.setTargetAtTime(0,T1,.05);N.forEach(q=>{try{q.stop(T1+.5);}catch(e){}});};
 if(dur){stop(t+dur);return null;}return()=>stop(Math.max(AC.currentTime,t+.12));};
const harp=(f,at,v=.1)=>{tone(f,.9,{at,type:'triangle',vol:v});tone(f*2,.4,{at,type:'sine',vol:v*.3});};
/* 吹對以後，整首合奏一次 */
const tutti=k=>{const s=SONG[k].s,p=PITCH();let t=0;const D=[.3,.3,.45,.3,.3,.9];s.forEach((i,j)=>{blow(NT[i][1]*p,t,D[j]*.92,.3);harp(NT[i][1]*p/2,t,.09);if(j%2===0)harp(NT[(i+2)%5][1]*p/2,t+.15,.06);t+=D[j];});[261.6,329.6,392,523.3].forEach((f,i)=>harp(f*p,t-.7+i*.08,.09));return t;};
const css=document.createElement('style');css.textContent=`
#bFlute{display:none;position:absolute;right:12px;bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:2;width:58px;height:58px;padding:0;border-radius:50%;background:#fff8e8;border:3px solid #e8b84a;box-shadow:0 4px 0 #c9983a}
#bFlute svg{display:block;margin:auto}
#eFlu{display:none;position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));max-width:600px;margin:auto;z-index:6;background:linear-gradient(#fff8e8,#f8e6c2);border:3px solid #e8b84a;border-radius:18px;box-shadow:0 5px 0 #b98a3a,0 12px 30px #0006;padding:9px 10px 12px;color:#4a3428;touch-action:none;user-select:none;-webkit-user-select:none}
#eFlu .ft{display:flex;align-items:center;gap:8px;font-size:18px;font-weight:900}#eFlu .ft span{flex:1;min-height:1.4em}
#eFlu .ft button{padding:7px 14px;font-size:16px}
#eFlu canvas{display:block;width:100%;height:132px;margin:6px 0;border-radius:12px;background:#2c2450}
#eFlu .sg{display:flex;gap:6px;overflow-x:auto;padding:0 0 7px;touch-action:pan-x}
#eFlu .sg button{flex:none;min-width:0;padding:7px 11px;font-size:15px;background:#fff;color:#7a5230;border:2px solid #e3c9a0;box-shadow:none;border-radius:12px}
#eFlu .sg button.on{background:#ffe08a;border-color:#d89a2a}
#eFlu .kb{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
#eFlu .kb button{min-width:0;height:66px;padding:0;font-size:20px;font-weight:900;color:#fff;border:3px solid #fff;border-radius:16px;box-shadow:0 4px 0 #0003;line-height:1.15;touch-action:none}
#eFlu .kb button.on{transform:translateY(3px);box-shadow:none;filter:brightness(1.25)}
#eFlu .kb small{display:block;font-size:12px;font-weight:700;opacity:.95}
#eCart{display:none;position:absolute;inset:0;z-index:7;background:#1a1430;opacity:0;transition:opacity .4s;overflow:hidden}
#eCart img{position:absolute;bottom:34%;width:min(62vw,340px);left:110%;transition:left 1.9s linear}
#eCart b{position:absolute;left:0;right:0;bottom:22%;text-align:center;color:#ffe8b0;font-size:21px}`;document.head.appendChild(css);
const EW=$('eWorld');EW.insertAdjacentHTML('beforeend',`<button id="bFlute" aria-label="吹笛子"><svg width="38" height="38" viewBox="0 0 40 40"><g transform="rotate(-38 20 20)"><rect x="1" y="15" width="38" height="10" rx="5" fill="#d9a441" stroke="#6a4326" stroke-width="2"/><circle cx="9" cy="20" r="2.6" fill="#4a2c14"/><circle cx="19" cy="20" r="2" fill="#4a2c14"/><circle cx="25" cy="20" r="2" fill="#4a2c14"/><circle cx="31" cy="20" r="2" fill="#4a2c14"/></g></svg></button>
<div id="eFlu"><div class="ft"><span id="flT"></span><button id="flX">收起來</button></div><canvas id="flC"></canvas><div class="sg" id="flS"></div><div class="kb" id="flK"></div></div><div id="eCart"><img alt=""><b></b></div>`);
FL={on:0,hist:[],cur:-1,off:null,guide:null,learn:null,busy:0,fly:[],
 notes(now,px,py,h){   // 從小紅帽身上飄出來的音符
  if(!this.fly.length)return;this.fly=this.fly.filter(o=>now-o.t<1700);ctx.textAlign='center';ctx.textBaseline='middle';
  for(const o of this.fly){const p=(now-o.t)/1700,x=px+o.x*h*.5+Math.sin(p*7+o.x*5)*h*.35,y=py-h*(1.3+p*2.2),s=h*.2;ctx.globalAlpha=1-p*p;ctx.globalCompositeOperation='lighter';ctx.drawImage(MOTE,x-s*2,y-s*2,s*4,s*4);ctx.globalCompositeOperation='source-over';ctx.fillStyle=NT[o.i][2];ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,s,s*.75,-.35,0,7);ctx.stroke();ctx.fill();ctx.beginPath();ctx.moveTo(x+s*.9,y-s*.2);ctx.lineTo(x+s*.9,y-s*2.5);ctx.lineTo(x+s*1.7,y-s*1.8);ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=NT[o.i][2];ctx.lineWidth=2.5;ctx.stroke();}
  ctx.globalAlpha=1;},
 open(learn,done){if(room||mz)return;talking=true;path=[];if(typeof padRel==='function')padRel();this.on=1;this.hist=[];this.cur=-1;this.busy=0;this.learn=learn||null;this.done=done||null;this.guide=learn||null;$('eFlu').style.display='block';$('bFlute').style.display='none';this.ui();this.loop();if(learn)setTimeout(()=>this.demo(learn),350);},
 close(){this.up();this.on=0;this.busy=0;talking=false;$('eFlu').style.display='none';this.done=null;hud();},
 say(t){$('flT').textContent=t;},
 ui(){const L=this.learn;this.say(L?`跟著吹〈${SONG[L].n}〉`:silver()?'銀色魔笛':'小木笛');$('flX').textContent=L?'下次再學':'收起來';
  const k=Object.keys(SONG).filter(knows);$('flS').style.display=L?'none':'flex';$('flS').innerHTML=k.length?'':'<span style="font-size:15px">還沒學會曲子。問問島上的人，誰會教你？</span>';
  k.forEach(s=>{const b=document.createElement('button');b.textContent=SONG[s].n;b.className=this.guide===s?'on':'';b.onclick=()=>{if(this.busy)return;this.guide=this.guide===s?null:s;this.hist=[];this.ui();if(this.guide)this.say(SONG[s].d);};$('flS').appendChild(b);});},
 demo(k){if(!this.on)return;this.busy=1;this.say('先聽一次……');const p=PITCH();SONG[k].s.forEach((i,j)=>setTimeout(()=>{if(!this.on)return;blow(NT[i][1]*p,0,.36);this.light(i,1);setTimeout(()=>this.light(i,0),360);if(j===5)setTimeout(()=>{this.busy=0;this.hist=[];this.cur=-1;this.say(`換你！照顏色吹〈${SONG[k].n}〉`);},600);},j*460));},
 light(i,on){const b=$('flK').children[i];b&&b.classList.toggle('on',!!on);this.cur=on?i:-1;},
 down(i){if(!this.on||this.busy)return;this.up();audioWake();this.light(i,1);this.off=blow(NT[i][1]*PITCH());this.fly.push({i,t:performance.now(),x:Math.random()*2-1});this.hist.push(i);if(this.hist.length>24)this.hist.splice(0,12);
  const G=this.guide&&SONG[this.guide].s;if(G){const n=this.hist.length;if(G[n-1]!==i){this.hist=G[0]===i?[i]:[];this.say('差一點，從第一個音再來');}else if(this.learn)this.say(`很好！${n}／6`);}
  const tail=this.hist.slice(-6).join(),k=Object.keys(SONG).find(s=>SONG[s].s.join()===tail);if(k&&(knows(k)||this.learn===k)){this.busy=1;setTimeout(()=>{this.up();this.win(k);},420);}},
 up(){if(this.off){this.off();this.off=null;}if(this.cur>=0)this.light(this.cur,0);},
 win(k){if(!this.on)return;const L=this.learn,D=this.done;this.say(`〈${SONG[k].n}〉`);this.glow=performance.now();const t=tutti(k);SONG[k].s.forEach((i,j)=>setTimeout(()=>this.fly.push({i,t:performance.now(),x:j/3-1}),j*300));
  setTimeout(()=>{if(!this.on)return;this.close();if(L){Fq()[k]=1;store();SFX.levelup();say([['系統',`學會〈${SONG[k].n}〉！吹完${SONG[k].d}。\n按右下角的笛子就能吹。`]],null,D);}else cast(k);},t*1000+500);},
 loop(){if(!this.on)return;this.paint();requestAnimationFrame(()=>this.loop());},
 paint(){const c=$('flC'),d=Math.min(2,devicePixelRatio||1),W=c.clientWidth,H=132;if(!W)return;if(c.width!==Math.round(W*d)){c.width=Math.round(W*d);c.height=H*d;}const g=c.getContext('2d'),now=performance.now();g.setTransform(d,0,0,d,0,0);
  const e=g.createLinearGradient(0,0,0,H);e.addColorStop(0,'#221c46');e.addColorStop(1,'#4a3a78');g.fillStyle=e;g.fillRect(0,0,W,H);
  /* 上半：譜（照著吹的顏色，或剛剛吹的音） */
  const s=this.guide?SONG[this.guide].s:this.hist.slice(-6),n=this.guide?this.hist.length:s.length,gl=this.glow&&now-this.glow<2600;g.strokeStyle='#ffffff2e';g.lineWidth=1.5;for(let i=0;i<5;i++){g.beginPath();g.moveTo(10,14+i*12);g.lineTo(W-10,14+i*12);g.stroke();}
  for(let j=0;j<6;j++){const x=W*(.11+j*.156);if(s[j]===undefined){g.fillStyle='#ffffff22';g.beginPath();g.arc(x,38,4,0,7);g.fill();continue;}const y=62-s[j]*12,on=j<n||gl,r=on?10:8.5;if(this.guide&&j===n&&!this.busy){g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(x,y,13+Math.sin(now*.008)*2,0,7);g.stroke();}
   g.globalAlpha=on?1:.55;g.fillStyle=NT[s[j]][2];g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.fillStyle='#fff';g.font='900 9px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(NT[s[j]][0],x,y+.5);g.globalAlpha=1;}
  /* 下半：笛子的空氣柱和聲波。按住的洞越多，空氣柱越長，頻率越低 */
  const i=this.cur,x0=W*.05,x1=W*.55,y=100,hw=(x1-x0);g.fillStyle=silver()?'#cfd6e2':'#c98f45';g.beginPath();g.roundRect(x0,y-12,hw,24,12);g.fill();g.fillStyle='#00000026';g.fillRect(x0+8,y+3,hw-16,7);const hx=k=>x0+hw*(.42+k*.135),len=i<0?0:i===0?hw*.95:hx(4-i)-x0;
  if(i>=0){g.fillStyle=NT[i][2]+'aa';g.beginPath();g.roundRect(x0+6,y-7,Math.max(12,len-6),14,7);g.fill();g.fillStyle='#fff';for(let k=0;k<4;k++){const X=x0+10+((now*.12+k*len/4)%Math.max(1,len-14));g.globalAlpha=.7;g.beginPath();g.arc(X,y+Math.sin(X*.2+now*.02)*3,2,0,7);g.fill();}g.globalAlpha=1;}
  g.fillStyle='#2a1a12';g.beginPath();g.ellipse(x0+hw*.12,y-3,7,4.5,0,0,7);g.fill();for(let k=0;k<4;k++){const cv=i>=0&&k<4-i;g.fillStyle=cv?'#ffd8b8':'#2a1a12';g.beginPath();g.arc(hx(k),y-2,cv?7:5,0,7);g.fill();if(cv){g.strokeStyle='#b07850';g.lineWidth=1.5;g.stroke();}}
  const a=W*.6,b=W*.96;g.strokeStyle=i>=0?NT[i][2]:'#ffffff55';g.lineWidth=3;g.beginPath();for(let x=a;x<=b;x+=2){const q=i<0?0:Math.sin((x-a)/(b-a)*Math.PI*2*(NT[i][1]*PITCH()/190)-now*.02)*11;x===a?g.moveTo(x,y-6+q):g.lineTo(x,y-6+q);}g.stroke();
  g.fillStyle='#ffe8b0';g.font='800 12px sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(i<0?'波越密，聲音越高':`每秒振動 ${Math.round(NT[i][1]*PITCH())} 次`,(a+b)/2,y+24);g.fillText(i<0?'空氣柱越短，聲音越高':i<2?'空氣柱長，聲音低':i<3?'空氣柱中等':'空氣柱短，聲音高',x0+hw/2,y+26);}
};
window.FLUTE=FL;FL.SONG=SONG;FL.cast=k=>cast(k);
NT.forEach(([n,f,c],i)=>{const b=document.createElement('button');b.innerHTML=`${n}<small>${i===0?'最低':i===4?'最高':'&nbsp;'}</small>`;b.style.background=c;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();FL.down(i);});$('flK').appendChild(b);});
['pointerup','pointercancel','blur'].forEach(t=>addEventListener(t,()=>{if(FL.on&&!FL.busy)FL.up();}));
addEventListener('keydown',e=>{const i='12345'.indexOf(e.key);if(FL.on&&i>=0&&e.key&&!e.repeat)FL.down(i);});addEventListener('keyup',e=>{if(FL.on&&!FL.busy)FL.up();});
$('flX').onclick=()=>FL.close();$('bFlute').onclick=()=>{if(!talking){audioWake();FL.open();}};
['pointerdown','pointermove','pointerup','wheel'].forEach(t=>$('eFlu').addEventListener(t,e=>{if(t!=='pointerup')e.stopPropagation();}));
setInterval(()=>{if(!FL.on){const s=inWorld&&!room&&!mz&&!talking&&has()?'block':'none';if($('bFlute').style.display!==s)$('bFlute').style.display=s;}},250);
/* ---------- 老鼠排隊 ---------- */
RAT={until:0,hist:[],n:8,done:0,arts:['b_rat','b_ratbake','b_ratpack','b_ratflower','b_rat','b_ratguard','b_ratprof','b_rat'].filter(k=>PICS[k]),
 start(){this.until=performance.now()+50000;this.hist=[[P0.dx,P0.dy]];this.t0=performance.now();},
 draw(now,h,v,tall){if(!this.until)return;const left=this.until-now;if(left<-1200){this.until=0;return;}
  const L=this.hist[0];if(Math.hypot(P0.dx-L[0],P0.dy-L[1])>.12){this.hist.unshift([P0.dx,P0.dy]);if(this.hist.length>90)this.hist.length=90;}
  const at=d=>{let a=[P0.dx,P0.dy];for(const b of this.hist){const s=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s>=d&&s>0)return[a[0]+(b[0]-a[0])*d/s,a[1]+(b[1]-a[1])*d/s];d-=s;a=b;}return null;};
  const mv=Math.abs(P0.dx-P0.x)+Math.abs(P0.dy-P0.y)>.05,al=cl((now-this.t0)/600)*(left<0?1+left/1200:1);
  for(let i=0;i<this.n;i++){const p=at(.8+i*.7);if(!p)break;const [cx,cy]=wpos(p[0],p[1]),hop=Math.abs(Math.sin(now/(mv?85:260)+i*1.1))*h*(mv?.2:.09);tall.push([p[0]+p[1]+.98,()=>{ctx.globalAlpha=al;O('#0002',cx,cy+v*.2,h*.26,v*.13);prop(this.arts[i%this.arts.length],cx,cy+v*.25-hop,h*.74);ctx.globalAlpha=1;},1]);}
  if(left>0&&!talking&&!Q().flrat&&Math.hypot(P0.x-(OX+35),P0.y-14)<2.6&&now-this.t0>4000&&this.hist.length>12){Q().flrat=1;save.gold+=150;save.items.pie=(save.items.pie||0)+1;store();this.until=now;SFX.win();hud();say([['老鼠一家','孩子們都回來了！一、二、三……咦，多一隻？'],['小紅帽','那隻是跟著音樂來的。'],['老鼠一家','沒關係，多一雙筷子而已。……啊，是多一塊乳酪。'],['系統','送老鼠回家！💰+150　🥧×1']]);}}};
/* ---------- 每首曲子吹完會怎樣 ---------- */
const sweep=(n,f)=>{force=null;hold=realN()===n?null:{n,t:n?.86:.3};const to=hold?hold.t:realT();fly={a:T,d:((to-T)%1+1)%1||1,p:0,f};talking=true;},free=L=>()=>{talking=false;say(L);};
const NOTE=[[35,8,{gold:260},'小紅帽','石頭在唱歌耶！'],[20,19,{item:'glass'},'小紅帽','它唱得比白兔好聽。']];
const STOP=[['燕子站牌',7,17],['市集',24,16],['市政廳',29,11],['麥田',33,25],['鐘樓',33,22],['山洞口',36,9]];
function cast(k){
 if(k==='am'){if(isDay())return say([['小紅帽','現在就是白天呀。太陽：「我已經在上班了。」']]);return sweep(false,free([['小紅帽','天亮了！早安！'],['白兔','我昨天的約會，現在算遲到一天嗎？']]));}
 if(k==='pm'){if(isNight())return say([['小紅帽','已經是晚上了。月亮說：「不用再催了。」']]);return sweep(true,free([['小紅帽','哇，好多螢火蟲！'],['拇指姑娘','牠們的光不太燙，叫做「冷光」。大部分的能量都拿去發光了。']]));}
 if(k==='rain'){rain=70;const a=!Q().flrain;if(a){Q().flrain=1;save.gold+=120;store();hud();}return say([['系統','滴答、滴答……下雨了。'],['農夫漢斯',a?'（遠遠地）麥子喝到水啦！這是謝禮！':'（遠遠地）麥子說謝謝！']].concat(a?[['系統','💰+120']]:[]));}
 if(k==='rat'){if(!TEST&&cleared(2)&&!cleared(5))return say([['系統','笛聲傳得好遠……可是，一隻老鼠都沒有來。'],['小紅帽','對喔，牠們都搬去河對岸了。']]);RAT.start();return say([['系統','窸窸窣窣……老鼠從四面八方跑出來，在你後面排成一列！']].concat(Q().flrat?[]:[['老鼠','（吱！帶我們回東邊的穀倉好嗎？）']]));}
 if(k==='door'){const i=NOTE.findIndex(n=>Math.hypot(P0.x-OX-n[0],P0.y-n[1])<3.2);if(i<0)return say([['系統','笛聲飄走了。附近沒有東西回應你。'],['小紅帽','要站在會發光的音符旁邊才行。']]);const n=NOTE[i];if(Q()['flst'+i])return say([['系統','音符跟著你唱了一遍，心情很好。']]);Q()['flst'+i]=1;const o=n[2];if(o.gold)save.gold+=o.gold;if(o.item)save.items[o.item]=(save.items[o.item]||0)+1;store();hud();SFX.chest();return say([['系統','音符越來越亮，跟著你一起唱！地面打開，升起一個小寶箱。'],[n[3],n[4]],['系統',o.gold?`得到 💰+${o.gold}`:'得到 ⏳×1']]);}
 if(k==='cart')return say([['搬家老鼠','吁——！馬車來了。要去哪裡？']],STOP.filter(s=>Math.hypot(P0.x-OX-s[1],P0.y-s[2])>3).map(s=>[s[0],()=>ride(s)]).concat([['不用了',()=>say([['搬家老鼠','那我收一下「空氣」的車錢。……開玩笑的啦。']])]]));}
function ride(s){talking=true;const e=$('eCart'),im=e.querySelector('img');im.src=(PICS.b_hwagon||PICS.b_rat).src;e.querySelector('b').textContent='前往 '+s[0]+'……';im.style.transition='none';im.style.left='110%';e.style.display='block';void e.offsetWidth;e.style.opacity=1;im.style.transition='';im.style.left='-70%';for(let i=0;i<12;i++){tone(i%2?190:150,.07,{at:.2+i*.14,type:'triangle',vol:.16});noise(.04,{at:.2+i*.14,vol:.08,f:900});}
 setTimeout(()=>{P0.x=P0.dx=OX+s[1];P0.y=P0.dy=s[2];save.pos=[P0.x,P0.y];wpan=[0,0];trail.length=0;RAT.until=0;fogReveal(P0.x,P0.y,5);store();},1300);
 setTimeout(()=>{e.style.opacity=0;setTimeout(()=>{e.style.display='none';talking=false;say([['搬家老鼠',s[0]+'到了！小心腳邊，下面可能有老鼠。……對，就是我。']]);},420);},2050);}
FL.STOP=STOP;
/* ---------- 誰教哪一首 ---------- */
const teach=(k,done)=>()=>FL.open(k,done),wrap=(name,f)=>WALKERS.filter(w=>w.name===name).forEach(w=>{const a0=w.act,s0=w.say;w.act=()=>f(()=>a0?a0(w):say([[name,s0[Math.floor(Math.random()*s0.length)]]]));});
wrap('吹笛人',old=>{const n='吹笛人',go=()=>{const L=['am','pm','rat'].filter(k=>!Fq()[k]);if(!L.length)return say([[n,'我會的都教你了。'],[n,'聽說農夫漢斯會〈下雨歌〉，搬家老鼠的馬車旁邊也有人哼歌。'],[n,'還有一首，只有貓頭鷹知道。牠晚上才肯唱。']]);say([[n,'想學哪一首？一首只有六個音。']],L.map(k=>[`〈${SONG[k].n}〉`,teach(k)]).concat([['改天']]));};
 say([[n,Fq().own?'笛子帶著嗎？今天的風很適合吹。':'你想學笛子嗎？我有一支小木笛，送你。']],[['學吹笛子',()=>{if(Fq().own)return go();Fq().own=1;store();SFX.chest();say([['系統','得到「小木笛」！右下角多了一個笛子按鈕。'],[n,'吹氣進去，裡面的空氣就會振動，變成聲音。'],[n,'把洞按住，空氣柱變長，聲音就變低。放開洞，空氣柱變短，聲音就變高。'],['小紅帽','所以長的低、短的高！那白兔講話那麼高，是因為……'],['白兔','不准說我短！']],null,go);}],['玩〈剛剛好〉',old],['改天']]);});
wrap('農夫漢斯',old=>{if(!has()||Fq().rain)return old();say([['農夫漢斯','你有笛子？我阿嬤教過我一首歌，田太乾的時候就唱。'],['小紅帽','真的會下雨嗎？'],['農夫漢斯','阿嬤說：「心誠則『淋』。」']],[['學〈下雨歌〉',teach('rain')],['先聊別的',old]]);});
wrap('貓頭鷹',old=>{if(!has()||Fq().door)return old();if(!isNight())return say([['貓頭鷹','（閉著眼睛）呼……呼……有事晚上再說……我是夜行性動物……'],['小紅帽','要等到晚上才會教我唱歌嗎？'],['貓頭鷹','呼……嗯……']],[['先聊別的',old],['晚上再來']]);say([['貓頭鷹','咕！晚上精神真好。你看見島上會發光的音符了嗎？'],['貓頭鷹','它們是忘記歌詞的石頭。唱給它們聽，會有好事。']],[['學〈石頭歌〉',teach('door')],['先聊別的',old]]);});
{const w0=J9DI.b_hwagon;J9DI.b_hwagon=o=>{if(!has()||Fq().cart)return Fq().cart||TEST?say([['搬家老鼠','要搭車嗎？']],STOP.map(s=>[s[0],()=>ride(s)]).concat([['不用了']])):w0(o);say([['搬家老鼠','（哼歌）答答、答答……這首歌馬兒最愛聽。'],['小紅帽','我可以學嗎？'],['搬家老鼠','可以啊！以後你在哪裡吹，我就去哪裡載你。我這個人最「馬」上到了。']],[['學〈馬車歌〉',teach('cart')],['改天']]);};
 J9DI.b_note=()=>say([['系統',Fq().door||TEST?'音符輕輕晃著，好像在等你吹〈石頭歌〉。':'一個會發光的音符，叮了一聲。它好像忘記了什麼歌。']]);}
Object.assign(FACE,{'搬家老鼠':'b_ratpack','老鼠一家':'b_rat','貓頭鷹':'b_owl','農夫漢斯':'b_farmer','搬家老鼠 ':'b_ratpack'});
})();
