/* 插圖素材接線：博士、島民、器材、顯微鏡視野、礦物與化石標本、會考塔、培育中心。作者：辛巴王 */
(function(){
'use strict';
var me=document.currentScript,BASE=me?me.src.replace(/[^\/]*$/,''):'';
function EN(){return window.SCI_LANG==='en'}
function T(a){return EN()?a[1]:a[0]}
function src(n){return BASE+'art/'+n+'.webp?v=1'}
function img(n,cls){var i=document.createElement('img');i.src=src(n);i.alt='';i.className=cls;i.decoding='async';i.loading='lazy';return i}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
var $=function(i){return document.getElementById(i)};

var css=el('style');css.textContent=
'.art-mr{display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px;align-items:start}'+
'.art-mr>img{width:56px;height:56px;object-fit:contain;object-position:bottom;border-radius:16px;background:rgba(127,166,196,.16)}'+
'.art-mr>div{display:grid;grid-template-columns:auto 1fr;gap:8px;align-content:start}'+
'.myths .myth.art-on{display:flex;flex-direction:column;gap:10px}'+
'.qhead .qdoc img{width:64px;height:72px;object-fit:contain}.qhead .qdoc.art-doc{width:64px;height:72px;background:none;padding:0;box-shadow:none}'+
'.art-eq{display:inline-flex;gap:4px;margin-left:8px;vertical-align:middle}.art-eq img{width:30px;height:30px;object-fit:contain}'+
'.art-gal{margin-top:14px}.art-gal h4{margin:0 0 4px;font-size:15px}.art-gal>p{margin:0 0 8px;font-size:12px;opacity:.7}'+
'.art-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}'+
'.art-it{border:0;padding:8px;border-radius:14px;background:rgba(127,127,127,.09);text-align:left;font:inherit;color:inherit;cursor:pointer;display:flex;flex-direction:column;gap:4px}'+
'.art-it img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}.art-it b{font-size:14px}.art-it span{font-size:12.5px;line-height:1.55}'+
'.art-it.ms img{border-radius:50%}.art-it:focus-visible{outline:3px solid #e2774a}'+
'#artBig{position:fixed;inset:0;z-index:9800;background:rgba(15,20,26,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;gap:12px;color:#fffaf3;text-align:center}'+
'#artBig img{max-width:min(560px,100%);max-height:62vh;border-radius:18px}#artBig b{font-size:20px}#artBig span{font-size:15px;line-height:1.7;max-width:520px}'+
'.toast .art-cheer{height:72px;width:auto;vertical-align:middle;margin-left:6px}'+
'.ml-say.ml-good .art-cheer{display:block;height:110px;margin:6px auto 0}'+
'.art-tower{position:relative;width:108px;margin:0 auto 4px}.art-tower img{display:block;width:100%}'+
'.art-tower span{position:absolute;left:34%;width:32%;top:58.5%;height:8.5%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:8.5px;color:#5a2f6a;white-space:nowrap}'+
'.art-sad{display:block;height:120px;margin:0 auto 6px}'+
'.art-hatch{display:block;height:170px;max-width:100%;object-fit:contain;margin:0 auto 10px}';
document.head.appendChild(css);

/* 點圖放大 */
function big(n,name,note){var m=el('div');m.id='artBig';m.setAttribute('role','dialog');m.appendChild(img(n,''));m.appendChild(el('b','',name));m.appendChild(el('span','',note));
  m.appendChild(el('span','',T(['（點一下關閉）','(tap to close)'])));
  var k=function(e){if(e.key==='Escape'){e.stopPropagation();off()}},off=function(){m.remove();removeEventListener('keydown',k,true)};
  m.onclick=function(e){e.stopPropagation();off()};addEventListener('keydown',k,true);document.body.appendChild(m)}
function gallery(title,hint,list,cls){var g=el('div','art-gal');g.appendChild(el('h4','',T(title)));g.appendChild(el('p','',T(hint)));
  var box=el('div','art-grid');list.forEach(function(d){var b=el('button','art-it '+(cls||''));b.type='button';b.appendChild(img(d[0],''));
    b.appendChild(el('b','',T(d[1])));b.appendChild(el('span','',T(d[2])));b.onclick=function(){big(d[0],T(d[1]),T(d[2]))};box.appendChild(b)});
  g.appendChild(box);return g}

var SLIDES=[
 ['ms-cheek',['口腔皮膜細胞','Cheek lining cells'],['亞甲藍液染色。扁平、形狀不規則，有細胞核，沒有細胞壁和葉綠體。','Stained with methylene blue. Flat and irregular, with a nucleus; no cell wall or chloroplasts.']],
 ['ms-stoma',['葉的下表皮','Leaf lower epidermis'],['表皮細胞像拼圖。兩個保衛細胞圍成氣孔，保衛細胞有葉綠體。','Jigsaw-shaped cells. Two guard cells form each stoma; guard cells have chloroplasts.']],
 ['ms-para',['草履蟲','Paramecium'],['單細胞生物，靠纖毛游動；伸縮泡能排出多餘的水分。','A single-celled organism that swims with cilia; contractile vacuoles pump out excess water.']],
 ['ms-elodea',['水蘊草葉片','Waterweed leaf'],['植物細胞，看得到細胞壁和許多綠色的葉綠體。','Plant cells with cell walls and many green chloroplasts.']]];
var MINERALS=[
 ['sp-quartz',['石英','Quartz'],['硬度 7，玻璃光澤，常長成六角柱狀晶體。','Hardness 7, glassy lustre, often hexagonal prisms.']],
 ['sp-feldspar',['正長石','Orthoclase'],['長石的一種，常呈肉紅色，硬度約 6。','A feldspar, often flesh-pink, hardness about 6.']],
 ['sp-mica',['雲母','Mica'],['可以一片一片剝成薄片。','Splits into thin sheets.']],
 ['sp-calcite',['方解石','Calcite'],['硬度 3，滴稀鹽酸會冒泡。','Hardness 3; fizzes with dilute hydrochloric acid.']],
 ['sp-graphite',['石墨','Graphite'],['由碳組成，很軟，在紙上一劃就留下黑痕，能導電。','Made of carbon; very soft, leaves a black mark on paper and conducts electricity.']],
 ['sp-pyrite',['黃鐵礦','Pyrite'],['外表金黃，條痕卻是黑綠色；常見立方體晶體。','Looks golden but has a greenish-black streak; often cubic crystals.']]];
var F={
 tri:['sp-trilobite',['三葉蟲','Trilobite'],['古生代的海洋生物。','Sea animal of the Paleozoic Era.']],
 amm:['sp-ammonite',['菊石','Ammonite'],['中生代代表性的海洋生物。','Typical sea animal of the Mesozoic Era.']],
 foot:['sp-footprint',['恐龍足跡','Dinosaur footprint'],['中生代。腳印是生物活動留下的生痕化石。','Mesozoic. A trace fossil left by animal activity.']],
 leaf:['sp-leaf',['葉片化石','Leaf fossil'],['保存植物葉脈的印痕，可推測附近有陸地。','Keeps the leaf veins; suggests land nearby.']],
 coral:['sp-coral',['珊瑚化石','Coral fossil'],['造礁珊瑚表示當時是溫暖、清澈的淺海。','Reef corals point to a warm, clear, shallow sea.']],
 fish:['sp-fish',['魚化石','Fish fossil'],['表示這裡曾經有水域。','Shows there was once water here.']]};
var HINT=[['點一下圖片可以放大（示意圖）','Tap a picture to enlarge (illustrations)'],['點一下圖片可以放大（示意圖）','Tap a picture to enlarge (illustrations)']];
function unit(){try{return (typeof UNITS!=='undefined'&&typeof current!=='undefined'&&current>=0)?UNITS[current]:null}catch(e){return null}}

/* 建築卡：島民說迷思、博士講正解；器材圖示；標本圖鑑 */
var EQ=[['beaker',/燒杯|beaker/i],['flask',/錐形瓶|flask/i],['tubes',/試管|test tube/i],['lamp',/酒精燈|加熱|burner|heat/i],['cylinder',/量筒|cylinder/i],['thermo',/溫度|temperature/i],['scale',/天平|質量|balance|\bmass\b/i],['dropper',/滴管|滴入|滴加|dropper/i],['ph',/pH|酸鹼|試紙|litmus/i]];
function myths(){var box=$('cMyths');if(!box)return;var k=0,c=0;try{c=current}catch(e){}
  [].forEach.call(box.querySelectorAll('.myth:not(.art-on)'),function(m){var n=[].slice.call(m.children);if(n.length!==4){return}m.classList.add('art-on');
    [[n[0],n[1],'kid'+(((c*3+k)%8+8)%8+1)],[n[2],n[3],'doc-point']].forEach(function(p){var r=el('div','art-mr'),d=el('div');d.appendChild(p[0]);d.appendChild(p[1]);r.appendChild(img(p[2],''));r.appendChild(d);m.appendChild(r)});k++})}
function card(){var u=unit(),lab=$('cLab');myths();if(!lab)return;var sec=lab.parentNode;
  [].forEach.call(document.querySelectorAll('#card .art-eq,#card .art-gal'),function(e){e.remove()});
  var h=sec.querySelector('h3'),txt=lab.textContent,hit=EQ.filter(function(q){return q[1].test(txt)}).slice(0,3);
  if(h&&hit.length){var s=el('span','art-eq');s.setAttribute('aria-hidden','true');hit.forEach(function(q){s.appendChild(img('eq-'+q[0],''))});h.appendChild(s)}
  if(lab.querySelector('[class*="ml-"]'))sec.appendChild(gallery(['換玻片看看','More slides to observe'],HINT[0],SLIDES,'ms'));
  if(!u)return;var t=(u.title||'')+(u.short||''),isl='';try{isl=ISLAND}catch(e){}
  var list=null;
  if(isl==='F'&&/礦物/.test(t))list=[['礦物標本櫃','Mineral cabinet'],MINERALS];
  else if(/指相|古環境/.test(t))list=[['指相化石標本','Fossils that tell the environment'],[F.coral,F.leaf,F.fish]];
  else if(/標準化石|地質年代/.test(t))list=[['不同年代的化石','Fossils from different eras'],[F.tri,F.amm,F.foot]];
  else if(/化石/.test(t))list=[['化石標本櫃','Fossil cabinet'],[F.tri,F.amm,F.foot,F.leaf,F.coral,F.fish]];
  if(list){var pts=$('cPts');if(pts)pts.parentNode.appendChild(gallery(list[0],HINT[0],list[1]))}}

var pend=0;function later(fn){clearTimeout(pend);pend=setTimeout(fn,60)}
function watch(node,fn,deep){if(node)new MutationObserver(fn).observe(node,{childList:true,subtree:!!deep})}
function start(){
  watch($('cPts'),function(){later(card)});
  var q=document.querySelector('#quest .qdoc');if(q){q.textContent='';q.classList.add('art-doc');q.appendChild(img('doc-think',''))}
  var toast=$('toast');watch(toast,function(){if(toast.querySelector('.tstamp')&&!toast.querySelector('.art-cheer'))toast.appendChild(img('doc-cheer','art-cheer'))});
  var lab=$('cLab');watch(lab,function(){var g=lab.querySelector('.ml-say.ml-good');if(g&&!g.querySelector('.art-cheer'))g.appendChild(img('doc-good','art-cheer'))},true);
  var nb=$('nurseryBody');if(nb){var h=img('hatchery','art-hatch');h.loading='eager';nb.parentNode.insertBefore(h,nb)}
  /* 會考塔視窗是第一次打開才建立的 */
  var seen=null;new MutationObserver(function(){var r=$('capRoot');if(!r||r===seen)return;seen=r;watch(r,function(){tower(r)},true);tower(r)}).observe(document.body,{childList:true})}
function tower(r){var tw=r.querySelector('.tw');
  if(tw){if(!tw.parentNode.querySelector('.art-tower')){var d=el('div','art-tower');d.appendChild(img('tower',''));d.appendChild(el('span','',T(['會考塔','CAP'])));tw.parentNode.insertBefore(d,tw)}return}
  var ey=r.querySelector('.ey');if(ey&&/^(會考塔|CAP Tower)$/.test(ey.textContent.trim())&&!r.querySelector('.art-sad')&&!r.querySelector('.art-tower')&&/沒有|no /i.test(ey.parentNode.textContent))ey.parentNode.insertBefore(img('doc-sad','art-sad'),ey)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
