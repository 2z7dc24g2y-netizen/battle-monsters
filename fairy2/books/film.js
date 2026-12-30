// 童話勇者＋：電影工具箱＋總片頭（op）。畫法沿用 cine.js（舞台高 800、x 以 0 為中心，重要的東西放中間 ±330）。
// 每冊的島動畫另外寫在 books/film冊.js，用 FILMKIT.reg('id',{...}) 登記。看過的記在 save.quest.cin_id；片頭記在 localStorage fairy2.op（六冊共用）。
(()=>{'use strict';
const K=CINE.kit,{im,sp,lit,glow,cloud,sky,wash,sea,petals,stars,puff,sparks,burst,brush,strip,walk,idle,shadow,ridge,bolt,word,page:sheet,pages,book,cam,SFXS,NC,T,N_,ground,snowf,embers,smoke,flame,steam,cl,lerp,P,out,inn,io,back,R,nz,KAI,SANS,put}=K;
let g,VW;
const reg=(id,F)=>{const d=F.draw;F.draw=function(t){g=K.g;VW=K.VW;return d.call(this,t,g,VW);};CINE.FILM[id]=F;return F;};
Object.assign(NC,{'旁白':'#ffe6a8','媽媽':'#ffc8a8','奶奶':'#ffd0dc','獵人':'#a8e08a','大野狼':'#c8a0ff','迷信大野狼':'#c8a0ff','無知獸的黑影':'#c89aff','草屋小豬':'#ffe08a','木屋小豬':'#e8b888','磚屋小豬':'#ffb090','偷懶大熊':'#c8b8ff','傑克':'#a8e88a','吹牛魔王':'#ffc85a','小美人魚':'#8ae8f0','謠言海巫':'#d8a0ff','長靴貓':'#ffd24a','糊塗巨人':'#e8c090','大家':'#fff0b0'});
Object.assign(SFXS,{
 heart(){T(58,.22,'sine',.5,0,40);T(52,.26,'sine',.4,.2,36);},
 rise(){T(90,2.2,'sawtooth',.13,0,520);N_(2.2,.12,1800,'bandpass');},
 hit(){T(90,.9,'sine',.7,0,28);N_(.5,.5,900,'lowpass');N_(.25,.25,3800,'highpass');},
 slash(){N_(.16,.32,5200,'highpass');T(1900,.14,'sawtooth',.1,0,240);},
 whoosh(){N_(.55,.24,1500,'bandpass');T(240,.45,'sine',.12,0,900);},
 growl(){T(62,1.5,'sawtooth',.3,0,44);N_(1.4,.24,420,'lowpass');},
 flip(){N_(.2,.2,3200,'bandpass');T(520,.09,'triangle',.12,.03,880);},
 title(){T(65,2.6,'sine',.6,0,40);[262,392,523,659,784].forEach((f,i)=>T(f,2.2,'triangle',.14,i*.03));N_(1.2,.35,1200,'lowpass');N_(1.6,.12,6000,'highpass',.05);},
 plus(){[784,1047,1319,1568,2093].forEach((f,i)=>T(f,1.1,'triangle',.15,i*.05));T(110,.7,'sine',.5,0,50);N_(.4,.25,4000,'highpass');},
 knock(){for(const a of [0,.16,.32]){T(150,.12,'sine',.5,a,70);N_(.05,.25,900,'lowpass',a);}},
 yawn(){T(170,1.6,'sawtooth',.14,0,90);T(255,1.5,'triangle',.12,.05,130);N_(1.7,.24,600,'bandpass');},
 pop(){N_(.12,.6,2400,'bandpass');T(700,.16,'square',.16,0,90);},
 raspberry(){for(let i=0;i<22;i++)T(170-i*4,.05,'sawtooth',.16,i*.07,110);N_(1.5,.14,900,'bandpass');},
 sing(){[659,784,988,880,784,988,1319].forEach((f,i)=>{T(f,.7,'sine',.15,i*.28);T(f*2,.5,'sine',.04,i*.28);});},
 brick(){T(210,.07,'square',.12,0,120);N_(.07,.28,1300,'lowpass');},
 grow(){T(110,1.8,'sawtooth',.12,0,440);for(let i=0;i<8;i++)N_(.08,.16,2600,'bandpass',i*.2);},
 page(){[1047,1319,1568,2093].forEach((f,i)=>T(f,.9,'sine',.13,i*.1));T(131,1.2,'triangle',.2);}
});
/* ---- 共用畫法 ---- */
// 滿版圖：z 放大，fx fy＝要對準圖的哪裡（0～1）
function bg(n,z=1,fx=.5,fy=.5,a=1){const i=im(n);if(!i)return;
 // 手機橫放很寬：直式插圖改成中間放大半張、兩側用暗的同一張圖襯底，才不會切到頭
 if(n.startsWith('@cg_end')&&VW>1450&&a!==-1){bg(n,1,fx,fy,-1);wash('#1a0a18',.62);const w=1130*z,h=w*i.height/i.width,y=cl(400-fy*h,800-h,0);g.save();g.shadowColor='#000';g.shadowBlur=40;g.drawImage(i,-w/2,y,w,h);g.restore();return;}if(a===-1)a=1;const s=Math.max(VW/i.width,800/i.height)*z,w=i.width*s,h=i.height*s,x=cl(-fx*w,VW/2-w,-VW/2),y=cl(400-fy*h,800-h,0);g.save();g.globalAlpha*=a;g.drawImage(i,x,y,w,h);g.restore();}
const shake=(t,t0,d,a,f)=>{const k=1-P(t,t0,d);if(t<t0||k<=0)return f();g.save();g.translate(nz(t*31,1)*a*k,nz(t*29,5)*a*k);f();g.restore();};
// 集中線（往中心衝）
function rush(t,n,col='#fff',a=.6,cx=0,cy=400,r0=250){g.save();g.globalCompositeOperation='lighter';g.strokeStyle=col;g.lineCap='round';for(let i=0;i<n;i++){const an=R(i)*6.283,p=(R(i*3)+t*(1.6+R(i*7)*1.6))%1,r=lerp(1300,r0,p),l=90+R(i*5)*230;g.globalAlpha=a*Math.sin(p*3.14);g.lineWidth=1.5+R(i*9)*4;g.beginPath();g.moveTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r);g.lineTo(cx+Math.cos(an)*(r+l),cy+Math.sin(an)*(r+l));g.stroke();}g.restore();}
// 橫向速度線
function speed(t,n,dir=-1,col='#fff',a=.5){g.save();g.fillStyle=col;for(let i=0;i<n;i++){const p=(R(i)+t*(1.8+R(i*3)*2))%1,w=160+R(i*5)*420;g.globalAlpha=a*(.3+R(i*7)*.7);g.fillRect(dir*(p-.5)*(VW+900)-w/2,R(i*11)*800,w,1.5+R(i*13)*4);}g.restore();}
// 一刀：p 0→1
function slash(x,y,l,r,p,col='#fff'){if(p<=0||p>=1)return;const a=out(cl(p*2.4)),b=out(cl(p*2.4-.7)),w=26*(1-p);g.save();g.translate(x,y);g.rotate(r);g.globalCompositeOperation='lighter';for(const [k,c,al] of [[2.6,col,.35],[1,'#fff',1]]){g.fillStyle=c;g.globalAlpha=al*(1-p*.6);g.beginPath();g.moveTo(-l+2*l*b,0);g.quadraticCurveTo(-l+l*(a+b),-w*k,-l+2*l*a,0);g.quadraticCurveTo(-l+l*(a+b),w*k,-l+2*l*b,0);g.fill();}g.restore();}
const ring=(x,y,p,r,col='#fff',w=16)=>{if(p<=0||p>=1)return;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1-p;g.strokeStyle=col;g.lineWidth=w*(1-p)+1;g.beginPath();g.ellipse(x,y,out(p)*r,out(p)*r*.55,0,0,7);g.stroke();g.restore();};
// 殘影
const ghost=(n,x,y,h,dx,o={})=>{for(let i=4;i>0;i--)sp(n,x-dx*i,y,h,{...o,a:.13*(5-i)*.8});sp(n,x,y,h,o);};
// 旁白大字（置中，淡入淡出）
function narr(s,t,a,b,y=660,z=44){const p=Math.min(P(t,a,.5),1-P(t,b-.4,.4));if(p<=0||t<a)return;const L=s.split('\n');z=Math.min(z,VW*.92/Math.max(...L.map(l=>[...l].length)));g.save();g.globalAlpha=p;g.font=`800 ${z}px "Noto Serif TC","Songti TC",${KAI}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';L.forEach((l,i)=>{const Y=y+(i-(L.length-1)/2)*z*1.4;g.strokeStyle='rgba(20,8,32,.85)';g.lineWidth=z*.22;g.strokeText(l,0,Y);g.fillStyle='#fff6de';g.fillText(l,0,Y);});g.restore();}
const beam=(x,y,a,w,l,col,al)=>{g.save();g.translate(x,y);g.rotate(a);g.globalCompositeOperation='lighter';g.globalAlpha=al;const q=g.createLinearGradient(0,0,0,-l);q.addColorStop(0,col);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(-w*.12,0);g.lineTo(-w,-l);g.lineTo(w,-l);g.lineTo(w*.12,0);g.fill();g.restore();};
// 金色＋
function plus(x,y,s,r=0){g.save();g.translate(x,y);g.rotate(r);g.scale(s/40,s/40);const p=()=>{g.beginPath();[[-5,-16],[5,-16],[5,-5],[16,-5],[16,5],[5,5],[5,16],[-5,16],[-5,5],[-16,5],[-16,-5],[-5,-5]].forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();};g.lineJoin='round';p();g.strokeStyle='#7a2e12';g.lineWidth=6;g.stroke();const q=g.createLinearGradient(0,-16,0,16);q.addColorStop(0,'#fff6b0');q.addColorStop(.5,'#ffd23c');q.addColorStop(1,'#f29a12');g.fillStyle=q;g.fill();g.restore();}
// 發光的書頁（正式圖）
const leaf=(x,y,h,r=0,a=1)=>{glow(x,y-h*.5,h*1.3,'#ffd76a',.8*a);sp('@page',x,y,h,{r,a,mid:1});};
/* ---- 布景和共用橋段（各冊都能用） ---- */
const DAY={m:'#fff',rim:'#fffbe8'},EVE={g:['#fff0dc','#ffdcc0','#d8a0a0'],rim:'#fff0b8',rx:1.3},NGT={g:['#98a4e0','#a898d0','#8a7ab0'],rim:'#c8dcff'};
// 紙雕小島模型：s.c 草地色、s.it [[圖,x,y,高]…]、s.pre(q) 先畫的東西
const isle=(n,s)=>{if(im(n))return;const c=document.createElement('canvas');c.width=900;c.height=640;const q=c.getContext('2d');q.translate(450,0);
 const el=(y,rx,ry,f)=>{q.fillStyle=f;q.beginPath();q.ellipse(0,y,rx,ry,0,0,7);q.fill();};
 q.fillStyle='#8a5a34';q.beginPath();q.moveTo(-430,420);q.quadraticCurveTo(-330,560,-150,590);q.quadraticCurveTo(0,640,170,588);q.quadraticCurveTo(340,560,430,420);q.fill();q.fillStyle='#6e4426';for(let i=0;i<13;i++){q.beginPath();q.moveTo(-390+i*62,455);q.lineTo(-360+i*56,560-Math.abs(i-6)*9);q.lineTo(-345+i*62,455);q.fill();}
 el(420,438,122,'#fff6dc');el(416,428,114,'#5a8a3e');el(408,424,112,s.c);q.fillStyle='rgba(255,255,255,.22)';q.beginPath();q.ellipse(-70,390,270,56,0,0,7);q.fill();
 if(s.pre)s.pre(q);if(s.stalk){q.strokeStyle='#3f7a30';q.lineWidth=26;q.lineCap='round';q.beginPath();q.moveTo(110,400);q.bezierCurveTo(30,300,220,230,150,110);q.stroke();q.strokeStyle='#6ab84a';q.lineWidth=12;q.stroke();}
 [...s.it].sort((a,b)=>a[2]-b[2]).forEach(([k,x,y,h])=>{const i=im(k);if(!i)return;const w=h*i.width/i.height;q.fillStyle='rgba(30,40,10,.22)';if(y>200){q.beginPath();q.ellipse(x+8,y-4,w*.42,h*.07,0,0,7);q.fill();}q.drawImage(i,x-w/2,y-h,w,h);});put(n,c);};
function meadow(t,o={}){sky(...(o.sky||[[0,'#3f95e0'],[.5,'#a8def6'],[.75,'#fff2d0']]));if(o.sun!==0)glow(o.sx??VW*.3,150,360,o.sun||'#fff3b0',.75);for(let i=0;i<6;i++)cloud(((R(i)*VW*1.4+t*(o.wind||12))%(VW*1.4))-VW*.7,80+R(i*3)*190,260+R(i*5)*170,o.cl||'#ffffff',.65);ridge(560,130,2,o.r1||'#8cc6a0');ridge(610,80,6,o.r2||'#6cb478',1.5);
 for(let i=0;i<8;i++){const x=(i/7-.5)*VW*1.15,y=640+R(i*3)*18;if(Math.abs(x)>(o.gap??250))sp('@tree',x,y,210+R(i*5)*90,{L:o.L||null,r:Math.sin(t*1.2+i)*.012*(o.sway||1)});}ground(620,o.g1||'#5a9a44',o.g2||'#7cc05c');}
const fgTree=(t,L)=>{for(const s of [-1,1])sp('@tree',s*(VW*.5+20),900,560,{L:L||{m:'#4a6a48'},r:s*.03+Math.sin(t+s)*.01,flip:s>0});};
const wind=(t,n,c='#fff',a=.6)=>{g.save();g.strokeStyle=c;g.lineCap='round';for(let i=0;i<n;i++){const p=(R(i)+t*(.7+R(i*3)*.6))%1,x=(p-.5)*(VW+500),y=150+R(i*7)*520;g.globalAlpha=a*Math.sin(p*3.14);g.lineWidth=3+R(i*5)*4;g.beginPath();g.moveTo(x-150,y);g.bezierCurveTo(x-50,y-26,x+30,y+26,x+110,y);g.quadraticCurveTo(x+165,y-26,x+128,y-44);g.stroke();}g.restore();};
const zz=(x,y,t,n=3)=>{for(let i=0;i<n;i++){const p=(t*.45+i/n)%1;word('Z',x+p*90+Math.sin(p*6)*14,y-p*190,34+p*50,{a:Math.sin(p*3.14),c:'#d8ccff',st:'#3a2a6a'});}};
const dizzy=(x,y,t,r=80)=>{for(let i=0;i<5;i++){const a=t*4+i*1.257;word('★',x+Math.cos(a)*r,y+Math.sin(a)*r*.28,34,{c:'#ffe25a',st:'#7a4a10'});}};
const qs=(t,n,a=1)=>{for(let i=0;i<n;i++){const an=t*1.1+i*6.283/n,rr=230+50*Math.sin(t*2+i);word('？',Math.cos(an)*rr,360+Math.sin(an)*rr*.5,70+20*Math.sin(t*3+i),{a,c:'#e8c0ff',st:'#3a1454'});}};
const waveFg=(t,y,c,a=1,s=0)=>{g.save();g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.moveTo(-VW,900);for(let x=-VW;x<=VW;x+=20)g.lineTo(x,y+Math.sin(x*.012+t*1.8+s)*16+Math.sin(x*.027-t*1.2+s)*8);g.lineTo(VW,900);g.fill();g.restore();};
function nightSea(t,o={}){sky([0,'#0a1238'],[.45,o.mid||'#24407e'],[.6,o.hz||'#7a9ad0']);stars(t,70,o.st??1);const mx=o.mx??-VW*.24;glow(mx,150,260,'#cfe4ff',.55);glow(mx,150,74,'#f8fbff',1);sea(440,t,'#3a62a8','#0a1c4a','#dfeeff',mx);for(let i=0;i<4;i++)cloud(((R(i)*VW*1.4+t*9)%(VW*1.4))-VW*.7,120+R(i*3)*150,320,'#5a78b8',.45);}
const notes=(x,y,t,n,a=1)=>{for(let i=0;i<n;i++){const p=(t*.32+i/n)%1;word(i%2?'♪':'♫',x+p*(i%3-1)*230+Math.sin(t*2+i)*26,y-p*330,46+p*20,{a:a*Math.sin(p*3.14),c:'#c8f4ff',st:'#143a6a',r:Math.sin(t+i)*.3});}};
/* ---- 共用橋段：黑影逃走、拿回書頁 ---- */
function shadowOut(t,t0,x=0){const p=P(t,t0,2.6);if(p<=0||p>=1)return;const a=Math.min(1,p*5)*(1-P(p,.75,.25));glow(x,360,430,'#7a1ab8',.55*a,'source-over');sp('@shadow',x+Math.sin(t*5)*14,lerp(760,520,io(p)),lerp(260,470,out(p)),{a,r:Math.sin(t*3)*.05});for(let i=0;i<14;i++){const k=(t*.9+R(i))%1;glow(x+(R(i*3)-.5)*330,700-k*560,40+k*40,'#5a1a90',a*.5*Math.sin(k*3.14),'source-over');}}
// t0 起約 4 秒：書頁從天而降、小紅帽接住、毛筆字
function pageGet(t,t0,w,n,o={}){const u=t-t0;if(u<0)return;sky([0,'#7a3a10'],[.5,'#e89a34'],[1,'#fff0b4']);burst(0,300,t*1.4,'#fff6c8',.42);glow(0,300,620,'#fff3c0',.8);const e=out(P(u,.1,1.5)),y=lerp(-160,330,e)+Math.sin(t*2)*8;for(let i=-3;i<4;i++)beam(0,y+40,3.14+i*.22,60,520,'rgba(255,246,200,.8)',.18);leaf(0,y+215,250,Math.sin(t*1.6)*.12+(1-e)*7);
 const who=o.who||[['@fire',0,330]];who.forEach(([k,x,h],i)=>sp(k,x,lerp(1180,885,out(P(u,.5+i*.1,.7)))-Math.abs(Math.sin(t*5+i))*10*P(u,1.4,.3),h,{L:{m:'#fff4e0',rim:'#fff6c8',rx:0,ry:1.8}}));for(let i=0;i<34;i++){const k=(R(i)+t*.3)%1;glow((R(i*3)-.5)*VW,820-k*860,6+R(i*5)*12,'#fff2b0',Math.sin(k*3.14));}
 ring(0,420,P(u,1.4,.8),800,'#fff6c0',40);brush(w,0,130,150,u-1.45);strip(o.strip||'奪回《知識之書》第'+n+'頁',0,246,34,u-1.95,'#8a2a14');wash('#fff',1-P(u,0,.35));}
const PSN=t0=>[[t0,'whoosh'],[t0+1.4,'page'],[t0+1.5,'gong']];
const ALLH={fire:'@fire',earth:'@earth',wood:'@wood',water:'@water',lightning:'@lightning'};
const SEA={s0:'#5ec0dc',s1:'#175a9a',gl:'#ffffff',cl:'#ffffff'};
const talk=(k,x,y,h,t,on,o={})=>{const j=on?Math.abs(Math.sin(t*9))*8:0;shadow(x,y+4,h*.3);sp(k,x,y-j,h,{sy:1+Math.sin(t*2.4+x)*.012,...o});};

window.FILMKIT={reg,bg,shake,rush,speed,slash,ring,ghost,narr,beam,plus,leaf,DAY,EVE,NGT,isle,meadow,fgTree,wind,zz,dizzy,qs,waveFg,nightSea,notes,shadowOut,pageGet,PSN,SEA,talk};

/* ===== 總片頭（44 秒，配魔王曲：前段低沉，38 秒最大聲） ===== */
const WD=[['第一冊','小紅帽與五座童話島',['a/97def33910.webp'],[[.5,.46]],'#ff8a5a'],['第二冊','花園與動物國',['art/ult_thumb.webp','art/ult_duck.webp'],0,'#ffb0d0'],['第三冊','一千零一夜',['art/ult_aladin.webp','art/ult_sinbad.webp'],0,'#ffd06a'],['第四冊','格林魔法廚房',['art/ult_snow.webp','art/ult_gretel.webp'],0,'#c8a0ff'],['第五冊','西遊記',['art/ult_wukong.webp','art/ult_baima.webp'],0,'#ffb84a'],['第六冊','日本童話',['art/cv_b6.webp'],[[.5,.5]],'#ff9aba']];
const TEAM=[['@fire','小紅帽','火','#ff5a2a','#7a1408'],['@earth','磚屋小豬','土','#e8a04a','#5a3010'],['@wood','傑克','木','#6ac84a','#144a1c'],['@water','小美人魚','水','#4ac0f0','#0c3a78'],['@lightning','長靴貓','雷','#b07aff','#2a1468']];
const imgs=[...WD.flatMap(w=>w[2]),'@cg_story2'];
function nightBook(t,k){sky([0,'#0a0820'],[.55,'#231a52'],[1,'#5a3a7a']);stars(t,90);for(let i=0;i<5;i++)cloud(((R(i)*VW*1.5+t*10)%(VW*1.5))-VW*.75,640+R(i*3)*120,420,'#3a2a6a',.7);const y=520+Math.sin(t*1.3)*8;for(let i=-3;i<4;i++)beam(0,y-30,i*.2+Math.sin(t*.5+i)*.05,90,560,'rgba(255,220,120,.9)',.16*k);glow(0,y-20,420,'#ffcf6a',.7*k);book(0,y,250);for(let i=0;i<26;i++){const p=(R(i)+t*.16)%1;glow((R(i*3)-.5)*340*(1+p),y-40-p*460,5+R(i*5)*8,'#ffe9a8',Math.sin(p*3.14)*k);}}
reg('op',{name:'總片頭',len:44.5,wait:14,bgm:'boss',sync:1,load:[...imgs,'@page','@shadow','@ignorance','@cloud','@golem','@ink','@mush',...TEAM.map(x=>x[0])],drop:imgs,
 sub:[],
 snd:[[.4,'chime'],[4.9,'heart'],[5.9,'heart'],[6.9,'growl'],[8.2,'roar'],[9.75,'slash'],[9.95,'slash'],[10.15,'slash'],[10.3,'hit'],...WD.flatMap((w,i)=>[[11.9+i*2.3,'flip'],[12+i*2.3,'whoosh']]),[26,'heart'],[27.8,'chime'],...TEAM.map((x,i)=>[29+i*.72,'boom']),[32.7,'rise'],[34.6,'roar'],[36.6,'whoosh'],[37.3,'hit'],[38.4,'title'],[40.05,'plus']],
 draw(t){
  if(t<5){g.save();cam(lerp(1.5,1,io(P(t,0,4.6))),0,lerp(520,400,io(P(t,0,4.6))));nightBook(t,P(t,.3,1.4));g.restore();narr('很久以前，所有的童話\n都寫在同一本書裡。',t,.7,2.9,722,40);narr('《知識之書》',t,3,4.95,170,78);wash('#05030c',1-P(t,0,1));}
  else if(t<10.3){const u=t-5;shake(t,8.2,1.3,26,()=>{g.save();cam(1+u*.03);sky([0,'#07040f'],[.5,'#24104a'],[1,'#5a1a6a']);for(let i=0;i<7;i++)cloud(((R(i)*VW*1.5-t*40)%(VW*1.5)+VW*1.5)%(VW*1.5)-VW*.75,90+R(i*3)*560,520,'#1a0a34',.85);
    const e=P(u,.2,2.4);sp('@shadow',0,lerp(900,800,e),lerp(560,760,e),{a:e*(1-P(u,2.9,.5)),L:{sil:'#0a0414',rim:'#7a2ad0'}});for(const s of [-1,1]){const b=out(P(u,.9,.25))*(u>1.6&&u<1.72?.1:1)*(1-P(u,2.9,.3));glow(s*62,lerp(420,390,e),70*b,'#ffe24a',b);g.save();g.globalAlpha=b;g.fillStyle='#fff6a0';g.beginPath();g.ellipse(s*62,lerp(420,390,e),26,9*b,s*.35,0,7);g.fill();g.restore();}
    const r=P(u,3,.35);if(r>0){glow(0,470,620,'#a02ae0',.6*r);rush(t,46,'#d08aff',.5*r);sp('@ignorance',0,800+Math.sin(t*3)*4,lerp(1050,720,out(r)),{a:r,L:{m:'#d8b8ff',rim:'#ff7ae0'},r:Math.sin(t*26)*.012*(1-P(u,4,.6))});}
    if((t>6.2&&t<6.35)||(t>7.95&&t<8.15)){bolt((R(Math.floor(t))-.5)*VW*.7,0,(R(Math.floor(t)+4)-.5)*VW*.5,520,Math.floor(t*3));wash('#c8b0ff',.35);}g.restore();});
    narr('直到有一天……',t,5.1,6.9,690);brush('無知獸',0,640,150,t-8.25,{c:'#e8a0ff',c2:'#8a2ad0',st:'#120422'});slash(0,400,760,-.7,P(t,9.7,.4),'#d060ff');slash(40,420,760,-.55,P(t,9.9,.4),'#d060ff');slash(80,440,760,-.4,P(t,10.1,.4),'#d060ff');wash('#fff',P(t,10.18,.12));}
  else if(t<11.9){const u=t-10.3;shake(t,10.3,1,34,()=>bg('@cg_story2',lerp(1.7,1.05,out(P(u,0,1.6))),.5,.27));for(let i=0;i<22;i++){const a=R(i)*6.283,d=out(P(u,0,1.7))*(260+R(i*3)*760);g.save();g.globalAlpha=1-P(u,1.2,.4);sheet(Math.cos(a)*d,330+Math.sin(a)*d*.8,14+R(i*5)*30*(1+u),t*4+i);g.restore();}ring(0,330,P(u,0,.9),1000,'#ffd08a',50);narr('書，被撕碎了。',t,10.55,11.85,690,62);wash('#fff',1-P(u,0,.25));}
  else if(t<25.7){const i=Math.min(5,Math.floor((t-11.9)/2.3)),u=t-11.9-i*2.3,w=WD[i],two=w[2].length>1,h=two&&u>1.15?1:0,v=h?u-1.15:u,dir=(i+h)%2?1:-1;
    bg(w[2][h],two?1.12+v*.1:1.04+v*.05,.5+dir*(.035-v*.03),(w[3]?w[3][0][1]:.5));speed(t,16,dir,'#fff',.22*(1-P(v,0,.6))+.05);const q=g.createLinearGradient(0,480,0,800);q.addColorStop(0,'rgba(16,6,30,0)');q.addColorStop(1,'rgba(16,6,30,.82)');g.fillStyle=q;g.fillRect(-VW,480,VW*2,330);
    strip(w[0],0,570,30,u-.15,'#7a1c14');brush(w[1],0,672,118,u-.2,{c:w[4]});if(h)wash('#fff',.75*(1-P(v,0,.16)));
    const f=P(u,0,.32);if(f<1){const s=lerp(1000,40,inn(1-f));g.save();g.globalAlpha=1-f*f;sheet(0,400,s*.75,.5+f*1.4);g.restore();wash('#fff8e0',.8*(1-f));}wash('#fff8e0',P(u,2.2,.1)*.8);}
  else if(t<29){const u=t-25.7,k=P(u,1.3,1.2);g.save();cam(lerp(1.02,1.22,io(P(u,0,3.3))),0,lerp(400,470,P(u,0,3.3)));sky([0,k>.02?'#2a1430':'#0a0614'],[.6,`rgb(${Math.round(lerp(20,240,k))},${Math.round(lerp(10,120,k))},${Math.round(lerp(34,80,k))})`],[1,`rgb(${Math.round(lerp(40,255,k))},${Math.round(lerp(16,210,k))},${Math.round(lerp(50,130,k))})`]);glow(0,560,lerp(80,620,k),'#ffd27a',k);for(let i=0;i<9;i++)beam(0,600,(i-4)*.32+t*.04,70,900,'rgba(255,230,160,.9)',.13*k);ridge(700,60,3,'#1a0c1c');shadow(0,772,120);sp('@fire',0,770+Math.sin(t*2)*2,430,{L:{sil:'#160810',rim:'#ffb060',rx:0,ry:1.6}});g.save();g.globalAlpha=P(u,1.9,.7);sp('@fire',0,770+Math.sin(t*2)*2,430,{L:{m:'#ffe6d0',rim:'#ffe0a0'}});g.restore();petals(t,18,1.6);g.restore();narr('散落在六個世界的書頁，',t,25.9,27.5,200);narr('要靠一個愛問「為什麼」的女孩。',t,27.6,29,200);wash('#000',1-P(u,0,.35));}
  else if(t<32.6){const i=Math.min(4,Math.floor((t-29)/.72)),u=t-29-i*.72,m=TEAM[i],s=i%2?-1:1;sky([0,m[4]],[1,m[3]]);burst(0,430,t*3,'#fff',.2);rush(t,40,'#fff',.55);word(m[2],s*Math.min(270,VW*.27),330,480,{c:'#fff6d8',st:m[4],a:.5});g.save();g.translate(s*lerp(-420,0,out(P(u,0,.2)))-s*u*26,0);sp(m[0],-s*40,810,690,{L:{m:'#fff',rim:'#fff6d8',rx:-s*1.4}});g.restore();if(i===4){bolt(-VW*.4,0,60,700,Math.floor(t*14));}sparks(0,430,P(u,.02,.65),34,760,m[3],i*9);strip(m[1],0,712,54,u-.06,m[4]);wash('#fff',1-P(u,0,.12));}
  else if(t<38.2){const u=t-32.6,go=P(u,2.3,1.7),cl_=P(u,4.6,.6);shake(t,34.6,1.2,22,()=>{g.save();cam(lerp(1,1.16,io(P(u,0,5))),0,430);sky([0,'#160830'],[.5,'#6a1e70'],[.8,'#ff7a3a']);for(let i=0;i<7;i++)cloud(((R(i)*VW*1.5+t*60)%(VW*1.5))-VW*.75,70+R(i*3)*330,480,'#2a0e44',.8);glow(0,650,560,'#ffb04a',.6);ridge(650,70,5,'#3a1440');
     sp('@ignorance',lerp(VW*.1,40,go),760,lerp(560,690,io(P(u,0,4.6))),{L:{m:'#c8a0e8',rim:'#ff8ad0'},r:Math.sin(t*2)*.02});for(const s of [-1,1])glow(lerp(VW*.1,40,go)+s*30,760-560*.72,50,'#ffe24a',.6);
     g.fillStyle='#1c0a20';g.fillRect(-VW,745,VW*2,200);['@cloud','@golem','@ink','@mush'].forEach((n,i)=>{const s=i%2?1:-1;sp(n,s*(210+i*60)+Math.sin(t*3+i)*8,772-Math.abs(Math.sin(t*6+i))*10,150,{L:{m:'#9a7ab8',rim:'#ff9ad0'},a:1-go});});
     if(u<4.6)TEAM.forEach((m,i)=>{const j=[0,-1,1,-2,2][i],x=j*Math.min(150,VW*.17),y=lerp(1180,850+Math.abs(j)*14,out(P(u,.4+i*.12,.6)))-go*90-Math.abs(Math.sin(t*10+i))*12*(go>0?1:0),h=lerp(300,210,go);sp(m[0],x*(1-go*.35),y,h,{L:{m:'#fff',rim:m[3],rx:0,ry:1.6}});glow(x*(1-go*.35),y-h*.4,h*.8,m[3],.3+.5*go);});g.restore();});
     if(go>0)rush(t,60,'#ffe0a0',.7*go,0,470,120);
     if(u>4)TEAM.forEach((m,i)=>{const p=P(u,4+i*.05,.5),j=[0,-1,1,-2,2][i];g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.9*(1-P(u,5.2,.3));for(const [w,c] of [[60,m[3]],[18,'#fff']]){g.strokeStyle=c;g.lineWidth=w*(.6+.4*Math.sin(t*40+i));g.beginPath();g.moveTo(j*VW*.2,860);g.quadraticCurveTo(j*VW*.12,620,lerp(j*VW*.2,0,p),lerp(860,430,out(p)));g.stroke();}g.restore();});
     if(cl_>0){glow(0,430,900*cl_,'#fff',cl_);sparks(0,430,P(u,4.7,.9),70,900,'#ffe08a',3);ring(0,430,P(u,4.7,.8),1100,'#fff',60);}narr('這一次，換我們問到底！',t,33.2,35.1,170,56);wash('#fff',P(u,5.05,.5));}
  else{const u=t-38.2;shake(t,40.05,.6,24,()=>{shake(t,38.4,.5,14,()=>bg('a/97def33910.webp',lerp(1.3,1.04,out(P(u,0,5))),.5,lerp(.5,.36,io(P(u,0,3)))));wash('rgba(255,240,200,.12)');petals(t,16);
     const z=Math.min(170,VW/5.6),X=-z*.42;glow(0,215,z*3.4,'#ffe6a0',.5*P(u,.2,.6),'source-over');brush('童話勇者',X,215,z,u-.15,{max:VW});const p=P(u,1.6,.26),px=X+z*2.1+z*.52,py=215-z*.36;if(p>0){glow(px,py,z*1.5,'#ffe14d',.5+.25*Math.sin(t*4));plus(px,py,z*.82*lerp(6,1,inn(p)),lerp(2.4,0,p));}ring(px,py,P(u,1.86,.8),700,'#ffe27a',44);sparks(px,py,P(u,1.86,1),46,560,'#ffe27a',8);strip('大戰無知獸',0,215+z*.95,z*.3,u-2.3,'#a8221a');narr('製作　辛巴王',t,41.2,44.3,690,34);});wash('#fff',1-P(u,0,.45));wash('#000',P(t,43.9,.5));}
 }});

/* ---- 什麼時候播 ---- */
const OPK='fairy2.op',opSeen=()=>{try{return !!localStorage.getItem(OPK);}catch(e){return true;}};
const go0=$('bNext').onclick;
const playOp=done=>{try{localStorage.setItem(OPK,1);}catch(e){}try{audioStart();}catch(e){}CINE.play('op',done);};
// 第一次按「開始冒險」先播片頭，播完接著翻故事；封面上有「看片頭」可以重看
$('bNext').onclick=function(){if(page===0&&!opSeen()&&!save.seen)return playOp(()=>go0.call(this));return go0.call(this);};
const b=document.createElement('button');b.id='bOp';b.textContent='▶ 看片頭';b.style.cssText='background:#6a4fae;color:#fff';b.onclick=()=>playOp();$('bSkip').after(b);
const sp0=showPage;showPage=function(){const r=sp0.apply(this,arguments);b.style.display=page?'none':'';return r;};b.style.display=page?'none':'';
// 冒險手冊：可以重看的動畫（第六冊用 cine.js 原本的卡片，再加片頭）
// 手冊「設定」頁的動畫清單：平常收起來，按「開啟」才展開（以前全部攤開，把存檔備份推到很下面）
CINE.card=function(){
  let old=[];try{if(j9Show())old=this.list();}catch(e){}
  const L=Object.keys(CINE.FILM).filter(k=>/^b\d/.test(k)&&(save.quest['cin_'+k]||bookAll())),B=['op',...L,...old.filter(k=>k!=='op'&&!L.includes(k))];
  return `<div class="card" style="flex-wrap:wrap"><div><b>劇情動畫</b><br><small>看過的可以再看一次（${B.length} 段）。</small></div><button onclick="const g=this.nextElementSibling,o=g.style.display==='none';g.style.display=o?'grid':'none';this.textContent=o?'收起':'開啟'">開啟</button><div style="display:none;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:8px;flex:1 0 100%">${B.map(k=>`<button style="padding:9px 4px;font-size:15px" onclick="CINE.replay('${k}')">▶ ${CINE.FILM[k].name}</button>`).join('')}</div></div>`;};
})();
