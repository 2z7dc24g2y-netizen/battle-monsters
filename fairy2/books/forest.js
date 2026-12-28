// 童話勇者2：巨大花朵森林。最後載入，所以知道全部人物、房子、攤位、田地、花藥的位置，種的時候會避開，不會蓋住他們。
// 哪座島要種，就寫在 SET（冊-島）。每一棵的圖和大小存在 window.X7TK（"x,y" → {k:圖, w:寬（格）, r:高÷寬}），index.html 畫樹時會先看這裡。
(function(){
if(!X7||!window.X7K||!window.X7D)return;
const N=save.x7i||1,OX=-WOX;
/* 還沒有正式圖的樹，先借用畫好的樹；正式圖加進 X7HAVE 以後會自動換回來 */
const AL={d_pine:'tree_s',d_oak:'tree',d_shroom:'b_mushA',d_apl:'tree_apple',d_cottontree:'tree',d_birch:'tree_f',d_fern:'b_daisy',d_snowpine:'tree_s',x_bamboo:'tree_s',x_willow:'tree',x_taohua:'j_sakura',x_maple:'tree_f',x_banana:'x_pinecn',c_olive:'c_fig',c_bush:'c_cactus',b_roset:'j_sakura'},A=k=>AL[k]&&!X7K.HAVE.includes(k)?AL[k]:k,
/* 細膩的圖畫大一點才看得清楚：正式圖裝進來以後，寬度再乘這個倍數 */
 BIG={d_oak:1.4,d_shroom:1.3,d_birch:1.25,d_fern:1.35,d_snowpine:1.45,d_apl:1.4,d_cottontree:1.4,x_peach:1.5,x_pinecn:1.5,x_gui_tree:1.5,x_bamboo:1.7,x_willow:1.5,x_taohua:1.5,x_maple:1.5,x_banana:1.5},L=t=>t.split(' ').map(a=>{const [k,w]=a.split(':');return [A(k),+w*(X7K.HAVE.includes(k)&&BIG[k]||1)];});
/* 高÷寬。圖換了也沒關係，畫的時候會縮到這個高度以內 */
const RT={tree:1.22,tree_apple:1.27,tree_f:1.26,tree_s:2.04,j_sakura:1.22,j_sakura2:1.22,j_maple:1.22,b_reed:1.25,b_tulip1:2.28,b_daisyt:1.73,b_clover:1.52,b_tulip2:1.17,b_tulip3:1.14,b_daisy:1.2,b_daisy2:1.19,b_bell:1.3,b_mushA:1.71,b_mushB:1.71,b_mushC:1.71,b_mushD:1.71,b_roseR:1.02,b_roseW:1.02,
 c_palm:1.25,c_fig:1.1,c_cactus:1.31,d_pine:1.39,d_oak:1.06,d_apl:1.18,d_shroom:1.18,x_peach:0.99,x_pinecn:0.89,x_gui_tree:1.01,d_cottontree:1.1,d_birch:1.82,d_fern:0.89,d_snowpine:1.47,x_bamboo:1.33,x_willow:1.04,x_taohua:0.98,x_maple:0.99,x_banana:1.2,c_olive:1.1,c_bush:.8,b_roset:1.3,d_lolly:2.01,d_cane:2.11};
/* 每座島：b 大、m 中、l 小（代號:寬），d 種多密（0～1），snow 特殊地面（雪地、月亮）、sand 沙地 */
const GER={b:'d_pine:1.8 d_oak:2.4 d_pine:1.65 tree_f:2.3 d_birch:2',m:'d_oak:1.9 d_pine:1.4 d_birch:1.6 d_shroom:1.4 d_pine:1.3',l:'d_shroom:.95 d_fern:1.15 d_pine:1 b_daisy2:1.1 b_mushD:.9'},
 ARA={b:'c_palm:2.5 c_fig:2.3 c_palm:2.2',m:'c_palm:1.9 c_olive:1.8 c_palm:1.7',l:'c_bush:1 c_palm:1.3 c_fig:1.2',sand:{b:'c_palm:2.3',m:'c_palm:1.7 c_cactus:1.25',l:'c_cactus:1',d:.2}},
 CHN={b:'x_pinecn:2.4 x_willow:2.3 x_bamboo:1.65',m:'x_pinecn:1.9 x_maple:1.8 tree:1.8 x_taohua:1.7',l:'x_pinecn:1.3 x_bamboo:1 x_taohua:1.2'};
const SET={
 '2-1':{b:'b_tulip1:2.15 b_clover:3 b_daisyt:2.75 b_tulip1:1.9 b_daisyt:2.4',m:'b_tulip2:2.2 b_tulip3:2.1 b_clover:2 b_daisy2:2.1 b_daisyt:1.8 b_daisy:2.1 b_tulip1:1.35',l:'b_tulip3:1.35 b_daisy:1.25 b_tulip2:1.35 b_daisy2:1.25 b_bell:1.2',d:1},
 '2-2':{b:'tree:2.3 b_daisyt:2.3 tree_f:2.3 b_tulip1:1.7 tree_s:1.75 b_clover:2.4',m:'b_daisy2:1.8 tree:1.9 b_tulip2:1.8 tree_s:1.45 b_daisy:1.8 b_tulip3:1.7',l:'b_daisy2:1.2 b_reed:1.3 b_tulip2:1.25 b_daisy:1.2 b_tulip3:1.25',d:1,snow:{b:'d_snowpine:1.85',m:'d_snowpine:1.5',l:'d_snowpine:1.15',d:.55}},
 '2-3':{b:'b_mushA:2.5 b_mushC:2.3 b_mushB:2.5 b_mushD:2.3 tree:2.2',m:'b_mushD:1.7 b_mushB:1.6 b_roseR:1.6 b_mushA:1.7 b_mushC:1.6 b_clover:1.7',l:'b_mushC:.95 b_roseW:1.2 b_mushA:1 b_mushD:.9 b_roseR:1.2 b_mushB:.95',d:.9},
 '2-4':{b:'tree:2.3 tree_f:2.3 tree_s:1.7',m:'tree:1.8 b_daisyt:1.4 tree_f:1.8 tree_s:1.35',l:'b_daisy:1.15 b_tulip2:1.15 b_daisy2:1.1',d:.7},
 '2-5':{b:'tree:2.3 b_roset:2.3 tree_s:1.65',m:'b_roset:1.8 tree:1.8 b_roseR:1.5 b_roseW:1.5',l:'b_tulip3:1.15 b_bell:1.1 b_tulip2:1.15 b_roseW:1.1',d:.75},
 '3-1':{...ARA,d:.6},'3-2':{...ARA,d:.6},'3-3':{...ARA,d:.6},'3-4':{...ARA,d:.6},'3-5':{...ARA,d:.6},'3-6':{...ARA,d:.45},
 '4-1':{b:GER.b+' d_cottontree:2.3 d_lolly:1.7',m:GER.m+' d_cane:1.3 d_lolly:1.3',l:'d_shroom:.95 d_cane:.9 b_daisy2:1.1 d_lolly:.9',d:.75},'4-2':{...GER,d:.75},
 '4-3':{b:'d_apl:2.4 d_oak:2.3 d_apl:2.2 d_pine:1.7',m:'d_apl:1.9 tree_f:1.8 d_pine:1.35 d_apl:1.7',l:GER.l,d:.75},'4-4':{...GER,d:.8,snow:{b:'d_snowpine:1.7',m:'d_snowpine:1.4',l:'d_snowpine:1',d:.3}},
 '4-5':{...GER,d:.7},'4-6':{...GER,d:.75},
 '5-1':{b:'x_taohua:2.3 x_peach:2.2 j_sakura2:2.2 x_peach:2',m:'x_peach:1.7 x_taohua:1.8 tree:1.7',l:'x_taohua:1.2 x_peach:1.2',d:.8},
 '5-2':{...CHN,d:.75},'5-3':{...CHN,d:.65},'5-4':{...CHN,d:.65},'5-5':{...CHN,d:.65},'5-6':{b:'x_banana:2.3 x_pinecn:2.4 tree:2.3',m:'x_banana:1.8 x_maple:1.8',l:'x_banana:1.2 x_taohua:1.2',d:.7},
 '5-7':{...CHN,d:.65,snow:{b:'x_gui_tree:2.2',m:'x_gui_tree:1.7',l:'x_gui_tree:1.2',d:.14}}};
const S0=SET[BOOK+'-'+N];if(!S0)return;
const mk=o=>o&&{big:L(o.b),mid:L(o.m),low:L(o.l),d:o.d},S=mk(S0),SN=mk(S0.snow),SA=mk(S0.sand);
const V=.56,G=WMAP.map(r=>r.split('')),at=(x,y)=>G[y]&&G[y][x]||'~',hs=(x,y,s)=>{let n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
G.forEach((r,y)=>r.forEach((c,x)=>{if('TSA'.includes(c))r[x]=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>(G[y+b]||[])[x+a]==='w').length>1?'w':'.';}));
[S,SN,SA].forEach(o=>o&&[...o.big,...o.mid,...o.low].forEach(([k])=>{if((k[0]==='b'||X7K.HAVE.includes(k))&&!PICS[k])X7K.setPic(k,X7K.PIC(k),1);}));
/* 要露出來的東西：[前後順序, 中心x, 半寬, 上緣, 下緣, 最多可以擋住多少]，單位都是「一格的半寬」 */
const IM=[],busy=new Set(),need=[],B=(x,y,k,hw,up,dn,mx)=>{const cx=x-y,cy=(x+y)*V;IM.push([x+y+k,cx,hw,cy-up,cy+dn,mx]);},
 keep=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)busy.add((x+i)+','+(y+j));};
const man=(x,y,b)=>{B(x,y,1,b?.95:.6,b?2.2:1.5,.6,.07);[[0,0],[1,0],[0,1],[1,1],[-1,0],[0,-1]].forEach(([a,c])=>busy.add((x+a)+','+(y+c)));need.push([x,y]);};
BATTLE.forEach(([x,y],i)=>man(x-OX,y,i===5));[...NPCS,...WALKERS].forEach(o=>man(o.x-OX,o.y));
HOUSES.forEach(o=>{B(o.x-OX,o.y,.1,1.45,2.5,.75,.1);keep(o.x-OX,o.y,1);need.push([o.x-OX,o.y]);});
MAZES.forEach(m=>{B(m.spot[0]-OX,m.spot[1],1,1.35,2.2,.7,.05);keep(m.spot[0]-OX,m.spot[1],1);need.push([m.spot[0]-OX,m.spot[1]]);});
CHESTS.forEach(o=>{B(o.x-OX,o.y,1,.5,.9,.3,.02);keep(o.x-OX,o.y,1);need.push([o.x-OX,o.y]);});
(window.X7PICK||[]).forEach(([x,y])=>man(x-OX,y));
X7D.DEC.forEach(o=>{const x=o.x-OX,sm=/^b_(dew|bell)$/.test(o.art),w=o.n>=2?2*o.n*1.07:(o.w||2.5);B(x-(o.n-1)/2,o.y-(o.n-1)/2,.2,w*.45,w*.95,.4,sm?.35:.1);for(let j=0;j<o.n;j++)for(let i=0;i<o.n;i++)keep(x-i,o.y-j,sm?0:1);need.push([x,o.y]);});
const F=window.FARMX&&FARMX.F,H=window.FARMX&&FARMX.H;
if(F){F.plots.forEach(([x,y])=>{B(x,y,0,.9,.5,.5,.1);keep(x,y,1);need.push([x,y]);});B(F.mk[0],F.mk[1],.1,1.15,2.1,.6,.05);keep(F.mk[0],F.mk[1],1);need.push(F.mk);}
if(H)H[1].forEach(([x,y])=>{B(x,y,0,.5,1.3,.4,.05);keep(x,y,1);need.push([x,y]);});
objects().forEach(o=>keep(o.x-OX,o.y,o.port?2:0));
/* 走得到嗎：從起點走一遍，種了以後不能少掉任何一個目的地 */
const st=[P0.x-OX,P0.y],block=new Set([...X7C.solid].map(k=>{const [a,b]=k.split(',');return (a-OX)+','+b;}));
if(F)F.plots.forEach(([x,y])=>block.add(x+','+y));   // 田地不能踩過去，所以要從旁邊走得到
const walk=()=>{const seen=new Set([st+'']),q=[st];while(q.length){const [x,y]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=X+','+Y,c=at(X,Y);if(seen.has(k)||'~TSARH'.includes(c)||block.has(k))continue;seen.add(k);q.push([X,Y]);}}
 return need.filter(([x,y])=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>seen.has((x+a)+','+(y+b)))).length;},goal=walk();
const RJ=[0,0,0,0,0];const TK=new Map(),TR=[],road=[];G.forEach((r,y)=>r.forEach((c,x)=>c==='-'&&road.push([x-y,(x+y)*V,x+y])));
const cells=[];G.forEach((r,y)=>r.forEach((c,x)=>{if('.fgws'.includes(c)&&!busy.has(x+','+y)&&(c!=='w'||SN)&&(c!=='s'||SA))cells.push([x,y]);}));
const put=(n,gap,rd,sd,tag)=>{cells.map(([x,y])=>[hs(x,y,sd),x,y]).sort((a,b)=>a[0]-b[0]).forEach(([,x,y])=>{if(n<=0||at(x,y)==='T')return;const c0=at(x,y),sn=c0==='w',P=sn?SN:c0==='s'?SA:S,L=P[tag];if(hs(x,y,sd+7)>P.d)return;
 if(TR.some(t=>Math.hypot(t[0]-x,t[1]-y)<Math.max(gap,tag==='low'?1.05:t[2]==='big'?1.5:1.4))){RJ[0]++;return;}
 if(TR.some(t=>{const a=t[0]-t[1]-x+y,b=Math.abs(t[0]+t[1]-x-y);return Math.abs(a)<1&&b<(tag==='low'?3:t[2]==='low'?3:5);}))return;   // 前後排成一直線會像柱子，錯開
 const o=Math.floor(hs(x,y,sd+3)*L.length);for(let i=0;i<L.length;i++){const [k,w0]=L[(o+i)%L.length],w=w0*(.92+hs(x,y,sd+5)*.2),r=RT[k]||1.3,j=(hs(x,y,sd+11)-.5)*.6,cx=x-y+j,bt=(x+y)*V+V*.45,tp=bt-w*r,hw=w*.46,d=x+y;
  if(IM.some(m=>{if(m[0]>=d)return false;const ox=Math.min(cx+hw,m[1]+m[2])-Math.max(cx-hw,m[1]-m[2]),oy=Math.min(bt,m[4])-Math.max(tp,m[3]);return ox>0&&oy>0&&ox*oy>m[5]*2*m[2]*(m[4]-m[3]);})){RJ[1]++;continue;}
  if(IM.some(m=>m[0]>d&&m[2]>1&&Math.abs(m[1]-cx)<m[2]*.6&&bt>m[3]&&tp>m[3]-w*.35))continue;   // 整朵藏在房子後面就不用種
  if(road.filter(q=>q[2]<d&&Math.abs(q[0]-cx)<hw&&q[1]>tp&&q[1]<bt).length>rd){RJ[2]++;continue;}
  const c=c0,ring=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]].map(([a,b])=>{const X=x+a,Y=y+b;return !'~TSARH'.includes(at(X,Y))&&!block.has(X+','+Y);});G[y][x]='T';
  // 會把路切斷的位置才需要重走一遍
  if(ring.filter((v,i)=>v&&!ring[(i+7)%8]).length>1&&walk()<goal){G[y][x]=c;RJ[3]++;return;}
  TK.set((x+OX)+','+y,{k,w,r,j,sn:sn?'snow':c0==='s'?'sand':''});TR.push([x,y,tag]);n--;return;}});};
put(150,2.3,7,1,'big');put(150,1.5,5,2,'mid');put(150,1.05,2,3,'low');
/* 村民會散步，站在路中間時要能從旁邊繞過去：路的兩邊都被擋住的地方，拿掉旁邊的樹 */
const R8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],open=(x,y)=>!'~TSARH'.includes(at(x,y))&&!block.has(x+','+y),parts=(x,y)=>{const r=R8.map(([a,b])=>open(x+a,y+b));return r.filter((v,i)=>v&&!r[(i+7)%8]).length;};
G.forEach((r,y)=>r.forEach((c,x)=>{if(c!=='-'||parts(x,y)<2)return;
 const T=R8.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>at(a,b)==='T'),p0=parts(x,y),tk=T.map(([a,b])=>TK.get((a+OX)+','+b)),off=i=>{const [a,b]=T[i];G[b][a]=tk[i]&&tk[i].sn==='snow'?'w':tk[i]&&tk[i].sn==='sand'?'s':'.';},on=i=>{G[T[i][1]][T[i][0]]='T';},
  sets=[...T.keys()].map(i=>[i]).concat([...T.keys()].flatMap(i=>[...T.keys()].filter(j=>j>i).map(j=>[i,j])));
 for(const s of sets){s.forEach(off);if(parts(x,y)<2){s.forEach(i=>TK.delete((T[i][0]+OX)+','+T[i][1]));return;}s.forEach(on);}}));
/* 花腳下的小花和草 */
G.forEach((r,y)=>r.forEach((c,x)=>{if(c==='.'&&!busy.has(x+','+y)){const k=hs(x,y,9);if(k<.3)r[x]='f';else if(k<.5)r[x]='g';}}));
WMAP=G.map(r=>r.join(''));VMAP=WMAP.slice();window.X7TK=TK;window.X7TN=[TR.filter(t=>t[2]==='big').length,TR.filter(t=>t[2]==='mid').length,TR.filter(t=>t[2]==='low').length,goal,need.length,cells.length,RJ];
})();
