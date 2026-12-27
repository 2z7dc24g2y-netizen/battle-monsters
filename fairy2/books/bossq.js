// 童話勇者2：魔王關怎麼出題（老師 2026-12-27 決定）。
// 魔王關（goal:'kill'）先出會考改編題，出完才出其他題；答對過的會考題也會再考。小兵關照舊隨機。
// 第六冊的最終魔王（鬼王→無知獸）出一到六冊的會考改編題，六冊輪流出，題目第一次進那一關時才下載。
(function(){
let ALL=null,busyL=null;
const FIN=()=>BOOK===6&&!!LV&&LV.kind==='oniking',ON=()=>!!LV&&LV.goal==='kill';
const SRC=[[2,'b2',5],[3,'b3',6],[4,'b4',6],[5,'x7',7]];
// bk 第幾冊、d 附圖的資料夾
const tag=(L,bk,d)=>L.filter(x=>x.s).map(x=>({...x,bk,d,j:1}));
const near=()=>[...tag(window.B1Q||[],1,'books/b1'),...tag((window.B6Q||[]).flat(),6,'books/b6')];
const load=()=>busyL||(busyL=Promise.all(SRC.flatMap(([bk,d,n])=>Array.from({length:n},(_,i)=>fetch(`${d}/c${i+1}.json`,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(L=>tag(L,bk,d))))).then(R=>{ALL=[...near(),...R.flat()];if(FIN())deck=[];}).catch(()=>{busyL=null;}));
const seen=x=>(save.qdone||{})[x.q]?1:0,mix=L=>shuffle([...L]).sort((a,b)=>seen(a)-seen(b));   // 還沒答對過的先出
// 六冊輪流：每六題剛好各一冊，順序打散
const turn=L=>{const g={};for(const x of mix(L))(g[x.bk]=g[x.bk]||[]).push(x);const o=[];for(let i=0;Object.values(g).some(a=>a[i]);i++)o.push(...shuffle(Object.values(g).map(a=>a[i]).filter(Boolean)));return o;};
window.BOSSQ={
 on:ON,final:FIN,all:()=>ALL,load,
 pool:()=>FIN()?(ALL||near()):battlePool(),
 // 排好的題目；openQuiz 從最後面一題一題拿
 deck(){if(FIN())return turn(ALL||near()).reverse();const p=battlePool(),e=p.filter(x=>x.s);return [...mix(e),...mix(p.filter(x=>!x.s))].reverse();}
};
const s0=startLevel;startLevel=function(){const r=s0.apply(this,arguments);if(FIN()&&!ALL)load();return r;};
})();
