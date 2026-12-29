'use strict';
// ---------- 角色動作：關鍵格 → 慣性銜接 → 受力彈簧 → 骨架繪製
// 座標面向右、腳底為原點。tw 扭腰（正＝後手肩往前）、hr 頭的角度、fa／fb 前後腳掌角度（正＝踮腳跟）
const G0={hip:[0,-203],sh:[14,-349],hd:[34,-427],f:[96,-374],r:[60,-354],a:[64,0],b:[-58,0],tw:[0],hr:[0],fa:[0],fb:[.16]};
const CHN=Object.keys(G0),AT={};let NCH=0;for(const k of CHN){AT[k]=NCH;NCH+=G0[k].length}
const REST=new Float32Array(NCH);for(const k of CHN)G0[k].forEach((v,i)=>REST[AT[k]+i]=v);
const EZ={o:u=>1-(1-u)**3,i:u=>u*u*u,q:u=>u*u,s:u=>u*u*(3-2*u),l:u=>u,b:u=>{const w=u-1;return 1+2.4*w*w*w+1.4*w*w}};
// 每格 [時間, 緩動, 位移]；位移名稱加 $ 代表直接給座標
const key=o=>{const a=new Float32Array(NCH);for(const k in o){const ab=k[0]=='$',n=ab?k.slice(1):k,v=[].concat(o[k]);v.forEach((x,i)=>a[AT[n]+i]=ab?x-G0[n][i]:x)}return a};
const trk=L=>L.map(([t,e,o])=>({t,e:EZ[e],a:key(o)})),OUT=new Float32Array(NCH);
function samp(T,t){let i=0;while(i<T.length-1&&t>=T[i+1].t)i++;const a=T[i],b=T[i+1];if(!b||t<=a.t)OUT.set(a.a);else{const u=b.e((t-a.t)/(b.t-a.t));for(let j=0;j<NCH;j++)OUT[j]=a.a[j]+(b.a[j]-a.a[j])*u}}
const O={};
const PH={r:[-140,-92],hip:[-18,8],sh:[-38,2],hd:[-28,6],f:[8,-10],tw:-1,hr:-.06,a:[8,0],fa:.12},
 PL={$r:[-72,-206],hip:[-16,38],sh:[-20,56],hd:[-4,62],f:[2,44],tw:-1,hr:.1,b:[-10,0]},
 PS={$f:[30,-574],$r:[-28,-564],hip:[-12,-10],sh:[-30,-14],hd:[-24,-12],hr:-.16,fa:.42,fb:.6},
 DZ={$f:[70,-236],$r:[26,-222],hip:[-4,18],sh:[20,30],hd:[34,42],hr:.12,fb:0};
const mul=(p,m)=>{const o={};for(const k in p)o[k]=k[0]=='$'?p[k].map((v,i)=>G0[k.slice(1)][i]+(v-G0[k.slice(1)][i])*m):[].concat(p[k]).map(v=>v*m);return o};
const LIE={$hip:[104,-36],$sh:[-38,-40],$hd:[-118,-58],$a:[290,-6],$b:[254,-2],$f:[136,-34],$r:[102,-84],hr:-1.42,fa:-1.1,fb:-1.25,tw:0};
const TR={
 // 刺拳：手先縮一點，前腳踏出，肩膀送到底再彈回來
 jab:trk([[0,'l',O],[.034,'o',{f:[-20,8],sh:[-6,4],hd:[-3,4],hip:[-3,5],tw:.22,a:[6,0],fa:-.2}],[.092,'i',{$f:[250,-409],r:[6,-16],hip:[26,6],sh:[40,6],hd:[30,10],tw:-1,hr:.04,a:[26,0],fb:.6}],[.13,'o',{$f:[258,-411],r:[6,-16],hip:[30,7],sh:[45,7],hd:[34,11],tw:-1.08,hr:.06,a:[26,0],fb:.66}],[.215,'s',{f:[34,8],r:[4,-8],hip:[14,8],sh:[14,6],hd:[12,7],tw:.12,a:[14,0],fb:.3}],[.3,'s',O]]),
 // 重拳：重心壓到後腳，腰先轉、手最後甩出去
 heavy:trk([[0,'l',O],[.1,'o',{r:[-104,44],f:[-6,-8],hip:[-26,20],sh:[-40,18],hd:[-26,20],tw:-1,hr:-.05,fb:0,fa:.24}],[.165,'q',{r:[-46,12],f:[4,2],hip:[20,12],sh:[8,14],hd:[10,16],tw:.05,a:[20,0],fa:-.18,fb:.55}],[.212,'q',{$r:[262,-378],f:[16,34],hip:[42,12],sh:[56,14],hd:[40,18],tw:1.05,hr:.08,a:[34,0],b:[20,0],fb:1.05}],[.262,'o',{$r:[282,-368],f:[14,44],hip:[50,14],sh:[68,20],hd:[50,24],tw:1.2,hr:.14,a:[34,0],b:[28,0],fb:1.15}],[.36,'s',{r:[92,34],f:[4,24],hip:[34,16],sh:[46,22],hd:[36,26],tw:.6,hr:.08,a:[28,0],b:[16,0],fb:.6}],[.5,'s',O]]),
 // 蹲下：快速下沉，過頭一點再回彈，身體像鐘擺從左晃到右
 duck:trk([[0,'l',O],[.075,'o',{hip:[-12,96],sh:[-14,132],hd:[-10,150],f:[-22,120],r:[-10,116],hr:-.1,tw:-.3,a:[26,0],b:[-26,0],fb:.8}],[.16,'s',{hip:[-2,90],sh:[6,122],hd:[14,138],f:[-10,110],r:[4,106],hr:.02,tw:0,a:[26,0],b:[-26,0],fb:.7}],[.4,'s',{hip:[14,94],sh:[36,124],hd:[50,136],f:[12,112],r:[24,110],hr:.12,tw:.35,a:[26,0],b:[-26,0],fb:.95}],[.5,'s',{hip:[8,14],sh:[16,12],hd:[20,14],f:[6,8],r:[8,8],tw:.2,a:[14,0],b:[-10,0],fb:.4}],[.58,'s',O]]),
 // 後閃：後腳撐、上半身往後拉，頭最後才到
 back:trk([[0,'l',O],[.03,'o',{hip:[6,8],sh:[4,8],hd:[4,8],fa:.1}],[.095,'o',{hip:[-50,22],sh:[-100,24],hd:[-112,28],f:[-96,-6],r:[-84,-4],hr:-.2,tw:-.35,a:[-6,0],b:[-62,0],fa:-.42,fb:0}],[.17,'s',{hip:[-52,20],sh:[-106,28],hd:[-126,36],f:[-98,2],r:[-88,4],hr:-.27,tw:-.3,a:[-6,0],b:[-62,0],fa:-.5,fb:0}],[.35,'s',{hip:[-46,18],sh:[-94,22],hd:[-110,28],f:[-88,0],r:[-78,2],hr:-.18,tw:-.2,a:[-6,0],b:[-58,0],fa:-.36,fb:.05}],[.46,'s',{hip:[8,10],sh:[10,8],hd:[8,10],f:[8,0],r:[6,0],hr:.05,tw:.15,b:[-10,0],fb:.4}],[.54,'s',O]]),
 special:trk([[0,'l',O],[.12,'o',{hip:[10,-8],sh:[14,-10],hd:[12,-10],r:[40,-20],tw:.4,fb:.5}],[.34,'s',{$r:[-104,-256],f:[-24,40],hip:[-34,46],sh:[-52,48],hd:[-30,52],tw:-1.15,hr:.06,a:[16,0],b:[-34,0],fb:0}],[.7,'l',{$r:[-124,-244],f:[-30,46],hip:[-42,56],sh:[-64,60],hd:[-40,64],tw:-1.3,hr:.1,a:[16,0],b:[-34,0],fb:0}],[.775,'q',{$r:[-60,-292],f:[-10,20],hip:[20,30],sh:[4,30],hd:[10,34],tw:-.2,a:[46,0],b:[-20,0],fa:-.2,fb:.5}],[.85,'q',{$r:[270,-382],f:[10,50],hip:[56,18],sh:[72,16],hd:[56,22],tw:1.25,hr:.08,a:[56,0],b:[22,0],fb:1.15}],[.93,'o',{$r:[284,-376],f:[6,60],hip:[62,20],sh:[82,20],hd:[64,28],tw:1.35,hr:.14,a:[56,0],b:[30,0],fb:1.2}],[1.08,'s',{$r:[272,-370],f:[8,58],hip:[60,24],sh:[78,26],hd:[62,34],tw:1.25,hr:.12,a:[56,0],b:[30,0],fb:1.1}],[1.35,'s',O]]),
 heal:trk([[0,'l',O],[.2,'o',{hip:[-4,46],sh:[2,62],hd:[8,76],f:[-30,86],r:[-10,84],hr:.22,fb:.5}],[.46,'q',{$f:[84,-566],$r:[-30,-560],hip:[0,-14],sh:[-10,-20],hd:[-16,-18],hr:-.22,fa:.45,fb:.65}],[.56,'o',{$f:[92,-580],$r:[-42,-574],hip:[0,-20],sh:[-12,-26],hd:[-20,-24],hr:-.28,fa:.55,fb:.75}],[.82,'s',{$f:[86,-560],$r:[-32,-556],hip:[0,-10],sh:[-8,-14],hd:[-14,-12],hr:-.2,fa:.3,fb:.4}],[1.05,'s',O]]),
 time:trk([[0,'l',O],[.22,'o',{f:[-50,10],r:[-50,30],hip:[-16,22],sh:[-30,20],hd:[-22,22],tw:-.7,hr:-.08}],[.45,'q',{$f:[232,-404],$r:[-66,-300],hip:[20,14],sh:[34,8],hd:[26,10],tw:-1,a:[24,0],b:[-14,0],fb:.4}],[.55,'o',{$f:[244,-408],$r:[-78,-296],hip:[24,14],sh:[40,8],hd:[30,10],tw:-1.1,a:[24,0],b:[-14,0],fb:.5}],[.85,'s',{$f:[236,-402],$r:[-72,-296],hip:[22,16],sh:[36,10],hd:[28,12],tw:-1,a:[24,0],b:[-14,0],fb:.4}],[1.05,'s',O]]),
 // 被打：頭先被帶走，身體再跟上，踉蹌一步後站穩
 hit_high:trk([[0,'l',O],[.045,'o',{hd:[-78,-8],hr:-.62,sh:[-30,0],f:[-14,10],r:[-20,6],tw:-.5}],[.12,'o',{hd:[-96,14],hr:-.5,sh:[-62,8],hip:[-30,10],f:[-60,40],r:[-60,44],tw:-.3,b:[-34,0],fa:-.35}],[.22,'s',{hd:[-34,18],hr:.12,sh:[-32,14],hip:[-20,14],f:[-30,24],r:[-24,24],b:[-26,0]}],[.36,'s',O]]),
 hit_low:trk([[0,'l',O],[.045,'o',{hip:[-34,2],sh:[-4,26],hd:[14,34],hr:.2,f:[-34,60],r:[-30,66]}],[.13,'o',{hip:[-44,16],sh:[4,54],hd:[34,78],hr:.42,$f:[60,-248],$r:[30,-240],b:[-22,0],fa:.3}],[.24,'s',{hip:[-22,20],sh:[4,34],hd:[22,46],hr:.2,f:[-20,60],r:[-14,58],b:[-12,0]}],[.36,'s',O]]),
 hit_smash:trk([[0,'l',O],[.05,'o',{hd:[-70,40],hr:-.3,sh:[-50,36],hip:[-36,20],f:[-30,90],r:[-40,90]}],[.17,'o',{hd:[-104,66],hr:-.5,sh:[-84,52],hip:[-62,34],f:[-80,110],r:[-90,110],a:[-20,0],b:[-76,0],fa:-.5}],[.32,'s',{hd:[-40,60],hr:.2,sh:[-44,48],hip:[-40,34],f:[-40,80],r:[-36,80],a:[-10,0],b:[-50,0]}],[.52,'s',O]]),
 // 倒地：被打飛、背部著地、彈起兩次才停
 ko:trk([[0,'l',O],[.07,'o',{hip:[-26,-10],sh:[-66,2],hd:[-118,6],hr:-.7,f:[-40,-30],r:[-60,-30],fa:.5,fb:.3}],[.3,'o',{$hip:[28,-196],$sh:[-72,-232],$hd:[-148,-250],hr:-1.05,$f:[10,-300],$r:[-90,-320],$a:[150,-120],$b:[96,-74],fa:-.7,fb:-.5}],[.5,'q',{...LIE,$f:[100,-130],$r:[70,-150],$a:[260,-90],$b:[224,-56]}],[.62,'o',{...LIE,$hip:[108,-66],$sh:[-42,-60],$hd:[-124,-84],$f:[122,-58],$r:[100,-104],$a:[284,-20],$b:[250,-14]}],[.76,'q',LIE],[.85,'o',{...LIE,$hip:[106,-46],$hd:[-120,-66],$a:[290,-14]}],[.95,'q',LIE],[2,'s',{...LIE,$hd:[-118,-60]}]]),
 rise:trk([[0,'l',LIE],[.2,'s',{$hip:[24,-44],$sh:[-50,-150],$hd:[-52,-236],hr:-.25,$f:[60,-140],$r:[-120,-14],$a:[150,0],$b:[92,0],fa:-.3,fb:0,tw:-.5}],[.4,'s',{$hip:[4,-104],$sh:[34,-214],$hd:[64,-286],hr:.28,$f:[84,-150],$r:[6,-130],a:[20,0],$b:[-40,0],fb:.9,tw:.3}],[.56,'s',{hip:[4,-12],sh:[-6,-14],hd:[-10,-14],hr:-.1,f:[10,-20],r:[4,-20],fa:.3,fb:.4}],[.7,'s',O]])};
// 橫向闖關用的動作
Object.assign(TR,{
 upper:trk([[0,'l',O],[.075,'o',{r:[-44,116],f:[0,24],hip:[-10,56],sh:[-6,70],hd:[4,74],tw:-1,hr:.1,a:[14,0],fb:.3}],[.155,'q',{$r:[196,-520],f:[-20,40],hip:[34,-10],sh:[46,-14],hd:[20,-2],hr:-.16,tw:1.15,a:[28,0],b:[26,0],fb:1.15}],[.23,'o',{$r:[176,-590],f:[-26,46],hip:[36,-22],sh:[44,-30],hd:[12,-16],hr:-.26,tw:1.25,a:[28,0],b:[30,0],fb:1.25,fa:.4}],[.46,'s',O]]),
 jump:trk([[0,'l',{hip:[0,40],sh:[6,54],hd:[10,58],f:[-16,50],r:[-10,50],fb:.6}],[.09,'o',{hip:[4,-14],sh:[8,-18],hd:[6,-16],f:[-10,-50],r:[-6,-50],$a:[34,8],$b:[-40,14],fa:.9,fb:1.1}],[.28,'s',{hip:[0,10],sh:[10,14],hd:[16,16],f:[-6,-6],r:[4,-4],$a:[62,-92],$b:[-34,-112],fa:.25,fb:.8}],[.7,'s',{hip:[0,-4],sh:[4,-2],hd:[8,2],f:[-4,-30],r:[0,-30],$a:[48,-24],$b:[-46,-38],fa:.35,fb:.7}]]),
 jkick:trk([[0,'l',{$a:[62,-92],$b:[-34,-112]}],[.085,'o',{$a:[214,-178],$b:[-26,-126],fa:-.62,fb:.7,hip:[4,-6],sh:[-46,8],hd:[-44,14],hr:-.12,tw:.4,f:[-50,16],r:[-60,40]}],[.45,'s',{$a:[204,-160],$b:[-26,-120],fa:-.55,fb:.7,hip:[2,-4],sh:[-40,8],hd:[-38,14],hr:-.1,tw:.4,f:[-46,16],r:[-54,40]}]]),
 dash:trk([[0,'l',O],[.05,'o',{hip:[8,50],sh:[72,66],hd:[92,78],hr:.14,f:[20,84],r:[0,96],tw:-.3,a:[34,0],b:[-84,0],fa:.5,fb:1.2}],[.24,'s',{hip:[14,44],sh:[70,58],hd:[88,68],hr:.1,f:[24,74],r:[4,84],tw:.2,a:[44,0],b:[-70,0],fa:.3,fb:1.1}],[.34,'s',O]]),
 land:trk([[0,'l',{hip:[0,30],sh:[8,40],hd:[14,46],f:[-6,30],r:[0,34],fb:.4}],[.05,'o',{hip:[0,58],sh:[10,76],hd:[18,84],f:[-10,64],r:[-4,66],fb:.7}],[.18,'s',O]])});
// 走路：腳在地上時跟著地面往後，離地時往前擺；wp 是步伐進度
function walkP(f){const p=f.wp||0,k=f.run||1;for(const[n,q]of[['a',p],['b',p+PI]]){const s=Math.sin(q),u=Math.max(0,-s);OUT[AT[n]]+=8+74*k*Math.cos(q)-G0[n][0];OUT[AT[n]+1]-=40*k*u;OUT[AT['f'+n]]+=(s>0?.0+.5*cl((-Math.cos(q)-.3)):.75*u)-G0['f'+n][0]}
 const b=Math.abs(Math.cos(p)),sw=Math.cos(p);ad('hip',10,-8+15*b);ad('sh',22*k,-6+15*b);ad('hd',26*k,-4+13*b);ad('hr',.03*Math.sin(2*p));ad('tw',-.42*sw);ad('f',14-26*sw,8+9*b);ad('r',14+26*sw,8+9*b)}
const VAR={};
function strikeT(k,z){const n=k+z;if(VAR[n])return VAR[n];const X=276/z,Y=y=>y/z;
 return VAR[n]=k=='smash'?trk([[0,'l',mul(PS,1.22)],[.035,'o',{...PS,$f:[70,-600],$r:[30,-596],hip:[14,-16],sh:[14,-20],hd:[14,-14],fa:.2,fb:.8}],[.086,'q',{$f:[X-16,Y(-306)],$r:[X,Y(-274)],hip:[40,34],sh:[80,42],hd:[70,50],hr:.2,a:[36,0],b:[10,0],fb:.9}],[.14,'o',{$f:[X-26,Y(-236)],$r:[X-8,Y(-206)],hip:[44,46],sh:[90,66],hd:[84,82],hr:.36,a:[36,0],b:[14,0],fb:1}],[.32,'s',{$f:[X-60,Y(-226)],$r:[X-50,Y(-200)],hip:[36,42],sh:[72,60],hd:[70,76],hr:.3,a:[30,0],b:[8,0],fb:.7}]])
 :k=='high'?trk([[0,'l',mul(PH,1.18)],[.046,'q',{$r:[20,-478],f:[-10,0],hip:[20,6],sh:[16,2],hd:[14,6],tw:.15,a:[20,0],fa:-.15,fb:.5}],[.086,'q',{$r:[X,Y(-420)],f:[-24,4],hip:[40,8],sh:[66,10],hd:[46,18],tw:1.1,hr:.08,a:[30,0],b:[18,0],fb:1}],[.13,'o',{$r:[X+8,Y(-398)],f:[-30,8],hip:[48,12],sh:[80,18],hd:[58,26],tw:1.25,hr:.16,a:[30,0],b:[24,0],fb:1.1}],[.2,'s',{$r:[X-30,Y(-366)],f:[-24,12],hip:[44,16],sh:[70,24],hd:[56,32],tw:1.05,hr:.16,a:[30,0],b:[20,0],fb:.9}]])
 :trk([[0,'l',mul(PL,1.12)],[.046,'q',{$r:[24,-184],f:[-6,40],hip:[20,40],sh:[24,56],hd:[24,62],tw:.2,a:[24,0],fb:.5}],[.086,'q',{$r:[X,Y(-252)],f:[-20,30],hip:[42,32],sh:[70,46],hd:[60,54],tw:1.1,hr:.12,a:[34,0],b:[14,0],fb:1}],[.13,'o',{$r:[X+8,Y(-280)],f:[-26,26],hip:[48,24],sh:[80,34],hd:[66,42],tw:1.25,hr:.04,a:[34,0],b:[20,0],fb:1.1}],[.2,'s',{$r:[X-36,Y(-286)],f:[-20,24],hip:[42,26],sh:[66,34],hd:[56,42],tw:1,a:[30,0],b:[16,0],fb:.8}]])}
const KP={high:key(PH),low:key(PL),smash:key(PS),dz:key(DZ),stun:key({$f:[112,-250],$r:[70,-226],hip:[42,30],sh:[84,66],hd:[104,86],hr:.4,a:[62,0],b:[10,0],fb:1}),
 stance:key({$f:[70,-300],$r:[48,-262],hip:[-22,26],sh:[-26,30],hd:[-20,32],tw:.3,a:[10,0],b:[-22,0]}),mj:key({$f:[82,-424],r:[-8,20],sh:[-4,0],a:[8,0]}),mh:key({$r:[92,-372],$f:[62,-300],tw:.5,sh:[-2,2]})};
const addK=(p,m)=>{for(let j=0;j<NCH;j++)OUT[j]+=p[j]*m},ad=(k,x,y=0)=>{OUT[AT[k]]+=x;if(G0[k].length>1)OUT[AT[k]+1]+=y},ss=u=>{u=cl(u);return u*u*(3-2*u)};
// 站姿：每種體型的節奏不同，胖的慢、小隻的快、醉拳搖得大
const STY=o=>o.sty||(o.sty=o.n=='醉拳師父'?[.8,9,24]:o.fat>1.15?[1,5,6]:(o.z||1)<.95||/快手|小妹/.test(o.n)?[2,10,8]:o.boss?[1.2,5,8]:[1.55,8,8]);
function idle(f,m){const[hz,am,sw]=STY(f.o),w=clockT*hz*2*PI+(f.side<0?1.7:0),s=l=>Math.sin(w-l),h=l=>Math.sin(w/2-l),b=l=>(.5-.5*Math.cos(w-l))*am*m,X=sw*m;
 ad('hip',X*h(0),6*m-b(0));ad('sh',X*1.15*h(.35),5*m-b(.35));ad('hd',X*1.2*h(.7),4*m-b(.75));ad('hr',.035*m*h(1));ad('tw',.16*m*h(.5));
 ad('f',X*h(.8)+5*m*s(1.2),-b(1.1)+4*m*h(1.6));ad('r',X*h(.9)+3*m*s(2),-b(1.3)+4*m*h(2.4));
 ad('fa',.2*m*Math.max(0,s(.3)));ad('fb',.24*m*Math.max(0,s(-.2)))}
function target(f){const t=f.t,s=f.st,d=f.d,k=f.k,shk=(a,u)=>{const j=Math.sin(clockT*96)*a*u,v=Math.cos(clockT*83)*a*u;ad('f',j,v);ad('r',-v,j);ad('sh',j*.35,0)};
 OUT.fill(0);
 if(s=='idle')idle(f,1);
 else if(s=='jab')samp(TR.jab,t<.13?t:.13+(t-.13)*.17/Math.max(.05,d-.13));
 else if(s=='heavy')samp(TR.heavy,t<.262?t:.262+(t-.262)*.238/Math.max(.05,d-.262));
 else if(s=='rush'){const w=cl((t-.12)/.14)*cl((1.95-t)/.16),p=Math.cos((t-.012)/.1*PI),q=p>0?p**.7:-((-p)**.7),y=(t/.1%4)*22;samp(TR.special,Math.min(t,.1));ad('hip',(28+4*p)*w,(14+5*Math.abs(p))*w);ad('sh',(54+6*p)*w,10*w);ad('hd',(42-4*p)*w,14*w);ad('tw',-1.05*q*w);ad('hr',.05*q*w);ad('a',26*w);ad('fb',.6*w);
  const F_=Math.max(0,q),R_=Math.max(0,-q);ad('f',(150*F_-44*(1-F_))*w,(-34*F_+y*F_+8)*w);ad('r',(190*R_-34*(1-R_))*w,(-44*R_+y*R_+4)*w)}
 else if(s=='walk')walkP(f);
 else if(s=='cross')samp(TR.heavy,t*1.75);
 else if(TR[s]&&s!='hit')samp(TR[s],s=='rise'?Math.min(t,.7):t);
 else if(s=='hit'){const T=TR['hit_'+k]||TR.hit_high;samp(T,t*T[T.length-1].t/Math.max(.1,d))}
 else if(s=='wind'){const c=Math.min(.3,d*.45),u=t<c?EZ.b(t/c):1+.1*(t-c)/Math.max(.01,d-c)+.12*ss((t-d+.08)/.08);addK(KP[k]||KP.high,u);if(k=='high'){OUT[AT.r]+=0}if(t>c)shk(k=='smash'?3.4:2.2,cl((t-c)/(d-c)))}
 else if(s=='strike')samp(strikeT(k,f.o.z||1),t);
 else if(s=='open'||s=='recover'){const big=s=='recover'&&d>.5,e=1-ss((t-d+.18)/.18);if(s=='recover'&&!big){addK(KP.dz,.25*e)}else{const a=big?ss(t/.13)*(1-ss((t-.2)/.26)):0,b=big?ss((t-.16)/.3):ss(t/.16);addK(KP.stun,a);addK(KP.dz,b*e);const w=t*5.4,m=b*e;ad('hip',7*m*Math.sin(w),4*m*Math.cos(w*2));ad('sh',13*m*Math.sin(w-.5),5*m*Math.cos(w*2-.5));ad('hd',21*m*Math.sin(w-1),7*m*Math.cos(w*2-1));ad('hr',.17*m*Math.sin(w-1.3));ad('f',22*m*Math.sin(w-1.5),9*m*Math.cos(w-1));ad('r',18*m*Math.sin(w-1.9),9*m*Math.cos(w-1.6))}}
 else if(s=='stance'){addK(KP.stance,ss(t/.2));idle(f,.5);const w=t*7,m=ss(t/.2);ad('f',20*m*Math.cos(w),20*m*Math.sin(w));ad('r',-20*m*Math.cos(w),-20*m*Math.sin(w))}
 else if(s=='mitt'){addK(k=='jab'?KP.mj:KP.mh,EZ.b(cl(t/.16)));idle(f,.4)}
 else if(s=='win'){const p=(t*1.25)%1,j=p<.55?4*(p/.55)*(1-p/.55):0,c=p<.55?0:Math.sin((p-.55)/.45*PI),v=ss(t/.2),y=-70*j*v,q=22*c*v;for(const n of['hip','sh','hd'])ad(n,0,y+q*(n=='hip'?1:1.3));ad('a',-14*v,y-10*j*v);ad('b',14*v,y-26*j*v);ad('fa',(.3+.5*j)*v);ad('fb',(.3+.7*j)*v);ad('hr',-.16*v);ad('sh',-6*v);
  ad('f',(-14+14*c)*v,(-182+58*c)*v+y);ad('r',(-92-10*c)*v,(-196+66*c)*v+y)}
 for(let j=0;j<NCH;j++)OUT[j]+=REST[j]}
// 慣性銜接：換動作時不從頭混合，保留當下的位置和速度，再快速歸零，所以連打、打斷都不會跳格
const OMG={walk:22,cross:60,upper:56,jump:34,jkick:56,dash:52,land:40,jab:62,heavy:52,duck:58,back:58,strike:70,hit:60,ko:46,wind:26,idle:17,rise:30,special:30,rush:34};
const KNAME=['hdx','hdy','shx','hpx','hr','gx','gy'];
function rest(f){target(f);f.c=OUT.slice();f.v=new Float32Array(NCH);f.o0=new Float32Array(NCH);f.ov=new Float32Array(NCH);f.ks=new Float32Array(7);f.kv=new Float32Array(7);f.e0=f.e||0;f.rp=null;f.gh=[];emit(f)}
function kick(f,b,a){if(!f.kv)return;const v=f.kv,k={jab:[-1500,-420,-620,-260,-11,-300,200],heavy:[-2300,-160,-1500,-700,-15,-700,500],big:[-3200,-900,-2300,-1100,-22,-1200,-500],blk:[-260,60,-420,-220,-2,-1150,-120],rush:[-1000,-260,-560,-240,-7,-240,120]}[b];for(let i=0;i<7;i++)v[i]=cl(v[i]*.4+k[i]*(a||1),-3600,3600)}
const snap=p=>{const o={};for(const k in p){const v=p[k];o[k]=v.length?[v[0],v[1]]:v}return o};
const NLIFT=new Set(['ko','win','walk','jump','jkick','dash']);
function emit(f){const q=f.p=f.p||{},C=f.c,K=f.ks,V=f.v;for(const n of CHN){const i=AT[n];if(G0[n].length>1){const p=q[n]||(q[n]=[0,0]);p[0]=C[i];p[1]=C[i+1]}else q[n]=C[i]}
 q.hd[0]+=K[0]+K[2]*.6;q.hd[1]+=K[1];q.sh[0]+=K[2];q.hip[0]+=K[3];q.hr+=K[4];q.f[0]+=K[5]+K[2]*.7;q.f[1]+=K[6];q.r[0]+=K[5]*.8+K[2]*.7;q.r[1]+=K[6];
 // 腳要移動時自動抬起來，不會在地上滑
 if(!NLIFT.has(f.st))for(const n of['a','b']){const l=cl(Math.abs(V[AT[n]])/700);q[n][1]-=16*l;if(l>.1)q['f'+n]=mix(q['f'+n],.5,l*.6)}
 if(f.st!='ko'&&f.st!='rise'){const m=Math.min(-60,q.hip[1]);q.hip[1]=m}}
function upd(f,dt){if(!f.c){rest(f);return}target(f);const n=NCH,C=f.c,V=f.v,o=f.o0,ov=f.ov;
 if(f.e!=f.e0){f.e0=f.e;const cut=f.st=='rise'?0:1;for(let j=0;j<n;j++){o[j]=C[j]-OUT[j];ov[j]=cl(V[j],-2600,2600)*cut}}
 const w=OMG[f.st]||24,E=Math.exp(-w*dt);
 for(let j=0;j<n;j++){const b=ov[j]+w*o[j],x=(o[j]+b*dt)*E;ov[j]=(ov[j]-w*b*dt)*E;o[j]=x;const c_=OUT[j]+x;V[j]=(c_-C[j])/dt;C[j]=c_}
 const K=f.ks,k=f.kv;for(let j=0;j<7;j++){const h=dt/2;for(let r=0;r<2;r++){k[j]+=(-900*K[j]-19*k[j])*h;K[j]+=k[j]*h}}
 emit(f);rope(f,dt);const g=f.gh;if(f.o==ME&&(f.gt=(f.gt||0)+dt)>.026){f.gt=0;g.push(snap(f.p));if(g.length>4)g.shift()}}
// 飄帶和腰帶：真的繩子，跟著身體甩、受重力、落地會攤平
const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
function rope(f,dt){const q=f.p,an=[],h=rot(-56,8,q.hr);if(f.o.tail){an.push([q.hd[0]+h[0],q.hd[1]+h[1],19,6,-1],[q.hd[0]+h[0]+2,q.hd[1]+h[1]+4,17,6,1])}if(f.o.gi)an.push([q.hip[0]+14,q.hip[1]+8,17,4,.4]);
 if(!f.rp||f.rp.length!=an.length){f.rp=an.map(([x,y,L,n])=>Array.from({length:n},(_,i)=>[x-i*L*.7,y+i*L*.7,x-i*L*.7,y+i*L*.7]));}
 an.forEach(([x,y,L,n,s],r)=>{const P=f.rp[r];P[0][0]=P[0][2]=x;P[0][1]=P[0][3]=y;const D=Math.pow(.05,dt);for(let i=1;i<n;i++){const p=P[i],vx=cl((p[0]-p[2])*D,-26,26),vy=cl((p[1]-p[3])*D,-26,26);p[2]=p[0];p[3]=p[1];const wd=s>.3&&s<1?-60:-620-260*Math.sin(clockT*5.2-i*.9+s);p[0]+=vx+wd*dt*dt;p[1]+=vy+(1150+260*Math.sin(clockT*6.1-i*1.1+s*2))*dt*dt;if(p[1]>-4)p[1]=-4}
  for(let it=0;it<3;it++)for(let i=1;i<n;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,e=(l-L)/l;if(i==1){b[0]-=dx*e;b[1]-=dy*e}else{a[0]+=dx*e/2;a[1]+=dy*e/2;b[0]-=dx*e/2;b[1]-=dy*e/2}}})}
function ropes(f,belt){const P=f.rp;if(!P)return;const o=f.o,k=P.length-(o.gi?1:0);c.lineCap=c.lineJoin='round';P.forEach((R_,i)=>{if((i>=k)!=!!belt)return;for(const[w,co]of[[belt?16:17,'#17141d'],[9,belt?o.trim:o.tail]]){c.strokeStyle=co;c.lineWidth=w;c.beginPath();c.moveTo(R_[0][0],R_[0][1]);for(let j=1;j<R_.length-1;j++)c.quadraticCurveTo(R_[j][0],R_[j][1],(R_[j][0]+R_[j+1][0])/2,(R_[j][1]+R_[j+1][1])/2);c.lineTo(R_[R_.length-1][0],R_[R_.length-1][1]);c.stroke()}})}
// ---------- 骨架繪製
const INK='#17141d';
function cap(x1,y1,r1,x2,y2,r2,more){const a=Math.atan2(y2-y1,x2-x1);if(!more)c.beginPath();c.moveTo(x1+r1*Math.cos(a+PI/2),y1+r1*Math.sin(a+PI/2));c.arc(x1,y1,r1,a+PI/2,a-PI/2);c.arc(x2,y2,r2,a-PI/2,a+PI/2);c.closePath()}
// 回傳手肘／膝蓋與前段角度，讓拳套和鞋子跟著轉
function limb(x1,y1,x2,y2,l1,l2,bend,w,col,w2,col2,far){const D=Math.hypot(x2-x1,y2-y1)||1,m=l1+l2-1;if(D>m){l1*=D/m;l2*=D/m}const a=Math.atan2(y2-y1,x2-x1),k=Math.acos(cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1)),ex=x1+Math.cos(a+k*bend)*l1,ey=y1+Math.sin(a+k*bend)*l1,p=w/2,j=(w+w2)/4,e=w2/2.25;
 c.fillStyle=INK;cap(ex,ey,j+4,x2,y2,e+4);c.fill();cap(x1,y1,p+4,ex,ey,j+4);c.fill();c.fillStyle=col2;cap(ex,ey,j,x2,y2,e);c.fill();c.fillStyle=col;cap(x1,y1,p,ex,ey,j);c.fill();
 c.fillStyle='#0a061822';cap(x1,y1+p*.45,p*.5,ex,ey+j*.45,j*.5);cap(ex,ey+j*.45,j*.5,x2,y2+e*.4,e*.5,1);c.fill();if(far){c.fillStyle='#0a06183c';cap(ex,ey,j,x2,y2,e);cap(x1,y1,p,ex,ey,j,1);c.fill()}
 return Math.atan2(y2-ey,x2-ex)}
function glove(x,y,o,s,a,vx,vy){const v=Math.hypot(vx||0,vy||0),k=cl((v-900)/4200)*.42;c.save();c.translate(x,y);if(k>0){const q=Math.atan2(vy,vx);c.rotate(q);c.scale(1+k,1-k*.45);c.rotate(-q)}c.rotate(a);if(Math.cos(a)<-.2)c.scale(1,-1);c.scale(s,s);c.lineWidth=4;c.strokeStyle=INK;c.fillStyle=o.trim;c.beginPath();c.roundRect(-34,-16,19,32,6);c.fill();c.stroke();c.fillStyle=o.glove;c.beginPath();c.ellipse(4,0,27,24,0,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(-3,-15,14,9,.35,0,7);c.fill();c.stroke();c.fillStyle='#ffffff66';c.beginPath();c.ellipse(11,-8,8,5,.6,0,7);c.fill();c.fillStyle='#0a06181f';c.beginPath();c.ellipse(4,10,21,11,0,0,7);c.fill();c.restore()}
const ank=(p,a)=>{const v=a>0?rot(-20,-16,a):rot(18,-16,a);return a>0?[p[0]+20+v[0],p[1]+v[1]]:[p[0]-18+v[0],p[1]+v[1]]};
function shoe(p,a){c.save();c.translate(p[0]+(a>0?20:-18),p[1]);c.rotate(a);c.translate(a>0?-20:18,0);c.fillStyle=INK;c.beginPath();c.moveTo(-22,-4);c.quadraticCurveTo(-24,-26,-8,-26);c.lineTo(8,-26);c.quadraticCurveTo(14,-19,26,-17);c.quadraticCurveTo(36,-14,35,-2);c.lineTo(-20,2);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(-20,-5,54,6,3);c.fill();c.restore()}
// 快速閃躲時留下的光影
function ghosts(f){const g=f.gh;if(!g||f.o!=ME||save.soft||!(f.st=='duck'||f.st=='back'||f.st=='dash')||f.t>.3)return;const z=f.o.z||1,al=1-f.t/.3;c.save();c.globalCompositeOperation='lighter';c.translate(f.side>0?W2.m:W2.o,0);c.scale(f.side*z,z);c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=BL[0];g.forEach((q,i)=>{if(Math.hypot(q.hd[0]-f.p.hd[0],q.hd[1]-f.p.hd[1])<34)return;c.globalAlpha=.13*(i+1)*al;c.lineWidth=60;c.beginPath();c.moveTo(...q.hip);c.lineTo(...q.sh);c.stroke();c.lineWidth=30;c.beginPath();c.moveTo(...q.a);c.lineTo(...q.hip);c.lineTo(...q.b);c.moveTo(...q.f);c.lineTo(...q.sh);c.lineTo(...q.r);c.stroke();c.beginPath();c.arc(q.hd[0]-6,q.hd[1],58,0,7);c.fill()});c.restore()}
function man(f){const o=f.o,q=f.p,x=f.side>0?W2.m:W2.o,z=o.z||1,F=o.fat||1,sk=o.skin||'#eab78f',sl=o.sleeve||o.shirt,s=q.sh,h=q.hip,V=f.v||[],i=AT;
 const air=cl(-Math.max(q.a[1],q.b[1])/90),sx=(q.a[0]+q.b[0]+h[0]+q.hd[0]*.6)/3.6,low=cl((h[1]+110)/70);if(!f.ns){c.save();c.globalAlpha=.34*(1-air*.5);c.fillStyle='#000';c.beginPath();c.ellipse(x+f.side*sx*z,4,(112+88*low)*(1-air*.25)*z*Math.sqrt(F),15,0,0,7);c.fill();c.restore()}
 ghosts(f);c.save();let jx=0;if(stop>0&&(f.hurt>0||f.st=='hit')&&!save.soft)jx=Math.sin(performance.now()*.11)*6;c.translate(x+jx,0);c.scale(f.side*z,z);
 const tw=cl(q.tw,-1.4,1.4),ux=s[0]-h[0],uy=s[1]-h[1],L=Math.hypot(ux,uy)||1,A_=Math.atan2(ux,-uy),P=(X,Y)=>{const v=rot(X,Y,A_);return[h[0]+v[0],h[1]+v[1]]};
 const S1=P(14+24*tw,-L+10),S2=P(-6-25*tw,-L+12),top=q.r[0]>s[0]+96;
 const rear=()=>{const a=limb(...S1,...q.r,74,96,1,33*F,sl,27*F,sk,!top);glove(...q.r,o,top?1.14:1.02,a,V[i.r],V[i.r+1])},front=()=>{const a=limb(...S2,...q.f,74,98,1,34*F,sl,28*F,sk);glove(...q.f,o,1.1,a,V[i.f],V[i.f+1])};
 if(!top)rear();
 const kb=ank(q.b,q.fb),ka=ank(q.a,q.fa),hp=P(-10-5*tw,2),hq=P(10+5*tw,2);
 limb(...hp,...kb,112,108,-1,47*F,o.pants,35*F,o.pants,1);shoe(q.b,q.fb);limb(...hq,...ka,112,108,-1,49*F,o.pants,37*F,o.pants);shoe(q.a,q.fa);
 // 身體：在自己的軸上畫，壓縮時變寬、伸展時變窄
 const T=40*F*cl(Math.sqrt(146/L),.88,1.2)*(1-.07*Math.abs(tw)),hw=33*F,m=tw*9;c.save();c.translate(h[0],h[1]);c.rotate(A_);c.lineJoin='round';c.beginPath();c.moveTo(-T,-L-4);c.quadraticCurveTo(0,-L-26,T,-L-4);c.quadraticCurveTo(T*1.14,-L*.45,hw,14);c.lineTo(-hw,14);c.quadraticCurveTo(-T*1.2,-L*.45,-T,-L-4);c.closePath();c.strokeStyle=INK;c.lineWidth=8;c.stroke();c.fillStyle=o.shirt;c.fill();c.save();c.clip();
 c.fillStyle='#0003';c.beginPath();c.moveTo(-90,-L-40);c.lineTo(-T*.35+m,-L-40);c.quadraticCurveTo(-T*.8+m,-L*.5,-6,30);c.lineTo(-90,30);c.fill();c.fillStyle='#fff2';c.beginPath();c.ellipse(T*.5+m,-L+26,T*.32,34,.2,0,7);c.fill();
 // 衣服皺摺：身體越彎越明顯
 const cr=cl(Math.abs(A_)*1.1+(146-L)/90);if(cr>.12){c.strokeStyle='#0a061838';c.lineWidth=4;c.lineCap='round';c.globalAlpha=cr;for(let k=0;k<3;k++){c.beginPath();c.moveTo((A_>0?1:-1)*T,-L*.5+k*17-10);c.quadraticCurveTo((A_>0?.4:-.4)*T,-L*.5+k*14-4,(A_>0?-.1:.1)*T,-L*.5+k*17+4);c.stroke()}c.globalAlpha=1}
 if(o.gi){c.strokeStyle=o.gi;c.lineWidth=13;c.beginPath();c.moveTo(T*.1+m,-L-24);c.lineTo(T*.62+m,-L+52);c.lineTo(-6,4);c.stroke()}
 if(o.mark){c.fillStyle=o.trim;c.beginPath();for(let k=0;k<10;k++){const r=k%2?8:19,b=k*PI/5-PI/2;c.lineTo(T*.35+m+r*Math.cos(b),-L+56+r*Math.sin(b))}c.fill()}
 c.fillStyle=o.trim;c.fillRect(-90,-4,180,20);c.fillStyle='#0003';c.fillRect(-90,10,180,6);c.restore();c.restore();ropes(f,1);
 const N1=P(3,-L+10),N2=rot(-6,38,q.hr),nx=q.hd[0]+N2[0]-2,ny=q.hd[1]+N2[1];c.lineCap='round';c.strokeStyle=INK;c.lineWidth=34;c.beginPath();c.moveTo(...N1);c.lineTo(nx,ny);c.stroke();c.strokeStyle=sk;c.lineWidth=26;c.stroke();
 const mood=f.st=='ko'||f.hurt>.05||f.st=='hit'||f.st=='recover'&&f.d>.5||f.st=='rise'&&f.t<.5||f.st=='open'?'x':f.st=='win'?'happy':(f.o==ME?(f.st=='idle'||f.st=='walk'?'happy':'mad'):f.st=='idle'||f.st=='walk'||f.st=='mitt'?'':'mad');
 const up=q.f[1]<q.hd[1]-74;if(up)front();ropes(f,0);gear(q.hd[0]-6,q.hd[1],62,o,1,mood,q.hr+cl(A_*.22,-.3,.3)*(1-low));if(!up)front();if(top)rear();
 if(f.st=='open'||f.st=='recover'&&f.d>.5&&f.t>.25){const v=cl((f.t-(f.st=='open'?0:.25))/.15);for(let k=0;k<4;k++){const a=clockT*5+k*PI/2,X=q.hd[0]+Math.cos(a)*62,Y=q.hd[1]-78+Math.sin(a)*15;c.fillStyle='#ffd21f';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();for(let k=0;k<10;k++){const r=(k%2?6:14)*v,b=k*PI/5-PI/2;c.lineTo(X+r*Math.cos(b),Y+r*Math.sin(b))}c.closePath();c.stroke();c.fill()}}
 c.restore()}
