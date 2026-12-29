'use strict';
// ---------- Google 登入與雲端進度（只在自己的網站上可用；沒登入時進度照樣存在這台裝置）
const CL={ok:/github\.io$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname),fb:null,user:null,msg:'',busy:0,p:null,tm:0,run:0,
 cfg:{apiKey:'AIzaSyAcxXJx5I_8EdIbNS7TDlh51iJKui_8W8c',authDomain:'battle-monsters-65ce0.firebaseapp.com',databaseURL:'https://battle-monsters-65ce0-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'battle-monsters-65ce0',storageBucket:'battle-monsters-65ce0.firebasestorage.app',messagingSenderId:'23294350694',appId:'1:23294350694:web:d0392c45ea193c2df1a4a7'}};
// 這台裝置的紀錄：on 是否登入、uid 進度屬於誰、rev 上次同步的版本、dirty 有沒有還沒上傳的進度
let meta={on:0,uid:'',rev:0,dirty:0};try{Object.assign(meta,JSON.parse(localStorage.getItem('boxing-cloud')||'{}'))}catch(e){}
const metaS=()=>{try{localStorage.setItem('boxing-cloud',JSON.stringify(meta))}catch(e){}};
const PREF=['mute','music','soft','tap','vib'];
// 只收看得懂的欄位，壞掉或被改過的資料不會弄壞遊戲
function tidy(o){const s=JSON.parse(JSON.stringify(FRESH));if(!o||typeof o!='object')return null;const n=(v,a,b)=>{v=Math.floor(+v);return v>=a?Math.min(v,b):a},ob=v=>v&&typeof v=='object'?v:{};
 s.coin=n(o.coin,0,999999);s.best=n(o.best,0,9999999);s.run=n(o.run,0,9999);s.tut=o.tut?1:0;s.day=typeof o.day=='string'?o.day.slice(0,12):'';
 for(let i=0;i<FO.length;i++){const v=n(ob(o.star)[i],0,7);if(v)s.star[i]=v;const f=n(ob(o.fail)[i],0,999);if(f)s.fail[i]=f}
 for(let i=0;i<SL.length;i++){const v=n(ob(o.side)[i],0,7);if(v)s.side[i]=v;if(ob(o.fr)[i])s.fr[i]=1}for(let i=0;i<5;i++){const v=n(ob(o.bun)[i],0,999);if(v)s.bun[i]=v}
 for(const k in s.st)s.st[k]=n(ob(o.st)[k],0,MAXL);for(const a of ACH)if(ob(o.ach)[a[0]])s.ach[a[0]]=1;for(const k of['smash','stance','feint'])if(ob(o.seen)[k])s.seen[k]=1;
 const li=(v,m)=>[...new Set([0,...(Array.isArray(v)?v:Object.values(ob(v))).map(Number).filter(x=>Number.isInteger(x)&&x>=0&&x<m)])];s.own=li(o.own,LOOK.length);s.town=li(o.town,TRAIL.length);
 s.look=s.own.includes(o.look)?o.look:0;s.trail=s.town.includes(o.trail)?o.trail:0;if(ULT[o.ult]&&(ULT[o.ult].un<0||s.star[ULT[o.ult].un]&1||s.side[uIx[o.ult]]&1))s.ult=o.ult;return s}
// 兩邊都有進度：每一項都留比較好的
function blend(a,b){a=tidy(a)||tidy({});b=tidy(b)||tidy({});const s=tidy(a);for(const k of['coin','best','run','tut'])s[k]=Math.max(a[k],b[k]);for(let i=0;i<FO.length;i++){const v=(a.star[i]||0)|(b.star[i]||0);if(v)s.star[i]=v}for(let i=0;i<SL.length;i++){const v=(a.side[i]||0)|(b.side[i]||0);if(v)s.side[i]=v}Object.assign(s.fr,b.fr);for(let i=0;i<5;i++){const v=Math.max(a.bun[i]||0,b.bun[i]||0);if(v)s.bun[i]=v}for(const k in s.st)s.st[k]=Math.max(a.st[k],b.st[k]);Object.assign(s.ach,b.ach);Object.assign(s.seen,b.seen);s.own=[...new Set([...a.own,...b.own])];s.town=[...new Set([...a.town,...b.town])];s.day=a.day==dayKey()||b.day==dayKey()?dayKey():a.day||b.day;return s}
const played=o=>o.tut||o.coin||Object.keys(o.star||{}).length>0;
function adopt(o){const keep={};for(const k of PREF)keep[k]=save[k];save={...(tidy(o)||tidy({})),...keep};storeL();dress()}
function redraw(){acctUI();if(scr=='home')menu();if(scr=='set'){const y=$('set').scrollTop;sett();$('set').scrollTop=y}}
function cloudInit(){return CL.p||(CL.p=(async()=>{const U='https://www.gstatic.com/firebasejs/10.14.1/firebase-',[a,au,db]=await Promise.all(['app','auth','database'].map(n=>import(U+n+'.js')));const app=a.initializeApp(CL.cfg,'boxing'),auth=au.getAuth(app);CL.fb={au,db,auth,d:db.getDatabase(app)};
 await new Promise(ok=>{let one=1;au.onAuthStateChanged(auth,u=>{CL.user=u;if(one){one=0;ok()}else redraw()})});return CL.fb})().catch(e=>{CL.p=null;throw e}))}
const why=e=>{const m=(e&&(e.code||e.message)||'')+'';return/permission/i.test(m)?'雲端還沒開放這個遊戲存檔，進度先留在這台裝置。':/popup-closed|cancelled/.test(m)?'已取消登入。':/popup-blocked/.test(m)?'瀏覽器擋住了登入視窗，請允許後再按一次。':/unauthorized-domain|operation-not-supported|disallowed/.test(m)?'這個瀏覽器不能登入。請改用 Safari 或 Chrome 開啟，不要用 LINE 或 FB 裡面的瀏覽器。':/network|timeout|fetch|import/i.test(m)?'連不上網路，進度先留在這台裝置。':'沒有成功（'+m.slice(0,60)+'），請再試一次。'};
const lim=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);
// 上傳和下載都走同一筆交易：雲端比較新就先合併，不會互相蓋掉
async function sync(){if(!CL.user||CL.run)return CL.run;return CL.run=(async()=>{const{db,d}=CL.fb,u=CL.user.uid,ref=db.ref(d,'boxingSaves/'+u);
  if(meta.uid&&meta.uid!=u){try{localStorage.setItem('boxing-v2.'+meta.uid,JSON.stringify(save))}catch(e){}adopt({});meta={on:1,uid:'',rev:0,dirty:0}}
  const snap=await lim(db.get(ref),12000),v=snap.val();let cur=null;try{cur=v&&JSON.parse(v.z)}catch(e){}
  if(!v||meta.dirty||meta.uid!=u){const mine=tidy(save),t0=CL.ed;let out=null;const r=await lim(db.runTransaction(ref,c=>{let m=mine,o=null;if(c){try{o=JSON.parse(c.z)}catch(e){}if(o&&(meta.uid!=u||c.r!=meta.rev))m=blend(mine,o)}out=m;return{r:(c&&c.r||0)+1,t:Date.now(),z:JSON.stringify(m)}}),12000);
   if(!r.committed)throw new Error('timeout');const same=CL.ed==t0;meta={on:1,uid:u,rev:r.snapshot.val().r,dirty:same?0:1};if(JSON.stringify(out)!=JSON.stringify(mine))adopt(same?out:blend(save,out));CL.bad=0}
  else if(v.r!=meta.rev){adopt(cur);meta={on:1,uid:u,rev:v.r,dirty:0};CL.bad=0}
  meta.on=1;metaS();CL.msg='已同步 '+new Date().toTimeString().slice(0,5);redraw()})().catch(e=>{CL.bad=1;CL.msg=why(e);redraw();throw e}).finally(()=>{CL.run=0;if(meta.dirty&&CL.user)later(CL.bad?60000:6000)})}
CL.ed=0;const later=ms=>{clearTimeout(CL.tm);CL.tm=setTimeout(()=>{if(CL.user)sync().catch(()=>{})},ms)};
function cloudMark(){CL.ed++;if(!meta.uid&&!CL.user)return;meta.dirty=1;metaS();if(CL.user)later(2500)}
async function login(){if(CL.busy)return;CL.busy=1;CL.msg='登入中…';redraw();try{const{au,auth}=CL.fb||await cloudInit();if(!CL.user){const r=await au.signInWithPopup(auth,new au.GoogleAuthProvider());CL.user=r.user}meta.on=1;metaS();await sync();toast('登入成功，進度會自動存到雲端')}catch(e){CL.msg=why(e);toast(CL.msg)}CL.busy=0;redraw()}
async function logout(){if(CL.busy)return;CL.busy=1;try{clearTimeout(CL.tm);if(meta.dirty)await sync()}catch(e){}try{await CL.fb.au.signOut(CL.fb.auth)}catch(e){}CL.user=null;meta.on=0;metaS();CL.msg='已登出，進度還留在這台裝置。';CL.busy=0;redraw()}
// 進度碼：在 Claude 版和網站版之間搬進度
const SUM=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const codeOut=()=>{const z=btoa(JSON.stringify(tidy(save)));return'BOX1.'+SUM(z)+'.'+z};
function codeIn(t){const m=/BOX1\.([a-z0-9]+)\.([A-Za-z0-9+/=]+)/.exec(String(t).replace(/\s+/g,''));if(!m||SUM(m[2])!=m[1])return null;try{return tidy(JSON.parse(atob(m[2])))}catch(e){return null}}
const esc=s=>String(s).replace(/[&<>"]/g,x=>'&#'+x.charCodeAt(0)+';');let codeUI='';
function saveBox(){const u=CL.user,b=(id,t,k='d')=>`<button class="go ${k} c" id="${id}" ${CL.busy?'disabled':''}>${t}</button>`;
 return`<div class="box" style="background:var(--pan);display:grid;gap:10px"><h3>進度保存</h3>${CL.ok?(u?`<div class="ln"><b style="background:#127a48">已登入</b>${esc(u.email||u.displayName||'Google 帳號')}</div>`:`<div class="ln" style="display:block">用 Google 登入，進度會自動存到雲端，換手機也能接著玩。</div>`)+(CL.msg?`<div class="ln">${esc(CL.msg)}</div>`:'')+(u?`<div class="r3" style="grid-template-columns:1fr 1fr">${b('cSync','立刻同步')}${b('cOut','登出')}</div>`:b('cIn','用 Google 帳號登入','b')):'<div class="ln" style="display:block">這個版本的進度存在這台裝置。想用 Google 登入，請到網站版；用進度碼就能把進度搬過去。</div>'}
 <div class="r3" style="grid-template-columns:1fr 1fr">${b('cGet','複製進度碼')}${b('cPut','貼上進度碼')}</div>${codeUI=='get'?`<textarea id="cTx" rows="4" readonly aria-label="進度碼">${codeOut()}</textarea><div class="ln" id="cNote">長按全選，複製這串碼。</div>`:codeUI=='put'?`<textarea id="cTx" rows="4" aria-label="貼上進度碼" placeholder="把進度碼貼在這裡"></textarea>${b('cGo','合併進度','y')}<div class="ln">兩邊都有進度時，每一項會留比較好的。</div>`:''}</div>`}
function saveBind(){const on=(i,f)=>{const e=$(i);if(e)e.onclick=()=>{sfx.ui();f()}},re=()=>redraw();
 on('cIn',login);on('cOut',logout);on('cSync',()=>{meta.dirty=1;CL.msg='同步中…';redraw();sync().catch(()=>{})});
 on('cGet',()=>{codeUI=codeUI=='get'?'':'get';re();const t=$('cTx');if(t){t.focus();t.select();try{navigator.clipboard.writeText(t.value).then(()=>{const n=$('cNote');if(n)n.textContent='已經複製，到另一邊貼上就好。'},()=>{})}catch(e){}}});
 on('cPut',()=>{codeUI=codeUI=='put'?'':'put';re();const t=$('cTx');t&&t.focus()});
 on('cGo',()=>{const o=codeIn($('cTx').value);if(!o){sfx.no();toast('這串進度碼不完整，請重新複製一次');return}adopt(blend(save,o));store();codeUI='';sfx.star(2);toast('進度搬好了！');re()});if(CL.ok&&!CL.user)cloudInit().catch(()=>{})}
function acctUI(){const e=$('acct');if(!e)return;e.hidden=!CL.ok;e.classList.toggle('in',!!CL.user);e.lastElementChild.textContent=CL.user?(meta.dirty||meta.uid!=CL.user.uid?'還沒同步':'已存雲端'):'登入存進度'}
$('acct').onclick=()=>{sfx.ui();wipe=0;sett()};
addEventListener('online',()=>meta.dirty&&later(500));document.addEventListener('visibilitychange',()=>{if(!CL.user)return;if(document.hidden){if(meta.dirty){clearTimeout(CL.tm);sync().catch(()=>{})}}else if(scr=='home')sync().catch(()=>{})});
acctUI();if(CL.ok&&meta.on)cloudInit().then(()=>{if(CL.user)return sync();CL.msg='登入已過期，請重新登入。';redraw()}).catch(e=>{CL.msg=why(e);redraw()});
