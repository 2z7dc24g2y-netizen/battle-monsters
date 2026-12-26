// 童話勇者2：巨大花朵森林。最後載入，所以知道全部人物、房子、攤位、田地、花藥的位置，種的時候會避開，不會蓋住他們。
// 哪座島要種，就寫在 SET（冊-島）。每一棵的圖和大小存在 window.X7TK（"x,y" → {k:圖, w:寬（格）, r:高÷寬}），index.html 畫樹時會先看這裡。
(function(){
if(!X7||!window.X7K||!window.X7D)return;
const N=save.x7i||1,OX=-WOX,S={
 '2-1':{big:[['b_tulip1',2.15],['b_clover',3],['b_daisyt',2.75],['b_tulip1',1.9],['b_daisyt',2.4]],
  mid:[['b_tulip2',2.2],['b_tulip3',2.1],['b_clover',2],['b_daisy2',2.1],['b_daisyt',1.8],['b_daisy',2.1],['b_tulip1',1.35]],
  low:[['b_tulip3',1.35],['b_daisy',1.25],['b_tulip2',1.35],['b_daisy2',1.25],['b_bell',1.2]],
  r:{b_tulip1:2.28,b_daisyt:1.73,b_clover:1.52,b_tulip2:1.17,b_tulip3:1.14,b_daisy:1.2,b_daisy2:1.19,b_bell:1.3},nb:95,nm:95,nl:80},
 '2-2':{big:[['tree',2.3],['b_daisyt',2.3],['tree_f',2.3],['b_tulip1',1.7],['tree_s',1.75],['b_clover',2.4]],
  mid:[['b_daisy2',1.8],['tree',1.9],['b_tulip2',1.8],['tree_s',1.45],['b_daisy',1.8],['b_tulip3',1.7]],
  low:[['b_daisy2',1.2],['b_reed',1.3],['b_tulip2',1.25],['b_daisy',1.2],['b_tulip3',1.25]],
  snow:{big:[['tree_s',1.85]],mid:[['tree_s',1.5]],low:[['tree_s',1.15]]},
  r:{tree:1.2,tree_f:1.2,tree_s:2.04,b_reed:1.25,b_tulip1:2.28,b_daisyt:1.73,b_clover:1.52,b_tulip2:1.17,b_tulip3:1.14,b_daisy:1.2,b_daisy2:1.19},nb:60,nm:60,nl:60}}[BOOK+'-'+N];
if(!S)return;
const V=.56,G=WMAP.map(r=>r.split('')),at=(x,y)=>G[y]&&G[y][x]||'~',hs=(x,y,s)=>{let n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
G.forEach((r,y)=>r.forEach((c,x)=>{if('TSA'.includes(c))r[x]=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>(G[y+b]||[])[x+a]==='w').length>1?'w':'.';}));
[...S.big,...S.mid,...S.low].forEach(([k])=>{if(k[0]==='b'&&!PICS[k])X7K.setPic(k,X7K.PIC(k),1);});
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
const walk=()=>{const seen=new Set([st+'']),q=[st];while(q.length){const [x,y]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=X+','+Y,c=at(X,Y);if(seen.has(k)||'~TSARH'.includes(c)||block.has(k))continue;seen.add(k);q.push([X,Y]);}}
 return need.filter(([x,y])=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>seen.has((x+a)+','+(y+b)))).length;},goal=walk();
const RJ=[0,0,0,0,0];const TK=new Map(),TR=[],road=[];G.forEach((r,y)=>r.forEach((c,x)=>c==='-'&&road.push([x-y,(x+y)*V,x+y])));
const cells=[];G.forEach((r,y)=>r.forEach((c,x)=>{if('.fgw'.includes(c)&&!busy.has(x+','+y)&&(c!=='w'||S.snow))cells.push([x,y]);}));
const put=(L0,n,gap,rd,sd,tag)=>{cells.map(([x,y])=>[hs(x,y,sd),x,y]).sort((a,b)=>a[0]-b[0]).forEach(([,x,y])=>{if(n<=0||at(x,y)==='T')return;const sn=at(x,y)==='w',L=sn?S.snow[tag]:L0;if(sn&&hs(x,y,sd+7)<.45)return;
 if(TR.some(t=>Math.hypot(t[0]-x,t[1]-y)<Math.max(gap,tag==='low'?1.05:t[2]==='big'?1.5:1.4))){RJ[0]++;return;}
 const o=Math.floor(hs(x,y,sd+3)*L.length);for(let i=0;i<L.length;i++){const [k,w0]=L[(o+i)%L.length],w=w0*(.92+hs(x,y,sd+5)*.2),r=S.r[k],cx=x-y,bt=(x+y)*V+V*.45,tp=bt-w*r,hw=w*.46,d=x+y;
  if(IM.some(m=>{if(m[0]>=d)return false;const ox=Math.min(cx+hw,m[1]+m[2])-Math.max(cx-hw,m[1]-m[2]),oy=Math.min(bt,m[4])-Math.max(tp,m[3]);return ox>0&&oy>0&&ox*oy>m[5]*2*m[2]*(m[4]-m[3]);})){RJ[1]++;continue;}
  if(IM.some(m=>m[0]>d&&m[2]>1&&Math.abs(m[1]-cx)<m[2]*.6&&bt>m[3]&&tp>m[3]-w*.35))continue;   // 整朵藏在房子後面就不用種
  if(road.filter(q=>q[2]<d&&Math.abs(q[0]-cx)<hw&&q[1]>tp&&q[1]<bt).length>rd){RJ[2]++;continue;}
  const c=at(x,y);G[y][x]='T';if(walk()<goal){G[y][x]=c;RJ[3]++;return;}
  TK.set((x+OX)+','+y,{k,w,r,sn});TR.push([x,y,tag]);n--;return;}});};
put(S.big,S.nb,2.3,7,1,'big');put(S.mid,S.nm,1.5,5,2,'mid');put(S.low,S.nl,1.05,2,3,'low');
/* 花腳下的小花和草 */
G.forEach((r,y)=>r.forEach((c,x)=>{if(c==='.'&&!busy.has(x+','+y)){const k=hs(x,y,9);if(k<.3)r[x]='f';else if(k<.5)r[x]='g';}}));
WMAP=G.map(r=>r.join(''));VMAP=WMAP.slice();window.X7TK=TK;window.X7TN=[TR.filter(t=>t[2]==='big').length,TR.filter(t=>t[2]==='mid').length,TR.filter(t=>t[2]==='low').length,goal,need.length,cells.length,RJ];
})();
