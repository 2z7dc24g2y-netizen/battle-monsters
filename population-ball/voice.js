// 台詞與配音。配音在 voicedata.js（編號 → 聲音），沒有的用手機內建語音代唸
window.VOICE_FILES??={};
window.LINES={
i1:'好累……又是星期一。',i2:'啊。',i3:'算了，就這樣滾吧。',i4:'欸？等一下……',
s01:'欸欸欸！',s02:'我的咖啡！',s03:'不要推啦。',s04:'我只是路過。',s05:'手機掉了！',s06:'好擠……',s07:'我要遲到了。',s08:'算了，隨便。',s09:'這有加班費嗎？',s10:'誰踩我？',s11:'媽，我晚點回家。',s12:'我還沒結帳！',s13:'今天還要上班嗎？',s14:'你的手肘在我臉上。',
o1:'撞不動。',o2:'有人掉下去了。',o3:'對不起，借過。',
c1:'一班，到齊。',c2:'整個年級都來了。',c3:'校長，學校不見了。',c4:'鎮長也進來了。',c5:'一百萬人，好擠。',c6:'全台灣都在滾了。',
e1:'大家都在，就不孤單了。',e2:'終於可以休息了。'};
// 用同一個 AudioContext 播，iPhone 也能在碰撞當下出聲；一次只播一句
window.TALK=(on,ctx)=>{let busy=0,cur=null;const buf={};const pick=()=>speechSynthesis.getVoices().filter(v=>/zh[-_]?(TW|Hant)|Taiwan|台灣|cmn.*TW/i.test(v.lang+v.name))[0]||speechSynthesis.getVoices().find(v=>/^zh/i.test(v.lang));
const get=id=>buf[id]??=new Promise((ok,no)=>{const b=atob(VOICE_FILES[id].split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);ctx().decodeAudioData(u.buffer,ok,no)});
const f=(id,force)=>{if(!on())return;const now=Date.now();if(!force&&now<busy)return;const t=LINES[id];busy=now+900+t.length*190;
try{if(VOICE_FILES[id]){get(id).then(b=>{const a=ctx();f.stop();const s=a.createBufferSource(),v=a.createGain();s.buffer=b;s.playbackRate.value=id[0]==='s'?.94+Math.random()*.14:1;v.gain.value=1.25;s.connect(v).connect(a.destination);s.start();cur=s;f.said?.(b.duration);busy=Date.now()+b.duration*1000+(id[0]==='s'?900:250);window.__said=(window.__said||0)+1}).catch(()=>{});return}
if(!window.speechSynthesis)return;if(force)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=pick();if(v)u.voice=v;u.lang='zh-TW';u.rate=.86;u.volume=.9;speechSynthesis.speak(u)}catch{}};
f.stop=()=>{try{cur?.stop()}catch{}cur=null;window.speechSynthesis?.cancel()};f.warm=()=>{if(on())for(const k in VOICE_FILES)get(k).catch(()=>{})};return f};
// 背景音樂三首，依關卡更換。前奏播一次，之後在指定秒數之間循環；有人講話時自動變小聲
const LOOP={music1:[17.4735,102.8069],music2:[107.1917,159.1385],music3:[66.626,131.1038]};
window.MUSIC=(on,ctx)=>{const buf={};let now=null,cur=null,tok=0;
const load=k=>buf[k]??=fetch(k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ctx().decodeAudioData(b,ok,no)));
const halt=()=>{tok++;if(!cur)return;try{if(cur.s){const t=ctx().currentTime,g=cur.v.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.12);cur.s.stop(t+.6)}else cur.a.pause()}catch{}cur=null};
const f=k=>{if(k===now&&(cur||!k))return;halt();now=k;if(!k||!on())return;const t=tok;
load(k).then(b=>{if(t!==tok)return;const a=ctx(),s=a.createBufferSource(),v=a.createGain();s.buffer=b;s.loop=true;[s.loopStart,s.loopEnd]=LOOP[k];s.connect(v).connect(a.destination);v.gain.setValueAtTime(0,a.currentTime);v.gain.linearRampToValueAtTime(1,a.currentTime+.4);s.start();cur={s,v}}).catch(()=>{if(t!==tok)return;const a=Object.assign(new Audio(k+'.mp3'),{loop:true});a.play().catch(()=>{});cur={a}})};
f.duck=d=>{if(!cur?.v)return;const g=cur.v.gain,t=ctx().currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.4,t,.05);g.setTargetAtTime(1,t+d,.25)};
f.sync=()=>{const k=now;if(on()){now=null;f(k)}else halt()};f.warm=k=>load(k).catch(()=>{delete buf[k]});return f};
