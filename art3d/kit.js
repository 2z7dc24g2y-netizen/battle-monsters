// 理化獸 3D 共用工具（作者：辛巴王）。規範見「理化獸美術規範.md」，所有理化獸都用這一份，不要各寫各的
import * as T from 'three';
export {T};
let sd=7;export const seed=n=>{sd=n},rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
export const V=(x,y,z)=>new T.Vector3(x,y,z),C=h=>new T.Color(h),mix=(a,b,t)=>C(a).lerp(C(b),Math.max(0,Math.min(1,t))),sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const mat=(o={})=>{const fz=o.fz??.4;delete o.fz;const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.78,sheen:.25,sheenColor:C('#ff9a50'),sheenRoughness:.6,...o});m.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance*=vColor.rgb;float fz=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*fz*${fz.toFixed(2)};`)};return m};
export const M=mat(),MF=mat({emissive:C('#ff9a30'),emissiveIntensity:.3,roughness:.7,fz:.2,sheen:0,envMapIntensity:.5});
export const MB=mat({roughness:.28,clearcoat:.8,sheen:0});
export function paint(g,f){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i));c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
export function blob(def,col,seg=72){const g=new T.SphereGeometry(1,seg,seg),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=def(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,...q)}g.computeVertexNormals();return paint(g,col)}
export const add=(p,g,m=M)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
// 羽毛：沿 +Y 長出，扁平、有厚度、尖端彎曲（bend 往 +Z）
export function feather(L,W,Th,bend,cols,tip=.75,o={}){const n=o.n||30,m=o.m||12,pos=[],col=[],idx=[],sw=o.sway||0,nt=o.notch??1,n1=.5+rnd()*.12,n2=.7+rnd()*.1;
 for(let i=0;i<=n;i++){const t=i/n,w0=W*Math.pow(Math.sin(Math.PI*Math.min(1,.16+.84*Math.pow(t,tip))),.9)*(1-.15*t)+.001,z=bend*t*t*L,y=L*t*(1-.12*Math.abs(bend)*t),sx=sw*L*Math.sin(t*4.2)*t,c=t<.5?mix(cols[0],cols[1],t*2):mix(cols[1],cols[2],t*2-1),ao=.62+.38*sm(0,.35,t);
 for(let j=0;j<m;j++){const a=j/m*6.28318,ca=Math.cos(a),q=ca>0?n1:n2,w=w0*(1-nt*.2*Math.exp(-(((t-q-.06*Math.abs(ca))/.028)**2))*Math.abs(ca)),x=ca*w,zz=Math.sin(a)*Th*w0/W*(1-.55*Math.abs(ca)),sh=Math.exp(-((ca/.2)**2))*(nt?.16:0)*(1-t);pos.push(x+sx,y,z+zz);const k=ao*(1-.2*Math.pow(Math.abs(ca),4));col.push(Math.min(1,c.r*k+sh),Math.min(1,c.g*k+sh*.6),Math.min(1,c.b*k+sh*.2))}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;idx.push(a,a+m,b,b,a+m,b+m)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
// 小羽毛鋪滿表面：三種大小、順著羽流方向、根部較暗
const small=[[.09,.34],[.12,.42],[.075,.5]].map(([w,b])=>feather(1,w*2.5,.13,-b*.35,['#8f8f8f','#e8e8e8','#ffffff'],.95,{n:7,m:6,notch:0}));
const soft=[[.09,.34],[.12,.42],[.075,.5]].map(([w,b])=>feather(1,w*2.3,.1,-b*.3,['#f4f4f4','#ffffff','#ffffff'],.8,{n:7,m:6,notch:0}));
export function cover(p,N,f,col,flow,len,skip,lift=.16,gs=small){const B=[[],[],[]],m=new T.Matrix4(),e=.02;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996+rnd()*.12,x=Math.cos(a)*r,z=Math.sin(a)*r,P=V(...f(x,y,z));if(skip&&skip(P))continue;
 const d=V(x,y,z),u=(Math.abs(y)>.95?V(1,0,0):V(0,1,0)).cross(d).normalize(),v=d.clone().cross(u),q=k=>{const g=d.clone().addScaledVector(k,e).normalize();return V(...f(g.x,g.y,g.z)).sub(P)};const nn=q(u).cross(q(v)).normalize();
 let fl=flow(P);fl=V(...fl).addScaledVector(V(rnd()-.5,rnd()-.5,rnd()-.5),.28).projectOnPlane(nn).normalize();const lf=typeof lift==='function'?lift(P):lift,Y=fl.clone().multiplyScalar(Math.cos(lf)).addScaledVector(nn,Math.sin(lf)).normalize(),X=Y.clone().cross(nn).normalize(),Z=X.clone().cross(Y),L=len(P)*(.8+rnd()*.45),W=L*(.85+rnd()*.3);
 m.makeBasis(X.multiplyScalar(W),Y.multiplyScalar(L),Z.multiplyScalar(L)).setPosition(P.addScaledVector(nn,typeof lift==='function'?-.03:-.012));const c=col(P.x,P.y,P.z).multiplyScalar(.88+rnd()*.3);B[i%3].push([m.clone(),c])}
 B.forEach((b,k)=>{const I=new T.InstancedMesh(gs[k],M,b.length);b.forEach(([mm,c],i)=>{I.setMatrixAt(i,mm);I.setColorAt(i,c)});I.castShadow=false;I.receiveShadow=true;p.add(I)})}
// 沿脊椎長出來的身體（含脖子）：k=[[z,y,半徑],…] 由下往上
export function spine(k,ax=1){const c=new T.CatmullRomCurve3(k.map(p=>V(p[0],p[1],p[2])));const q=V();return(x,y,z)=>{const r=Math.max(1e-4,Math.hypot(x,z));c.getPoint(Math.acos(Math.max(-1,Math.min(1,-y)))/Math.PI,q);const R=Math.max(0,q.z);return[x/r*R*ax,q.y,z/r*R+q.x]}}
export function eyeTex(s){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),g=x.createRadialGradient(256,350,20,256,290,230);x.fillStyle='#2a0d06';x.fillRect(0,0,512,512);g.addColorStop(0,'#ffe070');g.addColorStop(.35,'#ff9a1e');g.addColorStop(.75,'#b23608');g.addColorStop(1,'#4a1408');x.fillStyle=g;x.beginPath();x.ellipse(256,285,165,185,0,0,7);x.fill();for(let i=0;i<70;i++){const a=i/70*6.283;x.strokeStyle=i%2?'rgba(255,225,120,.28)':'rgba(110,25,0,.28)';x.lineWidth=5;x.beginPath();x.moveTo(256+Math.cos(a)*85,280+Math.sin(a)*100);x.lineTo(256+Math.cos(a)*150,285+Math.sin(a)*170);x.stroke()}x.fillStyle='#1c0703';x.beginPath();x.ellipse(256,266,66,104,0,0,7);x.fill();const d=x.createLinearGradient(0,60,0,260);d.addColorStop(0,'rgba(20,4,0,.95)');d.addColorStop(1,'rgba(20,4,0,0)');x.fillStyle=d;x.fillRect(0,0,512,260);x.fillStyle='#fff';x.beginPath();x.ellipse(325,165,54,62,0,0,7);x.fill();x.beginPath();x.ellipse(180,370,26,28,0,0,7);x.fill();x.globalAlpha=.6;x.beginPath();x.ellipse(228,418,12,12,0,0,7);x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// ---- 頭：s 大小、sc 長寬高比例、eye 眼睛比例、beak 嘴長、brow 眉毛斜度
export function head(hero,o){const c=o.col,H=new T.Group(),sc=o.sc||[1,1,1];H.position.set(...o.at);H.scale.set(o.s*sc[0],o.s*sc[1],o.s*sc[2]);hero.add(H);
 const hs=(x,y,z)=>{const c=Math.exp(-((y+.35)**2)/.12)*Math.max(0,z);return[x*1.04*(1-.05*y)*(1+.05*c),y*.9,z*.92]},ew=o.eye||[1,1],eyeD=P=>Math.hypot((Math.abs(P.x)-.44)/(.36*ew[0]),(P.y-.03)/(.43*ew[1])),mask=o.mask||.6,
 hc=(x,y,z)=>{const fx=Math.abs(x),b=sm(0,.13,mask-Math.hypot((fx-.3)*1.05,(y+.27)*1.25)+(z<.2?-2:0)-.06),ao=.66+.34*sm(-.88,-.45,y),dk=z>.3?sm(1.16,.98,eyeD({x,y})):0;const k=mix('#'+mix(c.h0,c.h1,(y+.9)/1.7).getHexString(),c.cream,b);if(dk)k.lerp(C(c.dark),dk*.45);return k.multiplyScalar(ao)};
 add(H,blob(hs,hc));
 cover(H,o.n||1300,hs,(x,y,z)=>hc(x,y,z).multiplyScalar(.9+.1*rnd()),P=>{const d=V(P.x,P.y+.14,P.z-1.0);return[d.x*1.1,d.y+(P.y>.2?.3:-.12),d.z]},P=>.2+.16*sm(.75,.1,P.z),P=>P.y<-.84||(P.z>0&&eyeD(P)<1.1)||(P.z>.7&&Math.hypot(P.x,P.y+.14)<.36)||(P.z>.55&&P.y<.3),P=>.05+.17*sm(.7,.1,P.z),soft);
 // 臉頰羽毛
 [-1,1].forEach(s=>[[.16,.34,.75],[.04,.56,.42],[-.12,.66,.1],[-.28,.52,-.22],[-.42,.36,-.5]].forEach(([y,L,rz])=>{const f=add(H,feather(L*(o.cheek||1),.13,.08,-.45,c.cheek));f.position.set(s*.86,y-.14,.18);f.scale.setScalar(1.15);f.rotation.set(-.75,0,s*-(1.5-rz*.9))}));
 // 頭冠
 const crest=o.crest.map(([x,y,z,L,W,rx,rz,bd],i)=>{const g=new T.Group();g.position.set(x,y-.12,z);g.rotation.set(rx,0,rz);H.add(g);const B=bd??(L<.7?-.35:-.42),sw=.05*(i%2?1:-1);add(g,feather(L,W,.15,B,c.flame,.7,{sway:sw,notch:0}),MF);const q=add(g,feather(L*.6,W*.48,.13,B*.72,c.core,.75,{sway:sw*1.3,notch:0}),MF);q.position.set(0,.06,.055);return[g,rx,rz,i]});
 // 眼睛、眉毛
 const et=eyeTex(),eyes=[],lt=o.brow??-1.22;[-1,1].forEach(s=>{const e=new T.Group();e.position.set(s*.44,.04,.735);e.rotation.set(-.04,s*.46,s*(o.slant||0));H.add(e);const w=new T.Group();w.scale.set(ew[0],ew[1],1);e.add(w);
  const g=new T.SphereGeometry(1,40,40),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.5+.5,p.getY(i)*.5+.5);g.scale(.27,.345,.14);
  w.add(new T.Mesh(g,new T.MeshPhysicalMaterial({map:et,emissiveMap:et,emissive:C('#fff'),emissiveIntensity:.5,roughness:.1,clearcoat:1,clearcoatRoughness:.04})));
  const r=add(w,paint(new T.SphereGeometry(1,32,32).scale(.305,.378,.1),()=>C('#6e1c08')));r.position.z=-.03;r.castShadow=false;
  const lid=add(H,feather(.5*(o.browL||1),.085*(o.browW||1),.09,.28,['#7a1c06','#a82a08','#d93a0c'],.9));lid.position.set(s*.19,.37*(.25+.75*ew[1]),.88);lid.rotation.set(.1,s*.5,s*lt);lid.rotateX(-.1);eyes.push(e)});
 if(o.blush)[-1,1].forEach(s=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,70,50,.75)');g.addColorStop(1,'rgba(255,70,50,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const b=new T.Mesh(new T.PlaneGeometry(.3,.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));b.position.set(s*.66,-.36,.76);b.rotation.set(.18,s*.78,0);H.add(b)});
 // 嘴：hook 越大越像鷹嘴
 const bl=o.beak||1,hk=o.hook||.1,bk=new T.Group();bk.position.set(0,-.14,.84);H.add(bk);
 add(bk,blob((x,y,z)=>{const t=Math.max(0,z);return[x*.23*(1-.75*t*t),(y*.15*(1-.6*t)+.02)-t*t*hk-(hk>.15?Math.pow(t,6)*.12:0),z*(z>0?.42*bl:.14)]},(x,y,z)=>mix('#ffb21e','#ffe27a',(y+.05)/.2),48),MB);
 [-1,1].forEach(s=>{const n=new T.Mesh(new T.SphereGeometry(.022,12,12),new T.MeshStandardMaterial({color:'#7a3206',roughness:.6}));n.scale.set(.7,.6,1.4);n.position.set(s*.085,.085,.1);bk.add(n)});
 add(bk,blob((x,y,z)=>{const t=Math.max(0,z);return[x*.17*(1-.7*t*t),y*.08-.11+t*.02,z*(z>0?.28*bl:.1)]},()=>C('#e8740e'),40),MB);
 return{H,crest,eyes}}
// 脖子毛：rows=[[片數,長,寬,高度,半徑,外翹],…]
export function ruff(p,rows,c){rows.forEach(([n,L,W,y,r,tilt],q)=>{for(let i=0;i<n;i++){const a=i/n*6.283+q*.13,f=add(p,feather(L*(.78+rnd()*.5),W,.1,.35,Math.cos(a)>.55?c.ruffF:c.ruffB,.85));f.position.set(Math.sin(a)*r,y+.06,Math.cos(a)*r*.95-.04);f.rotation.set(0,a+(rnd()-.5)*.25,0);f.rotateX(Math.PI-tilt+(rnd()-.5)*.25)}})}
// 翅膀：沿手臂（arm）長三層羽毛，肩膀用小羽毛蓋住接縫
export function wing(hero,o){return[-1,1].map(s=>{const g=new T.Group();g.position.set(s*o.at[0],o.at[1],o.at[2]);hero.add(g);const k=new T.Group();g.add(k);k.scale.set(s*o.s,o.s,o.s);const A=o.arm,ly=(n,Lf,af,W,c,z,th,mt=M)=>{for(let i=0;i<n;i++){const t=i/(n-1),f=add(k,feather(Lf(t)*(.95+rnd()*.1),W*(.92+rnd()*.16),th,-.26,c),mt);const u=1-Math.min(1,t*1.15);f.position.set(A[0]*u+.03,A[1]*u+.06-.05*t,z-.016*i);f.rotation.z=af(t)-Math.PI/2}};
  const lf=t=>o.L*(.72+.9*t-1.25*t*t)*1.0,af=t=>o.a0+(o.a1-o.a0)*Math.pow(t,.92);
  ly(o.n,lf,af,o.W,o.c[0],-.05,.07,o.glow?MF:M);ly(o.n-1,t=>lf(t)*.66,t=>af(t)+.05,o.W*.92,o.c[1],.05,.08);ly(o.n-2,t=>lf(t)*.42,t=>af(t)-.04-.25*t,o.W*.74,o.c[2],.1,.06);
  const len=Math.hypot(A[0],A[1]),an=Math.atan2(A[1],A[0]),sf=(x,y,z)=>{const X=x*(.18+len*.58)+len*.4,Y=y*(.17-.05*x)*(o.fat||1);return[X*Math.cos(an)-Y*Math.sin(an),X*Math.sin(an)+Y*Math.cos(an)+.03,z*.17+.04]},cc=(x,y)=>mix(o.c[3],o.c[4],(y+.3)/.7);add(k,blob(sf,cc,32));cover(k,o.nc||130,sf,cc,()=>[Math.cos(an)*1.1,-.55,-.15],()=>.22,null,.14);return[g,s]})}
// 尾巴：[左右角度,長,寬]
export function tail(hero,o){const t=new T.Group();t.position.set(...o.at);hero.add(t);o.f.forEach(([a,L,W,dx],i)=>{const g=new T.Group();g.rotation.set(o.rx+(dx||0),0,-a,'XYZ');t.add(g);const sw=.05*(i%2?1:-1);add(g,feather(L,W,.11,o.bend,o.c,.7,{sway:sw,notch:o.notch??1}),MF);const q=add(g,feather(L*.62,W*.45,.1,o.bend*.62,o.core,.75,{sway:sw*.6,notch:0}),MF);q.position.set(0,L*.14,.05)});return t}
// 腳：h＝腳脛長度
export function legs(hero,o){[-1,1].forEach(s=>{const g=new T.Group();g.position.set(s*o.x,0,o.z);hero.add(g);const h=o.h,w=o.w||1,ty=.26*(o.th||1),tf=(x,y,z)=>[x*(.24+.09*y*(o.th?1:0))*w,y*ty+.1+h+(o.up||0),z*(.27+.12*y*(o.th?1:0))*w-(o.back||0)*(y+.6)],tc=(x,y)=>mix(o.c0,o.c1,(y-h+.16)/(.4*(o.th||1)));add(g,blob(tf,tc,32));cover(g,o.n||110,tf,tc,P=>[P.x*.4,-1,P.z*.2],()=>.2*w,P=>P.y<h+(o.up||0)+.1-ty*.7,.18);
  const sh=add(g,paint(new T.CylinderGeometry(.07*w,.085*w,h+.05,16).translate(0,h/2+.02,0),(x,y)=>mix('#ffa51e','#e8780e',y/h)),MB);const f=new T.Group();f.scale.setScalar(o.f||1);g.add(f);
  [-.42,0,.42,Math.PI].forEach((a,i)=>{const b=i===3?.6:1,t=add(f,blob((x,y,z)=>[x*.085,y*.075+.08,(z*.19+.15)*b],(x,y)=>mix('#ffb22a','#ffd96a',y/.15),24),MB);t.rotation.y=a;const c=add(f,paint(new T.ConeGeometry(.045,.13,12).rotateX(1.75).translate(0,.065,.37*b),()=>C('#7a2a10')),MB);c.rotation.y=a})})}
// 屬性寶石：第二階起出現
export function gem(p,at,s,col,rim){const g=new T.Group();g.position.set(...at);g.scale.setScalar(s);p.add(g);const b=new T.Mesh(new T.OctahedronGeometry(1,0).scale(.72,1.1,.34),new T.MeshPhysicalMaterial({color:col,emissive:col,emissiveIntensity:.35,roughness:.12,clearcoat:1,flatShading:true}));g.add(b);const r=new T.Mesh(new T.OctahedronGeometry(1,0).scale(.98,1.38,.2),new T.MeshPhysicalMaterial({color:rim,metalness:.85,roughness:.28,flatShading:true}));r.position.z=-.08;r.castShadow=true;g.add(r);return g}
// 共用動作：待機呼吸、眨眼、點擊跳躍（蓄力→跳→落地回彈，頭冠和尾巴慢半拍）
const pose=q=>{if(q<0||q>1.5)return[0,0,0];if(q<.24){const k=sm(0,.24,q);return[0,-.2*k,-.35*k]}if(q<.84){const k=(q-.24)/.6,h=4*k*(1-k);return[Math.pow(h,.72)*.95,.16*(1-k)-.02,k<.12?k/.12:1-.25*k]}const k=(q-.84)/.66;return[0,-.22*Math.exp(-k*4)*Math.cos(k*11),.4*Math.exp(-k*4)*Math.cos(k*9)]};
export function live(m,t,q){const b=Math.sin(t*m.sp),sf=m.soft||1,A=pose(q).map((v,i)=>i===1?v*sf:v),L1=pose(q-.09),L2=pose(q-.16),sq=A[1]+.012*b,fl=q>0&&A[0]>.05?Math.sin(q*30)*.42*sf:0;
 m.hero.position.y=A[0];m.hero.scale.set(1-sq*.55,1+sq,1-sq*.55);m.H.rotation.set((m.hx||0)+.03*Math.sin(t*1.3)-.22*L1[2],(m.hy||0)+.1*Math.sin(t*.7),.035*Math.sin(t*.9));
 m.crest.forEach(([g,rx,rz,i])=>g.rotation.set(rx+.05*Math.sin(t*3.1+i)-.4*L2[2],0,rz*(1-.25*L2[2])+.045*Math.sin(t*2.7+i*1.7)));m.wings.forEach(([g,s])=>g.rotation.set(0,s*(m.wy-.1*A[2]),s*(m.wz+.07*b+.5*A[2]*sf+fl)));
 m.tail.rotation.x=.05*Math.sin(t*2)-.3*L2[2];m.tail.rotation.y=.08*Math.sin(t*1.7);const bl=(t+m.sp)%3.7;m.eyes.forEach(e=>e.scale.y=bl>3.55?.1:1)}
