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
  css.textContent = `
/* ===== 紙牌戰場（卡面與單機版 boss.html 共用 boss/card/ 的圖） ===== */
.stage{background:#081f22}
.stage .sun,.stage .cloud,.stage .hills,.stage .ground-line{display:none!important}
.cbg{position:absolute;inset:-30px -30px 46%;background:url(boss/ui/castle.webp) 50% 60%/cover;z-index:0}.cbg.lava{background-image:url(boss/ui/lava.webp)}
.tbl{position:absolute;left:-40px;right:-40px;bottom:-40px;top:36%;z-index:1;background:radial-gradient(120% 90% at 50% 20%,#1c7a70,#0f5650 45%,#07302f);border-top:7px solid #6d4320;box-shadow:inset 0 3px 0 #e0b458;overflow:hidden}
.tbl:before{content:"";position:absolute;left:4%;right:4%;top:-8%;height:150%;border:3px solid rgba(224,180,88,.5);border-radius:14px;transform-origin:50% 0;transform:perspective(420px) rotateX(48deg)}
.stage.p3 .tbl{background:radial-gradient(120% 90% at 50% 20%,#8c2430,#5b1220 50%,#2a0710)}
.kc{position:relative;width:10em;height:14em;border-radius:.56em;overflow:hidden;background:#0b0d12;box-shadow:0 .1em 0 #aab3bd,0 .16em 0 #4b535d,0 .5em .7em rgba(0,0,0,.45)}.kc>img{width:100%;height:100%;display:block}
.kbk{background:#0b0d12 url(boss/card/back.webp) 50%/100% 100%;border-radius:.56em}
#fbc{position:absolute;z-index:2;left:50%;top:calc(44% - 7em);font-size:clamp(12px,2.3vh,20px);width:10em;height:14em;margin-left:-5em;transform:perspective(620px) rotateX(58deg);pointer-events:none}#fbc .kc{box-shadow:none}#fbc:after{content:"";position:absolute;inset:-.35em;border-radius:1em;border:.16em solid #b04bff;opacity:.8}
.holo{position:absolute;z-index:2;left:50%;top:18%;width:26%;height:28%;margin-left:-13%;pointer-events:none;background:radial-gradient(60% 100% at 50% 100%,#b04bff,transparent 72%);opacity:.5}
.bossbox{position:absolute;left:0;right:0;top:0;height:47%;display:flex;justify-content:center;align-items:flex-end;z-index:3;pointer-events:none}.bossbox canvas,.bossbox img{height:100%;width:auto;max-width:100%;object-fit:contain}.bossbox .float{top:18%;z-index:30}
.bgrid{position:absolute;left:0;right:0;bottom:0;top:47%;z-index:4}
.bc{position:absolute;transform-origin:50% 100%;width:var(--w);height:calc(var(--w)*.985);transition:left .35s,top .35s}
.bc .in{position:absolute;inset:0}.bc .in img{display:block;width:100%;height:100%;border-radius:calc(var(--w)*.056);box-shadow:0 3px 0 #59626c,0 6px 8px rgba(0,0,0,.5)}.bc .in img.alt{object-fit:contain;background:#17605a}
.bc .se{position:absolute;left:-4px;top:-6px;min-width:max(22px,calc(var(--w)*.31));height:max(22px,calc(var(--w)*.31));padding:0 3px;border-radius:99px;background:#0b0d12;border:2px solid #ffe39a;color:#fff;font:700 max(14px,calc(var(--w)*.2))/1 var(--f-num);display:grid;place-items:center;z-index:2}
.bc .ft{position:absolute;left:2.6%;right:2.6%;bottom:2.4%;background:rgba(11,13,18,.9);border-radius:0 0 5px 5px;padding:2px 5px 4px;z-index:1}
.bc .nm{font-size:max(12px,calc(var(--w)*.135));line-height:1.25;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
.bc .h{height:max(6px,calc(var(--w)*.07));background:#3a424b;border-radius:9px;overflow:hidden}.bc .h i{display:block;height:100%;width:100%;background:linear-gradient(#8af0a6,#2f9e56);transition:width .3s}.bc .h i.low{background:linear-gradient(#ffbf6b,#e2502f)}
.bc .dots{display:flex;gap:2px;margin-top:3px}.bc .dots i{flex:1;height:4px;border-radius:2px;background:#3a424b}.bc .dots i.y{background:#5cc97a}.bc .dots i.n{background:#ff6b5a}
.bc.hot:after{content:"";position:absolute;inset:-4px;border:3px solid #ffd95e;border-radius:calc(var(--w)*.08)}
.bc.off{opacity:.45}.bc.dead{opacity:.72}.bc.dead .in{animation:rdead .4s both}@keyframes rdead{0%,100%{transform:none}50%{transform:scaleX(.05)}}.bc.dead .h,.bc.dead .dots,.bc.dead:after{display:none}
.bc .pop{position:absolute;left:50%;top:-4px;font-family:var(--f-num);font-weight:700;font-size:max(18px,calc(var(--w)*.3));color:#ffd0c8;-webkit-text-stroke:5px #3a0a14;paint-order:stroke;pointer-events:none;animation:bcpop 1s forwards;z-index:5}
@keyframes bcpop{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-30px)}}
.ru{position:absolute;z-index:34;width:10em;height:14em;left:0;top:0;pointer-events:none;will-change:transform}
.rlab{position:absolute;z-index:36;transform:translate(-50%,0);white-space:nowrap;font-weight:900;color:#fff;-webkit-text-stroke:7px #10060f;paint-order:stroke;pointer-events:none;animation:rlab 1.1s both}@keyframes rlab{0%{opacity:0;transform:translate(-50%,0) scale(1.8)}18%,75%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-14px)}}
.flyw{position:fixed;inset:0;z-index:44;pointer-events:none;overflow:hidden}.fly{position:absolute;left:0;top:0;width:10em;height:14em;transform-style:preserve-3d;will-change:transform}.fly>*{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.fly .b{transform:rotateY(180deg)}
.ci{position:fixed;inset:0;z-index:46;pointer-events:none;overflow:hidden;background:#07060f;animation:ciio var(--cd) both}@keyframes ciio{0%{opacity:0}9%,84%{opacity:1}100%{opacity:0}}
.ci .ray{position:absolute;left:50%;top:44%;width:170vmax;height:170vmax;margin:-85vmax;background:repeating-conic-gradient(var(--c) 0 7deg,transparent 7deg 18deg);opacity:.55;animation:ciray var(--cd) linear both}@keyframes ciray{to{transform:rotate(50deg)}}
.ci .dk{position:absolute;inset:0;background:radial-gradient(circle at 50% 44%,transparent 20%,#07060f 85%)}
.ci .cc{position:absolute;left:50%;top:44%;font-size:min(3.9vh,7.4vw);width:10em;height:14em;margin:-7em 0 0 -5em;animation:cicc var(--cd) both;will-change:transform}
@keyframes cicc{0%{transform:perspective(900px) translateY(60vh) rotateY(-540deg) scale(.3)}30%{transform:perspective(900px) rotateY(0) scale(1.06)}36%{transform:perspective(900px) scale(1)}80%{transform:perspective(900px) scale(1.05)}100%{transform:perspective(900px) scale(1.9)}}
.ci .popi{position:absolute;left:50%;top:46%;width:15em;height:13em;margin:-7em 0 0 -7.5em;object-fit:contain;animation:cipop var(--cd) both}@keyframes cipop{0%,34%{opacity:0;transform:scale(.45)}46%{opacity:1;transform:scale(1.12)}54%,100%{opacity:1;transform:scale(1)}}
.ci .nmx{position:absolute;left:0;right:0;top:calc(44% + min(29vh,55vw));text-align:center;color:#fff;animation:cinm var(--cd) both}.ci small{display:block;font-size:20px;font-weight:700}.ci .nmx b{font-size:clamp(44px,11vw,100px);line-height:1.1;font-weight:900;-webkit-text-stroke:10px #10060f;paint-order:stroke}@keyframes cinm{0%,36%{opacity:0;transform:scale(2.2)}46%,100%{opacity:1;transform:none}}
.shard{position:absolute;z-index:33;pointer-events:none}
.stage.doom{filter:none}.bsel{display:flex;gap:6px;flex-wrap:wrap}.bsum{display:flex;gap:6px 14px;flex-wrap:wrap;font-size:14px;color:#a9d0c8}
/* 答題區：一般按鈕，不做成卡牌 */
.hud{background:linear-gradient(#0d3b3b,#07302f)}
.console{background:radial-gradient(130% 80% at 50% 0,#14635b,#07302f);border-color:#6d4320}
.console .stem{background:#fff;color:#1b2430;border-radius:9px;padding:10px 14px;font-weight:700;box-shadow:0 0 0 2px #0b0d12,0 0 0 5px #d79f34;margin:5px}
.console .opt{background:#fff;color:#1b2430;border:2px solid #0b0d12;border-radius:9px;font-weight:700;box-shadow:0 3px 0 rgba(3,24,25,.75)}.console .opt .k{background:#1d2b63;color:#fff;border-color:#1d2b63;line-height:1;width:1.7em;height:1.7em}
.console .pillx{background:rgba(0,0,0,.35)}
.tp3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:min(100%,460px)}.tp3 img{width:100%;display:block;border-radius:7px}.tp3 b{display:block;margin-top:5px;font-size:16px}.tp3 small{color:var(--sub);font-size:13.5px}.tp3>div:first-child{transform:scale(1.06)}
@media (min-width:760px) and (min-aspect-ratio:11/10){
 .game{display:grid;grid-template-columns:minmax(0,1fr) clamp(290px,27vw,440px);grid-template-rows:auto minmax(0,1fr)}.hud{grid-column:1/-1}.stage{grid-column:1;grid-row:2;min-height:0}
 .console{grid-column:2;grid-row:2;max-height:none;flex-basis:auto;border-top:0;border-left:6px solid #6d4320;padding-top:14px;gap:12px}.console .opts{grid-template-columns:minmax(0,1fr)}
 .console .stem{font-size:clamp(17px,1.45vw,30px)}.console .opt{font-size:clamp(16px,1.35vw,28px);min-height:clamp(48px,7vh,84px)}.console .who b,.console h2{font-size:clamp(20px,1.6vw,32px)}.console .small,.console .bsum{font-size:clamp(14px,1vw,20px)}
 .game.noq{display:flex}.game.noq .console{flex:none;flex-flow:row wrap;align-items:center;justify-content:space-between;border-left:0;border-top:6px solid #6d4320;padding-block:8px}
}
@media (orientation:portrait){.console{flex-basis:auto;max-height:50%}}
`;
  document.head.appendChild(css);
  var stage = $('#stage'), GAME = document.querySelector('.game');
  /* WORLD：會跟著鏡頭晃動的戰場；橫幅、閃光留在外面不動 */
  var WORLD = document.createElement('div'); WORLD.style.cssText = 'position:absolute;inset:0;z-index:1'; stage.appendChild(WORLD);
  var bgd = document.createElement('div'); bgd.className = 'cbg'; WORLD.appendChild(bgd);
  var tbl = document.createElement('div'); tbl.className = 'tbl'; WORLD.appendChild(tbl);
  /* 魔王造型：boss＝經典、boss2＝便服。只換圖，規則與數值相同；和單機版共用同一個設定 */
  var BS = 'boss'; try { if (localStorage.getItem('bossSkin') === 'boss2') BS = 'boss2'; } catch (e) {}
  function bk(id) { return BS === 'boss2' ? id.replace('k-b', 'k2-b').replace('u-boss', 'u-boss2') : id; }
  function bossPic() { return BS === 'boss2' ? 'stand/boss2.webp' : (typeof STAND !== 'undefined' && STAND.boss) || 'stand/boss.webp'; }
  var fbc = document.createElement('div'); fbc.id = 'fbc'; fbc.innerHTML = '<div class="kc"><img src="boss/card/' + BS + '.webp" alt=""></div>'; WORLD.appendChild(fbc);
  var holo = document.createElement('div'); holo.className = 'holo'; WORLD.appendChild(holo);
  var box = document.createElement('div'); box.className = 'bossbox'; WORLD.appendChild(box);
  var grid = document.createElement('div'); grid.className = 'bgrid'; WORLD.appendChild(grid);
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
/* 特效引擎：與單機版 boss.html 同一套加速版（光暈先畫好存成小圖再貼，畫質依實際順暢度自動升降） */
var FXC=document.createElement('canvas');FXC.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:35';WORLD.appendChild(FXC);
var fg=FXC.getContext('2d'),FW=0,FH=0,DPR=1,PT=[],RG=[],BM=[],BL=[],SL=[],PJ=[],OB=[],SP=[],MC=[],PL=[],LISTS=[RG,BM,BL,SL,SP,MC,PL],fxLast=0;
var QSET=[{d:1.5,n:1,sp:46},{d:1,n:.75,sp:32},{d:.7,n:.5,sp:20},{d:.45,n:.3,sp:12}],QL=1,Qd=0,Qn=0,Qs=0;
try{var q0=localStorage.getItem('bossClass.q');QL=q0==null?((navigator.hardwareConcurrency||4)>=8?0:1):Math.max(0,Math.min(3,+q0||0))}catch(e){}
if(SV.lite)QL=Math.max(2,QL);
function setQ(n){QL=Math.max(SV.lite?2:0,Math.min(3,n));fxSz=fxSz||1;Qn=Qs=0;try{localStorage.setItem('bossClass.q',QL)}catch(e){}}
/* 特效播放中連續量格速：低於約 42 格就降一級；整場都很順，下一場再升一級試試 */
function qWatch(raw){if(raw>1500)return;Qn++;Qs+=raw;if(Qn>=24||(Qs>450&&Qn>=4)){var a=Qs/Qn;Qn=Qs=0;if(a>24&&QL<3){Qd=1;setQ(QL+1)}}}
var SPC={};
function mk(k,w,h,f){var c=SPC[k];if(c)return c;c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return SPC[k]=c}
function dotSpr(col){return mk('d'+col,64,64,function(x){var g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.38,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)})}
function pilSpr(col){return mk('p'+col,64,2,function(x){var g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.35,col);g.addColorStop(.5,'#fff');g.addColorStop(.65,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,2)})}
function mcSpr(col){return mk('m'+col,320,320,function(x){var r=140,t,k,an;x.translate(160,160);x.strokeStyle=col;x.shadowColor=col;x.shadowBlur=16;x.lineWidth=5;x.beginPath();x.arc(0,0,r,0,6.283);x.stroke();x.lineWidth=2.5;x.beginPath();x.arc(0,0,r*.84,0,6.283);x.stroke();x.strokeStyle='#fff';
  for(t=0;t<2;t++){x.beginPath();for(k=0;k<=3;k++){an=t*Math.PI/3+k*Math.PI*2/3;x[k?'lineTo':'moveTo'](Math.cos(an)*r*.84,Math.sin(an)*r*.84)}x.stroke()}
  x.lineWidth=3;x.beginPath();for(k=0;k<24;k++){an=k*Math.PI/12;x.moveTo(Math.cos(an)*r*.86,Math.sin(an)*r*.86);x.lineTo(Math.cos(an)*r*(k%2?.94:1),Math.sin(an)*r*(k%2?.94:1))}x.stroke()})}
function txtSpr(t,col){return mk('t'+t+col,80,80,function(x){x.font='900 60px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.strokeStyle='#2a0610';x.strokeText(t,40,42);x.fillStyle=col;x.fillText(t,40,42)})}
var DIM=document.createElement('div');DIM.style.cssText='position:absolute;inset:-34px;z-index:2;pointer-events:none;opacity:0;transition:opacity .25s;will-change:opacity;background:#0d0518';WORLD.appendChild(DIM);
var VIG=document.createElement('div');VIG.style.cssText='position:absolute;inset:0;z-index:34;pointer-events:none;opacity:0;transition:opacity .2s;will-change:opacity;background:radial-gradient(closest-side,rgba(255,30,40,0) 62%,rgba(255,30,40,.7) 130%)';$('#stage').appendChild(VIG);
var fxSz=1;try{new ResizeObserver(function(){fxSz=1}).observe($('#stage'))}catch(e){fxSz=2}
function fxSize(){if(!fxSz)return;if(fxSz===1)fxSz=0;var st=$('#stage'),big=st.offsetWidth*st.offsetHeight>42e4?.75:1;DPR=Math.min(QSET[QL].d*big,window.devicePixelRatio||1);FW=st.offsetWidth;FH=st.offsetHeight;var w=Math.round(FW*DPR),h=Math.round(FH*DPR);if(FXC.width!==w||FXC.height!==h){FXC.width=w;FXC.height=h}}
function hitstop(ms){FZ=Math.max(FZ,performance.now()+ms)}
function frozenNow(){return performance.now()<FZ}
var EFX={fire:{cols:['#fff1a8','#ffb23d','#ff5a1f'],sh:'ember',g:-110},water:{cols:['#ffffff','#9fdcff','#3f94ea'],sh:'drop',g:300},wood:{cols:['#d6ff9e','#6fd45a','#2f9a3f'],sh:'leaf',g:80},earth:{cols:['#f0d9a8','#c79a6a','#7e5a36'],sh:'rock',g:620},elec:{cols:['#ffffff','#fff08a','#f2c522'],sh:'spark',g:0},wind:{cols:['#ffffff','#bff5e6','#5fd6c0'],sh:'leaf',g:-40}};
function emit(x,y,n,o){if(SV.nofx)return;n=Math.min(Math.ceil(n*QSET[QL].n),Math.round(600*QSET[QL].n)-PT.length);for(var i=0;i<n;i++){var a=o.a0!=null?o.a0+(o.a1-o.a0)*Math.random():Math.random()*6.283,sp=o.s0+(o.s1-o.s0)*Math.random(),l=(o.l0||.4)+Math.random()*((o.l1||.8)-(o.l0||.4));
  PT.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:o.g||0,dr:o.dr==null?.92:o.dr,life:l,t:0,sz:(o.z0||3)+Math.random()*((o.z1||7)-(o.z0||3)),col:o.cols?o.cols[rnd(o.cols.length)]:(o.col||'#fff'),sh:o.sh||'dot',rot:Math.random()*6.28,vr:(Math.random()-.5)*12,txt:o.txt,add:o.add!==false&&o.sh!=='leaf'&&o.sh!=='rock'&&o.sh!=='paper'})}}
function ring(x,y,col,r1,life,w){RG.push({x:x,y:y,r:6,r1:r1,t:0,life:life||.4,w:w||8,col:col})}
function beam(x1,y1,x2,y2,col,w,life){BM.push({x1:x1,y1:y1,x2:x2,y2:y2,col:col,w:w,t:0,life:life||.35})}
function bolt(x1,y1,x2,y2,col,life,w){BL.push({x1:x1,y1:y1,x2:x2,y2:y2,col:col,t:0,life:life||.22,w:w||4,pts:null,nt:0})}
function slash(x,y,ang,len,col,life){SL.push({x:x,y:y,ang:ang,len:len,col:col,t:0,life:life||.28})}
function mcirc(x,y,r,col,life,rev){MC.push({x:x,y:y,r:r,col:col,t:0,life:life,rev:rev})}
function pillar(x,y1,y2,w,col,life){PL.push({x:x,y1:y1,y2:y2,w:w,col:col,t:0,life:life})}
function orb(x,y,r0,r1,dur,col,hold){var o={x:x,y:y,r0:r0,r1:r1,dur:dur,col:col,t:0,out:0,hold:hold};OB.push(o);return o}
function speedlines(x,y,life,col){SP.push({x:x,y:y,t:0,life:life,col:col||'#fff',ln:Array.from({length:QSET[QL].sp},function(){var a=Math.random()*6.283;return{c:Math.cos(a),s:Math.sin(a),r0:.32+Math.random()*.4,l:.2+Math.random()*.35}})})}
function proj(x1,y1,x2,y2,dur,col,r,f,done){PJ.push({x1:x1,y1:y1,x2:x2,y2:y2,dur:dur,t:0,col:col,r:r,f:f,done:done,x:x1,y:y1})}
function gather(x,y,R,cols,dur,rate,sh){if(SV.nofx)return;var t0=performance.now(),iv=setInterval(function(){if(performance.now()-t0>dur){clearInterval(iv);return}if(frozenNow())return;for(var i=0,n=Math.ceil(rate*QSET[QL].n);i<n;i++){var a=Math.random()*6.283,r=R*(.75+Math.random()*.45),l=.3+Math.random()*.18;PT.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r/l,vy:-Math.sin(a)*r/l,g:0,dr:1,life:l,t:0,sz:2+Math.random()*4,col:cols[rnd(cols.length)],sh:sh||'dot',rot:0,vr:6,add:true})}},40)}
function burst(x,y,el,pw){
  var f=EFX[el]||EFX.fire;
  emit(x,y,Math.round(14*pw),{cols:f.cols,sh:f.sh,s0:90,s1:260*Math.sqrt(pw)+60,l0:.35,l1:.8+.15*pw,z0:3,z1:6+2*pw,g:f.g,dr:.9});
  emit(x,y,Math.round(8*pw),{col:'#ffffff',sh:'spark',s0:200,s1:520*Math.sqrt(pw),l0:.15,l1:.35,z0:8,z1:16});
  ring(x,y,f.cols[1],70+50*pw,.35+.08*pw,7+2*pw);if(pw>=2)ring(x,y,'#ffffff',110+70*pw,.5,5);
  if(el==='elec')for(var i=0;i<(pw>=2?6:3);i++){var a=Math.random()*6.283,r=60+Math.random()*70*pw;bolt(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,'#fff6a0',.2,3)}
}
function fxUpdate(dt){
  var i,p,k,L,d60=dt*60;
  for(i=PT.length-1;i>=0;i--){p=PT[i];p.t+=dt;if(p.t>=p.life){L=PT.pop();if(i<PT.length)PT[i]=L;continue}k=p.dr===1?1:Math.pow(p.dr,d60);p.vx*=k;p.vy=p.vy*k+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt}
  for(k=0;k<LISTS.length;k++){L=LISTS[k];for(i=L.length-1;i>=0;i--){L[i].t+=dt;if(L[i].t>=L[i].life)L.splice(i,1)}}
  for(i=OB.length-1;i>=0;i--){var o=OB[i];o.t+=dt;if(o.out){o.out-=dt;if(o.out<=0)OB.splice(i,1)}}
  for(i=PJ.length-1;i>=0;i--){var j=PJ[i];j.t+=dt;var u=Math.min(1,j.t/j.dur),e=u*u*(3-2*u);j.x=j.x1+(j.x2-j.x1)*(u*.6+e*.4);j.y=j.y1+(j.y2-j.y1)*(u*.6+e*.4);
    var f=EFX[j.f]||EFX.fire;if(dt)emit(j.x,j.y,QL<2?2:1,{cols:f.cols,sh:f.sh==='spark'?'dot':f.sh,s0:10,s1:60,l0:.2,l1:.45,z0:3,z1:j.r*.5,g:f.g*.3,dr:.9});
    if(u>=1){PJ.splice(i,1);j.done&&j.done()}}
}
var fxIdle=0;
function fxClear(){PT.length=RG.length=BM.length=BL.length=SL.length=PJ.length=OB.length=SP.length=MC.length=PL.length=0}
function fxBusy(){return PT.length+RG.length+BM.length+BL.length+SL.length+PJ.length+OB.length+SP.length+MC.length+PL.length}
/* 光暈線：外圈寬而淡、內圈亮，兩筆畫完 */
function glow(col,w,a,core,cw){fg.globalAlpha=a*.32;fg.strokeStyle=col;fg.lineWidth=w*2.4;fg.stroke();fg.globalAlpha=a;fg.lineWidth=w;fg.stroke();if(core){fg.strokeStyle=core;fg.lineWidth=cw;fg.stroke()}}
function fxDraw(){
  if(SV.nofx){if(FW&&!fxIdle){fxClear();DIM.style.opacity=0;VIG.style.opacity=0;fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,FXC.width,FXC.height);fxIdle=1}else if(fxBusy()||DIM.style.opacity>0||VIG.style.opacity>0)fxIdle=0;return false}
  if(!fxBusy()){if(fxIdle)return false;fxIdle=1}else fxIdle=0;
  var i,k,p,u,a,r,g,w;fg.setTransform(DPR,0,0,DPR,0,0);fg.globalAlpha=1;fg.globalCompositeOperation='source-over';fg.clearRect(0,0,FW,FH);fg.globalCompositeOperation='lighter';fg.lineCap=fg.lineJoin='round';
  for(i=0;i<SP.length;i++){p=SP[i];u=p.t/p.life;var mx=Math.max(FW,FH);fg.globalAlpha=Math.min(1,(1-u)*1.4)*.7;fg.strokeStyle=p.col;for(k=0;k<3;k++){fg.lineWidth=1.2+k;fg.beginPath();for(var q=k;q<p.ln.length;q+=3){g=p.ln[q];r=mx*g.r0;w=r+mx*g.l*(1+u);fg.moveTo(p.x+g.c*r,p.y+g.s*r);fg.lineTo(p.x+g.c*w,p.y+g.s*w)}fg.stroke()}}
  for(i=0;i<OB.length;i++){p=OB[i];u=Math.min(1,p.t/p.dur);r=p.r0+(p.r1-p.r0)*(1-Math.pow(1-u,3))+Math.sin(p.t*30)*2;fg.globalAlpha=p.out?Math.min(1,p.out/.2):1;fg.drawImage(dotSpr(p.col),p.x-r,p.y-r,r*2,r*2)}
  for(i=0;i<PL.length;i++){p=PL[i];u=p.t/p.life;a=u<.2?u/.2:1-(u-.2)/.8;w=p.w*(u<.2?.4+u*3:1.2-(u-.2)*.9);fg.globalAlpha=Math.max(0,a)*.9;fg.drawImage(pilSpr(p.col),p.x-w,p.y1,w*2,p.y2-p.y1)}
  for(i=0;i<MC.length;i++){p=MC[i];u=p.t/p.life;a=u<.15?u/.15:u>.8?(1-u)/.2:1;r=p.r*Math.min(1,.3+u*4)*160/140;fg.save();fg.translate(p.x,p.y);fg.scale(1,.34);fg.rotate(p.t*(p.rev?-1.7:1.7));fg.globalAlpha=Math.max(0,a)*(p.col==='#ffffff'?.38:.85);fg.drawImage(mcSpr(p.col),-r,-r,r*2,r*2);fg.restore()}
  for(i=0;i<RG.length;i++){p=RG[i];u=p.t/p.life;fg.beginPath();fg.arc(p.x,p.y,p.r+(p.r1-p.r)*(1-Math.pow(1-u,3)),0,6.283);glow(p.col,p.w*(1-u)+1,1-u)}
  for(i=0;i<BM.length;i++){p=BM[i];u=p.t/p.life;w=p.w*(u<.15?u/.15:1-(u-.15)/.85);fg.beginPath();fg.moveTo(p.x1,p.y1);fg.lineTo(p.x2,p.y2);glow(p.col,Math.max(.5,w*.9),1,'#fff',Math.max(.5,w*.4))}
  for(i=0;i<BL.length;i++){p=BL[i];if(!p.pts||--p.nt<=0){p.nt=2;var pts=[],dx=p.x2-p.x1,dy=p.y2-p.y1,len=Math.hypot(dx,dy)||1;for(k=0;k<=9;k++){var t=k/9,j=(k===0||k===9)?0:(Math.random()-.5)*.22;pts.push(p.x1+dx*t-dy*j,p.y1+dy*t+dx*j)}p.pts=pts}
    fg.beginPath();fg.moveTo(p.pts[0],p.pts[1]);for(k=2;k<20;k+=2)fg.lineTo(p.pts[k],p.pts[k+1]);glow(p.col,p.w+3,1-p.t/p.life,'#fff',Math.max(1,p.w*.5))}
  for(i=0;i<SL.length;i++){p=SL[i];u=p.t/p.life;var e=1-Math.pow(1-Math.min(1,u*2.2),3),h=p.len*e/2,c=Math.cos(p.ang),s=Math.sin(p.ang);for(k=0;k<2;k++){w=(k?14:34)*(1-u);var hh=k?h:h*1.06;fg.globalAlpha=(1-u)*(k?1:.4);fg.fillStyle=k?'#fff':p.col;fg.beginPath();fg.moveTo(p.x-c*hh,p.y-s*hh);fg.quadraticCurveTo(p.x-s*w,p.y+c*w,p.x+c*hh,p.y+s*hh);fg.quadraticCurveTo(p.x+s*w*.4,p.y-c*w*.4,p.x-c*hh,p.y-s*hh);fg.fill()}}
  fg.globalAlpha=1;for(i=0;i<PJ.length;i++){p=PJ[i];r=p.r*2;fg.drawImage(dotSpr(p.col),p.x-r,p.y-r,r*2,r*2)}
  var add=true;
  for(i=0;i<PT.length;i++){p=PT[i];u=p.t/p.life;if(p.add!==add){add=p.add;fg.globalCompositeOperation=add?'lighter':'source-over'}fg.globalAlpha=Math.max(0,1-u*u);var sz=p.sz,sh=p.sh;
    if(sh==='dot'||sh==='ember'){r=sz*1.6*(sh==='ember'?1-u*.7:1);fg.drawImage(dotSpr(p.col),p.x-r,p.y-r,r*2,r*2);continue}
    if(sh==='spark'){var sp=Math.hypot(p.vx,p.vy)||1;fg.strokeStyle=p.col;fg.lineWidth=Math.max(1.5,sz*.25);fg.beginPath();fg.moveTo(p.x,p.y);fg.lineTo(p.x-p.vx/sp*sz,p.y-p.vy/sp*sz);fg.stroke();continue}
    var ro=sh==='drop'?Math.atan2(p.vy,p.vx):p.rot,cs=Math.cos(ro)*DPR,sn=Math.sin(ro)*DPR;fg.setTransform(cs,sn,-sn,cs,DPR*p.x,DPR*p.y);fg.fillStyle=p.col;
    if(sh==='leaf'){fg.beginPath();fg.ellipse(0,0,sz*1.2,sz*.6,0,0,6.283);fg.fill()}
    else if(sh==='drop'){fg.beginPath();fg.ellipse(0,0,sz*1.3,sz*.7,0,0,6.283);fg.fill()}
    else if(sh==='rock'){fg.fillRect(-sz/2,-sz/2,sz,sz*.8);fg.fillStyle='rgba(60,40,20,.5)';fg.fillRect(-sz/2,sz*.1,sz,sz*.2)}
    else if(sh==='paper'){fg.fillStyle='#fffdf2';fg.fillRect(-sz*.6,-sz*.8,sz*1.2,sz*1.6);fg.fillStyle='#ff6b5a';fg.fillRect(-sz*.4,-sz*.5,sz*.8,2);fg.fillRect(-sz*.4,-sz*.1,sz*.6,2)}
    else if(sh==='txt')fg.drawImage(txtSpr(p.txt,p.col),-sz*.67,-sz*.67,sz*1.33,sz*1.33);
    fg.setTransform(DPR,0,0,DPR,0,0)}
  fg.globalAlpha=1;fg.globalCompositeOperation='source-over';return !fxIdle;
}
/* 鏡頭：只推動戰場那一層，血條和按鈕不跟著晃 */
var CAM={tr:0,rot:0,z:1,zt:1,ox:0,oy:0,on:0};
function camShake(p,rot){if(SV.nofx)return;CAM.tr=Math.min(1,CAM.tr+p);CAM.rot=rot?1:0}
function camZoom(z,x,y){if(SV.nofx||QL>2){CAM.zt=1;return}CAM.zt=z;if(x!=null){CAM.ox=x;CAM.oy=y}}
function camApply(dt){CAM.tr=Math.max(0,CAM.tr-dt*1.9);CAM.z+=(CAM.zt-CAM.z)*Math.min(1,dt*9);var t2=CAM.tr*CAM.tr;
  if(t2<.001&&Math.abs(CAM.z-1)<.002){if(CAM.on){WORLD.style.transform='';CAM.on=0}return}CAM.on=1;
  var dx=(Math.random()-.5)*2*22*t2,dy=(Math.random()-.5)*2*16*t2,r=CAM.rot&&QL<3?(Math.random()-.5)*4.4*t2:0;
  WORLD.style.transformOrigin=CAM.ox+'px '+CAM.oy+'px';WORLD.style.transform='translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,0) rotate('+r.toFixed(2)+'deg) scale('+CAM.z.toFixed(3)+')'}
function fxTick(ts){var raw=ts-fxLast,dt=Math.min(.05,raw/1000||0),fz=frozenNow();fxLast=ts;if(fz)dt=0;fxSize();fxUpdate(dt);if(fxDraw())qWatch(raw);else Qn=Qs=0;camApply(dt)}
function pulse(el,kf,ms){try{el.animate(kf,{duration:ms,easing:'ease-out'})}catch(e){}}
function fxLoop(ts){requestAnimationFrame(fxLoop);fxTick(ts)}
  requestAnimationFrame(fxLoop);
  /* ---------- 魔王動畫 ---------- */
  function Spr() {
    var cv = document.createElement('canvas'), W = 520, H = 430, X = W / 2, Y = H - 4;
    cv.width = W; cv.height = H; box.appendChild(cv);
    var g = cv.getContext('2d'), imgs = {}, cur = 'idle', fi = 0, tm = 0, done = null, hold = false;
    var FPS = { idle: 7, attack: 12, skill: 9, hurt: 12, victory: 8, defeat: 8 };
    var key = BS; function meta(n) { return MON_ANIM && MON_ANIM[key] && MON_ANIM[key][n]; }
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
      cur = n; fi = 0; done = o.done || null; hold = !!o.hold; clearInterval(tm); tm = setInterval(tick, 1000 / (meta(n).fps || FPS[n] || 8)); draw();
    }
    ['idle', 'attack', 'skill', 'hurt', 'victory', 'defeat'].forEach(img);
    play('idle');
    return { play: play, cur: function () { return cur; }, el: cv, stop: function () { clearInterval(tm); } };
  }
  function initSpr() {
    if (B.spr) { B.spr.stop(); B.spr = null; }
    box.innerHTML = '';
    if (MON_ANIM && MON_ANIM[BS]) { B.spr = Spr(); return; }
    var im = document.createElement('img'); im.src = bossPic(); im.alt = NAME; box.appendChild(im);
  }
  loadMon([BS], initSpr);
  function setSkin(s) {
    BS = s; try { localStorage.setItem('bossSkin', s); } catch (e) {}
    fbc.querySelector('img').src = 'boss/card/' + s + '.webp';
    loadMon([s], function () { if (BS === s) initSpr(); });
  }
  function sprPlay(n, o) { if (B.spr) B.spr.play(n, o); }

  /* ---------- 大招特效 ---------- */
  var CD = 'boss/card/', XM = false; try { XM = !!(parent.XMAS_ON && parent.XMAS_ON()); } catch (e) {}
  function cKey(u) { return (u.el === 'wood' && XM ? 'xwood' : u.el) + u.st; }
  var SKN = { fire: '烈焰風暴', water: '潮汐衝擊', wood: '森林怒放', earth: '大地崩裂', elec: '雷霆萬鈞', wind: '颯風之舞' };
  function skC(id) { return '<div class="kc b"><img src="' + CD + bk(id) + '.webp" alt=""></div>'; }
  /* 魔王翻牌：蓋牌從魔王身上飛到中央，翻成招式卡（疊在原本的蓄力時間上，不會變慢） */
  function bossCard(id) {
    var sb = stage.getBoundingClientRect(), bo = bPos(), fs = Math.max(11, Math.min(17, FH * .027)), w = fs * 5, h = fs * 7, d = document.createElement('div'); d.className = 'flyw';
    d.innerHTML = '<div class="fly" style="font-size:' + fs + 'px"><div class="kbk"></div>' + skC(id) + '</div>'; document.body.appendChild(d);
    var T = function (x, y, r, z) { return 'translate(' + (sb.left + x - w).toFixed(1) + 'px,' + (sb.top + y - h).toFixed(1) + 'px) perspective(800px) rotateY(' + r + 'deg) scale(' + z + ')'; }, X = FW / 2, Y = FH * .46;
    try {
      d.animate([{ opacity: 1 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: 900, fill: 'both' });
      d.firstChild.animate([{ transform: T(bo.x, bo.y, 0, .3), easing: 'cubic-bezier(.3,.7,.3,1)' }, { transform: T(X, Y - 20, 0, 1.05), offset: .36, easing: 'ease-in-out' }, { transform: T(X, Y, 180, 1.12), offset: .68 }, { transform: T(X, Y, 180, 1.16), offset: .88 }, { transform: T(X, Y, 180, 1.9) }], { duration: 900, fill: 'both' });
    } catch (e) {}
    setTimeout(function () { d.remove(); }, 930);
  }
  function bossUltCard(sec) {
    var d = document.createElement('div'); d.className = 'ci'; d.style.cssText = '--c:#a3123a;--cd:' + sec + 's';
    d.innerHTML = '<div class="ray"></div><div class="dk"></div><div class="cc">' + skC('u-boss').replace(' b"', '"') + '<img class="popi" src="' + bossPic() + '" alt=""></div><div class="nmx"><small>' + esc(NAME) + '翻開蓋牌</small><b>期末審判！</b></div>';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, sec * 1000 + 50);
  }
  function rectIn(el) { var a = el.getBoundingClientRect(), b = WORLD.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; }
  function cellOf(u) { return grid.querySelector('[data-s="' + u.seat + '"]'); }
  function lift(u, k) { var c = cellOf(u); if (!c) return; var t = c.style.transform || 'none', w = c.offsetWidth; pulse(c, [{ transform: t }, { transform: 'translateY(-' + (w * .42 * (k || 1)) + 'px) ' + (t === 'none' ? '' : t) + ' scale(1.16)', offset: .3 }, { transform: t }], 520); }
  function label(x, y, txt, px) { var e = document.createElement('div'); e.className = 'rlab'; e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;font-size:' + px + 'px'; e.textContent = txt; WORLD.appendChild(e); setTimeout(function () { e.remove(); }, 1150); }
  /* 同學連對 5 題：自己的卡飛到前面放大成奧義卡，再轟向魔王。同一時間只演一張大卡，其他人改用光束，不排隊、不拖慢 */
  var UB = 0;
  function ultStudent(u) {
    var c = cellOf(u); if (!c) return; var col = (EL[u.el] && EL[u.el].color) || '#ffd24d', a = rectIn(c), b = bPos(), w = c.offsetWidth;
    var boom = function (big) { if (B.over && !big) return; beam(a.x, a.y, b.x, b.y, col, big ? 46 : 24, .5); burst(b.x, b.y, u.el, big ? 3 : 1.6); ring(b.x, b.y, '#ffffff', big ? 300 : 180, .55, big ? 12 : 8); fx(big ? 'bigboom' : 'ulthit'); if (big) camShake(.7, true); };
    if (UB || B.atking) { lift(u, 1.5); ring(a.x, a.y, col, w, .4, 6); label(a.x, a.y - w * .95, SKN[u.el] || '奧義', Math.max(18, w * .24)); setTimeout(boom, 260); return; }
    UB = 1; var fs = Math.min(FH * .032, FW * .05), X = FW > FH ? FW * .22 : FW * .5, Y = FH * .46, d = document.createElement('div'); d.className = 'ru'; d.style.fontSize = fs + 'px'; d.innerHTML = skC('u-' + u.el).replace(' b"', '"'); WORLD.appendChild(d); c.style.visibility = 'hidden';
    var T = function (x, y, r, s) { return 'translate(' + (x - fs * 5) + 'px,' + (y - fs * 7) + 'px) perspective(900px) rotateY(' + r + 'deg) scale(' + s + ')'; };
    fx('charge'); DIM.style.opacity = .5;
    try { d.animate([{ transform: T(a.x, a.y, 0, w / fs / 10) }, { transform: T(X, Y, 360, 1.12), offset: .36 }, { transform: T(X, Y, 372, 1.18), offset: .62 }, { transform: T(b.x, b.y, 540, .5) }], { duration: 1150, easing: 'ease-in-out', fill: 'both' }); } catch (e) {}
    setTimeout(function () { mcirc(X, Y + fs * 7, 150, col, .9); ring(X, Y, col, 220, .5, 10); label(X, Y + fs * 7.4, u.seat + ' 號「' + (SKN[u.el] || '奧義') + '」', Math.min(38, FW * .045)); }, 420);
    setTimeout(function () { d.remove(); c.style.visibility = ''; if (!B.atking) DIM.style.opacity = 0; boom(true); setTimeout(function () { UB = 0; }, 350); }, 1150);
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
  var FLN = 0;
  function floatBoss(txt, big) {
    if (FLN > 7 && !big) return; FLN++; setTimeout(function () { FLN--; }, 1200);
    var f = document.createElement('div'); f.className = 'float dmg' + (big ? ' big' : ''); f.style.left = (40 + Math.random() * 20) + '%'; f.style.marginTop = Math.round(Math.random() * 50 - 10) + 'px';
    f.innerHTML = '<b>' + txt + '</b>'; box.appendChild(f); setTimeout(function () { f.remove(); }, 1200);
  }
  function popCell(u, txt) {
    var c = grid.querySelector('[data-s="' + u.seat + '"]'); if (!c) return;
    var tf = c.style.transform || 'none', w0 = c.offsetWidth;
    pulse(c, [{ transform: tf }, { transform: 'translate(' + ((Math.random() - .5) * 20) + 'px,' + w0 * .16 + 'px) rotate(' + ((Math.random() - .5) * 24) + 'deg)', offset: .25 }, { transform: tf }], 480);
    var p = document.createElement('span'); p.className = 'pop'; p.textContent = txt; c.appendChild(p); setTimeout(function () { p.remove(); }, 1000);
  }

  /* ---------- 畫面 ---------- */
  /* 排卡：依人數和戰場大小算出最大的卡片尺寸，後排小、前排大，微微成弧形 */
  var LAY = '';
  function layout() {
    var L = Array.prototype.slice.call(grid.children).sort(function (a, b) { return a.dataset.s - b.dataset.s; }), n = L.length, W = grid.offsetWidth, H = grid.offsetHeight; if (!n || !W || !H) return;
    var key = [W, H, L.map(function (c) { return c.dataset.s; })].join(); if (key === LAY) return; LAY = key;
    var best = 0, C = 1; for (var c = 1; c <= n; c++) { var r = Math.ceil(n / c), w = Math.min((W - 20) / c * .93, (H - 12) / (r * .97 + .05) / .985, 150); if (w > best + .5) { best = w; C = c; } }
    var Rn = Math.ceil(n / C), hh = best * .985, gap = Rn > 1 ? Math.min(hh * 1.1, (H - 12 - hh) / (Rn - 1)) : 0, top = Math.max(6, (H - hh - gap * (Rn - 1)) / 2);
    L.forEach(function (e, i) {
      var a = Math.floor(i / C), m = a === Rn - 1 ? n - C * (Rn - 1) : C, k = Rn > 1 ? .9 + .1 * a / (Rn - 1) : 1, x = (i % C) - (m - 1) / 2, sw = Math.min((W - 14) / C, best * 1.1) * k, w = best * k;
      e.style.setProperty('--w', w.toFixed(1) + 'px'); e.style.left = (W / 2 + x * sw - w / 2).toFixed(1) + 'px'; e.style.top = (top + a * gap + Math.min(x * x * best * .003, 8)).toFixed(1) + 'px';
      e.style.transform = 'rotate(' + (x * (C > 6 ? 1.1 : 1.6)).toFixed(2) + 'deg)'; e.style.zIndex = a + 1;
    });
  }
  try { new ResizeObserver(function () { layout(); }).observe(grid); } catch (e) { window.addEventListener('resize', layout); }
  function renderGrid() {
    var L = B.phase === 'lobby' ? (JOINED || []).filter(function (s) { return ROS[s]; }).sort(function (a, b) { return a - b; }).map(function (s) { return B.army[s] || mkUnit(ROS[s]); }) : armyList();
    var keep = {}, fresh = [], on = {}; (JOINED || []).forEach(function (s) { on[s] = 1; });
    L.forEach(function (u) {
      keep[u.seat] = 1;
      var c = cellOf(u);
      if (!c) {
        c = document.createElement('div'); c.dataset.s = u.seat;
        c.innerHTML = '<div class="in"><img src="' + CD + 'r-' + cKey(u) + '.webp" alt=""></div><span class="se">' + u.seat + '</span><div class="ft"><div class="nm">' + esc(u.name || u.m || '') + '</div><div class="h"><i></i></div><div class="dots"></div></div>';
        c.querySelector('img').onerror = function () { this.onerror = null; this.className = 'alt'; this.src = (STAND || {})[u.el + u.st] || ''; };
        grid.appendChild(c); fresh.push(c);
      }
      var p = Math.max(0, Math.round(u.hp / u.mx * 100)), h = c.querySelector('.h i'); if (c.dataset.p !== String(p)) { c.dataset.p = p; h.style.width = p + '%'; h.classList.toggle('low', p < 35); }
      if (!u.a && !c.dataset.down) { c.dataset.down = 1; setTimeout(function () { var im = c.querySelector('img'); im.onerror = null; im.src = CD + 'r-back.webp'; }, 200); }
      var cn = 'bc' + (u.a ? '' : ' dead') + (B.phase === 'lobby' ? '' : !on[u.seat] && u.a ? ' off' : '') + (u.a && u.streak >= 4 ? ' hot' : ''); if (c.className !== cn) c.className = cn;
      var d = c.querySelector('.dots'), w = u.win, html = '';
      for (var i = 0; i < 6; i++) { var x = w[w.length - 6 + i]; html += '<i class="' + (x === 1 ? 'y' : x === 0 ? 'n' : '') + '"></i>'; }
      if (d.dataset.h !== html) { d.innerHTML = html; d.dataset.h = html; }
    });
    Array.prototype.slice.call(grid.children).forEach(function (c) { if (!keep[c.dataset.s]) c.remove(); });
    layout();
    fresh.forEach(function (c, i) { var x = grid.offsetWidth / 2 - c.offsetLeft - c.offsetWidth / 2; try { c.animate([{ transform: 'translate(' + x + 'px,' + grid.offsetHeight + 'px) rotate(-160deg) scale(.4)', opacity: 0 }, { transform: c.style.transform, opacity: 1 }], { duration: 420, delay: i * 40, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); } catch (e) {} });
  }
  var PHS = 0;
  function phaseLook() { var p = B.phase === 'battle' ? bossPhase() : B.phase === 'end' ? PHS : 1; if (p === PHS) return; PHS = p; stage.classList.toggle('p3', p === 3); bgd.classList.toggle('lava', p === 3); }
  function bars() {
    var L = armyList(), hp = 0, mx = 0; L.forEach(function (u) { hp += Math.max(0, u.hp); mx += u.mx; });
    $('#barA').style.width = (mx ? hp / mx * 100 : 100) + '%'; $('#cntA').textContent = L.filter(function (u) { return u.a; }).length + '/' + L.length + ' 人';
    $('#barB').style.width = (B.boss.mx ? Math.max(0, B.boss.hp) / B.boss.mx * 100 : 100) + '%'; $('#cntB').textContent = Math.max(0, Math.round(B.boss.hp)) + ' / ' + B.boss.mx;
    if (B.phase === 'battle') MU.phase(bossPhase());
    phaseLook(); var pl = document.querySelector('.console .pillx'); if (pl && B.phase === 'battle') pl.textContent = '倒下 ' + L.filter(function (u) { return !u.a; }).length + '/' + L.length;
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
    B.phase = 'lobby'; GAME.classList.remove('noq'); fbc.style.visibility = holo.style.visibility = ''; $('#round').textContent = '集合中'; bars(); pub(true);
    var c = $('#console'), L = (JOINED || []).filter(function (s) { return ROS[s]; }).sort(function (a, b) { return a - b; });
    var hp = DIFF[B.diff].hp * Math.max(5, L.length);
    c.innerHTML = '<div class="chead"><h2 style="color:var(--gold-2)">' + esc(NAME) + '來襲！</h2><span class="pill small muted">' + L.length + ' 位同學已加入</span></div>' +
      '<div class="small muted">請同學在手機按「加入藍隊／紅隊」（兩隊都一樣，全班同一邊）。人到齊再按開打。</div>' +
      '<div class="bsel"><b>魔王</b>' + [['boss', '經典魔王'], ['boss2', '便服魔王']].map(function (a) { return '<button class="chip" data-k="' + a[0] + '" aria-pressed="' + (a[0] === BS) + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      '<div class="bsel"><b>難度</b>' + Object.keys(DIFF).map(function (k) { return '<button class="chip" data-d="' + k + '" aria-pressed="' + (k === B.diff) + '">' + DIFF[k].n + '</button>'; }).join('') + '</div>' +
      '<div class="bsum"><span>魔王血量 <b class="num" style="color:var(--gold-2)">' + hp + '</b>（每人 ' + DIFF[B.diff].hp + '・至少算 5 人）</span><span>時間 ' + Math.round(P.LIMIT / 60) + ' 分鐘</span></div>' +
      '<label class="row small" style="gap:6px"><input type="checkbox" id="bt-teach"' + (B.teach ? ' checked' : '') + '> 我也答題：老師答對魔王就出招；不答題時魔王每 ' + (P.GAP_A / 1000) + ' 秒自己出招</label>' +
      '<div class="row"><button class="btn gold big" id="bt-go"' + (L.length ? '' : ' disabled') + '>開打！</button></div>';
    c.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { B.diff = b.dataset.d; lobby(); }; });
    c.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { if (b.dataset.k !== BS) setSkin(b.dataset.k); lobby(); }; });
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
    summon(); banner(NAME + '登場！', '#5b1f7a'); sprPlay('skill', { done: function () { sprPlay('idle'); } });
    pub(true); B.timer = setInterval(tickAll, 400);
  }
  /* 召喚：魔王卡砸上牌桌，光柱升起，魔王從卡裡站起來 */
  function summon() {
    var y = box.offsetTop + box.offsetHeight, x = FW / 2; fx('whoosh');
    try {
      fbc.animate([{ transform: 'perspective(620px) translateY(-' + (FH * .7) + 'px) rotateX(0) rotateZ(-200deg) scale(1.5)', opacity: 0 }, { transform: 'perspective(620px) translateY(-60px) rotateX(0) scale(1.35)', opacity: 1, offset: .7 }, { transform: 'perspective(620px) rotateX(58deg)', opacity: 1 }], { duration: 520, easing: 'ease-in' });
      box.animate([{ transform: 'translateY(18%) scale(.15,.05)', opacity: 0, transformOrigin: '50% 100%' }, { transform: 'scale(.86,1.14)', opacity: 1, offset: .6, transformOrigin: '50% 100%' }, { transform: 'none', opacity: 1, transformOrigin: '50% 100%' }], { duration: 620, delay: 500, easing: 'ease-out', fill: 'backwards' });
    } catch (e) {}
    setTimeout(function () { fx('bigboom'); camShake(.6, true); ring(x, y, '#b04bff', 230, .6, 12); ring(x, y, '#ffffff', 150, .4, 8); pillar(x, 0, y + 8, 110, '#b04bff', 1.1); mcirc(x, y, 130, '#b04bff', 1.5); }, 500);
    armyList().forEach(function (u, i) { setTimeout(function () { lift(u); }, 700 + i * 25); });
    /* 會用到的大卡先在背景載好，放奧義時才不會空白 */
    var need = [bk('k-b1'), bk('k-b2'), bk('u-boss'), 'r-back']; armyList().forEach(function (u) { if (need.indexOf('u-' + u.el) < 0) need.push('u-' + u.el); });
    (function nx() { var k = need.shift(); if (!k) return; var im = new Image(); im.onload = im.onerror = nx; im.src = CD + k + '.webp'; })();
    var lv = new Image(); lv.src = 'boss/ui/lava.webp';
  }
  /* 魔王被打倒：牌碎成片 */
  function shatter() {
    var fs = parseFloat(getComputedStyle(fbc).fontSize), cx = 50, cy = 46, e = [[0, 0], [45, 0], [100, 0], [100, 38], [100, 100], [60, 100], [0, 100], [0, 55]];
    fx('ultboom'); flash('#ffffff'); fbc.style.visibility = holo.style.visibility = 'hidden';
    e.forEach(function (a, i) {
      var b = e[(i + 1) % 8], d = document.createElement('div'); d.className = 'shard'; d.style.cssText = 'font-size:' + fs + 'px;left:50%;top:44%;margin:-7em 0 0 -5em;clip-path:polygon(' + cx + '% ' + cy + '%,' + a[0] + '% ' + a[1] + '%,' + b[0] + '% ' + b[1] + '%)'; d.innerHTML = '<div class="kc"><img src="' + CD + 'boss.webp" alt=""></div>'; WORLD.appendChild(d);
      var an = Math.atan2((a[1] + b[1]) / 2 - cy, (a[0] + b[0]) / 2 - cx), q = 130 + Math.random() * 120;
      try { d.animate([{ transform: 'scale(1.1)', opacity: 1 }, { transform: 'translateY(-40px) scale(1.25)', opacity: 1, offset: .2 }, { transform: 'translate(' + Math.cos(an) * q + 'px,' + (Math.sin(an) * q + 160) + 'px) rotate(' + (Math.random() * 500 - 250) + 'deg) scale(.8)', opacity: 0 }], { duration: 1500, easing: 'cubic-bezier(.2,.6,.6,1)', fill: 'both' }); } catch (x) {}
      setTimeout(function () { d.remove(); }, 1550);
    });
    aliveList().forEach(function (u, i) { setTimeout(function () { lift(u); }, 200 + i * 40); });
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
      qmWrong(u.qq); u.streak = 0; u.n++; u.stt = 'lock'; u.fb = Object.assign({ ok: 0, ans: ans }, fbQ(u.qq)); var n = u.n;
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
    if (!ult) { lift(u); shotBoss(u); }
    if (ult) ultStudent(u);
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
        bossCard('k-b1'); /* 粉筆機關槍 → 紅筆十字斬 */
        at(600, function () { OB.forEach(function (o) { o.out = .2; }); VIG.style.opacity = .2; camZoom(1.04, g.x, g.y); });
        for (var i = 0; i < (ph === 3 ? 14 : 10); i++) (function (i) { at(620 + i * 65, function () { var p = rndPt(L, g);
          proj(bo.x + (Math.random() - .5) * 60, bo.y, p.x, p.y, .18, '#ffffff', 9, 'elec', function () { spark(p.x, p.y, 6, ['#ffffff', '#e8e8ff']); camShake(.1); fx('chalk'); }); }); })(i);
        at(1350, function () { fx('bslash'); flash(R); slash(g.x, g.y, -.35, g.w * .9, R, .4); setTimeout(function () { slash(g.x, g.y, .35, g.w * .9, R, .4); }, 90);
          beam(bo.x, bo.y, g.x, g.y, R, 46, .4); emit(g.x, g.y, 30, { cols: [R, '#ffffff'], sh: 'spark', s0: 300, s1: 800, l0: .2, l1: .45, z0: 10, z1: 20 }); camZoom(1.08, g.x, g.y); impact(false); });
      } else {
        bossCard('k-b2'); /* 鎖定魔法陣 → 落雷 → 紅光柱 */
        at(550, function () { OB.forEach(function (o) { o.out = .2; }); mcirc(g.x, g.b - 10, g.w * .45, R, 1.6, true); mcirc(g.x, g.b - 10, g.w * .3, '#ffffff', 1.5); camZoom(1.04, g.x, g.y); VIG.style.opacity = .7; });
        for (var j = 0; j < (ph === 3 ? 9 : 6); j++) (function (j) { at(700 + j * 85, function () { var p = rndPt(L, g); bolt(p.x, 0, p.x + (Math.random() - .5) * 30, p.y, '#ffb0d0', .3, 6); ring(p.x, p.y, R, 60, .3, 5); fx('thunder'); camShake(.18); }); })(j);
        at(1350, function () { pillar(g.x, 0, g.b, g.w * .3, R, .8); beam(bo.x, bo.y, g.x, g.y, V, 40, .45); flash('#ffffff'); fx('bslash'); camZoom(1.08, g.x, g.y); impact(false); });
      }
      await sleep(2200);
    } else {
      /* 魔王奧義「期末審判」 */
      fx('bultcharge'); MU.duck(5.6); stage.classList.add('doom');
      bossUltCard(1.9);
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
    var head = '<div class="chead"><div class="who B"><span class="face"><img src="' + (BS === 'boss2' ? 'boss/ui/face2.webp' : bossPic()) + '" alt=""></span><div><b>' + esc(NAME) + '</b><small>' + (B.teach ? '答對就出招，連對 ' + T.streak + '/5 放大招' : '老師沒有答題，魔王自己出招') + '</small></div></div>' +
      '<span class="pillx">倒下 ' + (tot - alive) + '/' + tot + '</span></div>';
    GAME.classList.toggle('noq', !B.teach);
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
    if (why === 'class') { await fxQuiet(); shatter(); sprPlay('defeat', { hold: true }); Snd.fx('win'); } else { sprPlay('victory'); Snd.fx('ko'); }
    var bn = $('#banner'); bn.style.placeItems = 'start center'; bn.style.paddingTop = '2%';
    await banner(why === 'class' ? '魔王倒下了！全班獲勝！' : why === 'time' ? '時間到，魔王撐住了…' : '全班倒光，魔王獲勝！', why === 'class' ? '#3d7fd0' : '#6b1f2a');
    bn.style.placeItems = ''; bn.style.paddingTop = '';
    if (why === 'class') await new Promise(function (r) { setTimeout(r, 2200); });
    var alive = L.filter(function (u) { return u.a; }).length;
    var sa = S.stats.A, sb = S.stats.B, acc = sa.asked ? Math.round(sa.correct / sa.asked * 100) : 0;
    var cls = why === 'class', xp = cls ? CFG.xpWin : CFG.xpLose;
    var top = L.length ? '<div class="tp3">' + L.slice().sort(function (a, b) { return b.dmg - a.dmg; }).slice(0, 3).map(function (u, i) { return '<div><img src="' + CD + 'r-' + cKey(u) + '.webp" alt=""><b>' + (i + 1) + '. ' + u.seat + ' 號 ' + esc(u.name) + '</b><small>傷害 ' + u.dmg + '，答對 ' + u.right + '/' + u.asked + '</small></div>'; }).join('') + '</div>' : '';
    var r = document.createElement('div'); r.className = 'result';
    r.innerHTML = '<div class="rcard"><h2 style="color:' + (cls ? '#9cd0ff' : '#ffb09e') + '">' + (cls ? '打倒理化大魔王！' : '魔王贏了') + '</h2>' +
      '<div class="small muted">' + (why === 'time' ? '時間到，魔王還剩 ' + Math.round(B.boss.hp / B.boss.mx * 100) + '% 血量。' : cls ? '全班一起把魔王打到 0。' : '全班的理化獸都倒下了。') + '</div>' +
      top + '<div class="statgrid"><span></span><span class="h A">全班</span><span class="h B">' + esc(NAME) + '</span><span class="k">答對題數</span><span class="num">' + sa.correct + ' / ' + sa.asked + '（' + acc + '%）</span><span class="num">' + sb.correct + ' / ' + sb.asked + '</span><span class="k">總傷害</span><span class="num">' + sa.dmg + '</span><span class="num">' + sb.dmg + '</span><span class="k">還站著</span><span class="num">' + alive + ' / ' + L.length + '</span><span class="num">血 ' + Math.max(0, B.boss.hp) + '</span></div>' +
      (CFG.canAward && L.length ? '<div class="small muted" id="award" style="text-align:center">' + (cls ? '勝利：參加的同學每人 +' + CFG.xpWin + ' XP' : '參加的同學每人 +' + CFG.xpLose + ' XP') + '（自動發放中…）</div>' : '') +
      '<div class="row" style="justify-content:center"><button class="btn gold big" id="again">再打一場</button><button class="btn ghost big" id="close2">回白板</button></div></div>';
    document.body.appendChild(r);
    if (cls) for (var i = 0; i < 60; i++) { var c = document.createElement('span'); c.className = 'confetti'; c.style.left = Math.random() * 100 + '%'; c.style.background = ['#f2c14e', '#ff7a3d', '#47a3f0', '#5fbf5a', '#fff'][i % 5]; c.style.animationDuration = (2 + Math.random() * 2.5) + 's'; c.style.animationDelay = (Math.random() * 1.2) + 's'; document.body.appendChild(c); setTimeout(function () { this.remove(); }.bind(c), 5000); }
    $('#console').innerHTML = '<div class="chead"><h2 style="color:var(--gold-2)">戰鬥結束</h2></div>';
    if (CFG.canAward && L.length) { var pick = L.map(function (u) { return { seat: u.seat, mi: u.mi }; }); post({ t: 'cb-award', win: cls ? pick : [], lose: cls ? [] : pick, draw: false }); if ($('#award')) $('#award').textContent = (cls ? '勝利' : '落敗') + '獎勵已自動發放：參加的同學每人 +' + (cls ? CFG.xpWin : CFG.xpLose) + ' XP'; }
    $('#again').onclick = function () { r.remove(); B.army = {}; grid.innerHTML = ''; LAY = ''; if (B.spr) sprPlay('idle'); lobby(); };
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

