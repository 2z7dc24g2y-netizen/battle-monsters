(function(){
"use strict";
const C=window.__CH;
const {LW,LH,CX,HIT_Y,CANNON_Y,GROUND_Y,BIT,DEG_MASK,DEG_COLOR,MASK_COLOR,SOLFEGE,SEMI,hexRgb,midiFreq,clamp,lsGet,lsSet,DIFFS}=C;
const BEAM_Y=CANNON_Y-62;
const $=id=>document.getElementById(id);
const canvas=$('game'), ctx=canvas.getContext('2d');
let dpr=1;
function fitCanvas(){ dpr=Math.min(window.devicePixelRatio||1,2); canvas.width=LW*dpr; canvas.height=LH*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
fitCanvas(); window.addEventListener('resize',fitCanvas);

/* ---------- optional artwork (drop-in PNG/JPG made with image generators) ---------- */
const IMG={};
['alien.png','bg.jpg','cannon.png'].forEach(n=>{
  const im=new Image(); im.onload=()=>{ im.ok=true; tintCache={}; }; im.onerror=()=>{ im.ok=false; };
  im.src='assets/'+n; IMG[n]=im;
});
let tintCache={};
function tintedAlien(color){
  const im=IMG['alien.png']; if(!im||!im.ok) return null;
  if(tintCache[color]) return tintCache[color];
  const c=document.createElement('canvas'); c.width=128; c.height=128; const x=c.getContext('2d');
  x.drawImage(im,0,0,128,128);
  x.globalCompositeOperation='multiply'; x.fillStyle=color; x.fillRect(0,0,128,128);
  x.globalCompositeOperation='destination-in'; x.drawImage(im,0,0,128,128);
  return tintCache[color]=c;
}

/* ---------- state ---------- */
const COLS=8, ROWS=4, SX=54, SY=40, TOP_Y=88, PORTAL_Y=38, FORM_S=.54;
const S={
  screen:'menu', paused:false, song:null, diffKey:'normal', diff:DIFFS.normal, spb:.5, notes:[], T0:0, gt:0,
  aliens:[], slots:[], refills:[], parts:[], rings:[], beams:[], hp:100, score:0, combo:0, maxCombo:0,
  counts:{perfect:0,great:0,good:0,miss:0,wrong:0}, accSum:0, accCount:0, playable:0,
  pending:null, notesFx:[], domeHit:0, shake:0, flash:0, flashColor:'#ff5468', recoil:0, pop:null, nextStep:0, autoIdx:0, endAt:0, over:null,
  userOffset:parseInt(lsGet('chromaOffset','0'),10)||0, lastBeatPulse:0, bgT:0, shoot:null, beatPhase:0,
  floats:[], flashes:[], praise:null, zoom:0, fever:0
};
const pressT={}; let heldMask=0;
const keyBitCount={};

/* ---------- song time ---------- */
function shiftSec(){ return S.userOffset/1000 + clamp(C.outLatency(),0,.15); }
function songNow(){ return C.clockNow()-S.T0-shiftSec(); }
function songTimeFromEvent(ts){
  const lag=ts?Math.max(0,(performance.now()-ts)/1000):0;
  return C.clockNow()-Math.min(lag,.25)-S.T0-shiftSec();
}

/* ---------- start / reset ---------- */
function slotXY(sl){
  const sway=Math.sin(S.gt*.8)*5;
  const bob=Math.sin(S.gt*2.2+sl.col*.7+sl.row*1.3)*2.5;
  const pulse=Math.max(0,1-S.beatPhase*3)*4.5;
  return {x:CX+(sl.col-(COLS-1)/2)*SX+sway, y:TOP_Y+sl.row*SY+bob-pulse};
}
function newAlien(deg,state,slot){
  return {x:CX,y:PORTAL_Y,deg,color:DEG_COLOR[deg],state,slot,t0:0,dur:.7,delay:0,flash:0,seed:Math.random()*10,note:null,scale:.3,side:1};
}
function startSong(song,diffKey){
  C.ensureAudio();
  S.song=song; S.diffKey=diffKey; S.diff=DIFFS[diffKey];
  S.speed=C.getSpeed?C.getSpeed():1; const dm=S.diff.bpm*S.speed; S.spb=60/(song.bpm*dm);
  S.notes=[]; S.playable=0;
  let lastKept=-9;
  const sorted=song.notes.slice().sort((a,b)=>a.beat-b.beat);
  for(const n of sorted){
    const t=n.beat*S.spb;
    const play=(t-lastKept)>=S.diff.minGap-1e-6;
    if(play) lastKept=t;
    let mask=DEG_MASK[n.deg];
    if(S.diff.acc){ if(n.acc>0) mask|=BIT.SHARP; else if(n.acc<0) mask|=BIT.FLAT; }
    S.notes.push({t,beat:n.beat,deg:n.deg,oct:n.oct,acc:n.acc,mask,play,judged:!play,launched:false,grade:null,durSec:n.dur*S.spb,
      freq:midiFreq(60+12*n.oct+SEMI[n.deg]+n.acc)});
    if(play) S.playable++;
  }
  S.lastPlay=null; for(let i=S.notes.length-1;i>=0;i--){ if(S.notes[i].play){ S.lastPlay=S.notes[i]; break; } }
  // slots + entrance (from the very middle, one after another)
  S.slots=[]; S.aliens=[]; S.refills=[]; S.parts=[]; S.rings=[]; S.beams=[]; S.notesFx=[]; S.domeHit=0;
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) S.slots.push({col:c,row:r,alien:null});
  const order=S.slots.slice().sort((a,b)=>(Math.abs(a.col-3.5)+a.row*.9)-(Math.abs(b.col-3.5)+b.row*.9)||(a.col-b.col));
  order.forEach((sl,i)=>{
    const a=newAlien(1+Math.floor(Math.random()*7),'enter',sl);
    a.delay=.35+i*.075; a.dur=.75; sl.alien=a; S.aliens.push(a);
  });
  const entranceDur=.35+order.length*.075+.8;
  const lead=Math.max(4*S.spb,S.diff.approach+.6,entranceDur+.2);
  S.T0=C.clockNow()+lead;
  S.gt=0; S.hp=100; S.score=0; S.combo=0; S.maxCombo=0; S.counts={perfect:0,great:0,good:0,miss:0,wrong:0};
  S.accSum=0; S.accCount=0; S.pending=null; S.shake=0; S.flash=0; S.recoil=0; S.pop=null; S.over=null; S.endAt=0; S.floats=[]; S.flashes=[]; S.praise=null; S.zoom=0; S.fever=0;
  S.nextStep=0; S.autoIdx=0; S.cueMask=0; S.paused=false; S.shoot=null; S.beatPhase=0;
  for(const k in pressT) delete pressT[k]; heldMask=0; refreshButtons();
  // count-in ticks
  if(C.getAC()){
    for(let k=-4;k<=-1;k++){ const tt=S.T0+k*S.spb; if(tt>C.clockNow()){ C.hat(tt,.14,false); C.wood(tt,k===-4?.18:.1); if(k===-4) C.kick(tt,.4,true); } }
  }
  S.screen='play';
  $('hudSong').textContent=song.name+'・'+S.diff.name;
  updateHud();
  document.dispatchEvent(new CustomEvent('chroma:play'));
}

/* ---------- scheduler (backing track + auto notes) ---------- */
function scheduler(){
  if(S.screen!=='play'||S.paused||!C.getAC()) return;
  const until=C.clockNow()+.28;
  const stepDur=S.spb/4, endStep=Math.ceil(S.song.totalBeats*4)+8;
  while(S.nextStep<endStep){
    const t=S.T0+S.nextStep*stepDur;
    if(t>until) break;
    if(t>=C.clockNow()-.02) C.backingStep({song:S.song,spb:S.spb},S.nextStep,Math.max(t,C.clockNow()));
    S.nextStep++;
  }
  const autos=S.notes;
  for(let i=S.autoIdx;i<autos.length;i++){
    const n=autos[i]; const t=S.T0+n.t;
    if(t>until) break;
    if(!n.play && t>=C.clockNow()-.02) C.playMelody(S.song.style,n.freq,Math.max(t,C.clockNow()),n.durSec,.15);
    S.autoIdx=i+1;
  }
}
setInterval(scheduler,25);

/* ---------- input / judgement ---------- */
function consume(mask){ for(const k of [1,2,4,8,16]) if(mask&k) delete pressT[k]; }
/* ---------- free piano (menu / tutorial / result / pause): every key makes its note ---------- */
const hooks={onFreeNote:null};
const FREE={bits:0,timer:0};
function freeDown(bit){
  C.ensureAudio();
  if(bit&7){
    FREE.bits|=bit&7;
    if(!FREE.timer) FREE.timer=setTimeout(()=>{
      const m=FREE.bits; FREE.bits=0; FREE.timer=0;
      const acc=(heldMask&BIT.SHARP)?1:(heldMask&BIT.FLAT)?-1:0;
      freePlay(m,acc);
    },36);
  }
}
function lightKey(deg,acc){
  const el=document.querySelector('#keyStrip [data-d="'+deg+'"]'); if(!el) return;
  el.classList.add('lit'); el.dataset.acc=acc?(acc>0?'\u266F':'\u266D'):'';
  clearTimeout(el._t); el._t=setTimeout(()=>{ el.classList.remove('lit'); },320);
}
function freePlay(colorMask,acc){
  const deg=DEG_MASK.indexOf(colorMask); if(deg<1) return;
  const f=midiFreq(60+SEMI[deg]+acc), ac=C.getAC();
  if(ac&&!S.paused) C.playMelody('piano',f,ac.currentTime+.003,1.2,.34);
  const col=DEG_COLOR[deg], x=CX, y=BEAM_Y-6;
  burst(x,y,col,16); confetti(x,y,col,9);
  S.rings.push({x,y,r:8,maxR:70,life:.45,age:0,color:col});
  S.notesFx.push({x:CX+(Math.random()-.5)*60,y:y-20,age:0,life:1,color:col,ch:Math.random()<.5?'\u266A':'\u266B'});
  S.shoot={t:S.gt}; S.recoil=1;
  lightKey(deg,acc);
  if(hooks.onFreeNote) hooks.onFreeNote(deg,acc,colorMask);
}
function setCue(mask){ S.cueMask=mask; for(const k in BTN) BTN[k].classList.toggle('cue',!!(mask&BTNBIT[k])); }
function setTutorial(deg){
  if(!deg){ S.tutAlien=null; setCue(0); return; }
  const a=newAlien(deg,'dive',null); a.note={deg,acc:0,mask:DEG_MASK[deg]}; a.x=CX; a.y=320; a.scale=1.35; a.flash=0; S.tutAlien=a;
  setCue(DEG_MASK[deg]);
}
function tutorialHit(){
  const a=S.tutAlien; if(!a) return;
  const col=a.color; burst(a.x,a.y,col,30); confetti(a.x,a.y,col,18);
  S.rings.push({x:a.x,y:a.y,r:10,maxR:110,life:.55,age:0,color:col}); S.tutAlien=null; setCue(0);
  C.sfxSpark('perfect');
}
/* single-key mode: any key / tap hits the nearest note, the sound is still the right note */
function soloFire(evTs){
  if(S.screen!=='play'||S.paused||!S.diff||!S.diff.solo||S.over) return;
  const t=songTimeFromEvent(evTs); S.shoot={t:S.gt};
  let best=null,bd=9;
  for(const n of S.notes){ if(n.judged||!n.play) continue; const d=Math.abs(t-n.t); if(d<=S.diff.win.o&&d<bd){ best=n; bd=d; } }
  if(best) applyHit(best,t-best.t); else S.recoil=.6;
}
function chDown(bit,evTs){
  if(S.screen!=='play'||S.paused){ heldMask|=bit; refreshButtons(); freeDown(bit); return; }
  if(S.diff&&S.diff.solo){ if(bit&7){ heldMask|=bit; refreshButtons(); soloFire(evTs); } return; }
  heldMask|=bit; refreshButtons();
  const t=songTimeFromEvent(evTs);
  pressT[bit]=t;
  S.shoot={t:S.gt};
  evaluate(t);
}
function chUp(bit){ heldMask&=~bit; refreshButtons(); }
function evaluate(tNow){
  const d=S.diff, win=d.win;
  let mask=0, first=tNow;
  for(const k of [1,2,4,8,16]){ const p=pressT[k]; if(p!==undefined && tNow-p<=d.chord){ mask|=k; first=Math.min(first,p); } }
  if(!mask) return;
  const tj=(first+tNow)/2;
  const cands=S.notes.filter(n=>!n.judged&&n.play&&Math.abs(tj-n.t)<=win.o);
  if(!cands.length){ S.pending=null; return; }
  let match=null;
  for(const n of cands){ if(n.mask===mask){ match=n; break; } }
  if(match){ consume(mask); S.pending=null; applyHit(match,tj-match.t); return; }
  if(cands.some(n=>(n.mask&mask)===mask)){ S.pending={until:first+d.chord+.015}; return; }
  consume(mask); S.pending=null; applyWrong();
}
function gradeOf(a){ const w=S.diff.win; return a<=w.p?'perfect':a<=w.g?'great':'good'; }
const PTS={perfect:300,great:200,good:100}, WGT={perfect:1,great:.75,good:.5};
const GCOL={perfect:'#ffe14d',great:'#4dff7a',good:'#5ce1ff',miss:'#ff5468',wrong:'#c3b6ea'};
const POP_X=CX+112;
/* ---------- juice: praise banners, stars, floating scores, flashes ---------- */
function capParts(){ if(S.parts.length>420) S.parts.splice(0,60); }
function sparkStars(x,y,color,n){
  for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, sp=90+Math.random()*240; capParts();
    S.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-50,life:.55+Math.random()*.55,age:0,r:4+Math.random()*4.5,color:Math.random()<.35?'#ffffff':color,star:true,rot:Math.random()*6,vr:(Math.random()-.5)*9}); }
}
function haptic(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} }
function praiseFor(c){ return c>=200?['神之領域','#5ce1ff']:c>=100?['傳說級','#b58cff']:c>=50?['完美連擊','#ff6fb1']:c>=25?['超讚','#5cf09a']:['太棒了','#ffd84a']; }
function fireworks(n,big){
  for(let k=0;k<n;k++){ const fx=50+Math.random()*(LW-100), fy=110+Math.random()*230, fc=DEG_COLOR[1+Math.floor(Math.random()*7)];
    setTimeout(()=>{ if(S.screen==='menu') return; burst(fx,fy,fc,big?34:22); sparkStars(fx,fy,fc,big?14:8); S.rings.push({x:fx,y:fy,r:4,maxR:big?110:80,life:.7,age:0,color:fc}); S.flashes.push({x:fx,y:fy,age:0,life:.35,color:fc,r:70}); try{C.sfxSpark('perfect');}catch(e){} },k*130+Math.random()*80); }
}
function milestone(c){
  const [text,color]=praiseFor(c);
  S.praise={text,color,sub:c+' 連擊',t:0};
  S.zoom=Math.max(S.zoom,.06); S.flash=Math.max(S.flash,.22); S.flashColor=color;
  fireworks(c>=100?7:c>=50?5:3,c>=50); haptic([20,30,20]);
}
function tickJuice(dt){
  for(let i=S.floats.length-1;i>=0;i--){ const f=S.floats[i]; f.age+=dt; f.y-=46*dt; if(f.age>f.life) S.floats.splice(i,1); }
  for(let i=S.flashes.length-1;i>=0;i--){ const f=S.flashes[i]; f.age+=dt; if(f.age>f.life) S.flashes.splice(i,1); }
  if(S.praise){ S.praise.t+=dt; if(S.praise.t>1.4) S.praise=null; }
  S.zoom=Math.max(0,S.zoom-dt*.22);
  const target=S.screen==='play'?(S.combo>=100?3:S.combo>=50?2:S.combo>=25?1:S.combo>=10?.5:0):0;
  S.fever+=(target-S.fever)*Math.min(1,dt*3);
}
function applyHit(n,dt){
  const s0=S.score;
  const g=gradeOf(Math.abs(dt));
  n.judged=true; n.grade=g; S.counts[g]++;
  S.combo++; S.maxCombo=Math.max(S.maxCombo,S.combo);
  S.score+=Math.round(PTS[g]*(1+Math.min(S.combo,100)/100)*S.diff.mult*C.speedScore(S.speed||1));
  S.hp=Math.min(100,S.hp+(g==='perfect'?2:1));
  S.accSum+=WGT[g]; S.accCount++;
  C.playMelody(S.song.style,n.freq,(C.getAC()?C.getAC().currentTime:0)+.004,n.durSec,.26);
  C.sfxSpark(g);
  const a=S.aliens.find(x=>x.note===n);
  const pos=a?{x:a.x,y:a.y}:{x:CX,y:HIT_Y};
  const col=DEG_COLOR[n.deg];
  if(a){ a.state='dead'; }
  S.beams.push({x:pos.x,y:pos.y,color:MASK_COLOR[n.mask&7],t:0,life:.14});
  burst(pos.x,pos.y,col,g==='perfect'?26:18); confetti(pos.x,pos.y,col,g==='perfect'?18:11);
  S.notesFx.push({x:pos.x+(Math.random()-.5)*30,y:pos.y-10,age:0,life:1,color:col,ch:Math.random()<.5?'\u266A':'\u266B'});
  if(a&&a.boss){ for(let k=0;k<5;k++){ const fx=60+Math.random()*(LW-120), fy=120+Math.random()*220; const fc=DEG_COLOR[1+k%7]; setTimeout(()=>{ burst(fx,fy,fc,30); confetti(fx,fy,fc,14); S.rings.push({x:fx,y:fy,r:4,maxR:90,life:.7,age:0,color:fc}); try{C.sfxSpark('perfect');}catch(e){} },k*140); }
    S.shake=Math.max(S.shake,.5); S.flash=.35; S.flashColor='#ffffff'; S.rings.push({x:pos.x,y:pos.y,r:10,maxR:320,life:.9,age:0,color:'#ffc93c'}); }
  S.rings.push({x:pos.x,y:pos.y,r:8,maxR:g==='perfect'?80:56,life:.45,age:0,color:col});
  S.recoil=1; S.shake=Math.max(S.shake,g==='perfect'?.16:.1);
  S.pop={text:g.toUpperCase(),color:GCOL[g],t:0,x:POP_X,y:HIT_Y};
  if(S.combo>0&&S.combo%10===0){ S.rings.push({x:CX,y:HIT_Y,r:20,maxR:230,life:.7,age:0,color:'#ffb238'}); S.shake=Math.max(S.shake,.3); }
  sparkStars(pos.x,pos.y,col,g==='perfect'?10:5);
  S.flashes.push({x:pos.x,y:pos.y,age:0,life:.28,color:col,r:g==='perfect'?66:46});
  S.floats.push({x:pos.x,y:pos.y-16,text:'+'+(S.score-s0),color:GCOL[g],age:0,life:.85});
  S.zoom=Math.max(S.zoom,g==='perfect'?.02:.011); haptic(g==='perfect'?14:8);
  if(S.combo===10||S.combo===25||(S.combo>=50&&S.combo%25===0)) milestone(S.combo);
  updateHud();
}
function applyMiss(n){
  n.judged=true; n.grade='miss'; S.counts.miss++; S.combo=0; S.accCount++;
  S.hp-=S.diff.hpMiss; C.sfxMiss(); haptic(40);
  S.pop={text:'MISS',color:GCOL.miss,t:0,x:POP_X,y:HIT_Y}; S.domeHit=1;
  checkFail(); updateHud();
}
function applyWrong(){
  S.counts.wrong++; S.combo=0; S.hp-=S.diff.hpWrong; C.sfxWrong();
  S.pop={text:'WRONG',color:GCOL.wrong,t:0,x:POP_X,y:HIT_Y}; S.domeHit=.6; S.shake=Math.max(S.shake,.08);
  checkFail(); updateHud();
}
function checkFail(){ if(S.hp<=0&&!S.over){ S.hp=0; S.over='fail'; S.endAt=S.gt+.9; C.sfxCrash(); } }

/* ---------- particles ---------- */
function burst(x,y,color,n){
  capParts();
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, sp=70+Math.random()*190;
    S.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.45+Math.random()*.4,age:0,r:1.6+Math.random()*2.6,color});
  }
}

function confetti(x,y,color,n){
  for(let i=0;i<n;i++){ const a=-Math.PI/2+(Math.random()-.5)*2.6, sp=120+Math.random()*220;
    S.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.7+Math.random()*.5,age:0,r:3+Math.random()*3,color:Math.random()<.3?'#ffffff':color,rect:true,rot:Math.random()*6,vr:(Math.random()-.5)*14}); }
}
/* ---------- update ---------- */
function launch(n){
  const a=newAlien(n.deg,'dive',null);
  a.note=n; a.flash=1; a.launchT=n.t-S.diff.approach; a.dur=S.diff.approach; a.scale=.5;
  if(n===S.lastPlay){ a.boss=true; C.sfxWarp(); }
  S.aliens.push(a);
  n.launched=true;
}
/* straight vertical drop from the portal to the target ring at a constant, readable speed */
function diverPos(a,ts){
  const u=(ts-a.launchT)/a.dur;
  const v=Math.max(0,u);
  return {x:CX, y:PORTAL_Y+(HIT_Y-PORTAL_Y)*v, s:Math.min(1.1,.55+.35*Math.min(v,1.2))};
}
function update(dt){
  S.gt+=dt;
  const ts=songNow();
  S.beatPhase=((ts/S.spb)%1+1)%1;
  // aliens
  for(let i=S.aliens.length-1;i>=0;i--){
    const a=S.aliens[i];
    if(a.state==='enter'){
      const u=(S.gt-a.delay)/a.dur;
      if(u>=1){ a.state='idle'; const p=slotXY(a.slot); a.x=p.x; a.y=p.y; a.scale=FORM_S; }
      else if(u>0){ const e=1-Math.pow(1-u,3); const p=slotXY(a.slot); a.x=CX+(p.x-CX)*e+Math.sin(u*Math.PI)*(a.slot.col-3.5)*-5; a.y=PORTAL_Y+(p.y-PORTAL_Y)*e; a.scale=.2+(FORM_S-.2)*e; a.vis=true; if(!a.sfx){ a.sfx=true; C.sfxWarp(); } }
      else a.vis=false;
    } else if(a.state==='idle'){
      const p=slotXY(a.slot); a.x=p.x; a.y=p.y; a.scale=FORM_S;
    } else if(a.state==='dive'){
      const p=diverPos(a,ts); a.x=p.x; a.y=p.y; a.scale=p.s*(a.boss?1.45:1);
      if(a.y>=BEAM_Y-10&&a.note.judged&&a.note.grade==='miss'){
        a.state='dead'; burst(a.x,BEAM_Y-6,'#ff7a5c',22); S.rings.push({x:a.x,y:BEAM_Y-6,r:6,maxR:70,life:.5,age:0,color:'#ff5468'});
        S.shake=Math.max(S.shake,.4); S.flash=.5; C.sfxCrash();
      }
    }
    if(a.flash>0) a.flash=Math.max(0,a.flash-dt*3);
    if(a.state==='dead') S.aliens.splice(i,1);
  }
  // refills from the portal
  for(let i=S.refills.length-1;i>=0;i--){
    const r=S.refills[i];
    if(S.gt>=r.at){
      const a=newAlien(1+Math.floor(Math.random()*7),'enter',r.slot); a.delay=S.gt; a.dur=.6;
      r.slot.alien=a; S.aliens.push(a); S.refills.splice(i,1);
    }
  }
  // launch + miss
  for(const n of S.notes){
    if(n.play&&!n.launched&&ts>=n.t-S.diff.approach) launch(n);
    if(n.play&&!n.judged&&ts>n.t+S.diff.win.o) applyMiss(n);
  }
  // button hint: show which keys the next note needs (easy / normal)
  let cue=0;
  if(S.diff.cue){ for(const n of S.notes){ if(n.play&&!n.judged){ if(n.t-ts<S.diff.cue&&n.t-ts>-S.diff.win.o) cue=n.mask; break; } } }
  if(cue!==S.cueMask){ S.cueMask=cue; for(const k in BTN) BTN[k].classList.toggle('cue',!!(cue&BTNBIT[k])); }
  if(S.pending&&ts>S.pending.until){ S.pending=null; consume(31); applyWrong(); }
  // fx
  for(let i=S.parts.length-1;i>=0;i--){ const p=S.parts[i]; p.age+=dt; if(p.age>p.life){ S.parts.splice(i,1); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=.96; p.vy=p.vy*.96+(p.rect?260:120)*dt; if(p.rect||p.star) p.rot+=p.vr*dt; }
  for(let i=S.notesFx.length-1;i>=0;i--){ const f=S.notesFx[i]; f.age+=dt; f.y-=48*dt; if(f.age>f.life) S.notesFx.splice(i,1); }
  S.domeHit=Math.max(0,S.domeHit-dt*2.2);
  for(let i=S.rings.length-1;i>=0;i--){ const r=S.rings[i]; r.age+=dt; if(r.age>r.life) S.rings.splice(i,1); }
  for(let i=S.beams.length-1;i>=0;i--){ const b=S.beams[i]; b.t+=dt; if(b.t>b.life) S.beams.splice(i,1); }
  if(S.pop){ S.pop.t+=dt; if(S.pop.t>.6) S.pop=null; }
  S.shake=Math.max(0,S.shake-dt*1.5); S.flash=Math.max(0,S.flash-dt*1.6); S.recoil=Math.max(0,S.recoil-dt*7);
  // end conditions
  if(S.over==='fail'&&S.gt>=S.endAt){ finish(false); return; }
  if(!S.over){
    const last=S.notes.length?S.notes[S.notes.length-1].t:0;
    if(ts>last+1.4 && S.notes.every(n=>n.judged)) finish(true);
  }
}
function accuracy(){ return S.accCount?S.accSum/S.accCount:1; }
function updateHud(){
  $('hudScore').textContent=S.score;
  $('hudAcc').textContent=S.accCount?Math.round(accuracy()*100)+'%':'--';
}
function finish(ok){
  if(S.screen!=='play') return;
  S.screen='result'; S.over=ok?'clear':'fail';
  for(const k in pressT) delete pressT[k]; heldMask=0; refreshButtons();
  C.sfxFanfare(ok);
  if(ok) fireworks(S.counts.miss===0&&S.counts.wrong===0?14:8,true);
  const acc=S.playable?S.accSum/S.playable:0;
  const fc=S.counts.miss===0&&S.counts.wrong===0;
  let g='D'; if(ok){ g=acc>=.95?'S':acc>=.85?'A':acc>=.7?'B':acc>=.5?'C':'D'; }
  document.dispatchEvent(new CustomEvent('chroma:finish',{detail:{ok,grade:g,acc,fc,score:S.score,counts:Object.assign({},S.counts),maxCombo:S.maxCombo,song:S.song,diffKey:S.diffKey}}));
}

/* ---------- buttons ---------- */
const BTN={r:$('rBtn'),g:$('gBtn'),b:$('bBtn'),s:$('sharpBtn'),f:$('flatBtn')};
const BTNBIT={r:BIT.R,g:BIT.G,b:BIT.B,s:BIT.SHARP,f:BIT.FLAT};
function refreshButtons(){ for(const k in BTN) BTN[k].classList.toggle('on',!!(heldMask&BTNBIT[k])); }
for(const k in BTN){
  const el=BTN[k], bit=BTNBIT[k];
  el.addEventListener('pointerdown',e=>{ e.preventDefault(); C.ensureAudio(); try{ el.setPointerCapture(e.pointerId); }catch(err){} chDown(bit,e.timeStamp); });
  ['pointerup','pointercancel'].forEach(ev=>el.addEventListener(ev,()=>chUp(bit)));
  el.addEventListener('contextmenu',e=>e.preventDefault());
}
const KEYMAP={};
[['R',['KeyR','KeyZ','KeyF','KeyJ','Digit1','Numpad1']],['G',['KeyG','KeyX','KeyH','KeyK','Digit2','Numpad2']],['B',['KeyB','KeyC','KeyV','KeyL','Digit3','Numpad3']],
 ['SHARP',['KeyS','KeyW','ArrowRight','Semicolon','Digit4','Numpad4']],['FLAT',['KeyA','KeyQ','ArrowLeft','Quote','Digit5','Numpad5']]]
 .forEach(([k,codes])=>codes.forEach(c=>KEYMAP[c]=BIT[k]));
window.addEventListener('keydown',e=>{
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if(e.code==='Escape'||e.code==='KeyP'){ e.preventDefault(); document.dispatchEvent(new CustomEvent('chroma:togglepause')); return; }
  if((e.code==='Space'||e.code==='Enter')&&S.screen==='play'&&S.diff&&S.diff.solo){ e.preventDefault(); if(!e.repeat){ C.ensureAudio(); soloFire(e.timeStamp); } return; }
  const bit=KEYMAP[e.code]; if(!bit||e.repeat) return;
  e.preventDefault(); keyBitCount[bit]=(keyBitCount[bit]||0)+1; C.ensureAudio(); chDown(bit,e.timeStamp);
});
window.addEventListener('keyup',e=>{
  const bit=KEYMAP[e.code]; if(!bit) return;
  keyBitCount[bit]=Math.max(0,(keyBitCount[bit]||0)-1); if(!keyBitCount[bit]) chUp(bit);
});

canvas.addEventListener('pointerdown',e=>{ if(S.screen==='play'&&S.diff&&S.diff.solo){ e.preventDefault(); C.ensureAudio(); soloFire(e.timeStamp); } });

/* ================= rendering ================= */
let bgCache=null, stars=[], buildings=[], windows=[], clouds=[];
(function initScene(){
  for(let i=0;i<110;i++) stars.push({x:Math.random()*LW,y:Math.random()*LH*.62,r:.4+Math.random()*1.1,a:.25+Math.random()*.6,tw:Math.random()*6});
  for(let layer=0;layer<2;layer++){
    let x=-10;
    while(x<LW+10){
      const w=layer?16+Math.random()*24:22+Math.random()*30;
      const h=layer?30+Math.random()*55:36+Math.random()*95;
      if(!(Math.abs(x+w/2-CX)<52&&!layer)) buildings.push({x,w,h,layer});
      x+=w+(layer?2:3);
    }
  }
  buildings.forEach((b,bi)=>{
    if(b.layer) return;
    for(let wy=GROUND_Y+8-b.h+8;wy<GROUND_Y+6;wy+=9) for(let wx=b.x+4;wx<b.x+b.w-4;wx+=8)
      windows.push({x:wx,y:wy,thr:Math.random(),hue:Math.random()<.7?'#ffcf7a':'#9fe8ff'});
  });
  for(let i=0;i<4;i++) clouds.push({x:Math.random()*LW,y:120+Math.random()*260,w:140+Math.random()*140,sp:4+Math.random()*7,a:.05+Math.random()*.05});
})();
function buildBg(){
  const c=document.createElement('canvas'); c.width=LW; c.height=LH; const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,LH);
  g.addColorStop(0,'#060820'); g.addColorStop(.34,'#121248'); g.addColorStop(.58,'#32205c'); g.addColorStop(.78,'#6f2c66'); g.addColorStop(.92,'#c2574f'); g.addColorStop(1,'#e07a4d');
  x.fillStyle=g; x.fillRect(0,0,LW,LH);
  const hz=x.createRadialGradient(CX,GROUND_Y-20,10,CX,GROUND_Y-20,300);
  hz.addColorStop(0,'rgba(255,170,110,.35)'); hz.addColorStop(1,'rgba(255,120,90,0)'); x.fillStyle=hz; x.fillRect(0,0,LW,LH);
  // distant ridge
  x.fillStyle='#1b1138'; x.beginPath(); x.moveTo(0,GROUND_Y-60);
  for(let i=0;i<=LW;i+=24) x.lineTo(i,GROUND_Y-62-Math.abs(Math.sin(i*.021)*40+Math.sin(i*.057)*18));
  x.lineTo(LW,LH); x.lineTo(0,LH); x.closePath(); x.fill();
  return c;
}
const SNOW=Array.from({length:70},()=>({x:Math.random()*480,y:Math.random()*680,r:.8+Math.random()*2.2,v:18+Math.random()*34,w:Math.random()*6}));
function drawSnow(){
  const on=(S.screen==='menu')||(S.song&&S.song.style==='xmas'&&S.screen!=='menu');
  if(!on) return;
  ctx.save(); ctx.fillStyle='#ffffff';
  for(const f of SNOW){ f.y+=f.v/60; f.x+=Math.sin(S.bgT*1.3+f.w)*.35; if(f.y>GROUND_Y){ f.y=-4; f.x=Math.random()*LW; }
    ctx.globalAlpha=.35+f.r*.2; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
function drawBackground(){
  if(!bgCache) bgCache=buildBg();
  const art=IMG['bg.jpg'];
  if(art&&art.ok) ctx.drawImage(art,0,0,LW,LH); else ctx.drawImage(bgCache,0,0);
  const pulse=Math.max(0,1-(S.beatPhase||0)*2.2);
  // stars
  for(const s of stars){ const tw=.65+.35*Math.sin(S.bgT*1.6+s.tw); ctx.globalAlpha=s.a*tw; ctx.fillStyle='#fff'; ctx.fillRect(s.x,s.y,s.r,s.r); }
  ctx.globalAlpha=1;
  // aurora ribbons, breathing with the beat
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){
    const hue=[170,285,205][k];
    ctx.strokeStyle=`hsla(${hue},90%,62%,${.07+pulse*.05})`; ctx.lineWidth=26+k*8+pulse*6;
    ctx.beginPath();
    for(let x=-10;x<=LW+10;x+=16){ const y=170+k*36+Math.sin(x*.012+S.bgT*(.4+k*.15)+k)*24+Math.sin(x*.03+S.bgT*.7)*8; if(x<0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }
    ctx.stroke();
  }
  ctx.restore();
  // clouds
  for(const c of clouds){
    c.x+=c.sp*.016; if(c.x>LW+c.w) c.x=-c.w;
    const g=ctx.createRadialGradient(c.x,c.y,2,c.x,c.y,c.w*.5); g.addColorStop(0,`rgba(255,210,220,${c.a})`); g.addColorStop(1,'rgba(255,210,220,0)');
    ctx.fillStyle=g; ctx.save(); ctx.translate(c.x,c.y); ctx.scale(1,.28); ctx.translate(-c.x,-c.y); ctx.beginPath(); ctx.arc(c.x,c.y,c.w*.5,0,Math.PI*2); ctx.fill(); ctx.restore();
  }
  // sky slides from sunset into night as the song progresses
  if(S.screen==='play'||S.screen==='result'){
    const prog=clamp(songNow()/((S.song?S.song.totalBeats:1)*S.spb),0,1);
    const ng=ctx.createLinearGradient(0,0,0,GROUND_Y); ng.addColorStop(0,`rgba(10,8,40,${prog*.55})`); ng.addColorStop(1,`rgba(20,10,50,${prog*.4})`);
    ctx.fillStyle=ng; ctx.fillRect(0,0,LW,GROUND_Y+8);
    for(const s of stars){ ctx.globalAlpha=prog*s.a*.8; ctx.fillStyle='#fff'; ctx.fillRect(s.x,s.y,s.r+.3,s.r+.3); } ctx.globalAlpha=1;
  }
  // city
  const lit=S.screen==='play'||S.screen==='result'?clamp(S.hp/100,0,1):1;
  for(const b of buildings){
    if(b.layer===1){ ctx.fillStyle='#17102f'; ctx.fillRect(b.x,GROUND_Y+8-b.h,b.w,b.h+60); }
  }
  for(const b of buildings){
    if(b.layer===0){ ctx.fillStyle='#0a0a1c'; ctx.fillRect(b.x,GROUND_Y+8-b.h,b.w,b.h+60); ctx.fillStyle='rgba(255,255,255,.05)'; ctx.fillRect(b.x,GROUND_Y+8-b.h,b.w,1.5); }
  }
  for(const w of windows){ if(w.thr<lit){ ctx.globalAlpha=.55+.3*Math.sin(S.bgT*.8+w.thr*40); ctx.fillStyle=w.hue; ctx.fillRect(w.x,w.y,3,4); } }
  ctx.globalAlpha=1;
  if(S.screen==='play'||S.screen==='result') drawDome();
  // ground
  ctx.fillStyle='#05060e'; ctx.fillRect(0,GROUND_Y+8,LW,LH-GROUND_Y);
  ctx.fillStyle='rgba(255,178,56,.35)'; ctx.fillRect(0,GROUND_Y+8,LW,1.5);
}

const INK='#120a2a';
function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
const CRACKS=(()=>{ const out=[]; for(let i=0;i<9;i++){ const a=Math.PI*(1.08+Math.random()*.84), pts=[[Math.cos(a),Math.sin(a)]]; let ang=a; for(let k=0;k<4;k++){ ang+=(Math.random()-.5)*.5; const rf=1-(k+1)*.1; pts.push([Math.cos(ang)*rf,Math.sin(ang)*rf]); } out.push({th:.85-i*.08,pts}); } return out; })();
function drawDome(){
  const hp=clamp(S.hp/100,0,1), cx=CX, cy=GROUND_Y+60, rx=LW*.72, ry=200;
  const col=hp>.5?[92,225,255]:hp>.25?[255,201,60]:[255,84,104];
  const hit=S.domeHit||0, flick=hp<.25?(.6+.4*Math.sin(S.bgT*18)):1;
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,Math.PI,2*Math.PI); ctx.closePath(); ctx.clip();
  const g=ctx.createLinearGradient(0,cy-ry,0,cy); g.addColorStop(0,`rgba(${col},${(.08+hit*.25)*flick})`); g.addColorStop(1,`rgba(${col},${(.22+hit*.3)*flick})`);
  ctx.fillStyle=g; ctx.fillRect(cx-rx,cy-ry,rx*2,ry);
  ctx.strokeStyle=`rgba(${col},${(.12+hit*.2)*flick})`; ctx.lineWidth=1;
  for(let y=cy-ry;y<cy;y+=18){ ctx.beginPath(); ctx.moveTo(cx-rx,y); ctx.lineTo(cx+rx,y); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=`rgba(${col},${(.55+hit*.45)*flick})`; ctx.lineWidth=2.5+hit*3;
  ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,Math.PI,2*Math.PI); ctx.stroke();
  ctx.strokeStyle=`rgba(255,255,255,${.7*flick})`; ctx.lineWidth=1.6;
  for(const c of CRACKS){ if(hp>c.th) continue; ctx.beginPath(); c.pts.forEach((p,i)=>{ const x=cx+p[0]*rx, y=cy+p[1]*ry; if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y); }); ctx.stroke(); }
  ctx.restore();
}
function darken(hex,f){ const [r,g,b]=hexRgb(hex); return `rgb(${Math.round(r*f)},${Math.round(g*f)},${Math.round(b*f)})`; }
function lighten(hex,f){ const [r,g,b]=hexRgb(hex); return `rgb(${Math.round(r+(255-r)*f)},${Math.round(g+(255-g)*f)},${Math.round(b+(255-b)*f)})`; }
function drawAccBadge(x,y,acc){
  ctx.save(); ctx.translate(x,y);
  const col=acc>0?'#ffc93c':'#5ce1ff';
  ctx.fillStyle=col; ctx.strokeStyle=INK; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.arc(0,0,11,0,Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.fillStyle=INK; ctx.font="800 16px 'Noto Sans TC',sans-serif"; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(acc>0?'♯':'♭',0,1);
  ctx.restore();
}
function drawAlien(a){
  const t=S.bgT, s=a.scale, color=a.color;
  const dive=a.state==='dive';
  ctx.save(); ctx.translate(a.x,a.y); ctx.scale(s,s);
  if(a.state!=='dive'&&S.screen==='play') ctx.globalAlpha=.42;
  const sprite=tintedAlien(color);
  // glow
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const [r,g,b]=hexRgb(color);
  const gl=ctx.createRadialGradient(0,0,4,0,0,dive?46:36);
  gl.addColorStop(0,`rgba(${r},${g},${b},${dive?.42:.26})`); gl.addColorStop(1,`rgba(${r},${g},${b},0)`);
  ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(0,0,dive?46:36,0,Math.PI*2); ctx.fill(); ctx.restore();
  if(a.boss){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(255,201,60,${.55+.35*Math.sin(S.bgT*8)})`; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,40,0,Math.PI*2); ctx.stroke(); ctx.restore(); }
  if(sprite){
    ctx.drawImage(sprite,-34,-34,68,68);
  } else {
    const w=Math.sin(t*5+a.seed);
    // feelers
    ctx.lineCap='round'; ctx.strokeStyle=darken(color,.55); ctx.lineWidth=4.2;
    for(let i=-1;i<=1;i++){
      ctx.beginPath(); ctx.moveTo(i*9,9); ctx.quadraticCurveTo(i*12+w*5*(i||1),18,i*10+Math.sin(t*5+a.seed+i)*5,27); ctx.stroke();
    }
    // antennae
    ctx.strokeStyle=darken(color,.5); ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.moveTo(-8,-15); ctx.lineTo(-13,-27); ctx.moveTo(8,-15); ctx.lineTo(13,-27); ctx.stroke();
    ctx.fillStyle=lighten(color,.55);
    const bp=2.8+Math.sin(t*6+a.seed)*.6;
    ctx.beginPath(); ctx.arc(-13,-27.5,bp,0,Math.PI*2); ctx.arc(13,-27.5,bp,0,Math.PI*2); ctx.fill();
    // arms
    ctx.fillStyle=darken(color,.62); ctx.beginPath(); ctx.arc(-23,5,4.2,0,Math.PI*2); ctx.arc(23,5,4.2,0,Math.PI*2); ctx.fill();
    // dome body
    const bg=ctx.createLinearGradient(0,-22,0,14); bg.addColorStop(0,lighten(color,.55)); bg.addColorStop(.45,color); bg.addColorStop(1,darken(color,.5));
    ctx.fillStyle=bg; ctx.strokeStyle='rgba(5,6,14,.92)'; ctx.lineWidth=2.2;
    ctx.beginPath(); ctx.moveTo(-22,8); ctx.bezierCurveTo(-24,-26,24,-26,22,8); ctx.quadraticCurveTo(0,17,-22,8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.34)'; ctx.beginPath(); ctx.ellipse(-8,-13,7,3.4,-.5,0,Math.PI*2); ctx.fill();
    // visor
    ctx.fillStyle='#0a0c17'; ctx.beginPath(); ctx.ellipse(0,-3,15.5,8.2,0,0,Math.PI*2); ctx.fill();
    const blink=(Math.sin(t*1.1+a.seed*3)>.985)?.2:1;
    const look=clamp((CX-a.x)/160,-1,1)*1.6;
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.ellipse(-6,-3,3.7,3.7*blink,0,0,Math.PI*2); ctx.ellipse(6,-3,3.7,3.7*blink,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#0a0c17';
    ctx.beginPath(); ctx.arc(-6+look,-2.4,1.7*blink,0,Math.PI*2); ctx.arc(6+look,-2.4,1.7*blink,0,Math.PI*2); ctx.fill();
    if(dive){ ctx.strokeStyle='#0a0c17'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-11,-10); ctx.lineTo(-2,-6.5); ctx.moveTo(11,-10); ctx.lineTo(2,-6.5); ctx.stroke(); }
    // mouth slot
    ctx.strokeStyle='rgba(5,6,14,.7)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(-4,6); ctx.lineTo(4,6); ctx.stroke();
  }
  if(a.flash>0){ ctx.globalAlpha=a.flash*.8; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(0,-2,26,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; }
  ctx.restore();
  if(dive&&a.note){
    const label=SOLFEGE[a.note.deg];
    const mask=DEG_MASK[a.note.deg];
    const ly=a.y+30*s+2;
    ctx.save(); ctx.font="800 14px 'Baloo 2',sans-serif"; ctx.textAlign='center'; ctx.textBaseline='middle';
    const wv=ctx.measureText(label).width+18, hh=18;
    rr(a.x-wv/2,ly-hh/2,wv,hh,hh/2); ctx.fillStyle=color; ctx.fill(); ctx.lineWidth=2.5; ctx.strokeStyle=INK; ctx.stroke();
    ctx.fillStyle=(a.note.deg===2||a.note.deg===7||a.note.deg===4||a.note.deg===3)?INK:'#fff';
    ctx.fillText(label,a.x,ly+1);
    const dots=[[1,'#ff4d5e'],[2,'#4dff7a'],[4,'#3d5cff']].filter(d=>mask&d[0]);
    const gap=13, x0=a.x-(dots.length-1)*gap/2;
    dots.forEach((d,i)=>{ ctx.fillStyle=d[1]; ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x0+i*gap,ly+17,5,0,Math.PI*2); ctx.fill(); ctx.stroke(); });
    if(a.boss){
      ctx.font="800 13px 'Baloo 2',sans-serif"; const bw=ctx.measureText('BOSS').width+16; const by=a.y-36*s;
      rr(a.x-bw/2,by-9,bw,18,9); ctx.fillStyle='#ffc93c'; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=2.5; ctx.stroke();
      ctx.fillStyle=INK; ctx.fillText('BOSS',a.x,by+1);
    }
    ctx.restore();
    if(S.diff.acc&&a.note.acc!==0) drawAccBadge(a.x+22*s+4,a.y-18*s,a.note.acc);
  }
}
function drawPortal(){
  const on=S.screen==='play';
  const t=S.bgT, x=CX, y=PORTAL_Y-6;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(x,y,2,x,y,44);
  g.addColorStop(0,'rgba(190,140,255,.55)'); g.addColorStop(.5,'rgba(90,200,255,.18)'); g.addColorStop(1,'rgba(90,120,255,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,44,0,Math.PI*2); ctx.fill();
  ctx.lineWidth=2;
  for(let i=0;i<3;i++){
    ctx.strokeStyle=['rgba(214,107,255,.7)','rgba(77,255,240,.6)','rgba(255,255,255,.4)'][i];
    ctx.beginPath(); ctx.ellipse(x,y,26-i*6,9-i*2,0,t*(1.6+i*.7),t*(1.6+i*.7)+Math.PI*1.3); ctx.stroke();
  }
  ctx.restore();
}
function drawCannon(){
  const mask=heldMask&7, col=MASK_COLOR[mask]||'#ffffff';
  const [r,g,b]=hexRgb(mask?col:'#9aa4c0');
  ctx.save(); ctx.translate(CX,CANNON_Y+S.recoil*5);
  const art=IMG['cannon.png'];
  // base
  if(!(art&&art.ok)){ ctx.fillStyle='#0f1220'; ctx.strokeStyle='#3d465e'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(-70,40); ctx.lineTo(70,40); ctx.lineTo(52,16); ctx.lineTo(-52,16); ctx.closePath(); ctx.fill(); ctx.stroke();
  for(let i=-3;i<=3;i++){ ctx.fillStyle=`rgba(255,178,56,${.35+.35*Math.sin(S.bgT*3+i)})`; ctx.fillRect(i*15-4,30,8,3); } }
  if(art&&art.ok){ ctx.drawImage(art,-66,-88,132,132); }
  else {
    // body
    const bg=ctx.createLinearGradient(-30,0,30,0); bg.addColorStop(0,'#141828'); bg.addColorStop(.5,'#39415a'); bg.addColorStop(1,'#141828');
    ctx.fillStyle=bg; ctx.strokeStyle='#4a5572'; ctx.beginPath(); ctx.moveTo(-34,18); ctx.lineTo(-22,-12); ctx.lineTo(22,-12); ctx.lineTo(34,18); ctx.closePath(); ctx.fill(); ctx.stroke();
    // fins
    ctx.fillStyle='#1c2133'; ctx.beginPath(); ctx.moveTo(-34,18); ctx.lineTo(-52,26); ctx.lineTo(-30,4); ctx.closePath(); ctx.moveTo(34,18); ctx.lineTo(52,26); ctx.lineTo(30,4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // emitter column
    const cg=ctx.createLinearGradient(-9,0,9,0); cg.addColorStop(0,'#1a1f31'); cg.addColorStop(.5,'#5b6585'); cg.addColorStop(1,'#1a1f31');
    ctx.fillStyle=cg; ctx.fillRect(-9,-44,18,36); ctx.strokeStyle='#4a5572'; ctx.strokeRect(-9,-44,18,36);
    // prism
    const pg=ctx.createLinearGradient(0,-82,0,-44); pg.addColorStop(0,'rgba(255,255,255,.75)'); pg.addColorStop(1,`rgba(${r},${g},${b},.55)`);
    ctx.fillStyle=pg; ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(0,-84); ctx.lineTo(-17,-44); ctx.lineTo(17,-44); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(0,-84); ctx.lineTo(4,-44); ctx.stroke();
  }
  // muzzle glow
  ctx.globalCompositeOperation='lighter';
  const mg=ctx.createRadialGradient(0,-62,2,0,-62,heldMask?34:20);
  mg.addColorStop(0,`rgba(${r},${g},${b},${heldMask?.85:.35})`); mg.addColorStop(1,`rgba(${r},${g},${b},0)`);
  ctx.fillStyle=mg; ctx.beginPath(); ctx.arc(0,-62,heldMask?34:20,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
function drawTarget(){
  const pulse=Math.max(0,1-(S.beatPhase||0)*2.5);
  const mask=heldMask&7, ts=songNow();
  // light lane from portal to the cannon
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const lg=ctx.createLinearGradient(0,PORTAL_Y,0,BEAM_Y);
  lg.addColorStop(0,'rgba(190,150,255,.0)'); lg.addColorStop(.6,'rgba(190,170,255,.10)'); lg.addColorStop(1,'rgba(255,240,200,.16)');
  ctx.fillStyle=lg; ctx.fillRect(CX-34,PORTAL_Y,68,BEAM_Y-PORTAL_Y);
  ctx.fillStyle='rgba(255,255,255,.05)'; ctx.fillRect(CX-1,PORTAL_Y,2,BEAM_Y-PORTAL_Y);
  ctx.restore();
  ctx.save(); ctx.translate(CX,HIT_Y);
  // fixed strike ring (judgement zone)
  const zoneR=34;
  ctx.fillStyle='rgba(18,10,42,.35)'; ctx.beginPath(); ctx.arc(0,0,zoneR,0,Math.PI*2); ctx.fill();
  ctx.lineWidth=7; ctx.strokeStyle='rgba(18,10,42,.75)'; ctx.beginPath(); ctx.arc(0,0,zoneR,0,Math.PI*2); ctx.stroke();
  ctx.lineWidth=3.5+pulse*1.5; ctx.strokeStyle=mask?MASK_COLOR[mask]:'#ffffff'; ctx.globalAlpha=.75+pulse*.25;
  ctx.beginPath(); ctx.arc(0,0,zoneR,0,Math.PI*2); ctx.stroke(); ctx.globalAlpha=1;
  for(let i=0;i<4;i++){ ctx.save(); ctx.rotate(i*Math.PI/2+Math.PI/4); ctx.fillStyle='#ffc93c'; ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-zoneR-5); ctx.lineTo(-5,-zoneR-13); ctx.lineTo(5,-zoneR-13); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // approach rings: shrink onto the strike ring exactly on the beat
  if(S.screen==='play'){
    const APP=1.0;
    for(const n of S.notes){
      if(!n.play||n.judged) continue;
      const dtn=n.t-ts; if(dtn>APP) break; if(dtn<-.05) continue;
      const u=clamp(dtn/APP,0,1), r=zoneR+u*70;
      ctx.globalAlpha=.35+.65*(1-u); ctx.lineWidth=3+(1-u)*2; ctx.strokeStyle=DEG_COLOR[n.deg];
      ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
}
function drawTrails(){
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const a of S.aliens){ if(a.state!=='dive') continue; const len=70+a.scale*50;
    const g=ctx.createLinearGradient(a.x,a.y-len,a.x,a.y); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,a.color); ctx.globalAlpha=.32; ctx.fillStyle=g; const w=10*a.scale+4; ctx.fillRect(a.x-w/2,a.y-len,w,len); }
  ctx.restore();
}
function drawBeams(){
  ctx.save(); ctx.globalCompositeOperation='lighter';
  // held beam (continuous visual while keys are down)
  if(S.screen==='play'&&(heldMask&7)){
    const col=MASK_COLOR[heldMask&7], fl=.55+.35*Math.abs(Math.sin(S.bgT*40));
    ctx.strokeStyle=col; ctx.globalAlpha=fl*.55; ctx.lineWidth=5; ctx.shadowColor=col; ctx.shadowBlur=14;
    ctx.beginPath(); ctx.moveTo(CX,BEAM_Y); ctx.lineTo(CX,HIT_Y+28); ctx.stroke();
  }
  for(const b of S.beams){
    const u=1-b.t/b.life;
    ctx.globalAlpha=u; ctx.shadowColor=b.color; ctx.shadowBlur=18;
    ctx.strokeStyle=b.color; ctx.lineWidth=9*u+2; ctx.beginPath(); ctx.moveTo(CX,BEAM_Y); ctx.lineTo(b.x,b.y); ctx.stroke();
    { const mg=ctx.createRadialGradient(CX,BEAM_Y,0,CX,BEAM_Y,46*u+10); mg.addColorStop(0,'rgba(255,255,255,'+u+')'); mg.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=mg; ctx.beginPath(); ctx.arc(CX,BEAM_Y,46*u+10,0,Math.PI*2); ctx.fill(); }
    ctx.strokeStyle='#fff'; ctx.lineWidth=3*u+1; ctx.beginPath(); ctx.moveTo(CX,BEAM_Y); ctx.lineTo(b.x,b.y); ctx.stroke();
  }
  ctx.restore();
}
function drawFx(){
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const r of S.rings){ const u=r.age/r.life; ctx.globalAlpha=(1-u)*.8; ctx.strokeStyle=r.color; ctx.lineWidth=4*(1-u)+.5; ctx.beginPath(); ctx.arc(r.x,r.y,r.r+(r.maxR-r.r)*u,0,Math.PI*2); ctx.stroke(); }
  for(const f of S.flashes){ const u=f.age/f.life, rad=f.r*(.4+.6*u); const gr=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,rad); gr.addColorStop(0,'rgba(255,255,255,'+(.95*(1-u))+')'); gr.addColorStop(.35,f.color); gr.addColorStop(1,'rgba(0,0,0,0)'); ctx.globalAlpha=(1-u)*.8; ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(f.x,f.y,rad,0,Math.PI*2); ctx.fill(); }
  for(const p of S.parts){ if(p.rect) continue; const u=1-p.age/p.life; ctx.globalAlpha=u;
    if(p.star){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot+=.0); ctx.fillStyle=p.color; const R=p.r*(.5+u), r2=R*.28; ctx.beginPath(); for(let k=0;k<8;k++){ const rr_=k%2?r2:R, a=k*Math.PI/4; ctx.lineTo(Math.cos(a)*rr_,Math.sin(a)*rr_); } ctx.closePath(); ctx.fill(); ctx.restore(); }
    else { ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*u+.4,0,Math.PI*2); ctx.fill(); } }
  ctx.restore();
  ctx.save();
  for(const p of S.parts){ if(!p.rect) continue; const u=1-p.age/p.life; ctx.globalAlpha=Math.min(1,u*1.6); ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle=p.color; ctx.fillRect(-p.r,-p.r*.55,p.r*2,p.r*1.1); ctx.restore(); }
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font="800 22px 'Noto Sans TC',sans-serif"; ctx.lineWidth=4; ctx.strokeStyle=INK;
  ctx.font="900 17px 'Baloo 2',sans-serif"; ctx.lineWidth=4;
  for(const f of S.floats){ const u=f.age/f.life, s=1+.35*Math.max(0,1-u*6); ctx.save(); ctx.translate(f.x,f.y); ctx.scale(s,s); ctx.globalAlpha=Math.min(1,(1-u)*2); ctx.strokeStyle=INK; ctx.strokeText(f.text,0,0); ctx.fillStyle=f.color; ctx.fillText(f.text,0,0); ctx.restore(); }
  ctx.font="800 22px 'Noto Sans TC',sans-serif"; ctx.lineWidth=4;
  for(const f of S.notesFx){ const u=f.age/f.life; ctx.globalAlpha=1-u*u; const x=f.x+Math.sin(f.age*7)*6; ctx.strokeText(f.ch,x,f.y); ctx.fillStyle=f.color; ctx.fillText(f.ch,x,f.y); }
  ctx.restore();
}
function drawHud(){
  const ts=songNow(), total=S.song?S.song.totalBeats*S.spb:1;
  const prog=clamp(ts/total,0,1);
  ctx.fillStyle='rgba(255,255,255,.08)'; ctx.fillRect(0,0,LW,3);
  ctx.fillStyle='#ffb238'; ctx.fillRect(0,0,LW*prog,3);
  // shield bar
  const hp=clamp(S.hp/100,0,1), hpc=hp>.5?'#5ce1ff':hp>.25?'#ffc93c':'#ff5468';
  rr(12,10,150,12,6); ctx.fillStyle='rgba(18,10,42,.7)'; ctx.fill();
  if(hp>0){ rr(12,10,Math.max(12,150*hp),12,6); ctx.fillStyle=hpc; ctx.fill(); }
  rr(12,10,150,12,6); ctx.strokeStyle=INK; ctx.lineWidth=2.5; ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font="700 11px 'Noto Sans TC',sans-serif"; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('護盾 '+Math.round(hp*100)+'%',170,16.5);
  // combo
  if(S.combo>=3){
    const pulse=Math.max(0,1-(S.beatPhase||0)*3);
    ctx.textAlign='center'; ctx.textBaseline='middle';
    const big=S.combo>=50?'#ff6fb1':S.combo>=20?'#ffc93c':'#ffffff';
    ctx.globalAlpha=.85; ctx.font=`800 ${46+pulse*8}px 'Baloo 2',sans-serif`; ctx.lineWidth=6; ctx.strokeStyle=INK;
    ctx.strokeText(S.combo,CX,262); ctx.fillStyle=big; ctx.fillText(S.combo,CX,262);
    ctx.font="800 13px 'Baloo 2',sans-serif"; ctx.lineWidth=4; ctx.strokeText('COMBO',CX,292); ctx.fillStyle='#fff'; ctx.fillText('COMBO',CX,292); ctx.globalAlpha=1;
  }
  // judgement pop: bouncy, beside the strike ring
  if(S.pop){
    const t=S.pop.t, u=t/.6;
    const sc=t<.12?(.4+t/.12*.8):(1.2-Math.min(.2,(t-.12)*1.2));
    ctx.save(); ctx.translate(S.pop.x,S.pop.y-u*10); ctx.rotate(-.08); ctx.scale(sc,sc); ctx.globalAlpha=1-Math.max(0,u-.6)/.4;
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font="800 26px 'Baloo 2',sans-serif";
    ctx.lineWidth=6; ctx.lineJoin='round'; ctx.strokeStyle=INK; ctx.strokeText(S.pop.text,0,0); ctx.fillStyle=S.pop.color; ctx.fillText(S.pop.text,0,0);
    ctx.restore();
  }
  // count-in + title card
  if(S.screen==='play'){
    const beatsToStart=-ts/S.spb;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    if(S.gt<3.2){
      const a=clamp(Math.min(S.gt/.5,(3.2-S.gt)/.6),0,1);
      ctx.globalAlpha=a; ctx.fillStyle='#fff'; ctx.font='700 20px "Noto Sans TC",sans-serif'; ctx.fillText(S.song.name,CX,282);
      ctx.fillStyle='#ffb238'; ctx.font='11px "Baloo 2","Noto Sans TC",sans-serif';
      ctx.fillText(C.STYLES.find(s=>s.id===S.song.style).name+'  ·  '+S.diff.name+'  ·  '+Math.round(S.song.bpm*S.diff.bpm*(S.speed||1))+' BPM'+((S.speed||1)!==1?'  ·  '+S.speed+'x':''),CX,306);
      if(S.diff.solo){ ctx.fillStyle='#fff'; ctx.font='700 13px "Noto Sans TC",sans-serif'; ctx.fillText('光環亮起時，點螢幕或按任意鍵',CX,328); }
      ctx.globalAlpha=1;
    }
    if(beatsToStart>0&&beatsToStart<=3.02){
      const n=Math.ceil(beatsToStart-1e-6), frac=1-(beatsToStart-(n-1));
      ctx.globalAlpha=1-frac*.7; ctx.fillStyle='#fff'; ctx.font=`900 ${96-frac*18}px 'Baloo 2',sans-serif`; ctx.fillText(String(n),CX,350); ctx.globalAlpha=1;
    } else if(ts>=0&&ts<.6){
      ctx.globalAlpha=1-ts/.6; ctx.fillStyle='#ffb238'; ctx.font='900 64px "Baloo 2",sans-serif'; ctx.fillText('GO!',CX,350); ctx.globalAlpha=1;
    }
  }
}
function drawFever(){
  if(S.fever<.05) return;
  const f=Math.min(1,S.fever/3), pulse=.55+.45*Math.max(0,1-(S.beatPhase||0)*2.2), a=Math.min(.55,(.14+f*.4)*pulse);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const hue=S.fever>=2?(S.bgT*120)%360:S.fever>=1?28:48;
  const col=`hsl(${hue},95%,58%)`;
  for(const [x0,y0,x1,y1] of [[0,0,26,0],[LW,0,LW-26,0],[0,0,0,0]]){ if(x0===x1&&y0===y1) continue; const g=ctx.createLinearGradient(x0,y0,x1,y1); g.addColorStop(0,col); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.globalAlpha=a; ctx.fillStyle=g; ctx.fillRect(Math.min(x0,x1),0,26,LH); }
  const gt=ctx.createLinearGradient(0,0,0,40); gt.addColorStop(0,col); gt.addColorStop(1,'rgba(0,0,0,0)'); ctx.globalAlpha=a*.7; ctx.fillStyle=gt; ctx.fillRect(0,0,LW,40);
  ctx.restore();
}
function drawPraise(){
  const p=S.praise; if(!p) return;
  const t=p.t, inT=Math.min(1,t/.28), over=1+Math.sin(inT*Math.PI)*.5*(1-inT)+(inT<1?(inT-1)*.0:0), sc=(inT<1?(.2+.8*inT)*(1+.35*Math.sin(inT*Math.PI)):1)*(t>1.0?1-(t-1.0)/.4*.25:1), al=t>1.0?Math.max(0,1-(t-1.0)/.4):1;
  ctx.save(); ctx.translate(CX,238); ctx.rotate(-.06+Math.sin(t*9)*.015*(1-inT)); ctx.scale(sc,sc); ctx.globalAlpha=al; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font="900 54px 'Noto Sans TC','Baloo 2',sans-serif"; ctx.lineJoin='round'; ctx.lineWidth=14; ctx.strokeStyle=INK; ctx.strokeText(p.text,0,0);
  const g=ctx.createLinearGradient(0,-28,0,28); g.addColorStop(0,'#ffffff'); g.addColorStop(.45,p.color); g.addColorStop(1,darken(p.color,.7)); ctx.fillStyle=g; ctx.shadowColor=p.color; ctx.shadowBlur=22; ctx.fillText(p.text,0,0); ctx.shadowBlur=0;
  ctx.font="800 18px 'Baloo 2','Noto Sans TC',sans-serif"; ctx.lineWidth=6; ctx.strokeText(p.sub,0,42); ctx.fillStyle='#fff'; ctx.fillText(p.sub,0,42);
  ctx.restore();
}
function draw(){
  ctx.clearRect(0,0,LW,LH);
  ctx.save();
  { const pz=S.zoom+(S.screen==='play'?Math.max(0,1-(S.beatPhase||0)*3)*.004*(1+S.fever):0); if(pz>0){ ctx.translate(CX,LH*.55); ctx.scale(1+pz,1+pz); ctx.translate(-CX,-LH*.55); } }
  if(S.shake>0){ const m=S.shake*10; ctx.translate((Math.random()-.5)*m,(Math.random()-.5)*m); }
  drawBackground();
  drawPortal();
  if(!S.paused) drawSnow(); else { const sv=SNOW.map(f=>f.y); drawSnow(); SNOW.forEach((f,i)=>f.y=sv[i]); }
  if(S.screen==='play'||S.screen==='result'){
    // behind-the-action ring & divers
    drawTarget();
    drawTrails();
    const sorted=S.aliens.filter(a=>a.state!=='enter'||a.vis).sort((a,b)=>a.y-b.y);
    for(const a of sorted) drawAlien(a);
    drawBeams();
    drawCannon();
    drawFx();
    drawHud();
  } else {
    // menu backdrop: idle formation showcase
    if(S.screen!=='tutorial') for(const a of S.aliens) drawAlien(a);
    if(S.screen==='tutorial'){ drawTarget(); if(S.tutAlien){ S.tutAlien.y=318+Math.sin(S.bgT*3)*6; drawAlien(S.tutAlien); } }
    drawCannon();
    drawFx();
  }
  if(S.flash>0){ ctx.globalAlpha=S.flash*.45; ctx.fillStyle=S.flashColor; ctx.fillRect(0,0,LW,LH); ctx.globalAlpha=1; }
  drawFever(); drawPraise();
  // vignette
  const vg=ctx.createRadialGradient(CX,LH*.45,LH*.3,CX,LH*.45,LH*.78); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.5)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,LW,LH);
  ctx.restore();
}

/* menu showcase aliens (so the menu isn't empty) */
function seedMenuAliens(){
  S.slots=[]; S.aliens=[];
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){ const sl={col:c,row:r,alien:null}; S.slots.push(sl); const a=newAlien(1+((r*3+c)%7),'idle',sl); a.scale=FORM_S; sl.alien=a; S.aliens.push(a); }
}
seedMenuAliens();

/* ---------- loop ---------- */
let last=0;
function loop(ts){
  const dt=Math.min(.05,(ts-last)/1000||0); last=ts;
  S.bgT+=dt;
  if(S.screen==='play'&&!S.paused){ update(dt); }
  else if(S.screen!=='play'){
    S.gt+=dt; S.beatPhase=(S.gt*1.6)%1;
    for(const a of S.aliens){ if(a.state==='idle'&&a.slot){ const p=slotXY(a.slot); a.x=p.x; a.y=p.y; } }
    for(let i=S.parts.length-1;i>=0;i--){ const p=S.parts[i]; p.age+=dt; if(p.age>p.life){ S.parts.splice(i,1); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=.96; p.vy=p.vy*.96+(p.rect?260:120)*dt; if(p.rect||p.star) p.rot+=p.vr*dt; }
    for(let i=S.rings.length-1;i>=0;i--){ const r=S.rings[i]; r.age+=dt; if(r.age>r.life) S.rings.splice(i,1); }
    for(let i=S.notesFx.length-1;i>=0;i--){ const f=S.notesFx[i]; f.age+=dt; f.y-=48*dt; if(f.age>f.life) S.notesFx.splice(i,1); }
    S.recoil=Math.max(0,(S.recoil||0)-dt*5);
    S.flash=Math.max(0,S.flash-dt*1.6); S.shake=Math.max(0,S.shake-dt*1.5);
  }
  if(!S.paused) tickJuice(dt);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- API for the UI layer ---------- */
window.__GAME={S,hooks,setTutorial,tutorialHit,setCue,freePlay,startSong,updateHud,seedMenuAliens,refreshButtons,
  releaseAll(){ for(const k in pressT) delete pressT[k]; heldMask=0; refreshButtons(); S.pending=null; },
  setUserOffset(ms){ S.userOffset=ms; lsSet('chromaOffset',String(ms)); },
  resumeFix(pausedAt){ /* audio clock freezes while suspended; only the fallback clock needs shifting */ if(!C.getAC()) S.T0+=(C.clockNow()-pausedAt); }
};
})();
