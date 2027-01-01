/* 第五冊第 2 座島以後共用的「蓋島工具」：把 def 裡的資料換進遊戲。每座島一個檔案 i2.js、i3.js… */
(function(){const {X,at_,q,hs}=X7K;
const put=(a,l)=>{a.length=0;a.push(...l);};
/* 暫代圖：有正式圖的（X7HAVE）自動改用 fairy2/art/ */
X7K.pics=o=>{for(const k in o)X7K.setPic(k,X7K.PIC(k)||o[k],X7K.PIC(k)&&X7K.PH[k]||1);};
/* 沙悟淨：第 4 島入隊以後每座島都會用到 */
{const {svg,O_}=X7K;X7K.pics({shaseng:svg(220,250,`<ellipse cx="110" cy="236" rx="66" ry="11" fill="#0002"/><path d="M186 232V40" stroke="#fff" stroke-width="16"/><path d="M186 232V40" stroke="#6a4a30" stroke-width="9"/><path d="M160 30Q186 66 212 30Q206 6 186 14Q166 6 160 30Z" fill="#c9d4de" stroke="#fff" stroke-width="5"/><g ${O_}><path fill="#4a6a8a" d="M56 232L70 128Q110 108 150 128L164 232Z"/><path fill="#4a6a8a" d="M146 132Q180 144 190 170L172 188L140 166ZM74 132Q42 154 44 188L66 192L84 160Z"/><path fill="#7fa8b0" d="M72 82Q68 40 110 38Q152 40 148 82Q146 124 110 126Q74 124 72 82Z"/><path fill="#b0402c" d="M64 70Q56 28 86 34Q92 12 114 24Q140 10 144 34Q168 36 156 72Q148 50 110 48Q72 50 64 70Z"/><path fill="#b0402c" d="M80 100Q82 144 110 148Q138 144 140 100Q124 112 110 108Q96 112 80 100Z"/></g><path d="M98 116Q110 124 122 116" stroke="#3a1a12" stroke-width="4" fill="none"/><g fill="#fff"><circle cx="94" cy="80" r="9"/><circle cx="126" cy="80" r="9"/></g><g fill="#1c120c"><circle cx="95" cy="81" r="5"/><circle cx="125" cy="81" r="5"/></g><g fill="#fff6e0" stroke="#5a4a3a" stroke-width="2">${[[72,146],[82,162],[96,172],[110,176],[124,172],[138,162],[148,146]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="9"/><circle cx="${a-3}" cy="${b-1}" r="2" fill="#5a4a3a"/><circle cx="${a+3}" cy="${b-1}" r="2" fill="#5a4a3a"/>`).join('')}</g>`)});}
/* 題庫 */
X7K.bank=(file,range)=>{GRADES.g7a.range=range;fetch(X7K.DIR+'/'+file).then(r=>r.json()).then(L=>{GCACHE.g7a.length=0;L.forEach(o=>{o.j=1;GCACHE.g7a.push(o);});setGrade('g7a',true);deck=[];}).catch(()=>{});};
X7K.road=(set)=>(x0,y0,x1,y1)=>{for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)set(x,y,'-');};
X7K.world=function(d){const {W,HH}=d,G=[];
 for(let y=0;y<HH;y++){G.push([]);for(let x=0;x<W;x++)G[y].push(x>0&&y>0&&x<W-1&&y<HH-1&&d.land(x,y)?'.':'~');}
 const set=(x,y,c)=>{if(G[y]&&G[y][x]!==undefined)G[y][x]=c;},get=(x,y)=>G[y]&&G[y][x]||'~',near=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(get(x+i,y+j)==='~')return true;return false;};
 d.paint({set,get,near,seg:X7K.road(set),W,HH});
 put(BATTLE,d.bt.map(([x,y])=>at_(x,y)));put(HOUSES,d.houses.map(h=>({...h,x:X+h.x})));HOUSES.forEach(h=>set(h.x-X,h.y,'H'));put(NPCS,d.npcs.map(n=>({...n,x:X+n.x})));
 put(WALKERS,d.walkers.map(w=>({...w,x:X+w.x})));wander=null;put(CHESTS,d.chests.map(([x,y,o])=>({x:X+x,y,...o})));put(MAZES,[d.maze]);J9MQ[d.maze.id]=d.mq;
 for(const [x,y] of [...d.bt,...d.chests,...d.walkers.map(w=>[w.x,w.y]),...(d.picks||[]).flatMap(p=>p.at)])if(get(x,y)==='R')set(x,y,'.');
 /* 擺設寬度（格）：裝了正式圖才套用，圖裡主角偏小或形狀較扁的放大一點。MG＝迷宮入口的倍率 */
 const WS={x_shell:2.3,x_iceland:3.3,x_lava:3.3,x_lantern:3,x_orrery:2.6,x_turtle:4.2,x_table:3,x_lamp:1.35,x_touhu:3.7,x_cart:3.1,x_mill:2.9,x_pound:3.1,x_mirror:2.6,x_coral:2.7,x_pole:2.7,x_stele:2,x_rockpile:3,x_cactus:2.4,d_stage6:4.4,d_raft6:3.6,d_snow6:2.7,d_spring6:2.1,d_burn5:3.2,d_shelf5:3.4,d_pot5:3,d_shoe5:3.1,d_tank4:3.2,d_glass4:1.8,d_stove4:2.7,d_fizz4:3.4,d_apple:2.2,d_titr:2,d_bulb:3.2,d_cups:3.7,d_scale4:2,d_bal4:3.1,d_mix:3.2,d_nails:3,d_podium:3.6,d_forge:3.4,d_lily:3.2,c_scale:3.2,c_cyl:2,c_gemt:2.9,c_rock:2.4,c_ruler:1.35,c_sweet:3.6,c_net:3.5,c_sep:3.4,c_gas3:3,c_saltp:2.7,c_sesstall:3.7,b_well:2.4,b_fount:2.9,c_ship:4.83,c_cliff:4.6,c_jars:3.56,c_mirr:2.76,c_lamps:3.79,c_sundial:2.88,c_iceb:3.22,c_kit:2.99,c_tile6:3.68,c_mol6:2.64,c_atom6:2.53,c_bell6:3.45,d_lolly:1.65,d_cane:1.7,x_gui_tree:4,x_sugar:2.9,x_dough:3,x_huadeng:3.3,x_seal:3,x_cake:3.2,x_museum:4,x_mooncake:3.3},MG={x_cave:1.85,d_bell6d:1.75,d_boxes5:1.9,d_thorn:1.75,d_mine:1.9,d_stove:1.75,d_well:1.45,c_cave:1.93,c_oven:1.76,c_door:1.65,c_gate6:1.59,c_jar:1.16};
 for(const k in MG)if(X7K.HAVE.includes(k)&&PICS[k]&&PICS[k]===PICS.maze_gate)PICS.maze_gate.mg=MG[k];
 const DEC=d.dec.map(o=>({...o,x:X+o.x,kind:'j9d',w:X7K.HAVE.includes(o.art)&&WS[o.art]||o.w})),cells=o=>{const L=[];for(let j=0;j<o.n;j++)for(let i=0;i<o.n;i++)L.push([o.x-X-i,o.y-j]);return L;};
 const busy=new Set(),keep=(x,y,r=1)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)busy.add((x+i)+','+(y+j));};
 d.bt.forEach(([x,y])=>keep(x,y));d.houses.forEach(h=>keep(h.x,h.y));d.npcs.forEach(n=>keep(n.x,n.y));d.walkers.forEach(w=>keep(w.x,w.y,2));d.chests.forEach(([x,y])=>keep(x,y));(d.picks||[]).forEach(p=>p.at.forEach(([x,y])=>keep(x,y)));keep(d.maze.spot[0]-X,d.maze.spot[1]);DEC.forEach(o=>cells(o).forEach(([x,y])=>keep(x,y)));
 for(let y=0;y<HH;y++)for(let x=0;x<W;x++){if(G[y][x]!=='.'||busy.has(x+','+y))continue;const rd=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>get(x+a,y+b)==='-'),ing=d.groves.some(([a,b,r])=>Math.hypot(x-a,y-b)<=r),k=hs(x,y,5+X7K.ISL*7);
  if(ing&&!near(x,y,1)&&k<.62&&!(rd&&k>.25))set(x,y,k<.36?'T':k<.5?'S':'A');else if(k>.82)set(x,y,'f');else if(k>.74&&!rd)set(x,y,'g');else if(k<.03&&!rd)set(x,y,'R');}
 X7C.solid=new Set(DEC.flatMap(o=>cells(o).map(([x,y])=>(x+X)+','+y)));
 WMAP=G.map(r=>r.join(''));WOX=-X;WOY=0;WW=W;WH=HH;VMAP=WMAP.slice();VOX=WOX;VOY=WOY;ISLID=null;ISLm=null;
 window.X7PICK=(d.picks||[]).flatMap(p=>p.at.map(([x,y])=>[X+x,y]));
 const PK=(d.picks||[]).flatMap(p=>p.at.map(([x,y],i)=>({kind:'xpick',p,i,x:X+x,y,name:p.names?p.names[i]:p.name,key:p.id+i})));
 objects=function(){if(mz)return mazeObjs();if(room)return roomObjs();const o=NPCS.map(n=>({...n,kind:'npc'}));BATTLE.forEach(([x,y],i)=>{if(!cleared(i))o.push({x,y,kind:'battle',i});});
  HOUSES.forEach(h=>o.push({...h,kind:'house'}));o.push(...walkers().filter(w=>!w.when||w.when()));MAZES.forEach((m,i)=>o.push({x:m.spot[0],y:m.spot[1],kind:'maze',i}));CHESTS.forEach((c,i)=>o.push({...c,kind:'chest',i}));DEC.forEach(e=>o.push({...e}));PK.forEach(p=>{if(p.p.when()&&!q()[p.key])o.push({...p});});return o;};
 j9TreeKey=function(x,y){if(room||mz)return null;const t=tile(x,y);if(d.trees){const L=d.trees;return 'TSA'.includes(t)?L[(x*7+y*13+((x*y)%5))%L.length]:null;}return t==='T'?d.tree||'x_peach':null;};
 {const m0=mazeDraw;mazeDraw=function(o,cx,cy,h,v,bob,bubble,label){if(o.kind==='xpick'){O('#0002',cx,cy+v*.2,h*.3,v*.16);prop(o.p.arts?o.p.arts[o.i]:o.p.art,cx,cy+v*.2+bob*.4,h*1);bubble(cx,cy-h*1+bob,'？','#2f7de1');label(o.name,cx,cy+v*.7);return;}return m0(o,cx,cy,h,v,bob,bubble,label);};
  const i0=interact;interact=function(o){if(o.kind==='xpick'){q()[o.key]=1;store();SFX.ok();const n=o.p.at.filter((_,i)=>q()[o.p.id+i]).length;return say([['系統',`撿到${o.name}（${n}／${o.p.at.length}）${n===o.p.at.length?'，'+o.p.back:''}`]]);}return i0(o);};}
 j9SQMark=o=>o&&d.marks[o.name]?d.marks[o.name]():'';
 d.levels.forEach((l,i)=>{LEVELS[i]=l;TALK[i]=d.talks[i];});
 STORY.splice(0,STORY.length,...d.story);Object.assign(X7C,d.txt);j9Epi=d.epi;
 /* 冒險手冊的任務頁 */
 HB[HBT.indexOf('任務')]=()=>{const n=j9Next(),row=(a,s,h)=>`<div class="card"><div><b>${a}</b> <span class="tag ${s==='進行中'||s==='可回報'?'go1':''}">${s}</span><br><small>${h}</small></div></div>`,sum=save.stars.slice(0,6).reduce((t,v)=>t+(v||0),0),M=MAZES[0],S=save.maze[M.id]||{got:{}},got=Object.keys(S.got||{}).filter(k=>k[0]==='c').length,all=M.map.join('').split('c').length-1,o=!!q()[M.id];
  return `<h4>主線</h4><div class="card"><div><b>${n<0?X7C.doneTxt:!mazeOK(n)&&save.stars[n-1]>0?'走出「'+M.name+'」':`第 ${lvName(n)} 關「${LEVELS[n].name}」：找地圖上的「！」`}</b><br><small>${d.name} ★${sum} / 18</small></div><button id="hbLv">關卡選單</button></div><h4>迷宮</h4>${mazeShown(M)||o?row(M.name,o&&save.gear[M.gear]?'完成':o?'已走出':'未走出',`寶箱 ${got} / ${all}　傳說寶物：${save.gear[M.gear]?GEAR[M.gear][1]:'還沒找到'}`):row('？？？','未發現','繼續冒險就會出現。')}<h4>委託</h4>`+d.quests(q()).map(a=>row(...a)).join('');};
 X7D=Object.assign(window.X7D||{},{BT:d.bt,DEC,G});X7K.start(d.start[0],d.start[1],W,HH);};
/* 迷宮的門和石碑：文字照各島換 */
X7K.mazeSkin=(id,sk)=>{const dk='door_'+id;if(X7K.PIC(dk))X7K.setPic(dk,X7K.PIC(dk));const u0=j9MazeUse,d0=j9MazeDraw;
 j9MazeUse=function(o,S,done){if(!mz||mz.id!==id)return u0(o,S,done);if(o.kind==='ldoor')return say([[sk.door,sk.shut]]);if(o.used)return say([[sk.panel,'它在發光，門已經開了。']]);
  const Q=J9MQ[id],c=Q[Math.floor(Math.random()*Q.length)];say([[sk.panel,c[0]]],shuffle([c[1],...c[2]]).map(a=>[a,()=>{if(a===c[1]){S.light=1;done('系統','答對了！'+c[3]+'\n'+sk.open);}else{SFX.no();say([[sk.panel,sk.bad+c[3]+'再試一次。']]);}}]));};
 j9MazeDraw=function(o,cx,cy,h,v,bob,bubble,label){if(!mz||mz.id!==id)return d0(o,cx,cy,h,v,bob,bubble,label);if(o.kind==='ldoor'){if(!(picOK(dk)&&prop(dk,cx,cy+v*.85,h*2.1)))sk.draw(cx,cy,h,v);label(sk.door,cx,cy+v*.75);return;}
  R('#77727e',cx-h*.36,cy-h*1.1,h*.72,h*1.15);R(sk.c||'#a7a3ae',cx-h*.28,cy-h*1.02,h*.56,h*.9);for(let i=0;i<4;i++)R(o.used?'#ffe27a':'#5d5866',cx-h*.18,cy-h*(.9-i*.2),h*.36,h*.07);if(!o.used)bubble(cx,cy-h*1.6+bob,'！','#c4122f');label(sk.panel,cx,cy+v*.75);};};
})();
