// 上線前必跑：六冊都打開、走上地圖、開一場戰鬥。先在專案根目錄開 python3 -m http.server 8766
// 用法：node tools/smoke.js [冊號們，預設123456] [寬x高，預設390x699]；截圖在 /tmp/smoke/
const fs=require('fs');let pw;for(const m of ['/opt/npm-tools/node_modules/playwright-core','playwright-core','playwright'])try{pw=require(m);break;}catch(e){}
const [,,bk='123456',sz='390x699']=process.argv,[w,h]=sz.split('x').map(Number);fs.mkdirSync('/tmp/smoke',{recursive:true});
(async()=>{const b=await pw.chromium.launch({executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined,args:['--no-sandbox']});let bad=0;
for(const k of bk){const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage(),E=[];
 p.on('pageerror',e=>E.push(e.message));p.on('response',r=>{if(r.url().includes('localhost')&&r.status()>=400)E.push(r.status()+' '+decodeURI(r.url()));});
 await p.addInitScript(k=>{if(!localStorage.getItem('fairy2.b'+k))localStorage.setItem('fairy2.b'+k,JSON.stringify({x7i:1,ver:8,dfPick:1,stars:[3,3,3,0,0,0],level:12,gold:900,mapv:2,seen:true,tutDone:1,items:{pie:1,eraser:1,glass:1},gear:{},equip:{},chest:{},quest:{mv1:1,mv2:1}}));},k);
 let r={};try{await p.goto('http://localhost:8766/fairy2/index.html?all=1&b='+k);await p.waitForFunction(()=>window.LD&&!LD.on,null,{timeout:60000});await p.waitForTimeout(1500);
 await p.evaluate(()=>{if(!inWorld)showWorld();});await p.waitForTimeout(1500);r.world=await p.evaluate(()=>inWorld);await p.screenshot({path:`/tmp/smoke/b${k}_map.png`});
 await p.evaluate(()=>startLevel(typeof BOOK!=='undefined'&&BOOK===6?25:3));
 for(let i=0;i<20;i++){await p.evaluate(i=>{if(i>3&&deploying)return $('dGo').click();const x=[...document.querySelectorAll('button')].find(b=>/^(跳過$|知道了)/.test(b.textContent.trim())&&b.getClientRects().length);if(x)x.click();else if($('eTalk').style.display==='block')$('eTalk').click();},i);await p.waitForTimeout(250);}
 r.fight=await p.evaluate(()=>started&&units.length>1);await p.screenshot({path:`/tmp/smoke/b${k}_fight.png`});}catch(e){E.push('測試中斷 '+e.message.slice(0,200));}
 const ok=r.world&&r.fight&&!E.length;if(!ok)bad++;console.log(`第${k}冊`,ok?'通過':'失敗',JSON.stringify(r),E.slice(0,5).join(' | '));await c.close();}
await b.close();process.exit(bad?1:0);})();
