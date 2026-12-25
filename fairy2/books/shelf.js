// 童話勇者2 的書櫃：選第幾冊。每一冊各自存檔（fairy2.b1～b6），換書會重新載入
function bookShelf(first){
  const old=document.getElementById('eShelf');if(old)old.remove();
  const root=document.createElement('div');root.id='eShelf';
  root.style.cssText='position:fixed;inset:0;z-index:160;overflow:auto;background:linear-gradient(#3b2116,#5a3422);color:#fff3dc;padding:16px 12px 28px;box-sizing:border-box';
  const starOf=n=>{try{return (JSON.parse(localStorage.getItem('fairy2.b'+n)||'{}').stars||[]).reduce((a,b)=>a+(b|0),0);}catch(e){return 0;}};
  const card=n=>{const b=BOOKS[n],st=b.ok?starOf(n):0;
    return `<button ${b.ok?`data-b="${n}"`:'disabled'} style="position:relative;text-align:left;border-radius:8px 14px 14px 8px;border:0;border-left:14px solid #0004;background:${b.cv?`linear-gradient(#0000 44%,${b.c}e0 68%,${b.c}),url(${b.cv}) top/cover`:b.c};display:flex;flex-direction:column;justify-content:flex-end;aspect-ratio:2/3;color:#fff;padding:14px 12px 12px;box-shadow:0 8px 0 #2a150c,0 12px 18px #0007;opacity:${b.ok?1:.55};text-shadow:0 1px 3px #0009"><span style="font-size:14px;font-weight:700;opacity:.95">${b.n}</span><b style="display:block;font-size:20px;line-height:1.35;margin:6px 0 8px">${b.t}</b><span style="display:block;font-size:14px">${b.g}</span><span style="display:block;font-size:13px;margin-top:8px;font-weight:700">${b.ok?(st?`★ ${st}`:b.s):'還沒寫好'}</span>${!first&&n===BOOK?'<span style="position:absolute;right:10px;top:12px;font-size:13px;font-weight:700;background:#fff;color:#7a3a1a;border-radius:10px;padding:2px 8px;text-shadow:none">翻開中</span>':''}</button>`;};
  root.innerHTML=`<div style="max-width:760px;margin:0 auto"><h1 style="font-size:30px;text-align:center;margin:6px 0 4px">童話勇者2</h1><p style="text-align:center;margin:0 0 16px;font-size:16px;line-height:1.6">無知獸撕破了《知識之書》，六冊的書頁飛進不同的故事裡。<br>要從哪一冊開始？</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:20px 14px">${[1,2,3,4,5,6].map(card).join('')}</div>${first?'':'<div style="text-align:center;margin-top:26px"><button id="shX" style="background:#b8a58a">關閉</button></div>'}</div>`;
  document.body.appendChild(root);
  root.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{const n=+e.dataset.b;if(n===BOOK){try{localStorage.setItem('fairy2.book',n);}catch(x){}root.remove();return;}
    try{store();localStorage.setItem('fairy2.book',n);}catch(x){}window.__freeze=1;location.href=location.pathname;});
  const x=root.querySelector('#shX');if(x)x.onclick=()=>root.remove();
}
if(!BOOK0)bookShelf(1);
