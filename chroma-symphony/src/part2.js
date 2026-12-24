(function(){
"use strict";

/* ================= constants ================= */
const LW=480, LH=680, CX=LW/2;
const HIT_Y=430, MUZZLE_Y=540, CANNON_Y=580, GROUND_Y=624;
const BIT={R:1,G:2,B:4,FLAT:8,SHARP:16};
const DEG_MASK=[0,1,3,2,6,4,5,7];               // Do=R, Re=Y, Mi=G, Fa=C, Sol=B, La=M, Si=W
const DEG_COLOR=['#fff','#ff4d5e','#ffe14d','#4dff7a','#33e6ff','#3d5cff','#d46bff','#ffffff'];
const MASK_COLOR={0:'#888',1:'#ff4d5e',2:'#4dff7a',4:'#3d5cff',3:'#ffe14d',6:'#33e6ff',5:'#d46bff',7:'#ffffff'};
const SOLFEGE=['','Do','Re','Mi','Fa','Sol','La','Si'];
const SEMI=[0,0,2,4,5,7,9,11];
function hexRgb(h){ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
function midiFreq(m){ return 440*Math.pow(2,(m-69)/12); }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function lsGet(k,d){ try{ const v=localStorage.getItem(k); return v===null?d:v; }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

/* ================= styles & difficulty ================= */
const STYLES=[
  {id:'xmas',name:'聖誕',hot:true},{id:'nursery',name:'童謠'},{id:'classical',name:'古典'},{id:'folk',name:'民謠'},
  {id:'pop',name:'流行'},{id:'edm',name:'電子'},{id:'rock',name:'搖滾'}
];
const SPEEDS=[.75,1,1.25,1.5];
function speedScore(sp){ return sp<1?sp:1+(sp-1)*.6; }
const DIFFS={
  solo:  {name:'單鍵',approach:3.2, win:{p:.16,g:.26,o:.38}, chord:.24,  minGap:.5,  acc:false, hpMiss:4,  hpWrong:0, bpm:.75, mult:.6, cue:0, solo:true},
  easy:  {name:'輕鬆',approach:3.0, win:{p:.14,g:.23,o:.33}, chord:.24,  minGap:.62, acc:false, hpMiss:6,  hpWrong:1, bpm:.78, mult:1, cue:1.2},
  normal:{name:'標準',approach:2.5, win:{p:.11,g:.18,o:.27},chord:.17, minGap:.34, acc:true,  hpMiss:10, hpWrong:2, bpm:.9,  mult:1.25,cue:.9},
  hard:  {name:'極限',approach:2.0, win:{p:.08,g:.14,o:.21}, chord:.12,  minGap:.15, acc:true,  hpMiss:14, hpWrong:3, bpm:1,   mult:1.5, cue:0}
};

/* ================= song library =================
   notes DSL: tokens separated by spaces, '|' ignored.
   [#|b] degree(0=rest,1-7) [' up octave | , down octave] [_ half length each] [- +1 beat each] [. x1.5]
   chords: one chord name per bar (C, Am, F, G7, Bb, F#m ...). */
const SONGS=[
 /* ---- 聖誕（主打） ---- */
 {id:'snowbell',style:'xmas',name:'雪夜鈴聲',tag:'原創・聖誕主打',bpm:116,bpb:4,repeat:2,hot:true,
  notes:"5_ 5_ 6 5 3|1'- 7 6|4_ 4_ 5 4 2|7,- 1 2|3_ 3_ 4 3 1|6- 5 4|3 2 1 7,|1---|1' 1' 7 5|6 6 5-|4 4 3 1|2 2 5-|1' 1' 7 5|6 1' 2'-|3'_ 2'_ 1' 7 6|1'---",
  chords:'C Am Dm G C F G C C Em F G C Dm G7 C'},
 {id:'silent',style:'xmas',name:'平安夜',tag:'葛魯伯・公版',bpm:84,bpb:3,repeat:1,
  notes:"5. 6_ 5|3--|5. 6_ 5|3--|2'- 2'|7--|1'- 1'|5--|6- 6|1'. 7_ 6|5. 6_ 5|3--|6- 6|1'. 7_ 6|5. 6_ 5|3--|2'- 2'|4'. 2'_ 7|1'--|3'--|1'. 5_ 3|5. 4_ 2|1--|1--",
  chords:'C C C C G G C C F F C C F F C C G G C C C G C C'},
 {id:'wewish',style:'xmas',name:'祝你聖誕快樂',tag:'英國傳統・公版',bpm:132,bpb:3,
  notes:"0 0 5|1' 1'_ 2'_ 1'_ 7_|6 6 6|2' 2'_ 3'_ 2'_ 1'_|7 5 5|3' 3'_ 4'_ 3'_ 2'_|1' 6 5_ 5_|6 2' 7|1'- 5|1' 1' 1'|7- 7|1' 7 6|5- 2'|3' 2' 1'|5' 5 5_ 5_|6 2' 7|1'--",
  chords:'C C F Dm G Em Am F C C C G Am G C Am G C', repeat:2},
 {id:'bells',style:'xmas',name:'聖誕鈴聲',tag:'Carol of the Bells・公版簡化',bpm:108,bpb:4,repeat:1,
  notes:"3_ 2_ 3_ 1_ 3_ 2_ 3_ 1_|3_ 2_ 3_ 1_ 3_ 2_ 3_ 1_|6_ 5_ 6_ 3_ 6_ 5_ 6_ 3_|6_ 5_ 6_ 3_ 6_ 5_ 6_ 3_|3_ 2_ 3_ 1_ 3_ 2_ 3_ 1_|3_ 2_ 3_ 1_ 3_ 2_ 3_ 1_|5_ 4_ 5_ 2_ 5_ 4_ 5_ 2_|5_ 4_ 5_ 2_ 5_ 4_ 5_ 2_|3'_ 2'_ 3'_ 1'_ 3'_ 2'_ 3'_ 1'_|3'_ 2'_ 3'_ 1'_ 3'_ 2'_ 3'_ 1'_|6_ 5_ 6_ 3_ 6_ 5_ 6_ 3_|6_ 5_ 6_ 3_ 6_ 5_ 6_ 3_|5_ 4_ 5_ 2_ 5_ 4_ 5_ 2_|3_ 2_ 3_ 1_ 3_ 2_ 3_ 1_|6_ 3_ 6_ 3'_ 6'_ 3'_ 6'_ 3'_|6'---",
  chords:'Am Am Am Am Am Am G G Am Am Am Am G Am Am Am'},
 {id:'adeste',style:'xmas',name:'齊來崇拜',tag:'Adeste Fideles・公版簡化',bpm:100,bpb:4,repeat:2,
  notes:"1 1 5, 1|2- 5,-|5, 1 2 3|2 1 7, 1|1 2 1 7,|6, 7, 1-|5, 1 2 3|2 1 7, 1|1---",
  chords:'C G C G C G C G C'},
 {id:'auld',style:'xmas',name:'友誼萬歲（跨年）',tag:'Auld Lang Syne・公版簡化',bpm:92,bpb:4,repeat:1,
  notes:"1. 1_ 1 3|2. 1_ 2 3|1. 1_ 3 5|6---|6. 5_ 3 3|1. 2_ 1 2|3. 1_ 2 2|1---",
  chords:'C C C F F C G C', tail:'1---',tailChords:'C'},
 {id:'fireplace',style:'xmas',name:'暖爐旁的夜晚',tag:'原創・抒情',bpm:84,bpb:4,repeat:2,
  notes:"3_ 5_ 6 1'-|6_ 5_ 3 5-|4_ 6_ 1' 6-|5_ 3_ 2 1-|3_ 5_ 6 1' 2'|3'- 2' 1'|6_ 1'_ 5 4 3|2 3 1-",
  chords:'C Am F G C C F C'},
 {id:'sleighparty',style:'xmas',name:'雪橇派對',tag:'原創・快歌',bpm:140,bpb:4,repeat:1,
  notes:"1_ 1_ 3_ 5_ 1'_ 5_ 3_ 1_|2_ 2_ 4_ 6_ 2'_ 6_ 4_ 2_|3_ 3_ 5_ 7_ 3'_ 7_ 5_ 3_|1'_ 7_ 6_ 5_ 4_ 3_ 2_ 1_|5_ 5_ 5 5_ 6_ 5_ 4_|3_ 3_ 3 3_ 4_ 3_ 2_|1_ 3_ 5_ 3_ 1' 5|2 2 5-|1'_ 1'_ 1' 1'_ 2'_ 1'_ 7_|6_ 6_ 6 6_ 7_ 6_ 5_|4_ 6_ 1'_ 6_ 4 1'|2'_ 5_ 7_ 5_ 2' 7|1'_ 3'_ 5'_ 3'_ 1' 5|1---",
  chords:'C Dm Em G C Am C G C Am F G C C'},
 {id:'santago',style:'xmas',name:'聖誕老人出發',tag:'原創・進行曲',bpm:128,bpb:4,repeat:2,
  notes:"1 1 5 5|6 6 5-|4 4 3 3|2 2 1-|5 5 4 4|3 3 2-|5 5 4 4|3 2 1 5,|1 1 5 5|6 6 5-|4 4 3 3|2 2 1-|1' 7 6 5|4 3 2 5|1' 5 3 5|1'---",
  chords:'C C F C G C G C C C F C F G C C'},
 {id:'deck',style:'xmas',name:'裝飾大廳',tag:'威爾斯傳統・公版',bpm:120,bpb:4,repeat:2,
  notes:"5. 4_ 3 2|1 2 3 1|2_ 3_ 4_ 2_ 3. 2_|1 7, 1-|5. 4_ 3 2|1 2 3 1|2_ 3_ 4_ 2_ 3. 2_|1 7, 1-|2. 3_ 4 2|3. 4_ 5 2|3_ 4_ 5 6_ 7_ 1'|7 6 5-|5. 4_ 3 2|1 2 3 1|6_ 6_ 6_ 6_ 5. 4_|3 2 1-",
  chords:'C C G C C C G C G C C G C C F C'},
 /* ---- 童謠 ---- */
 {id:'twinkle',style:'nursery',name:'小星星',tag:'公版曲',bpm:96,bpb:4,repeat:2,
  notes:'1 1 5 5|6 6 5-|4 4 3 3|2 2 1-|5 5 4 4|3 3 2-|5 5 4 4|3 3 2-|1 1 5 5|6 6 5-|4 4 3 3|2 2 1-',
  chords:'C F C G C G C G C F C C', tail:'1---',tailChords:'C'},
 {id:'tigers',style:'nursery',name:'兩隻老虎',tag:'公版曲',bpm:100,bpb:4,repeat:2,
  notes:'1 2 3 1|1 2 3 1|3 4 5-|3 4 5-|5_ 6_ 5_ 4_ 3 1|5_ 6_ 5_ 4_ 3 1|1 5, 1-|1 5, 1-',
  chords:'C C C G C G C C', tail:'1---',tailChords:'C'},
 {id:'lamb',style:'nursery',name:'瑪莉有隻小綿羊',tag:'公版曲',bpm:104,bpb:4,repeat:2,
  notes:'3 2 1 2|3 3 3-|2 2 2-|3 5 5-|3 2 1 2|3 3 3 3|2 2 3 2|1---',
  chords:'C C G C C C G C', tail:'1---',tailChords:'C'},
 {id:'candy',style:'nursery',name:'彩虹糖果',tag:'原創',bpm:100,bpb:4,repeat:1,
  notes:"1 2 3 4|5 4 3 2|5 6 7 5|1'-- 0|3 3 5 5|6 6 4 6|5 4 2 7,|1---|1' 7 6 5|4 5 6 4|7_ 1'_ 2' 5-|1'---|1_ 3_ 5_ 3'_ 1' 5|4_ 6_ 1'_ 6_ 4 1'|5_ 7_ 2'_ 7_ 5 2'|3' 2' 1'-",
  chords:'C F G C C F G C C F G C C F G C'},
 /* ---- 古典 ---- */
 {id:'ode',style:'classical',name:'快樂頌',tag:'貝多芬・公版',bpm:112,bpb:4,repeat:1,
  notes:'3 3 4 5|5 4 3 2|1 1 2 3|3. 2_ 2-|3 3 4 5|5 4 3 2|1 1 2 3|2. 1_ 1-|2 2 3 1|2 3_ 4_ 3 1|2 3_ 4_ 3 2|1 2 5,-|3 3 4 5|5 4 3 2|1 1 2 3|2. 1_ 1-',
  chords:'C G C G C G C C G C G C C G C C'},
 {id:'elise',style:'classical',name:'給愛麗絲',tag:'貝多芬・公版',bpm:104,bpb:3,repeat:3,
  notes:"3'_ #2'_ 3'_ #2'_ 3'_ 7_|2'_ 1'_ 6 0_ 1_|3_ 6_ 7 0_ 3_|#5_ 7_ 1'-|3'_ #2'_ 3'_ #2'_ 3'_ 7_|2'_ 1'_ 6 0_ 1_|3_ 6_ 7 0_ 3_|1'_ 7_ 6-",
  chords:'Am Am E E Am Am E Am', tail:'6---',tailChords:'Am'},
 {id:'canon',style:'classical',name:'卡農（簡化改編）',tag:'帕海貝爾・公版',bpm:76,bpb:4,repeat:1,
  notes:"3'- 2'-|1'- 7-|6- 5-|6- 7-|2'- 1'-|7- 6-|5- 4-|5- 6-|1'_ 3'_ 5'_ 3'_ 1' 5|7_ 2'_ 5'_ 2'_ 7 5|6_ 1'_ 3'_ 1'_ 6 3|3_ 5_ 7_ 5_ 3 7|4_ 6_ 1'_ 6_ 4 1'|1'_ 3'_ 5'_ 3'_ 1' 3'|6_ 1'_ 4'_ 1'_ 6 4'|5_ 7_ 2'_ 7_ 5-|1'---",
  chords:'C G Am Em F C F G C G Am Em F C F G C'},
 /* ---- 民謠 ---- */
 {id:'jingle',style:'xmas',name:'鈴兒響叮噹',tag:'公版曲',bpm:128,bpb:4,repeat:2,
  notes:'3 3 3-|3 3 3-|3 5 1. 2_|3---|4 4 4. 4_|4 3 3 3_ 3_|3 2 2 3|2- 5-',
  chords:'C C C C F C C G', tail:'1---',tailChords:'C'},
 {id:'jasmine',style:'folk',name:'茉莉花（簡化改編）',tag:'傳統民謠',bpm:84,bpb:4,repeat:1,
  notes:"3 3 5 6|1'- 6 5|5_ 6_ 1'_ 6_ 5 6|5- 3-|3 3 5 6|1'- 6 5|5_ 6_ 5_ 3_ 2 3|1---|6 6 1' 6|5 5 6 5|3 5 6 1'|2'- 1' 6|5_ 6_ 1'_ 6_ 5 3|2 3 5-|3_ 2_ 1 2 3|1---",
  chords:'C Am F C C Am G C F C Am G F Am G C'},
 {id:'galaxy',style:'folk',name:'星河謠',tag:'原創',bpm:88,bpb:4,repeat:1,
  notes:"3_ 5_ 6 5_ 3_ 2|1 2 3-|5_ 6_ 1' 6_ 5_ 3|2 3 2-|3_ 5_ 6 5_ 3_ 2|3 5 6-|1'_ 6_ 5 6_ 5_ 3|2 1 1-|6 6 1' 6|5 5 6 5_ 3_|3 5 6 1'|2'- 1' 6|5_ 6_ 1'_ 2'_ 3'-|2'_ 1'_ 6 5-|3_ 5_ 6_ 5_ 3 2|1---",
  chords:'C Am F G C Am F C F C Am G F Am G C'},
 /* ---- 流行 ---- */
 {id:'sunrise',style:'pop',name:'晨光跑道',tag:'原創',bpm:112,bpb:4,repeat:1,
  notes:"5 3_ 5_ 6 5|5 4_ 3_ 2 0|3 3_ 5_ 6 3|4 4_ 3_ 2_ 1_ 2|5 3_ 5_ 6 5|5 7_ 2'_ 1' 7|6 6_ 5_ 4 3|2 2_ 3_ 2-|6_ 6_ 1'_ 1'_ 6 4|5_ 5_ 7_ 7_ 5 2|3'_ 3'_ 2'_ 1'_ 5-|6 1'_ 3'_ 2' 1'|6_ 6_ 1'_ 1'_ 6 4|5_ 5_ 7_ 7_ 5 2'|3'_ 2'_ 1'_ 7_ 1'-|1'---",
  chords:'C G Am F C G F G F G C Am F G C C'},
 {id:'candyorbit',style:'pop',name:'糖果軌道',tag:'原創・含升降音',bpm:124,bpb:4,repeat:1,
  notes:"6 6_ 1'_ 6_ 5_ 3|4 4_ 6_ 1'_ 6_ 4|3 #4_ 5_ 3 5|5 7_ 5_ 2'-|6 6_ 1'_ 6_ 5_ 3|4 4_ 6_ 1'_ 6_ #4|5 5_ 5_ 6 5|5-- 0|1'_ 1'_ 6 4 6|2'_ 2'_ 7 5 7|3'_ 3'_ 5' 3' 7|6 1'_ 3'_ 6' 3'|4'_ 4'_ 3' 1' 6|5_ 5_ 7 2' 5'|b3'_ 3'_ 1'_ 7_ 1'-|1'---",
  chords:'Am F C G Am F C G F G Em Am F G C C'},
 /* ---- 電子 ---- */
 {id:'pulse',style:'edm',name:'Pulse Horizon',tag:'原創',bpm:128,bpb:4,repeat:1,
  notes:"6_ 1'_ 3'_ 1'_ 6_ 1'_ 3'_ 1'_|6_ 1'_ 4'_ 1'_ 6_ 1'_ 4'_ 1'_|5_ 1'_ 3'_ 1'_ 5_ 1'_ 3'_ 1'_|5_ 7_ 2'_ 7_ 5_ 7_ 2'_ 7_|3'- 1'_ 6_ 3'|4'- 3'_ 1'_ 4'|5'- 3'_ 1'_ 5'|2'_ 2'_ #4'_ 5'_ 7 5'|6_ 6_ 0_ 6_ 1'_ 0_ 3'_ 0_|6_ 6_ 0_ 6_ 1'_ 0_ 4'_ 0_|5_ 5_ 0_ 5_ 1'_ 0_ 3'_ 0_|5_ 5_ 0_ 7_ 2'_ 0_ 7_ 5_|3'_ 3'_ 0_ 3'_ 6'_ 0_ 3'_ 0_|4'_ 4'_ 0_ 4'_ 6'_ 0_ 4'_ 0_|5'_ 5'_ 0_ 3'_ 1''_ 0_ 5'_ 0_|2'_ 2'_ 0_ 7_ 5_ 0_ 2'_ 0_|1'---",
  chords:'Am F C G Am F C G Am F C G Am F C G C'},
 {id:'gravity',style:'edm',name:'Gravity Drop',tag:'原創・含升降音',bpm:140,bpb:4,repeat:1,
  notes:"6 6_ 6_ 1' 3'|2' 2'_ 2'_ 7 5|1' 1'_ 1'_ 6 4|7 7_ #5_ 7 3'|3' 3'_ 3'_ 1' 6|5 5_ 5_ 7 2'|4 4_ 4_ 6 1'|#5 #5_ 7_ 3'-|6_ 0_ 6_ 6_ 0_ 1'_ 0_ 3'_|5_ 0_ 5_ 5_ 0_ 7_ 0_ 2'_|4_ 0_ 4_ 4_ 0_ 6_ 0_ 1'_|3_ 0_ 3_ 3_ 0_ #5_ 0_ 7_|6_ 7_ 1'_ 2'_ 3'_ 2'_ 1'_ 7_|5_ 6_ 7_ 1'_ 2'_ 1'_ 7_ 6_|4_ 5_ 6_ 7_ 1'_ 7_ 6_ 5_|3_ 4_ #4_ 5_ #5_ 6_ 7_ 3'_|6'---",
  chords:'Am G F E Am G F E Am G F E Am G F E Am'},
 /* ---- 搖滾 ---- */
 {id:'fate',style:'rock',name:'命運搖滾版',tag:'貝多芬・公版改編',bpm:132,bpb:4,repeat:1,
  notes:"0_ 5_ 5_ 5_ b3-|0_ 4_ 4_ 4_ 2-|0_ 5_ 5_ 5_ b3-|0_ 4_ 4_ 4_ 2-|b3_ b3_ 5_ b7_ 1'-|b7_ b7_ 1'_ 2'_ b3'-|5_ 5_ 5_ b3_ 4_ 4_ 4_ 2_|1---|0_ 5'_ 5'_ 5'_ b3'-|0_ 4'_ 4'_ 4'_ 2'-|0_ 5'_ 5'_ 5'_ b3'-|0_ 4'_ 4'_ 4'_ 2'-|b3_ b3_ 5_ b7_ 1'-|b7_ b7_ 1'_ 2'_ b3'-|5_ 5_ 5_ b3_ 4_ 4_ 4_ 2_|1'---",
  chords:'Cm G Cm G Cm Ab Bb Cm Cm G Cm G Cm Ab Bb Cm'},
 {id:'thunder',style:'rock',name:'Thunder Run',tag:'原創',bpm:150,bpb:4,repeat:1,
  notes:"6_ 6_ 0_ 6_ 1'_ 0_ 6_ 5_|6_ 6_ 0_ 6_ 3'_ 0_ 1'_ 6_|4_ 4_ 0_ 4_ 6_ 0_ 4_ 3_|5_ 5_ 0_ 5_ 7_ 0_ 2'_ 7_|3'_ 3'_ 1'_ 6_ 3'_ 3'_ 1'_ 6_|3'_ 2'_ 1'_ 6_ 5_ 6_ 1'|4_ 6_ 1'_ 6_ 4_ 6_ 1'_ 6_|5_ 7_ 2'_ 7_ 5-|1' 1'_ 1'_ 7 6|6 6_ 6_ 5 3|4 4_ 4_ 6 1'|5 5_ 5_ 7 2'|3'- 3'_ 2'_ 1'|2'- 1'_ 7_ 6|6 4_ 6_ 1'_ 6_ 4|5-- #5|6---",
  chords:'Am Am F G Am Am F G Am Am F G Am Am F G Am'}
];

function parseNotes(str,bpb){
  const out=[]; let beat=0;
  const toks=String(str).replace(/\|/g,' ').split(/\s+/).filter(Boolean);
  for(const tk of toks){
    const m=/^([#b]?)([0-7])([',]*)(_*)(-*)(\.?)$/.exec(tk);
    if(!m) throw new Error('無法解析音符：'+tk);
    let dur=Math.pow(.5,m[4].length)+m[5].length;
    if(m[6]) dur*=1.5;
    const deg=+m[2];
    if(deg>0){
      let oct=0; for(const c of m[3]){ oct+= c==="'"?1:-1; }
      out.push({beat,dur,deg,oct,acc:m[1]==='#'?1:(m[1]==='b'?-1:0)});
    }
    beat+=dur;
  }
  return {notes:out,total:beat};
}
const CHORD_ROOT={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function parseChord(name){
  const m=/^([A-G])([#b]?)(m7|m|7|maj7)?$/.exec(name);
  if(!m) return {root:0,ints:[0,4,7],name:'C'};
  let r=CHORD_ROOT[m[1]]+(m[2]==='#'?1:(m[2]==='b'?-1:0));
  r=(r+12)%12;
  const q=m[3]||'';
  const ints=q==='m'?[0,3,7]:q==='7'?[0,4,7,10]:q==='m7'?[0,3,7,10]:q==='maj7'?[0,4,7,11]:[0,4,7];
  return {root:r,ints,name};
}
/* expand a song definition into flat beats (handles repeat/tail/chords) */
function buildSong(def){
  const bpb=def.bpb||4;
  const p=parseNotes(def.notes,bpb);
  const reps=def.repeat||1;
  const passBeats=Math.ceil(p.total/bpb-1e-6)*bpb;
  let notes=[];
  for(let r=0;r<reps;r++) for(const n of p.notes) notes.push(Object.assign({},n,{beat:n.beat+r*passBeats}));
  let total=passBeats*reps;
  if(def.tail){
    const tp=parseNotes(def.tail,bpb);
    for(const n of tp.notes) notes.push(Object.assign({},n,{beat:n.beat+total}));
    total+=Math.ceil(tp.total/bpb-1e-6)*bpb;
  }
  const bars=Math.ceil(total/bpb);
  const ch=String(def.chords||'C').split(/\s+/).filter(Boolean);
  const passBars=passBeats/bpb;
  const chordList=[];
  for(let b=0;b<bars;b++){
    const inTail=b>=passBars*reps;
    const src=inTail?String(def.tailChords||'C').split(/\s+/).filter(Boolean):ch;
    const idx=inTail?(b-passBars*reps):(b%passBars);
    chordList.push(parseChord(src[idx%src.length]));
  }
  let usedAcc=notes.some(n=>n.acc!==0);
  return {def,id:def.id,name:def.name,style:def.style,tag:def.tag||'',bpm:def.bpm,bpb,notes,totalBeats:total,chordList,usedAcc};
}
let SONG_DB=[];
function rebuildSongs(){
  SONG_DB=[];
  const all=SONGS.concat(loadCustomDefs());
  for(const d of all){ try{ SONG_DB.push(buildSong(d)); }catch(e){ console.warn('song failed',d.id,e); } }
}
function loadCustomDefs(){
  try{ const a=JSON.parse(lsGet('chromaCustom','[]')); return Array.isArray(a)?a.map(d=>Object.assign({},d,{style:STYLES.some(s=>s.id===d.style)?d.style:'pop',custom:true})):[]; }catch(e){ return []; }
}

/* ================= audio engine ================= */
let AC=null, master=null, comp=null, musicBus=null, padBus=null, sfxBus=null, noiseBuf=null, muted=false;
function ensureAudio(){
  if(AC){ if(AC.state==='suspended'){ try{ AC.resume(); }catch(e){} } return; }
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    comp=AC.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=4; comp.attack.value=.004; comp.release.value=.2;
    master=AC.createGain(); master.gain.value=muted?0:1;
    master.connect(comp); comp.connect(AC.destination);
    musicBus=AC.createGain(); musicBus.gain.value=.7; musicBus.connect(master);
    padBus=AC.createGain(); padBus.gain.value=1; padBus.connect(musicBus);
    sfxBus=AC.createGain(); sfxBus.gain.value=.95; sfxBus.connect(master);
    noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);
    const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  }catch(e){ AC=null; }
}
function setMuted(m){
  muted=m; lsSet('chromaMuted',m?'1':'0');
  if(master) master.gain.value=m?0:1;
  document.getElementById('muteOn').style.display=m?'none':'block';
  document.getElementById('muteOff').style.display=m?'block':'none';
}
function clockNow(){ return AC?AC.currentTime:performance.now()/1000; }
function outLatency(){ return AC?((AC.outputLatency||0)+(AC.baseLatency||0)):0; }

function tone(dest,type,f,t,dur,g,o){
  if(!AC) return; o=o||{};
  const osc=AC.createOscillator(); osc.type=type; osc.frequency.setValueAtTime(f,t);
  if(o.glide) osc.frequency.exponentialRampToValueAtTime(Math.max(20,o.glide),t+(o.glideT||dur));
  if(o.det) osc.detune.value=o.det;
  const gn=AC.createGain(); const a=o.a||.004;
  gn.gain.setValueAtTime(.0001,t); gn.gain.exponentialRampToValueAtTime(Math.max(.0002,g),t+a);
  gn.gain.exponentialRampToValueAtTime(.0001,t+Math.max(dur,a+.02));
  let node=osc;
  if(o.lp){ const f2=AC.createBiquadFilter(); f2.type='lowpass'; f2.frequency.setValueAtTime(o.lp,t); if(o.lpEnd) f2.frequency.exponentialRampToValueAtTime(o.lpEnd,t+dur); osc.connect(f2); node=f2; }
  if(o.dist){ const ws=AC.createWaveShaper(); ws.curve=distCurve(o.dist); node.connect(ws); node=ws; }
  node.connect(gn); gn.connect(dest);
  osc.start(t); osc.stop(t+Math.max(dur,a+.02)+.05);
}
const _dc={};
function distCurve(k){
  if(_dc[k]) return _dc[k];
  const n=256, c=new Float32Array(n);
  for(let i=0;i<n;i++){ const x=i*2/n-1; c[i]=(1+k)*x/(1+k*Math.abs(x)); }
  return _dc[k]=c;
}
function noise(dest,t,dur,g,o){
  if(!AC) return; o=o||{};
  const src=AC.createBufferSource(); src.buffer=noiseBuf; src.loop=true;
  const f=AC.createBiquadFilter(); f.type=o.type||'bandpass'; f.frequency.setValueAtTime(o.f||1500,t); f.Q.value=o.q||.8;
  if(o.fEnd) f.frequency.exponentialRampToValueAtTime(o.fEnd,t+dur);
  const gn=AC.createGain(); gn.gain.setValueAtTime(g,t); gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
  src.connect(f); f.connect(gn); gn.connect(dest);
  src.start(t,Math.random()*.5); src.stop(t+dur+.02);
}
/* drums */
function kick(t,g,soft){ tone(musicBus,'sine',soft?110:150,t,.22,g,{glide:42,glideT:.14,a:.002}); if(!soft) noise(musicBus,t,.02,g*.3,{type:'highpass',f:3000}); }
function snare(t,g){ noise(musicBus,t,.16,g,{f:1900,q:.7}); tone(musicBus,'triangle',190,t,.1,g*.5,{glide:120}); }
function clap(t,g){ for(let i=0;i<3;i++) noise(musicBus,t+i*.012,.09,g*(i===2?1:.6),{f:1300,q:1}); }
function hat(t,g,open){ noise(musicBus,t,open?.22:.045,g,{type:'highpass',f:7500,q:.5}); }
function wood(t,g){ tone(musicBus,'sine',900,t,.06,g,{glide:700}); noise(musicBus,t,.03,g*.5,{f:2400,q:2}); }
function crash(t,g){ noise(musicBus,t,1.1,g,{type:'highpass',f:5000,q:.4}); }
function bassNote(t,f,dur,g,type){ tone(musicBus,type||'sawtooth',f,t,dur,g,{lp:420,a:.006}); }
function padChord(t,freqs,dur,g){ freqs.forEach(f=>{ tone(padBus,'triangle',f,t,dur,g,{a:.1,det:-6}); tone(padBus,'triangle',f,t,dur,g*.8,{a:.1,det:7}); }); }
function duck(t){ if(!AC) return; const gp=padBus.gain; gp.cancelScheduledValues(t); gp.setValueAtTime(.22,t); gp.linearRampToValueAtTime(1,t+.2); }
function chordFreqs(ch,base,max){ return ch.ints.slice(0,max||ch.ints.length).map(i=>midiFreq(base+ch.root+i)); }

/* melody instruments: what the player "plays" when hitting a note */
function playMelody(style,f,t,dur,g){
  if(!AC) return;
  dur=clamp(dur,.18,1.4);
  switch(style){
    case 'piano': tone(sfxBus,'triangle',f,t,dur+.9,g,{a:.002}); tone(sfxBus,'sine',f*2,t,dur*.7,g*.38,{a:.002}); tone(sfxBus,'sine',f*3.01,t,.45,g*.14,{a:.001}); tone(sfxBus,'sine',f*5.02,t,.12,g*.05,{a:.001}); noise(sfxBus,t,.025,g*.16,{f:2600}); break;
    case 'xmas': tone(sfxBus,'sine',f,t,dur+.6,g*.9,{a:.002}); tone(sfxBus,'sine',f*4.0,t,.35,g*.22,{a:.001}); tone(sfxBus,'triangle',f*2,t,.6,g*.25); break;
    case 'nursery': tone(sfxBus,'sine',f,t,dur+.4,g,{a:.003}); tone(sfxBus,'sine',f*2,t,.5,g*.35); tone(sfxBus,'sine',f*3.01,t,.25,g*.12); break;
    case 'classical': tone(sfxBus,'triangle',f,t,dur+.5,g,{a:.003}); tone(sfxBus,'sine',f*2,t,dur,g*.3); tone(sfxBus,'sine',f*3,t,.3,g*.1); noise(sfxBus,t,.02,g*.2,{f:3000}); break;
    case 'folk': tone(sfxBus,'triangle',f,t,dur+.3,g,{lp:5000,lpEnd:700,a:.002}); tone(sfxBus,'sawtooth',f,t,.3,g*.25,{lp:3000,lpEnd:500}); break;
    case 'pop': tone(sfxBus,'sawtooth',f,t,dur,g*.8,{lp:3800,lpEnd:1400,a:.006}); tone(sfxBus,'square',f*1.005,t,dur,g*.35,{lp:2600}); break;
    case 'edm': [-12,0,12].forEach(d=>tone(sfxBus,'sawtooth',f,t,dur*.9,g*.5,{det:d,lp:6000,lpEnd:1800,a:.004})); tone(sfxBus,'sine',f/2,t,dur*.6,g*.4); break;
    case 'rock': tone(sfxBus,'sawtooth',f,t,dur,g*.7,{dist:40,lp:3200,lpEnd:1800,a:.004}); tone(sfxBus,'square',f/2,t,dur*.8,g*.3,{lp:1200}); break;
    default: tone(sfxBus,'triangle',f,t,dur,g);
  }
}

/* sound effects */
function sfxMiss(){ if(!AC||muted) return; const t=AC.currentTime; tone(sfxBus,'sawtooth',110,t,.28,.22,{glide:50,lp:500}); noise(sfxBus,t,.2,.18,{type:'lowpass',f:700}); }
function sfxWrong(){ if(!AC||muted) return; const t=AC.currentTime; tone(sfxBus,'square',155,t,.14,.13,{lp:900}); tone(sfxBus,'square',165,t,.14,.13,{lp:900}); }
function sfxCrash(){ if(!AC||muted) return; const t=AC.currentTime; noise(sfxBus,t,.6,.5,{type:'lowpass',f:2200,fEnd:120}); tone(sfxBus,'sine',90,t,.5,.4,{glide:35}); }
function sfxClick(){ if(!AC||muted) return; const t=AC.currentTime; tone(sfxBus,'triangle',720,t,.07,.12,{glide:980}); }
function sfxSpark(grade){ if(!AC||muted) return; const t=AC.currentTime; const f=grade==='perfect'?2093:grade==='great'?1568:1175; tone(sfxBus,'sine',f,t,.18,.06); }
function sfxWarp(){ if(!AC||muted) return; const t=AC.currentTime; tone(sfxBus,'sine',900,t,.12,.025,{glide:300}); }
function sfxFanfare(ok){
  if(!AC||muted) return; const t=AC.currentTime;
  const seq=ok?[0,4,7,12,16,19,24]:[7,5,3,0];
  seq.forEach((s,i)=>tone(sfxBus,ok?'triangle':'sawtooth',midiFreq(60+s),t+i*.11,.5,.16,{lp:ok?4000:700}));
}

/* ================= backing track scheduler ================= */
function backingStep(st,step,t){
  const bpb=st.song.bpb, beat=Math.floor(step/4), sub=step%4, bar=Math.floor(beat/bpb), bib=beat%bpb;
  const ch=st.song.chordList[Math.min(bar,st.song.chordList.length-1)];
  if(!ch) return;
  const onBeat=sub===0, off8=sub===2, down=onBeat&&bib===0;
  const tri=chordFreqs(ch,60), bassF=midiFreq(36+ch.root+(ch.root>6?-12:0)), barDur=bpb*st.spb;
  const mid=bpb===4;
  switch(st.song.style){
    case 'xmas':
      // sleigh bells on every 8th, glockenspiel arpeggio, warm bass and soft kick
      if(onBeat||off8){ noise(musicBus,t,.09,onBeat?.07:.05,{type:'highpass',f:8000,q:.6}); noise(musicBus,t+.025,.07,.035,{f:6200,q:4}); }
      if(onBeat){ const i=(beat)%tri.length; tone(musicBus,'sine',tri[i]*4,t,.45,.035,{a:.001}); tone(musicBus,'sine',tri[i]*8.02,t,.15,.01,{a:.001}); }
      if(down) padChord(t,chordFreqs(ch,48,3),barDur*.98,.03);
      if(onBeat&&(bib===0||(mid&&bib===2))){ bassNote(t,bassF*2,st.spb*.8,.16,'triangle'); kick(t,.3,true); }
      if(onBeat&&(mid?(bib===1||bib===3):bib===2)) noise(musicBus,t,.12,.07,{f:2200,q:.8});
      break;
    case 'nursery':
      if(onBeat||off8){ const i=(beat*2+(off8?1:0))%tri.length; tone(musicBus,'sine',tri[i]*2,t,.5,.05,{a:.003}); }
      if(down) tone(musicBus,'sine',bassF*1.5,t,.5,.12);
      if(onBeat&&(bib===1||bib===3)) wood(t,.05);
      break;
    case 'classical':
      if(down) padChord(t,chordFreqs(ch,48,3),barDur*.98,.035);
      if(onBeat&&(bib===0||(mid&&bib===2))) tone(musicBus,'triangle',bassF*2,t,.4,.16,{a:.003});
      if(off8&&mid&&bib%2===1) tone(musicBus,'sine',tri[(beat)%tri.length],t,.35,.04);
      break;
    case 'folk':
      if(down||(mid&&onBeat&&bib===2)) kick(t,.28,true);
      if(off8) wood(t,.05);
      if(onBeat||off8){ const i=(beat*2+(off8?1:0))%tri.length; tone(musicBus,'triangle',tri[i],t,.5,.08,{lp:4500,lpEnd:700,a:.002}); }
      if(down) bassNote(t,bassF*2,.5,.14,'triangle');
      break;
    case 'pop':
      if(onBeat&&(bib===0||(mid&&bib===2))){ kick(t,.5); duck(t); }
      if(onBeat&&(mid?(bib===1||bib===3):bib===1)) snare(t,.3);
      if(onBeat||off8) hat(t,onBeat?.07:.045,false);
      if(onBeat||off8) bassNote(t,bassF*(off8?2:1),st.spb*.45,.22,'sawtooth');
      if(down) padChord(t,tri,barDur*.98,.035);
      break;
    case 'edm':
      if(onBeat){ kick(t,.62); duck(t); }
      if(off8) hat(t,.1,true);
      if(onBeat&&(mid?(bib===1||bib===3):bib===1)) clap(t,.3);
      if(off8) bassNote(t,bassF,st.spb*.45,.3,'sawtooth');
      if(down) padChord(t,tri,barDur*.98,.045);
      tone(musicBus,'square',tri[(step)%tri.length]*2,t,.1,.028,{lp:3500,lpEnd:900});
      break;
    case 'rock':
      if(onBeat&&(bib===0||(mid&&bib===2))) kick(t,.55);
      if(mid&&bib===2&&sub===2) kick(t,.45);
      if(onBeat&&(mid?(bib===1||bib===3):bib===1)) snare(t,.38);
      if(onBeat||off8) hat(t,.06,false);
      if(onBeat||off8){
        const f=midiFreq(48+ch.root);
        tone(musicBus,'sawtooth',f,t,st.spb*.42,.15,{dist:60,lp:2400,a:.004});
        tone(musicBus,'sawtooth',f*1.5,t,st.spb*.42,.1,{dist:60,lp:2400,a:.004});
      }
      if(down) bassNote(t,bassF,st.spb*.9,.25,'sawtooth');
      if(down&&bar%4===0) crash(t,.18);
      break;
  }
}

/* expose to part 3 */
window.__CH={SPEEDS,speedScore,LW,LH,CX,HIT_Y,MUZZLE_Y,CANNON_Y,GROUND_Y,BIT,DEG_MASK,DEG_COLOR,MASK_COLOR,SOLFEGE,SEMI,hexRgb,midiFreq,clamp,escapeHtml,lsGet,lsSet,STYLES,DIFFS,SONGS,
  parseNotes,buildSong,rebuildSongs,getSongs:()=>SONG_DB,ensureAudio,setMuted,clockNow,outLatency,tone,noise,playMelody,sfxMiss,sfxWrong,sfxCrash,sfxClick,sfxSpark,sfxWarp,sfxFanfare,
  backingStep,kick,hat,wood,getAC:()=>AC,isMuted:()=>muted,loadCustomDefs};

})();
