/* 理化大魔王：全班一起打老師的超級 Boss。作者：辛巴王
 * 這份程式由 build-boss.js 嵌進 stand.js 的戰鬥畫面（BATTLE_TPL）裡，只在 CFG.mode==='boss' 時執行。
 * 規則：
 *  - 每位上線的同學用自己手機連續答題；答對就打魔王（連對 5 題＝大招 3 倍傷害），答錯鎖 2 秒。
 *  - 老師（魔王）也答題：答對就出招，打在「每一位」同學身上；連對 5 題放大招。老師不答題時魔王每隔幾秒自己出招。
 *  - 魔王打到每位同學的傷害，依那位同學最近 6 題的答對率減免：全對只受約 25%，全錯受約 90%。
 *  - 魔王血量 = 人數 × 每人血量（可選難度）；全班倒光魔王贏；時間到魔王撐住也算魔王贏。 */
function bossMain() {
  S = { phase: 'boss', units: {}, stats: { A: newStats(), B: newStats() }, qUsed: {}, rt: null };
  var NAME = CFG.bossName || '理化大魔王';
  var DIFF = { easy: { n: '簡單', hp: 600 }, norm: { n: '普通', hp: 900 }, hard: { n: '困難', hp: 1500 } };
  var P = { BASE: 26, LVK: .04, ULT: 3, ATK: 11, BULT: 2.2, WIN: 6, RED: .85, LOCK: 2000, LIMIT: 12 * 60, GAP_T: 14000, GAP_A: 7000 };
  if (CFG.bossP) Object.keys(CFG.bossP).forEach(function (k) { P[k] = CFG.bossP[k]; });
  var B = { phase: 'lobby', diff: CFG.bossDiff || 'norm', teach: CFG.bossTeach !== false, boss: { hp: 1, mx: 1 }, army: {}, T: null, end: 0, lastAtk: 0, atking: false, over: false, hpPer: 900, tot: 0, atkN: 0, spr: null, hurtAt: 0, qn: 0, timer: 0 };
  var ROS = {}; (CFG.roster || []).forEach(function (m) { ROS[m.seat] = m; });
  var SNAP = 0;
  var css = document.createElement('style');
  css.textContent = '.bossbox{position:absolute;left:0;right:0;top:0;height:55%;display:flex;justify-content:center;align-items:flex-end;z-index:3;pointer-events:none}' +
    '.bossbox canvas,.bossbox img{height:100%;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 8px 6px rgba(0,0,0,.45))}' +
    '.bossbox.shake{animation:shake .42s}.bossbox .float{top:18%;z-index:30}' +
    '.bgrid{position:absolute;left:0;right:0;bottom:0;top:55%;display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--cw,72px),1fr));gap:4px;padding:4px 8px 6px;align-content:end;z-index:4}' +
    '.bc{position:relative;background:rgba(24,16,34,.82);border:2px solid #5b4775;border-radius:9px;display:flex;flex-direction:column;align-items:center;padding:2px 3px 3px;min-width:0;transition:opacity .4s,filter .4s}' +
    '.bc img{height:var(--ch,34px);width:auto;max-width:100%;object-fit:contain;transform:scaleX(-1)}' +
    '.bc .nm{font-size:10px;line-height:1.1;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;color:var(--text)}.bc .nm b{color:var(--gold-2);margin-right:2px}' +
    '.bc .h{width:100%;height:6px;background:#0d0912;border-radius:9px;overflow:hidden;margin-top:1px}.bc .h i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#4fbf6d,#9be38f);transition:width .3s}.bc .h i.low{background:linear-gradient(90deg,#e0503c,#ffb15c)}' +
    '.bc .dots{display:flex;gap:2px;margin-top:2px;height:5px}.bc .dots i{width:5px;height:5px;border-radius:50%;background:#3a2c4d}.bc .dots i.y{background:#5cc97a}.bc .dots i.n{background:#ff6b5a}' +
    '.bc.off{opacity:.4}.bc.dead{filter:grayscale(1);opacity:.4}.bc.dead::after{content:"✕";position:absolute;top:2px;right:5px;color:#ff6b5a;font-weight:900;font-size:14px}' +
    '.bc.hit{animation:bchit .4s}@keyframes bchit{20%{transform:translateX(-4px);filter:brightness(2.2)}50%{transform:translateX(3px)}}' +
    '.bc .pop{position:absolute;left:50%;top:-4px;transform:translateX(-50%);font-family:var(--f-num);font-weight:700;font-size:15px;color:#ff8a7a;-webkit-text-stroke:3px #2a1430;paint-order:stroke;pointer-events:none;animation:bcpop 1s forwards;z-index:5}' +
    '@keyframes bcpop{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-26px)}}' +
    '.stage.doom{filter:saturate(1.4) hue-rotate(-18deg) contrast(1.15)}.bsel{display:flex;gap:6px;flex-wrap:wrap}.bsum{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;color:var(--sub)}';
  document.head.appendChild(css);
  var stage = $('#stage'); ['.sun', '.cloud', '.hills', '.ground-line'].forEach(function (s) { stage.querySelectorAll(s).forEach(function (e) { e.style.opacity = '.35'; }); });
  stage.style.background = 'radial-gradient(ellipse 60% 40% at 50% 50%,rgba(150,60,200,.35),transparent 70%),linear-gradient(180deg,#2a1640 0%,#4a2466 40%,#2c1a44 41%,#3a2557 100%)';
  var box = document.createElement('div'); box.className = 'bossbox'; stage.appendChild(box);
  var grid = document.createElement('div'); grid.className = 'bgrid'; stage.appendChild(grid);
  $('#restart').hidden = true; $('#order').hidden = true;
  $('#nameA').textContent = '全班'; $('#nameB').textContent = NAME;
  document.title = NAME;
  $('#quit').onclick = function () { post({ t: 'cb-close' }); };


  /* ---------- 特效引擎與音樂（與單機版 boss.html 相同） ---------- */
var AC=null;
function au(){if(!Snd.on)return null;try{if(!AC){var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;AC=new A()}if(AC.state==='suspended')AC.resume()}catch(e){return null}return AC}
function mf(m){return 440*Math.pow(2,(m-69)/12)}
function tone(f,d,ty,v,t0,f2){var c=au();if(!c||SV.mute)return;var t=c.currentTime+(t0||0),o=c.createOscillator(),g=c.createGain();o.type=ty||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(Snd.out(c,'s'));o.start(t);o.stop(t+d+.02)}
function arp(ms,d,v,t0,st,ty){ms.forEach(function(m,i){tone(mf(m),d,ty||'square',v,(t0||0)+i*st)})}
var NBUF=null;
function noise(d,v,t0){var c=au();if(!c||SV.mute)return;if(!NBUF){var n=c.sampleRate*1.5,a;NBUF=c.createBuffer(1,n,c.sampleRate);a=NBUF.getChannelData(0);for(var i=0;i<n;i++)a[i]=Math.random()*2-1}
  var t=c.currentTime+(t0||0),s=c.createBufferSource(),g=c.createGain();s.buffer=NBUF;g.gain.setValueAtTime(v||.3,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(Snd.out(c,'s'));s.start(t,Math.random()*.4,d+.05)}
var FX={ok:function(){tone(784,.07,'square',.12);tone(1175,.1,'square',.12,.06)},no:function(){tone(260,.28,'sawtooth',.16,0,110)},hit:function(){noise(.14,.4);tone(160,.16,'sine',.4,0,55)},
 boss:function(){noise(.3,.5);tone(90,.3,'sawtooth',.35,0,40)},blk:function(){tone(1200,.08,'triangle',.25);tone(1800,.12,'triangle',.18,.03)},
 up:function(){arp([60,64,67,72],.12,.16,0,.09)},win:function(){arp([72,76,79,84,79],.14,.18,0,.13);tone(mf(84),.6,'square',.18,.65)},lose:function(){tone(440,.6,'square',.2,0,90)},
 charge:function(){tone(110,.45,'sawtooth',.1,0,820);tone(220,.45,'sine',.12,0,1200)},whoosh:function(){noise(.22,.22);tone(1400,.22,'sine',.07,0,180)},
 beam:function(){tone(90,.7,'sawtooth',.22,0,260);tone(660,.6,'square',.07,0,1500);noise(.5,.25)},rumble:function(){noise(.7,.35);tone(50,.7,'sawtooth',.3,0,30)},
 crit:function(){noise(.4,.6);tone(140,.4,'sine',.6,0,30);arp([72,79,84,91],.2,.12,.05,.05)},bigboom:function(){noise(.7,.7);tone(70,.6,'sawtooth',.5,0,22);tone(140,.4,'square',.2,0,40)},
 ultcharge:function(){tone(70,1.3,'sawtooth',.16,0,720);tone(73,1.3,'sawtooth',.13,0,740);tone(140,1.3,'sine',.2,0,1500);arp([57,60,64,69,72,76,81,84],.16,.09,.1,.14)},
 ultfire:function(){noise(.7,.55);tone(60,1,'sawtooth',.45,0,20);arp([69,73,76,81],.5,.13,0,.03)},
 ulthit:function(){noise(.07,.38);tone(240+Math.random()*160,.09,'square',.13,0,90);tone(90,.12,'sine',.35,0,45)},
 ultboom:function(){noise(1.4,.9);tone(55,1.2,'sawtooth',.65,0,16);tone(110,.9,'square',.28,0,28);tone(30,1.4,'sine',.7,0,20);arp([60,64,67,72,76,79,84],.7,.1,.05,.04)},
 chalk:function(){noise(.05,.3);tone(2200+Math.random()*900,.05,'square',.06,0,900)},
 bcharge:function(){tone(55,.9,'sawtooth',.22,0,330);tone(58,.9,'sawtooth',.18,0,350);arp([45,46,45,46,45,46],.12,.12,0,.13,'sawtooth')},
 bslash:function(){noise(.35,.6);tone(900,.25,'sawtooth',.18,0,80);tone(60,.4,'sine',.6,0,25)},
 thunder:function(){noise(.5,.55);tone(45,.5,'sawtooth',.4,0,25)},
 bultcharge:function(){tone(40,1.6,'sawtooth',.25,0,220);tone(41.5,1.6,'sawtooth',.2,0,230);arp([45,48,51,54,57,60,63,66],.25,.12,.1,.17,'sawtooth');noise(1.6,.2)},
 bultboom:function(){noise(2,1);tone(35,1.8,'sawtooth',.7,0,14);tone(70,1.4,'square',.35,0,20);tone(28,2,'sine',.8,0,18);arp([57,56,55,54,53,52],.4,.14,.1,.12,'sawtooth')},
 heal:function(){[523,659,784,1047].forEach(function(f,i){tone(f,.2,'sine',.22,i*.07)})}};
var SV={get mute(){return !Snd.on}};
var DUCK={crit:.6,bigboom:.8,boss:.4,rumble:.6,beam:.6,bslash:.7,thunder:.5};
function fx(n){try{FX[n]&&FX[n]();if(DUCK[n])MU.duck(DUCK[n])}catch(e){}}
var MU=(function(){
  var SV={get mute(){return !Snd.on}};
  var MG=null,CP=null,NB=null,timer=null,nextT=0,step=0,ph=1,on=false,lvl=1;
  // 三階段：速度、轉調、層次
  var PH={1:{bpm:138,tr:0},2:{bpm:152,tr:2},3:{bpm:168,tr:3}};
  // 和弦（相對根音）：Am | F | G | E   （第 4 小節為屬和弦，帶半音經過音）
  var ROOT=[0,-4,-2,-5],TRI=[[0,3,7],[0,4,7],[0,4,7],[0,4,7]];
  var KICK=[0,6,8,11],KICK3=[0,3,6,8,10,11,14],SNR=[4,12];
  var BASS=[1,0,1,0,1,0,2,0,1,0,1,1,2,0,1,2];       // 1=根音 2=高八度
  var ARPI=[0,1,2,1,0,1,2,1,0,1,2,1,2,1,2,1];
  // 主旋律（相對 A4，半音）：[步,音,長度]
  var HOOK=[
   [[0,0,3],[3,3,1],[4,7,3],[8,12,2],[10,10,2],[12,7,4]],
   [[0,8,3],[3,7,1],[4,3,3],[8,8,2],[10,7,2],[12,3,4]],
   [[0,10,3],[3,12,1],[4,14,3],[8,12,2],[10,10,2],[12,5,4]],
   [[0,11,2],[2,12,2],[4,14,2],[6,11,2],[8,7,4],[12,6,1],[13,7,1],[14,8,1],[15,7,1]]];
  function ctx(){return au()}
  function init(c){
    if(MG)return;
    CP=c.createDynamicsCompressor();CP.threshold.value=-14;CP.ratio.value=6;CP.attack.value=.003;CP.release.value=.12;
    MG=c.createGain();MG.gain.value=.5;MG.connect(CP);CP.connect(Snd.out(c,'m'));
    var n=c.sampleRate,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(var i=0;i<n;i++)a[i]=Math.random()*2-1;NB=b;
  }
  function env(c,g,t,v,d,a){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d)}
  function osc(c,ty,f,t,d,v,f2,dst,a){var o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env(c,g,t,v,d,a);o.connect(g);g.connect(dst||MG);o.start(t);o.stop(t+d+.03)}
  function nz(c,t,d,v,type,fq){var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=NB;f.type=type;f.frequency.value=fq;env(c,g,t,v,d,.001);s.connect(f);f.connect(g);g.connect(MG);s.start(t,Math.random()*.5,d+.05)}
  function kick(c,t,v){osc(c,'sine',170,t,.2,v||.95,42);nz(c,t,.02,.35,'highpass',2500)}
  function snare(c,t,v){nz(c,t,.16,v||.6,'bandpass',2200);osc(c,'triangle',230,t,.1,.4,120)}
  function hat(c,t,open,v){nz(c,t,open?.13:.035,v||.16,'highpass',7500)}
  function crash(c,t){nz(c,t,.9,.22,'highpass',5000)}
  function bass(c,t,m,d,v){var o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=mf(m);f.type='lowpass';f.Q.value=6;f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(260,t+d);env(c,g,t,v,d*1.1,.003);o.connect(f);f.connect(g);g.connect(MG);o.start(t);o.stop(t+d*1.1+.03)}
  function lead(c,t,m,d,v){var o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='square';o.frequency.value=mf(m);l.frequency.value=6;lg.gain.value=mf(m)*.006;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.setValueAtTime(v*.8,t+d*.8);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.03);l.start(t);l.stop(t+d+.03)}
  function stab(c,t,ms,d,v){ms.forEach(function(m){osc(c,'sawtooth',mf(m),t,d,v,0,0,.006)})}
  function sched(c,t,s){
    var P=PH[ph],sd=60/P.bpm/4,bar=Math.floor(s/16)%8,st=s%16,ch=bar%4,tr=P.tr;
    var r=45+tr+ROOT[ch],tri=TRI[ch];
    // 鼓
    var K=ph===3?KICK3:KICK;if(K.indexOf(st)>=0)kick(c,t,st===0?1:.8);
    if(SNR.indexOf(st)>=0)snare(c,t);
    if(ph===3&&(st===15||(ch===3&&st>=12)))snare(c,t,.35);       // 第 3 階段：幽靈/滾奏
    if(ph===1){if(st%2===0)hat(c,t,st===10,st%4===2?.18:.1)}else{hat(c,t,st%4===2,st%2===0?.17:.09)}
    if(st===0&&bar%4===0&&(bar===0||ph>1))crash(c,t);
    // 低音：機關槍式 8 分音符
    var b=BASS[st];if(b){bass(c,t,b===2?r+12:r,sd*1.7,.3)}
    // 半音下行填充（每 4 小節的最後半拍）
    if(ch===3&&st>=12&&ph>1)bass(c,t,r+((15-st)%2?0:-1),sd*.9,.18);
    // 琶音
    if(ph>1||st%2===0){var ai=ARPI[st],iv=tri[ai%3]+(ai===2&&ph===3?12:0);osc(c,'square',mf(r+24+iv),t,sd*.9,.055,0,0,.002)}
    // 第 2 階段起：管風琴重音
    if(ph>1&&(st===0||st===6||st===10)){stab(c,t,[r+12+tri[0],r+12+tri[1],r+12+tri[2]],sd*2.2,.05)}
    // 主旋律：後 4 小節（第 3 階段全程）
    if(bar>=4||ph===3||ch===3&&ph===2){
      HOOK[ch].forEach(function(n){if(n[0]===st){var lm=69+tr+n[1]+(ph===3&&bar>=4?12:0);lead(c,t,lm,sd*n[2]*.95,.085);if(ph===3)lead(c,t,lm-12,sd*n[2]*.95,.05)}});
    }
  }
  function tick(){
    var c=ctx();if(!c||!on)return;
    if(SV.mute){return}
    var sd=60/PH[ph].bpm/4;
    while(nextT<c.currentTime+.14){
      if(nextT<c.currentTime-.2)nextT=c.currentTime+.02;
      sched(c,nextT,step);step++;nextT+=sd;
    }
  }
  return{
    play:function(p){
      if(SV.mute)return;var c=ctx();if(!c)return;init(c);
      ph=p||1;if(on){return}
      on=true;step=0;nextT=c.currentTime+.08;MG.gain.cancelScheduledValues(c.currentTime);MG.gain.setValueAtTime(.0001,c.currentTime);MG.gain.linearRampToValueAtTime(.5*lvl,c.currentTime+.3);
      clearInterval(timer);timer=setInterval(tick,25);tick();
    },
    phase:function(p){ph=p},
    stop:function(fade){
      on=false;clearInterval(timer);timer=null;
      var c=AC;if(c&&MG){try{MG.gain.cancelScheduledValues(c.currentTime);MG.gain.setValueAtTime(MG.gain.value,c.currentTime);MG.gain.linearRampToValueAtTime(.0001,c.currentTime+(fade===0?.02:.35))}catch(e){}}
    },
    duck:function(d){var c=AC;if(!c||!MG||!on)return;var t=c.currentTime;try{MG.gain.cancelScheduledValues(t);MG.gain.setValueAtTime(MG.gain.value,t);MG.gain.linearRampToValueAtTime(.5*lvl*.3,t+.03);MG.gain.linearRampToValueAtTime(.5*lvl,t+(d||.5))}catch(e){}},
    level:function(v){lvl=v;var c=AC;if(c&&MG&&on){try{MG.gain.cancelScheduledValues(c.currentTime);MG.gain.setValueAtTime(MG.gain.value,c.currentTime);MG.gain.linearRampToValueAtTime(.5*lvl,c.currentTime+.25)}catch(e){}}},
    on:function(){return on}
  };
})();
  var FZ = 0;
var FXC=document.createElement('canvas');FXC.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:35';$('#stage').appendChild(FXC);
var fg=FXC.getContext('2d'),FW=0,FH=0,DPR=1,PT=[],RG=[],BM=[],BL=[],SL=[],PJ=[],OB=[],SP=[],MC=[],PL=[],fxLast=0;
var SPC={};function dotSpr(col){var c=SPC[col];if(c)return c;c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.4,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return SPC[col]=c}
var DIM=document.createElement('div');DIM.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at 50% 50%,rgba(10,4,20,.15),rgba(10,4,20,.82))';$('#stage').appendChild(DIM);
var VIG=document.createElement('div');VIG.style.cssText='position:absolute;inset:0;z-index:22;pointer-events:none;opacity:0;transition:opacity .2s;box-shadow:inset 0 0 70px 24px rgba(255,40,40,.75)';$('#stage').appendChild(VIG);
var fxSz=1;try{new ResizeObserver(function(){fxSz=1}).observe($('#stage'))}catch(e){fxSz=2}
function fxSize(){if(!fxSz)return;if(fxSz===1)fxSz=0;var st=$('#stage');DPR=Math.min(2,window.devicePixelRatio||1);FW=st.offsetWidth;FH=st.offsetHeight;if(FXC.width!==Math.round(FW*DPR)||FXC.height!==Math.round(FH*DPR)){FXC.width=Math.round(FW*DPR);FXC.height=Math.round(FH*DPR)}}
function hitstop(ms){FZ=Math.max(FZ,performance.now()+ms)}
function frozenNow(){return performance.now()<FZ}
var EFX={fire:{cols:['#fff1a8','#ffb23d','#ff5a1f'],sh:'ember',g:-110},water:{cols:['#ffffff','#9fdcff','#3f94ea'],sh:'drop',g:300},wood:{cols:['#d6ff9e','#6fd45a','#2f9a3f'],sh:'leaf',g:80},earth:{cols:['#f0d9a8','#c79a6a','#7e5a36'],sh:'rock',g:620},elec:{cols:['#ffffff','#fff08a','#f2c522'],sh:'spark',g:0},wind:{cols:['#ffffff','#bff5e6','#5fd6c0'],sh:'leaf',g:-40}};
function emit(x,y,n,o){n=Math.min(n,900-PT.length);for(var i=0;i<n;i++){var a=o.a0!=null?o.a0+(o.a1-o.a0)*Math.random():Math.random()*6.283,sp=o.s0+(o.s1-o.s0)*Math.random(),l=(o.l0||.4)+Math.random()*((o.l1||.8)-(o.l0||.4));
  PT.push({x:x+(o.jx||0)*(Math.random()-.5),y:y+(o.jy||0)*(Math.random()-.5),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:o.g||0,dr:o.dr==null?.92:o.dr,life:l,t:0,sz:(o.z0||3)+Math.random()*((o.z1||7)-(o.z0||3)),col:o.cols?o.cols[rnd(o.cols.length)]:(o.col||'#fff'),sh:o.sh||'dot',rot:Math.random()*6.28,vr:(Math.random()-.5)*12,txt:o.txt,add:o.add!==false&&o.sh!=='leaf'&&o.sh!=='rock'&&o.sh!=='paper'})}}
function ring(x,y,col,r1,life,w){RG.push({x:x,y:y,r:6,r1:r1,t:0,life:life||.4,w:w||8,col:col})}
function beam(x1,y1,x2,y2,col,w,life){BM.push({x1:x1,y1:y1,x2:x2,y2:y2,col:col,w:w,t:0,life:life||.35})}
function bolt(x1,y1,x2,y2,col,life,w){BL.push({x1:x1,y1:y1,x2:x2,y2:y2,col:col,t:0,life:life||.22,w:w||4,seed:0,pts:null,nt:0})}
function slash(x,y,ang,len,col,life){SL.push({x:x,y:y,ang:ang,len:len,col:col,t:0,life:life||.28})}
function mcirc(x,y,r,col,life,rev){MC.push({x:x,y:y,r:r,col:col,t:0,life:life,rev:rev})}
function pillar(x,y1,y2,w,col,life){PL.push({x:x,y1:y1,y2:y2,w:w,col:col,t:0,life:life})}
function orb(x,y,r0,r1,dur,col,hold){var o={x:x,y:y,r0:r0,r1:r1,dur:dur,col:col,t:0,out:0,hold:hold};OB.push(o);return o}
function speedlines(x,y,life,col){SP.push({x:x,y:y,t:0,life:life,col:col||'#fff',ln:Array.from({length:46},function(){return{a:Math.random()*6.283,r0:.32+Math.random()*.4,l:.2+Math.random()*.35,w:1+Math.random()*3}})})}
function proj(x1,y1,x2,y2,dur,col,r,f,done){PJ.push({x1:x1,y1:y1,x2:x2,y2:y2,dur:dur,t:0,col:col,r:r,f:f,done:done,x:x1,y:y1})}
function gather(x,y,R,cols,dur,rate,sh){var t0=performance.now(),iv=setInterval(function(){if(performance.now()-t0>dur){clearInterval(iv);return}if(frozenNow())return;for(var i=0;i<rate;i++){var a=Math.random()*6.283,r=R*(.75+Math.random()*.45),l=.3+Math.random()*.18;PT.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r/l,vy:-Math.sin(a)*r/l,g:0,dr:1,life:l,t:0,sz:2+Math.random()*4,col:cols[rnd(cols.length)],sh:sh||'dot',rot:Math.random()*6.28,vr:6,add:true})}},40)}
function burst(x,y,el,pw){
  var f=EFX[el]||EFX.fire;
  emit(x,y,Math.round(14*pw),{cols:f.cols,sh:f.sh,s0:90,s1:260*Math.sqrt(pw)+60,l0:.35,l1:.8+.15*pw,z0:3,z1:6+2*pw,g:f.g,dr:.9});
  emit(x,y,Math.round(10*pw),{col:'#ffffff',sh:'spark',s0:200,s1:520*Math.sqrt(pw),l0:.15,l1:.35,z0:8,z1:16});
  ring(x,y,f.cols[1],70+50*pw,.35+.08*pw,7+2*pw);if(pw>=2)ring(x,y,'#ffffff',110+70*pw,.5,5);
  if(el==='elec')for(var i=0;i<(pw>=2?6:3);i++){var a=Math.random()*6.283,r=60+Math.random()*70*pw;bolt(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,'#fff6a0',.2,3)}
}
function fxUpdate(dt){
  var i,p;
  for(i=PT.length-1;i>=0;i--){p=PT[i];p.t+=dt;if(p.t>=p.life){PT.splice(i,1);continue}var k=Math.pow(p.dr,dt*60);p.vx*=k;p.vy=p.vy*k+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt}
  [RG,BM,BL,SL,SP,MC,PL].forEach(function(L){for(var j=L.length-1;j>=0;j--){L[j].t+=dt;if(L[j].t>=L[j].life)L.splice(j,1)}});
  for(i=OB.length-1;i>=0;i--){var o=OB[i];o.t+=dt;if(o.out){o.out-=dt;if(o.out<=0)OB.splice(i,1)}}
  for(i=PJ.length-1;i>=0;i--){var j=PJ[i];j.t+=dt;var u=Math.min(1,j.t/j.dur),e=u*u*(3-2*u);j.x=j.x1+(j.x2-j.x1)*(u*.6+e*.4);j.y=j.y1+(j.y2-j.y1)*(u*.6+e*.4);
    var f=EFX[j.f]||EFX.fire;emit(j.x,j.y,2,{cols:f.cols,sh:f.sh==='spark'?'dot':f.sh,s0:10,s1:60,l0:.2,l1:.45,z0:3,z1:j.r*.5,g:f.g*.3,dr:.9});
    if(u>=1){PJ.splice(i,1);j.done&&j.done()}}
}
var fxIdle=0;
function fxDraw(){
  var busy=PT.length+RG.length+BM.length+BL.length+SL.length+PJ.length+OB.length+SP.length+MC.length+PL.length;if(!busy){if(fxIdle)return;fxIdle=1}else fxIdle=0;
  fg.setTransform(DPR,0,0,DPR,0,0);fg.clearRect(0,0,FW,FH);var i,p;
  SP.forEach(function(s){var a=1-s.t/s.life,mx=Math.max(FW,FH);fg.save();fg.globalAlpha=Math.min(1,a*1.4)*.75;fg.strokeStyle=s.col;fg.globalCompositeOperation='lighter';s.ln.forEach(function(l){var r0=mx*l.r0,r1=r0+mx*l.l*(1+s.t/s.life);fg.lineWidth=l.w;fg.beginPath();fg.moveTo(s.x+Math.cos(l.a)*r0,s.y+Math.sin(l.a)*r0);fg.lineTo(s.x+Math.cos(l.a)*r1,s.y+Math.sin(l.a)*r1);fg.stroke()});fg.restore()});
  OB.forEach(function(o){var u=Math.min(1,o.t/o.dur),r=o.r0+(o.r1-o.r0)*(1-Math.pow(1-u,3))+Math.sin(o.t*30)*2,a=o.out?Math.min(1,o.out/.2):1;var g=fg.createRadialGradient(o.x,o.y,0,o.x,o.y,r);g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(.35,o.col);g.addColorStop(1,'rgba(0,0,0,0)');fg.save();fg.globalCompositeOperation='lighter';fg.globalAlpha=a;fg.fillStyle=g;fg.beginPath();fg.arc(o.x,o.y,r,0,6.283);fg.fill();fg.restore()});
  PL.forEach(function(q){var u=q.t/q.life,a=u<.2?u/.2:1-(u-.2)/.8,w=q.w*(u<.2?.4+u*3:1.2-(u-.2)*.9);var g=fg.createLinearGradient(q.x-w,0,q.x+w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.35,q.col);g.addColorStop(.5,'#fff');g.addColorStop(.65,q.col);g.addColorStop(1,'rgba(0,0,0,0)');fg.save();fg.globalCompositeOperation='lighter';fg.globalAlpha=Math.max(0,a)*.9;fg.fillStyle=g;fg.fillRect(q.x-w,q.y1,w*2,q.y2-q.y1);fg.restore()});
  MC.forEach(function(m){var u=m.t/m.life,a=u<.15?u/.15:u>.8?(1-u)/.2:1,r=m.r*Math.min(1,.3+u*4),rot=m.t*(m.rev?-1.7:1.7);fg.save();fg.translate(m.x,m.y);fg.scale(1,.34);fg.globalCompositeOperation='lighter';fg.globalAlpha=Math.max(0,a);fg.strokeStyle=m.col;fg.shadowColor=m.col;fg.shadowBlur=22;fg.lineWidth=5;fg.beginPath();fg.arc(0,0,r,0,6.283);fg.stroke();fg.lineWidth=2.5;fg.beginPath();fg.arc(0,0,r*.84,0,6.283);fg.stroke();fg.rotate(rot);fg.strokeStyle='#fff';fg.lineWidth=2.5;
    for(var t=0;t<2;t++){fg.beginPath();for(var k=0;k<=3;k++){var an=t*Math.PI/3+k*Math.PI*2/3;k?fg.lineTo(Math.cos(an)*r*.84,Math.sin(an)*r*.84):fg.moveTo(Math.cos(an)*r*.84,Math.sin(an)*r*.84)}fg.stroke()}
    fg.lineWidth=3;for(var k=0;k<24;k++){var an=k*Math.PI/12;fg.beginPath();fg.moveTo(Math.cos(an)*r*.86,Math.sin(an)*r*.86);fg.lineTo(Math.cos(an)*r*(k%2?.94:1.0),Math.sin(an)*r*(k%2?.94:1.0));fg.stroke()}fg.restore()});
  RG.forEach(function(r){var u=r.t/r.life,e=1-Math.pow(1-u,3);fg.save();fg.globalCompositeOperation='lighter';fg.globalAlpha=1-u;fg.strokeStyle=r.col;fg.lineWidth=r.w*(1-u)+1;fg.shadowColor=r.col;fg.shadowBlur=18;fg.beginPath();fg.arc(r.x,r.y,r.r+(r.r1-r.r)*e,0,6.283);fg.stroke();fg.restore()});
  BM.forEach(function(b){var u=b.t/b.life,w=b.w*(u<.15?u/.15:1-(u-.15)/.85);fg.save();fg.globalCompositeOperation='lighter';fg.lineCap='round';fg.shadowColor=b.col;fg.shadowBlur=26;fg.strokeStyle=b.col;fg.lineWidth=w;fg.beginPath();fg.moveTo(b.x1,b.y1);fg.lineTo(b.x2,b.y2);fg.stroke();fg.strokeStyle='#fff';fg.lineWidth=w*.4;fg.stroke();fg.restore()});
  BL.forEach(function(b){b.nt-=1;if(!b.pts||b.nt<=0){b.nt=2;var n=9,pts=[],dx=b.x2-b.x1,dy=b.y2-b.y1,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;for(var k=0;k<=n;k++){var t=k/n,j=(k===0||k===n)?0:(Math.random()-.5)*len*.22;pts.push([b.x1+dx*t+nx*j,b.y1+dy*t+ny*j])}b.pts=pts}
    fg.save();fg.globalCompositeOperation='lighter';fg.globalAlpha=1-b.t/b.life;fg.lineJoin='round';fg.shadowColor=b.col;fg.shadowBlur=16;[[b.col,b.w+4],['#fff',b.w*.5]].forEach(function(s){fg.strokeStyle=s[0];fg.lineWidth=s[1];fg.beginPath();b.pts.forEach(function(q,k){k?fg.lineTo(q[0],q[1]):fg.moveTo(q[0],q[1])});fg.stroke()});fg.restore()});
  SL.forEach(function(s){var u=s.t/s.life,e=1-Math.pow(1-Math.min(1,u*2.2),3),h=s.len*e/2,c=Math.cos(s.ang),sn=Math.sin(s.ang),w=14*(1-u);fg.save();fg.globalCompositeOperation='lighter';fg.globalAlpha=1-u;fg.fillStyle='#fff';fg.shadowColor=s.col;fg.shadowBlur=20;fg.beginPath();fg.moveTo(s.x-c*h,s.y-sn*h);fg.quadraticCurveTo(s.x-sn*w,s.y+c*w,s.x+c*h,s.y+sn*h);fg.quadraticCurveTo(s.x+sn*w*.4,s.y-c*w*.4,s.x-c*h,s.y-sn*h);fg.fill();fg.restore()});
  PJ.forEach(function(j){var f=EFX[j.f]||EFX.fire,r=j.r;var g=fg.createRadialGradient(j.x,j.y,0,j.x,j.y,r*2);g.addColorStop(0,'#fff');g.addColorStop(.4,j.col);g.addColorStop(1,'rgba(0,0,0,0)');fg.save();fg.globalCompositeOperation='lighter';fg.fillStyle=g;fg.beginPath();fg.arc(j.x,j.y,r*2,0,6.283);fg.fill();fg.restore()});
  for(i=0;i<PT.length;i++){p=PT[i];var u=p.t/p.life,a=Math.max(0,1-u*u),sz=p.sz*(p.sh==='ember'?1-u*.7:1);fg.globalAlpha=a;fg.globalCompositeOperation=p.add?'lighter':'source-over';
    if(p.sh==='dot'||p.sh==='ember'){var r=sz*1.6;fg.drawImage(dotSpr(p.col),p.x-r,p.y-r,r*2,r*2);continue}
    if(p.sh==='spark'){var sp=Math.hypot(p.vx,p.vy)||1;fg.strokeStyle=p.col;fg.lineWidth=Math.max(1.5,sz*.25);fg.lineCap='round';fg.beginPath();fg.moveTo(p.x,p.y);fg.lineTo(p.x-p.vx/sp*sz,p.y-p.vy/sp*sz);fg.stroke();continue}
    var ro=p.sh==='drop'?Math.atan2(p.vy,p.vx):p.rot,cs=Math.cos(ro),sn=Math.sin(ro);fg.setTransform(DPR*cs,DPR*sn,-DPR*sn,DPR*cs,DPR*p.x,DPR*p.y);fg.fillStyle=p.col;
    if(p.sh==='leaf'){fg.beginPath();fg.ellipse(0,0,sz*1.2,sz*.6,0,0,6.283);fg.fill()}
    else if(p.sh==='rock'){fg.fillRect(-sz/2,-sz/2,sz,sz*.8);fg.strokeStyle='rgba(60,40,20,.8)';fg.lineWidth=1;fg.strokeRect(-sz/2,-sz/2,sz,sz*.8)}
    else if(p.sh==='paper'){fg.fillStyle='#fffdf2';fg.fillRect(-sz*.6,-sz*.8,sz*1.2,sz*1.6);fg.fillStyle='#ff6b5a';fg.fillRect(-sz*.4,-sz*.5,sz*.8,2);fg.fillRect(-sz*.4,-sz*.1,sz*.6,2)}
    else if(p.sh==='drop'){fg.beginPath();fg.ellipse(0,0,sz*1.3,sz*.7,0,0,6.283);fg.fill()}
    else if(p.sh==='txt'){fg.font='900 '+Math.round(sz)+'px Fredoka,sans-serif';fg.textAlign='center';fg.textBaseline='middle';fg.lineWidth=4;fg.strokeStyle='#2a0610';fg.strokeText(p.txt,0,0);fg.fillText(p.txt,0,0)}
    fg.setTransform(DPR,0,0,DPR,0,0)}
  fg.globalAlpha=1;fg.globalCompositeOperation='source-over';
}
/* 鏡頭：震動（trauma 平方衰減，大招帶輕微旋轉）與拉近 */
var CAM={tr:0,rot:0,z:1,zt:1,ox:0,oy:0};
function camShake(p,rot){CAM.tr=Math.min(1,CAM.tr+p);CAM.rot=rot?1:0}
function camZoom(z,x,y){CAM.zt=z;if(x!=null){CAM.ox=x;CAM.oy=y}}
function camApply(dt){var st=$('#stage');CAM.tr=Math.max(0,CAM.tr-dt*1.9);CAM.z+=(CAM.zt-CAM.z)*Math.min(1,dt*9);var t2=CAM.tr*CAM.tr,dx=(Math.random()-.5)*2*22*t2,dy=(Math.random()-.5)*2*16*t2,r=CAM.rot?(Math.random()-.5)*2*2.2*t2:0;
  if(t2<.001&&Math.abs(CAM.z-1)<.002){if(st.style.transform)st.style.transform='';return}
  st.style.transformOrigin=CAM.ox+'px '+CAM.oy+'px';st.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px) rotate('+r.toFixed(2)+'deg) scale('+CAM.z.toFixed(3)+')'}
function fxLoop(ts){requestAnimationFrame(fxLoop);var dt=Math.min(.05,(ts-fxLast)/1000||0);fxLast=ts;if(frozenNow())dt=0;fxSize();fxUpdate(dt);fxDraw();camApply(frozenNow()?0:dt)}
function pulse(el,kf,ms){try{el.animate(kf,{duration:ms,easing:'ease-out'})}catch(e){}}
  requestAnimationFrame(fxLoop);
  /* ---------- 魔王動畫 ---------- */
  function Spr() {
    var cv = document.createElement('canvas'), W = 520, H = 430, X = W / 2, Y = H - 4;
    cv.width = W; cv.height = H; box.appendChild(cv);
    var g = cv.getContext('2d'), imgs = {}, cur = 'idle', fi = 0, tm = 0, done = null, hold = false;
    var FPS = { idle: 7, attack: 12, skill: 9, hurt: 12, victory: 8, defeat: 8 };
    function meta(n) { return MON_ANIM && MON_ANIM.boss && MON_ANIM.boss[n]; }
    function img(n) { var m = meta(n); if (!m) return null; if (!imgs[n]) { var i = new Image(); i.src = m.src; imgs[n] = i; } return imgs[n]; }
    function draw() {
      var m = meta(cur), i = img(cur); if (!m || !i || !i.complete || !i.naturalWidth) return;
      g.clearRect(0, 0, W, H); g.drawImage(i, fi * m.w, 0, m.w, m.h, X - m.anchorX, Y - m.groundY, m.w, m.h);
    }
    function tick() {
      var m = meta(cur); if (!m) return;
      if (fi < m.frames - 1) fi++;
      else if (cur === 'idle' || cur === 'victory') fi = 0;
      else if (hold) { }
      else { var d = done; done = null; if (d) d(); else play('idle'); return; }
      draw();
    }
    function play(n, o) {
      o = o || {}; if (!meta(n)) n = 'idle'; if (!meta(n)) return;
      cur = n; fi = 0; done = o.done || null; hold = !!o.hold; clearInterval(tm); tm = setInterval(tick, 1000 / (FPS[n] || 8)); draw();
    }
    ['idle', 'attack', 'skill', 'hurt', 'victory', 'defeat'].forEach(img);
    play('idle');
    return { play: play, cur: function () { return cur; }, el: cv, stop: function () { clearInterval(tm); } };
  }
  function initSpr() {
    if (MON_ANIM && MON_ANIM.boss) { B.spr = Spr(); return; }
    var im = document.createElement('img'); im.src = (typeof STAND !== 'undefined' && STAND.boss) || ''; im.alt = NAME; box.appendChild(im);
  }
  loadMon(['boss'], initSpr);
  function sprPlay(n, o) { if (B.spr) B.spr.play(n, o); }

  /* ---------- 大招特效 ---------- */
  function cutin(img, small, big, c1, c2, flip) {
    var d = document.createElement('div'); d.className = 'cutin';
    d.innerHTML = '<div class="shade"></div><div class="band" style="background:linear-gradient(90deg,' + c1 + ',' + c2 + ')">' + (img ? '<img src="' + img + '" alt="" style="' + (flip ? 'transform:skewY(6deg) scaleX(-1)' : '') + '">' : '') + '<div class="t"><small>' + esc(small) + '</small><b>' + esc(big) + '</b></div></div>';
    stage.appendChild(d); setTimeout(function () { d.remove(); }, 1300);
  }
  function rectIn(el) { var a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; }
  function ultStudent(u) {
    var col = (EL[u.el] && EL[u.el].color) || '#ffd24d', c = grid.querySelector('[data-s="' + u.seat + '"]');
    Snd.fx('cutin'); cutin((STAND || {})[u.el + u.st], u.seat + ' 號 ' + u.name + '・連對 5 題', '全力一擊！', col, '#2b2039');
    setTimeout(function () {
      if (!c) return; var a = rectIn(c), t = rectIn(box), cb = box.getBoundingClientRect(), sb = stage.getBoundingClientRect();
      var ty = cb.top - sb.top + cb.height * .5;
      for (var i = 0; i < 5; i++) (function (i) {
        var s = document.createElement('div'); s.className = 'shot'; s.style.color = col; s.style.left = a.x + 'px'; s.style.top = a.y + 'px'; s.style.zIndex = 40; stage.appendChild(s);
        var an = s.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + ((t.x - a.x) + (i - 2) * 14) + 'px),calc(-50% + ' + (ty - a.y) + 'px)) scale(1.6)', opacity: 1 }], { duration: 520, delay: i * 70, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'both' });
        an.onfinish = function () { s.remove(); };
      })(i);
      c.style.boxShadow = '0 0 0 3px ' + col + ',0 0 18px ' + col; setTimeout(function () { c.style.boxShadow = ''; }, 900);
    }, 650);
  }
  function accOf(u) { var w = u.win, r = 0; w.forEach(function (x) { r += x; }); return (r + 1) / (w.length + 2); }
  function mulOf(u) { return Math.max(.12, 1 - P.RED * accOf(u)); }
  function armyList() { return Object.keys(B.army).map(function (k) { return B.army[k]; }).sort(function (a, b) { return a.seat - b.seat; }); }
  function aliveList() { return armyList().filter(function (u) { return u.a; }); }
  function pickQ2() {
    var pool = QUESTIONS.filter(function (q) { return !S.qUsed[q.id]; });
    if (!pool.length) { S.qUsed = {}; pool = QUESTIONS; }
    var q = qmPick(pool); S.qUsed[q.id] = 1; return q;
  }
  function mkUnit(m) {
    var lv = m.lv || 1, mx = 110 + lv * 5;
    return { seat: m.seat, mi: m.mi, m: m.mon, el: m.el, st: m.stage, lv: lv, name: m.sname || '', hp: mx, mx: mx, a: 1, win: [], streak: 0, n: 0, stt: 'q', qq: null, fb: null, dmg: 0, right: 0, asked: 0, ult: 0 };
  }
  function floatBoss(txt, big) {
    var f = document.createElement('div'); f.className = 'float dmg' + (big ? ' big' : ''); f.style.left = (34 + Math.random() * 32) + '%'; f.style.marginTop = Math.round(Math.random() * 50 - 10) + 'px';
    f.innerHTML = '<b>' + txt + '</b>'; box.appendChild(f); setTimeout(function () { f.remove(); }, 1200);
  }
  function popCell(u, txt) {
    var c = grid.querySelector('[data-s="' + u.seat + '"]'); if (!c) return;
    var p = document.createElement('span'); p.className = 'pop'; p.textContent = txt; c.appendChild(p); setTimeout(function () { p.remove(); }, 1000);
    c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit');
  }

  /* ---------- 畫面 ---------- */
  function renderGrid() {
    var L = B.phase === 'lobby' ? (JOINED || []).filter(function (s) { return ROS[s]; }).sort(function (a, b) { return a - b; }).map(function (s) { return B.army[s] || mkUnit(ROS[s]); }) : armyList();
    var n = L.length || 1, cw = n <= 12 ? 92 : n <= 24 ? 72 : 60, ch = n <= 12 ? 46 : n <= 24 ? 36 : 30;
    grid.style.setProperty('--cw', cw + 'px'); grid.style.setProperty('--ch', ch + 'px');
    var keep = {};
    L.forEach(function (u) {
      keep[u.seat] = 1;
      var c = grid.querySelector('[data-s="' + u.seat + '"]');
      if (!c) {
        c = document.createElement('div'); c.dataset.s = u.seat;
        c.innerHTML = '<img src="' + ((STAND || {})[u.el + u.st] || '') + '" alt=""><div class="nm"><b class="num">' + u.seat + '</b>' + esc(u.name) + '</div><div class="h"><i></i></div><div class="dots"></div>';
        grid.appendChild(c);
      }
      var p = Math.max(0, Math.round(u.hp / u.mx * 100)), h = c.querySelector('.h i'); h.style.width = p + '%'; h.classList.toggle('low', p < 35);
      c.className = 'bc' + (u.a ? '' : ' dead') + (B.phase === 'lobby' ? '' : (JOINED || []).indexOf(u.seat) < 0 && u.a ? ' off' : '');
      var d = c.querySelector('.dots'), w = u.win, html = '';
      for (var i = 0; i < 6; i++) { var x = w[w.length - 6 + i]; html += '<i class="' + (x === 1 ? 'y' : x === 0 ? 'n' : '') + '"></i>'; }
      if (d.dataset.h !== html) { d.innerHTML = html; d.dataset.h = html; }
    });
    Array.prototype.slice.call(grid.children).forEach(function (c) { if (!keep[c.dataset.s]) c.remove(); });
  }
  function bars() {
    var L = armyList(), hp = 0, mx = 0; L.forEach(function (u) { hp += Math.max(0, u.hp); mx += u.mx; });
    $('#barA').style.width = (mx ? hp / mx * 100 : 100) + '%'; $('#cntA').textContent = L.filter(function (u) { return u.a; }).length + '/' + L.length + ' 人';
    $('#barB').style.width = (B.boss.mx ? Math.max(0, B.boss.hp) / B.boss.mx * 100 : 100) + '%'; $('#cntB').textContent = Math.max(0, B.boss.hp) + ' / ' + B.boss.mx;
    if (B.phase === 'battle') MU.phase(bossPhase());
    renderGrid();
  }
  function pub(now) {
    clearTimeout(SNAP);
    var f = function () {
      var L = armyList(), rt = null;
      if (B.phase === 'battle') { rt = {}; L.forEach(function (u) { var r = { n: u.n, st: u.stt, sk: u.streak, ult: 0, fb: u.fb || null, side: 'A' }; if (u.stt === 'q' && u.qq) r.q = { stem: u.qq.stem, A: u.qq.A, B: u.qq.B, C: u.qq.C, D: u.qq.D, image: u.qq.image || '' }; rt[u.seat] = r; }); }
      var lobbyUnits = B.phase === 'lobby' ? [] : L.map(function (u) { return { u: 'A' + u.seat, s: 'A', seat: u.seat, mi: u.mi, m: u.m, el: u.el, st: u.st, lv: u.lv, hp: Math.max(0, Math.round(u.hp)), mx: u.mx, g: 0, a: u.a ? 1 : 0, r: 'mid', sl: 0, sh: 0, ac: Math.round(accOf(u) * 100), w: u.win.slice(-6).join('') }; });
      post({ t: 'cb-state', phase: B.phase === 'battle' ? 'battle' : B.phase === 'end' ? 'end' : 'setup', round: 0, act: '', win: B.phase === 'end' ? (B.winner === 'class' ? 'A' : 'B') : '', mode: 'boss', names: { A: '全班', B: NAME },
        seats: (JOINED || []).filter(function (s) { return ROS[s]; }), units: lobbyUnits, rt: rt,
        boss: { n: NAME, hp: Math.max(0, B.boss.hp), mx: B.boss.mx, left: B.phase === 'battle' ? Math.max(0, Math.ceil((B.end - Date.now()) / 1000)) : 0 } });
    };
    if (now) f(); else SNAP = setTimeout(f, 450);
  }

  /* ---------- 大廳 ---------- */
  function lobby() {
    B.phase = 'lobby'; $('#round').textContent = '集合中'; bars(); pub(true);
    var c = $('#console'), L = (JOINED || []).filter(function (s) { return ROS[s]; }).sort(function (a, b) { return a - b; });
    var hp = DIFF[B.diff].hp * Math.max(5, L.length);
    c.innerHTML = '<div class="chead"><h2 style="color:var(--gold-2)">' + esc(NAME) + '來襲！</h2><span class="pill small muted">' + L.length + ' 位同學已加入</span></div>' +
      '<div class="small muted">請同學在手機按「加入藍隊／紅隊」（兩隊都一樣，全班同一邊）。人到齊再按開打。</div>' +
      '<div class="bsel"><b>難度</b>' + Object.keys(DIFF).map(function (k) { return '<button class="chip" data-d="' + k + '" aria-pressed="' + (k === B.diff) + '">' + DIFF[k].n + '</button>'; }).join('') + '</div>' +
      '<div class="bsum"><span>魔王血量 <b class="num" style="color:var(--gold-2)">' + hp + '</b>（每人 ' + DIFF[B.diff].hp + '・至少算 5 人）</span><span>時間 ' + Math.round(P.LIMIT / 60) + ' 分鐘</span></div>' +
      '<label class="row small" style="gap:6px"><input type="checkbox" id="bt-teach"' + (B.teach ? ' checked' : '') + '> 我也答題：老師答對魔王就出招；不答題時魔王每 ' + (P.GAP_A / 1000) + ' 秒自己出招</label>' +
      '<div class="row"><button class="btn gold big" id="bt-go"' + (L.length ? '' : ' disabled') + '>開打！</button></div>';
    c.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { B.diff = b.dataset.d; lobby(); }; });
    $('#bt-teach').onchange = function () { B.teach = this.checked; lobby(); };
    $('#bt-go').onclick = begin;
  }

  /* ---------- 開打 ---------- */
  function begin() {
    var seats = (JOINED || []).filter(function (s) { return ROS[s]; });
    if (!seats.length) return;
    Snd.unlock(); B.army = {}; seats.forEach(function (s) { B.army[s] = mkUnit(ROS[s]); });
    B.hpPer = DIFF[B.diff].hp; B.boss.mx = B.boss.hp = B.hpPer * Math.max(5, seats.length);
    B.T = { n: 0, stt: 'q', qq: null, streak: 0, right: 0, asked: 0, win: [] };
    B.phase = 'battle'; B.over = false; B.end = Date.now() + P.LIMIT * 1000; B.lastAtk = Date.now(); B.atkN = 0; B.tot = 0;
    S.phase = 'battle'; S.stats = { A: newStats(), B: newStats() };
    post({ t: 'cb-rt-on' });
    Object.keys(B.army).forEach(function (k) { nextQ(B.army[k], true); });
    tNext(true); tRender(); bars(); Snd.fx('start'); MU.play(1);
    banner(NAME + '登場！', '#5b1f7a'); sprPlay('skill', { done: function () { sprPlay('idle'); } });
    pub(true); B.timer = setInterval(tickAll, 400);
  }
  function nextQ(u, quiet) {
    if (B.over) return;
    if (!u.a) { u.stt = 'dead'; u.qq = null; return; }
    u.qq = pickQ2(); u.n++; u.stt = 'q'; if (!quiet) pub();
  }

  /* ---------- 同學答題 ---------- */
  function sAnswer(u, k) {
    if (B.over || B.phase !== 'battle' || u.stt !== 'q' || !u.qq || !u.a) return;
    var ans = String(u.qq.answer).trim(), ok = String(k) === ans;
    u.win.push(ok ? 1 : 0); if (u.win.length > 6) u.win.shift(); u.asked++; S.stats.A.asked++;
    if (ok) {
      u.right++; S.stats.A.correct++; u.streak++;
      var ult = u.streak >= 5; if (ult) u.streak = 0;
      var dmg = Math.round(P.BASE * (1 + P.LVK * (u.lv - 1)) * (ult ? P.ULT : 1));
      u.fb = { ok: 1, d: dmg, ult: ult ? 1 : 0 }; hitBoss(u, dmg, ult); nextQ(u);
    } else {
      qmWrong(u.qq); u.streak = 0; u.n++; u.stt = 'lock'; u.fb = { ok: 0, ans: ans }; var n = u.n;
      setTimeout(function () { if (!B.over && u.stt === 'lock' && u.n === n) nextQ(u); }, P.LOCK);
    }
    bars(); pub();
  }
  /* 每次答對：從該同學的格子射出一顆屬性小彈（火球、水滴、葉片…）飛向魔王，命中時小爆炸；同時最多 60 顆，避免全班一起答對時卡頓 */
  function shotBoss(u) {
    try {
      if (PJ.length > 60) return;
      var c = grid.querySelector('[data-s="' + u.seat + '"]'); if (!c) return;
      var a = rectIn(c), t = bPos(), el = EFX[u.el] ? u.el : 'fire', f = EFX[el];
      var tx = t.x + (Math.random() - .5) * 90, ty = t.y + (Math.random() - .5) * 70;
      setTimeout(function () { if (!B.over) proj(a.x, a.y, tx, ty, .38 + Math.random() * .16, f.cols[1], 11, el, function () { burst(tx, ty, el, .55); }); }, Math.random() * 180);
    } catch (e) {}
  }
  function hitBoss(u, dmg, ult) {
    if (B.over) return;
    B.boss.hp = Math.max(0, B.boss.hp - dmg); u.dmg += dmg; S.stats.A.dmg += dmg;
    floatBoss('-' + dmg, ult); Snd.fx(ult ? 'crit' : 'hit');
    if (!ult) shotBoss(u);
    if (ult) { ultStudent(u); setTimeout(function () { flash('#ffd24d'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }, 1150); }
    var now = Date.now();
    if (!B.atking && B.spr && now - B.hurtAt > 1500 && B.boss.hp > 0) { B.hurtAt = now; sprPlay('hurt', { done: function () { if (!B.over) sprPlay('idle'); } }); }
    bars();
    if (B.boss.hp <= 0) finish('class');
  }


  /* ---------- 魔王出招（打在每個同學身上）：與單機版同款特效 ---------- */
  function at(ms, f) { return setTimeout(function () { if (!B.over) f(); }, ms); }
  function bPos() { return { x: box.offsetLeft + box.offsetWidth / 2, y: box.offsetTop + box.offsetHeight * .55, f: box.offsetTop + box.offsetHeight * .96 }; }
  function gPos() { return { x: grid.offsetLeft + grid.offsetWidth / 2, y: grid.offsetTop + grid.offsetHeight * .62, w: grid.offsetWidth, b: grid.offsetTop + grid.offsetHeight }; }
  function cellPts() { return aliveList().map(function (u) { var c = grid.querySelector('[data-s="' + u.seat + '"]'); return c ? { x: grid.offsetLeft + c.offsetLeft + c.offsetWidth / 2, y: grid.offsetTop + c.offsetTop + c.offsetHeight / 2 } : null; }).filter(Boolean); }
  function rndPt(L, g) { return L.length ? L[rnd(L.length)] : { x: g.x, y: g.y }; }
  function bossPhase() { var r = B.boss.hp / B.boss.mx; return r > .7 ? 1 : r > .3 ? 2 : 3; }
  function dealAll(ult) {
    var base = Math.round(P.ATK * (ult ? P.BULT : 1));
    aliveList().forEach(function (u) {
      var d = Math.max(1, Math.round(base * mulOf(u))); u.hp = Math.max(0, u.hp - d); S.stats.B.dmg += d; popCell(u, '-' + d);
      if (u.hp <= 0) { u.a = 0; u.stt = 'dead'; u.qq = null; u.n++; }
    });
    bars(); pub();
    if (!aliveList().length) finish('boss');
  }
  async function bossAttack(ult) {
    if (B.atking || B.over || B.phase !== 'battle') return;
    B.atking = true; B.lastAtk = Date.now(); B.atkN++;
    var bo = bPos(), g = gPos(), L = cellPts(), R = '#ff3b4a', V = '#b04bff', ph = bossPhase();
    var spark = function (x, y, n, cols) { emit(x, y, n, { cols: cols || ['#ffffff', '#ffd0d0', R], sh: 'spark', s0: 160, s1: 520, l0: .15, l1: .35, z0: 8, z1: 16 }); };
    var impact = function (big) {
      VIG.style.opacity = 1; setTimeout(function () { VIG.style.opacity = 0; }, big ? 700 : 350);
      L.forEach(function (p, i) { if (i < 40) emit(p.x, p.y, big ? 8 : 4, { cols: ['#ff5a4a', '#ffb09e', '#ffffff', V], s0: 80, s1: big ? 420 : 240, l0: .3, l1: .8, z0: 3, z1: 8, g: 200 }); });
      ring(g.x, g.y, R, g.w * (big ? .75 : .5), .5, big ? 14 : 9); camShake(big ? 1 : .6, true); dealAll(ult);
    };
    sprPlay(ult ? 'skill' : 'attack', { done: function () { if (!B.over) sprPlay('idle'); } });
    if (!ult) {
      fx('bcharge'); mcirc(bo.x, bo.f, 130, R, 2.1); gather(bo.x, bo.y, 120, ['#ff8a7a', R, '#ffffff'], 560, 6); orb(bo.x, bo.y, 6, 64, .6, R, true);
      VIG.style.opacity = .5; DIM.style.opacity = .6; camZoom(1.06, bo.x, bo.y); speedlines(bo.x, bo.y, .6, '#ff8a7a');
      pulse(box, [{ transform: 'none' }, { transform: 'scale(1.08) translateY(-10px)', offset: .4 }, { transform: 'scale(.97)', offset: .7 }, { transform: 'none' }], 1100);
      if (Math.random() < .5) {
        /* 粉筆機關槍 → 紅筆十字斬 */
        at(600, function () { OB.forEach(function (o) { o.out = .2; }); VIG.style.opacity = .2; camZoom(1.04, g.x, g.y); });
        for (var i = 0; i < (ph === 3 ? 14 : 10); i++) (function (i) { at(620 + i * 65, function () { var p = rndPt(L, g);
          proj(bo.x + (Math.random() - .5) * 60, bo.y, p.x, p.y, .18, '#ffffff', 9, 'elec', function () { spark(p.x, p.y, 6, ['#ffffff', '#e8e8ff']); camShake(.1); fx('chalk'); }); }); })(i);
        at(1350, function () { fx('bslash'); flash(R); slash(g.x, g.y, -.35, g.w * .9, R, .4); setTimeout(function () { slash(g.x, g.y, .35, g.w * .9, R, .4); }, 90);
          beam(bo.x, bo.y, g.x, g.y, R, 46, .4); emit(g.x, g.y, 30, { cols: [R, '#ffffff'], sh: 'spark', s0: 300, s1: 800, l0: .2, l1: .45, z0: 10, z1: 20 }); camZoom(1.08, g.x, g.y); impact(false); });
      } else {
        /* 鎖定魔法陣 → 落雷 → 紅光柱 */
        at(550, function () { OB.forEach(function (o) { o.out = .2; }); mcirc(g.x, g.b - 10, g.w * .45, R, 1.6, true); mcirc(g.x, g.b - 10, g.w * .3, '#ffffff', 1.5); camZoom(1.04, g.x, g.y); VIG.style.opacity = .7; });
        for (var j = 0; j < (ph === 3 ? 9 : 6); j++) (function (j) { at(700 + j * 85, function () { var p = rndPt(L, g); bolt(p.x, 0, p.x + (Math.random() - .5) * 30, p.y, '#ffb0d0', .3, 6); ring(p.x, p.y, R, 60, .3, 5); fx('thunder'); camShake(.18); }); })(j);
        at(1350, function () { pillar(g.x, 0, g.b, g.w * .3, R, .8); beam(bo.x, bo.y, g.x, g.y, V, 40, .45); flash('#ffffff'); fx('bslash'); camZoom(1.08, g.x, g.y); impact(false); });
      }
      await sleep(2200);
    } else {
      /* 魔王奧義「期末審判」 */
      fx('bultcharge'); MU.duck(5.6); stage.classList.add('doom');
      cutin((STAND || {}).boss, NAME + '・奧義', '期末審判！', '#8a1f3a', '#2b2039');
      DIM.style.opacity = 1; VIG.style.opacity = .6; camZoom(1.08, bo.x, bo.y); speedlines(bo.x, bo.y, 1.4, '#ff6b8a');
      mcirc(bo.x, bo.f, 190, R, 5.2); mcirc(bo.x, bo.f, 270, V, 5, true); mcirc(g.x, g.b - 10, g.w * .45, R, 5, true);
      gather(bo.x, bo.y, 200, ['#ff6b8a', V, '#ffffff'], 1500, 10); orb(bo.x, bo.y, 6, 120, 1.5, V, true);
      var paper = setInterval(function () { if (B.over) return; var a = Math.random() * 6.283, r = Math.max(FW, FH) * .7; if (PT.length < 800) PT.push({ x: g.x + Math.cos(a) * r, y: g.y + Math.sin(a) * r, vx: -Math.cos(a) * r / 1.1 + Math.sin(a) * 260, vy: -Math.sin(a) * r / 1.1 - Math.cos(a) * 260, g: 0, dr: .985, life: 1.1, t: 0, sz: 8 + Math.random() * 6, col: '#fff', sh: 'paper', rot: Math.random() * 6, vr: 10, add: false }); }, 45);
      setTimeout(function () { clearInterval(paper); }, 3300);
      [300, 700, 1100].forEach(function (t, i) { at(t, function () { ring(bo.x, bo.f, i % 2 ? '#ffffff' : R, 200 + i * 60, .8, 10); pillar(bo.x + (i - 1) * 90, 0, bo.f, 30 + i * 10, i % 2 ? V : R, 1); camShake(.15 + i * .1); fx('rumble'); }); });
      at(1550, function () { OB.forEach(function (o) { o.out = .3; }); flash(R); camZoom(1.04, g.x, g.y); DIM.style.opacity = .75;
        pulse(box, [{ transform: 'none' }, { transform: 'translateY(-26px) scale(1.12)', offset: .25 }, { transform: 'translateY(-22px) scale(1.1)', offset: .8 }, { transform: 'none' }], 2600); });
      for (var q = 0; q < 16; q++) (function (q) { at(1650 + q * 105, function () {
        var p = rndPt(L, g);
        if (q % 2) { bolt(p.x + (Math.random() - .5) * 80, 0, p.x, p.y, '#ff9ab8', .28, 6); fx('thunder'); }
        else { var x = p.x + (Math.random() - .5) * 120; if (PT.length < 850) PT.push({ x: x, y: -30, vx: (p.x - x) * 2.6, vy: 900, g: 600, dr: 1, life: Math.max(.25, (p.y + 30) / 1100), t: 0, sz: 46 + Math.random() * 16, col: q % 4 ? R : '#ffffff', sh: 'txt', txt: q % 4 ? '✕' : '0', rot: (Math.random() - .5) * .5, vr: 0, add: false }); fx('chalk'); }
        setTimeout(function () { if (B.over) return; spark(p.x, p.y, 8); ring(p.x, p.y, q % 2 ? V : R, 70, .3, 6); camShake(.22); }, 260);
      }); })(q);
      at(3450, function () { DIM.style.opacity = 1; VIG.style.opacity = .9; camZoom(1.06, bo.x, bo.y); fx('charge');
        gather(bo.x, bo.y, 320, ['#ffffff', R, V], 700, 14); orb(bo.x, bo.y, 4, 170, .7, V, true); ring(bo.x, bo.y, '#ffffff', 360, .7, 5);
        pillar(bo.x - 160, 0, FH, 46, R, .9); pillar(bo.x + 160, 0, FH, 46, V, .9); });
      at(4200, function () { OB.forEach(function (o) { o.out = .15; }); fx('bultboom'); flash('#ffffff');
        beam(bo.x, bo.y, g.x, g.y, V, 170, 1); beam(bo.x, bo.y, g.x, g.y, R, 90, 1); pillar(g.x, 0, FH, g.w * .5, R, 1);
        [0, 1, 2, 3, 4].forEach(function (k) { setTimeout(function () { ring(g.x, g.y, k % 2 ? R : '#ffffff', g.w * .5 + k * 100, .85, 16 - k * 2); }, k * 100); });
        emit(g.x, g.y, 90, { cols: [R, V, '#ffffff', '#ff9ab8'], s0: 220, s1: 1000, l0: .8, l1: 1.6, z0: 4, z1: 13, g: 200, dr: .95 });
        emit(g.x, g.y, 30, { sh: 'paper', s0: 300, s1: 800, l0: .9, l1: 1.6, z0: 8, z1: 14, g: 500, dr: .95, add: false });
        speedlines(g.x, g.y, .9, '#ffb0c8'); camZoom(1.12, g.x, g.y); DIM.style.opacity = .3; impact(true); });
      at(4800, function () { camZoom(1.03, g.x, g.y); });
      await sleep(5600);
    }
    stage.classList.remove('doom'); camZoom(1); DIM.style.opacity = 0; VIG.style.opacity = 0;
    B.lastAtk = Date.now(); B.atking = false;
  }

  /* ---------- 老師答題 ---------- */
  function tNext(quiet) {
    var T = B.T; if (!T) return;
    T.qq = pickQ2(); T.stt = 'q'; T.n++; if (!quiet) tRender();
  }
  function tRender() {
    var c = $('#console'), T = B.T; if (B.phase !== 'battle' || !T) return;
    var alive = aliveList().length, tot = armyList().length;
    var head = '<div class="chead"><div class="who B"><span class="face"><img src="' + ((STAND || {}).boss || '') + '" alt=""></span><div><b>' + esc(NAME) + '</b><small>' + (B.teach ? '答對就出招，連對 ' + T.streak + '/5 放大招' : '老師沒有答題，魔王自己出招') + '</small></div></div>' +
      '<span class="pillx">倒下 ' + (tot - alive) + '/' + tot + '</span></div>';
    if (!B.teach) { c.innerHTML = head + '<div class="small muted">想自己下場答題的話，按下面按鈕。</div><div class="row"><button class="btn gold" id="bt-join">我也答題</button></div>'; $('#bt-join').onclick = function () { B.teach = true; tRender(); }; return; }
    if (T.stt === 'q' && T.qq) {
      var q = T.qq;
      c.innerHTML = head + '<div class="stem">' + qh(q.stem) + '</div>' + (q.image ? '<div class="qfig"><img src="' + q.image + '" alt=""></div>' : '') + '<div class="opts">' + ['A', 'B', 'C', 'D'].map(function (k) { return '<button class="opt" data-k="' + k + '"><span class="k">' + k + '</span><span>' + esc(q[k]) + '</span></button>'; }).join('') + '</div>';
      c.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { tAnswer(b.dataset.k); }; });
    } else if (T.stt === 'lock') c.innerHTML = head + '<h2 style="text-align:center;color:#ff8a7a">答錯了，答案是（' + esc(T.ans) + '），2 秒後再答</h2>';
    else c.innerHTML = head + '<h2 style="text-align:center;color:var(--gold-2)">出招中…</h2>';
  }
  function tAnswer(k) {
    var T = B.T; if (B.over || !T || T.stt !== 'q') return;
    var ans = String(T.qq.answer).trim(), ok = String(k) === ans; T.asked++; S.stats.B.asked++;
    if (ok) {
      T.right++; S.stats.B.correct++; T.streak++; var ult = T.streak >= 5; if (ult) T.streak = 0;
      T.stt = 'wait'; tRender(); Snd.fx('correct');
      bossAttack(ult).then(function () { if (!B.over) tNext(); });
    } else {
      T.streak = 0; T.stt = 'lock'; T.ans = ans; T.n++; var n = T.n; Snd.fx('wrong'); tRender();
      setTimeout(function () { if (!B.over && T.stt === 'lock' && T.n === n) tNext(); }, P.LOCK);
    }
  }

  /* ---------- 計時、自動出招、遲到的同學 ---------- */
  function tickAll() {
    if (B.over) { clearInterval(B.timer); return; }
    var left = Math.max(0, Math.ceil((B.end - Date.now()) / 1000));
    $('#round').textContent = '剩 ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    if (left <= 0) { finish('time'); return; }
    var gap = B.teach ? P.GAP_T : P.GAP_A;
    if (!B.atking && Date.now() - B.lastAtk > gap) bossAttack((B.atkN + 1) % 5 === 0 && !B.teach);
    (JOINED || []).forEach(function (s) { if (ROS[s] && !B.army[s]) { var u = B.army[s] = mkUnit(ROS[s]); B.boss.mx += B.hpPer; B.boss.hp += B.hpPer; nextQ(u); bars(); pub(); } });
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.t === 'cb-joined') { if (B.phase === 'lobby') lobby(); else if (B.phase === 'battle') { renderGrid(); } }
    else if (d.t === 'cb-rt-in' && B.phase === 'battle') (d.list || []).forEach(function (x) {
      var v = x.v || {}, u = B.army[x.seat]; if (!u || Number(v.n) !== u.n) return; if (u.stt === 'q' && v.k) sAnswer(u, String(v.k));
    });
  });

  /* ---------- 結束 ---------- */
  /* 等場上的特效（彈道、光環、光束、爆炸）播完，再讓魔王倒下，免得搞笑倒下動畫被特效蓋住；最多等 3 秒 */
  function fxQuiet() {
    return new Promise(function (r) {
      var t0 = Date.now();
      (function chk() {
        var busy = PJ.length + RG.length + BM.length + BL.length + SL.length + OB.length + MC.length + (PT.length > 40 ? 1 : 0);
        if ((!busy && Date.now() - t0 > 350) || Date.now() - t0 > 3000) r(); else setTimeout(chk, 80);
      })();
    });
  }
  async function finish(why) {
    if (B.over) return; B.over = true; clearInterval(B.timer); B.phase = 'end'; S.phase = 'end'; B.winner = why === 'class' ? 'class' : 'boss';
    MU.stop();
    var L = armyList(); bars(); pub(true);
    if (why === 'class') { await fxQuiet(); sprPlay('defeat', { hold: true }); Snd.fx('win'); } else { sprPlay('victory'); Snd.fx('ko'); }
    var bn = $('#banner'); bn.style.placeItems = 'start center'; bn.style.paddingTop = '2%';
    await banner(why === 'class' ? '魔王倒下了！全班獲勝！' : why === 'time' ? '時間到，魔王撐住了…' : '全班倒光，魔王獲勝！', why === 'class' ? '#3d7fd0' : '#6b1f2a');
    bn.style.placeItems = ''; bn.style.paddingTop = '';
    if (why === 'class') await new Promise(function (r) { setTimeout(r, 2200); });
    var mvp = L.slice().sort(function (a, b) { return b.dmg - a.dmg; })[0], alive = L.filter(function (u) { return u.a; }).length;
    var sa = S.stats.A, sb = S.stats.B, acc = sa.asked ? Math.round(sa.correct / sa.asked * 100) : 0;
    var cls = why === 'class', xp = cls ? CFG.xpWin : CFG.xpLose;
    var top = L.slice().sort(function (a, b) { return b.dmg - a.dmg; }).slice(0, 3).map(function (u, i) { return '<div class="small">' + ['🥇', '🥈', '🥉'][i] + ' ' + u.seat + ' 號 ' + esc(u.name) + '・' + u.dmg + ' 傷害・答對 ' + u.right + '/' + u.asked + '</div>'; }).join('');
    var r = document.createElement('div'); r.className = 'result';
    r.innerHTML = '<div class="rcard"><h2 style="color:' + (cls ? '#9cd0ff' : '#ffb09e') + '">' + (cls ? '打倒理化大魔王！' : '魔王贏了') + '</h2>' +
      '<div class="small muted">' + (why === 'time' ? '時間到，魔王還剩 ' + Math.round(B.boss.hp / B.boss.mx * 100) + '% 血量。' : cls ? '全班一起把魔王打到 0。' : '全班的理化獸都倒下了。') + '</div>' +
      (mvp ? '<div class="mvp"><img src="' + ((STAND || {})[mvp.el + mvp.st] || '') + '" alt="" style="transform:scaleX(-1)"><div><span class="tag">MVP</span><div style="font-family:var(--f-display);font-size:22px">' + mvp.seat + ' 號 ' + esc(mvp.name) + '</div><div class="small muted">造成 ' + mvp.dmg + ' 傷害</div></div></div>' : '') +
      top + '<div class="statgrid"><span></span><span class="h A">全班</span><span class="h B">' + esc(NAME) + '</span><span class="k">答對題數</span><span class="num">' + sa.correct + ' / ' + sa.asked + '（' + acc + '%）</span><span class="num">' + sb.correct + ' / ' + sb.asked + '</span><span class="k">總傷害</span><span class="num">' + sa.dmg + '</span><span class="num">' + sb.dmg + '</span><span class="k">還站著</span><span class="num">' + alive + ' / ' + L.length + '</span><span class="num">血 ' + Math.max(0, B.boss.hp) + '</span></div>' +
      (CFG.canAward && L.length ? '<div class="small muted" id="award" style="text-align:center">' + (cls ? '勝利：參加的同學每人 +' + CFG.xpWin + ' XP' : '參加的同學每人 +' + CFG.xpLose + ' XP') + '（自動發放中…）</div>' : '') +
      '<div class="row" style="justify-content:center"><button class="btn gold big" id="again">再打一場</button><button class="btn ghost big" id="close2">回白板</button></div></div>';
    document.body.appendChild(r);
    if (cls) for (var i = 0; i < 60; i++) { var c = document.createElement('span'); c.className = 'confetti'; c.style.left = Math.random() * 100 + '%'; c.style.background = ['#f2c14e', '#ff7a3d', '#47a3f0', '#5fbf5a', '#fff'][i % 5]; c.style.animationDuration = (2 + Math.random() * 2.5) + 's'; c.style.animationDelay = (Math.random() * 1.2) + 's'; document.body.appendChild(c); setTimeout(function () { this.remove(); }.bind(c), 5000); }
    $('#console').innerHTML = '<div class="chead"><h2 style="color:var(--gold-2)">戰鬥結束</h2></div>';
    if (CFG.canAward && L.length) { var pick = L.map(function (u) { return { seat: u.seat, mi: u.mi }; }); post({ t: 'cb-award', win: cls ? pick : [], lose: cls ? [] : pick, draw: false }); if ($('#award')) $('#award').textContent = (cls ? '勝利' : '落敗') + '獎勵已自動發放：參加的同學每人 +' + (cls ? CFG.xpWin : CFG.xpLose) + ' XP'; }
    $('#again').onclick = function () { r.remove(); B.army = {}; grid.innerHTML = ''; if (B.spr) sprPlay('idle'); lobby(); };
    $('#close2').onclick = function () { post({ t: 'cb-close' }); };
  }

  window.__boss = { B: B, P: P, sAnswer: sAnswer, tAnswer: tAnswer, bossAttack: bossAttack, accOf: accOf, mulOf: mulOf, begin: begin, finish: finish };
  lobby();
}

/* ===== 觀戰（同學手機）：用跟老師／房主一模一樣的完整戰場畫面，依戰況快照即時重畫 =====
 * 由家長頁面（index.html 的 bfRender）每次狀態變動送來 {t:'cb-view', ...}；這裡只畫、不運算戰鬥。
 * 只在 CFG.mode==='view' 時執行。 */
function viewMain() {
  S = { phase: 'view', mode: 'view', units: {}, teams: { A: [], B: [] }, round: 1, order: [], turn: 0, qUsed: {}, over: false, nid: 1, isles: [], stats: { A: newStats(), B: newStats() }, rows: {}, kick: {}, wx: 'clear' };
  try { window.snap = function () {}; } catch (e) {}
  players = {};
  ['restart'].forEach(function (id) { var b = $('#' + id); if (b) b.hidden = true; });
  $('#order').hidden = true;
  var sig = '', last = { act: '', phase: '', win: '', c: '' }, V = {};
  $('#quit').textContent = '縮小';
  $('#quit').onclick = function () { post({ t: 'cb-vact', a: 'min' }); };
  function uObj(x) {
    return { uid: x.u, side: x.s, seat: x.seat, mi: x.mi, el: x.el, stage: x.st, lv: x.lv, mon: x.m, row: x.r || 'mid', slot: x.sl || 0, hp: x.hp, max: x.mx || 1, gauge: x.g || 0, alive: !!x.a, shield: !!x.sh, slow: false, atk: 0, def: 0, spd: 0, sname: '' };
  }
  function rebuild(us, key) {
    S.units = {}; S.teams = { A: [], B: [] }; players = {};
    us.forEach(function (x) { var u = uObj(x); S.units[u.uid] = u; S.teams[u.side].push(u.uid); });
    var keys = us.map(function (x) { return x.el + x.st; });
    renderStage();
    loadMon(keys, function () { if (sig === key) renderStage(); });
  }
  function consoleHtml(m) {
    var side = m.side === 'B' ? 'B' : 'A';
    var h = '<div class="chead"><div class="who ' + side + '">' + (m.heroImg ? '<span class="face"><img src="' + m.heroImg + '" alt=""></span>' : '') + '<div><b>' + (m.hero || '') + '</b><small>' + (m.heroSub || '') + '</small></div></div><span class="pillx">' + esc(m.title || '') + '</span></div>' +
      '<div class="tip"' + (m.stCls === 'go' ? ' style="background:rgba(242,193,78,.3);font-weight:900"' : '') + '>' + (m.stTxt || '') + '</div>';
    if (m.lobby) {
      h += '<div class="row" style="align-items:flex-start">' + ['A', 'B'].map(function (sd) {
        var L = m.lobby[sd] || [];
        return '<div style="flex:1;min-width:120px"><b style="color:' + (sd === 'A' ? '#9cd0ff' : '#ffb09e') + '">' + (sd === 'A' ? '藍隊' : '紅隊') + '</b>' + (L.length ? L.map(function (t) { return '<div class="small">' + t + '</div>'; }).join('') : '<div class="small muted">還沒有人</div>') + '</div>';
      }).join('') + '</div>';
    }
    h += '<div class="row">' + (m.acts || []).map(function (a) { return '<button class="btn ' + (a.big ? 'gold' : 'ghost') + '" data-a="' + a.id + '">' + esc(a.label) + '</button>'; }).join('') + '</div>';
    h += '<div class="small muted">' + (m.foot || '') + '</div>';
    return h;
  }
  function bindActs(m) {
    $('#console').querySelectorAll('[data-a]').forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.a === 'out' && m.arm && !b.dataset.arm) { b.dataset.arm = 1; b.textContent = '再按一次離開'; return; }
        post({ t: 'cb-vact', a: b.dataset.a });
      };
    });
  }
  function apply(m) {
    V = m;
    var us = m.units || [], key = us.map(function (x) { return [x.u, x.s, x.el, x.st, x.r, x.sl].join('|'); }).join(',');
    if (key !== sig) { sig = key; rebuild(us, key); }
    var cap = m.phase === 'battle';
    us.forEach(function (x) {
      var u = S.units[x.u]; if (!u) return;
      var diff = x.hp - u.hp, was = u.alive;
      u.max = x.mx || u.max; u.gauge = x.g || 0; u.alive = !!x.a; u.shield = !!x.sh;
      if (cap && last.phase === 'battle') {
        if (diff < 0) {
          floatTxt(u, '-' + Math.abs(diff), 'dmg' + (Math.abs(diff) >= u.max * .3 ? ' big' : ''));
          var e = el(u); if (e) { var hc = u.side === 'A' ? 'hitA' : 'hitB'; e.classList.remove('hitA', 'hitB'); void e.offsetWidth; e.classList.add(hc); setTimeout(function () { e.classList.remove(hc); }, 450); }
          if (players[u.uid]) try { players[u.uid].play('hurt'); } catch (er) {}
          shake();
        } else if (diff > 0) floatTxt(u, '+' + diff, 'heal');
      }
      u.hp = x.hp;
      refresh(u);
    });
    if (m.act !== last.act) {
      Object.keys(S.units).forEach(function (k) { var e = el(S.units[k]); if (e) e.classList.remove('acting'); });
      var a = S.units[m.act];
      if (a && cap) {
        var ea = el(a); if (ea) { ea.classList.add('acting'); var c = a.side === 'A' ? 'lungeA' : 'lungeB'; ea.classList.remove(c); void ea.offsetWidth; ea.classList.add(c); setTimeout(function () { ea.classList.remove(c); }, 480); }
        if (players[a.uid]) try { players[a.uid].play('attack'); } catch (er) {}
      }
      last.act = m.act;
    }
    $('#nameA').textContent = (m.names && m.names.A) || '藍隊'; $('#nameB').textContent = (m.names && m.names.B) || '紅隊';
    updateBars();
    $('#round').textContent = m.phase === 'battle' ? '第 ' + (m.round || 1) + ' 輪' : m.phase === 'end' ? '結束' : '排陣中';
    if (m.phase === 'battle' && last.phase !== 'battle' && last.phase !== '') banner('開戰！', '#c1412b');
    if (m.phase === 'end' && last.phase !== 'end') {
      var win = m.win, mine = m.side;
      banner(win === 'draw' ? '平手' : (mine && win === mine) ? '勝利！' : mine ? '落敗' : (win === 'B' ? '紅隊獲勝' : '藍隊獲勝'), win === 'draw' ? '#6b5a80' : (mine && win === mine) ? '#e0a21d' : '#4a3a5e');
    }
    last.phase = m.phase; last.win = m.win;
    var sigC = JSON.stringify([m.hero, m.heroSub, m.stTxt, m.stCls, m.title, m.lobby, m.acts, m.foot, m.heroImg, m.side]);
    if (sigC !== last.c) { last.c = sigC; $('#console').innerHTML = consoleHtml(m); bindActs(m); }
  }
  /* ---- 跟房主一樣的畫面：房主送來的特效清單（m.fx）照原本的時間差重播，戰況快照也排在同一條時間線上 ---- */
  try { snap = function () {}; } catch (e) {}
  sideName = function (s) { return (V.names && V.names[s]) || (s === 'A' ? '藍隊' : '紅隊'); };
  var SQ = [], SQN = 0, lastI = 0, sid = '', lats = [], OFFV = 0, BUF = 900, lastTs = 0, CON = '', curWx = '', conSig = '';
  function sched(at, fn, keep) { SQ.push({ at: at, n: ++SQN, fn: fn, keep: keep }); }
  setInterval(function () {
    if (!SQ.length) return; var now = Date.now();
    SQ.sort(function (a, b) { return a.at - b.at || a.n - b.n; });
    while (SQ.length && SQ[0].at <= now) { var it = SQ.shift(); if (!it.keep && now - it.at > 1500) continue; try { it.fn(); } catch (er) {} }
  }, 40);
  function arr(e) { if (Array.isArray(e)) return e; if (e && typeof e === 'object') { var a = []; Object.keys(e).forEach(function (k) { a[+k] = e[k]; }); return a; } return null; }
  var MISS = {};
  function arg(x) {
    if (x && typeof x === 'object') {
      if (x.U) return S.units[x.U] || MISS;
      if (Array.isArray(x)) return x.map(arg).filter(function (y) { return y !== MISS; });
      return x;
    }
    return x;
  }
  var FXV = { banner: banner, flash: flash, shake: shake, particles: particles, lightning: lightning, projectile: projectile, act: act, floatTxt: floatTxt, koText: koText, cutin: cutin, vsIntro: vsIntro,
    groundRing: groundRing, crack: crack, elemHit: elemHit, elemShot: elemShot, elemUlt: elemUlt, ultFx: function (u, ts, fn, step, sp) { return window.UltFX ? ultFx(u, ts || [], function () {}, +step || 0, +sp || 1) : elemUlt(u, ts || []); } };
  function hurt(u) { var p = players[u.uid]; if (p) try { p.play('hurt', { loop: false, then: null }); } catch (er) {} }
  function runFx(e) {
    var k = e[2];
    if (k === 'R') {
      var u = S.units[e[3]]; if (!u) return; var was = u.alive;
      u.hp = +e[4] || 0; u.max = +e[5] || u.max; u.gauge = +e[6] || 0; u.alive = !!e[7]; u.shield = !!e[8]; u.slow = !!e[9]; if (e[10]) u.row = e[10]; u.slot = +e[11] || 0;
      refresh(u); if (was && !u.alive) hurt(u); return;
    }
    var f = FXV[k]; if (!f) return;
    var as = e.slice(3).map(arg); if (as.some(function (y) { return y === MISS; })) return;
    f.apply(null, as);
  }
  function applySnap(m) {
    var us = m.units || [], key = us.map(function (x) { return [x.u, x.s, x.el, x.st, x.r, x.sl].join('|'); }).join(',');
    if (key !== sig) { sig = key; rebuild(us, key); }
    us.forEach(function (x) {
      var u = S.units[x.u]; if (!u) return; var was = u.alive;
      u.max = x.mx || u.max; u.gauge = x.g || 0; u.alive = !!x.a; u.shield = !!x.sh; u.hp = x.hp; refresh(u); if (was && !u.alive) hurt(u);
    });
    if (m.act !== last.act) { Object.keys(S.units).forEach(function (k) { var e = el(S.units[k]); if (e) e.classList.toggle('acting', k === m.act); }); last.act = m.act; }
    $('#nameA').textContent = (m.names && m.names.A) || '藍隊'; $('#nameB').textContent = (m.names && m.names.B) || '紅隊';
    updateBars();
    $('#round').textContent = m.rnd || (m.phase === 'battle' ? '第 ' + (m.round || 1) + ' 輪' : m.phase === 'end' ? '結束' : '排陣中');
    var od = $('#order'); if (m.ord && m.phase === 'battle') { if (od.innerHTML !== m.ord) od.innerHTML = m.ord; od.hidden = false; } else od.hidden = true;
    if (m.wx && m.wx !== curWx) { curWx = m.wx; try { BWX.scene($('#stage'), m.wx); } catch (er) {} }
    if (m.con != null) CON = m.con;
    if (m.phase === 'end' && last.phase !== 'end' && last.phase && m.win) Snd.fx(m.win === 'draw' ? 'draw' : V.side && m.win !== V.side ? 'lose' : 'win');
    if (m.phase === 'end' && last.phase !== 'end' && m.win && m.win !== 'draw') {
      Object.keys(S.units).forEach(function (k) { var u = S.units[k]; if (u.side !== m.win || !u.alive) return; var p = players[u.uid]; if (p) try { p.play('victory', { loop: true }); } catch (er) {} else act(u, 'attack'); });
    }
    last.phase = m.phase; last.win = m.win;
    drawCon();
  }
  function drawCon() {
    var m = V, mirror = last.phase === 'battle' && CON;
    var s = mirror ? JSON.stringify(['M', CON, m.stTxt, m.stCls, m.acts]) : JSON.stringify([m.hero, m.heroSub, m.stTxt, m.stCls, m.title, m.lobby, m.acts, m.foot, m.heroImg, m.side, last.phase, m.win]);
    if (s === conSig) return; conSig = s; last.c = '';
    if (mirror) {
      $('#console').innerHTML = '<div class="vmirror" style="pointer-events:none">' + CON + '</div>' +
        (m.stTxt ? '<div class="tip"' + (m.stCls === 'go' ? ' style="background:rgba(242,193,78,.3);font-weight:900"' : '') + '>' + m.stTxt + '</div>' : '') +
        '<div class="row">' + (m.acts || []).map(function (a) { return '<button class="btn ' + (a.big ? 'gold' : 'ghost') + '" data-a="' + a.id + '">' + esc(a.label) + '</button>'; }).join('') + '</div>';
    } else $('#console').innerHTML = consoleHtml(m);
    bindActs(m);
  }
  function onView(m) {
    Snd.side(m.side);
    if (!m.ts) { apply(m); return; }   /* 舊版房主（沒有特效清單）：照舊即時重畫 */
    V = m;
    if (m.sid !== sid) { sid = m.sid; lastI = 0; lats = []; SQ = []; }
    if (m.ts !== lastTs) {
      lastTs = m.ts; lats.push(Date.now() - m.ts); if (lats.length > 25) lats.shift(); OFFV = Math.min.apply(null, lats);
      var fx = arr(m.fx) || [];
      fx.map(arr).filter(Boolean).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (e) {
        if (!(e[0] > lastI)) return; lastI = e[0];
        sched(e[1] + OFFV + BUF, function () { runFx(e); }, e[2] === 'R');
      });
      var snapM = m; sched(m.ts + OFFV + BUF, function () { applySnap(snapM); }, true);
    }
    drawCon();
  }
  window.addEventListener('message', function (e) { var d = e.data || {}; if (d.t === 'cb-view') onView(d); });
  sizeStage(); renderStage();
  post({ t: 'cb-vready' });
}

