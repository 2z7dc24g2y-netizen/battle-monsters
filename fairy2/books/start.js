// 童話勇者2：①開始前選難度（之後在冒險手冊、擺陣型、戰鬥結束時都能改）②第一冊 1-1 的擺陣型教學
(function(){
const css=document.createElement('style');css.textContent=`
.sov{position:fixed;inset:0;z-index:70;background:#2a1830cc;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:14px;color:#4a3428}
.sov .bx{margin:auto;width:min(94vw,420px);background:#fff8e8;border-radius:18px;padding:16px;font-size:17px;line-height:1.5}
.sov h2{margin:0 0 4px;font-size:23px;color:#c4432a}.sov p{margin:4px 0 10px}
.dfc{display:block;width:100%;text-align:left;margin:0 0 9px;padding:11px 14px;border-radius:14px;background:#fff;color:#4a3428;box-shadow:0 3px 0 #e2c9a0;font-size:16px;line-height:1.45;font-weight:500}
.dfc b{font-size:20px}.dfc[aria-pressed=true]{background:#ffe08a;box-shadow:0 3px 0 #d8a520}
.sov .ok{display:block;width:100%;min-height:50px;font-size:20px;margin-top:4px}
.sov .ok:disabled{opacity:.45}
.dfr{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:5px 0;font-size:15px}
.dfr button{min-height:38px;padding:4px 11px;font-size:16px;font-weight:700;background:#efe3c8;color:#4a3428;box-shadow:none}
.dfr button[aria-pressed=true]{background:#ffb300}
.pg{display:grid;grid-template-columns:46px repeat(3,1fr);gap:5px;margin:8px 0}
.pg div{display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700}
.pg button{height:74px;padding:0;border-radius:12px;background:#cfe3ff;box-shadow:inset 0 0 0 2px #7fb0f0;display:flex;align-items:center;justify-content:center;color:#4a3428}
.pg button.on{background:#ffe08a;box-shadow:inset 0 0 0 4px #ffb300}
.pg img{height:66px;max-width:96%;object-fit:contain;pointer-events:none}
.pg .en{height:52px;background:#f6d3cc;border-radius:12px}.pg .en img{height:46px}
.pk{margin:0;padding:0;list-style:none}.pk li{padding:3px 0 3px 28px;position:relative}
.pk li::before{content:'';position:absolute;left:2px;top:7px;width:17px;height:17px;border-radius:50%;border:2px solid #b89a70;box-sizing:border-box}
.pk li.y{color:#2f7d3a;font-weight:700}.pk li.y::before{background:#3fa34d;border-color:#3fa34d}
#eDeploy .tb{background:#fff3b0;border:2px solid #f2b705;border-radius:12px;padding:7px 10px;margin-bottom:7px;font-size:17px;display:flex;gap:8px;align-items:center}
#eDeploy .tb span{flex:1}#eDeploy .tb button{flex:none;font-size:14px;min-height:34px;background:#fff;color:#8a5a34;box-shadow:0 2px 0 #d8bd92}`;
document.head.appendChild(css);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
const box=()=>{const o=el('div','sov'),b=el('div','bx');o.appendChild(b);document.body.appendChild(o);return [o,b];};

/* ---------- 難度 ---------- */
const TXT=['敵人強度適中，適合第一次玩。打贏多半掉一般裝備，偶爾有稀有裝備。','敵人體力多四成、攻擊高兩成五。金幣多三成，常掉稀有裝備，傳說裝備也變多。','敵人體力多九成、攻擊高五成。金幣多六成，最容易掉傳說裝備，而且只有這裡會掉史詩裝備。'];
const KEY='fairy2.diff';
if(save.diff===undefined){try{const d=+localStorage.getItem(KEY);save.diff=d===1||d===2?d:0;}catch(e){save.diff=0;}}
const locked=()=>started&&!over&&!inWorld;
window.setDiff=i=>{if(locked())return false;save.diff=i;try{localStorage.setItem(KEY,i);}catch(e){}store();try{SFX.step();}catch(e){}
 if(deploying)for(const u of units)if(u.side==='E')u.hp=st(u).hp;return true;};
window.DFPICK=next=>{let d=save.diff|0;const [o,b]=box();b.append(el('h2','','選擇難度'),el('p','','越難，領到的寶物越好。隨時都能在冒險手冊裡更改。'));
 const L=DN.map((n,i)=>{const c=el('button','dfc');c.append(el('b','',n),el('br'),document.createTextNode(TXT[i]));c.onclick=()=>{d=i;mark();try{SFX.step();}catch(e){}};b.append(c);return c;}),mark=()=>L.forEach((c,i)=>c.setAttribute('aria-pressed',i===d));mark();
 const ok=el('button','ok','開始冒險');ok.onclick=()=>{setDiff(d);save.dfPick=1;store();o.remove();next();};b.append(ok);};
const chips=(label,after)=>{const r=el('div','dfr');r.append(el('span','',label));DN.forEach((n,i)=>{const b=el('button','',n);b.setAttribute('aria-pressed',i===(save.diff|0));b.onclick=()=>{if(setDiff(i)){[...r.querySelectorAll('button')].forEach((x,j)=>x.setAttribute('aria-pressed',i===j));after&&after();}};r.append(b);});return r;};
/* 戰鬥結束：直接改下一場的難度 */
{const f0=finish;finish=function(win){const r=f0(win);if(!LV.brawl&&!LV.net){const g=$('eGot');let d=$('eDf');if(d)d.remove();d=chips(win?'下一場難度':'太難嗎？可以改難度');d.id='eDf';d.style.justifyContent='center';g.after(d);}else{const d=$('eDf');if(d)d.remove();}return r;};}

/* ---------- 擺陣型 ---------- */
/* 沒有夥伴的關卡直接開打；有兩個人以上就先擺陣型 */
const team=()=>LV.h||[];
window.needDeploy=()=>!LV.brawl&&!LV.net&&!LV.maze&&!mz&&(teach()||team().length>1&&team().every(h=>h[2]>=ZONE));
const teach=()=>BOOK===1&&lv===0&&!save.tutDone&&!cleared(0)&&!mz;
let step=0,home='';
/* 小練習：把三個人擺到對的位置 */
window.FORMATION=done=>{const P=[['earth','小豬'],['fire','小紅帽'],['hunter','獵人']],pos=[[0,2],[2,0],[1,0]];let s=0;   // pos：[欄,列]，列 0 是前排
 const [o,b]=box(),img=k=>{const i=el('img');i.src=(PICS[k]||PICS.fire).src;i.alt='';return i;};
 b.append(el('h2','','怎麼擺陣型'),el('p','','點一位夥伴，再點藍色格子，換他站的位置。三個條件都亮綠燈就完成。'));
 const g=el('div','pg'),k=el('ul','pk'),ok=el('button','ok','還差一點'),tip=el('p','','敵人身邊只要有我們兩個人，就叫「夾擊」，傷害多 20%。');
 const T=['小豬最耐打，站最前面擋住敵人','獵人射得遠，站最後面','每個人旁邊都有夥伴：這叫「並肩」，受傷少 20%。離太遠是「落單」，受傷多 25%'];
 const near=(a,c)=>Math.abs(a[0]-c[0])+Math.abs(a[1]-c[1])===1;
 const draw=()=>{g.textContent='';g.append(el('div','','敵人'));for(let i=0;i<3;i++){const e=el('div','en');if(i!==1||1)e.append(img(['mush','ink','mush'][i]));g.append(e);}
  for(let y=0;y<3;y++){g.append(el('div','',['前排','中排','後排'][y]));for(let x=0;x<3;x++){const n=pos.findIndex(p=>p[0]===x&&p[1]===y),c=el('button',n>=0&&n===s?'on':'');c.setAttribute('aria-label',(n>=0?P[n][1]:'空格')+'，'+['前排','中排','後排'][y]);if(n>=0)c.append(img(P[n][0]));c.onclick=()=>{if(n>=0)s=n;else pos[s]=[x,y];try{SFX.step();}catch(e){}draw();};g.append(c);}}
  const Y=[pos[0][1]<pos[1][1]&&pos[0][1]<pos[2][1],pos[2][1]>pos[0][1]&&pos[2][1]>pos[1][1],pos.every((a,i)=>pos.some((c,j)=>i!==j&&near(a,c)))];
  k.textContent='';T.forEach((t,i)=>k.append(el('li',Y[i]?'y':'',t)));const all=Y.every(Boolean);ok.disabled=!all;if(all&&ok.textContent!=='學會了！'){try{SFX.win();}catch(e){}}ok.textContent=all?'學會了！':'還差一點';};
 ok.onclick=()=>{o.remove();done&&done();};const x=el('button','ok','先跳過');x.style.cssText='background:#efe3c8;color:#4a3428;box-shadow:none;font-size:16px;min-height:42px';x.onclick=()=>{o.remove();done&&done();};
 b.append(g,k,tip,ok,x);draw();};
{const s0=showDeploy;showDeploy=function(){s0();const b=$('eDeploy'),t=teach();
 if(t){const me=units[0].x+','+units[0].y;if(!step){step=1;home=me;}
  if(step===1&&me!==home){step=2;setTimeout(()=>deploying&&FORMATION(()=>{step=3;if(deploying)showDeploy();}),450);}
  const w=el('div','tb');w.append(el('span','',step<3?'開打前可以先擺陣型。點一格藍色格子，換小紅帽站的位置。':'陣型擺好了，按「開戰」！以後有夥伴一起出發，也是這樣擺。'));const x=el('button','','跳過教學');x.onclick=()=>{save.tutDone=1;store();showDeploy();};w.append(x);b.prepend(w);
  // 教學時只留必要的按鈕，讓戰場露出來
  for(const e of [...b.children])if(e!==w&&!e.contains($('dGo')))e.style.display='none';
  for(const n of [...b.childNodes])if(n.nodeType===3)n.remove();
  if(step===3)$('dGo').classList.add('tp');return;}
 const go=$('dGo').parentNode;go.before(chips('難度'));
 if(!t){const h=el('button','off','怎麼擺？');h.onclick=()=>FORMATION();$('dAuto').parentNode.append(h);}};}
{const s0=startLevel;startLevel=function(...a){step=0;return s0.apply(this,a);};}
})();
