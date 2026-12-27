// 童話勇者2：載入畫面什麼時候收掉（畫面本身在 index.html 的 #eLd）
// 只等「主角附近、一進去就看得到」的圖，遠的邊走邊載。平板已經存過圖時，幾乎一閃就過。
// 等超過 3 秒會出現「先進去玩」；最多等 12 秒，圖沒到齊也放行，所以不會卡住。
(function(){
const L=window.LD;if(!L||!L.on)return;const t0=Date.now();L.set(45);
const need=()=>{const s=new Set();
 if(inWorld){for(const o of objects())if(o.art&&PICS[o.art]&&Math.abs(o.x-P0.x)+Math.abs(o.y-P0.y)<=18)s.add(o.art);for(const k in PICS)if(k.startsWith('tx_'))s.add(k);}
 try{s.add('fire');}catch(e){}return [...s];};
const k=setInterval(()=>{if(!L.on)return clearInterval(k);const w=Date.now()-t0;let ok=0,n=1;
 try{const a=need();n=a.length||1;ok=a.filter(x=>{const i=PICS[x]&&PICS[x].img;return !i||i.complete;}).length;}catch(e){ok=n=1;}   // complete 也包含「抓不到圖」，缺圖不會卡
 L.set(45+55*ok/n);if(w>3000)document.getElementById('ldGo').classList.add('on');
 if((ok>=n&&w>120)||w>12000){clearInterval(k);L.off();}},100);
})();
