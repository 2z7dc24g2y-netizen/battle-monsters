(function(){
"use strict";
const C=window.__CH, G=window.__GAME, S=G.S;
const {DEG_COLOR,SOLFEGE,STYLES,DIFFS,escapeHtml,lsGet,lsSet}=C;
const $=id=>document.getElementById(id);
C.rebuildSongs();

/* ---------- screens ---------- */
const OVERLAYS=['menu','howScreen','pauseScreen','resultScreen','lbScreen','customScreen'];
function show(id){ OVERLAYS.forEach(o=>$(o).classList.toggle('hidden',o!==id)); }
function hideAll(){ OVERLAYS.forEach(o=>$(o).classList.add('hidden')); }
function showMenu(){
  S.screen='menu'; S.paused=false; G.releaseAll(); G.seedMenuAliens();
  $('hudSong').textContent=''; $('hudScore').textContent='0'; $('hudAcc').textContent='--';
  const ac=C.getAC(); if(ac&&ac.state==='suspended'){ try{ ac.resume(); }catch(e){} }
  renderSongs(); show('menu');
}

/* ---------- menu ---------- */
let curStyle=lsGet('chromaStyle','xmas'), curDiff=lsGet('chromaDiff','solo');
if(!lsGet('chromaXmas26','')){ curStyle='xmas'; lsSet('chromaXmas26','1'); lsSet('chromaStyle','xmas'); }
let curSpeed=parseFloat(lsGet('chromaSpeed','1')); if(!C.SPEEDS.includes(curSpeed)) curSpeed=1;
C.getSpeed=()=>curSpeed;
function renderSpeed(){ $('speedVal').textContent=String(curSpeed)+'x'; $('speedBtn').classList.toggle('hot',curSpeed!==1); }
if(!DIFFS[curDiff]) curDiff='normal';
function bestKey(id,d){ return 'chromaBest_'+id+'_'+d; }
const STYLE_COL={xmas:'#ff4d5e',nursery:'#ff6fb1',classical:'#b48cff',folk:'#45e0a8',pop:'#ffc93c',edm:'#5ce1ff',rock:'#ff6a4d',custom:'#c3b6ea'};
function renderTabs(){
  const box=$('styleTabs'); box.innerHTML='';
  STYLES.concat([{id:'custom',name:'自訂'}]).forEach(s=>{
    const b=document.createElement('button'); b.textContent=s.name; if(s.hot){ const t=document.createElement('span'); t.className='hotTag'; t.textContent='主打'; b.appendChild(t); } b.className=s.id===curStyle?'on':''; b.style.setProperty('--tab',STYLE_COL[s.id]||'#ff6fb1');
    b.onclick=()=>{ C.sfxClick(); curStyle=s.id; lsSet('chromaStyle',s.id); renderTabs(); renderSongs(); };
    box.appendChild(b);
  });
}
function renderSongs(){
  const list=$('songList'); list.innerHTML='';
  const songs=C.getSongs().filter(s=>curStyle==='custom'?s.def.custom:(s.style===curStyle&&!s.def.custom));
  songs.forEach(s=>{
    const el=document.createElement('div'); el.className='song'+(s.def.hot?' hot':'');
    const degs=new Set(s.notes.map(n=>n.deg));
    const dots=[1,2,3,4,5,6,7].map(d=>`<i style="background:${DEG_COLOR[d]};opacity:${degs.has(d)?1:.18}"></i>`).join('');
    let best=lsGet(bestKey(s.id,curDiff),''); let bestTxt='';
    if(best){ try{ const o=JSON.parse(best); bestTxt=`<div>${o.grade}</div><div>${o.score}</div>`; }catch(e){} }
    const secs=Math.round(s.totalBeats*60/(s.bpm*DIFFS[curDiff].bpm*curSpeed));
    const sc=STYLE_COL[s.def.custom?'custom':s.style]||'#ff6fb1';
    el.innerHTML=`<div class="cover" style="background:linear-gradient(135deg,${sc},#2b1d5c 130%)">${escapeHtml([...s.name][0]||'?')}</div><div class="info"><div class="nm">${escapeHtml(s.name)}${s.def.hot?'<span class="hotTag">主打</span>':''}</div><div class="meta">${escapeHtml(s.tag)}${s.tag?' · ':''}${Math.round(s.bpm*DIFFS[curDiff].bpm*curSpeed)} BPM · ${secs}s${s.usedAcc?' · ♯♭':''}</div><div class="dots">${dots}</div></div><div class="best">${bestTxt}</div>`;
    el.onclick=()=>{ C.ensureAudio(); C.sfxClick(); hideAll(); playIntro(()=>G.startSong(s,curDiff)); };
    list.appendChild(el);
  });
  if(curStyle==='custom'){
    const add=document.createElement('button'); add.className='btn secondary small'; add.textContent='輸入簡譜做新歌';
    add.onclick=()=>{ C.sfxClick(); $('customMsg').textContent=''; renderSimpList(); show('customScreen'); };
    list.appendChild(add);
    if(!songs.length){ const p=document.createElement('p'); p.className='note-small'; p.textContent='還沒有自己的歌。按下面的按鈕，輸入簡譜就能做出來。'; list.insertBefore(p,add); }
  }
}
document.querySelectorAll('#diffSeg button').forEach(b=>{
  b.classList.toggle('on',b.dataset.d===curDiff);
  b.onclick=()=>{ C.sfxClick(); curDiff=b.dataset.d; lsSet('chromaDiff',curDiff); document.querySelectorAll('#diffSeg button').forEach(x=>x.classList.toggle('on',x===b)); renderSongs(); };
});
renderTabs(); renderSongs(); renderSpeed();
$('speedBtn').onclick=()=>{ C.sfxClick(); const i=C.SPEEDS.indexOf(curSpeed); curSpeed=C.SPEEDS[(i+1)%C.SPEEDS.length]; lsSet('chromaSpeed',String(curSpeed)); renderSpeed(); renderSongs(); };

/* how-to */
(function(){
  const names=['R','R+G','G','G+B','B','R+B','R+G+B'];
  $('legend').innerHTML=[1,2,3,4,5,6,7].map(d=>`<div><i style="background:${DEG_COLOR[d]}"></i>${SOLFEGE[d]}<br><span style="color:var(--text-dim);font-size:9.5px">${names[d-1]}</span></div>`).join('');
})();
/* ---------- piano key strip + 7-note tutorial ---------- */
{ const ks=$('keyStrip'); for(let d=1;d<=7;d++){ const s=document.createElement('span'); s.dataset.d=d; s.style.setProperty('--c',C.DEG_COLOR[d]); s.textContent=C.SOLFEGE[d]; ks.appendChild(s); } }
const TUT_ORDER=[1,3,5,2,4,6,7];
const TUT_TEXT={1:'只按 <b>紅 (R)</b>',3:'只按 <b>綠 (G)</b>',5:'只按 <b>藍 (B)</b>',2:'<b>紅 + 綠</b> 同時按<br>混成黃光',4:'<b>綠 + 藍</b> 同時按<br>混成青光',6:'<b>紅 + 藍</b> 同時按<br>混成紫光',7:'<b>紅 + 綠 + 藍</b> 三個一起按<br>混成白光'};
const TUT_NAME={1:'紅',2:'黃',3:'綠',4:'青',5:'藍',6:'紫',7:'白'};
let tut=null;
function tutFreq(d){ return C.midiFreq(60+C.SEMI[d]); }
function tutPlay(d){ const ac=C.getAC(); if(ac) C.playMelody('piano',tutFreq(d),ac.currentTime+.05,1.2,.3); }
function tutSetNote(d){ const n=$('tutNote'); n.textContent=C.SOLFEGE[d]; n.style.setProperty('--c',C.DEG_COLOR[d]); }
function tutStep(){
  const bar=$('tutBar'); $('tutHint').className=''; $('tutHint').textContent='';
  $('tutReplay').classList.remove('hidden');
  if(tut.i<7){
    const d=TUT_ORDER[tut.i]; tut.target=d; G.setTutorial(d); tutSetNote(d);
    $('tutStep').textContent='新手教學 '+(tut.i+1)+' / 7';
    $('tutText').innerHTML=TUT_TEXT[d]+'<br><span style="color:var(--text-dim);font-weight:500;font-size:12px">'+C.SOLFEGE[d]+' = '+TUT_NAME[d]+'光　(下方按鈕閃爍處)</span>';
    setTimeout(()=>{ if(tut&&tut.target===d) tutPlay(d); },380);
  } else if(tut.i===7){
    tut.target=0; tut.seq=1; G.setTutorial(0);
    $('tutStep').textContent='畢業小測驗';
    $('tutNote').textContent='Do→Si'; $('tutNote').style.setProperty('--c','#ffc93c');
    $('tutText').innerHTML='把七個音<b>由低到高</b>彈一遍<br>Do Re Mi Fa Sol La Si';
    $('tutReplay').classList.add('hidden'); tut.next=1; tutKeyHint();
  } else {
    G.setTutorial(0); tut.target=0;
    $('tutStep').textContent='完成！';
    $('tutNote').textContent='★'; $('tutNote').style.setProperty('--c','#ffc93c');
    $('tutText').innerHTML='你已經學會七個音！<br>按住 <b>♯ / ♭</b> 可以升降半音<br>(標準、極限難度會用到)';
    $('tutReplay').classList.add('hidden'); lsSet('chromaTutDone','1');
    $('tutHint').className='ok'; $('tutHint').textContent='隨時都能回到這裡自由彈奏';
    $('tutSkip').textContent='選歌去';
    C.sfxFanfare(true);
  }
}
function tutKeyHint(){ if(tut&&tut.i===7){ $('tutHint').className=''; $('tutHint').textContent='下一個：'+C.SOLFEGE[tut.next]+'（'+TUT_NAME[tut.next]+'光）'; } }
function startTutorial(){
  C.ensureAudio(); hideAll(); S.screen='tutorial'; S.paused=false; G.releaseAll();
  tut={i:0,target:0,next:1,busy:false}; $('tutSkip').textContent='跳過'; $('tutBar').classList.remove('hidden'); tutStep();
}
function endTutorial(){
  if(!tut) return; tut=null; G.setTutorial(0); $('tutBar').classList.add('hidden'); showMenu();
}
G.hooks.onFreeNote=(deg,acc)=>{
  if(!tut||tut.busy||S.screen!=='tutorial') return;
  const hint=$('tutHint');
  if(tut.i<7){
    if(acc!==0){ hint.className='bad'; hint.textContent='先不用升降音，鬆開 ♯ / ♭ 再試一次'; void hint.offsetWidth; return; }
    if(deg===tut.target){
      tut.busy=true; G.tutorialHit(); hint.className='ok'; hint.textContent='答對了！ '+C.SOLFEGE[deg]+' = '+TUT_NAME[deg]+'光';
      setTimeout(()=>{ if(!tut) return; tut.i++; tut.busy=false; tutStep(); },750);
    } else { hint.className='bad'; hint.textContent='這是 '+C.SOLFEGE[deg]+'（'+TUT_NAME[deg]+'光），要找的是 '+C.SOLFEGE[tut.target]+'，看閃爍的按鈕'; void hint.offsetWidth; }
  } else if(tut.i===7){
    if(acc!==0) return;
    if(deg===tut.next){ tut.next++; if(tut.next>7){ tut.busy=true; G.tutorialHit(); setTimeout(()=>{ if(!tut) return; tut.i++; tut.busy=false; tutStep(); },600); } else tutKeyHint(); }
    else { hint.className='bad'; hint.textContent='下一個是 '+C.SOLFEGE[tut.next]+'（'+TUT_NAME[tut.next]+'光），從頭再來也可以'; if(deg===1) tut.next=2; }
  }
};
$('tutReplay').onclick=()=>{ if(tut&&tut.target) tutPlay(tut.target); };
$('tutSkip').onclick=()=>{ C.sfxClick(); lsSet('chromaTutDone','1'); endTutorial(); };
document.addEventListener('chroma:togglepause',()=>{ if(tut) endTutorial(); });
$('tutBtn').onclick=()=>{ C.sfxClick(); startTutorial(); };
$('howBtn').onclick=()=>{ C.sfxClick(); show('howScreen'); };
$('howClose').onclick=()=>{ C.sfxClick(); lsSet('chromaSeen','1'); if(!lsGet('chromaTutDone','')) startTutorial(); else show('menu'); };
if(!lsGet('chromaSeen','')) show('howScreen');

/* latency calibration */
function updateCal(){ $('calVal').textContent=(G.S.userOffset>0?'+':'')+G.S.userOffset; }
$('calBtn').onclick=e=>{
  const r=e.currentTarget.getBoundingClientRect(); const d=(e.clientX<r.left+r.width/2)?-10:10;
  G.setUserOffset(Math.max(-200,Math.min(200,G.S.userOffset+d))); updateCal(); C.sfxClick();
};
updateCal();

/* mute */
C.setMuted(lsGet('chromaMuted','0')==='1');
$('muteBtn').onclick=()=>{ C.ensureAudio(); C.setMuted(!C.isMuted()); };

/* ---------- pause ---------- */
let pausedAt=0;
function setPaused(on){
  if(on){
    if(S.screen!=='play'||S.paused) return;
    S.paused=true; pausedAt=C.clockNow(); G.releaseAll(); show('pauseScreen');
    const ac=C.getAC(); if(ac){ try{ ac.suspend(); }catch(e){} }
  } else {
    if(!S.paused) return;
    S.paused=false; hideAll(); G.resumeFix(pausedAt);
    const ac=C.getAC(); if(ac){ try{ ac.resume(); }catch(e){} }
  }
}
$('pauseBtn').onclick=()=>{ C.sfxClick(); setPaused(true); };
$('resumeBtn').onclick=()=>{ setPaused(false); };
$('restartBtn').onclick=()=>{ const ac=C.getAC(); if(ac) try{ ac.resume(); }catch(e){}; S.paused=false; hideAll(); G.startSong(S.song,S.diffKey); };
$('quitBtn').onclick=()=>{ showMenu(); };
document.addEventListener('chroma:togglepause',()=>setPaused(!S.paused));
document.addEventListener('visibilitychange',()=>{ if(document.hidden) setPaused(true); });
window.addEventListener('pagehide',()=>setPaused(true));

/* ---------- result + leaderboard ---------- */
let dbNs=null;
const dbReady=(async()=>{ try{ if(window.claude&&window.claude.use) dbNs=await window.claude.use('db'); }catch(e){ dbNs=null; } return dbNs; })();
const col=id=>dbNs?dbNs.collection('lb_'+id):null;
async function fetchTop(id){
  const c=col(id); if(!c) return null;
  try{
    const snap=await c.orderBy('score','desc').limit(50).get();
    const docs=snap.docs?snap.docs:snap;
    return Array.from(docs).map(d=>Object.assign({id:d.id},d.data));
  }catch(e){ console.error('lb fetch',e); return null; }
}
async function trim(id){
  const c=col(id); if(!c) return;
  try{
    const snap=await c.orderBy('score','desc').limit(200).get(); const docs=Array.from(snap.docs?snap.docs:snap);
    for(const d of docs.slice(50)){ try{ await c.doc(d.id).delete(); }catch(e){} }
  }catch(e){}
}
function fillList(el,entries,meName){
  el.innerHTML='';
  if(!entries){ el.innerHTML='<li style="justify-content:center">排行榜暫時無法使用</li>'; return; }
  if(!entries.length){ el.innerHTML='<li style="justify-content:center">還沒有成績，搶頭香！</li>'; return; }
  entries.forEach((e,i)=>{
    const li=document.createElement('li'); if(meName&&e.name===meName&&e.mine) li.className='me';
    li.innerHTML=`<span class="rank">#${i+1}</span><span class="nm">${escapeHtml(e.name||'???')} <small style="color:var(--text-dim)">${escapeHtml(e.diff||'')}${e.grade?' '+escapeHtml(e.grade):''}</small></span><span class="sc">${Math.round(e.score)}</span>`;
    el.appendChild(li);
  });
}
let introDone=false;
function playIntro(cb){
  const w=$('introWrap'), v=$('introVid'); if(introDone||!w||!v){ cb(); return; }
  introDone=true; let fin=false;
  const end=()=>{ if(fin) return; fin=true; w.classList.remove('on'); try{ v.pause(); }catch(e){} cb(); };
  w.classList.add('on'); w.onclick=end; v.onended=end; v.onerror=end; setTimeout(end,8500);
  const pr=v.play(); if(pr&&pr.catch) pr.catch(end);
}
let lastResult=null;
const GRADE_COLOR={S:'#ffb238',A:'#45e0a8',B:'#4d9fff',C:'#9aa4c0',D:'#ff5468'};
document.addEventListener('chroma:finish',async ev=>{
  const r=ev.detail; lastResult=r; G.releaseAll();
  hideAll(); show('resultScreen');
  { const rv=$('resVid'); if(rv){ if(r.ok){ rv.classList.add('on'); const q=rv.play(); if(q&&q.catch) q.catch(()=>{}); } else { rv.classList.remove('on'); try{ rv.pause(); }catch(e){} } } }
  $('resTitle').textContent=r.ok?(r.fc?'FULL COMBO！':'任務完成'):'地球護盾崩潰';
  $('grade').textContent=r.ok?r.grade:'D'; $('grade').classList.remove('stamp'); void $('grade').offsetWidth; $('grade').classList.add('stamp'); setTimeout(()=>{ try{ C.sfxCrash&&C.sfxCrash(); }catch(e){} },300); $('grade').style.color=GRADE_COLOR[r.ok?r.grade:'D'];
  $('finalScore').textContent=r.score;
  $('resSong').textContent=`${r.song.name}・${DIFFS[r.diffKey].name}${(S.speed||1)!==1?'・'+S.speed+'x':''}・準確度 ${Math.round(r.acc*100)}%`;
  const c=r.counts;
  $('resStats').innerHTML=[['PERFECT',c.perfect],['GREAT',c.great],['GOOD',c.good],['MISS',c.miss],['WRONG',c.wrong],['MAX COMBO',r.maxCombo]]
    .map(([k,v])=>`<div><span>${k}</span>${v}</div>`).join('');
  $('nameEntry').classList.add('hidden'); $('lbListGo').classList.add('hidden'); $('qualifyMsg').textContent='';
  // personal best
  const key=bestKey(r.song.id,r.diffKey); let prev=null; try{ prev=JSON.parse(lsGet(key,'null')); }catch(e){}
  if(r.ok&&(!prev||r.score>prev.score)){ lsSet(key,JSON.stringify({score:r.score,grade:r.grade})); $('qualifyMsg').textContent='個人新紀錄！'; }
  if(!r.ok||r.song.def.custom||r.score<=0) return;
  await dbReady;
  if(!dbNs) return;
  const entries=await fetchTop(r.song.id);
  if(!entries) return;
  const qualifies=entries.length<50||r.score>entries[entries.length-1].score;
  if(qualifies){ $('qualifyMsg').textContent+=(prev&&r.score<=prev.score?'':' ')+'擠進前 50 名，留下名字：'; $('nameEntry').classList.remove('hidden'); }
  else { $('lbListGo').classList.remove('hidden'); fillList($('lbListGo'),entries); }
});
$('submitBtn').onclick=async ()=>{
  const r=lastResult; if(!r) return;
  let name=($('nameInput').value||'').trim().slice(0,10)||'匿名玩家';
  const c=col(r.song.id); if(!c){ $('qualifyMsg').textContent='排行榜暫時無法使用'; return; }
  $('nameEntry').querySelectorAll('button,input').forEach(x=>x.disabled=true);
  try{
    await c.add({name,score:r.score,grade:r.grade,diff:DIFFS[r.diffKey].name+((S.speed||1)!==1?' '+S.speed+'x':''),acc:Math.round(r.acc*100),ts:Date.now()});
    await trim(r.song.id);
    const entries=await fetchTop(r.song.id);
    $('qualifyMsg').textContent='成績已送出！'; $('nameEntry').classList.add('hidden');
    $('lbListGo').classList.remove('hidden'); fillList($('lbListGo'),entries);
  }catch(e){
    console.error(e); $('qualifyMsg').textContent='送出失敗，請稍後再試';
    $('nameEntry').querySelectorAll('button,input').forEach(x=>x.disabled=false);
  }
};
$('againBtn').onclick=()=>{ C.sfxClick(); hideAll(); G.startSong(lastResult.song,lastResult.diffKey); };
$('menuBtn').onclick=()=>{ C.sfxClick(); showMenu(); };

/* leaderboard screen */
function fillSongSelect(){
  const sel=$('lbSong'); sel.innerHTML='';
  C.getSongs().filter(s=>!s.def.custom).forEach(s=>{ const o=document.createElement('option'); o.value=s.id; o.textContent=`${STYLES.find(x=>x.id===s.style).name}｜${s.name}`; sel.appendChild(o); });
}
async function loadLb(){
  const list=$('lbList'); list.innerHTML='<li style="justify-content:center">載入中…</li>';
  await dbReady; fillList(list,await fetchTop($('lbSong').value));
}
$('lbBtn').onclick=()=>{ C.sfxClick(); fillSongSelect(); if(S.song&&!S.song.def.custom) $('lbSong').value=S.song.id; show('lbScreen'); loadLb(); };
$('lbSong').onchange=loadLb;
$('lbClose').onclick=()=>{ C.sfxClick(); show('menu'); };

/* ---------- custom songs ---------- */
function saveCustom(){
  const msg=$('customMsg');
  let obj; try{ obj=JSON.parse($('customText').value); }catch(e){ msg.textContent='JSON 格式錯誤：'+e.message; return; }
  const arr=Array.isArray(obj)?obj:[obj]; const cur=C.loadCustomDefs().filter(d=>!arr.some(a=>a&&a.id===d.id));
  const added=[];
  for(const d of arr){
    try{
      if(!d||!d.id||!d.name||!d.notes) throw new Error('缺少 id / name / notes');
      const def={id:'c_'+String(d.id).replace(/[^\w]/g,'').slice(0,20),name:String(d.name).slice(0,20),style:d.style,bpm:Math.max(50,Math.min(200,+d.bpm||100)),bpb:+d.bpb===3?3:4,repeat:Math.max(1,Math.min(3,+d.repeat||1)),notes:String(d.notes),chords:String(d.chords||'C'),tail:d.tail?String(d.tail):'',tailChords:d.tailChords?String(d.tailChords):'C',tag:'自訂'};
      C.buildSong(def); added.push(def);
    }catch(e){ msg.textContent='歌曲「'+(d&&d.name||'?')+'」無法使用：'+e.message; return; }
  }
  lsSet('chromaCustom',JSON.stringify(cur.concat(added)));
  C.rebuildSongs(); curStyle='custom'; lsSet('chromaStyle','custom'); renderTabs(); renderSongs();
  msg.textContent='已儲存 '+added.length+' 首。'; $('customText').value='';
}

/* ---------- friendly notation input (簡譜) ---------- */
const SIMP_CHORDS={C:[1,3,5],F:[4,6,1],G:[5,7,2],Am:[6,1,3],Dm:[2,4,6],Em:[3,5,7]};
function normNotes(s){
  s=String(s).replace(/[\uFF10-\uFF17]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFF10+48))
    .replace(/[\uFF0D\u2014\u2013\u30FC\u2015]/g,'-').replace(/\uFF03/g,'#').replace(/[\u2019\u2032\uFF07]/g,"'")
    .replace(/[\uFF0C\u3001\u3002\uFF1B\uFF5C\u00B7]/g,' ').replace(/\u266F/g,'#').replace(/\u266D/g,'b');
  return s.split(/[\s|]+/).filter(Boolean).map(t=>{ const m=/^([0-7]{2,})([',_.\-]*)$/.exec(t); if(!m) return t; const d=m[1].split(''); d[d.length-1]+=m[2]; return d.join(' '); }).join(' ');
}
function autoChords(notesStr,bpb){
  const p=C.parseNotes(notesStr,bpb), bars=Math.max(1,Math.ceil(p.total/bpb-1e-6)), out=[];
  for(let b=0;b<bars;b++){
    let best='C',bs=-1;
    for(const name in SIMP_CHORDS){
      let sc=0; for(const n of p.notes){ if(n.beat>=b*bpb-1e-6&&n.beat<(b+1)*bpb-1e-6){ const w=(n.beat-b*bpb<.01?2:1)*n.dur; if(SIMP_CHORDS[name].includes(n.deg)) sc+=w; } }
      if(sc>bs+1e-6){ bs=sc; best=name; }
    }
    out.push(best);
  }
  return out.join(' ');
}
function simpDef(){
  const name=$('simpName').value.trim().slice(0,12)||'我的歌';
  const notes=normNotes($('simpNotes').value);
  if(!notes) throw new Error('請先輸入簡譜');
  const bpm=Math.max(50,Math.min(200,+$('simpBpm').value||100));
  const chords=autoChords(notes,4);
  const def={id:'c_'+Date.now().toString(36),name,style:$('simpStyle').value||'pop',bpm,bpb:4,repeat:1,notes,chords,tail:'',tailChords:'C',tag:'我的歌'};
  const sg=C.buildSong(def); if(sg.notes.length<2) throw new Error('至少要有 2 個音');
  return {def,sg};
}
function renderSimpList(){
  const ul=$('simpList'); ul.innerHTML='';
  C.loadCustomDefs().forEach(d=>{
    const li=document.createElement('li'); li.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0';
    li.innerHTML=`<span class="note-small">${escapeHtml(d.name)}</span>`;
    const del=document.createElement('button'); del.className='btn secondary small'; del.textContent='刪除';
    del.onclick=()=>{ lsSet('chromaCustom',JSON.stringify(C.loadCustomDefs().filter(x=>x.id!==d.id))); C.rebuildSongs(); renderSimpList(); renderSongs(); };
    li.appendChild(del); ul.appendChild(li);
  });
}
(function(){
  const sel=$('simpStyle'); STYLES.forEach(s=>{ const o=document.createElement('option'); o.value=s.id; o.textContent='風格：'+s.name; sel.appendChild(o); }); sel.value='pop';
  $('simpEx').onclick=()=>{ C.sfxClick(); $('simpName').value='小星星'; $('simpNotes').value="1 1 5 5 6 6 5- | 4 4 3 3 2 2 1- | 5 5 4 4 3 3 2- | 5 5 4 4 3 3 2- | 1 1 5 5 6 6 5- | 4 4 3 3 2 2 1-"; $('simpBpm').value=100; $('customMsg').textContent='範例已放入，按「試聽」或「存成歌曲」。'; };
  $('simpPlay').onclick=()=>{
    C.ensureAudio(); const msg=$('customMsg');
    try{
      const {sg}=simpDef(); const ac=C.getAC(); if(!ac){ msg.textContent='瀏覽器還沒開啟聲音，請再按一次。'; return; }
      const spb=60/sg.bpm, t0=ac.currentTime+.12;
      sg.notes.filter(n=>n.beat<24).forEach(n=>C.playMelody('piano',C.midiFreq(60+12*n.oct+C.SEMI[n.deg]+n.acc),t0+n.beat*spb,Math.max(.25,n.dur*spb),.34));
      msg.textContent='試聽中（最多聽前 24 拍）…共 '+sg.notes.length+' 個音。';
    }catch(e){ msg.textContent=e.message; }
  };
  $('simpSave').onclick=()=>{
    C.sfxClick(); const msg=$('customMsg');
    try{
      const {def}=simpDef(); const cur=C.loadCustomDefs();
      if(cur.length>=30) throw new Error('最多存 30 首，請先刪除幾首');
      lsSet('chromaCustom',JSON.stringify(cur.concat([def]))); C.rebuildSongs();
      curStyle='custom'; lsSet('chromaStyle','custom'); renderTabs(); renderSongs(); renderSimpList();
      msg.textContent='已存好「'+def.name+'」！到「自訂」分頁就能玩。'; $('simpName').value=''; $('simpNotes').value='';
    }catch(e){ msg.textContent=e.message; }
  };
})();
$('customSave').onclick=()=>{ C.sfxClick(); saveCustom(); };
$('customClear').onclick=()=>{ lsSet('chromaCustom','[]'); C.rebuildSongs(); renderSongs(); $('customMsg').textContent='已清除。'; };
$('customClose').onclick=()=>{ C.sfxClick(); show('menu'); };

window.__UI={showMenu,setPaused};
})();
