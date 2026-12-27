'use strict';
// ---------- 姿勢：每個動作的關節位置（面向右，腳底為原點）
const W2={m:215,o:505};
const BASE={hip:[0,-205],sh:[14,-350],hd:[34,-428],f:[96,-372],r:[62,-352],a:[62,0],b:[-58,0]};
function pose(f){const t=f.t,s=f.st,q={},z=f.o.z||1,X=276/z,Y=y=>y/z;for(const k in BASE)q[k]=BASE[k].slice();const bob=Math.sin(clockT*5.4+(f.side<0?1:0))*5;for(const k of['hip','sh','hd','f','r'])q[k][1]+=bob*(k=='hip'?.6:1);
 const mv=(k,x,y)=>{q[k][0]+=x;q[k][1]+=y},to=(k,x,y)=>q[k]=[x,y],arm=(x,y,v)=>{};
 if(s=='jab'){const v=t<.1?eo(t/.1):1-eo((t-.13)/.17);q.f=[mix(q.f[0],252,v),mix(q.f[1],-410,v)];for(const k of['hip','sh','hd'])q[k][0]+=(k=='hip'?14:30)*v}
 if(s=='heavy'){const v=t<.1?-eo(t/.1)*.35:t<.22?mix(-.35,1,eo((t-.1)/.12)):1-eo((t-.27)/.23);const w=Math.max(0,v);q.r=v<0?[62+v*190,-352-v*90]:[mix(62,262,v),mix(-352,-378,v)-Math.sin(v*PI)*40];q.hip[0]+=30*v;q.sh[0]+=56*v;q.hd[0]+=44*v;q.b[0]+=30*w;to('f',86,-340)}
 if(s=='duck'){const v=t<.09?eo(t/.09):t<.42?1:1-eo((t-.42)/.16);mv('hip',-16*v,98*v);mv('sh',-6*v,128*v);mv('hd',-4*v,142*v);mv('f',-6*v,120*v);mv('r',0,112*v);q.a[0]+=22*v;q.b[0]-=22*v}
 if(s=='back'){const v=t<.09?eo(t/.09):t<.38?1:1-eo((t-.38)/.16);mv('hip',-46*v,14*v);mv('sh',-96*v,16*v);mv('hd',-112*v,20*v);mv('f',-90*v,0);mv('r',-80*v,0);q.b[0]-=50*v}
 if(s=='special'){const u=eo(t/.25);if(t<.72){const j=t>.3?Math.sin(t*90)*3:0;mv('hip',-24*u,34*u);mv('sh',-40*u,34*u);mv('hd',-22*u,36*u);to('r',mix(62,-92,u)+j,mix(-352,-262,u)+j);to('f',mix(96,60,u),-300);q.b[0]-=30*u}else{const v=t<.86?eo((t-.72)/.14):1-eo((t-1.05)/.3);to('r',mix(-92,268,v),mix(-262,-384,v));if(t>1.05)to('r',mix(62,268,v),mix(-352,-384,v));mv('hip',40*v,10*v);mv('sh',76*v,8*v);mv('hd',62*v,8*v);q.b[0]+=10*v;q.a[0]+=30*v}}
 if(s=='rush'){const n=t/.1|0,v=Math.sin((t/.1%1)*PI),j=t>.25&&t<1.75?1:0;to(n%2?'f':'r',mix(80,(n%3?255:235),v*j),mix(-365,-400+(n%4)*34,v*j));mv('hip',26,6);mv('sh',50,4);mv('hd',42,6)}
 if(s=='heal'||s=='time'){const v=eo(t/.2)*(1-eo((t-.8)/.2));to('f',mix(96,s=='heal'?70:210,v),mix(-372,s=='heal'?-540:-400,v));to('r',mix(62,s=='heal'?-20:-40,v),mix(-352,s=='heal'?-540:-300,v));mv('hd',-8*v,-8*v)}
 if(s=='stance'){const v=eo(t/.15);to('f',mix(96,64,v),mix(-372,-352,v));to('r',mix(62,74,v),mix(-352,-318,v));mv('hip',-18*v,20*v);mv('sh',-22*v,22*v);mv('hd',-20*v,24*v)}
 if(s=='wind'&&f.k=='smash'){const v=eo(t/.3),j=t>f.d*.4?Math.sin(t*70)*4:0;to('f',mix(96,34,v)+j,mix(-372,-560,v));to('r',mix(62,-22,v)+j,mix(-352,-552,v));mv('hip',-16*v,0);mv('sh',-30*v,-6*v);mv('hd',-26*v,-4*v)}
 else if(s=='wind'){const v=eo(t/.18),j=t>f.d*.6?Math.sin(t*80)*3:0;if(f.k=='high'){to('r',mix(62,-78,v)+j,mix(-352,-440,v));mv('sh',-26*v,0);mv('hd',-22*v,2)}else{to('r',mix(62,-70,v)+j,mix(-352,-218,v));mv('hip',-10*v,26*v);mv('sh',-16*v,36*v);mv('hd',-6*v,40*v);mv('f',0,34*v)}}
 if(s=='strike'&&f.k=='smash'){const v=eo(t/.11);to('f',mix(34,X-16,v),Y(mix(-560,-300,v)));to('r',mix(-22,X,v),Y(mix(-552,-270,v)));mv('hip',34*v,26*v);mv('sh',72*v,34*v);mv('hd',62*v,38*v)}
 else if(s=='strike'){const v=eo(t/.1);if(f.k=='high'){to('r',mix(-78,X,v),Y(-440+Math.sin(v*PI)*-26+v*22));mv('sh',52*v,4);mv('hd',36*v,8);mv('hip',26*v,0)}else{to('r',mix(-70,X,v),Y(mix(-218,-252,v)));mv('hip',34*v,28);mv('sh',66*v,42);mv('hd',60*v,44);mv('f',10,34)}}
 if(s=='recover'||s=='open'){const v=eo(t/.12)*(1-eo((t-f.d+.14)/.14)),w=Math.sin(t*11)*8;to('f',mix(q.f[0],66+w,v),mix(q.f[1],-228,v));to('r',mix(q.r[0],18-w,v),mix(q.r[1],-216,v));mv('sh',18*v+w*.5,14*v);mv('hd',26*v+w,22*v)}
 if(s=='mitt'){const v=eo(t/.1);if(f.k=='jab'){to('f',mix(96,86,v),mix(-372,-418,v));to('r',56,-330)}else{to('r',mix(62,96,v),mix(-352,-362,v));to('f',70,-290)}}
 if(s=='hit'){const v=Math.sin(cl(t/f.d)*PI);mv('hip',-24*v,6*v);mv('sh',-48*v,6*v);mv('hd',-74*v,4*v);mv('f',-40*v,50*v);mv('r',-40*v,50*v)}
 if(s=='win'){const j=Math.abs(Math.sin(t*6))*22;for(const k in q)q[k][1]-=j;to('f',72,-520-j);to('r',-30,-520-j)}
 if(f.hurt>0){const v=f.hurt/.22;mv('hd',-26*v,0);mv('sh',-14*v,0)}
 f.rot=s=='ko'?-eo((t-.05)/.7)*1.45:s=='rise'?-(1-eo(t/.6))*1.45:0;if(s=='ko'||s=='rise'&&t<.5){to('f',60,-300);to('r',20,-260)}
 return q}
const gl=(f,k)=>{const q=f.p[k],z=f.o.z||1;return[(f.side>0?W2.m:W2.o)+f.side*q[0]*z,q[1]*z]};
// ---------- 特效
const BL=['#0c56ff','#7ce6ff'],RD=['#ff0a24','#ff9b90'],PU=['#7b1cff','#dcaaff'],OR=['#ff5a00','#ffd08a'],GD=['#ff9a00','#fff0a8'];
function burst(x,y,big,k){const col=k=='foe'?PU:big?RD:k=='heavy'?GD:BL;fx.push({x,y,t:0,d:big?.62:.4,big,col,seed:R()*1e4|0});for(let i=0;i<(big?26:12);i++){const a=R()*7,v=(200+R()*520)*(big?1.4:1);fx.push({p:1,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:.25+R()*.35,col})}}
function spark(x,y){for(let i=0;i<7;i++){const a=R()*7;fx.push({p:1,x,y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,t:0,d:.22,col:['#9aa4b8','#fff']})}}
function rg(s){return()=>(s=(s*16807+11)%2147483647)/2147483647}
function bolt(x,y,x2,y2,r,w,col,a){let P=[[x,y],[x2,y2]];for(let n=0;n<4;n++){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const[u,v]=P[i],[m,n2]=P[i+1],k=(r()-.5)*.6;Q.push([(u+m)/2-(n2-v)*k,(v+n2)/2+(m-u)*k],P[i+1])}P=Q}c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function glow(x,y,r,col,a){if(r<=0||a<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=cl(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function drawFx(){c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='miter';
 for(const e of fx){const u=e.t/e.d,a=1-u;if(e.p){c.globalAlpha=a;c.strokeStyle=e.col[1];c.lineWidth=5*a+1;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x-e.vx*.05,e.y-e.vy*.05);c.stroke();continue}
  const S=e.big?1.8:1,r=rg(e.seed+(e.t*22|0)*77+1),k=save.soft?.5:1;
  glow(e.x,e.y,(150+130*eo(u*2))*S,e.col[0],.75*a*k);glow(e.x,e.y,70*S*a+20,'#ffffff',a*k);
  c.fillStyle=e.col[1];const q=rg(e.seed+9);for(let i=0;i<(e.big?26:15);i++){const th=q()*2*PI,v=(.5+q()*.8)*S,r0=(20+190*eo(u*1.5))*v,r1=r0+150*a*v,w=(3+q()*5)*a*S,cs=Math.cos(th),sn=Math.sin(th),m=(r0+r1)/2;c.globalAlpha=a;c.beginPath();c.moveTo(e.x+r0*cs,e.y+r0*sn);c.lineTo(e.x+m*cs-w*sn,e.y+m*sn+w*cs);c.lineTo(e.x+r1*cs,e.y+r1*sn);c.lineTo(e.x+m*cs+w*sn,e.y+m*sn-w*cs);c.fill()}
  for(const[z,w]of[[1,13],[.7,5]]){c.globalAlpha=a*.9;c.strokeStyle=e.col[1];c.lineWidth=w*a*S**.5+.5;c.beginPath();const RR=(40+210*eo(u*1.3))*S*z;for(let i=0;i<=40;i++){const th=i*PI/20,rr=RR*(1+.05*Math.sin(th*9+e.seed));c.lineTo(e.x+rr*Math.cos(th),e.y+rr*.82*Math.sin(th))}c.stroke()}
  if(u<.75)for(let i=0;i<(e.big?8:4);i++){const th=r()*2*PI,RR=(130+r()*130)*S;if(e.big){c.globalCompositeOperation='source-over';const s=e.seed+i*31+(e.t*22|0);bolt(e.x,e.y,e.x+RR*Math.cos(th),e.y+RR*Math.sin(th),rg(s),17,'#0a0008',.85);c.globalCompositeOperation='lighter';bolt(e.x,e.y,e.x+RR*Math.cos(th),e.y+RR*Math.sin(th),rg(s),7,e.col[0],1);bolt(e.x,e.y,e.x+RR*Math.cos(th),e.y+RR*Math.sin(th),rg(s),2.5,'#ffd6d0',1)}else bolt(e.x,e.y,e.x+RR*Math.cos(th),e.y+RR*Math.sin(th),r,4,'#fff',.9)}}
 c.restore()}
function trail(h,col,z){const n=h.length;if(n<3)return;let L=0;for(let i=1;i<n;i++)L+=Math.hypot(h[i][0]-h[i-1][0],h[i][1]-h[i-1][1]);const pw=cl((L-70)/160);if(pw<=0)return;
 const rib=(w,co,a,j)=>{c.beginPath();const U=[],D=[];for(let i=0;i<n;i++){const p=h[i],q=h[Math.min(i+1,n-1)],o=h[Math.max(i-1,0)];let dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1;const k=w*(i/(n-1))**.8*pw*(j?.75+R()*.5:1);U.push([p[0]-dy/l*k,p[1]+dx/l*k]);D.unshift([p[0]+dy/l*k,p[1]-dx/l*k])}U.concat(D).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.globalAlpha=a;c.fillStyle=co;c.fill();c.beginPath();c.arc(h[n-1][0],h[n-1][1],w*pw,0,7);c.fill()};
 c.save();rib(50*z,'#050214',.5,1);c.globalCompositeOperation='lighter';rib(42*z,col[0],.55,1);rib(27*z,col[0],.9,1);rib(15*z,col[1],1);rib(7*z,'#fff',1);
 if(L>220){const r=rg(R()*1e6|0);bolt(...h[0],...h[n-1],r,3.5,'#fff',.9)}c.restore()}
function flame(x,y,col,z,t){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const u=(t*1.7+i/7)%1,an=i*2.4,bx=x+Math.cos(an)*26*z*(1-u*.5)+Math.sin(t*9+i)*6,by=y+Math.sin(an)*18*z-u*86*z,r=(23*(1-u)+3)*z;for(const[q,co,a]of[[1,col[0],.5],[.5,col[1],.6]]){c.globalAlpha=a*(1-u);c.fillStyle=co;c.beginPath();c.arc(bx,by,r*q,0,PI);c.quadraticCurveTo(bx-r*q,by-r*q,bx,by-r*q*2.7);c.quadraticCurveTo(bx+r*q,by-r*q,bx+r*q,by);c.fill()}}c.restore()}
function orb(x,y,r,t){c.save();c.globalCompositeOperation='lighter';glow(x,y,r*2.2,'#0c56ff',.9);glow(x,y,r*1.2,'#ffffff',.9);c.strokeStyle='#d8f8ff';for(let i=0;i<8;i++){c.save();c.translate(x,y);c.rotate(i*.8+t*6);c.scale(1,.3+.1*(i%4));c.globalAlpha=.85;c.lineWidth=Math.max(2,r*.06);c.beginPath();c.arc(0,0,r*(.6+.05*i),t*20+i,t*20+i+2.6);c.stroke();c.restore()}c.lineWidth=3;c.globalAlpha=.8;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.restore()}
// ---------- 畫人
const REAR=new Set(['strike','heavy','special','rush','time']);
// 頭盔後面的飄帶
function tail(f,q){const o=f.o;if(!o.tail)return;const n=6,x=q.hd[0]-58,y=q.hd[1]+6,vx=f.hv||0;c.lineCap='round';for(const s of[0,1]){const P=[[x,y]];for(let i=1;i<n;i++)P.push([x-i*17+vx*i*i*.012,y+i*(7+s*7)+Math.sin(clockT*7-i*.8+s)*i*2.4]);for(const[w,k]of[[15,'#17141d'],[8,o.tail]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}}}
// 頭盔造型
function deco(o){const dk='#17141d',k=o.deco,hi=o.gear[0],T=o.trim,P=(f,a,w=.07)=>{c.strokeStyle=dk;c.lineWidth=w*2;c.stroke();c.fillStyle=f;c.fill()};c.beginPath();
 if(k=='horn'){for(const s of[-1,1]){c.beginPath();c.moveTo(s*.72,-.7);c.quadraticCurveTo(s*1.2,-1.0,s*1.02,-1.6);c.quadraticCurveTo(s*.82,-1.18,s*.3,-1.0);c.closePath();P('#fff3d6')}}
 if(k=='pom'){c.ellipse(-.02,-1.2,.27,.25,0,0,7);P('#fff');c.fillStyle='#cfe6ff';c.beginPath();c.ellipse(-.09,-1.13,.12,.1,0,0,7);c.fill()}
 if(k=='bolt'){c.moveTo(.02,-1.02);c.lineTo(.02,-1.35);c.strokeStyle=dk;c.lineWidth=.13;c.stroke();c.beginPath();c.moveTo(.12,-1.85);c.lineTo(-.2,-1.5);c.lineTo(0,-1.5);c.lineTo(-.1,-1.22);c.lineTo(.26,-1.6);c.lineTo(.05,-1.6);c.closePath();P('#ffe23d')}
 if(k=='crown'){c.moveTo(-.5,-.92);c.lineTo(-.62,-1.5);c.lineTo(-.26,-1.2);c.lineTo(.02,-1.66);c.lineTo(.3,-1.2);c.lineTo(.66,-1.5);c.lineTo(.54,-.92);c.closePath();P('#ffd21f');c.fillStyle='#e5262b';c.beginPath();c.arc(.02,-1.12,.1,0,7);c.fill()}
 if(k=='flame'){const w=Math.sin(clockT*12)*.06;for(const[z,co]of[[1,'#ff5a12'],[.55,'#ffd23d']]){c.beginPath();c.moveTo(-.42*z,-.95);c.quadraticCurveTo(-.6*z,-1.4,-.18*z+w,-1.95*(z*.25+.75));c.quadraticCurveTo(-.05,-1.45,.16*z,-1.62*(z*.2+.8));c.quadraticCurveTo(.62*z,-1.25,.42*z,-.95);c.closePath();if(z==1)P(co);else{c.fillStyle=co;c.fill()}}}
 if(k=='straw'){c.moveTo(-1.35,-.52);c.quadraticCurveTo(-.3,-1.6,.02,-1.62);c.quadraticCurveTo(.4,-1.6,1.4,-.5);c.quadraticCurveTo(0,-.78,-1.35,-.52);c.closePath();P('#e0b563');c.strokeStyle='#9c7030';c.lineWidth=.035;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(.02+i*.02,-1.55);c.lineTo(i*.36,-.68);c.stroke()}}
 if(k=='knot'){c.ellipse(-.22,-1.2,.2,.24,-.3,0,7);P('#2a2230');c.beginPath();c.roundRect(-.34,-1.08,.28,.13,.04);P(T,0,.05)}
 if(k=='ear'){for(const s of[-1,1]){c.beginPath();c.moveTo(s*.62+.04,-.72);c.lineTo(s*.6+.04,-1.42);c.lineTo(s*.12+.04,-1.02);c.closePath();P(hi);c.fillStyle='#ffd0e4';c.beginPath();c.moveTo(s*.52+.04,-.86);c.lineTo(s*.52+.04,-1.2);c.lineTo(s*.28+.04,-1.02);c.fill()}}
 if(k=='gem'){for(const[x,h,r]of[[-.42,.42,-.4],[.02,.62,0],[.42,.4,.4]]){c.save();c.translate(x,-.98);c.rotate(r);c.beginPath();c.moveTo(-.15,.08);c.lineTo(-.15,-h*.6);c.lineTo(0,-h);c.lineTo(.15,-h*.6);c.lineTo(.15,.08);c.closePath();P('#9df5ff');c.fillStyle='#fff9';c.fillRect(-.09,-h*.6,.07,h*.6);c.restore()}}}
function limb(x1,y1,x2,y2,l1,l2,bend,w,col,w2,col2){const d=Math.min(Math.hypot(x2-x1,y2-y1),l1+l2-1)||1,a=Math.atan2(y2-y1,x2-x1),k=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),ex=x1+Math.cos(a+k*bend)*l1,ey=y1+Math.sin(a+k*bend)*l1;c.lineCap='round';c.lineJoin='round';for(const o of[8,0]){c.strokeStyle=o?'#17141d':col2;c.lineWidth=w2+o;c.beginPath();c.moveTo(ex,ey);c.lineTo(x2,y2);c.stroke();c.strokeStyle=o?'#17141d':col;c.lineWidth=w+o;c.beginPath();c.moveTo(x1,y1);c.lineTo(ex,ey);c.stroke()}}
function glove(x,y,o,s=1){c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=4;c.strokeStyle='#17141d';c.fillStyle=o.trim;c.beginPath();c.roundRect(-34,-15,18,31,6);c.fill();c.stroke();c.fillStyle=o.glove;c.beginPath();c.ellipse(4,0,27,24,0,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(-3,-15,14,9,.35,0,7);c.fill();c.stroke();c.fillStyle='#ffffff55';c.beginPath();c.ellipse(11,-8,8,5,.6,0,7);c.fill();c.restore()}
function shoe(x,y){c.fillStyle='#17141d';c.beginPath();c.roundRect(x-20,y-18,52,20,9);c.fill();c.fillStyle='#fff';c.fillRect(x-18,y-4,48,5)}
function gear(x,y,Z,o,face,mood,rot=0){c.save();c.translate(x,y);c.scale(face*Z,Z);c.rotate(rot);const[hi,lo]=o.gear,dk='#17141d';c.lineJoin=c.lineCap='round';
 const sh=()=>{c.beginPath();c.moveTo(-.9,.1);c.bezierCurveTo(-1,-.75,-.45,-1.08,.08,-1.06);c.bezierCurveTo(.62,-1.04,.95,-.65,.92,-.15);c.bezierCurveTo(.93,.35,.85,.72,.55,.93);c.bezierCurveTo(.3,1.06,.02,1.02,-.15,.9);c.bezierCurveTo(-.5,.86,-.86,.7,-.9,.1);c.closePath()};
 const st=(co,w)=>{c.strokeStyle=co;c.lineWidth=w;c.stroke()};if(o.deco)deco(o);
 sh();st(dk,.14);let g=c.createRadialGradient(-.15,-.55,.05,0,0,1.25);g.addColorStop(0,'#fff');g.addColorStop(.12,hi);g.addColorStop(.4,hi);g.addColorStop(1,lo);c.fillStyle=g;c.fill();
 c.beginPath();c.moveTo(-.86,-.25);c.bezierCurveTo(-.5,-.45,-.3,-.5,-.12,-.5);c.moveTo(-.35,-.98);c.bezierCurveTo(-.3,-.8,-.22,-.65,-.12,-.5);st('#0005',.04);
 const ho=()=>{c.beginPath();c.ellipse(.34,.14,.5,.62,0,0,7)};ho();c.fillStyle='#fff';c.fill();c.save();c.clip();c.translate(.36,.15);
 for(let i=0;i<8;i++){c.save();c.rotate(i*PI/4+.2);c.fillStyle=o.petal[0];c.beginPath();c.ellipse(.38,0,.24,.19,0,0,7);c.fill();c.fillStyle=o.petal[1];c.beginPath();c.ellipse(.43,0,.15,.12,0,0,7);c.fill();c.restore()}
 c.fillStyle='#ffd84f';c.beginPath();c.arc(0,0,.35,0,7);c.fill();c.fillStyle='#ff6a7288';for(const s of[-1,1]){c.beginPath();c.arc(s*.23,.09,.055,0,7);c.fill()}
 for(const s of[-1,1]){c.beginPath();if(mood=='x'){c.moveTo(s*.13-.05,-.09);c.lineTo(s*.13+.05,.01);c.moveTo(s*.13+.05,-.09);c.lineTo(s*.13-.05,.01)}else if(mood=='happy')c.arc(s*.13,-.02,.06,PI*1.1,PI*1.9);else{c.moveTo(s*.13,-.07);c.lineTo(s*.13,0);if(mood=='mad'){c.moveTo(s*.06,-.12);c.lineTo(s*.21,-.18)}}st('#5a2c18',.045)}
 c.beginPath();if(mood=='x')c.arc(0,.17,.06,0,7);else if(mood=='mad'){c.moveTo(-.08,.14);c.lineTo(.08,.14)}else c.arc(0,.05,.1,PI*.12,PI*.88);st('#5a2c18',.045);c.restore();ho();st(dk,.075);
 c.beginPath();c.moveTo(-.08,-.5);c.bezierCurveTo(.2,-.62,.62,-.6,.84,-.42);st(dk,.36);st(hi,.26);c.beginPath();c.moveTo(-.02,-.57);c.bezierCurveTo(.2,-.66,.5,-.66,.68,-.56);st('#fff9',.05);
 for(const[p,w]of[[[-.16,.12,-.2,.4,-.02,.68],.26],[[.86,.12,.86,.38,.74,.6],.15]]){c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[2],p[3],p[4],p[5]);st(dk,w+.09);st(hi,w)}
 c.beginPath();c.moveTo(.08,.86);c.bezierCurveTo(.25,.93,.45,.9,.62,.78);st(dk,.17);st('#fff',.09);
 c.beginPath();c.ellipse(-.52,.14,.16,.22,0,0,7);c.fillStyle=dk;c.fill();st(hi,.06);c.restore()}
function man(f){const o=f.o,q=f.p,x=f.side>0?W2.m:W2.o;c.save();c.globalAlpha=.32;c.fillStyle='#000';c.beginPath();c.ellipse(x+(f.st=='ko'?f.side*30*eo(f.t):0),4,f.st=='ko'?170:115,15,0,0,7);c.fill();c.restore();
 c.save();c.translate(x,0);c.scale(f.side*(o.z||1),o.z||1);if(f.rot){c.translate(300*(f.st=='rise'?1-eo(f.t/.6):eo(f.t/.7)),0);c.translate(-40,-18);c.rotate(f.rot);c.translate(40,18)}
 const sk=o.skin||'#eab78f',s=q.sh,h=q.hip,F=o.fat||1,sl=o.sleeve||o.shirt;
 limb(s[0]+14,s[1]+8,q.r[0]-20,q.r[1]+4,72,78,1,31*F,sl,24*F,sk);if(!REAR.has(f.st))glove(q.r[0],q.r[1],o,1.02);
 limb(h[0]-8,h[1],q.b[0],q.b[1]-14,112,112,-1,44*F,o.pants,36*F,o.pants);shoe(q.b[0],q.b[1]);limb(h[0]+10,h[1],q.a[0],q.a[1]-14,112,112,-1,46*F,o.pants,38*F,o.pants);shoe(q.a[0],q.a[1]);
 // 身體
 const T=40*F;c.lineJoin='round';c.beginPath();c.moveTo(s[0]-T,s[1]-6);c.quadraticCurveTo(s[0],s[1]-26,s[0]+T,s[1]-4);c.quadraticCurveTo(s[0]+T*1.12,(s[1]+h[1])/2,h[0]+34*F,h[1]+14);c.lineTo(h[0]-32*F,h[1]+14);c.quadraticCurveTo(s[0]-T*1.28,(s[1]+h[1])/2,s[0]-T,s[1]-6);c.closePath();c.strokeStyle='#17141d';c.lineWidth=8;c.stroke();c.fillStyle=o.shirt;c.fill();c.save();c.clip();c.fillStyle='#0003';c.beginPath();c.moveTo(s[0]-90,s[1]-40);c.lineTo(s[0]-T*.35,s[1]-40);c.quadraticCurveTo(s[0]-T*.9,(s[1]+h[1])/2,h[0]-6,h[1]+30);c.lineTo(h[0]-90,h[1]+30);c.fill();c.fillStyle='#fff2';c.beginPath();c.ellipse(s[0]+T*.5,s[1]+26,T*.32,34,.2,0,7);c.fill();
 if(o.gi){c.strokeStyle=o.gi;c.lineWidth=13;c.beginPath();c.moveTo(s[0]+T*.1,s[1]-24);c.lineTo(s[0]+T*.62,s[1]+52);c.lineTo(h[0]-6,h[1]+4);c.stroke()}
 if(o.mark){c.fillStyle=o.trim;c.beginPath();for(let k=0;k<10;k++){const r=k%2?8:19,q=k*PI/5-PI/2;c.lineTo(s[0]+T*.35+r*Math.cos(q),s[1]+56+r*Math.sin(q))}c.fill()}
 c.fillStyle=o.trim;c.fillRect(h[0]-90,h[1]-4,180,20);c.fillStyle='#0003';c.fillRect(h[0]-90,h[1]+10,180,6);c.restore();if(o.gi){c.strokeStyle='#17141d';c.lineWidth=15;c.beginPath();c.moveTo(h[0]+16,h[1]+8);c.lineTo(h[0]+10,h[1]+48);c.stroke();c.strokeStyle=o.trim;c.lineWidth=9;c.stroke()}
 c.strokeStyle='#17141d';c.lineWidth=34;c.beginPath();c.moveTo(s[0]+4,s[1]-10);c.lineTo(q.hd[0]-8,q.hd[1]+40);c.stroke();c.strokeStyle=sk;c.lineWidth=26;c.stroke();
 const mood=f.st=='ko'||f.hurt>.05||f.st=='hit'||f.st=='recover'||f.st=='rise'?'x':f.st=='open'?'x':f.st=='win'?'happy':(f.o==ME?(f.st=='idle'?'happy':'mad'):f.st=='idle'||f.st=='mitt'?'':'mad');
 tail(f,q);gear(q.hd[0]-6,q.hd[1],62,o,1,mood,(q.hd[0]-s[0]-20)*.004);
 limb(s[0]-6,s[1]+12,q.f[0]-20,q.f[1]+4,74,80,1,33*F,sl,26*F,sk);glove(q.f[0],q.f[1],o,1.1);
 if(REAR.has(f.st)){limb(s[0]+20,s[1]+8,q.r[0]-20,q.r[1]+4,82,90,1,33*F,sl,26*F,sk);glove(q.r[0],q.r[1],o,1.16)}
 if(f.st=='open'||f.st=='recover')for(let i=0;i<4;i++){const a=clockT*5+i*PI/2,X=q.hd[0]+Math.cos(a)*62,Y=q.hd[1]-78+Math.sin(a)*15;c.fillStyle='#ffd21f';c.strokeStyle='#17141d';c.lineWidth=4;c.beginPath();for(let k=0;k<10;k++){const r=k%2?6:14,b=k*PI/5-PI/2;c.lineTo(X+r*Math.cos(b),Y+r*Math.sin(b))}c.closePath();c.stroke();c.fill()}
 c.restore()}
// ---------- 場地
let W=0,H=0,D=1,S=1,bg=document.createElement('canvas'),bgKey='';
function bgDraw(n){if(typeof n=='string'&&!(IMG[n]&&IMG[n].ok)){img(n);n=2}const key=[W,H,D,n,GY()|0].join();if(key==bgKey)return;bgKey=key;bg.width=cv.width;bg.height=cv.height;const b=bg.getContext('2d');b.scale(D,D);const gy=H-GY()-70*S,r=rg(77+(+n||0));
 const rc=(x,y,w,h,co)=>{b.fillStyle=co;b.fillRect(x,y,w,h)},gr=(y0,y1,a,z)=>{const g=b.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,z);return g};
 if(typeof n=='string'){const m=IMG[n],y0=H-GY(),q=(B.o.gy||.8),h=Math.max(y0/q,(H-y0)/(1-q),W*m.height/m.width),w=h*m.width/m.height;b.drawImage(m,W/2-w/2,y0-h*q,w,h);const g=b.createLinearGradient(0,0,0,H);if(B.o.dim){b.fillStyle=`rgba(20,10,40,${B.o.dim})`;b.fillRect(0,0,W,H)}g.addColorStop(0,'#0a061866');g.addColorStop(.35,'#0a061800');g.addColorStop(.8,'#0a061800');g.addColorStop(1,'#0a061888');b.fillStyle=g;b.fillRect(0,0,W,H)}
 else if(n==0){rc(0,0,W,gy,gr(0,gy,'#7f8696','#c3c8d2'));const pw=150*S;for(let x=W/2-pw*8;x<W;x+=pw){rc(x,0,2,gy,'#6d7383');rc(x+2,0,2,gy,'#dfe3ea')}
  rc(0,0,W,gy*.12,'#4b4757');rc(0,gy*.12,W,9*S,'#b9bfca');rc(0,gy*.12+9*S,W,4*S,'#5b6070');
  // 鏡窗與器材
  const wx=W/2+10*S,wy=gy*.26,ww=W-wx+30,wh=gy*.52;rc(wx-9*S,wy-9*S,ww,wh+18*S,'#3b3f4c');rc(wx,wy,ww,wh,gr(wy,wy+wh,'#1d2430','#465262'));for(let i=0;i<26;i++)rc(wx+r()*ww,wy+r()*wh*.3,5*S,3*S,'#fff3c4');
  b.lineWidth=8*S;b.lineCap='round';for(let i=0;i<6;i++){const x=wx+(35+i*88)*S,y=wy+wh;b.strokeStyle=i%2?'#2f9e4a':'#46c767';b.beginPath();b.moveTo(x,y);b.lineTo(x+10*S,y-150*S);b.lineTo(x+62*S,y-150*S);b.lineTo(x+70*S,y);b.moveTo(x+36*S,y-150*S);b.lineTo(x+36*S,y-60*S);b.moveTo(x+6*S,y-60*S);b.lineTo(x+66*S,y-60*S);b.stroke();b.fillStyle='#20242e';b.fillRect(x+22*S,y-60*S,28*S,38*S)}
  b.fillStyle='#ffffff14';b.beginPath();b.moveTo(wx+60*S,wy);b.lineTo(wx+150*S,wy);b.lineTo(wx+50*S,wy+wh);b.lineTo(wx-20*S,wy+wh);b.fill();
  rc(W/2-115*S,gy*.3,92*S,gy*.7,'#4a4450');rc(W/2-107*S,gy*.32,76*S,gy*.68,'#322d38');rc(W/2-48*S,gy*.66,6*S,34*S,'#c9ccd4');
  // 沙包、拉繩
  const sx=W/2-245*S;b.strokeStyle='#30303a';b.lineWidth=5*S;b.beginPath();b.moveTo(sx,gy*.12);b.lineTo(sx,gy*.36);b.stroke();b.fillStyle='#17141d';b.beginPath();b.roundRect(sx-40*S,gy*.35,80*S,gy*.42,18*S);b.fill();b.fillStyle='#c3202b';b.beginPath();b.roundRect(sx-35*S,gy*.355,70*S,gy*.41,15*S);b.fill();rc(sx-35*S,gy*.45,70*S,12*S,'#fff');b.fillStyle='#fff3';b.fillRect(sx-26*S,gy*.38,10*S,gy*.34);
  for(const q of[-60,150]){rc(W/2+q*S,gy*.12,7*S,gy*.12,'#e8b51c')}
  rc(0,gy-26*S,W,26*S,'#8d93a1');rc(0,gy-28*S,W,3*S,'#e6e9ee');
  floor('#c98a3c','#7c4514','#5b310e')}
 else{const cA=n==1?['#120a2a','#3a1a72']:['#1d0509','#6d1016'];rc(0,0,W,gy,gr(0,gy,...cA));
  for(let i=0;i<5;i++){const x=W*(i+.5)/5,g=b.createLinearGradient(x,0,x,gy);g.addColorStop(0,n==1?'#b48cff88':'#ffd98a99');g.addColorStop(1,'#ffffff00');b.fillStyle=g;b.beginPath();b.moveTo(x-10*S,0);b.lineTo(x+10*S,0);b.lineTo(x+(110+(i-2)*40)*S,gy);b.lineTo(x+(-110+(i-2)*40)*S,gy);b.fill();rc(x-20*S,0,40*S,14*S,'#0b0810')}
  for(let k=0;k<4;k++)for(let x=-20;x<W+40;x+=46*S){const y=gy*(.5+k*.13),z=(17+k*3)*S,X=x+r()*20*S+(k%2)*20*S,Y=y+r()*14*S;b.fillStyle=(n==1?['#241250','#2e1764','#381d78','#43248e']:['#36090f','#480c14','#5a1019','#6d141f'])[k];b.beginPath();b.arc(X,Y,z,0,7);b.fill();b.beginPath();b.ellipse(X,Y+z*2.2,z*1.6,z*1.5,0,0,7);b.fill();if(r()<.12){b.strokeStyle=n==1?'#7ce6ff':'#ffd21f';b.lineWidth=5*S;b.beginPath();b.moveTo(X+z,Y+z);b.lineTo(X+z*1.8,Y-z*1.6);b.stroke()}}
  floor(...(n==1?['#5468b8','#232a66','#1a2050']:['#e9dcc3','#b38f68','#94724e']));
  // 擂台繩
  for(const s of[-1,1]){const x=W/2+s*Math.min(330*S,W/2-14*S);b.fillStyle='#17141d';b.fillRect(x-15*S,gy-232*S,30*S,245*S);b.fillStyle=s<0?'#e5262b':'#1f6fe0';b.fillRect(x-11*S,gy-228*S,22*S,237*S)}
  ['#e5262b','#fff','#1f6fe0'].forEach((co,i)=>{const y=gy-(200-i*62)*S;rc(0,y-3*S,W,15*S,'#17141d');rc(0,y,W,9*S,co)})}
 function floor(a,z,l){rc(0,gy,W,H-gy,gr(gy,H,a,z));b.strokeStyle=l;b.lineWidth=1.6;b.globalAlpha=.55;const v=gy-190*S;for(let i=-30;i<=30;i++){const x=W/2+i*36*S;b.beginPath();b.moveTo(x,gy);b.lineTo(W/2+(x-W/2)*(H-v)/(gy-v),H);b.stroke()}let y=gy,k=5*S;while(y<H){y+=k;k*=1.5;b.beginPath();b.moveTo(0,y);b.lineTo(W,y);b.stroke()}b.globalAlpha=1;for(let i=0;i<4;i++){const x=W*(.12+i*.26),g=b.createRadialGradient(x,gy+50*S,0,x,gy+50*S,80*S);g.addColorStop(0,'#fff6');g.addColorStop(1,'#fff0');b.fillStyle=g;b.save();b.translate(x,gy+50*S);b.scale(.45,1);b.translate(-x,-gy-50*S);b.fillRect(x-90*S,gy,180*S,200*S);b.restore()}}
}
const GY=()=>scr=='home'?Math.min(H*.62,$('hp').offsetHeight+34):Math.max(56*S,H*.16);
function size(){const r=$('stage').getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;S=scr=='home'?Math.min(W/690,Math.max(.3*H,H-GY()-135)/520):Math.min(W/690,H/880);bgKey='';if(A.p&&(scr=='pause'||scr=='home'))draw()}
function label(s,x,y,z,a,b,sc=1,al=1,rot=-.06){c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,-.16,1,0,0);c.scale(sc,sc);c.font=`900 ${z}px "Noto Sans TC","PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.globalAlpha=al;c.strokeStyle='#17141d';c.lineWidth=z*.34;c.strokeText(s,0,0);c.strokeStyle='#fff';c.lineWidth=z*.15;c.strokeText(s,0,0);const g=c.createLinearGradient(0,-z/2,0,z/2);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillText(s,0,0);c.restore()}

// ---------- 圖片與動態特效（素材庫：Go shoot!理化獸 16 格特效）
const IMG={};
function img(n){if(!IMG[n]){const m=IMG[n]=new Image();m.onload=()=>{m.ok=1;bgKey='';if(scr=='play'||scr=='home')0};m.src='a/'+n+'.webp'}return IMG[n]}
let sps=[];
function sp(n,x,y,z,d=.5,o={}){img('fx_'+n);if(sps.length<14)sps.push({n:'fx_'+n,x,y,z,d,t:0,r:o.r||0,f:o.f||0,l:o.l||0})}
function drawSp(){c.save();c.globalCompositeOperation='lighter';for(const e of sps){const m=IMG[e.n];if(!m.ok)continue;const i=Math.min(15,e.t/e.d*16|0),s=m.width/4;c.save();c.translate(e.x,e.y);c.rotate(e.r);c.scale(e.f?-1:1,1);c.globalAlpha=save.soft?.6:1;c.drawImage(m,i%4*s,(i>>2)*s,s,s,-e.z/2,-e.z*(e.l?.8:.5),e.z,e.z);c.restore()}c.restore()}
// 環境粒子：雪、花瓣、火星、雨、電、彩紙
let amb=[];
function ambient(k,dt){if(!k){amb=[];return}const n=save.soft?14:{rain:70,snow:46,conf:30}[k]||26;while(amb.length<n)amb.push({x:R()*1200-240,y:-R()*1000,v:.5+R(),p:R()*7,s:R()});if(amb.length>n)amb.length=n;
 for(const e of amb){const up=k=='ember'||k=='spark';e.p+=dt*2;e.y+=(k=='rain'?1500:k=='snow'?70:k=='ember'?-90:k=='spark'?-40:k=='volt'?0:80)*(.6+e.v)*dt;e.x+=(k=='rain'?-160:Math.sin(e.p)*(k=='petal'||k=='conf'?60:18)-(k=='petal'?50:0))*dt;if(!up&&e.y>30||e.x<-260){e.y=-1000-R()*60;e.x=R()*1300-240}if(up&&e.y<-1000)e.y=20}}
function drawAmb(k){if(!k)return;c.save();for(const e of amb){c.globalAlpha=.85;if(k=='rain'){c.strokeStyle='#bfe0ff88';c.lineWidth=2.5;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+5,e.y-46*e.v);c.stroke()}else if(k=='snow'){c.fillStyle='#fff';c.beginPath();c.arc(e.x,e.y,2+e.s*5,0,7);c.fill()}else if(k=='petal'||k=='conf'){c.save();c.translate(e.x,e.y);c.rotate(e.p);c.scale(1,Math.cos(e.p*1.7)*.8+.25);c.fillStyle=k=='petal'?(e.s<.5?'#ffb3cf':'#ffd6e4'):['#ffd21f','#e5262b','#7ce6ff','#fff'][e.s*4|0];k=='petal'?(c.beginPath(),c.ellipse(0,0,10,6,0,0,7),c.fill()):c.fillRect(-7,-5,14,10);c.restore()}else if(k=='volt'){if(R()<.012)bolt(e.x,-900,e.x+R()*200-100,-420,rg(R()*1e6|0),4,'#cdb8ff',.8)}else{c.globalCompositeOperation='lighter';c.fillStyle=k=='ember'?(e.s<.5?'#ff8a2a':'#ffd06a'):'#c8fff6';c.globalAlpha=.4+.5*Math.abs(Math.sin(e.p));c.beginPath();c.arc(e.x,e.y,2+e.s*4,0,7);c.fill()}}c.restore()}
// 頭像
const FACE={};
function face(o,mood='',z=96){const k=[o.n,o.gear[0],o.deco,mood,z].join();if(FACE[k])return FACE[k];const v=document.createElement('canvas');v.width=v.height=z*2;const main=c;c=v.getContext('2d');c.scale(z*2/200,z*2/200);const big=/horn|bolt|flame|crown/.test(o.deco),s=big?60:o.deco?68:80;gear(o.deco=='straw'?96:98,big?132:o.deco?122:104,o.deco=='straw'?62:s,o,1,mood);c=main;return FACE[k]=v.toDataURL()}
