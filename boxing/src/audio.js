'use strict';
// 咒光拳擊　作者：辛巴王
const $=i=>document.getElementById(i),cv=$('cv');let c=cv.getContext('2d',{alpha:false});const R=Math.random,PI=Math.PI,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,eo=x=>1-(1-cl(x))**3;
// ---------- 鎖住網頁縮放：兩根手指一起按、連點，都不會把畫面放大
{const np={passive:false},no=e=>{if(e.cancelable)e.preventDefault()};for(const k of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(k,no,np);
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.scale&&e.scale!=1)no(e)},np);
 // 搖桿、按鈕、戰鬥畫面都用 pointerdown，所以可以整個擋掉瀏覽器的手勢
 document.addEventListener('touchstart',e=>{if(e.target.closest&&e.target.closest('#cv,#pad,#pad2,#bbt'))no(e)},np);
 // 萬一還是被放大了，自動縮回原本大小
 const v=window.visualViewport,m=document.querySelector('meta[name=viewport]');let t=0;if(v&&m){const o=m.content,fix=()=>{clearTimeout(t);t=setTimeout(()=>{if(v.scale>1.02){m.content=o.replace('maximum-scale=1,','maximum-scale=1.001,');setTimeout(()=>{m.content=o;scrollTo(0,0)},60)}else if(v.offsetTop>1||v.offsetLeft>1)scrollTo(0,0)},180)};v.addEventListener('resize',fix);v.addEventListener('scroll',fix)}}
// ---------- 存檔
const FRESH={v:2,coin:0,star:{},st:{pow:0,vit:0,eng:0,ref:0},ult:'special',own:[0],look:0,town:[0],trail:0,ach:{},best:0,run:0,day:'',tut:0,seen:{},fail:{},side:{},sf:{},fr:{},bun:{},mute:false,music:true,soft:matchMedia('(prefers-reduced-motion:reduce)').matches,tap:true,vib:true};
let save=JSON.parse(JSON.stringify(FRESH));
try{const s=JSON.parse(localStorage.getItem('boxing-v2')||'null');if(s)save={...save,...s,st:{...save.st,...s.st}};else{const o=JSON.parse(localStorage.getItem('boxing-v1')||'null');if(o){for(const k of['best','mute','music','soft'])if(k in o)save[k]=o[k];save.coin=(o.un||0)*150+100}}}catch(e){}
const storeL=()=>{try{localStorage.setItem('boxing-v2',JSON.stringify(save))}catch(e){}},store=()=>{storeL();if(typeof cloudMark=='function')cloudMark()};
// ---------- 聲音
let ac,nb;
function au(){if(!ac)try{ac=new (window.AudioContext||webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}catch(e){}if(ac&&ac.state=='suspended')ac.resume().catch(()=>{})}
function tone(f0,f1,d,g,type='sine',w=0){if(!ac||save.mute)return;const t=ac.currentTime+w,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
function noise(f,q,d,g,w=0){if(!ac||save.mute)return;const t=ac.currentTime+w,s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(a).connect(ac.destination);s.start(t,R()*.4,d)}
const sfx={hit(b){tone(b?220:300,b?42:80,b?.35:.16,.7);noise(b?900:1600,.7,b?.25:.12,.7);if(b)noise(5200,2,.35,.25)},block(){tone(180,120,.08,.3,'square');noise(500,1,.08,.4)},whoosh(){noise(1300,1.2,.18,.28)},hurt(){tone(160,50,.3,.7,'triangle');noise(400,.8,.2,.6)},bell(){for(const[f,g]of[[620,.3],[940,.18],[1480,.1]])tone(f,f*.995,1.4,g)},ding(){tone(880,1320,.14,.18,'square')},charge(){tone(120,1500,.8,.28,'sawtooth')},boom(){tone(140,28,1.1,.9);noise(300,.5,.7,.8);noise(4200,3,.6,.35)},warn(k){tone({high:740,low:370,smash:180,stance:1100}[k],{high:760,low:360,smash:120,stance:1150}[k],k=='smash'?.3:.1,k=='smash'?.28:.13,'square')},coin(i=0){tone(1180,1200,.07,.1,'square',i*.08);tone(1760,1770,.16,.1,'square',i*.08+.06)},tick(){tone(620,600,.06,.2,'square')},star(i){tone(700+i*220,1400+i*300,.25,.18,'triangle');noise(6000,3,.2,.12)},ui(){tone(520,700,.05,.1,'triangle')},no(){tone(200,140,.14,.2,'square')},zap(){noise(3800,2,.22,.3)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,f,i==3?.5:.14,.16,'square',i*.12))},lose(){[392,330,262].forEach((f,i)=>tone(f,f*.98,.3,.16,'triangle',i*.22))}};
// ---------- 音樂（素材庫：色塊對決、Go shoot!理化獸）。[檔名, 循環起點秒, 循環終點秒]
const MUS={home:['m_home',19.55,51.55],b0:['m_b0',26.13,53.127],b1:['m_b1',20.6,66.469],b2:['m_b2',12.2,78.867],train:['m_tr',12.48,75.207],b3:['m_b3',18.01,49.68],b4:['m_b4',19.2,87.771],boss:['m_boss',23.89,63.311]},VOL=.5;
let want='',cur=null,raw={};
const get=f=>raw[f]||(raw[f]=fetch('a/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete raw[f];return null})),dec=async f=>{const b=await get(f);return b&&ac?ac.decodeAudioData(b.slice(0)):null};
function cut(d=.3){if(!cur)return;const{s,g}=cur,t=ac.currentTime;cur=null;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+d);s.stop(t+d+.05)}
async function music(k){if(want==k&&(cur||!k))return;want=k;if(!ac)return;cut();if(!k||!save.music)return;const m=MUS[k];try{const b=await dec(m[0]);if(!b||want!=k||cur||!save.music)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=m[1];s.loopEnd=Math.min(m[2],b.duration);g.gain.value=save.mute?0:VOL;s.connect(g).connect(ac.destination);s.start();cur={s,g}}catch(e){}}
function vol(v,d=.15){if(cur)cur.g.gain.setTargetAtTime(save.mute?0:VOL*v,ac.currentTime,d)}
async function sting(f){try{const b=await dec(f);if(!b||save.mute||scr!='res'){return}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=.7;s.connect(g).connect(ac.destination);s.start();stg=s}catch(e){}}
let stg=null;const hush=()=>{if(stg){try{stg.stop()}catch(e){}stg=null}};
