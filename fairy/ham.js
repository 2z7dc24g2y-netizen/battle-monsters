// 倉鼠取出籠子（《童話勇者大戰無知獸》fairy/ham.js 和《童話勇者2》fairy2/books/ham.js 內容要一模一樣，密碼才能互通）。取出＝得到一串密碼，倉鼠的時間停住；貼上密碼＝放回籠子，從那一刻接著養。
(function(){
if(typeof hamRender!=='function')return;
const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ';   // 不用 I L O U，才不會和 1、0、V 看錯
const crc=b=>{let c=0x5a3;for(let i=0;i<b.length;i+=5){c=(c*33+parseInt(b.slice(i,i+5).padEnd(5,'0'),2)+7)&0x7fff;}return c;};
const pack=H=>{const now=hamNow(),B=(v,n)=>Math.max(0,Math.min(2**n-1,Math.round(v))).toString(2).padStart(n,'0'),nm=[...H.name].join('').slice(0,6);
 let b=B(1,3)+B(Math.random()*2**24-1,24)+B((now-H.born)/3600000,15)+B(H.life||900,11)+['food','water','clean','mood','health'].map(k=>B(Math.max(k==='health'?2:0,H[k])/100*31,5)).join('')+B(H.bond||0,10)+B(nm.length,3);
 for(let i=0;i<nm.length;i++)b+=B(nm.charCodeAt(i),16);while(b.length%5)b+='0';b+=B(crc(b),15);
 return 'HM'+b.match(/.{5}/g).map(x=>AB[parseInt(x,2)]).join('').replace(/(.{4})(?=.)/g,'$1-').replace(/^/,'-');};
const read=t=>{const s=String(t||'').normalize('NFKC').toUpperCase().replace(/[^0-9A-Z]/g,'');if(!s.startsWith('HM'))return null;const c=s.slice(2).replace(/O/g,'0').replace(/[IL]/g,'1').replace(/U/g,'V');
 let b='';for(const x of c){const i=AB.indexOf(x);if(i<0)return null;b+=i.toString(2).padStart(5,'0');}if(b.length<110)return null;const d=b.slice(0,-15);if(crc(d)!==parseInt(b.slice(-15),2))return null;
 let p=0;const R=n=>{const v=parseInt(d.slice(p,p+n),2);p+=n;return v;};if(R(3)!==1)return null;const o={id:R(24),age:R(15)*3600000,life:R(11)};for(const k of ['food','water','clean','mood','health'])o[k]=Math.round(R(5)/31*100);o.bond=R(10);const n=R(3);if(!n||n>6)return null;o.name='';for(let i=0;i<n;i++)o.name+=String.fromCharCode(R(16));return o;};
window.HAMBOX={pack,read};
const box=()=>save.hamBox=save.hamBox||[],used=()=>save.hamUsed=save.hamUsed||[];
// 用過的密碼也記在這台裝置，兩個遊戲一起看，才不會兩邊各放一隻
const UK='hamUsedAll',all=()=>{try{return JSON.parse(localStorage.getItem(UK))||[];}catch(e){return [];}},isUsed=id=>used().includes(id)||all().includes(id),mark=id=>{used().push(id);if(used().length>40)used().shift();try{localStorage.setItem(UK,JSON.stringify([...all(),id].slice(-200)));}catch(e){}};
let ask=0,code='',typed='',copied='';
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=document.createElement('style');css.textContent=`#hamUI .hcode{margin:8px 2px;padding:10px;border:2px dashed #b8893f;border-radius:12px;background:#fffaf0;text-align:center;font-size:15px;line-height:1.6}#hamUI .hcode code{display:block;margin:6px 0;padding:9px 6px;border-radius:8px;background:#3a2a4a;color:#ffe9b0;font:900 18px/1.5 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.5px;word-break:break-word;user-select:all;-webkit-user-select:all}#hamUI .hcode input{margin:6px 0}#hamUI .hcode .hbs{margin-top:6px}`;document.head.appendChild(css);
const r0=hamRender;hamRender=function(playing){r0(playing);const e=hamEl(),H=hamH(),pg=e.querySelector('.hpg');if(!pg||pg.querySelector('.hcode,[data-h=out]'))return;const add=(at,h)=>at.insertAdjacentHTML('beforebegin',h);
 if(H.st==='live'){const at=pg.querySelector('.hhint');
  if(!ask)add(at,'<div class="hbs"><button class="w" data-h="out">取出籠子（好幾天不能來的時候）</button></div>');
  else add(at,`<div class="hcode">要把 <b>${esc(H.name)}</b> 取出籠子嗎？<br>你會拿到一串密碼。取出以後，牠的時間會停住，不會餓，也不會變老。<br>想養的時候，貼上密碼就能放回來。${typeof BOOK==='undefined'?'':'<br>兩個童話勇者的遊戲都能用！'}<div class="hbs"><button class="pri" data-h="outok">取出來</button><button data-h="outno">先不要</button></div></div>`);}
 else if(H.st==='none'){const at=pg.querySelector('.hnpc');let h='';
  if(code)h+=`<div class="hcode">這是 <b>${esc(read(code).name)}</b> 的密碼，請複製起來，貼到備忘錄收好。<code>${code}</code><div class="hbs"><button class="w pri" data-h="cp" data-a="${code}">${copied===code?'已經複製！':'複製密碼'}</button></div></div>`;
  h+=`<div class="hcode"><b>放回倉鼠</b><input id="hamCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="貼上密碼，HM 開頭" value="${esc(typed)}"><div class="hbs"><button class="w pri" data-h="in">放回籠子</button></div>${box().filter(o=>o.c!==code&&!isUsed((read(o.c)||{}).id)).map(o=>`<div class="hbs"><button class="w" data-h="cp" data-a="${o.c}">${copied===o.c?'已經複製！':'忘記密碼？複製「'+esc(o.n)+'」的密碼'}</button></div>`).join('')}</div>`;
  at?add(at,h):0;const i=e.querySelector('#hamCode');if(i)i.oninput=()=>{typed=i.value;};}};
const copy=t=>{const old=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(a);a.select();a.setSelectionRange(0,999);let ok=false;try{ok=document.execCommand('copy');}catch(e){}a.remove();return ok;};
 const end=ok=>{copied=ok?t:'';hamMsg=ok?'密碼複製好了，記得貼到備忘錄。':'沒辦法自動複製，請長按密碼，自己選取複製。';hamRender();};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>end(true),()=>end(old()));else end(old());};
const a0=hamAct;hamAct=function(a,arg){const H=hamH();
 if(a==='out'){ask=1;hamRender();hamEl().scrollTop=99999;return;}if(a==='outno'){ask=0;return hamRender();}
 if(a==='cp')return copy(arg);
 if(a==='outok'){ask=0;hamSync();if(H.st!=='live')return hamRender();code=pack(H);copied='';if(!read(code)){hamMsg='密碼做不出來，請再試一次。';code='';return hamRender();}
  box().unshift({c:code,n:H.name});if(box().length>6)box().length=6;save.ham={st:'none',gone:H.gone||[]};hamMenu='';hamNpcK='';hamMore=false;hamMsg=`${H.name}鑽進小紅帽的口袋，睡著了。`;store();SFX.chest();playSnd('ham_squeak');hud();hamRender();e_top();return;}
 if(a==='in'){const i=document.getElementById('hamCode');if(i){typed=i.value;i.blur();}if(H.st!=='none')return hamRender();const o=read(typed);
  if(!o){SFX.no();hamMsg=typed.trim()?'密碼不對。檢查看看有沒有少貼幾個字。':'先貼上密碼喔。';return hamRender();}
  if(isUsed(o.id)){SFX.no();hamMsg='這串密碼已經用過了。每次取出來，都會有一串新的密碼。';return hamRender();}
  const now=hamNow();mark(o.id);save.hamBox=box().filter(b=>(read(b.c)||{}).id!==o.id);
  save.ham={gone:H.gone||[],st:'live',name:o.name,life:o.life,born:now-o.age,last:now,food:o.food,water:o.water,clean:o.clean,mood:o.mood,health:o.health,bond:o.bond,pets:[],wheelAt:0,day:null,cause:'',deadAt:0};
  typed='';code='';hamMsg=`${o.name}睡醒了，伸了一個好大的懶腰！`;hamPose={k:'happy',until:Date.now()+3500};store();SFX.win();playSnd('ham_squeak');hud();hamRender();e_top();return;}
 if(a==='close'||a==='swap'){ask=0;code='';}
 return a0(a,arg);};
const e_top=()=>{hamEl().scrollTop=0;};
})();
