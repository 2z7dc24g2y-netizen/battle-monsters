// 第一冊（七上）：把舊島裡的物理、地科內容換成生物。只在翻開第一冊時作用
if(BOOK===1){(function(){
 NOTES[1]=[1,'「把馬尾毛泡在水裡，過幾天就會變成一條蟲！」','錯，生物是由生物產生的',['水夠髒就會成功','要用白馬的毛才行'],'毛不是生物，不會自己變成蟲。水裡的小蟲是原本就有的蟲或卵長大的。'];
 NOTES[3]=[16,'「敲膝蓋腳會踢起來，是因為有鬼在推！」','那是反射，由脊髓下命令',['鬼怕膝蓋','腳自己有大腦'],'膝跳反射不必經過大腦思考，由脊髓直接下命令，所以特別快。'];
 NOTES[4]=[18,'「人只用到大腦的十分之一，其他都是空的！」','錯，大腦各部分都有功能',['剩下的在睡覺','笨的人才會空'],'看、聽、說話、記憶和動作，都由大腦不同的部分負責。'];
 BCH_TIPS.splice(0,BCH_TIPS.length,'海風吹過來會覺得涼，因為皮膚裡有感覺冷熱的受器。','看到海浪撲過來就跳開：眼睛接受刺激，大腦下命令，腳負責動作。','踩到尖尖的貝殼，腳會先縮回來，才覺得痛。這是反射。','向日葵、藤蔓會往有光的方向長，植物也會對刺激有反應。','玩水玩到發抖，是肌肉一直收縮，幫身體產生熱。','流了很多汗會口渴，是身體在提醒你補充水分。');
 const add=(i,...L)=>{if(TALK[i])TALK[i].push(...L);};
 add(0,['小紅帽','奶奶教過我：先觀察，再提問，最後才下結論。']);
 TALK[4]=[['假奶奶','乖孫女，快過來讓奶奶抱抱……'],['小紅帽','（奶奶的手沒有長毛，也不會對我流口水。先觀察，不要急著相信。）'],['小紅帽','衣櫃裡有敲門聲！']];
 add(6,['草屋小豬','而且我早餐只吃糖果，搬兩下就沒力了。'],['小紅帽','身體也要用好材料蓋呀！']);
 add(9,['偷懶大熊','我秋天吃很多，變成脂肪存起來，就可以睡一整個冬天。'],['磚屋小豬','可是現在是夏天！']);
 add(11,['小紅帽','長這麼高，水要怎麼送到最上面？'],['傑克','靠莖裡面的維管束！葉子散失水分，就會把下面的水往上拉。']);
 add(14,['傑克','維管束要是斷了，上面的葉子就喝不到水了！']);
 add(17,['傑克','雨滴一打到我，手就自己縮回來了！'],['小紅帽','那是反射，不用大腦想就會動。']);
 add(21,['長靴貓','對了，貓只有腳掌會流汗。所以我的長靴……你最好別聞。']);
 add(24,['長靴貓','主人太激動了，心跳和呼吸都變得好快！'],['小紅帽','讓他休息一下，身體會慢慢調回原來的樣子。']);

 /* ---- 工地便當站：取代搬磚工地（斜面、槓桿、滑輪留給九上） ---- */
 BRICKYARD[0].name='工地便當站';
 const F=[
  {n:'飯糰',k:'醣',d(g){g.fillStyle='#fff';g.beginPath();g.moveTo(0,-26);g.quadraticCurveTo(34,18,22,22);g.lineTo(-22,22);g.quadraticCurveTo(-34,18,0,-26);g.fill();g.fillStyle='#2f4a35';g.fillRect(-11,4,22,18);}},
  {n:'麵包',k:'醣',d(g){g.fillStyle='#d9934a';g.beginPath();g.ellipse(0,2,32,20,0,0,7);g.fill();g.strokeStyle='#fbe3b8';g.lineWidth=5;for(const x of [-14,0,14]){g.beginPath();g.moveTo(x-4,-8);g.lineTo(x+4,8);g.stroke();}}},
  {n:'地瓜',k:'醣',d(g){g.fillStyle='#a34a6a';g.beginPath();g.ellipse(0,0,32,15,-.35,0,7);g.fill();g.fillStyle='#ffc85a';g.beginPath();g.ellipse(22,-9,9,11,-.35,0,7);g.fill();}},
  {n:'雞蛋',k:'蛋',d(g){g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,30,24,.2,0,7);g.fill();g.fillStyle='#ffb52e';g.beginPath();g.arc(2,-1,12,0,7);g.fill();}},
  {n:'豆腐',k:'蛋',d(g){g.fillStyle='#fffbe8';g.fillRect(-25,-14,50,34);g.fillStyle='#ece2c0';g.fillRect(-25,8,50,12);g.fillStyle='#7ab55a';g.fillRect(-6,-18,12,6);}},
  {n:'魚',k:'蛋',d(g){g.fillStyle='#5f9fc8';g.beginPath();g.ellipse(-4,0,26,14,0,0,7);g.fill();g.beginPath();g.moveTo(16,0);g.lineTo(34,-14);g.lineTo(34,14);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-18,-4,4,0,7);g.fill();}},
  {n:'奶油',k:'脂',d(g){g.fillStyle='#ffe27a';g.fillRect(-26,-12,52,28);g.fillStyle='#fff0ae';g.fillRect(-26,-18,52,10);}},
  {n:'炸雞',k:'脂',d(g){g.fillStyle='#c9742a';g.beginPath();g.ellipse(-6,-4,22,18,0,0,7);g.fill();g.strokeStyle='#fff3e0';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(12,8);g.lineTo(26,20);g.stroke();}},
  {n:'青菜',k:'維',d(g){g.fillStyle='#4aa84f';for(const a of [-.6,0,.6]){g.save();g.rotate(a);g.beginPath();g.ellipse(0,-12,11,20,0,0,7);g.fill();g.restore();}g.fillStyle='#dff0c0';g.fillRect(-7,6,14,18);}},
  {n:'橘子',k:'維',d(g){g.fillStyle='#ff9a2e';g.beginPath();g.arc(0,2,22,0,7);g.fill();g.fillStyle='#4aa84f';g.beginPath();g.ellipse(6,-20,10,5,-.4,0,7);g.fill();}}];
 const KN={醣:'醣類',蛋:'蛋白質',脂:'脂質',維:'維生素'};
 const R3=[
  {w:'草屋小豬',say:'我搬到沒力了！快給我最能馬上補充體力的食物！',t:'接 5 個「醣類」食物',need:{醣:5},why:'醣類是身體最主要的能量來源。'},
  {w:'木屋小豬',say:'我想練出大肌肉！要吃能長肌肉的食物！',t:'接 5 個「蛋白質」食物',need:{蛋:5},why:'蛋白質能構成肌肉、修補身體。'},
  {w:'磚屋小豬',say:'我要一個營養均衡的便當，每一種都要有！',t:'醣類 2、蛋白質 2、脂質 1、維生素 2',need:{醣:2,蛋:2,脂:1,維:2},why:'沒有一種食物含有全部養分，所以要吃得均衡。'}];
 const BGI=new Image();
 function lunch(){if(!BGI.src)BGI.src='art/mg_b1_lunch.webp';let i=0;const log=[];
  const round=()=>{const Q=R3[i];say([[Q.w,Q.say],['系統',Q.t+'。左右移動便當盒去接，接錯會扣分。']],[['開始',()=>play(Q)]]);};
  const play=Q=>{let t=0,bx=.5,nx=.2,bad=0,L=[],ended=0,msg='',mt=0;const got={},T=24,ks=Object.keys(Q.need),need=k=>(Q.need[k]||0)-(got[k]||0),fin=()=>ks.every(k=>need(k)<=0);
   const S=j9Scene('b1_lunch','#bfe3f2','#f2dcae','便當站','',(g,W,H,now,S)=>{const dt=S.dt||.016;t+=dt;nx-=dt;mt-=dt;const u=Math.min(1,W/520)*1.15,by=H*.84;const bi=BGI.naturalWidth?BGI:null;if(bi){const z=Math.max(W/bi.width,H/bi.height),w=bi.width*z,h=bi.height*z;g.drawImage(bi,(W-w)/2,(H-h)/2,w,h);}
    g.lineJoin='round';if(!bi){g.fillStyle='#c98f5a';g.fillRect(0,H*.91,W,H*.09);}
    if(nx<=0&&!ended){nx=Math.max(.42,.72-t*.01);const want=F.filter(f=>need(f.k)>0),f=want.length&&Math.random()<.5?want[Math.floor(Math.random()*want.length)]:F[Math.floor(Math.random()*F.length)];L.push({f,x:.1+Math.random()*.8,y:.02,v:.2+t*.004+Math.random()*.06,r:Math.random()*6});}
    for(const o of L){if(!ended)o.y+=o.v*dt;const x=o.x*W,y=o.y*H;if(!o.d&&!ended&&y>by-26*u&&y<by+20*u&&Math.abs(x-bx*W)<62*u){o.d=1;const k=o.f.k;if(need(k)>0){got[k]=(got[k]||0)+1;SFX.ok();msg='接到'+o.f.n+'！（'+KN[k]+'）';}else{bad++;SFX.no();msg=o.f.n+'是'+KN[k]+(Q.need[k]?'，已經夠了':'，不是他要的');}mt=1.3;if(fin()){ended=1;setTimeout(done,700);}}
     if(o.d)continue;g.save();g.translate(x,y);g.scale(u,u);g.save();g.rotate(Math.sin(t*2+o.r)*.15);o.f.d(g);g.restore();g.font='900 17px sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#fff';g.fillStyle='#4a2f1a';g.strokeText(o.f.n,0,44);g.fillText(o.f.n,0,44);g.restore();}
    L=L.filter(o=>!o.d&&o.y<1.05);
    g.save();g.translate(bx*W,by);g.scale(u,u);g.fillStyle='#8a3b2a';g.beginPath();g.roundRect(-62,-8,124,40,12);g.fill();g.fillStyle='#ffe9c4';g.beginPath();g.roundRect(-56,-14,112,14,6);g.fill();g.restore();
    g.textAlign='center';g.font='900 '+Math.round(Math.min(20,W*.047))+'px sans-serif';g.lineWidth=5;g.strokeStyle='#fff';g.fillStyle='#4a2f1a';const st=ks.map(k=>KN[k]+' '+Math.min(got[k]||0,Q.need[k])+'/'+Q.need[k]).join('　');g.strokeText(st,W/2,H*.125);g.fillText(st,W/2,H*.125);if(mt>0){g.strokeText(msg,W/2,H*.965);g.fillText(msg,W/2,H*.965);}
    S.T.textContent=`${Q.w}的便當　${Math.max(0,Math.ceil(T-t))} 秒`;if(t>=T&&!ended){ended=1;done();}},x=>{bx=x/innerWidth;});
   const cv=S.root.querySelector('canvas');cv.style.touchAction='none';cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();bx=Math.max(.06,Math.min(.94,(e.clientX-r.left)/r.width));});
   const done=()=>{const ok=fin(),st=ok?(bad===0?3:bad<3?2:1):0;log.push(st);S.close();say([[Q.w,st===3?'完全就是我要的！':st?'吃飽了！不過裡面怎麼混了別的東西？':'便當還沒裝滿，我先喝水頂一下……'],['小紅帽',Q.why]],null,()=>{if(++i<3)round();else end();});};};
  const end=()=>{const tot=log.reduce((a,b)=>a+b,0),b=save.lunch=save.lunch||{best:0,n:0},gain=Math.max(0,tot-b.best);b.n++;b.best=Math.max(b.best,tot);save.gold+=gain*20;store();hud();if(gain)SFX.win();say([['系統',`便當站成績：${tot}／9 顆星。`+(gain?`破紀錄，獲得 ${gain*20} 金幣！`:`最佳紀錄是 ${b.best} 顆星。`)],['磚屋小豬',tot>=7?'大家都有力氣了，開工！':'下次先想想：這個人需要哪一種養分？']]);};
  round();}
 goBricks=function(){const b=save.lunch||{best:0};say([['系統','三隻小豬在工地忙了一整天，肚子餓扁了。要幫他們裝便當嗎？'+(b.best?`（最佳 ${b.best}／9 顆星）`:'')]],[['裝便當',()=>lunch()],['離開']]);};
 window.B1D={lunch};
})();}
