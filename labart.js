/* 動手實驗的插圖接線：畫布用的 LART.d() 與各實驗的器材圖列。作者：辛巴王 */
(function(){
'use strict';
var me=document.currentScript,BASE=me?me.src.replace(/[^\/]*$/,''):'',C={};
function EN(){return window.SCI_LANG==='en'}
function T(a){return EN()?a[1]:a[0]}
function src(n){return BASE+'art/lab-'+n+'.webp?v=1'}
function get(n){var i=C[n];if(!i){i=C[n]=new Image();i.decoding='async';i.src=src(n)}return i}
function ok(n){var i=get(n);return i.complete&&i.naturalWidth>0}
/* 以 (cx, 底邊 by) 對齊、高度 h；給 w 就用指定寬度。圖還沒載到回傳 false，讓原本的向量畫法接手。 */
function d(x,n,cx,by,h,flip,w,a){
  if(!ok(n))return false;var i=C[n];w=w||h*i.naturalWidth/i.naturalHeight;x.save();
  if(a!=null)x.globalAlpha=a;x.translate(cx,by-h);if(flip)x.scale(-1,1);x.drawImage(i,-w/2,0,w,h);x.restore();return true}
function cover(x,n,dx,dy,w,h){if(!ok(n))return false;var i=C[n],s=Math.max(w/i.naturalWidth,h/i.naturalHeight),sw=w/s,sh=h/s;
  x.drawImage(i,(i.naturalWidth-sw)/2+i.naturalWidth*.02,(i.naturalHeight-sh)/2,sw*.96,sh*.96,dx,dy,w,h);return true}

/* 置中、限制在 size×size 內 */
function icon(x,n,cx,cy,size){if(!ok(n))return false;var i=C[n],k=size/Math.max(i.naturalWidth,i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k;x.drawImage(i,cx-w/2,cy-h/2,w,h);return true}
/* 鐵釘生鏽：0 甲、1 乙、2 丙、3 丁。甲、丁隨時間由亮轉鏽。 */
var RUST=['half','boiled','dry','salt'];
function rust(x,k,cx,by,h,r){var n=RUST[k],a=k===0||k===3;
  if(!ok('rust-'+n)||(a&&!ok('rust-'+n+'0')))return false;
  if(!a)return d(x,'rust-'+n,cx,by,h);
  var p=Math.max(0,Math.min(1,r/(k===3?1:.55)));d(x,'rust-'+n+'0',cx,by,h);if(p>0)d(x,'rust-'+n,cx,by,h,false,0,p);return true}

/* 月球表面紋理：疊在畫好的月相上 */
function moontex(x,cx,cy,r){if(!ok('mo-moon'))return;x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();x.globalCompositeOperation='multiply';x.drawImage(C['mo-moon'],cx-r*1.04,cy-r*1.04,r*2.08,r*2.08);x.restore()}

/* 電表：底圖的指針已抹掉，刻度與指針由程式畫 */
function meter(x,cx,cy,kind,val,bad){var n=kind==='A'?'ci-ammeter0':'ci-voltmeter0';if(!ok(n))return false;
  var h=44,i=C[n],w=h*i.naturalWidth/i.naturalHeight,top=cy-h/2-2,px=cx,py=top+h*.64,R=h*.36;
  d(x,n,cx,top+h,h);x.save();x.strokeStyle='#3b302a';x.lineWidth=.8;
  for(var k=0;k<=6;k++){var a=(-48+16*k)*Math.PI/180;x.beginPath();x.moveTo(px+Math.sin(a)*R,py-Math.cos(a)*R);x.lineTo(px+Math.sin(a)*(R+3),py-Math.cos(a)*(R+3));x.stroke()}
  var v=parseFloat(val),f=bad&&/短路/.test(val)?1:(isFinite(v)?v/(kind==='A'?1:6):0),g=(-48+96*Math.max(0,Math.min(1,f)))*Math.PI/180;
  x.strokeStyle=bad?'#d9473b':'#222';x.lineWidth=1.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.sin(g)*(R+1),py-Math.cos(g)*(R+1));x.stroke();
  x.fillStyle=bad?'#d9473b':'#3b302a';x.font='bold 9px sans-serif';x.textAlign='center';x.fillText(kind,px,py-5);
  x.font='bold 11px sans-serif';x.fillStyle='#3b302a';x.fillText(val,cx,top+h+11);x.restore();return true}

/* 毛筆：(bx,by) 是筆尖 */
function brush(x,bx,by){if(!ok('pea-brush'))return false;var i=C['pea-brush'],h=56,w=h*i.naturalWidth/i.naturalHeight;x.drawImage(i,bx-w*.12,by-h*.88,w,h);return true}

/* ---------- DOM 圖片 ---------- */
var css=document.createElement('style');css.textContent=
'.la-strip{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:6px 0 10px}'+
'.la-strip figure{margin:0;flex:1 1 74px;max-width:118px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;border-radius:12px;background:rgba(127,166,196,.12)}'+
'.la-strip img{height:74px;width:100%;object-fit:contain}.la-strip figcaption{font-size:11.5px;line-height:1.35;text-align:center}'+
'.la-state{margin:2px 0 8px;text-align:center}.la-state img{display:inline-block;height:132px;max-width:48%;object-fit:contain;vertical-align:bottom}'+
'.la-state.wide img{height:150px;max-width:100%}.la-state figcaption{font-size:12px;opacity:.8}'+
'.la-thumb{width:56px;height:56px;object-fit:contain;display:block;margin:0 auto 4px}'+
'.la-tide{position:relative;margin:4px 0 8px;border-radius:14px;overflow:hidden;aspect-ratio:720/267}'+
'.la-tide img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.la-tide img+img{transition:opacity .25s}'+
'.la-tide b{position:absolute;right:8px;top:8px;padding:2px 10px;border-radius:99px;background:rgba(255,250,243,.92);color:#2f3e52;font-size:12px}';
document.head.appendChild(css);
function im(n){var i=document.createElement('img');i.src=src(n);i.alt='';i.decoding='async';return i}
function strip(list){var s=document.createElement('div');s.className='la-strip';
  list.forEach(function(q){var f=document.createElement('figure'),c=document.createElement('figcaption');f.appendChild(im(q[0]));c.textContent=T([q[1],q[2]]);f.appendChild(c);s.appendChild(f)});return s}

/* 畫布上方的狀態圖：names 改變時才換 */
function state(cv,names,cap,wide){
  var box=cv.__la;if(!box){box=cv.__la=document.createElement('figure');box.className='la-state'+(wide?' wide':'');cv.parentNode.insertBefore(box,cv)}
  var key=names+'|'+(cap?T(cap):'');if(box.__k===key)return;box.__k=key;box.textContent='';
  names.split(' ').forEach(function(n){box.appendChild(im(n))});
  if(cap){var c=document.createElement('figcaption');c.textContent=T(cap);box.appendChild(c)}}
var PH={ice:['固態：冰','Solid: ice'],mix:['熔化中：冰和水並存（0 °C）','Melting: ice and water (0 °C)'],water:['液態：水','Liquid: water'],boil:['沸騰：水變成水蒸氣','Boiling: water turns to vapour']};
function phase(cv,k){state(cv,'st-'+k,PH[k])}
/* 比熱：三個杯子與目前溫度 */
function temps(cv,a){var box=cv.__lt;if(!box){box=cv.__lt=strip([['sh-water','',''],['sh-sand','',''],['sh-iron','','']]);cv.parentNode.insertBefore(box,cv)}
  [].forEach.call(box.querySelectorAll('figcaption'),function(c,i){var s=T([['水','沙','鐵'][i],['Water','Sand','Iron'][i]])+' '+a[i].toFixed(0)+' ℃';if(c.textContent!==s)c.textContent=s})}
/* 潮汐：漁港高低水位照片交疊 */
function tide(cv,p){var box=cv.__ld;if(!box){box=cv.__ld=document.createElement('div');box.className='la-tide';box.appendChild(im('tide-low'));box.appendChild(im('tide-high'));box.appendChild(document.createElement('b'));cv.parentNode.insertBefore(box,cv)}
  var o=Math.max(0,Math.min(1,(p+.15)/.3)).toFixed(2),t=T(p>.35?['漁港現在：水位高','Harbour now: high water']:p<-.35?['漁港現在：水位低','Harbour now: low water']:['漁港現在：水位中等','Harbour now: mid level']);
  if(box.__o!==o){box.__o=o;box.children[1].style.opacity=o}if(box.__t!==t){box.__t=t;box.children[2].textContent=t}}
function elec(cv,k,strong){var n=strong?'el-on':'el-off',cap=strong?(strong===1?['燈泡微亮（示意圖）','Bulb glows faintly']:['燈泡發亮（示意圖）','Bulb lights up']):['燈泡不亮（示意圖）','Bulb stays off'];
  if(k===3)n+=' el-salt';if(k===1)n+=' el-sugar';state(cv,n,cap)}

/* ---------- 進入實驗時加上器材圖列 ---------- */
var S={
 E0:[['me-ruler','直尺','Ruler'],['me-cyl','量筒','Cylinder'],['me-rock','石頭','Stone'],['me-balance','天平','Balance'],['me-weights','砝碼','Weights'],['me-watch','碼錶','Stopwatch']],
 E7:[['bu-scale','彈簧秤','Spring scale'],['bu-overflow','溢水杯','Overflow can'],['bu-beaker','燒杯','Beaker']],
 E9:[['mv-ticker','打點計時器','Ticker timer'],['mv-cart','滑車','Cart']],
 A8:[['sep-filter','過濾','Filtration'],['sep-evap','蒸發','Evaporation'],['sep-distill','蒸餾','Distillation'],['sep-chroma','層析','Chromatography'],['sep-magnet','磁鐵吸引','Magnet'],['sep-settle','靜置沉澱','Settling']],
 B9:[['ph-funnel','收集氧氣的裝置','Oxygen collector'],['ph-soda','小蘇打','Baking soda'],['ph-lamp','檯燈','Lamp']],
 B10:[['en-starch','澱粉液','Starch'],['en-bath','本氏液要隔水加熱','Benedict: water bath']],
 D9:[['vb-celery','紅墨水中的芹菜','Celery in red ink'],['vb-leaf','葉脈就是維管束','Leaf veins'],['vb-bag','套袋觀察蒸散','Bagged shoot']],
 G5:[['pea-flower','豌豆花','Pea flower'],['pea-pod','豆莢與種子','Pod and seeds'],['pea-bagged','套袋','Bagging']],
 J9:[['nt-burette','滴定管','Burette'],['nt-clear','酚酞：酸性、中性無色','Phenolphthalein: colourless'],['nt-pink','酚酞：鹼性紅色','Pink in base']],
 J10:[['rr-marble','大理石塊','Marble chips'],['rr-powder','大理石粉','Marble powder'],['rr-bottle','稀鹽酸','Dilute HCl'],['rr-flask','錐形瓶','Flask'],['rr-syringe','針筒','Syringe']],
 J11:[['rr-mno2','二氧化錳','Manganese dioxide'],['rr-flask','錐形瓶','Flask']],
 G12:[['pl-moss','蘚苔','Moss'],['pl-fern','蕨類','Fern'],['pl-pine','裸子','Gymnosperm'],['pl-tomato','被子','Angiosperm']],
 G13:[['an-fish','魚類','Fish'],['an-lizard','爬蟲類','Reptile'],['an-sparrow','鳥類','Bird'],['an-rabbit','哺乳類','Mammal'],
  ['an-spider','節肢：蜘蛛','Arthropod: spider'],['an-snail','軟體動物','Mollusc'],['an-worm','環節動物','Annelid'],['an-jelly','刺絲胞動物','Cnidarian']],
 L4:[['fw-snail','福壽螺也吃稻','Apple snails eat rice'],['fw-spider','蜘蛛捕食昆蟲','Spiders eat insects']],
 L7:[['fw-mushroom','菇類：分解者','Mushrooms: decomposers']],
 Q1:[['ci-battery','電池','Battery'],['ci-wires','導線','Wires'],['ci-bulbon','燈泡','Bulb'],['ci-swopen','開關','Switch']]};
/* 卡片上出現這些物品名稱時，加上小圖（不透露分類答案） */
var TH={N2:[[/吸管|傳單|電子發票/,''],[/鋁罐/,'tr-can'],[/紙箱/,'tr-box'],[/衣服送給/,'tr-clothes'],[/寶特瓶/,'tr-bottle'],[/環保杯|食物|廚餘做/,'']],
 N3:[[/^寶特瓶/,'tr-bottle'],[/^鋁罐/,'tr-can'],[/果皮菜葉/,'tr-food'],[/衛生紙/,'tr-tissue'],[/乾電池/,'tr-battery'],[/舊報紙/,''],[/打破的陶瓷/,'']],
 G13:[[/^青蛙$/,'an-frog'],[/^蛇$/,'fw-snake'],[/^蝴蝶$/,'an-butterfly']]};
function thumbs(){var lab=document.getElementById('cLab'),k='';try{k=ISLAND+current}catch(e){return}var t=TH[k];if(!lab||!t)return;
  var w=document.createTreeWalker(lab,4),n,hit=[];while((n=w.nextNode())){var p=n.parentNode,s=n.nodeValue.trim();if(!s||p.__th||p.tagName==='BUTTON')continue;
    for(var i=0;i<t.length;i++)if(t[i][1]&&t[i][0].test(s)&&s.length<22){hit.push([p,t[i][1]]);break}}
  hit.forEach(function(h){h[0].__th=1;var m=im(h[1]);m.className='la-thumb';h[0].insertBefore(m,h[0].firstChild)})}
function add(){var lab=document.getElementById('cLab');if(!lab||lab.querySelector('.la-strip.la-auto'))return;
  var k='';try{k=ISLAND+current}catch(e){return}var l=S[k];if(!l||!lab.firstChild)return;
  var s=strip(l);s.classList.add('la-auto');var p=lab.querySelector(':scope > .lt');lab.insertBefore(s,p?p.nextSibling:lab.firstChild)}
function start(){var lab=document.getElementById('cLab');if(lab){new MutationObserver(add).observe(lab,{childList:true});new MutationObserver(thumbs).observe(lab,{childList:true,subtree:true,characterData:true});add();thumbs()}}
window.LART={d:d,icon:icon,ok:ok,cover:cover,rust:rust,moontex:moontex,meter:meter,brush:brush,state:state,phase:phase,temps:temps,tide:tide,elec:elec,src:src};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
