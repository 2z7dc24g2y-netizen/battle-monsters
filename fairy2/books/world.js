// 童話勇者2：六冊的世界連在一起。中心是「小紅帽村」（第一冊和第六冊共用的地圖）
// 村子四邊停著燕子（第二冊）、飛毯（第三冊）、白鴨船（第四冊）、筋斗雲（第五冊），南邊的木橋通往第六冊
// 各冊的交通工具都多一個「回小紅帽村」。要搬位置改 PORT 就好
(function(){
const PORT={2:[1,36,'燕子','b_perch',1.75,'坐穩囉！要飛去花園與動物國嗎？'],3:[16,36,'飛毯','c_carpet',1.35,'（捲起一個角，指著遠方的沙漠。）'],4:[7,36,'白鴨船','d_duck',1.5,'呱！（要坐船去格林魔法廚房嗎？）'],5:[16,33,'筋斗雲','x_nimbus',1.25,'（金色的雲輕輕晃了一下：要去找孫悟空嗎？）']};   // x,y,名字,圖,高度,台詞；人從正下方（y+1）上車
const homeBook=()=>localStorage.getItem('fairy2.b6')&&bookOpen(6)?6:1;
/* 換冊：n＝目的地，at＝到村子的哪一格，home＝從哪一冊回村子 */
window.bookGo=(n,at,home)=>{if(window.__freeze)return;try{store();}catch(e){}
 try{if(at){const k='fairy2.b'+n,o=JSON.parse(localStorage.getItem(k)||'null');if(o){o.pos=at;localStorage.setItem(k,JSON.stringify(o));}}
  localStorage.setItem('fairy2.book',n);sessionStorage.setItem('fairy2.fly',JSON.stringify({n,home:home||0}));}catch(e){}
 window.__freeze=1;talking=true;try{SFX.win();}catch(e){}bookFly(n,home);
 const all=/[?&]all=1/.test(location.search);setTimeout(()=>{location.href=location.pathname+(all?'?all=1':'');},1500);};
/* 到達：直接進到地圖，不用再按「開始冒險」；第一次翻開的書先看封面 */
try{const f=JSON.parse(sessionStorage.getItem('fairy2.fly')||'null');sessionStorage.removeItem('fairy2.fly');if(f){const e=$('eFly');setTimeout(()=>{try{if(save.seen&&!inWorld)showWorld();}catch(x){}},60);setTimeout(()=>{if(e){e.style.opacity=0;setTimeout(()=>e.remove(),650);}},1100);}}catch(e){}
if(X7){ /* 各冊的交通工具：選單最後多一個「回小紅帽村」 */
 const home=()=>{const n=homeBook(),p=PORT[BOOK];bookGo(n,[p[0],p[1]+1],BOOK);};
 const f0=J9DI.x_nimbus,f=()=>{const s0=say;say=function(L,c,d){say=s0;const C=c&&c.length?c.slice():[['先不要']];C.splice(C.length-1,0,['回小紅帽村',home]);return s0(L,C,d);};try{f0();}finally{say=s0;}};
 for(const k of ['x_nimbus','b_perch','c_carpet','d_duck'])if(J9DI[k]===f0)J9DI[k]=f;
 window.bookHome=home;return;}
/* ---------- 小紅帽村 ---------- */
for(const n in PORT){const [,,,a,h]=PORT[n],i=new Image();i.src=`art/${a}.webp`;PICS['port_'+n]={h,src:i.src,img:i};}
const P0_=Object.keys(PORT).map(Number);
{const o0=objects;objects=function(){const o=o0();if(mz||room)return o;for(const n of P0_){const [x,y,nm]=PORT[n];o.push({kind:'walker',port:n,name:bookOpen(n)?nm+'・'+BOOKS[n].n:nm+'（還不能坐）',art:'port_'+n,x,y,ox:x,oy:y,dx:x,dy:y,n:900+n,hue:0,say:['……']});}return o;};}
{const s0=j9Solid;j9Solid=function(x,y){return !mz&&!room&&P0_.some(n=>PORT[n][0]===x&&PORT[n][1]===y)||s0(x,y);};}
{const i0=interact;interact=function(o){if(!o||!o.port)return i0(o);const n=o.port,b=BOOKS[n],p=PORT[n];
 if(!bookOpen(n))return say([['小紅帽',`這是「${p[2]}」，可以載大家去${b.n}《${b.t}》。`],['系統',`還不能出發。先完成${BOOKS[n-1].n}《${BOOKS[n-1].t}》。`]]);
 say([[p[2],p[5]]],[[`出發去${b.n}`,()=>bookGo(n)],['先不要']]);};}
/* 南邊的木橋：第一冊時走上去，就到第六冊的日本 */
if(BOOK===1){const m0=j9BrMsg;j9BrMsg=function(t){return J9BR[t]===0?(bookOpen(6)?'橋的另一邊，飄來櫻花的味道！':'橋的另一邊是第六冊的日本童話。先完成第五冊《西遊記》，橋才會通。'):m0(t);};
 const s0=say;say=function(L,c,d){if(!c&&L&&L.length===1&&L[0][1]==='橋的另一邊，飄來櫻花的味道！')return s0(L,[['過橋去第六冊',()=>bookGo(6,[13,43])],['先不要']]);return s0(L,c,d);};}
})();
