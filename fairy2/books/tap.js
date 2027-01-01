// 童話勇者＋：連點小遊戲（狂點螢幕），每冊一個、西遊記兩個。不用答題，單純比手速
// 要加一個：在 GM 加一段。at＝[島,x,y,名字,圖]（x 是該島自己的座標）；two＝左右輪流點；init／tap／step／draw 各做各的
// 難度五級：贏了升一級，連輸三次降一級，存在 save.tap[id]＝{lv,best,lose}
(function(){
if(typeof j9Scene!=='function')return;
const N='sans-serif',cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),R=Math.random,snd=k=>{try{SFX[k]();}catch(e){}},
 T_=(f,d,o)=>{try{tone(f,d,o);}catch(e){}},Z_=(d,o)=>{try{noise(d,o);}catch(e){}};
/* ---------- 畫圖工具 ---------- */
const txt=(g,t,x,y,s,c='#fff',a='center',r=0)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.font='900 '+Math.round(s)+'px '+N;g.textAlign=a;g.lineJoin='round';g.lineWidth=s*.26;g.strokeStyle=c==='#fff'||c[1]>'9'?'#3a2010':'#fff';g.strokeText(t,0,0);g.fillStyle=c;g.fillText(t,0,0);g.restore();},
 el=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),r,0,7);g.fill();},
 rr=(g,x,y,w,h,r,c,s,lw=4)=>{g.beginPath();g.roundRect(x,y,Math.max(.1,w),Math.max(.1,h),r);if(c){g.fillStyle=c;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke();}},
 ln=(g,P,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();},
 pic=(g,k,x,y,h,o={})=>{const i=picOK(k);if(!i)return;const w=h*(i.naturalWidth||i.width)/(i.naturalHeight||i.height);g.save();g.translate(x,y);g.rotate(o.r||0);g.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);if(o.a!=null)g.globalAlpha=o.a;g.drawImage(i,-w/2,-h,w,h);g.restore();},
 sha=(g,x,y,w)=>el(g,x,y,w,w*.2,'rgba(40,24,10,.28)'),
 BG={},back=(g,W,H,f)=>{let i=BG[f];if(!i){i=BG[f]=new Image();i.src='art/'+f+'.webp';}if(!i.complete||!i.naturalWidth)return;const k=Math.max(W/i.naturalWidth,H/i.naturalHeight);g.drawImage(i,(W-i.naturalWidth*k)/2,(H-i.naturalHeight*k)/2,i.naturalWidth*k,i.naturalHeight*k);};
/* 對手的手速：平均每秒 v 下，偶爾偷懶或爆衝 */
const foe=v=>{let a=0,m=1,t=0;return dt=>{t-=dt;if(t<=0){t=.6+R();m=R()<.22?.35:.8+R()*.55;}a+=v*m*dt;const n=Math.floor(a);a-=n;return n;};};
const SPD=[3.4,4.8,6.2,7.6,9.2];
const HY=H=>Math.max(H*.27,H*.175+26+Math.min(34,H*.075));
/* ---------- 七個遊戲 ---------- */
const GM={
/* 第五冊　高老莊：左右輪流點，一下一口 */
bun:{book:5,at:[3,10,19,'蒸包子大嬸','v_baker'],t:'吃包子大賽',bg:'bg5_3',T:10,two:1,L:['左手','右手'],unit:'個',best:'n',
 hi:'左右輪流狂點！一下吃一個包子',
 ask:[['蒸包子大嬸','今天包子蒸太多了！誰來跟豬八戒比，十秒內誰吃得多？'],['小紅帽','豬八戒？那不是穩輸的嗎？'],['蒸包子大嬸','他早餐吃了三十個、點心吃了二十個，現在是最飽的時候。這叫「趁飽打劫」。']],
 init:s=>{s.n=s.m=0;s.f=foe(SPD[s.lv]);s.fly=[];s.pa=s.pb=0;s.bp=[0,0];},
 tap(s,k){s.n++;s.pa=1;s.fly.push({k,w:0,t:0});Z_(.05,{vol:.3,f:900+R()*500,type:'bandpass'});if(s.n%25===0){s.bp[0]=1.1;T_(120,.4,{type:'sawtooth',to:70,vol:.3});}},
 step(s,dt){const a=s.f(dt);for(let i=0;i<a;i++){s.m++;s.pb=1;s.fly.push({k:i&1,w:1,t:0});if(s.m%25===0){s.bp[1]=1.1;T_(80,.5,{type:'sawtooth',to:45,vol:.3});}}},
 draw(g,W,H,s,dt){const u=Math.min(W*.3,H*.17),gy=H*.645,ty=H*.565,xa=W*.18,xb=W*.79,c=W*.475;s.pa=Math.max(0,s.pa-dt*8);s.pb=Math.max(0,s.pb-dt*8);sha(g,xa,gy,u*.5);sha(g,xb,gy,u*.65);
  const ch=(n,p)=>({sx:1+Math.min(.22,n*.0025)+p*.07,sy:1-p*.05});pic(g,'fire',xa,gy,u*1.55,ch(s.n,s.pa));pic(g,'bajie',xb,gy,u*1.8,{...ch(s.m,s.pb),flip:0});
  for(const [x,n] of [[c-u*.42,s.n],[c+u*.42,s.m]]){const k=Math.max(1,6-Math.floor(n/14)%6);for(let i=0;i<k;i++){const y=ty-u*.15*(i+1);rr(g,x-u*.36,y,u*.72,u*.15,5,i%2?'#d8a860':'#e4b870','#5a3416',3);ln(g,[[x-u*.32,y+u*.075],[x+u*.32,y+u*.075]],2,'#a87838');}const y=ty-u*.15*k;for(let i=-1;i<2;i++)bun(g,x+i*u*.2,y,u*.13);if(!s.over)for(let i=0;i<3;i++){const q=(s.now/900+i/3)%1;el(g,x+Math.sin(q*6+i)*u*.12,y-u*.15-q*u*.45,u*.09*(1+q),u*.07*(1+q),`rgba(255,255,255,${.4*(1-q)})`);}}
  rr(g,W*.05,ty,W*.9,H*.026,8,'#b0603a','#4a2412',4);for(const x of [W*.12,W*.88])rr(g,x-W*.02,ty+H*.026,W*.04,H*.09,3,'#8a4426','#4a2412',3);
  s.fly=s.fly.filter(b=>{b.t+=dt*5.5;const x0=b.w?c+u*.42:c-u*.42,x1=b.w?xb-u*.3:xa+u*.12,y0=ty-u*.5,y1=gy-u*(b.w?1.2:1.02),q=b.t;bun(g,x0+(x1-x0)*q,y0+(y1-y0)*q-Math.sin(q*3.14)*u*.5,u*.13*(1-q*.35),q*5);return b.t<1;});
  s.bp.forEach((v,i)=>{if(v>0){s.bp[i]=v-dt;txt(g,'嗝～',i?xb-u*.6:xa+u*.5,gy-u*(i?1.8:1.5)-(1.1-v)*30,u*.3,'#ffe27a','center',i?.15:-.15);}});vs(g,W,H,s,'小紅帽','豬八戒');},
 win:s=>s.n>s.m,end:(s,w)=>w?[['豬八戒',`嗝！${s.n} 個？你這個紅帽子，胃是接到別人家去了嗎？`],['蒸包子大嬸','恭喜你！獎品是……再來一籠！'],['小紅帽','我現在看到圓的東西就怕。']]:[['豬八戒',`我 ${s.m} 個，你 ${s.n} 個。承讓承讓，我還沒開始認真吃呢。`],['蒸包子大嬸','兩隻大拇指左右輪流點，會快很多喔！']],
 sci:['蒸包子大嬸','包子裡的澱粉，嘴巴的唾液就會先分解一點點，所以嚼久了會甜。你們兩個用吞的，當然吃不出來。']},
/* 第五冊　火焰山：真扇子狂點，假扇子停手 */
fan:{book:5,at:[6,7,22,'借扇子的土地婆','grandma'],t:'狂搧芭蕉扇',bg:'bg5_6',T:25,L:['搧！'],unit:'秒',best:'t',
 hi:'綠扇子狂點！紅扇子是假的，快停手',
 ask:[['借扇子的土地婆','火又燒起來了！這裡有一把芭蕉扇，拜託你搧一搧。'],['小紅帽','上次孫悟空借到的是假扇子，越搧火越大。這把是真的吧？'],['借扇子的土地婆','我也分不出來。它一下子是真的，一下子是假的。'],['小紅帽','……這是什麼「扇」變的東西！']],
 init:s=>{s.f=90;s.real=1;s.sw=2;s.ang=0;s.hit=0;s.gs=[];s.bad=0;s.grow=[3,5,7,9,11][s.lv];s.fire=90;},
 tap(s){s.hit=1;if(s.real){s.f-=2.6;s.gs.push({t:0,y:R()});Z_(.12,{vol:.28,f:700,type:'bandpass'});}else{s.f+=4.5;s.bad=.5;Z_(.2,{vol:.45,f:260});T_(160,.15,{type:'sawtooth',to:90,vol:.2});}s.f=cl(s.f,0,110);},
 step(s,dt,t){s.sw-=dt;if(s.sw<=0){s.real^=1;s.sw=s.real?1.3+R()*1.6:.7+R()*.8;T_(s.real?880:220,.12,{type:'square',vol:.12});}if(s.f<=.5){s.f=0;s.n=1;s.tt=t;s.done=1;return;}if(s.real)s.f=Math.min(110,s.f+s.grow*dt);},
 draw(g,W,H,s,dt){s.fire+=(s.f-s.fire)*Math.min(1,dt*8);s.hit=Math.max(0,s.hit-dt*7);const u=Math.min(W*.3,H*.17),gy=H*.66,fx=W*.72,k=s.fire/100;
  if(s.fire>1){g.save();g.globalCompositeOperation='lighter';const a=g.createRadialGradient(fx,gy-u*k,0,fx,gy-u*k,u*2.4*(k+.2));a.addColorStop(0,'rgba(255,130,30,.32)');a.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=a;g.fillRect(0,0,W,H);g.restore();
   for(const [c,z] of [['#e2401a',1],['#ff8a1a',.72],['#ffd84a',.42]])for(let i=-2;i<3;i++){const h=u*2.5*k*z*(1-Math.abs(i)*.2)*(.88+.12*Math.sin(s.now/90+i*2)),w=u*.34*(k*.6+.4)*z,x=fx+i*w*1.05,lean=s.real?s.hit*u*.35:0;g.fillStyle=c;g.beginPath();g.moveTo(x-w,gy);g.quadraticCurveTo(x-w*.9,gy-h*.55,x+lean+Math.sin(s.now/120+i)*w*.4,gy-h);g.quadraticCurveTo(x+w*.9,gy-h*.5,x+w,gy);g.fill();}}else{for(let i=0;i<4;i++){const q=(s.now/1400+i/4)%1;el(g,fx+Math.sin(q*5+i)*20,gy-q*u*1.6,u*.16*(1+q),u*.13*(1+q),`rgba(230,230,235,${.6*(1-q)})`);}}
  s.gs=s.gs.filter(o=>{o.t+=dt*3;const x=W*.4+o.t*W*.34,y=gy-u*(.4+o.y*1.3);g.globalAlpha=Math.max(0,1-o.t);ln(g,[[x-u*.4,y],[x,y-4],[x+u*.18,y-u*.1]],5,'#fff');g.globalAlpha=1;return o.t<1;});
  const c=s.real?['#3aa04a','#1a5a2a','#a8e08a']:['#e24a3a','#7a1418','#ffb08a'],sz=s.real?1:1.06+.05*Math.sin(s.now/60);g.save();g.translate(W*.3,gy-u*.5);g.rotate(-.05+s.hit*.8);g.scale(sz,sz);const fk=picOK(s.real?'x_fan':'x_fan2');if(fk){const h=u*2.35,w=h*fk.naturalWidth/fk.naturalHeight;g.drawImage(fk,-w/2,-h*.7,w,h);}else{rr(g,-u*.05,-u*.1,u*.1,u*.7,4,'#8a5a30','#3a2010',3);g.fillStyle=c[0];g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-u*.8,-u*.3,-u*.55,-u*1.3,0,-u*1.5);g.bezierCurveTo(u*.55,-u*1.3,u*.8,-u*.3,0,0);g.stroke();g.fill();ln(g,[[0,0],[0,-u*1.42]],5,c[1]);for(let i=1;i<6;i++)for(const d of [-1,1])ln(g,[[0,-u*.2*i],[d*u*(.44-Math.abs(i-3)*.06),-u*(.2*i+.2)]],2.5,c[2]);}g.restore();
  sha(g,W*.17,gy,u*.5);pic(g,'fire',W*.17,gy,u*1.55,{r:s.hit*.06});
  if(!s.over)txt(g,s.real?'真扇子，狂點！':'假的！停手！',W/2,HY(H),Math.min(W*.085,40,H*.075),s.real?'#d8ff9a':'#ff9a8a');if(s.bad>0){s.bad-=dt;txt(g,'火更大了！',fx,gy+u*.38,Math.max(15,u*.27),'#ffd84a');}
  bar(g,W,H,H*.175,s.fire/110,'#ff6a2a','火勢 '+Math.round(s.fire));},
 win:s=>!!s.n,score:s=>s.n?+s.tt.toFixed(1):0,low:1,end:(s,w)=>w?[['借扇子的土地婆',`${s.tt.toFixed(1)} 秒就搧熄了！你的手腕是租來的嗎？`],['小紅帽','明天我可能沒辦法舉手發問了。']]:[['借扇子的土地婆','火還沒熄……眉毛倒是先少了一半。'],['小紅帽','紅扇子出現的時候要忍住，手比腦袋快真的很可怕。']],
 sci:['借扇子的土地婆','用力搧，熱會被風帶走，溫度降到燃點以下，火就熄了。可是小小搧，只是多送氧氣給它，火反而更旺！']},
/* 第一冊：吸飽再吹，肺會空 */
blow:{book:1,at:[0,9,30,'氣球小販','v_trader'],when:()=>cleared(5),t:'吹氣球大賽',bg:'mg_b1_lunch',T:30,L:['吹！'],unit:'秒',best:'t',
 hi:'狂點吹氣！肺空了，放開手吸一口氣',
 ask:[['氣球小販','吹氣球大賽！誰先把氣球吹破，誰就贏。對手是……大野狼。'],['小紅帽','他不是專門吹房子的嗎！'],['迷信大野狼','房子我都吹倒兩間了，氣球算什麼。呼——哈——']],
 init:s=>{s.a=100;s.n=s.m=0;s.id=9;s.f=foe(SPD[s.lv]*.78);s.p=0;s.wf=0;s.em=0;},
 tap(s){s.id=0;if(s.a<7){s.em=.6;T_(200,.1,{type:'square',to:120,vol:.12});return;}s.a-=7;s.n+=1.75;s.p=1;Z_(.09,{vol:.3,f:1200,type:'bandpass'});T_(240+s.n*3,.07,{type:'sine',vol:.12});},
 step(s,dt,t){s.id+=dt;if(s.id>.28)s.a=Math.min(100,s.a+dt*190);const k=s.f(dt);if(k){s.m+=k*1.3;s.wf=1;}s.n=Math.max(0,s.n-dt*1.2);if(s.n>=100||s.m>=100){s.done=1;s.tt=t;Z_(.3,{vol:.8,f:1800});snd('hit');}},
 draw(g,W,H,s,dt){s.p=Math.max(0,s.p-dt*7);s.wf=Math.max(0,s.wf-dt*6);s.em=Math.max(0,s.em-dt);const u=Math.min(W*.3,H*.17),gy=H*.66;[[.24,s.n,'#e2453a','fire',1.5,s.p,0],[.76,s.m,'#7a6ad0','boss',1.75,s.wf,1]].forEach(([x,v,c,k,h,p,f])=>{const X=W*x,z=u*(.18+Math.min(100,v)*.0085)*(1+p*.05),by=gy-u*h-z*1.12-u*.02;sha(g,X,gy,u*.5);pic(g,k,X,gy,u*h,{sx:1+p*.05-(k==='fire'&&s.id>.28&&s.a<99?-.08:0),sy:1-p*.03});if(v>=100){for(let i=0;i<14;i++){const a=i*.45,q=u*(.5+.4*(i%3));ln(g,[[X+Math.cos(a)*q,by+Math.sin(a)*q],[X+Math.cos(a)*q*1.3,by+Math.sin(a)*q*1.3]],8,i%2?c:'#fff');}txt(g,'啪！',X,by+u*.15,u*.55,'#ffe27a');return;}
    const j=v>75?Math.sin(s.now/28)*(v-75)*.12:0;g.strokeStyle='#fff';g.lineWidth=6;el(g,X+j,by,z,z*1.12,c);g.stroke();el(g,X+j-z*.35,by-z*.42,z*.2,z*.28,'rgba(255,255,255,.55)',.5);g.fillStyle=c;g.beginPath();g.moveTo(X+j,by+z*1.08);g.lineTo(X+j-7,by+z*1.08+12);g.lineTo(X+j+7,by+z*1.08+12);g.fill();txt(g,Math.floor(v)+'%',X+j,by+z*.12,Math.max(15,z*.42));});
  bar(g,W,H,H*.7,s.a/100,s.a<22?'#e2453a':'#5ab0e8',s.a<22?'肺空了！放開手吸氣':'肺裡的空氣');if(s.id>.28&&s.a<99&&!s.over)txt(g,'吸——',W*.24,gy-u*.4,u*.3,'#c8f0ff');},
 win:s=>s.n>=100,score:s=>s.n>=100?+s.tt.toFixed(1):0,low:1,end:(s,w)=>w?[['迷信大野狼','怎麼可能……我可是專業的！'],['小紅帽','你一直吐氣，都沒有好好吸氣呀。'],['迷信大野狼','難怪我每次吹完房子，都看到星星。']]:[['迷信大野狼','哈哈哈！論「吹」牛，沒有人贏得過我！'],['氣球小販','訣竅是：吹到快沒氣就放手，吸飽了再衝！']],
 sci:['氣球小販','吸氣的時候，肋骨往上、橫膈往下，胸腔變大，空氣就進到肺裡。肺自己可是沒有肌肉的喔！']},
/* 第二冊：左右腳輪流划，同一腳划兩次會打轉 */
swim:{book:2,at:[2,12,7,'青蛙裁判','b_frogm'],t:'划水大賽跑',bg:'bg2_2',T:30,two:1,strict:1,L:['左腳','右腳'],unit:'秒',best:'t',
 hi:'左右腳輪流划！同一腳划兩次會原地打轉',
 ask:[['青蛙裁判','呱！划水大賽，游到對岸的蘆葦就贏。對手是坐在木盆裡的火雞老爺。'],['火雞老爺','我可是用兩根湯匙划的，非常公平！'],['小紅帽','醜小鴨，靠你了。左腳右腳要輪流喔。']],
 init:s=>{s.n=s.m=0;s.x=s.y=0;s.D=90;s.f=foe(SPD[s.lv]);s.sp=0;s.sp1=[];s.k=0;},
 tap(s,k){s.n++;s.k=k;s.sp1.push({x:0,t:0,w:0});Z_(.1,{vol:.25,f:600+R()*300,type:'bandpass'});},
 miss(s){s.sp=.7;snd('no');},busy:s=>s.sp>0,
 step(s,dt,t){s.sp=Math.max(0,s.sp-dt);const k=s.f(dt);s.m+=k;if(k)s.sp1.push({t:0,w:1});s.x+=(s.n-s.x)*Math.min(1,dt*7);s.y+=(s.m-s.y)*Math.min(1,dt*7);if(s.n>=s.D||s.m>=s.D){s.done=1;s.tt=t;}},
 draw(g,W,H,s,dt){const wy=H*.4,gy=H*.72;const a=g.createLinearGradient(0,wy,0,gy);a.addColorStop(0,'#8ad4ee');a.addColorStop(1,'#2a7ab8');g.fillStyle=a;g.fillRect(0,wy,W,H-wy);for(let r=0;r<7;r++)for(let i=0;i<8;i++){const y=wy+14+r*(gy-wy)/6.4,x=((i*W/6-s.x*W*.045*(1+r*.12)+r*47)%(W*1.33)+W*1.33)%(W*1.33)-W*.16;ln(g,[[x,y],[x+W*.05,y-3],[x+W*.1,y]],3,'rgba(255,255,255,.4)');}
  const u=Math.min(W*.27,H*.15),lane=[[s.x,H*.525,'b_turkey'],[s.x,H*.665,'b_ugly']],px=W*.3,fx=px+(s.D-s.x)*W*.045;
  if(fx<W*1.4)for(let i=0;i<4;i++)pic(g,'b_reed',fx+u*.5+i*12,H*(.47+i*.075),u*.95,{r:Math.sin(s.now/500+i)*.05});for(let i=0;i<7;i++){const q=8+i*14,x=px+(q-s.x)*W*.045;if(x>-40&&x<W+40){el(g,x,H*.585,u*.2,u*.07,'#4aa04a');el(g,x+u*.05,H*.583,u*.12,u*.04,'#7ac86a');}}
  const tx=px+(s.y-s.x)*W*.045,ty=H*.525+Math.sin(s.now/260)*3;s.sp1=s.sp1.filter(o=>{o.t+=dt*2.6;const X=o.w?tx-u*.4:px-u*.35,Y=o.w?ty:H*.665;for(let i=0;i<4;i++)el(g,X-o.t*u*(.3+i*.12),Y-Math.sin(o.t*3.1)*u*(.12+i*.07),5-o.t*3,5-o.t*3,'rgba(255,255,255,.9)');return o.t<1;});
  if(tx>-u&&tx<W+u){pic(g,'b_turkey',tx,ty+u*.02,u*1.02,{r:Math.sin(s.now/130)*.04});g.fillStyle='#a8683a';g.strokeStyle='#4a2812';g.lineWidth=4;g.beginPath();g.moveTo(tx-u*.55,ty-u*.28);g.lineTo(tx+u*.55,ty-u*.28);g.lineTo(tx+u*.42,ty+u*.06);g.lineTo(tx-u*.42,ty+u*.06);g.closePath();g.fill();g.stroke();ln(g,[[tx-u*.5,ty-u*.13],[tx+u*.5,ty-u*.13]],4,'#d8a860');}else txt(g,tx<0?'◀ 火雞老爺在後面':'火雞老爺在前面 ▶',tx<0?12:W-12,H*.5,16,'#fff',tx<0?'left':'right');
  const dy=H*.665+Math.sin(s.now/230)*4;el(g,px,dy+2,u*.55,u*.13,'rgba(255,255,255,.4)');g.save();g.beginPath();g.rect(-9,0,W+18,dy);g.clip();pic(g,'b_ugly',px,dy+u*.16,u*1.05,{flip:s.sp>0?Math.floor(s.sp*12)%2:1,r:(s.k?1:-1)*.05});g.restore();if(s.sp>0)txt(g,'打轉了！',px,dy-u*1.05,u*.26,'#ffe27a');
  rr(g,W*.08,H*.175,W*.84,12,6,'rgba(255,255,255,.65)','#3a2010',3);for(const [v,k,y] of [[s.y,'b_turkey',0],[s.x,'b_ugly',26]])pic(g,k,W*(.08+.84*cl(v/s.D)),H*.175+6+y,34);},
 win:s=>s.n>=s.D&&s.n>s.m-1e-9,score:s=>s.n>=s.D?+s.tt.toFixed(1):0,low:1,end:(s,w)=>w?[['火雞老爺','不公平！我的湯匙是喝湯用的，不是划船用的！'],['青蛙裁判','呱！醜小鴨勝！'],['醜小鴨','我……我第一次拿第一名。']]:[['火雞老爺','咕嚕咕嚕！薑還是老的辣，湯匙還是大的快！'],['青蛙裁判','划水要一左一右，亂按會打轉。穩穩來，反而快。']],
 sci:['青蛙裁判','鴨子腳趾中間有蹼，張開像一支槳，划一下就推很多水。我們青蛙也有，呱！']},
/* 第三冊：把溫度維持在綠色區 */
lamp:{book:3,at:[4,15,21,'擦燈學徒','v_boy'],t:'擦擦擦神燈',bg:'bg3_4',T:25,L:['擦！'],unit:'秒',best:'t',
 hi:'點快會變熱！讓溫度停在綠色區',
 ask:[['擦燈學徒','師傅要我擦一百盞燈，看哪一盞有精靈。我已經擦到手快冒煙了。'],['小紅帽','摩擦會生熱嘛。那精靈是被擦醒的，還是被燙醒的？'],['擦燈學徒','太冷他繼續睡，太燙他會罵人。要剛剛好，溫溫的。']],
 init:s=>{s.h=20;s.n=0;s.c=58;s.w=[17,14,12,10,8.5][s.lv];s.hot=0;s.p=0;s.dir=1;s.need=[6,7,8,9,10][s.lv];},
 busy:s=>s.hot>0,tap(s){s.h+=5.2;s.p=1;s.dir*=-1;Z_(.06,{vol:.26,f:2200+R()*900,type:'bandpass'});if(s.h>=98){s.hot=1.1;snd('hit');T_(700,.3,{type:'sawtooth',to:300,vol:.2});}},
 step(s,dt,t){if(s.hot>0){s.hot-=dt;s.h=Math.max(18,s.h-70*dt);return;}s.h=Math.max(0,s.h-(7+s.h*.42)*dt);if(s.lv>1)s.c=57+Math.sin(t*.8)*(4+s.lv*3);s.ok=Math.abs(s.h-s.c)<=s.w;s.n=cl(s.n+(s.ok?dt:-dt*.25),0,s.need);if(s.n>=s.need){s.done=1;s.tt=t;snd('win');}},
 draw(g,W,H,s,dt){s.p=Math.max(0,s.p-dt*8);const u=Math.min(W*.3,H*.17),gy=H*.66,q=s.n/s.need,x=W*.46;sha(g,x,gy,u*.9);
  if(q>0){const h=u*2.3*q;g.save();g.globalAlpha=.35+.55*q;for(let i=0;i<9;i++){const k=i/8;el(g,x+u*.72*(1-k)+Math.sin(s.now/300+i)*u*.12*(1-k*.5),gy-u*.62-h*k,u*(.1+.34*k*q),u*(.12+.2*k*q),i%2?'#7ac8f0':'#a8e0ff');}g.restore();if(q>.35){const y=gy-u*.62-h;g.globalAlpha=cl((q-.35)*2);el(g,x,y,u*.42*q,u*.38*q,'#7ac8f0');const e=q<1?.03:.075;for(const d of [-1,1]){el(g,x+d*u*.15*q,y,u*.055,u*e,'#1a3a6a');}g.strokeStyle='#1a3a6a';g.lineWidth=4;g.beginPath();g.arc(x,y+u*.1*q,u*.12*q,.2,2.9);g.stroke();el(g,x,y-u*.36*q,u*.2*q,u*.1*q,'#ffd34a');el(g,x,y-u*.42*q,u*.05,u*.05,'#e2453a');g.globalAlpha=1;if(q<.95)txt(g,'呼……',x+u*.7,y,u*.2,'#fff');}}
  const r=s.h/100,mix=(a,b)=>Math.round(a+(b-a)*cl(r*1.1-.1)),c=`rgb(${mix(226,255)},${mix(170,96)},${mix(60,40)})`;g.save();g.translate(x,gy+(s.hot>0?Math.sin(s.now/25)*4:0));g.strokeStyle='#5a3010';g.lineWidth=5;g.fillStyle=c;const P=f=>{g.beginPath();f();g.fill();g.stroke();};P(()=>{g.moveTo(-u*.25,0);g.lineTo(u*.25,0);g.lineTo(u*.12,-u*.14);g.lineTo(-u*.12,-u*.14);g.closePath();});g.beginPath();g.arc(-u*.72,-u*.38,u*.2,1,5.6);g.lineWidth=16;g.stroke();g.strokeStyle=c;g.lineWidth=8;g.stroke();g.strokeStyle='#5a3010';g.lineWidth=5;P(()=>{g.moveTo(-u*.62,-u*.42);g.quadraticCurveTo(-u*.4,-u*.1,0,-u*.12);g.quadraticCurveTo(u*.4,-u*.1,u*.86,-u*.6);g.lineTo(u*.7,-u*.66);g.quadraticCurveTo(u*.5,-u*.5,u*.3,-u*.52);g.quadraticCurveTo(0,-u*.62,-u*.62,-u*.42);});P(()=>{g.moveTo(-u*.26,-u*.52);g.quadraticCurveTo(0,-u*.86,u*.26,-u*.52);g.closePath();});P(()=>g.arc(0,-u*.76,u*.07,0,7));el(g,-u*.2,-u*.4,u*.16,u*.05,'rgba(255,255,255,.6)',-.1);g.restore();
  const bx=x+s.dir*u*.24*(1-s.p*.3);rr(g,bx-u*.2,gy-u*.42,u*.4,u*.24,9,'#c83a5a','#fff',4);for(let i=0;i<3;i++)ln(g,[[bx-u*.12+i*u*.12,gy-u*.38],[bx-u*.12+i*u*.12,gy-u*.22]],3,'#ff9ab0');pic(g,'aladin',W*.14,gy,u*1.25,{r:s.p*.04});if(s.hot>0)txt(g,'好燙好燙！',x,gy-u*1.1,u*.32,'#ffb08a');else if(s.ok)txt(g,'就是這個溫度！',W/2,HY(H),Math.min(W*.075,34,H*.075),'#d8ff9a');else txt(g,s.h<s.c?'太冷，點快一點':'太熱，慢一點',W/2,HY(H),Math.min(W*.075,34,H*.075),s.h<s.c?'#a8e0ff':'#ffb08a');
  const tx=W*.88,t0=H*.3,th=H*.32,Y=v=>t0+th*(1-v/100);rr(g,tx-13,t0-6,26,th+12,13,'#fff','#3a2010',4);rr(g,tx-9,Y(s.c+s.w),18,th*s.w/50,3,'#7ad86a');rr(g,tx-4,Y(s.h),8,t0+th-Y(s.h),4,'#e2453a');el(g,tx,t0+th+8,17,17,'#e2453a');ln(g,[[tx-22,Y(s.h)],[tx+16,Y(s.h)]],5,'#3a2010');bar(g,W,H,H*.175,q,'#5ab0e8','精靈醒了 '+Math.round(q*100)+'%');},
 win:s=>s.n>=s.need,score:s=>s.n>=s.need?+s.tt.toFixed(1):0,low:1,end:(s,w)=>w?[['燈裡的聲音','（伸懶腰）誰啊……溫度剛剛好，睡得真舒服。'],['擦燈學徒','真的有精靈！我要許願！'],['燈裡的聲音','本精靈今日公休。'],['小紅帽','那你出來做什麼？'],['燈裡的聲音','關燈。']]:[['擦燈學徒','精靈翻了個身，又睡著了。'],['小紅帽','不能一直衝，要點一點、停一停，讓溫度留在綠色那一段。']],
 sci:['擦燈學徒','摩擦會把動能變成熱能，所以冬天搓手會暖。搓太久……就變成「搓」火了。']},
/* 第四冊：巨人用力時頂住，喘氣時反攻 */
tug:{book:4,at:[6,14,26,'拔河裁判','v_farmer'],when:()=>cleared(5),t:'布萊梅拔河',bg:'mg_ff_all',T:20,L:['拉！'],unit:'秒',best:'t',
 hi:'狂點拉繩子！巨人喘氣時，衝最快',
 ask:[['拔河裁判','拔河大賽！布萊梅樂隊加小紅帽，對上……巨人一個人。'],['巨人','我會很小力的。真的。大概。'],['驢子','我負責最後面。因為我不想看到前面發生什麼事。']],
 init:s=>{s.p=0;s.v=0;s.r=[];s.G=1;s.ph=0;s.pt=1.6;s.n=0;s.k=0;s.base=[2.2,3.2,4.3,5.4,6.6][s.lv];},
 tap(s){s.r.push(s.tm);s.k=1;Z_(.05,{vol:.2,f:300,type:'lowpass'});},
 step(s,dt,t){s.tm=t;s.pt-=dt;if(s.pt<=0){s.ph=(s.ph+1)%2;s.pt=s.ph?1.1+R()*.5:1.6+R()*.9;if(s.ph){T_(98,.5,{type:'sawtooth',to:70,vol:.3});}}s.r=s.r.filter(a=>t-a<.7);const F=s.r.length/.7,B=s.base*(s.ph?1.75:.6);s.v+=((F-B)*.036-s.v)*Math.min(1,dt*6);s.p=cl(s.p+s.v*dt*1.15,-1,1);if(Math.abs(s.p)>=1){s.done=1;s.tt=t;}},
 draw(g,W,H,s,dt){s.k=Math.max(0,s.k-dt*7);const u=Math.min(W*.25,H*.135),gy=H*.655,m=W*.51-s.p*W*.08,ry=gy-u*.62,big=s.ph;ln(g,[[W/2,gy-u*.12],[W/2,gy+u*.35]],7,'#fff');sha(g,m+W*.29,gy+4,u*.7);
  const wob=big?Math.sin(s.now/40)*3:0;pic(g,'d_giant4',m+W*.29+wob,gy+6,u*2.15,{r:big?.13:-.03+Math.sin(s.now/400)*.02,sx:big?1.03:1});
  ln(g,[[m-W*.44,ry+6],[m-W*.2,ry+Math.sin(s.now/70)*2],[m,ry],[m+W*.24,ry-2]],13,'#6a4420');ln(g,[[m-W*.44,ry+6],[m-W*.2,ry+Math.sin(s.now/70)*2],[m,ry],[m+W*.24,ry-2]],8,'#d8b070');
  g.fillStyle='#e2453a';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(m-9,ry);g.lineTo(m+9,ry);g.lineTo(m+5,ry+u*.4);g.lineTo(m-5,ry+u*.4);g.closePath();g.stroke();g.fill();
  ['donkey','d_dog6','d_cat6','d_cock6'].forEach((k,i)=>{const x=m-W*(.43-i*.08);sha(g,x,gy,u*.32);pic(g,k,x,gy,u*[1.2,.98,.9,.85][i],{r:-.12-s.k*.1-(big?-.12:0)});});sha(g,m-W*.105,gy+5,u*.36);pic(g,'fire',m-W*.105,gy+5,u*1.12,{r:-.14-s.k*.12-(big?-.14:0)});
  txt(g,big?'巨人：嘿——咻！頂住！':'巨人在喘氣，快衝！',W/2,HY(H),Math.min(W*.068,34,H*.075),big?'#ffb08a':'#d8ff9a');const by=H*.185;rr(g,W*.1,by,W*.8,16,8,'#7a8ad8','#3a2010',4);rr(g,W*.1,by,W*.8*(.5+s.p*.5),16,8,'#e2654a');txt(g,'▼',W*(.5+s.p*.4),by-3,20,'#ffe27a');},
 win:s=>s.p>0,score:s=>s.p>=1?+s.tt.toFixed(1):0,low:1,end:(s,w)=>w?[['巨人','哇！我被一隻雞拉倒了！'],['公雞','請注意用詞。是一隻「歌手」。'],['拔河裁判','樂隊隊勝！繩子也鬆了一口氣。']]:[['巨人','對不起對不起！我剛剛只是想抓癢。'],['驢子','我現在離家更近了。大概近了十公尺。'],['拔河裁判','他喊「嘿咻」時先頂住，喘氣的時候再全力衝！']],
 sci:['拔河裁判','兩邊的拉力一樣大、方向相反，合力是零，繩子就不動。這叫「二力平衡」。']},
/* 第六冊：照順序「搗」和「翻」，越來越快 */
mochi:{book:6,at:[1,13,53,'麻糬師傅','j_ojisan'],t:'搗麻糬雙人組',bg:'',T:20,L:['搗！','翻！'],unit:'下',best:'n',seq:1,
 hi:'照圓圈的順序點，按錯會敲到手',
 ask:[['麻糬師傅','搗麻糬要兩個人：一個搗，一個翻。拍子對了是麻糬，拍子錯了是……手糬。'],['小紅帽','那是什麼？'],['麻糬師傅','腫起來的手。']],
 init:s=>{s.n=0;s.goal=[35,50,65,80,95][s.lv];s.q=[];s.ow=0;s.p=[0,0];s.fx=0;s.add();while(s.q.length<8)s.add();},
 add:s=>{const L=s.lv<1?[[0,1]]:s.lv<2?[[0,1],[0,1],[0,0,1]]:[[0,1],[0,0,1],[0,1,1],[0,0,0,1]];s.q.push(...L[Math.floor(R()*L.length)]);},
 busy:s=>s.ow>0,tap(s,k){if(k!==s.q[0]){s.ow=.65;snd('hit');T_(500,.2,{type:'square',to:200,vol:.2});return;}s.q.shift();if(s.q.length<8)s.add();s.n++;s.p[k]=1;if(k)Z_(.06,{vol:.3,f:1500,type:'bandpass'});else{T_(110,.12,{type:'sine',to:60,vol:.5});Z_(.05,{vol:.3,f:400});}if(s.n===s.goal)snd('ok');},
 step(s,dt){s.ow=Math.max(0,s.ow-dt);},
 draw(g,W,H,s,dt){if(!s.bgd){}const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,'#2a2f5a');a.addColorStop(.5,'#c86a5a');a.addColorStop(.62,'#ffd8a0');g.fillStyle=a;g.fillRect(0,0,W,H);el(g,W*.76,H*.3,W*.1,W*.1,'#fff1c0');for(let i=0;i<7;i++){const x=W*(i/6);ln(g,[[x,H*.13],[x,H*.16+Math.sin(i)*6]],3,'#5a2a2a');el(g,x,H*.185+Math.sin(i)*6,15,19,i%2?'#e2453a':'#fff4e0');}g.fillStyle='#6a4a5a';g.beginPath();g.moveTo(0,H*.5);for(let i=0;i<=8;i++)g.lineTo(W*i/8,H*(.46+.035*Math.sin(i*1.9)));g.lineTo(W,H);g.lineTo(0,H);g.fill();g.fillStyle='#c89a6a';g.fillRect(0,H*.565,W,H);for(let i=0;i<6;i++)ln(g,[[0,H*(.58+i*.03)],[W,H*(.58+i*.03)]],2,'rgba(90,50,20,.22)');
  s.p=s.p.map(v=>Math.max(0,v-dt*6));const u=Math.min(W*.3,H*.17),gy=H*.665,c=W/2,sq=s.p[0]*.16;sha(g,W*.17,gy,u*.5);sha(g,W*.83,gy,u*.5);pic(g,'fire',W*.17,gy,u*1.5,{r:s.p[0]*.08});pic(g,'j_ojisan',W*.83,gy,u*1.55,{r:-s.p[1]*.1,flip:1});
  sha(g,c,gy+6,u*.7);el(g,c,gy-u*.52-u*.1*(1-sq),u*.36*(1+sq),u*.24*(1-sq),'#fffdf4');el(g,c-u*.1,gy-u*.64,u*.1,u*.05,'#fff');if(s.p[1]>0)el(g,c+Math.sin(s.p[1]*3)*u*.16,gy-u*.72-s.p[1]*u*.22,u*.2,u*.13,'#fffdf4',s.p[1]*2);g.fillStyle='#8a5a34';g.strokeStyle='#4a2812';g.lineWidth=5;g.beginPath();g.moveTo(c-u*.52,gy-u*.5);g.quadraticCurveTo(c,gy-u*.3,c+u*.52,gy-u*.5);g.lineTo(c+u*.38,gy+4);g.lineTo(c-u*.38,gy+4);g.closePath();g.fill();g.stroke();ln(g,[[c-u*.44,gy-u*.22],[c+u*.44,gy-u*.22]],6,'#d8b070');
  g.save();g.translate(c-u*.62,gy-u*.95);g.rotate(-.75+s.p[0]*.95);rr(g,-u*.02,-u*.06,u*.62,u*.11,5,'#c89a5a','#4a2812',3);rr(g,u*.46,-u*.3,u*.24,u*.56,8,'#a8683a','#4a2812',4);g.restore();
  if(s.ow>0){txt(g,'痛痛痛！',W*.76,gy-u*1.7,u*.32,'#ffb08a','center',.1);el(g,W*.68,gy-u*.75,u*.14,u*.12,'#ff7a6a');}
  const z=Math.min(W*.075,32,H*.052),bw=Math.min(W*.92,z*14),bx=(W-bw)/2,x0=bx+z*2,y=H*.34;rr(g,bx,y-z*1.5,bw,z*3,z*1.4,'rgba(58,32,16,.82)');s.q.slice(0,7).forEach((k,i)=>{const r=i?z*.8:z*1.25,x=x0+i*(bw-z*3)/7+(i?z*.5:0);if(!i)el(g,x,y,r+6,r+6,'#ffe27a');el(g,x,y,r,r,'#fff');el(g,x,y,r*.88,r*.88,k?'#3a8ad0':'#e2553d');txt(g,k?'翻':'搗',x,y+r*.36,r);});
  bar(g,W,H,H*.215,s.n/s.goal,'#ffb0c0',s.n<s.goal?`${s.n}／${s.goal} 下`:`達標！${s.n} 下，繼續衝`);},
 win:s=>s.n>=s.goal,end:(s,w)=>w?[['麻糬師傅',`${s.n} 下！又 Q 又軟，連我奶奶都咬得動！`],['小紅帽','我的手也變得又 Q 又軟了。']]:[['麻糬師傅',`${s.n} 下，還差一點。現在這個……叫做「飯」。`],['小紅帽','先看下一個圓圈寫什麼，再按，比較不會敲到手。']],
 sci:['麻糬師傅','我們一直搗，動能變成熱能，麻糬摸起來就溫溫的。能量不會消失，只會換個樣子。肚子餓也一樣，只會換一個人餓。']}
};
function bun(g,x,y,r,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle='#fffaf0';g.strokeStyle='#5a3416';g.lineWidth=Math.max(2,r*.13);g.beginPath();g.moveTo(-r,0);g.bezierCurveTo(-r*1.1,-r*.9,-r*.35,-r*1.2,0,-r*1.35);g.bezierCurveTo(r*.35,-r*1.2,r*1.1,-r*.9,r,0);g.quadraticCurveTo(0,r*.22,-r,0);g.fill();g.stroke();g.lineWidth=Math.max(1.2,r*.07);g.beginPath();for(const a of [-.45,0,.45]){g.moveTo(0,-r*1.25);g.quadraticCurveTo(a*r*.6,-r,a*r*1.1,-r*.6);}g.stroke();g.restore();}
const bar=(g,W,H,y,v,c,t)=>{const h=Math.max(20,H*.028);rr(g,W*.08,y,W*.84,h,h/2,'rgba(40,24,14,.6)','#fff',3);rr(g,W*.08+3,y+3,(W*.84-6)*cl(v),h-6,h/2,c);txt(g,t,W/2,y+h*.76,h*.68);},
 vs=(g,W,H,s,a,b)=>{const y=H*.265,z=Math.min(W*.15,64,H*.105);txt(g,s.n,W*.24,y,z+s.pa*8,s.n>=s.m?'#ffe27a':'#fff');txt(g,s.m,W*.76,y,z+s.pb*8,s.m>s.n?'#ffb08a':'#fff');txt(g,a,W*.24,y+z*.42,z*.3);txt(g,b,W*.76,y+z*.42,z*.3);txt(g,'對',W/2,y-z*.1,z*.45);};
/* ---------- 共用外殼：倒數、計時、左右按鈕、鍵盤 ---------- */
const rec=id=>{save.tap=save.tap||{};return save.tap[id]=save.tap[id]||{lv:0,best:0,lose:0,win:0};},LVN=['熱身','普通','厲害','高手','傳說'];
function play(id,got){const G=GM[id],r=rec(id),who=G.at[3];got=got||{w:0,s:null};
 const s={lv:Math.min(4,r.lv),now:0};if(G.add)s.add=()=>G.add(s);G.init(s);let ph='cd',t=-3,last=-1,cd=4,ts=[],pr=[0,0],res='',nb=0,btn=null,wrong=0;
 window.j9show=true;const S=j9Scene('tap_'+id,'#7ac4ee','#e8c890','','',(g,W,H,now)=>{const dt=S.dt||.016;s.now=now;t+=dt;
  if(ph==='cd'){const c=Math.ceil(-t);if(c<cd&&c>0){cd=c;T_(520,.12,{type:'square',vol:.15});}if(t>=0){ph='go';t=0;T_(1040,.3,{type:'square',vol:.18});}}
  if(ph==='go'){G.step(s,dt,t);if(s.done||t>=G.T)fin();}
  if(G.bg)back(g,W,H,G.bg);G.draw(g,W,H,s,ph==='cd'?0:dt);
  /* 時間 */
  const left=ph==='cd'?G.T:Math.max(0,G.T-t),f=Math.min(W*.05,22);if(ph!=='end'){rr(g,W*.08,H*.118,W*.84,12,6,'rgba(40,24,14,.6)','#fff',3);rr(g,W*.08+2,H*.118+2,(W*.84-4)*left/G.T,8,4,left<3?'#ff5a3a':'#ffe27a');txt(g,left.toFixed(1)+' 秒',W/2,H*.118-7,f,left<3&&Math.floor(now/150)%2?'#ff9a8a':'#fff');}
  /* 大按鈕：畫在下面，但整個螢幕左右半邊都可以點 */
  if(ph!=='end'){pr=pr.map(v=>Math.max(0,v-dt*9));const n=G.L.length,y=H*.765,h=H-y-Math.max(14,H*.02),C=[['#e2553d','#9a2a18'],['#3a8ad0','#1a4a80']];for(let i=0;i<n;i++){const w=(W-36)/n-(n>1?5:0),x=18+i*(w+10),p=pr[i]*9,lit=n>1&&!G.seq&&ph==='go'&&last!==i&&last>=0;rr(g,x,y+9,w,h-4,22,C[i][1]);rr(g,x,y+p,w,h-13,22,C[i][0],lit?'#ffe27a':'#fff',lit?7:4);txt(g,G.L[i],x+w/2,y+p+h*.52,Math.min(h*.36,W*.11));}if(wrong>0){wrong-=dt;txt(g,'左右要輪流！',W/2,y-10,f*1.2,'#ffe27a');}}
  if(ph==='cd'){g.fillStyle='rgba(20,10,30,.42)';g.fillRect(0,H*.36,W,H*.25);txt(g,Math.max(1,Math.ceil(-t)),W/2,H*.52,Math.min(W*.3,130)*(1+.25*(-t-Math.floor(-t))),'#ffe27a');txt(g,G.hi,W/2,H*.585,Math.min(W*.92/G.hi.length,26));}
  else if(ph==='go'&&t<.7)txt(g,'開始！',W/2,H*.46,Math.min(W*.2,90),'#ffe27a','center',-.06);
  if(ph==='end'){const q=Math.min(1,t*3),z=Math.min(W*.18,84,H*.15);g.fillStyle='rgba(20,10,30,.5)';g.fillRect(0,H*.71,W,H);if(s.w)for(let i=0;i<46;i++){const a=(i*.618+t*.35*(1+i%3*.4))%1;g.save();g.translate((i*.377%1)*W,a*H*.75);g.rotate(t*4+i);g.fillStyle=['#ffd34a','#e2453a','#5ab06a','#3a8ad0','#fff'][i%5];g.fillRect(-5,-4,10,8);g.restore();}txt(g,s.w?'贏了！':'差一點！',W/2,H*.44,z*(1.6-.6*q),s.w?'#ffe27a':'#c8e0ff','center',-.05);txt(g,res,W/2,H*.755,Math.min(W*.92/res.length*1.6,24));if(nb)txt(g,'新紀錄！',W*.76,H*.36,z*.4,'#ff9ab0','center',.14);}
 });
 const c0=S.close;let off=false;S.close=()=>{if(off)return;off=true;window.j9show=false;removeEventListener('keydown',key);c0();if(got.s&&!S.again)after(id,got);};
 S.T.style.setProperty('left','12px','important');S.T.style.setProperty('right','auto','important');S.T.style.setProperty('width','max-content','important');S.T.style.setProperty('transform','none','important');S.T.style.setProperty('font-size','17px','important');S.T.style.background='rgba(40,24,14,.62)';S.T.style.borderRadius='12px';S.T.style.setProperty('padding','3px 12px','important');S.T.textContent=`${G.t}・${LVN[s.lv]}`;
 const press=k=>{if(ph!=='go'||t<.05)return;if(G.L.length<2)k=0;pr[k]=1;if(G.busy&&G.busy(s))return;if(ts.length&&performance.now()-ts[ts.length-1]<22)return;
  if(G.two&&k===last){if(G.strict){G.miss(s);last=-1;}else wrong=.5;return;}ts.push(performance.now());last=k;G.tap(s,k);};
 const cv=S.root.querySelector('canvas');cv.style.touchAction='none';for(const e of ['touchstart','touchmove','touchend','dblclick','contextmenu'])cv.addEventListener(e,ev=>ev.preventDefault(),{passive:false});
 cv.onpointerdown=e=>{e.preventDefault();press(e.clientX<innerWidth/2?0:1);};
 const key=e=>{if(e.repeat)return;const k={ArrowLeft:0,KeyA:0,KeyF:0,ArrowRight:1,KeyD:1,KeyJ:1,Space:0}[e.code];if(k===undefined)return;e.preventDefault();e.stopPropagation();press(k);};addEventListener('keydown',key,true);
 {const c1=S.close;S.close=()=>{removeEventListener('keydown',key,true);c1();};S.root.querySelector('button').onclick=()=>S.close();}
 const fin=()=>{ph='end';t=0;s.over=1;s.w=G.win(s);const v=G.score?G.score(s):Math.floor(s.n);nb=v&&(!r.best||(G.low?v<r.best:v>r.best))?1:0;if(nb)r.best=v;if(s.w){r.win++;r.lose=0;got.w++;if(r.lv<4)r.lv++;}else if(++r.lose>=3&&r.lv>0){r.lv--;r.lose=0;}
  const hz=ts.length/Math.max(1,Math.min(G.T,s.tt||G.T));got.s=s;got.hz=Math.max(got.hz||0,hz);res=`平均一秒點 ${hz.toFixed(1)} 下`+(r.best?`　最佳 ${r.best} ${G.unit}`:'');store();snd(s.w?'win':'no');
  setTimeout(()=>{if(off)return;btn=document.createElement('div');btn.style.cssText='position:absolute;left:0;right:0;bottom:max(22px,env(safe-area-inset-bottom,0px));display:flex;gap:12px;justify-content:center;padding:0 16px';const mk=(x,c,f)=>{const b=document.createElement('button');b.textContent=x;b.style.cssText=`flex:1;max-width:260px;min-height:68px;font-size:21px;font-weight:900;border:0;border-radius:18px;color:#fff;background:${c}`;b.onclick=f;btn.appendChild(b);};
   mk(s.w?(s.lv<4?`下一級：${LVN[r.lv]}`:'再一次'):'再一次','#e2553d',()=>{S.again=1;S.close();play(id,got);});mk('收工','#6a5a4a',()=>S.close());S.root.appendChild(btn);},900);};   // 等 0.9 秒才出現，免得還在狂點就按到
 window.__tap={S,s,press,get ph(){return ph;},get t(){return t;},set t(v){t=v;}};try{audioWake();}catch(e){}}
function after(id,got){const G=GM[id],w=got.w>0;say([...G.end(got.s,got.s.w),...(w?[G.sci]:[]),...j9Reward('tap_'+id+'_d',w?60+Math.min(3,got.w)*30:20)]);}
/* ---------- 放人物 ---------- */
for(const id in GM){const G=GM[id],[isl,x,y,who,art]=G.at;FACE[who]=FACE[who]||art;if(G.book!==BOOK||(BOOK>1&&BOOK<6&&isl!==(save.x7i||1)))continue;
 const ox=BOOK>1&&BOOK<6?-WOX:0,act=()=>{const r=rec(id),go=()=>play(id);say([...(r.best?[[who,`又來啦！你的最佳紀錄是 ${r.best} ${G.unit}。現在是「${LVN[r.lv]}」級。`]]:G.ask),[who,G.hi+'。準備好了嗎？']],[['來比！',go],['下次再說']]);};
 WALKERS.push({name:who,art,x:x+ox,y,hue:0,act,say:['……'],...(G.when?{when:G.when}:BOOK===6?{when:()=>typeof j9IslOpen!=='function'||j9IslOpen(0)}:{})});wander=null;
 const m0=typeof j9SQMark==='function'&&j9SQMark;if(m0)j9SQMark=o=>o&&o.name===who?(save.tap&&save.tap[id]&&save.tap[id].win?'':'？'):m0(o);}
window.TAP={GM,play};
/* 網址加 ?tap=代號：直接打開（測試用，要配對的那一冊，例如 ?b=5&tap=bun） */
{const id=(/[?&]tap=(\w+)/.exec(location.search)||[])[1];if(id&&GM[id]&&GM[id].book===BOOK){const go=()=>window.LD&&LD.on?setTimeout(go,150):play(id);setTimeout(go,400);}}
})();
