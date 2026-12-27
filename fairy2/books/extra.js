// 童話勇者2：清單以外多畫的風景（要在 forest.js 前面載入，樹才會避開）。'冊-島':[[代號,x,y,佔幾格,點了說什麼]]
(function(){
if(!window.X7D||!window.X7K||BOOK<2||BOOK>5)return;
const E={ '2-2':[['b_watermill',12,19,2,[['拇指姑娘','水車轉呀轉，水往下流，輪子就跟著動。'],['小紅帽','都不用付它薪水耶。'],['拇指姑娘','它只收「流水帳」。']]],['b_sbridge',14,12,2,[['醜小鴨','我以前都躲在這座橋下面。'],['小紅帽','現在呢？'],['醜小鴨','現在我站在橋上面。……風景好多了。']]]],
 '2-4':[['b_hwagon',30,22,2,[['小紅帽','好大的馬車！要載去哪裡？'],['搬家老鼠','全家都搬。乳酪先上車，家具再說。'],['系統','馬兒打了一個噴嚏。牠覺得自己拉的都是乳酪。']]]]}[BOOK+'-'+(save.x7i||1)];
if(!E)return;const G=WMAP.map(r=>r.split('')),S=new Set();
for(const [art,x,y,n,L] of E){X7K.setPic(art,X7K.PIC(art),1);X7D.DEC.push({art,x:x+WOX*-1,y,n,w:0,kind:'j9d'});for(let j=0;j<n;j++)for(let i=0;i<n;i++){S.add((x-WOX-i)+','+(y-j));if(G[y-j]&&G[y-j][x-i]!=='~')G[y-j][x-i]='.';}J9DI[art]=()=>say(L);}
WMAP=G.map(r=>r.join(''));VMAP=WMAP.slice();
const s0=j9Solid;j9Solid=(x,y)=>s0(x,y)||(!mz&&!room&&S.has(x+','+y));
})();
