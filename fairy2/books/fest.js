// 童話勇者2：第四冊布萊梅島「黑森林豐收節」。破了第 6 關以後，島西邊（公雞尾巴）的廣場開慶典。
// 三個活動：拍鞋舞（節奏）、樂隊合奏（排節奏）、端果汁大賽（受力面積和壓力）；三個都玩過就能「全島大合跳」。
// 音樂 a/bgm_bfest.mp3 是自己寫的（tools/music/polka.py，每拍 0.5 秒，64 秒循環）。慶典裡只有果汁，沒有酒。
(function(){
if(BOOK!==4||(save.x7i||1)!==6||!window.X7K||!window.X7D||!window.FOOD)return;
const K=X7K,{svg,O_,sh,eye,man}=K,Q=()=>save.quest,OX=-WOX,done6=()=>cleared(5),N='sans-serif',HAS=k=>K.HAVE.includes(k),fs=W=>Math.round(Math.min(20,W*.05)),snd=k=>{try{SFX[k]();}catch(e){}};
/* ---------- 護照的章 ---------- */
Object.assign(FOOD.F,{
 schuh:[4,'藝','德國','拍鞋舞','舞','#2f6fb0','拍大腿、拍鞋底、踏腳，巴伐利亞的傳統舞。','鞋底和地板有摩擦力，踏腳才不會滑倒。','布萊梅島',{}],
 blas:[4,'藝','德國','銅管樂隊','樂','#c8902a','低音號「蹦」、手風琴「恰」，波卡舞曲就跳起來了。','每種樂器的音色不同，閉著眼睛也聽得出是誰。','布萊梅島',{}],
 apfel:[4,'食','德國','蘋果氣泡飲','蘋','#d08a1a','蘋果汁加氣泡水，德國大人小孩都愛喝。','打開瓶蓋壓力變小，溶在水裡的二氧化碳就冒出來。','布萊梅島',{}],
 herz:[4,'食','德國','薑餅愛心','心','#c0323a','掛在脖子上的大餅乾，用糖霜寫一句話送給別人。','糖霜的水分跑掉，就會變硬。','布萊梅島',{}]});
/* ---------- 圖（暫代，正式圖收到後放 art/ 就會換） ---------- */
const HAT=(c='#3a7a4a')=>`<path fill="${c}" d="M40 66Q60 60 66 58Q74 22 102 20Q132 22 140 58Q152 62 166 66Q104 84 40 66Z"/><path fill="#ffd34a" d="M66 56Q102 66 140 56L141 65Q102 76 65 65Z"/><path fill="#e8f0f4" d="M130 52Q140 14 166 6Q164 34 144 56Z"/>`,
 POM=`<path fill="#fff3dc" d="M42 74Q100 48 164 74Q102 90 42 74Z"/><g fill="#d8303a"><circle cx="70" cy="50" r="17"/><circle cx="102" cy="38" r="19"/><circle cx="134" cy="50" r="17"/><circle cx="88" cy="62" r="13"/><circle cx="118" cy="62" r="13"/></g>`,
 fig=o=>{const s='#f6d0ac',h=o.hair||'#8a5a34',b=o.ex2||'';return svg(204,264,`${sh(102,252,52)}<g ${O_}>${b}${o.girl?`<path fill="${o.c}" d="M36 234L70 172H134L168 234Q102 252 36 234Z"/>`:`<path fill="${s}" d="M72 206H94V226H72ZM110 206H132V226H110Z"/><path fill="#f4f0e4" d="M70 222H94V240H70ZM110 222H134V240H110Z"/><path fill="#8a5a34" d="M66 168H138L140 212H106L102 192L98 212H64Z"/>`}<path fill="#4a3024" d="M62 238H96V252H58ZM108 238H142L146 252H108Z"/><path fill="${o.shirt||'#fffaf0'}" d="M62 180L72 142Q102 130 132 142L142 180Z"/><path fill="${o.shirt||'#fffaf0'}" d="M74 146L38 172L52 194L88 168ZM130 146L166 172L152 194L116 168Z"/><path fill="${s}" d="M58 100Q58 58 102 58Q146 58 146 100Q144 144 102 146Q60 144 58 100Z"/>${o.beard?`<path fill="${o.beard}" d="M62 104Q66 160 102 164Q138 160 142 104Q130 122 118 116Q102 108 86 116Q74 122 62 104Z"/>`:''}<path fill="${h}" d="M54 106Q46 44 102 40Q158 44 150 106Q144 78 122 74Q100 84 74 76Q58 84 54 106Z"/>${o.girl?`<path fill="${h}" d="M52 98Q38 116 44 146Q38 158 48 168Q60 158 57 144Q64 120 62 102ZM152 98Q166 116 160 146Q166 158 156 168Q144 158 147 144Q140 120 142 102Z"/>${POM}`:HAT(o.hc)}</g>${o.girl?`<path fill="${o.c2||'#3a2a3a'}" d="M76 144L88 176H116L128 144L118 142L102 158L86 142Z"/><path fill="#fff" d="M82 178H122L134 232Q102 242 70 232Z"/>`:`<path d="M80 144V172M124 144V172M80 158H124" stroke="#6a4024" stroke-width="8"/><circle cx="102" cy="158" r="6" fill="#ffd34a"/>`}<circle cx="44" cy="184" r="10" fill="${s}"/><circle cx="160" cy="184" r="10" fill="${s}"/>${eye(84,100,6.5)}${eye(120,100,6.5)}<path d="M90 ${o.beard?124:120}Q102 ${o.beard?134:134} 114 ${o.beard?124:120}" stroke="#8a2f2a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#ff8a7a" opacity=".55"><circle cx="72" cy="114" r="8"/><circle cx="132" cy="114" r="8"/></g>${o.ex||''}`);};
const MUG=(x,y,z=1)=>`<g transform="translate(${x} ${y}) scale(${z})"><path fill="#ffc64a" stroke="#fff" stroke-width="4" d="M0 0H30V38H0Z"/><path d="M30 8Q46 8 44 22Q42 32 30 30" stroke="#fff" stroke-width="6" fill="none"/><g fill="#fff"><circle cx="8" cy="26" r="2.5"/><circle cx="18" cy="16" r="2.5"/><circle cx="22" cy="29" r="2.5"/><path d="M-3 0Q15 -10 33 0V6H-3Z"/></g></g>`,
 LOZ=(x,y,w,h,n=4,m=3)=>{let s=`<path fill="#fff" d="M${x} ${y}h${w}v${h}h${-w}z"/>`;const a=w/n,b=h/m;for(let j=0;j<m*2;j++)for(let i=0;i<=n;i++){const cx=x+i*a+(j%2?a/2:0),cy=y+j*b/2+b/4;if(cx-a/2<x-1||cx+a/2>x+w+1||cy+b/4>y+h+1)continue;s+=j%2?'':`<path fill="#3a8ad0" d="M${cx} ${cy-b/2+b/4}L${cx+a/2} ${cy+b/4}L${cx} ${cy+b*.75}L${cx-a/2} ${cy+b/4}Z"/>`;}return s;},
 STALL=(sign,goods)=>svg(230,230,`${sh(115,220,92)}<g ${O_}><path fill="#a8683a" d="M30 134H200V212H30Z"/><path fill="#8a5a34" d="M36 60H48V136H36ZM182 60H194V136H182Z"/><path fill="#fff" d="M18 66L36 22H194L212 66Z"/></g><g fill="#3a8ad0"><path d="M18 66L36 22H60L49 66ZM81 66L84 22H107L113 66ZM145 66L132 22H156L178 66Z"/></g><path fill="#c89a5a" d="M24 128H206V144H24Z"/>${goods}<path fill="#fff3dc" stroke="#8a5a34" stroke-width="4" d="M62 158H168V198H62Z"/>${sign}`),
 HEART=(x,y,z,c='#a8602a',t='')=>`<g transform="translate(${x} ${y}) scale(${z})"><path fill="${c}" stroke="#fff" stroke-width="5" d="M0 18C-10 -8 -44 -4 -40 24C-38 44 -14 58 0 70C14 58 38 44 40 24C44 -4 10 -8 0 18Z"/><path fill="none" stroke="#ffd0dc" stroke-width="4" stroke-dasharray="5 5" d="M0 26C-8 6 -33 8 -31 25C-29 41 -11 52 0 60C11 52 29 41 31 25C33 8 8 6 0 26Z"/>${t}</g>`;
const gon=[...Array(8)].map((_,i)=>[130+Math.cos(i*Math.PI/4)*92,116+Math.sin(i*Math.PI/4)*92]);
K.pics({
 d_fmc:fig({hair:'#c8c0b0',beard:'#e8e0d0',ex:'<path d="M160 184L186 120" stroke="#fff" stroke-width="10"/><path d="M160 184L186 120" stroke="#8a5a34" stroke-width="5"/><path fill="#c8303a" stroke="#fff" stroke-width="4" d="M184 124L176 92L204 104Z"/>'}),
 d_fboy:fig({hair:'#c88a3a',hc:'#7a4a2a'}),
 d_fgirl:fig({girl:1,c:'#2f6fb0',hair:'#8a4a24'}),
 d_fjman:fig({hair:'#5a3a24',beard:'#7a4a2a',hc:'#2a5a8a',shirt:'#d8e8f8',ex:MUG(150,160,.8)+MUG(22,160,.8)}),
 d_fhman:fig({girl:1,c:'#b03a4a',c2:'#5a1a2a',hair:'#d8b06a',ex:HEART(102,190,.62)}),
 d_fcond:fig({hair:'#2a2a3a',hc:'#7a2a3a',shirt:'#f4e4c4',ex:'<path d="M160 184L190 134" stroke="#fff" stroke-width="7"/><path d="M160 184L190 134" stroke="#3a2a2a" stroke-width="3.5"/>'}),
 d_fpole:svg(200,330,`${sh(100,318,60)}<g ${O_}><path fill="#a8683a" d="M70 300H130V318H70Z"/><path fill="#fff" d="M91 40H109V302H91Z"/></g>${[0,1,2,3,4,5,6].map(i=>`<path fill="#3a8ad0" d="M91 ${66+i*34}L109 ${50+i*34}V${66+i*34}L91 ${82+i*34}Z"/>`).join('')}<path d="M54 92Q100 120 146 92" stroke="#fff" stroke-width="4" fill="none"/><ellipse cx="100" cy="92" rx="62" ry="17" fill="none" stroke="#fff" stroke-width="20"/><ellipse cx="100" cy="92" rx="62" ry="17" fill="none" stroke="#4a8a4a" stroke-width="13"/>${[[40,90,'#e2453a'],[62,104,'#ffd34a'],[88,109,'#ff8ab0'],[114,108,'#ffd34a'],[138,103,'#e2453a'],[160,90,'#ff8ab0'],[128,77,'#ffd34a'],[72,77,'#e2453a']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#fff" stroke-width="2.5"/>`).join('')}<path d="M42 98V168M158 98V168M100 110V150" stroke="#e2453a" stroke-width="5"/><path d="M62 106V150M138 106V150" stroke="#ffd34a" stroke-width="5"/><path ${O_} fill="#4a8a4a" d="M100 4L124 48H76Z"/>`),
 d_fwheel:svg(260,280,`${sh(130,268,96)}<g ${O_}><path fill="#8a5a34" d="M122 112H138L188 262H166L130 146L94 262H72Z"/></g><circle cx="130" cy="116" r="92" fill="none" stroke="#fff" stroke-width="15"/><circle cx="130" cy="116" r="92" fill="none" stroke="#e2553d" stroke-width="8"/><circle cx="130" cy="116" r="62" fill="none" stroke="#ffd34a" stroke-width="5"/>${gon.map(([x,y])=>`<path d="M130 116L${x} ${y}" stroke="#fff3dc" stroke-width="5"/>`).join('')}${gon.map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path fill="${['#3a8ad0','#ffd34a','#5ab06a','#e2453a'][i%4]}" stroke="#fff" stroke-width="4" d="M-19 2H19L13 24H-13Z"/><path fill="#fff" stroke="#c8c0b0" stroke-width="2" d="M-21 -3Q0 -22 21 -3Z"/></g>`).join('')}<circle cx="130" cy="116" r="15" fill="#ffd34a" stroke="#fff" stroke-width="5"/>`),
 d_fjuice:STALL('<text x="115" y="187" text-anchor="middle" font-size="25" font-weight="900" fill="#8a4a1a">蘋果汁</text>',MUG(50,88,.9)+MUG(100,88,.9)+MUG(150,88,.9)),
 d_fheart:STALL('<text x="115" y="187" text-anchor="middle" font-size="25" font-weight="900" fill="#a8303a">薑餅心</text>',HEART(74,76,.62)+HEART(118,80,.62,'#8a4a24')+HEART(160,76,.62)),
 d_ftable:svg(250,160,`${sh(125,150,106)}<g ${O_}><path fill="#a8683a" d="M46 70H66V146H46ZM186 70H206V146H186Z"/></g><path stroke="#fff" stroke-width="4" fill="#fff" d="M16 50H234V88H16Z"/>${LOZ(18,54,214,32,8,1)}<path fill="#c89a5a" stroke="#fff" stroke-width="3" d="M12 42H238V56H12Z"/>${MUG(40,8,.85)}${MUG(176,8,.85)}<g fill="none" stroke="#a8602a" stroke-width="8"><path d="M104 38Q92 16 110 16Q124 18 124 34Q126 18 140 16Q158 16 146 38Q136 46 118 26M132 26Q114 46 104 38"/></g>`),
 d_fflag:svg(90,260,`${sh(45,250,28)}<path ${O_} fill="#8a5a34" d="M38 20H50V248H38Z"/><circle cx="44" cy="16" r="10" fill="#ffd34a" stroke="#fff" stroke-width="4"/><path fill="#fff" stroke="#fff" stroke-width="6" d="M48 32H88V140L68 122L48 140Z"/><g fill="#3a8ad0"><path d="M58 34L68 49L58 64L48 49ZM78 34L88 49L78 64L68 49ZM58 64L68 79L58 94L48 79ZM78 64L88 79L78 94L68 79ZM58 94L68 109L58 124L48 109ZM78 94L88 109L78 124L68 109Z"/></g>`)});
Object.assign(FACE,{'慶典司儀':'d_fmc','拍鞋舞者漢斯':'d_fboy','紅毛球莉莎':'d_fgirl','果汁老闆':'d_fjman','薑餅阿姨':'d_fhman','樂隊長':'d_fcond','貓咪':FACE['貓咪']||'d_cat6'});
/* ---------- 廣場：地面、擺設、人物 ---------- */
const CX=11,CY=21,G=WMAP.map(r=>r.split('')),set=(x,y,c)=>{if(G[y]&&G[y][x]&&G[y][x]!=='~')G[y][x]=c;};
for(let y=14;y<=26;y++)for(let x=4;x<=17;x++)if('RTSAgf'.includes((G[y]||[])[x])&&Math.hypot(x-CX,(y-CY))<7)set(x,y,'.');
for(let y=CY-3;y<=CY+3;y++)for(let x=CX-3;x<=CX+3;x++)if(Math.hypot(x-CX,y-CY)<3.3)set(x,y,'-');
for(let y=CY+3;y<=27;y++)set(13,y,'-');
WMAP=G.map(r=>r.join(''));VMAP=WMAP.slice();
const D=[['d_fpole',CX,CY,1,1.9],['d_fwheel',11,16,2,0],['d_fjuice',15,19,1,2.7],['d_fheart',7,22,1,2.7],['d_ftable',16,22,1,2.4],['d_ftable',10,25,1,2.4],['d_fflag',8,19,1,.95],['d_fflag',14,18,1,.95],['d_fflag',7,24,1,.95]].map(([art,x,y,n,w])=>({art,x:x+OX,y,n,w,kind:'j9d',fest:1}));
X7D.DEC.push(...D);const SOL=new Set(D.flatMap(o=>{const L=[];for(let j=0;j<o.n;j++)for(let i=0;i<o.n;i++)L.push((o.x-i)+','+(o.y-j));return L;}));
{const s0=j9Solid;j9Solid=(x,y)=>s0(x,y)||(!mz&&!room&&done6()&&SOL.has(x+','+y));const o0=objects;objects=function(){const L=o0();return mz||room||done6()?L:L.filter(o=>!o.fest);};}
const ST=()=>['schuh','blas','apfel'].filter(FOOD.has).length;
/* ---------- 音樂：廣場附近放波卡；玩小遊戲時由小遊戲自己放 ---------- */
BGM.bfest='url:a/bgm_bfest.mp3';
window.FESTBGM=w=>w&&inWorld&&!mz&&!room&&done6()&&Math.hypot(P0.x-OX-CX,P0.y-CY)<9?'bfest':w;
const TUNE={src:null,t0:0,rate:1,live:false,start(rate=1){this.stop();this.rate=rate;this.live=false;this.t0=performance.now()/1000+.15;
  try{if(AC&&AC.state==='running'&&bgmBuf.bfest){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=bgmBuf.bfest;s.loop=true;s.playbackRate.value=rate;g.gain.value=.6;s.connect(g).connect(master);const t=AC.currentTime+.15;s.start(t);this.src=s;this.g=g;this.t0=t;this.live=true;}}catch(e){}},
 /* 第幾拍（一拍 0.5 秒 ÷ 速度）；沒有聲音時改用時鐘，照樣能玩 */
 beat(){if(this.live&&AC.state!=='running'){this.t0=performance.now()/1000-(AC.currentTime-this.t0);this.live=false;}const now=this.live?AC.currentTime-(AC.outputLatency||0):performance.now()/1000;return (now-this.t0)*this.rate/.5;},
 stop(){if(this.src){try{const t=AC.currentTime;this.g.gain.setValueAtTime(.6,t);this.g.gain.linearRampToValueAtTime(0,t+.25);this.src.stop(t+.3);}catch(e){}this.src=null;}}};
/* 開小遊戲：先等舞曲載好，關掉背景音樂，離開時還原 */
const open=(id,c1,c2,t,draw,tap)=>{window.j9show=true;const S=j9Scene('ff_'+id,c1,c2,t,'',draw,tap),c0=S.close;let off=false;S.close=()=>{if(off)return;off=true;window.j9show=false;TUNE.stop();S.gone=true;c0();};
 for(const [k,v] of [['left','12px'],['right','auto'],['width','max-content'],['max-width','none'],['padding','3px 12px'],['transform','none'],['text-align','left'],['font-size','17px'],['line-height','1.4'],['top','10px']])S.T.style.setProperty(k,v,'important');return S;};
const ready=f=>{try{audioWake();bgmGet('bfest');}catch(e){}let n=0;const go=()=>{if(!AC||muted||bgmBuf.bfest||n++>25)f();else setTimeout(go,120);};go();};
const bar=S=>{const b=document.createElement('div');b.style.cssText='position:absolute;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:0 10px';S.root.appendChild(b);return{b,clear(){b.innerHTML='';},add(t,f,c,down){const e=document.createElement('button');e.textContent=t;e.style.cssText='min-height:54px;min-width:64px;font-size:18px;padding:6px 14px;touch-action:none'+(c?';background:'+c:'');e[down?'onpointerdown':'onclick']=f;b.appendChild(e);return e;}};};
/* ---------- 畫圖工具 ---------- */
const txt=(g,t,x,y,s,c='#fff',a='center')=>{g.font='900 '+s+'px '+N;g.textAlign=a;g.lineJoin='round';g.lineWidth=s*.28;g.strokeStyle=c==='#fff'?'#3a2010':'#fff';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);},
 el=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),r,0,7);g.fill();},rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();},
 ln=(g,P,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();},
 pic=(g,k,x,y,h,dy=0,rot=0,flip=0)=>{const p=PICS[k],i=p&&p.img;if(!i||!i.naturalWidth)return;const w=h*i.naturalWidth/i.naturalHeight;g.save();g.translate(x,y+dy);g.rotate(rot);if(flip)g.scale(-1,1);g.drawImage(i,-w/2,-h,w,h);g.restore();},
 note=(g,W,y,t,c='#fffaf0f2',tc='#4a2f1a')=>{const f=fs(W),L=[];let l='';g.font='700 '+f+'px '+N;for(const ch of t.match(/[A-Za-z0-9²\/.]+( ?gw)?|./g)){if(g.measureText(l+ch).width>W*.85&&!'。，！？」'.includes(ch)){L.push(l);l='';}l+=ch;}L.push(l);const h=L.length*f*1.5+16;rr(g,W*.04,y,W*.92,h,14,c);g.textAlign='center';g.font='700 '+f+'px '+N;g.fillStyle=tc;L.forEach((s,i)=>g.fillText(s,W/2,y+f*1.25+i*f*1.5));},
 /* 慶典背景：天空、遠山、彩旗、木頭地板 */
 back=(g,W,H,y,now,night,key)=>{if(HAS('mg_ff_'+key))return;const a=g.createLinearGradient(0,0,0,y);a.addColorStop(0,night?'#1a2050':'#7ac4ee');a.addColorStop(1,night?'#6a4a8a':'#e4f4fa');g.fillStyle=a;g.fillRect(0,0,W,y);
  for(let i=0;i<9;i++){const x=i*W/8,h=H*(.09+.05*((i*7)%3));g.fillStyle=night?'#2a2a4a':'#4f8a62';g.beginPath();g.moveTo(x-W*.09,y);g.lineTo(x,y-h);g.lineTo(x+W*.09,y);g.fill();}
  g.fillStyle='#b8834e';g.fillRect(0,y,W,H-y);g.fillStyle='#a06e3e';for(let i=0;i<8;i++)g.fillRect(0,y+(H-y)*(i/8)**1.3,W,3);
  for(let r=0;r<2;r++){const yy=H*(.085+r*.05);ln(g,[...Array(13)].map((_,i)=>[i*W/12,yy+Math.sin(i*Math.PI/4)**2*H*.018]),2,'#6a4a2a');for(let i=0;i<12;i++){const x=(i+.5)*W/12,q=yy+H*.008+Math.sin(now/500+i)*2;g.fillStyle=(i+r)%2?'#fff':'#3a8ad0';g.beginPath();g.moveTo(x-W*.03,q);g.lineTo(x+W*.03,q);g.lineTo(x,q+H*.03);g.fill();}}},
 /* 舞者：pose 0 站、1 拍腿、2 拍鞋、3 踏腳；k 0～1 動作強度 */
 dancer=(g,x,y,u,pose,k,o={})=>{const DA=['d_fdance0','d_fdance1','d_fdance2','d_fdance3'];if(DA.every(HAS)){DA.forEach(c=>{if(!PICS[c])K.setPic(c,K.PIC(c),1);});el(g,x,y,u*.8,u*.14,'#0003');return pic(g,DA[k>.05?pose:0],x,y,u*3.75,-Math.abs(Math.sin((o.b||0)*Math.PI))*u*.1,0,o.f);}const sk='#f6d0ac',b=-Math.abs(Math.sin((o.b||0)*Math.PI))*u*.1,L=o.f?-1:1,W_=u*.2;g.save();g.translate(x,y);g.scale(L,1);el(g,0,0,u*.75,u*.14,'#0003');g.translate(0,b);
  const leg=(a,kx,ky,fx,fy)=>{ln(g,[[a,-u*1.02],[kx,ky]],W_*1.25,o.girl?sk:'#8a5a34');ln(g,[[kx,ky],[fx,fy]],W_,'#f4f0e4');ln(g,[[kx,ky],[kx+(fx-kx)*.25,ky+(fy-ky)*.25]],W_*.95,sk);g.save();g.translate(fx,fy);g.rotate(pose===2&&a>0?-.5*k:0);rr(g,-u*.12,-u*.1,u*.42,u*.2,u*.07,'#4a3024');g.restore();};
  leg(-u*.2,-u*.24,-u*.55,-u*.26,-u*.1-b);let kx=u*.24,ky=-u*.55,fx=u*.26,fy=-u*.1-b,hx=u*.72,hy=-u*1.05,h2=[-u*.72,-u*1.05];
  if(pose===1){kx=u*(.24+.34*k);ky=-u*(.55+.5*k);fx=u*(.26+.3*k);fy=-u*(.1+.42*k);hx=u*(.72-.1*k);hy=-u*(1.05+.12*k);}
  if(pose===2){kx=u*(.24+.42*k);ky=-u*(.55+.3*k);fx=u*(.26+.02*k);fy=-u*(.1+.62*k);hx=u*(.72-.3*k);hy=-u*(1.05-.3*k);h2=[-u*.8,-u*(1.05+.75*k)];}
  if(pose===3){const q=1-k;fy=-u*(.1+.35*q*(k>0&&k<1?1:0));ky=-u*(.55+.2*q*(k>0&&k<1?1:0));hx=u*.55;hy=-u*(1.05);h2=[-u*.55,-u*1.05];if(k>.5)for(let i=0;i<4;i++)el(g,u*(.3+(i-1.5)*.3),-b,u*.12*k,u*.06*k,'#fff8');}
  leg(u*.2,kx,ky,fx,fy);
  if(o.girl){g.fillStyle=o.c||'#2f6fb0';g.beginPath();g.moveTo(-u*.3,-u*1.3);g.lineTo(u*.3,-u*1.3);g.lineTo(u*(.62+.1*k),-u*.62);g.quadraticCurveTo(0,-u*.45,-u*(.62+.1*k),-u*.62);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(-u*.16,-u*1.24);g.lineTo(u*.16,-u*1.24);g.lineTo(u*.32,-u*.66);g.lineTo(-u*.32,-u*.66);g.fill();}else rr(g,-u*.34,-u*1.2,u*.68,u*.36,u*.08,'#8a5a34');
  rr(g,-u*.34,-u*1.82,u*.68,u*.68,u*.16,'#fffaf0');if(o.girl)rr(g,-u*.28,-u*1.62,u*.56,u*.42,u*.08,'#3a2a3a');else{ln(g,[[-u*.2,-u*1.8],[-u*.2,-u*1.18]],u*.09,'#6a4024');ln(g,[[u*.2,-u*1.8],[u*.2,-u*1.18]],u*.09,'#6a4024');ln(g,[[-u*.2,-u*1.5],[u*.2,-u*1.5]],u*.08,'#6a4024');}
  ln(g,[[-u*.32,-u*1.7],[-u*.62,-u*1.4],h2],u*.17,'#fffaf0');el(g,...h2,u*.12,u*.12,sk);ln(g,[[u*.32,-u*1.7],[u*.66,-u*1.4],[hx,hy]],u*.17,'#fffaf0');el(g,hx,hy,u*.12,u*.12,sk);
  el(g,0,-u*2.22,u*.46,u*.44,sk);g.fillStyle=o.h||'#8a5a34';g.beginPath();g.arc(0,-u*2.28,u*.47,Math.PI*.95,Math.PI*2.05);g.fill();
  if(o.girl){for(const s of [-1,1])ln(g,[[s*u*.42,-u*2.2],[s*u*.5,-u*1.75]],u*.14,o.h||'#8a5a34');el(g,0,-u*2.58,u*.56,u*.14,'#fff3dc');for(const [a,c,r] of [[-.28,-2.72,.17],[.28,-2.72,.17],[0,-2.84,.2],[-.13,-2.62,.13],[.13,-2.62,.13]])el(g,a*u,c*u,r*u,r*u,'#d8303a');}
  else{el(g,0,-u*2.5,u*.62,u*.12,o.hc||'#3a7a4a');rr(g,-u*.34,-u*2.92,u*.68,u*.44,u*.16,o.hc||'#3a7a4a');rr(g,-u*.34,-u*2.62,u*.68,u*.09,2,'#ffd34a');ln(g,[[u*.26,-u*2.6],[u*.44,-u*3.1]],u*.08,'#fff');}
  el(g,-u*.16,-u*2.2,u*.055,u*.07,'#2a1a14');el(g,u*.18,-u*2.2,u*.055,u*.07,'#2a1a14');g.strokeStyle='#8a2f2a';g.lineWidth=u*.05;g.beginPath();g.arc(u*.01,-u*2.1,u*.13,.2,2.9);g.stroke();el(g,-u*.28,-u*2.08,u*.08,u*.05,'#ff8a7a88');el(g,u*.3,-u*2.08,u*.08,u*.05,'#ff8a7a88');g.restore();};
/* =========================== 一、拍鞋舞 =========================== */
const MV=[null,['拍腿','腿','#3a8ad0'],['拍鞋','鞋','#e0902a'],['踏腳','踏','#c8404a']],
 RD=[['第一首：慢慢來',.85,'1...2...1...2...1...2...3.3.3...'],['第二首：跟上了',1,'1.2.3...1.2.3...1.1.2.2.3.3.3...'],['第三首：越來越快',1.15,'1.2.3.3.1.2.3.3.1.1.2.2.33333...']];
const slap=k=>{try{if(k===3){noise(.12,{vol:.5,f:420});tone(95,.14,{type:'sine',to:45,vol:.5});}else noise(.07,{vol:.42,f:k===1?1500:2600,type:'bandpass'});}catch(e){}};
function dance(){const n='拍鞋舞者漢斯';let r=0,Ns=[],pose=0,pt=-9,fb='',ft=-9,hit=0,tot=0,cmb=0,ph='go',S,B;
 const load=()=>{Ns=[...RD[r][2]].map((c,i)=>c==='.'?null:{k:+c,b:8+i/2,s:0}).filter(Boolean);tot+=Ns.length;TUNE.start(RD[r][1]);ph='go';S.T.textContent=`${r+1}／3　${RD[r][0]}`;btn();};
 const btn=()=>{B.clear();if(ph==='go')[1,2,3].forEach(k=>{const e=B.add(MV[k][0],ev=>{ev.preventDefault();press(k);},MV[k][2],1);e.style.minHeight='84px';e.style.flex='1';e.style.fontSize='22px';});};
 const press=k=>{if(ph!=='go')return;const b=TUNE.beat();pose=k;pt=b;slap(k);const lim=.36*RD[r][1]+.06;let best=null;for(const o of Ns)if(!o.s&&o.k===k&&Math.abs(o.b-b)<lim&&(!best||Math.abs(o.b-b)<Math.abs(best.b-b)))best=o;
  if(best){const d=Math.abs(best.b-b);best.s=1;hit++;cmb++;fb=d<.2?'完美！':'不錯！';ft=b;}else if(Ns.some(o=>!o.s&&Math.abs(o.b-b)<lim)){fb='換一個動作！';ft=b;cmb=0;}};
 const end=()=>{const p=hit/tot,w=p>=.5;S.close();if(w)Q().ff_schuh=1;store();say([[n,p>=.85?`${hit}／${tot} 下全部拍在拍子上！你是不是偷偷住過巴伐利亞？`:w?`跳對 ${hit}／${tot} 下！大腿有沒有紅紅的？那就對了。`:`跳對 ${hit}／${tot} 下。沒關係，我第一次拍到的是隔壁的人。再來一次？`],...(w?[['小紅帽','踏腳那一下好大力，為什麼都不會滑倒？'],[n,'因為鞋底和地板有摩擦力！要是跳舞前有人在地上打蠟……那就叫「溜鞋舞」了。']]:[]),...j9Reward('ff_schuh_d',hit*4)]);if(w)FOOD.stamp('schuh');};
 ready(()=>{S=open('dance','#7ac4ee','#b8834e','',(g,W,H,now)=>{const b=TUNE.beat(),f=fs(W),fy=H*.66;back(g,W,H,H*.42,now,0,'dance');const u=Math.min(W*.15,H*.085),k=Math.max(0,1-Math.abs(b-pt-.12)/.55),nb=Ns.find(o=>Math.abs(o.b-b)<.5);
   /* 後面兩個人照譜跳，前面的是玩家 */
   const ak=nb?Math.max(0,1-Math.abs(nb.b-b)/.5):0;dancer(g,W*.2,fy-H*.045,u*.86,nb?nb.k:0,ak,{b,girl:1,h:'#8a4a24'});dancer(g,W*.8,fy-H*.045,u*.86,nb?nb.k:0,ak,{b,f:1,h:'#5a3a24',hc:'#2a5a8a'});dancer(g,W*.5,fy,u*1.12,pose,k,{b,h:'#c88a3a'});
   /* 譜 */
   const y=H*.215,x0=W*.2,sp=W*.17,R=Math.min(W*.068,30);rr(g,W*.02,y-R*1.35,W*.96,R*2.7,R,'#3a2010cc');el(g,x0,y,R*1.25,R*1.25,'#fff5');g.strokeStyle='#ffe27a';g.lineWidth=5;g.beginPath();g.arc(x0,y,R*(1.18+.12*Math.max(0,1-(b%1+1)%1*3)),0,7);g.stroke();
   for(const o of Ns){const x=x0+(o.b-b)*sp;if(x<-R||x>W+R)continue;if(o.s===1){const q=(b-o.b)*2;if(q<1){g.globalAlpha=Math.max(0,1-q);el(g,x0,y,R*(1+q),R*(1+q),MV[o.k][2]);g.globalAlpha=1;}continue;}g.globalAlpha=o.s===2?.3:1;el(g,x,y,R,R,'#fff');el(g,x,y,R*.88,R*.88,MV[o.k][2]);txt(g,MV[o.k][1],x,y+R*.36,Math.round(R*1.02));g.globalAlpha=1;}
   for(const o of Ns)if(!o.s&&b-o.b>.5){o.s=2;cmb=0;}
   if(b<8)txt(g,b<4?'看圓圈，滑到圈圈裡就按！':['4','3','2','1'][Math.min(3,Math.floor(b-4))],W/2,H*.35,b<4?f+2:f*3);
   else if(b-ft<1.2)txt(g,fb+(cmb>2?` 連續 ${cmb}`:''),W/2,H*.33-(b-ft)*10,f+8);
   if(ph==='go'&&b>8+RD[r][2].length/2+.5){ph='end';TUNE.stop();if(r<2){B.clear();B.add('下一首，更快喔！',()=>{r++;load();},'#e2553d');}else{B.clear();B.add('謝幕',end,'#e2553d');}snd('win');}
   if(ph==='end')note(g,W,H*.71,`目前跳對 ${hit}／${tot} 下`);});B=bar(S);S._t={press,get notes(){return Ns;},beat:()=>TUNE.beat()};window.__ff=S;load();});}
/* =========================== 二、樂隊合奏 =========================== */
const INS=[['驢子','低音號','蹦','donkey','#c8902a',s=>{try{tone(s%4?98:65.4,.24,{type:'triangle',vol:.5});tone(s%4?196:130.8,.2,{type:'sine',vol:.18});}catch(e){}}],
 ['老狗','小鼓','恰','d_dog6','#c8404a',()=>{try{noise(.09,{vol:.34,f:2200,type:'bandpass'});tone(190,.06,{type:'triangle',vol:.2});}catch(e){}}],
 ['貓咪','手風琴','嗡','d_cat6','#7a5ac0',()=>{try{[330,392,523].forEach(f=>tone(f,.17,{type:'sawtooth',vol:.055}));}catch(e){}}],
 ['公雞','小喇叭','叭','d_cock6','#2f8a5a',s=>{try{tone([392,523,659,784,659,523,587,523][s],.22,{type:'square',vol:.1});}catch(e){}}]];
function band(){const n='樂隊長',MS=[['先打底！驢子的低音號在 1、3、5、7 拍，老狗的小鼓在 2、4、6、8 拍。',[[0,2,4,6],[1,3,5,7],[],[]]],['加上旋律！貓咪的手風琴跟小鼓同時，公雞的小喇叭在 1、2、3、5、6、7 拍。',[[0,2,4,6],[1,3,5,7],[1,3,5,7],[0,1,2,4,5,6]]],['換你作曲！每種樂器至少排 2 格，排好就上臺演出。',null]];
 let m=0,play=false,t0=0,last=-1,msg='',show=0,M=INS.map(()=>Array(8).fill(0)),box=null,B;const mine=()=>{const s=save.fband;return typeof s==='string'&&s.length===32?INS.map((_,i)=>[...s.slice(i*8,i*8+8)].map(Number)):null;};
 const S=open('band','#5a3a6a','#c89a5a','',(g,W,H,now)=>{const f=fs(W);if(!HAS('mg_ff_band')){const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,'#4a2f5a');a.addColorStop(1,'#a8683a');g.fillStyle=a;g.fillRect(0,0,W,H);for(let i=0;i<7;i++){g.fillStyle=i%2?'#a82a3a':'#8a1f30';g.fillRect(i*W/7,0,W/7+1,H*.075);}}
   let st=-1;if(play){st=Math.floor((now-t0)/250)%8;if(st!==last){last=st;INS.forEach((I,i)=>M[i][st]&&I[5](st));}}
   note(g,W,H*.085,MS[m][0]);const top=H*.27,rh=Math.min(H*.12,W*.24),lx=W*.27,cw=(W*.96-lx)/8,cs=Math.min(cw,rh)*.86;box={top,rh,lx,cw};
   INS.forEach((I,i)=>{const y=top+i*rh,on=play&&M[i][st];rr(g,W*.02,y+2,W*.96,rh-5,12,'#fff3dcdd');pic(g,I[3],W*.08,y+rh*.93,Math.min(rh*.9,W*.135),on?-rh*.12:0,on?.12:0);g.fillStyle='#4a2f1a';g.textAlign='left';g.font='900 '+Math.round(Math.min(f*.9,W*.036))+'px '+N;g.fillText(I[1],W*.155,y+rh*.55);if(on)txt(g,I[2],W*.19,y+rh*.3,f);
    for(let s=0;s<8;s++){const x=lx+(s+.5)*cw,yy=y+rh/2;rr(g,x-cs/2,yy-cs/2,cs,cs,cs*.24,play&&s===st?'#ffe27a':s%2?'#e0cfae':'#cdb88e');if(M[i][s])rr(g,x-cs*.38,yy-cs*.38,cs*.76,cs*.76,cs*.2,I[4]);}});
   g.fillStyle='#fff';g.textAlign='center';g.font='900 '+Math.round(f*.9)+'px '+N;for(let s=0;s<8;s++)g.fillText(s+1,lx+(s+.5)*cw,top-6);if(msg)note(g,W,top+rh*4+8,msg);},
  (x,y)=>{if(!box||show)return;const s=Math.floor((x-box.lx)/box.cw),i=Math.floor((y-box.top)/box.rh);if(s<0||s>7||i<0||i>3)return;M[i][s]^=1;msg='';if(M[i][s])INS[i][5](s);});
 B=bar(S);const go=v=>{play=v;t0=performance.now();last=-1;ui();},ui=()=>{S.T.textContent=`樂隊合奏　${m+1}／3`;B.clear();B.add(play?'停止':'播放',()=>go(!play),'#3a8ad0');if(!play||m<2)B.add('清空',()=>{M=INS.map(()=>Array(8).fill(0));msg='';},'#8a7a6a');B.add(m<2?'檢查':'上臺演出',chk,'#e2553d');};
 const chk=()=>{const T=MS[m][1];if(T){const bad=T.findIndex((L,i)=>M[i].some((v,s)=>!!v!==L.includes(s)));if(bad>=0){snd('no');const s=M[bad].findIndex((v,j)=>!!v!==T[bad].includes(j));msg=`${INS[bad][0]}的${INS[bad][1]}，第 ${s+1} 拍再看一次。${M[bad][s]?'這一拍不用出聲。':'這一拍要出聲。'}`;return;}
   snd('ok');m++;msg=m===1?'蹦恰、蹦恰！這就是波卡的心跳。':'好棒！接下來沒有標準答案。';const s0=mine();if(m===2&&s0&&s0.some(r=>r.some(Boolean)))M=s0;go(true);return;}
  const few=M.findIndex(r=>r.filter(Boolean).length<2);if(few>=0){snd('no');msg=`${INS[few][0]}只能站在旁邊看，好可憐。至少給${INS[few][1]} 2 格吧！`;return;}
  save.fband=M.map(r=>r.map(Number).join('')).join('');Q().ff_blas=1;store();S.close();say([[n,'……（擦眼淚）這首曲子，我可以收進樂譜嗎？'],['驢子','我們四個，居然唱同一首歌！'],['老狗','這次連拍子都一樣！'],['小紅帽','閉著眼睛，也聽得出來誰是誰耶。'],[n,'因為每種樂器的「音色」不一樣。就算吹同一個音，小喇叭還是小喇叭，驢子還是驢子。'],...j9Reward('ff_blas_d',70)]);FOOD.stamp('blas');};
 S._t={set:(i,s)=>{M[i]=Array(8).fill(0);s.forEach(j=>M[i][j]=1);},chk};window.__ff=S;try{audioWake();}catch(e){}ui();}
/* =========================== 三、端果汁大賽 =========================== */
const TB=[[400,[20,40,80],15,'草地'],[600,[20,60,120],35,'石板地'],[800,[50,100,200],5,'下過雨的泥地']],BP=[.22,.46,.7,.9],best=T=>T[1].find(a=>T[0]/a<=T[2]);   // 總重 gw、桌腳總面積 cm²、地面最多承受 gw/cm²
function cups(){const n='果汁老闆';let r=0,x=0,v=0,th=0,w=0,J=1,hold=false,ph='walk',pick=-1,t=0,ok=0,sum=0,drops=[],B;
 const S=open('cup','#7ac4ee','#b8834e','',(g,W,H,now,S)=>{const dt=S.dt||.016,f=fs(W);t+=dt;back(g,W,H,H*.5,now,0,'cup');const T=TB[r],gy=H*.68;
   if(ph==='walk'){const a=hold?.34:v>0?-.42:0,v0=v;v=Math.max(0,Math.min(.24,v+a*dt));x+=v*dt;const ac=(v-v0)/Math.max(.001,dt),x0=x-v*dt;w+=(-th*38-w*1.5-ac*20)*dt;if(BP.some(q=>x0<q&&x>=q)){w+=(w<0?-1:1)*v*11;if(v>.15)snd('hit');}th+=w*dt;if(Math.abs(th)>.2){J=Math.max(0,J-(Math.abs(th)-.2)*dt*2.4);if(Math.random()<.5)drops.push([W*.42+(th>0?-1:1)*Math.min(W*.11,H*.07),gy-H*.2,-Math.sign(th)*40*Math.random(),-60,0]);}if(x>=1){x=1;ph='ask';hold=false;sum+=J;t=0;snd('ok');ui();}}
   /* 地面往後捲 */
   if(HAS('mg_ff_cup')){if(ph==='walk')for(let i=0;i<16;i++){const px=((i*W*.19-x*W*3)%(W*3.04)+W*3.04)%(W*3.04)-W*.2,py=gy-H*.05+(i*37%11)*H*.011;el(g,px,py,W*.014,H*.004,'#b99a6a88');if(i%3===0){el(g,px+W*.05,py-3,5,3,'#6aa04a');el(g,px+W*.05,py-8,4,4,i%2?'#fff':'#ffd34a');}}}else for(let i=0;i<14;i++){const px=((i*W/6-x*W*3)%(W*2.33)+W*2.33)%(W*2.33)-W*.2;pic(g,i%3?'d_fflag':'d_fpole',px,H*.52,H*(i%3?.15:.24));}
   if(ph==='walk'){for(const q of BP){const sx=W*.42+(q-x)*W*3;if(sx>-40&&sx<W+40){el(g,sx,gy+3,W*.045,H*.014,'#6a6a72');el(g,sx-W*.01,gy,W*.028,H*.009,'#a8a8b0');}}const px=W*.42,bb=x*60;pic(g,'fire',px-W*.03,gy,H*.2,-Math.abs(Math.sin(bb))*H*.012);
    const ty=gy-H*.2-H*.012*Math.abs(Math.sin(bb)),tw=Math.min(W*.34,H*.2);rr(g,px-tw/2,ty,tw,H*.014,5,'#8a5a34');for(let i=0;i<4;i++){const cx=px-tw*.37+i*tw*.245,cw=tw*.17,ch=H*.055,yy=ty-ch;rr(g,cx-cw/2,yy,cw,ch,4,'#ffffffb0');const lv=ch*.86*J,s=Math.tan(Math.max(-.7,Math.min(.7,th)))*cw*.9;g.fillStyle='#ffb62e';g.beginPath();g.moveTo(cx-cw/2+2,ty-2);g.lineTo(cx-cw/2+2,Math.min(ty-2,ty-2-lv-s/2));g.lineTo(cx+cw/2-2,Math.min(ty-2,ty-2-lv+s/2));g.lineTo(cx+cw/2-2,ty-2);g.fill();for(let b=0;b<3;b++)el(g,cx-cw*.2+b*cw*.2,ty-4-((now/30+b*17+i*9)%Math.max(4,lv)),2,2,'#fff9');g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(cx+cw/2+3,yy+ch*.5,ch*.22,-1.4,1.4);g.stroke();}
    drops=drops.filter(d=>{d[4]+=dt;d[3]+=500*dt;d[0]+=d[2]*dt;d[1]+=d[3]*dt;el(g,d[0],d[1],3,5,'#ffb62e');return d[4]<.6;});
    rr(g,W*.06,H*.745,W*.88,14,7,'#fff8');rr(g,W*.06,H*.745,W*.88*x,14,7,'#5ab06a');txt(g,'桌子',W*.9,H*.735,f);txt(g,`果汁剩 ${Math.round(J*100)}%`,W/2,H*.2,f+6,J>.6?'#fff':'#c8303a');if(x<.12)note(g,W,H*.23,'按住「往前走」。碰到石頭會顛一下，先放開、慢慢過，果汁才不會灑。');else if(Math.abs(th)>.2)txt(g,'灑出來了！慢一點！',W/2,H*.27,f+4,'#c8303a');}
   else{const A=pick<0?T[1][1]:T[1][pick],p=T[0]/A,good=pick>=0&&p<=T[2],top=A===best(T),sink=pick<0?0:good?0:Math.min(1,t*1.4)*H*.07,cx=W/2,Z=Math.min(W,H*.6),ty=gy-H*.17+sink,lw=Z*(.02+.028*Math.log2(A/20+1));
    for(const s of [-1,1])rr(g,cx+s*Z*.2-lw/2,ty,lw,H*.17,4,'#8a5a34');rr(g,cx-Z*.3,ty-H*.02,Z*.6,H*.025,6,'#c89a5a');for(let i=0;i<4;i++){const q=cx-Z*.2+i*Z*.13;rr(g,q-Z*.035,ty-H*.075,Z*.07,H*.055,4,'#ffb62e');rr(g,q-Z*.04,ty-H*.08,Z*.08,H*.012,4,'#fff');}g.fillStyle='#8a6238';g.fillRect(0,gy,W,H*.4);el(g,cx-Z*.2,gy,Z*.09,H*.012,'#6a4826');el(g,cx+Z*.2,gy,Z*.09,H*.012,'#6a4826');
    note(g,W,H*.2,`桌子加果汁共重 ${T[0]} gw。${T[3]}每 cm² 只能承受 ${T[2]} gw，桌腳總面積選哪個，不會陷下去，又最省木頭？`);
    if(pick>=0&&t>.6)note(g,W,H*.73,`${T[0]} ÷ ${A} = ${p} gw/cm²，${top?`沒有超過 ${T[2]}，站得穩又省木頭！`:good?`站得住，可是 ${best(T)} cm² 就夠了，老闆心疼木頭。`:`超過 ${T[2]}，陷下去了！面積要大一點，壓力才會變小。`}`,top?'#e4f8e0f2':'#ffe4dcf2');}});
 B=bar(S);const ui=()=>{S.T.textContent=`端果汁　第 ${r+1}／3 桌`;B.clear();if(ph==='walk'){const e=B.add('往前走',ev=>{ev.preventDefault();hold=true;try{e.setPointerCapture(ev.pointerId);}catch(_){}} ,'#3a8a4a',1);e.style.minHeight='84px';e.style.width='70%';e.style.fontSize='24px';e.onpointerup=e.onpointercancel=()=>hold=false;}
  else if(pick<0)TB[r][1].forEach((a,i)=>B.add(a+' cm²',()=>{pick=i;t=0;const g=a===best(TB[r]);if(g)ok++;snd(g?'ok':'no');ui();},['#c8803a','#5a8a3a','#3a7ab0'][i]));
  else B.add(r<2?'下一桌':'收工',()=>{if(r>=2)return end();r++;x=v=th=w=0;J=1;pick=-1;ph='walk';ui();},'#e2553d');};
 const end=()=>{S.close();const j=Math.round(sum/3*100),w2=j>=50&&ok>=2;if(w2)Q().ff_apfel=1;store();say([[n,w2?`三桌平均還剩 ${j}% 的果汁，桌子答對 ${ok} 張。你被錄取了！薪水是……一杯蘋果汁。`:j<50?`只剩 ${j}%……客人說他們點的是蘋果汁，不是蘋果味的托盤。`:`桌腳選錯 ${3-ok} 張。記得：重量不變，面積越大，壓力越小。`],...(w2?[['小紅帽','為什麼一打開瓶蓋，泡泡就一直冒？'],[n,'瓶子裡壓力大，二氧化碳乖乖溶在果汁裡。蓋子一開，壓力變小，它們就「汽」呼呼跑出來了。']]:[]),...j9Reward('ff_apfel_d',Math.round(j/3)+ok*15)]);if(w2)FOOD.stamp('apfel');};
 S._t={get s(){return{x,v,th,J,ph,r};},hold:b=>hold=b};window.__ff=S;ui();}
/* =========================== 全島大合跳 =========================== */
function party_(){const n='慶典司儀',P=[['d_witch',.12],['d_tailor6',.3],['d_giant4',.5,1.75],['d_ski6',.7],['d_boat6',.88]],F=[['donkey',.1],['d_dog6',.27],['fire',.5,1.15],['d_cat6',.73],['d_cock6',.9]],C=[...Array(70)].map((_,i)=>[Math.random(),Math.random(),Math.random(),i%5]);let B,FW=[];
 ready(()=>{const S=open('all','#1a2050','#b8834e','',(g,W,H,now,S)=>{const b=TUNE.beat(),f=fs(W),dt=S.dt||.016;back(g,W,H,H*.52,now,1,'all');
   if(Math.floor(b)%4===0&&(!FW.length||b-FW[FW.length-1].b>2))FW.push({b,x:W*(.15+Math.random()*.7),y:H*(.17+Math.random()*.14),c:['#ffd34a','#ff7a8a','#7ad0ff','#a8f08a'][Math.floor(Math.random()*4)]});FW=FW.filter(o=>b-o.b<3);for(const o of FW){const q=(b-o.b)/3,R=W*.2*(1-(1-q)**3);g.globalAlpha=1-q;for(let i=0;i<16;i++){const a=i*Math.PI/8;el(g,o.x+Math.cos(a)*R,o.y+Math.sin(a)*R+q*q*30,3.2,3.2,o.c);el(g,o.x+Math.cos(a)*R*.6,o.y+Math.sin(a)*R*.6+q*q*30,2.2,2.2,'#fff');}g.globalAlpha=1;}
   pic(g,'d_fwheel',W*.16,H*.54,H*.24);pic(g,'d_fpole',W*.85,H*.54,H*.27);
   const u=Math.min(H*.115,W*.24),sw=Math.sin(b*Math.PI/2)*.07,hop=i=>-Math.abs(Math.sin((b+i*.5)*Math.PI))*u*.16,turn=Math.floor(b/4)%2;
   P.forEach(([k,x,z=1.1],i)=>pic(g,k,W*x,H*.645,u*z,hop(i),sw,turn));const pk=Math.max(0,1-(b%1)*1.6),ps=[1,2,1,3][Math.floor(((b%4)+4)%4)];[['d_fgirl',.2],['d_fjman',.4,1.1],['d_fhman',.61],['d_fboy',.81]].forEach(([k,x,z=1],i)=>pic(g,k,W*x,H*.735,u*z,hop(i+.5),sw,turn));F.forEach(([k,x,z=1],i)=>pic(g,k,W*x,H*.83,u*z,hop(i+1),-sw,!turn));
   for(const c of C){const y=((c[1]+now/9000*(.6+c[2]))%1)*H,x=c[0]*W+Math.sin(now/600+c[2]*9)*14;g.save();g.translate(x,y);g.rotate(now/300+c[2]*6);g.fillStyle=['#ffd34a','#e2453a','#3a8ad0','#5ab06a','#fff'][c[3]];g.fillRect(-4,-3,8,6);g.restore();}
   txt(g,['跳！','轉圈！','拍手！','一起唱！'][Math.floor(b/4)%4],W/2,H*.165,f*1.7);});S.T.textContent='黑森林豐收節　全島大合跳';B=bar(S);B.add('散場',()=>{S.close();const first=!Q().ff_all;if(first){Q().ff_all=1;save.gold+=500;save.items.pie=(save.items.pie||0)+3;}store();hud();
    say([['巨人','我以前覺得，跳錯一步，大家就會笑我。'],['驢子','有啊，我們剛剛都在笑。'],['巨人','……對耶。可是我也在笑。'],[n,'明年的豐收節，也請大家來跳錯！'],['小紅帽','我可以帶奶奶來嗎？'],[n,'當然！奶奶喝蘋果汁，免費續杯。'],...(first?[['系統','豐收節圓滿結束！獲得 💰500、🥧蘋果派 ×3。想再跳，隨時找慶典司儀。']]:[])]);},'#e2553d');window.__ff=S;TUNE.start(1);});}
/* =========================== 薑餅愛心 =========================== */
const HW=['你很「薑」喔','餅肩作戰','心想事成','先休息再努力','下次會更好','謝謝你陪我'],hsvg=t=>`<svg viewBox="-60 -30 120 120" width="230" height="230">${HEART(0,0,1.2,'#a8602a')}<text x="0" y="40" text-anchor="middle" font-size="${t.length>5?11:13}" font-weight="900" fill="#fff" stroke="#7a3a1a" stroke-width="3" paint-order="stroke">${t}</text></svg>`;
function heart(){const n='薑餅阿姨',mk=t=>{if(save.gold<30){snd('no');return say([[n,'一個 30 元。……錢不夠？去端果汁賺一點吧，老闆很缺人。']]);}save.gold-=30;save.fheart=t;save.items.pie=(save.items.pie||0)+1;Q().ff_herz=1;store();hud();snd('win');
  modal(`<div style="text-align:center">${hsvg(t)}</div><p style="text-align:center"><b>薑餅愛心完成！</b><br>薑餅阿姨多送你一塊 🥧蘋果派。</p><button id="mdX" style="${mbtn}">掛在脖子上</button>`,m=>{m.querySelector('#mdX').onclick=()=>{modalX();FOOD.stamp('herz');};});};
 say([[n,'薑餅愛心，30 元！用糖霜寫一句話，掛在脖子上，或是送給重要的人。'],...(save.fheart?[['小紅帽',`我上次寫的是「${save.fheart}」。`]]:[['小紅帽','可以吃嗎？'],[n,'可以。不過大家都捨不得吃，掛到明年，硬得可以敲釘子。']])],[...HW.map(t=>[t,()=>mk(t)]),['先不要']]);}
/* ---------- 人物 ---------- */
const mc=()=>{const n='慶典司儀';if(!done6())return say([[n,'這裡本來要辦豐收節的……告示說「不准跳舞、不准唱歌」，巨人還住在上面，誰敢來？'],['小紅帽','等我們一下！'],[n,'好。我把旗子先收著，不收太遠。']]);
 const c=ST(),L=[['拍鞋舞','schuh'],['樂隊合奏','blas'],['端果汁大賽','apfel']].filter(a=>!FOOD.has(a[1])).map(a=>a[0]);
 if(!Q().ff_in){Q().ff_in=1;store();return say([[n,'各位先生、各位女士、各位驢子！黑森林豐收節，正式開始！'],['葛麗特','哇——有摩天輪！有薑餅！'],[n,'這種慶典最有名的在慕尼黑。1810 年王子結婚，全城的人在草地上慶祝、看賽馬，太好玩了，所以每年都辦。'],['小紅帽','那邊那杯冒泡泡的，是大人喝的嗎？'],['果汁老闆','未滿十八歲？蘋果汁！滿十八歲？……也是蘋果汁。我只賣這個！'],[n,'去玩吧！拍鞋舞、樂隊合奏、端果汁大賽，三樣都過關，回來找我，全島一起跳舞！']]);}
 if(c<3)return say([[n,`還有「${L.join('」「')}」沒過關。三樣都完成，我就請全島的人一起來跳舞！`]]);
 say([[n,Q().ff_all?'還想再跳一次嗎？我的皮短褲已經準備好了。':'三樣都過關了！大家——過來——集——合——！']],[['全島大合跳！',party_],['等一下']]);};
const W2=[['慶典司儀','d_fmc',13,22,mc,1],
 ['拍鞋舞者漢斯','d_fboy',9,20,()=>say([['拍鞋舞者漢斯','這是巴伐利亞的「拍鞋舞」！拍大腿、拍鞋底、踏腳。以前的年輕人，用它來吸引喜歡的人。'],['小紅帽','有用嗎？'],['拍鞋舞者漢斯','我跳了十年。……大腿變得很強壯。']],[['一起跳',dance],['等一下']])],
 ['樂隊長','d_fcond',11,18,()=>say([['樂隊長','波卡舞曲的祕密只有兩個字：「蹦」「恰」。低音號蹦、小鼓恰，腳就會自己動。'],['小紅帽','我的腳真的在動！'],['樂隊長','那是因為你站在我的腳上。']],[['排節奏',band],['等一下']])],
 ['果汁老闆','d_fjman',15,20,()=>say([['果汁老闆','德國的服務生，一次可以端十幾杯！你先從四杯開始。'],['小紅帽','灑出來怎麼辦？'],['果汁老闆','走得快不難，走得「穩」才厲害。送到以後，還要幫我選桌腳，不然桌子會陷進土裡。']],[['我來端！',cups],['等一下']])],
 ['薑餅阿姨','d_fhman',7,23,heart],
 ['紅毛球莉莎','d_fgirl',10,23,null,0,['這頂紅毛球帽是黑森林的傳統帽子。結婚以後，毛球就換成黑色的。','我的帽子有十四顆毛球。走在森林裡，蝴蝶以為我是花，松鼠以為我是樹。','皮短褲和拍鞋舞是巴伐利亞的，毛球帽是黑森林的。都是德國，可是各有各的樣子！']]];
for(const [name,art,x,y,act,al,sayL] of W2){const w={name,art,x:x+OX,y};if(!al)w.when=done6;if(act)w.act=act;if(sayL)w.say=sayL;WALKERS.push(w);}wander=null;
const TALKD={d_fpole:[['小紅帽','好高的花環柱！'],['紅毛球莉莎','大家抓著彩帶，繞著它跳舞。繞錯方向，就會變成「人肉粽子」。']],d_fwheel:[['葛麗特','我要坐！'],['鐵亨利','我、我在下面幫大家拿外套就好……'],['叮叮','摩天輪轉得又慢又穩，速率不變，可是方向一直在變喔。']],d_ftable:[['小紅帽','桌布是藍白色的格子！'],['果汁老闆','藍白菱格是巴伐利亞的顏色，代表藍天和白雲。']],d_fflag:[['系統','藍白菱格旗在風裡啪啪響。']]};
for(const k in TALKD)J9DI[k]=()=>say(TALKD[k]);J9DI.d_fjuice=()=>W2[3][4]();J9DI.d_fheart=heart;
{const m0=j9SQMark;j9SQMark=o=>{if(o&&o.name){if(o.name==='慶典司儀')return !done6()?'':!Q().ff_in||(ST()===3&&!Q().ff_all)?'！':'';const k={拍鞋舞者漢斯:'schuh',樂隊長:'blas',果汁老闆:'apfel',薑餅阿姨:'herz'}[o.name];if(k)return FOOD.has(k)?'':'？';}return m0(o);};}
/* 冒險手冊的任務頁加一張卡 */
{const i=HBT.indexOf('任務');if(i>=0){const h0=HB[i];HB[i]=()=>h0()+(done6()?`<h4>慶典</h4><div class="card"><div><b>黑森林豐收節</b> <span class="tag ${Q().ff_all?'':'go1'}">${Q().ff_all?'完成':'進行中'}</span><br><small>島的西邊廣場。活動 ${ST()} / 3${ST()===3&&!Q().ff_all?'，找慶典司儀開始大合跳！':''}</small></div></div>`:'');}}
window.FEST={dance,band,cups,party:party_,heart,TUNE};
})();
