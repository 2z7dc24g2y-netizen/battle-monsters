// 童話勇者2 的書櫃：選第幾冊。first＝第一次選書（有開場故事、沒有關閉鈕）；從「換一本」打開時，「關閉」固定貼在畫面底，手機橫拿放右上角。每一冊各自存檔（fairy2.b1～b6），換書會重新載入。前一冊看完結局才能翻下一冊（bookDone、bookOpen 在 index.html 開頭）
function bookShelf(first){
  const old=document.getElementById('eShelf');if(old)old.remove();
  const root=document.createElement('div');root.id='eShelf';
  root.style.cssText=`position:fixed;inset:0;z-index:160;overflow:auto;background:linear-gradient(#3b2116,#5a3422);color:#fff3dc;padding:16px 12px ${first?28:10}px;box-sizing:border-box`;
  const starOf=n=>{try{return (JSON.parse(localStorage.getItem('fairy2.b'+n)||'{}').stars||[]).reduce((a,b)=>a+(b|0),0);}catch(e){return 0;}};
  const card=n=>{const b=BOOKS[n],op=b.ok&&(bookOpen(n)||(!first&&n===BOOK)),st=op?starOf(n):0;
    return `<button ${op?`data-b="${n}"`:'disabled'} style="position:relative;text-align:left;border-radius:8px 14px 14px 8px;border:0;border-left:14px solid #0004;background:${b.cv?`linear-gradient(#0000 44%,${b.c}e0 68%,${b.c}),url(${b.cv}) top/cover`:b.c};display:flex;flex-direction:column;justify-content:flex-end;aspect-ratio:2/3;color:#fff;padding:14px 12px 12px;box-shadow:0 8px 0 #2a150c,0 12px 18px #0007;${op?'':'filter:grayscale(.75) brightness(.62);'}text-shadow:0 1px 3px #0009"><span style="font-size:14px;font-weight:700;opacity:.95">${b.n}</span><b style="display:block;font-size:20px;line-height:1.35;margin:6px 0 8px">${b.t}</b><span style="display:block;font-size:14px">${b.g}</span><span style="display:block;font-size:13px;margin-top:8px;font-weight:700">${!op?`完成第${'一二三四五六'[n-2]}冊就能翻開`:bookDone(n)?`全部完成！★ ${st}`:st?`★ ${st}`:b.s}</span>${op?'':'<span style="position:absolute;left:0;right:0;top:22%;text-align:center;font-size:44px;text-shadow:none">🔒</span>'}${!first&&n===BOOK?'<span style="position:absolute;right:10px;top:12px;font-size:13px;font-weight:700;background:#fff;color:#7a3a1a;border-radius:10px;padding:2px 8px;text-shadow:none">翻開中</span>':''}</button>`;};
  root.innerHTML=`<div style="max-width:760px;margin:0 auto"><h1 style="font-size:30px;text-align:center;margin:6px 0 2px">童話勇者<svg class="plus" viewBox="0 0 40 40" role="img" aria-label="加"><defs><linearGradient id="plS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6b0"/><stop offset=".5" stop-color="#ffd23c"/><stop offset="1" stop-color="#f29a12"/></linearGradient></defs><path d="M15 4h10v11h11v10H25v11H15V25H4V15h11z" fill="url(#plS)" stroke="#7a2e12" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/></svg></h1>${first?`<p style="text-align:center;margin:0 0 10px;font-size:16px;font-weight:700">唸作「童話勇者加」：加分、加油、加血！</p><p style="text-align:center;margin:0 0 16px;font-size:16px;line-height:1.6">無知獸撕破了《知識之書》，六冊的書頁飛進不同的故事裡。<br>從第一冊開始，一冊一冊把書頁找回來吧！</p>`:'<p style="text-align:center;margin:0 0 12px;font-size:16px">想翻開哪一冊？每一冊的進度都會留著。</p>'}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:20px 14px">${[1,2,3,4,5,6].map(card).join('')}</div>${first?'':'<style>#shBar{position:sticky;bottom:0;z-index:2;text-align:center;margin-top:16px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));pointer-events:none}#shX{pointer-events:auto;min-width:200px;min-height:44px;background:#fff8e8;color:#8a5a34;box-shadow:0 3px 0 #d8bd92,0 4px 16px 4px #2a150caa}@media (orientation:landscape) and (max-height:500px){#shBar{position:fixed;top:12px;right:calc(14px + env(safe-area-inset-right,0px));bottom:auto;margin:0;padding:0}#shX{min-width:84px}}</style><div id="shBar"><button id="shX">關閉</button></div>'}</div>`;
  document.body.appendChild(root);
  root.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{const n=+e.dataset.b;if(n===BOOK){try{localStorage.setItem('fairy2.book',n);}catch(x){}root.remove();return;}
    try{store();localStorage.setItem('fairy2.book',n);}catch(x){}window.__freeze=1;location.href=location.pathname;});
  const x=root.querySelector('#shX');if(x)x.onclick=()=>root.remove();
}
if(!BOOK0)bookShelf(1);
// 看完這一冊的結局，等對話和動畫都結束，問要不要翻開下一冊（只問一次，之後在「換一本」可以翻）
if(BOOK<6){let ok=0;setInterval(()=>{try{
  const vis=id=>{const e=document.getElementById(id);return e&&getComputedStyle(e).display!=='none';};
  if(!bookDone(BOOK)||save.quest.nextBk||!inWorld||talking||document.hidden||document.getElementById('j9em')||document.getElementById('eShelf')||['eFin','eMod','eHb','eQuiz','eStory'].some(vis)){ok=0;return;}
  if(++ok<3)return;
  save.quest.nextBk=1;store();const n=BOOK+1,b=BOOKS[n];
  say([['系統',`恭喜！${BOOKS[BOOK].n}《${BOOKS[BOOK].t}》完成了！`],['系統',`${b.n}《${b.t}》（${b.g}）解鎖了！以後從小紅帽村也可以${n<6?'搭「'+['','','燕子','飛毯','白鴨船','筋斗雲'][n]+'」':'走南邊的橋'}過去。`]],
   [[`翻開${b.n}`,()=>bookGo(n)],['我還想在這裡逛逛']]);
}catch(e){}},1000);}
