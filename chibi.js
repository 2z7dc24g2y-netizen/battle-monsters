/* 自然科學島人物（作者：辛巴王）
 * 卡通描線畫法：三層明暗＋深色外框，眼睛用貼圖，會眨眼微笑，頭髮輕擺。
 * 上半：共用畫法、動作、潮流套裝；下半：原本的服裝（帽子、衣服、配件沿用 ptpl.js 的資料）。
 * 自己的角色用完整版；路人合併成 6 個網格、面數減少，走近才畫外框，平板才跑得動。
 * 任何一步出錯都回傳 null，島上會改用舊版人物。 */
(function(){
"use strict";
/* perf.js 在平板會限制球和圓柱的面數，人物自己控制面數，所以取用原本的類別 */
let QL=1,CAP=false;const B3={};['Sphere','Box','Cylinder','Cone','Torus','Extrude'].forEach(n=>{const k=n+'Geometry',w=THREE[k],o=Object.getPrototypeOf(w);const full=(typeof o==='function'&&o.prototype===w.prototype)?o:w;Object.defineProperty(B3,n,{get:()=>CAP?w:full})});
const LOWP=!!(window.PERF&&PERF.low);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h).convertSRGBToLinear();
const B='#31323b',W='#f8f7f4',N='#8df02f';
const grad=new THREE.DataTexture(new Uint8Array([132,132,132, 200,200,200, 255,255,255]),3,1,THREE.RGBFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const TINT=new THREE.Color(.8,.8,.8); /* 島上燈光總和大於 1，白衣服才不會過曝 */
const toon=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:grad,color:TINT});
const line=new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*.0046,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.13,.11,.13,1.);}'});
const noop=()=>{};
/* 一份頂點：前 nLine 個頂點畫外框，後面的細節（車線、五官）不畫 */
function meshOf(P,Nn,Col,nLine,parent,cast){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Col,3));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,toon);m.castShadow=!!cast;parent.add(m);m.userData.nLine=nLine;
  if(nLine){const h=new THREE.BufferGeometry();h.setAttribute('position',g.attributes.position);h.setAttribute('normal',g.attributes.normal);h.setDrawRange(0,nLine);h.boundingSphere=g.boundingSphere;
    const o=new THREE.Mesh(h,line);o.userData.outline=1;o.onBeforeRender=noop;parent.add(o)}
  return m}
function bake(list,parent,fine=[]){
  const P=[],Nn=[],Col=[];let nl=0;
  [list,fine].forEach((L,k)=>{for(const [g0,c] of L){if(!g0)continue;const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position.array,n=g.attributes.normal.array,q=C(c);
    for(let i=0;i<p.length;i+=3){P.push(p[i],p[i+1],p[i+2]);Nn.push(n[i],n[i+1],n[i+2]);Col.push(q.r,q.g,q.b)}}if(!k)nl=P.length/3});
  if(P.length)return meshOf(P,Nn,Col,nl,parent,list.length>0&&(!LOWP||P.length>9000))}
const ell=(x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,seg=14)=>{seg=Math.max(6,Math.round(seg*QL));const g=new B3.Sphere(1,seg,Math.round(seg*.7));g.scale(sx,sy,sz);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return g};
const lathe=(pts,zs=1,seg=22)=>{seg=Math.max(8,Math.round(seg*QL));const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.scale(1,1,zs);g.computeVertexNormals();
  /* 接縫兩側法線取平均 */const n=g.attributes.normal,L=pts.length;for(let j=0;j<L;j++){const a=j,b=seg*L+j,x=(n.getX(a)+n.getX(b))/2,y=(n.getY(a)+n.getY(b))/2,z=(n.getZ(a)+n.getZ(b))/2;n.setXYZ(a,x,y,z);n.setXYZ(b,x,y,z)}return g};
function lock(pts,r,flat=1){const cu=new THREE.CatmullRomCurve3(pts),T=QL<1?7:12,S=QL<1?5:9,g=new THREE.TubeGeometry(cu,T,r,S,false),a=g.attributes.position;
  for(let i=0;i<=T;i++){const u=i/T,c=cu.getPointAt(u),k=Math.max(.05,Math.sin(Math.PI*(.22+.76*u)))*(u>.96?.4:1);
    for(let j=0;j<=S;j++){const n=i*(S+1)+j;a.setXYZ(n,c.x+(a.getX(n)-c.x)*k,c.y+(a.getY(n)-c.y)*k,c.z+(a.getZ(n)-c.z)*k*flat)}}
  g.computeVertexNormals();return g}

/* 臉：畫成貼圖，眨眼和大笑就換一張 */
function faceTex(closed,mood,boy){const laugh=mood===1,sad=mood===2;const c=document.createElement('canvas');c.width=512;c.height=350;c.__noI18n=1;const x=c.getContext('2d');x.lineCap='round';
  const oval=(cx,cy,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill()};
  for(const s of [-1,1]){const ex=256+s*94,ey=166;
    const g=x.createRadialGradient(256+s*156,232,2,256+s*156,232,46);g.addColorStop(0,'rgba(240,92,80,'+(boy?.3:.55)+')');g.addColorStop(1,'rgba(240,92,80,0)');x.fillStyle=g;x.fillRect(256+s*156-48,184,96,96);
    if(!boy&&!closed){x.strokeStyle='#2c1813';x.lineWidth=8;x.beginPath();x.moveTo(ex+s*18,ey-22);x.lineTo(ex+s*36,ey-32);x.stroke()}
    if(closed){x.strokeStyle='#3a211a';x.lineWidth=10;x.beginPath();x.arc(ex,ey+14,22,Math.PI*1.15,Math.PI*1.85);x.stroke()}
    else{oval(ex,ey,25,34,'#2c1813');oval(ex,ey+12,16,17,'#6d3d28');oval(ex+8,ey-13,10,12,'#fff');oval(ex-9,ey+14,5,5,'#fff')}
    x.strokeStyle="#3a2c2a";x.lineWidth=boy?14:9;x.beginPath();if(sad){x.moveTo(ex-s*24,ey-64);x.lineTo(ex+s*22,ey-46)}else{x.moveTo(ex-22,ey-52);x.quadraticCurveTo(ex,ey-64,ex+22,ey-52)}x.stroke();}
  if(laugh){x.fillStyle='#8e2f2a';x.beginPath();x.moveTo(218,252);x.quadraticCurveTo(256,262,294,252);x.bezierCurveTo(288,314,224,314,218,252);x.fill();oval(256,290,20,10,'#ee7c74')}
  else{x.strokeStyle='#8e2f2a';x.lineWidth=9;x.beginPath();x.moveTo(230,sad?282:262);x.quadraticCurveTo(256,sad?254:292,282,sad?282:262);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;return t}
const FC={};const faces=b=>FC[b]||(FC[b]=[0,1,2].flatMap(m=>[faceTex(false,m,b),faceTex(true,m,b)]));
const faceMat=b=>new THREE.MeshToonMaterial({map:faces(b)[0],transparent:true,depthWrite:false,gradientMap:grad,color:TINT});
const G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
function hairShell(K){const edge=d=>{let i=0;while(i<K.length-2&&d>K[i+1][0])i++;const t=Math.min(1,Math.max(0,(d-K[i][0])/(K[i+1][0]-K[i][0])));return K[i][1]+(K[i+1][1]-K[i][1])*t*t*(3-2*t)};
  const N=QL<1?30:64,M=QL<1?9:16,P=[],I=[];
  for(let i=0;i<=N;i++){const th=i/N*Math.PI*2-Math.PI,max=Math.acos(edge(Math.abs(th)*180/Math.PI));
    for(let j=0;j<=M+2;j++){const ph=Math.max(.001,max*Math.min(1,j/M)),m=j<=M-2?1.12:j===M-1?1.11:j===M?1.09:j===M+1?1.045:.99,lift=1+(Math.cos(ph)>.5?.03:0);
      P.push(Math.sin(ph)*Math.sin(th)*HW*m,Math.cos(ph)*HH_*m*lift,Math.sin(ph)*Math.cos(th)*HD*m)}}
  const S=M+3;for(let i=0;i<N;i++)for(let j=0;j<M+2;j++){const a=i*S+j,b=a+S;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const n=g.attributes.normal;for(let j=0;j<S;j++){const a=j,b=N*S+j,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}
  return g}
const fit=(g,k)=>g.scale(k,k,k);
/* ---- 曲面工具：衣服輪廓是 [半徑,高度] 清單，細節貼著輪廓走 ---- */
const rAt=(P,y)=>{if(y<=P[0][1])return P[0][0];for(let i=1;i<P.length;i++)if(y<=P[i][1]){const a=P[i-1],b=P[i];return a[0]+(b[0]-a[0])*(y-a[1])/((b[1]-a[1])||1)}return P[P.length-1][0]};
const on=(P,zs,y,phi,off=.002)=>{const r=rAt(P,y)+off;return V(r*Math.sin(phi),y,r*Math.cos(phi)*zs)};
const wire=(pts,r=.0024,closed=false,T=0)=>(QL<1&&r<.0026)?null:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed,'centripetal'),QL<1?Math.min(10,pts.length+2):(T||Math.max(6,pts.length*2)),r,QL<1?3:5,closed);
const ring=(P,zs,y,off=.001,r=.0024,a0=0,a1=Math.PI*2)=>{const full=a1-a0>6.2,n=full?20:12,p=[];for(let i=0;i<(full?n:n+1);i++)p.push(on(P,zs,y,a0+(a1-a0)*i/n,off));return wire(p,r,full,full?30:16)};
const seam=(P,zs,y0,y1,phi,off=.001,r=.0024)=>{const p=[];for(let i=0;i<=5;i++)p.push(on(P,zs,y0+(y1-y0)*i/5,phi,off));return wire(p,r)};
function patch(P,zs,y0,y1,a0,a1,off){const n=QL<1?4:6,m=QL<1?3:5,A=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const e=(i===0||i===n||j===0||j===m)?-.004:off,q=on(P,zs,y0+(y1-y0)*j/m,a0+(a1-a0)*i/n,e);A.push(q.x,q.y,q.z)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();return g}
const frameOf=(P,zs,y0,y1,a0,a1,off,r=.0021)=>{const am=(a0+a1)/2,ins=.12,b0=a0+(a1-a0)*ins,b1=a1-(a1-a0)*ins,c0=y0+(y1-y0)*ins,c1=y1-(y1-y0)*ins,o=off+.001,q=(y,a)=>on(P,zs,y,a,o),ym=(c0+c1)/2;
  return wire([q(c0,b0),q(c0,am),q(c0,b1),q(ym,b1),q(c1,b1),q(c1,am),q(c1,b0),q(ym,b0)],r,true,28)};
/* 羅紋：一圈直條 */
const ribs=(P,zs,y0,y1,n,c,a0=0,a1=Math.PI*2)=>{const L=[];for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n;L.push([wire([on(P,zs,y0,a,.0006),on(P,zs,y1,a,.0006)],.0016,false,1),c])}return L};
function open(P,zs,a){const n=QL<1?14:26,In=P.map(([r,y])=>[r-.012,y]).reverse(),pts=[...P,...In].map(p=>new THREE.Vector2(p[0],p[1]));const g=new THREE.LatheGeometry(pts,n,a,Math.PI*2-2*a);g.scale(1,1,zs);g.computeVertexNormals();return g}
const inv=c=>c===B?W:B;
const HW=.188,HH_=.168,HD=.172;

function makeChar(o){
  const root=new THREE.Group(),sway=[],HAIR=o.hairC;
  const body=G(root,0,0,0),torso=G(body,0,.33,0),chest=G(torso,0,-.33,0),neck=G(chest,0,.615,0),SK=o.skin;
  const big=o.fit==='wide'; /* 上短下寬 */
  /* ---- 褲頭與內搭 ---- */
  const HIP=big?[[.08,.26],[.132,.295],[.136,.335],[.114,.385],[.100,.40]]:[[.06,.28],[.102,.31],[.106,.35],[.101,.385],[.097,.40]];
  const TEE=[[.097,.375],[.098,.42],[.095,.5],[.092,.56],[.07,.60],[.046,.618]];
  const pf=[ring(HIP,.84,.383,.001)].map(g=>[g,inv(o.pants)]);
  for(const s of [-1,1]){pf.push([wire([on(HIP,.84,.387,s*.1,.004),on(HIP,.84,.355,s*.16,.009),on(HIP,.84,.325,s*.13,.011)],.0034),inv(o.pants)]);
    pf.push([wire([on(HIP,.84,.375,s*.72,.001),on(HIP,.84,.335,s*1.1,.001)],.0026),inv(o.pants)])}
  const top=o.top,body1=[[lathe([[.0005,.27],...HIP,[.0005,.402]],.84),o.pants],[lathe([[.0005,.375],...TEE,[.0005,.62]],.82),o.tee],[ell(0,.628,0,.044,.04,.042),SK]];
  const fine=[...pf];
  /* ---- 上衣 ---- */
  const w=(o.boy?1.05:1)*(big?.95:1.13),hy=o.hemY;                       /* 下襬高度：短版 */
  const J=[[.112,hy],[.119,hy+.006],[.117,hy+.03],[.136,hy+.045],[.143,hy+.075],[.139,.545],[.121,.582],[.09,.606],[.072,.613]].map(p=>[p[0]*w,p[1]]);
  const a=o.open||0,cT=o.topC,cR=o.rib,cS=inv(cT),Z=.84;
  const rib=J.slice(0,3),shellP=J.slice(2);
  if(a){body1.push([open(rib,Z,a),cR],[open(shellP,Z,a),cT]);
    for(const s of [-1,1]){body1.push([wire([...Array(7)].map((_,i)=>on(J,Z,hy+.004+(.604-hy)*i/6,s*a,-.005)),.0085,false,14),cT]);
      fine.push([wire([...Array(7)].map((_,i)=>on(J,Z,hy+.006+(.598-hy)*i/6,s*(a-.035),.000)),.0036,false,14),W===cT?B:W])}}
  else{body1.push([lathe([[.0005,hy],...rib],Z),cR],[lathe([...shellP,[.0005,.615]],Z),cT]);}
  fine.push(...ribs(J,Z,hy+.005,hy+.027,o.lite?20:30,inv(cR),a+.05,Math.PI*2-a-.05));
  fine.push([ring(J,Z,hy+.05,.001,.0019,a+.05,Math.PI*2-a-.05),cS]);
  if(top==='bomber'){
    /* 立領羅紋、斜口袋、拉鍊、後背剪接線與雙條 */
    const CO=[[.088,.592],[.083,.612],[.077,.632]];body1.push([open(CO,.9,a+.1),cR]);fine.push(...ribs(CO,.9,.598,.630,16,inv(cR),a+.2,Math.PI*2-a-.2));
    for(const s of [-1,1]){fine.push([wire([on(J,Z,hy+.10,s*(a+.28),.002),on(J,Z,hy+.062,s*(a+.56),.002)],.0052),cS]);
      fine.push([wire([on(J,Z,hy+.11,s*(a+.22),.001),on(J,Z,hy+.115,s*(a+.36),.001),on(J,Z,hy+.07,s*(a+.66),.001),on(J,Z,hy+.058,s*(a+.55),.001)],.0017),cS]);
      fine.push([seam(J,Z,hy+.05,.545,s*1.42,.001,.0018),cS])}
    fine.push([ring(J,Z,.55,.001,.0021,Math.PI-.95,Math.PI+.95),cS]);
    for(const y of [.505,.488])fine.push([ring(J,Z,y,.001,.005,Math.PI-.55,Math.PI+.55),cS]);
  }
  if(top==='hoodie'||top==='wind'||top==='vest'){
    /* 帽子垂在背後 */
    const hc=top==='vest'?o.sleeve:cT;
    body1.push([ell(0,.592,-.085,.105,.052,.052,.35),hc]);
    for(const s of [-1,1])body1.push([lock([V(s*.095,.60,-.06),V(s*.10,.615,0),V(s*.065,.602,.065),V(s*(top==='vest'?.045:.012),top==='vest'?.60:.575,top==='vest'?.082:.092)],.027,.8),hc]);
    fine.push([wire([V(-.05,.625,-.135),V(0,.632,-.14),V(.05,.625,-.135)],.0022),inv(hc)]);
  }
  if(top==='hoodie'){
    /* 袋鼠口袋、抽繩、前胸剪接 */
    body1.push([patch(J,Z,hy+.05,hy+.108,-.62,.62,.007),cT]);
    fine.push([wire([on(J,Z,hy+.052,-.60,.008),on(J,Z,hy+.075,-.58,.008),on(J,Z,hy+.104,-.36,.008),on(J,Z,hy+.104,.36,.008),on(J,Z,hy+.075,.58,.008),on(J,Z,hy+.052,.60,.008)],.0026,false,20),cS]);
    for(const s of [-1,1])fine.push([wire([on(J,Z,.578,s*.18,.012),on(J,Z,.55,s*.2,.006),on(J,Z,.522,s*.17,.005)],.0036),cS]);
    fine.push([ring(J,Z,.553,.001,.002,Math.PI-1.2,Math.PI+1.2),cS]);
  }
  if(top==='wind'){
    /* 拼色風衣：上半白、下半黑、半截拉鍊、胸前翻蓋口袋 */
    body1.push([patch(J,Z,hy+.055,.525,.18,.80,.006),cS]);
    fine.push([frameOf(J,Z,hy+.055,.525,.18,.80,.006),cT],[wire([on(J,Z,.505,.24,.009),on(J,Z,.498,.49,.010),on(J,Z,.505,.74,.009)],.0028),cT]);
    fine.push([seam(J,Z,.49,.59,0,.002,.0042),cS],[ring(J,Z,.535,.001,.0021,.3,Math.PI*2-.3),cS]);
    for(const y of [.49,.468])fine.push([ring(J,Z,y,.001,.0055,Math.PI-.9,Math.PI+.9),cS]);
  }
  if(top==='vest'){
    /* 鋪棉背心：一節一節的壓線 */
    for(const y of [hy+.078,hy+.108,hy+.138])if(y<.58)fine.push([ring(J,Z,y,.0015,.0034,a+.06,Math.PI*2-a-.06),cS]);
    for(const s of [-1,1])fine.push([wire([on(J,Z,hy+.10,s*(a+.3),.003),on(J,Z,hy+.058,s*(a+.5),.003)],.005),cS]);
  }
  bake(body1,chest,fine);

  /* ---- 頭 ---- */
  const head=G(neck,0,.18,0);
  bake([[ell(0,0,0,HW,HH_,HD,0,0,0,26),SK],[ell(-HW*.98,-.028,-.012,.026,.034,.022),SK],[ell(HW*.98,-.028,-.012,.026,.034,.022),SK]],head,[[ell(0,-.040,HD*.965,.017,.014,.014),o.nose]]);
  const faceM=faceMat(o.boy);let faceMesh;
  {const g=new B3.Sphere(1.006,28,18,Math.PI/2-.95,1.9,Math.PI/2-.55,1.3);g.scale(HW,HH_,HD);const m=new THREE.Mesh(g,faceM);m.renderOrder=2;head.add(m);faceMesh=m}
  const hairOf=flat=>{const grp=G(head,0,0,0),hr=flat?(o.boy?'beanie':'side'):o.hair,cp=flat||o.cap,H=[[fit(hairShell(o.boy?[[0,.52],[30,.47],[55,.2],[72,.02],[95,-.06],[130,-.58],[180,-.74]]:[[0,.50],[30,.44],[55,.14],[75,-.12],[95,-.16],[130,-.64],[180,-.80]]),flat?.935:1),HAIR]];
  const L=(pts,r,f,c)=>{if(flat){pts=pts.map(([x,y,z])=>{const v=V(x,Math.min(y,.075),z),k=Math.sqrt((v.x/.197)**2+(v.y/.180)**2+(v.z/.181)**2);return v.multiplyScalar((c?1.0:.975)/k).toArray()});r*=.72}H.push([lock(pts.map(p=>V(...p)),r,f),c||HAIR])},D=HD;
  if(!o.boy){
    if(hr==='straight'){ /* 齊瀏海加挑染 */
      L([[.02,.165,.09],[-.03,.145,.155],[-.085,.10,.166],[-.125,.035,.140]],.046,.6);L([[.02,.165,.09],[.03,.145,.16],[.03,.10,.178],[.015,.055,.178]],.04,.6);
      L([[.03,.165,.09],[.08,.14,.145],[.115,.095,.150],[.135,.035,.130]],.044,.6);L([[-.0,.168,.095],[-.02,.145,.166],[-.045,.10,.183],[-.055,.05,.176]],.021,.7,W)}
    else if(hr==='twin'){ /* 中分，兩側挑染 */
      for(const s of [-1,1]){L([[0,.17,.09],[s*.04,.15,.155],[s*.11,.10,.155],[s*.165,.02,.10]],.05,.6);L([[s*.01,.17,.10],[s*.045,.145,.168],[s*.10,.10,.170],[s*.150,.03,.125]],.019,.7,W)}}
    else{ /* 帽子下的側分瀏海 */
      L([[.07,.12,.13],[.0,.10,.172],[-.07,.075,.168],[-.14,.02,.130]],.042,.6);L([[.07,.12,.13],[.11,.085,.15],[.145,.03,.125]],.036,.6);L([[.06,.12,.14],[.0,.088,.184],[-.06,.062,.182],[-.12,.018,.148]],.016,.7,W)}
    for(const s of [-1,1]){const l=G(grp,s*.172,.03,.07);bake([[lock([V(0,.03,0),V(s*.018,-.05,.004),V(s*.016,-.12,0),V(s*-.004,-.165,.010)],.024,.75),s>0?HAIR:W]],l);sway.push([l,55,1,s])}
    /* 高馬尾 */
    const tail=(x,y,z,s,k)=>{const g=G(grp,x,y,z),e=.02;const tie=new B3.Torus(.030,.015,8,18);tie.rotateX(Math.PI/2-.55);if(s)tie.rotateZ(-s*.6);
      bake([[tie,N],[lock([V(0,-.01,0),V(s*.05,.075,-.05),V(s*.085+.02*k,.045,-.125),V(s*.10+.02*k,-.10,-.15),V(s*.085,-.25,-.12)],.062,.9),HAIR],
        [lock([V(.01,0,.0),V(s*.05+.035,.078,-.035),V(s*.085+.06*k,.035,-.105),V(s*.10+.065*k,-.09,-.125),V(s*.09+.035,-.215,-.10)],.044,.9),W],
        [lock([V(-.01,0,0),V(s*.05-.035,.072,-.045),V(s*.085-.05,.03,-.115),V(s*.10-.055,-.09,-.13),V(s*.07,-.19,-.10)],.036,.9),HAIR]],g);sway.push([g,45,.8,s||.5])};
    if(flat&&o.hair==='twin'){tail(-.15,.03,-.10,-1,.2);tail(.15,.03,-.10,1,.2)}else if(hr==='twin'){tail(-.12,.145,-.06,-1,.3);tail(.12,.145,-.06,1,.3)}else if(cp)tail(.0,.075,-.19,.25,1);else tail(.02,.185,-.085,.55,1);
  }else if(hr==='spike'){ /* 抓高短髮 */
    [[-.13,.06],[-.075,.11],[-.01,.14],[.06,.12],[.12,.07]].forEach(([x,h],i)=>{L([[x*.7,.13,.06],[x*.9,.165+h*.3,.10],[x+.03,.17+h*.5,.115],[x+.07,.155+h*.62,.10]],.046,.8,i===1?W:0)});
    [[-.09,-.02],[0,-.04],[.09,-.02]].forEach(([x,z])=>L([[x*.8,.14,z],[x,.20,z+.01],[x+.03,.225,z],[x+.07,.22,z-.02]],.05,.9));
    L([[-.02,.16,.10],[-.07,.145,.15],[-.12,.105,.145],[-.15,.06,.12]],.032,.6);L([[.06,.16,.10],[.09,.14,.15],[.13,.10,.14],[.155,.06,.11]],.03,.6)
  }else if(hr==='curtain'){ /* 中分逗號瀏海 */
    for(const s of [-1,1]){L([[s*.01,.18,.08],[s*.035,.165,.155],[s*.105,.115,.162],[s*.15,.035,.125]],.050,.6);L([[s*.06,.17,.03],[s*.13,.14,.07],[s*.18,.07,.05],[s*.19,0,.03]],.046,.7)}
    L([[-.01,.18,.09],[-.04,.16,.170],[-.10,.112,.178],[-.14,.045,.142]],.020,.7,W);L([[0,.18,-.05],[.03,.22,-.03],[.08,.215,-.03],[.12,.18,-.04]],.03,.8)
  }else{ /* 毛帽下的碎瀏海 */
    L([[.05,.10,.14],[.0,.095,.176],[-.045,.065,.180],[-.075,.03,.166]],.034,.6);L([[-.05,.10,.14],[-.09,.08,.155],[-.125,.05,.140],[-.145,.015,.118]],.032,.6);
    L([[.05,.10,.14],[.08,.085,.16],[.105,.055,.155],[.12,.02,.138]],.034,.6);L([[.04,.10,.15],[.02,.09,.182],[.005,.062,.187],[-.005,.03,.178]],.018,.7,W)}
  bake(H,grp);grp.visible=!flat;return grp};
  const hairA=hairOf(false),hairB=hairOf(true),capG=G(head,0,0,0),phG=G(head,0,0,0),H=[];
  /* 帽子 */
  const Hf=[];
  if(o.cap==='cap'){const s=[HW*1.19,HH_*1.24,HD*1.19],pts=[];for(let i=0;i<=8;i++){const p=(1-i/8)*1.30;pts.push([Math.max(.0005,Math.sin(p)),Math.cos(p)])}
    const d=lathe(pts,1,26);d.scale(...s);d.rotateX(-.06);H.push([d,B],[ell(0,.212,-.01,.014,.009,.014),N]);
    const P2=[];for(let j=0;j<=5;j++)for(let i=0;i<=12;i++)P2.push([i/12*2-1,j/5]);
    const brim=new B3.Sphere(1,20,8);brim.scale(.135,.012,.10);{const q=brim.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,q.getY(i)-q.getX(i)**2*2.2)}brim.computeVertexNormals();brim.rotateX(.12);brim.translate(0,.085,.235);H.push([brim,N]);
    for(let k=0;k<3;k++){const A=k*Math.PI/3,c=[];for(let i=-8;i<=8;i++){const p=i/8*1.27,v=V(Math.sin(p)*Math.sin(A)*s[0]*1.006,Math.cos(p)*s[1]*1.006,Math.sin(p)*Math.cos(A)*s[2]*1.006);v.applyAxisAngle(V(1,0,0),-.06);c.push(v)}Hf.push([wire(c,.0021),W])}}
  if(o.cap==='beanie'){const P=[[.205,.085],[.209,.12],[.196,.165],[.160,.215],[.10,.245],[.0005,.255]],F=[[.200,.055],[.219,.062],[.223,.085],[.219,.112],[.205,.118]];
    H.push([lathe(P,.93,28),B],[lathe(F,.93,28),B]);Hf.push(...ribs(P,.93,.118,.222,22,W),...ribs(F,.93,.062,.112,34,W));H.push([patch(F,.93,.066,.106,.28,.62,.006),N])}
  /* 耳機 */
  const phones=(par,worn)=>{const Q=[],q=[];
    if(worn){const ex=o.cap?.014:0,X=.222+ex,Y=o.cap==='beanie'?.268:o.cap?.222:.214;const p=[];for(let i=-7;i<=7;i++){const A=i/7*1.68;p.push(V(Math.sin(A)*X,Math.cos(A)*Y,-.012))}
      Q.push([wire(p,.0125,false,26),o.phone]);q.push([wire(p.slice(3,12).map(v=>v.clone().multiplyScalar(1.055).setZ(-.012)),.005,false,18),inv(o.phone)]);
      for(const s of [-1,1]){Q.push([ell(s*(X-.004),-.030,-.004,.020,.056,.054),B===o.phone?W:B],[ell(s*(X+.018),-.030,-.004,.024,.050,.048),N]);q.push([ell(s*(X+.037),-.030,-.004,.008,.022,.021),o.phone])}}
    else{Q.push([wire([V(-.088,.578,.085),V(-.118,.60,.02),V(-.10,.615,-.07),V(0,.625,-.135),V(.10,.615,-.07),V(.118,.60,.02),V(.088,.578,.085)],.012,false,26),o.phone]);
      for(const s of [-1,1]){Q.push([ell(s*.078,.556,.112,.036,.040,.020,-.25,s*.45),B===o.phone?W:B],[ell(s*.084,.554,.128,.031,.035,.019,-.25,s*.45),N]);q.push([ell(s*.091,.553,.144,.014,.016,.007,-.25,s*.45),o.phone])}}
    bake(Q,par,q)};
  bake(H,capG,Hf);phones(phG,o.worn);const bagG=G(chest,0,0,0);
  /* 斜背包 */
  if(o.bag){const p=[],n=18;for(let i=0;i<n;i++){const A=i/n*Math.PI*2,y=.505-.085*Math.sin(A+.15)*o.bag+(Math.cos(A)>0?0:.0);p.push(on(J,Z,Math.max(hy+.02,Math.min(.592,y)),A,.011))}
    const g=new B3.Sphere(1,16,12),q=g.attributes.position;for(let i=0;i<q.count;i++){const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.45);q.setXYZ(i,f(q.getX(i))*.046,f(q.getY(i))*.034,f(q.getZ(i))*.020)}g.computeVertexNormals();
    const A=o.bag>0?.62:-.55,c=on(J,Z,hy+.055,A,.022);g.rotateZ(-.25*Math.sign(A));g.rotateY(A);g.translate(c.x,c.y,c.z);
    const f=(x,y)=>{const v=V(x,y,.0215);v.applyAxisAngle(V(0,0,1),-.25*Math.sign(A));v.applyAxisAngle(V(0,1,0),A);return v.add(c)};
    bake([[wire(p,.0068,true,40),B===cT?W:B],[g,N]],bagG,[[wire([f(-.034,.014),f(0,.014),f(.034,.014)],.003),B],[wire([f(-.034,-.02),f(0,-.02),f(.034,-.02)],.0018),B]])}

  /* ---- 手腳 ---- */
  const sC=o.sleeve||cT,puff=big?.9:1.12;
  const limbs=[-1,1].map(s=>{
    const arm=G(chest,s*(.110*w-.002),.562,0),U=[[.0005,-.148],[.032,-.143],[.050*puff,-.115],[.054*puff,-.06],[.050*puff,-.01],[.040,.026],[.022,.042],[.0005,.047]];
    const af=[];if(top==='bomber'&&s>0){af.push([wire([on(U,1,-.03,1.35,.002),on(U,1,-.085,1.35,.002)],.0045),inv(sC)],[frameOf(U,1,-.10,-.015,.75,1.95,.001,.0017),inv(sC)])}
    if(top==='wind')af.push([ring(U,1,-.045,.001,.0065),cS],[ring(U,1,-.066,.001,.0025),cS]);
    af.push([ring(U,1,.005,.0005,.0018),inv(sC)]);
    bake([[lathe(U,1,16),sC]],arm,af);
    const el=G(arm,0,-.10,0),F=[[.0005,-.088],[.030,-.086],[.046*puff,-.066],[.051*puff,-.03],[.046*puff,.01],[.030,.036],[.0005,.044]];
    const fold=o.fold,CU=fold?[[.034,-.098],[.049,-.096],[.052,-.082],[.050,-.066],[.040,-.060]]:[[.028,-.106],[.035,-.104],[.037,-.090],[.034,-.074]];
    bake([[lathe(F,1,16),sC],[lathe([[.0005,CU[0][1]],...CU],1,16),fold?inv(sC):cR],[ell(0,-.132,.004,.031,.037,.032),SK],[ell(-s*.021,-.120,.020,.013,.022,.013,-.5),SK]],el,
      fold?[[ring(CU,1,-.088,.001,.0018),sC]]:ribs(CU,1,-.103,-.076,12,inv(cR)));
    /* 束口褲 */
    const lx=big?.070:.053,leg=G(body,s*lx,.325,0),q=big?1.48:.94;
    const TH=[[.0005,-.190],[.030*q,-.185],[.050*q,-.155],[.056*q,-.10],[.057*q,-.04],[.050*q,.02],[.030*q,.045],[.0005,.052]],lf=[],ll=[];
    const c2=inv(o.pants);
    if(o.cargo){ll.push([patch(TH,1,-.135,-.055,s*1.57-.62,s*1.57+.62,.011),o.pants],[patch(TH,1,-.072,-.045,s*1.57-.68,s*1.57+.68,.015),o.pants]);
      lf.push([frameOf(TH,1,-.135,-.07,s*1.57-.62,s*1.57+.62,.011),c2],[wire([on(TH,1,-.068,s*1.57-.6,.014),on(TH,1,-.070,s*1.57,.018),on(TH,1,-.068,s*1.57+.6,.014)],.0024),c2],[ell(...on(TH,1,-.064,s*1.57,.017).toArray(),.006,.006,.006,0,0,0,6),c2])}
    if(o.stripe)for(const d of [-.13,.13])lf.push([seam(TH,1,-.15,.02,s*1.57+d,.0005,.0042),c2]);
    else lf.push([seam(TH,1,-.15,.01,s*.5,.0003,.0017),c2]);
    bake([[lathe(TH,1,18),o.pants],...ll],leg,lf);
    const kn=G(leg,0,-.13,0),SHN=[[.0005,-.100],[.036,-.098],[.050*q,-.080],[.055*q,-.045],[.053*q,0],[.040*q,.035],[.0005,.05]],CF=[[.034,-.118],[.042,-.114],[.043,-.100],[.038,-.088]];
    const kf=ribs(CF,1,-.113,-.090,14,inv(o.pantCuff||o.pants));
    if(o.stripe)for(const d of [-.13,.13])kf.push([seam(SHN,1,-.085,.02,s*1.57+d,.0005,.0042),c2]);
    kf.push([ring(SHN,1,-.022,.0003,.0017,-.9,.9),c2]);
    /* 高筒球鞋：鞋筒、鞋舌、鞋帶、鞋頭、厚底 */
    const [sm,ss,so]=o.shoe,SF=[[.040,-.168],[.044,-.150],[.043,-.125],[.046,-.106],[.040,-.103]],sole=lathe([[.0005,-.195],[.056,-.195],[.061,-.188],[.061,-.170],[.056,-.163],[.0005,-.163]],1.42,20);sole.translate(0,0,.024);
    const shoe=[[lathe([[.0005,-.17],...SF,[.0005,-.103]],1,18),sm],[ell(0,-.155,.030,.053,.034,.076),sm],[ell(0,-.163,.070,.054,.026,.045),ss],[sole,so],[ell(0,-.112,.046,.018,.022,.010,-.15),ss]];
    [[-.111,.062],[-.120,.070],[-.129,.083],[-.137,.099]].forEach(([y,z])=>kf.push([wire([V(-.027,y-.004,z-.016),V(-.012,y,z-.002),V(0,y,z+.001),V(.012,y,z-.002),V(.027,y-.004,z-.016)],.0036),sm===W?B:W]));
    kf.push([wire([V(-.064,-.179,.024),V(-.050,-.179,.083),V(0,-.179,.1115),V(.050,-.179,.083),V(.064,-.179,.024)],.0024),inv(so===N?W:so)]);
    shoe.push([ell(s*.041,-.132,.0,.007,.017,.017,0,0,0,10),ss]);
    bake([[lathe(SHN,1,18),o.pants],[lathe([[.0005,-.118],...CF],1,16),o.pantCuff||o.pants],...shoe],kn,kf);
    return{s,arm,el,leg,kn}});
  return{J,faceMesh,head,chest,hairA,hairB,capG,phG,bagG,root,body,torso,neck,limbs,sway,sp:sway.map(()=>({x:0,vx:0,z:0,vz:0})),rest:.34,faceM,boy:o.boy,y1:0,vy1:0,o};
}
const F1='#f9c8a4',F2='#f2b98f',M1='#eeb488',n1='#f0a487';
const LOOKS=[
 {id:'女1',name:'黑色飛行外套',sil:'上寬下窄',txt:'短版外套敞開、白色束口褲、單邊高馬尾',boy:0,skin:F1,nose:n1,top:'bomber',topC:B,rib:W,tee:W,open:.34,hemY:.435,pants:W,stripe:1,hair:'straight',phone:B,worn:1,shoe:[N,W,W]},
 {id:'女2',name:'短版帽T',sil:'上短下寬',txt:'袖口反摺、寬版側袋束口褲、雙高馬尾',boy:0,skin:F1,nose:n1,top:'hoodie',topC:W,rib:W,tee:B,hemY:.445,fold:1,pants:B,pantCuff:W,cargo:1,fit:'wide',hair:'twin',phone:B,worn:1,shoe:[W,B,N]},
 {id:'女3',name:'白色飛行外套',sil:'上寬下窄',txt:'棒球帽加低一點的馬尾、斜背小包、黑色束口褲',boy:0,skin:F2,nose:n1,top:'bomber',topC:W,rib:B,tee:B,open:.26,hemY:.43,pants:B,stripe:1,hair:'side',cap:'cap',phone:W,worn:1,bag:1,shoe:[W,N,B]},
 {id:'男1',name:'黑色飛行外套',sil:'上寬下窄',txt:'抓高短髮、頭戴耳機、白色側袋束口褲',boy:1,skin:M1,nose:'#dd9370',top:'bomber',topC:B,rib:B,tee:W,open:.34,hemY:.42,pants:W,cargo:1,hair:'spike',phone:W,worn:1,shoe:[B,N,W]},
 {id:'男2',name:'拼色風衣',sil:'上短下寬',txt:'胸前口袋、寬版側袋束口褲、中分髮',boy:1,skin:F1,nose:n1,top:'wind',topC:W,rib:B,tee:B,hemY:.43,pants:B,cargo:1,fit:'wide',hair:'curtain',phone:B,worn:1,shoe:[N,B,W]},
 {id:'男3',name:'鋪棉背心',sil:'上寬下窄',txt:'背心疊白帽T、反摺毛帽、雙條束口褲',boy:1,skin:F2,nose:n1,top:'vest',topC:B,rib:B,sleeve:W,tee:W,open:.30,hemY:.42,fold:1,pants:B,stripe:1,hair:'beanie',cap:'beanie',phone:W,worn:1,shoe:[W,N,N]},
];
/* ---- 島上衣櫥的道具：同一份資料，重新對位到新身形 ---- */
let IT=null;
const M4=(px,py,pz,sx,sy,sz)=>new THREE.Matrix4().compose(V(px,py,pz),new THREE.Quaternion(),V(sx,sy===undefined?sx:sy,sz===undefined?sx:sz));
function RB(s,o,r,i){i=Math.min(i,s/2-.001,r/2-.001,o/2-.001);const t=s-2*i,e=r-2*i,a=Math.min(.02,t/2,e/2),n=new THREE.Shape();n.moveTo(-t/2+a,-e/2);n.lineTo(t/2-a,-e/2);n.quadraticCurveTo(t/2,-e/2,t/2,-e/2+a);n.lineTo(t/2,e/2-a);n.quadraticCurveTo(t/2,e/2,t/2-a,e/2);n.lineTo(-t/2+a,e/2);n.quadraticCurveTo(-t/2,e/2,-t/2,e/2-a);n.lineTo(-t/2,-e/2+a);n.quadraticCurveTo(-t/2,-e/2,-t/2+a,-e/2);
  const g=new B3.Extrude(n,{depth:Math.max(.001,o-2*i),bevelEnabled:true,bevelThickness:i,bevelSize:i,bevelSegments:2,curveSegments:2});g.rotateX(-Math.PI/2);g.translate(0,-(o/2-i),0);g.computeVertexNormals();return g}
function nodeGeo(t){const e=t.s||[];switch(t.t){case'box':return new B3.Box(e[0],e[1],e[2]);case'rbox':return RB(e[0],e[1],e[2],e[3]===undefined?.06:e[3]);case'cyl':return new B3.Cylinder(e[0],e[1],e[2],e[3]||16);case'cone':return new B3.Cone(e[0],e[1],e[2]||16);
  case'sph':return e.length>3?new B3.Sphere(e[0],e[1],Math.max(6,Math.round(.75*e[1]*e[3]/Math.PI)),0,2*Math.PI,e[2],e[3]):new B3.Sphere(e[0],e[1]||16,Math.max(6,.75*(e[1]||16)|0));case'torus':return new B3.Torus(e[0],e[1],8,e[2]||32,e[3]||2*Math.PI)}return null}
const hx6=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c,dark=(c,k)=>new THREE.Color(hx6(c)).multiplyScalar(1-k).getStyle();
function collect(nodes,e,m,out){for(const n of nodes){
  if(n.vs&&!n.vs.includes(e.style)||n.vx!=null&&e.sex!==n.vx||n.va&&e.acc!==n.va||n.vg&&e.glasses!==n.vg||n.vh&&!n.vh.includes(e.hat)||n.vn&&!n.vn.includes(e.neck)||n.vk&&!n.vk.includes(e.back)||n.vt||n.vb||n.nh&&!IT.bare.includes(e.hat))continue;
  const r=n.r||[0,0,0],mm=m.clone().multiply(new THREE.Matrix4().compose(V(...(n.p||[0,0,0])),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...(n.k||[1,1,1]))));
  const g=nodeGeo(n);if(g){const q=(g.index?g.toNonIndexed():g).applyMatrix4(mm);let c=n.c||'#cccccc';if(typeof c==='string'&&c[0]==='$')c=e[c.slice(1)]||'#cccccc';out.push([q,hx6(c)])}
  if(n.ch)collect(n.ch,e,mm,out)}return out}
const NONE={hat:'none',glasses:0,neck:'none',back:'none',acc:'none'};
function equip(ch,set){const e=Object.assign({},NONE,set),o=ch.o;ch.worn=e;
  (ch.extra||[]).forEach(g=>{g.traverse(q=>q.geometry&&q.geometry.dispose());g.parent.remove(g)});ch.extra=[];
  Object.assign(e,{style:o.boy?0:3,sex:o.boy?0:1,hatd:dark(e.hatc,.14),scarfd:dark(e.scarfc,.22)});
  const add=(par,list)=>{if(list.length){const g=new THREE.Group();par.add(g);bake(list,g);ch.extra.push(g)}},by=(a,k)=>a.filter(n=>n[k]);
  const hat=e.hat!=='none',bare=IT.bare.includes(e.hat),cover=hat&&!bare;
  ch.hairA.visible=!cover;ch.hairB.visible=cover;ch.capG.visible=!hat;
  if(hat&&o.cap){ch.hairA.visible=false;ch.hairB.visible=true}
  ch.phG.visible=!cover&&!NOPHONE.includes(e.hat);
  ch.bagG.visible=e.acc!=='bag'&&e.acc!=='vest'&&e.acc!=='battery';
  const big=o.fit==='wide';
  const H=[];collect(by(IT.head,'vh'),e,cover?M4(0,-.1617-(e.hat==='beret'?.032:0),0,.765,.745,.735):M4(0,-.1617,0,.74,.735,.70),H);
  if(e.hat==='grad'){const P=(g,x,y,z,c,rx=0,ry=0)=>{g.rotateY(ry);g.rotateX(rx);g.translate(x,y,z);g.applyMatrix4(M4(0,-.1617,0,.74,.735,.70));H.push([g,c])};
    P(new B3.Cylinder(.27,.285,.12,20),0,.44,-.02,'#2f3e50');P(new B3.Box(.56,.035,.56),0,.52,-.02,'#2f3e50',-.06,Math.PI/4);P(new B3.Sphere(.028,8,6),0,.55,-.02,'#f2c46d');P(new B3.Cylinder(.009,.009,.2,5),.29,.43,.0,'#f2c46d');P(new B3.Sphere(.034,8,6),.29,.33,.0,'#f2c46d')}
  add(ch.head,H);
  add(ch.head,collect(by(IT.head,'vg'),e,M4(0,-.147,0,.74,.735,.705),[]));
  const T=TUNE;
  add(ch.chest,collect(by(IT.root,'vn'),e,M4(...T.neck),[]));
  add(ch.chest,collect(by(IT.root,'vk'),e,M4(...T.back),[]));
  if(e.acc==='vest'){ /* 背心改貼著外套輪廓做，才不會陷進去 */
    const P=ch.J.slice(1,-1).map(([a,b])=>[a+.009,b]),g=new THREE.Group(),hy=ch.J[0][1],O='#e07f56',fl=[];ch.chest.add(g);ch.extra.push(g);
    for(const y of [hy+.07,hy+.10])fl.push([ring(P,.84,y,.001,.004,.36,Math.PI*2-.36),'#f8f7f4']);
    bake([[open(P,.84,.3),O],...[-1,1].map(s=>[patch(P,.84,hy+.035,hy+.065,s*.75-.28,s*.75+.28,.008),O])],g,fl)}
  else add(ch.chest,collect(by(IT.root,'va'),e,M4(...(e.acc==='toolbelt'?(big?T.beltW:T.belt):e.acc==='vest'?T.vest:T.acc)),[]));
  ch.limbs.forEach((L,i)=>{const s=L.s,S=s<0?'L':'R',gp=GRIP[e.acc]||[0,0];add(L.el,collect(IT['arm'+S],e,M4(0,.026+gp[0],.004+gp[1],.95),[]));add(L.leg,collect(IT['leg'+S],e,M4(0,0,.006,big?1.05:.82,1.3,big?1.05:.82),[]))})}
const NOPHONE=['earmuffs','phones','astro','diving','goggles','headlamp','headband','sunband'];
const TUNE={vest:[0,.079,0,1.17,.93,1.42],neck:[0,.079,0,.84,.93,1.0],back:[0,.079,-.045,.80,.93,.85],acc:[0,.079,-.01,1.02,.93,1.2],belt:[0,.079,0,.86,.93,.92],beltW:[0,.079,0,1.06,.93,1.15]};

/* 手持道具往手心移 [上, 前] */
const GRIP={umag:[.11,.02],balance:[.10,-.03],hammer:[.10,.02],brush:[.05,-.03],crystal:[.05,-.03],shovel:[.03,-.03],coil:[.02,0]};
function loadItems(){if(IT)return;const T=JSON.parse(JSON.stringify(PTPL)),s=k=>T.find(n=>n.n===k).ch.filter(n=>n.va);
  IT={head:T.find(n=>n.n==='head').ch.filter(n=>n.vh||n.vg!=null),root:T.filter(n=>!n.n&&(n.vn||n.vk||n.va)),armL:s('armL'),armR:s('armR'),legL:s('legL'),legR:s('legR'),bare:NH_BARE};
  IT.armR.filter(n=>n.va==='umbrella').forEach(n=>{n.ch[3].p[1]=-.30})}
const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
function pose(ch,t,dt,act,face){const {neck,torso,body,limbs,sway,sp,faceM}=ch;
  const run=act==='跑步',walk=run||act==='走路',ph=ch.ph;
  const cheer=act==='歡呼',think=act==='思考',down=act==='沮喪',sit=act==='坐下',hi=act==='打招呼',dodge=act==='閃身步';
  let up=0,sq=0,slide=0,d=1,out=0,drop=0;
  neck.rotation.set(0,0,0);torso.rotation.set(0,0,0);body.rotation.set(0,0,0);
  if(dodge){const T=.72,half=Math.floor(t/T),u=t/T-half;d=half%2?-1:1;
    out=u<.46?ease(u/.46):u<.66?1-ease((u-.46)/.2):0;const k=u<.46?0:1-Math.pow(1-Math.min(1,(u-.46)/.2),3);slide=d*.045*(2*k-1);drop=out}
  const c=(t*1.25)%1,air=c>.22&&c<.8,hop=air?Math.sin((c-.22)/.58*Math.PI):0,crouch=air?0:Math.sin((c<.22?c/.22:(c-.8)/.2)*Math.PI);
  for(const L of limbs){const s=L.s,p=ph+(s<0?0:Math.PI);let th=0,kn=.02,ar=0,az=s*ch.rest,ex=-.2,ez=0,lz=0;
    if(walk){th=-(run?.85:.52)*Math.sin(p);kn=(run?1.5:.95)*Math.pow(Math.max(0,Math.cos(p)),1.4)+.05;ar=(run?.9:.55)*Math.sin(p);ex=run?-1.3:-.28-.25*Math.max(0,-Math.sin(p))}
    if(cheer){th=-crouch*.55-hop*.25;kn=crouch*1.05+hop*.9;az=s*(2.45+.22*Math.sin(t*15));ex=-.15;ez=s*(.25+.25*Math.sin(t*15));up=hop*.11-crouch*.04;sq=hop*.07-crouch*.1}
    if(think){if(s<0){ar=-.62;az=s*.10;ex=-2.0+.06*Math.max(0,Math.sin(t*6));ez=.62}else{ar=-.50;az=s*.16;ex=-1.2;ez=-1.0}}
    if(down){ar=-.14;az=s*.1;ex=-.1;th=-.08;kn=.18}
    if(sit){const q=Math.sin(t*3+(s<0?0:Math.PI));th=-1.50-.03*q;kn=.10+.05*q;ar=.42;az=s*.42;ex=-.12;lz=s*.16}
    if(hi&&s<0){az=-1.6;ez=-.75+.38*Math.sin(t*9);ex=0}
    if(dodge){const lead=s===d;lz=lead?d*.62*out:-d*.08*out;kn=lead?.08:.45*out;th=lead?0:-.18*out;
      az=s*(lead?.35+.35*out:.35+1.35*out);ex=-.5-.5*out;ez=lead?0:-s*.5*out}
    L.leg.rotation.set(th,0,lz);L.kn.rotation.x=kn;L.arm.rotation.set(ar,0,az);L.el.rotation.set(ex,0,ez);
  }
  if(walk){const b=Math.abs(Math.cos(ph));up=(run?.055:.032)*b-(run?.018:.008);sq=(b-.62)*(run?.13:.085);
    body.rotation.z=.045*Math.sin(ph);torso.rotation.y=.13*Math.sin(ph);torso.rotation.x=run?.16:.03;neck.rotation.z=-.07*Math.sin(ph-.7);neck.rotation.x=(run?-.12:0)+.04*Math.cos(2*ph-1)}
  else if(cheer){neck.rotation.x=-.12-.08*hop;torso.rotation.x=crouch*.15}
  else if(think){neck.rotation.set(-.1,.16*Math.sin(t*.9),.15);torso.rotation.y=.08;sq=.008*Math.sin(t*2)}
  else if(down){torso.rotation.x=.24;neck.rotation.set(.34,.13*Math.sin(t*2.2),0);up=-.012;sq=-.03+.018*Math.sin(t*1.8)}
  else if(sit){up=-.265;torso.rotation.x=-.05;neck.rotation.set(0,.2*Math.sin(t*.8),.07*Math.sin(t*1.3));sq=.008*Math.sin(t*2.2)}
  else if(dodge){torso.rotation.z=d*.3*out;neck.rotation.z=-d*.22*out;torso.rotation.y=-d*.28*out;up=-.035*drop;sq=-.04*drop}
  else{sq=.012*Math.sin(t*2.4);neck.rotation.z=.06*Math.sin(t*.9)+(hi?.09:0);neck.rotation.y=.16*Math.sin(t*.6);if(hi)torso.rotation.x=.16*Math.max(0,Math.sin(t*2.6))}
  body.position.x=slide;body.scale.set(1-sq*.5,1+sq,1-sq*.5);
  /* 頭髮與衣襬：彈簧跟著身體起伏 */
  const vy=(up-ch.y1)/dt,acc=Math.max(-6,Math.min(6,(vy-ch.vy1)/dt));ch.y1=up;ch.vy1=vy;
  const side=walk?Math.sin(ph-1):dodge?d*out*3:.18*Math.sin(t*1.7);
  sway.forEach(([g,k,amp,s],i)=>{const q=sp[i];
    q.vx+=(-k*q.x-7*q.vx+acc*2.2+(run?k*.22:0))*dt;q.x+=q.vx*dt;
    q.vz+=(-k*q.z-6*q.vz+s*acc*2.4+side*(walk?9:2))*dt;q.z+=q.vz*dt;
    g.rotation.x=Math.max(-.5,Math.min(.5,q.x))*amp;g.rotation.z=Math.max(-.45,Math.min(.45,q.z))*amp;});
  /* 表情 */
  const blink=face==='眨眼'?(t%1<.45):(t%3.1<.13);
  const mood=face==='大笑'?1:down?2:(cheer||hi||dodge||(face==='自動'&&!think&&t%7>5.4))?1:0;
  faceM.map=faces(ch.boy)[mood*2+(blink||(cheer&&t%2>1.3)?1:0)];
  return up}

/* 動作之間做平滑過渡，接到島上的 animPerson(人物, 是否走路, 步伐, 時間) */
function drive(ch){
  const J=[ch.neck,ch.torso,ch.body];ch.limbs.forEach(L=>J.push(L.leg,L.kn,L.arm,L.el));
  const keep=J.map(()=>new THREE.Euler());let last=null,up0=0,slow=0;ch.ph=6*Math.random();ch.seed=7*Math.random();ch.act='';
  return function(moving,a,T){
    const dt=last===null?.016:Math.min(.033,Math.max(.004,T-last));last=T;slow+=(Math.min(3,a/dt)-slow)*Math.min(1,dt*6);
    if(moving){ch.ph+=9*a;ch.act=''}
    if(ch.act&&ch.until&&T>ch.until)ch.act='';
    const act=moving?(slow>1.15?'跑步':'走路'):ch.act||'站立';
    J.forEach((o,i)=>keep[i].copy(o.rotation));
    const t=act==='閃身步'?T-(ch.t0||0):T+ch.seed;let up=pose(ch,t,dt,act,'自動');
    const k=1-Math.exp(-dt*(act==='站立'||act==='坐下'||act==='沮喪'||act==='思考'?11:26));
    J.forEach((o,i)=>{const p=keep[i],r=o.rotation;r.set(p.x+(r.x-p.x)*k,p.y+(r.y-p.y)*k,p.z+(r.z-p.z)*k)});
    up0+=(up-up0)*k;return up0}}
/* 走近才畫外框 */
const _w=new THREE.Vector3();
function near(g,eye){const L=[];g.traverse(o=>{if(o.userData.outline){o.visible=false;L.push(o)}});let on=false;
  eye.onBeforeRender=(r,s,cam)=>{_w.setFromMatrixPosition(g.matrixWorld);const v=_w.distanceToSquared(cam.position)<(LOWP?45:130);if(v!==on){on=v;L.forEach(o=>o.visible=v)}}}
/* 路人版：把整個人壓成身體、頭、兩手、兩腳 6 個網格 */
function flatten(ch){
  const g=new THREE.Group();ch.root.updateMatrixWorld(true);
  const piv=[[null,ch.root],['head',ch.neck],...ch.limbs.flatMap((L,i)=>[['arm'+i,L.arm],['leg'+i,L.leg]])],set=new Map(piv.map(([k,o])=>[o,k])),B2={};
  const inv={};piv.forEach(([k,o])=>{inv[k]=o.matrixWorld.clone().invert();B2[k]=[[],[]]});
  ch.root.traverse(m=>{if(!m.isMesh||m.userData.outline||m.material!==toon)return;for(let a=m;a;a=a.parent)if(!a.visible)return;let a=m;while(!set.has(a))a=a.parent;const k=set.get(a);
    const q=m.geometry.clone().applyMatrix4(inv[k].clone().multiply(m.matrixWorld));const n=m.userData.nLine*3;
    ['position','normal','color'].forEach((w,i)=>{const r=q.attributes[w].array;(B2[k][0][i]=B2[k][0][i]||[]).push(r.subarray(0,n));(B2[k][1][i]=B2[k][1][i]||[]).push(r.subarray(n))})});
  const out={};piv.forEach(([k,o])=>{const h=k?G(g,0,0,0):g;if(k)h.position.setFromMatrixPosition(o.matrixWorld);if(k&&k[0]==='a')h.rotation.z=(k==='arm0'?-1:1)*.3;
    const J=i=>{const L=[...(B2[k][0][i]||[]),...(B2[k][1][i]||[])],r=new Float32Array(L.reduce((a,b)=>a+b.length,0));let p=0;L.forEach(x=>{r.set(x,p);p+=x.length});return r};
    const pos=J(0);out[k]={h,m:pos.length?meshOf(pos,J(1),J(2),(B2[k][0][0]||[]).reduce((a,b)=>a+b.length,0)/3,h,!k||k==='head'):null}});
  /* 五官貼圖跟著頭 */
  const fm=ch.faceMesh;if(fm){const q=new THREE.Mesh(fm.geometry.clone().applyMatrix4(inv.head.clone().multiply(fm.matrixWorld)),loFace(ch.boy));q.renderOrder=2;out.head.h.add(q)}
  ch.root.traverse(o=>{if(o.geometry)o.geometry.dispose()});
  return{g,head:out.head.h,arms:[out.arm0.h,out.arm1.h],legs:[out.leg0.h,out.leg1.h],eye:out.head.m}}
const LF={};const loFace=b=>LF[b]||(LF[b]=faceMat(b));
/* 潮流套裝：fit 是 1～6 */
function dress(t,hi){
  const o=LOOKS[t.fit-1];if(!o)return null;QL=hi?1:LOWP?.36:.5;loadItems();
  try{const hx=c=>'#'+new THREE.Color(c).getHexString();
    const ch=makeChar(Object.assign({},o,{skin:hx(t.skin),nose:new THREE.Color(t.skin).lerp(new THREE.Color('#e8735f'),.35).getStyle(),hairC:hx(t.hair),lite:!hi}));
    equip(ch,{hat:t.hat||'none',glasses:t.glasses===true?1:t.glasses||0,neck:t.neck||'none',back:t.back||'none',acc:t.acc||'none',hatc:hx(t.hatc||16183784),scarfc:hx(t.scarfc||14702410)});
    let r;
    if(hi){const g=new THREE.Group();g.add(ch.root);r={g,legs:ch.limbs.map(L=>L.leg),arms:ch.limbs.map(L=>L.arm),head:ch.neck,ph:0,o:t,ch};r.pose=drive(ch);{let e=null;ch.hairA.parent.children.forEach(m=>{if(!e&&m.isMesh&&!m.userData.outline)e=m});if(e)near(g,e)}Object.defineProperty(r,'ph',{get:()=>ch.ph,set:v=>{ch.ph=v}})}
    else{const q=flatten(ch);near(q.g,q.eye);r={g:q.g,legs:q.legs,arms:q.arms,head:q.head,ph:6*Math.random(),o:t}}
    r.g.scale.setScalar(.95);return r}
  finally{QL=1}}
window.ISLETOON={cap:v=>{CAP=v&&LOWP},toon,line,meshOf,G,faceMat,faces,drive,near,dress,B3,LOOKS};
})();
(function(){
"use strict";
var TN=window.ISLETOON,lot=0;
window.CHIBI=function(look,hi){var p=build(look,hi);if(p)scene.add(p.g);return p};
function build(look,hi){TN.cap(!hi);try{return build0(look,hi)}finally{TN.cap(false)}}
function build0(look,hi){
  try{if(!look&&!hi&&++lot%5===0){var q=randomLook();rnd();return TN.dress({fit:1+(lot/5|0)%6,skin:q.skin,hair:q.hair},0)}if(look&&look.fit)return TN.dress(look,hi)||make(look,hi);return make(look,hi)}catch(err){console.warn('chibi',err);return null}
}
var HH=.36,K_=.738;
function make(look,hi){
  PQ=hi?1:.55;
  var t=look||randomLook(), e=lookFrom(t);
  var V=function(x,y,z){return new THREE.Vector3(x,y,z)};
  var SEG=hi?28:14, SUB=hi?4:2;
  var M4=function(px,py,pz,sx,sy,sz,rx,ry,rz){return new THREE.Matrix4().compose(V(px,py,pz),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),V(sx,sy===undefined?sx:sy,sz===undefined?sx:sz))};
  function part(){return{parts:[]}}
  function put(P,geo,col,m){
    var g=geo.index?geo.toNonIndexed():geo.clone();if(m)g.applyMatrix4(m);
    var n=g.attributes.position.count,c=new Float32Array(3*n),k=C(col),i;
    for(i=0;i<n;i++){c[3*i]=k.r;c[3*i+1]=k.g;c[3*i+2]=k.b}
    P.parts.push({pos:g.attributes.position.array,nor:g.attributes.normal.array,col:c});g.dispose();
  }
  var ball=new TN.B3.Sphere(1,hi?18:10,hi?12:7);
  function blob(P,col,x,y,z,sx,sy,sz,par,rx,ry,rz){var m=M4(x,y,z,sx,sy,sz,rx,ry,rz);if(par)m.premultiply(par);put(P,ball,col,m)}
  function strand(P,pts,r,col,par){
    var cu=new THREE.CatmullRomCurve3(pts),T=hi?12:7,R=hi?8:5,g=new THREE.TubeGeometry(cu,T,r,R,false),a=g.attributes.position,i,j;
    for(i=0;i<=T;i++){var u=i/T,c=cu.getPointAt(u),k=Math.max(.04,1-u*u);
      for(j=0;j<=R;j++){var n=i*(R+1)+j;a.setXYZ(n,c.x+(a.getX(n)-c.x)*k,c.y+(a.getY(n)-c.y)*k,c.z+(a.getZ(n)-c.z)*k)}}
    g.computeVertexNormals();put(P,g,col,par);g.dispose();
  }
  function ring(P,col,y,rx,rz,r,x,z){var g=new TN.B3.Torus(1,r/rx,hi?8:5,hi?32:18);put(P,g,col,M4(x||0,y,z||0,rx,rz,rx,Math.PI/2));g.dispose()}
  /* 一圈圈截面做出平滑表面：[y, 橫半徑, 深半徑, 顏色, x, z] */
  function loft(P,rings,seg){
    var cr=function(a,b,c,d,u){return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)};
    var out=[],i,k,s;
    for(i=0;i<rings.length-1;i++)for(k=0;k<SUB;k++){
      var u=k/SUB,q=[rings[Math.max(0,i-1)],rings[i],rings[i+1],rings[Math.min(rings.length-1,i+2)]],r=[];
      [0,1,2,4,5].forEach(function(j){r[j]=cr(q[0][j]||0,q[1][j]||0,q[2][j]||0,q[3][j]||0,u)});
      r[3]=(u<.5?rings[i]:rings[i+1])[3];out.push(r);
    }
    out.push(rings[rings.length-1]);
    var pos=[],col=[],I=[],up=out[out.length-1][0]>out[0][0];
    function push(r,a,mul){var ca=Math.cos(a),sa=Math.sin(a),c=C(r[3]),sh=.94+.06*Math.max(0,sa);
      pos.push((r[4]||0)+Math.sign(ca)*Math.pow(Math.abs(ca),.86)*r[1]*mul,r[0],(r[5]||0)+Math.sign(sa)*Math.pow(Math.abs(sa),.86)*r[2]*mul);col.push(c.r*sh,c.g*sh,c.b*sh)}
    out.forEach(function(r){for(s=0;s<seg;s++)push(r,s/seg*Math.PI*2,1)});
    for(i=0;i<out.length-1;i++)for(s=0;s<seg;s++){var a=i*seg+s,b=i*seg+(s+1)%seg,c=a+seg,d=b+seg;up?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
    [[0,false],[out.length-1,true]].forEach(function(cap){var r=out[cap[0]],base=cap[0]*seg,n=pos.length/3;push(r,0,0);
      for(s=0;s<seg;s++){var a=base+s,b=base+(s+1)%seg;(cap[1]!==up)?I.push(n,a,b):I.push(n,b,a)}});
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(I);g.computeVertexNormals();
    var ni=g.toNonIndexed();P.parts.push({pos:ni.attributes.position.array,nor:ni.attributes.normal.array,col:ni.attributes.color.array});g.dispose();ni.dispose();
  }
  /* 把舊版配件搬到新身形上 */
  function old(P,nodes,m){var rs=resolveT(nodes,e);if(rs.length){var extra=[P];bake(rs,m,P,extra);for(var i=1;i<extra.length;i++)P.parts.push.apply(P.parts,extra[i].parts)}}

  var girl=e.sex===1, skin=e.skin, bot=e.bottom, long_=['sweater','hoodie','labcoat','track','windbr'].indexOf(e.top)>=0;
  var pelvis=bot==='dunes'?'#d9b77a':bot==='beach'?'#4fb3c9':e.pants;
  var root=part(), head=part(), faceP=part(), tailP=part();

  /* 軀幹 */
  var w=1.15, Y=function(v){return v*K_};
  var sw=(girl?.100:.108)*w, hipW=(girl?.096:.090)*w, waist=(girl?.086:.090)*w, chest=(girl?.095:.100)*w;
  var yS=Y(.815), yH=Y(.455), yK=Y(.265), yA=Y(.075), up=Y(.155), fo=Y(.135), hx=hipW*.55, ax=sw+.014;
  loft(root,[[yH-Y(.045),hipW*.62,.060*w,pelvis],[yH-.012,hipW,.082*w,pelvis,0,-.004],[Y(.565),hipW*.9,.074*w,pelvis],[Y(.578),hipW*.9,.074*w,pelvis]],SEG);
  loft(root,[[Y(.552),hipW*.99,.084*w,e.shirt],[Y(.59),waist,.074*w,e.shirt],[Y(.685),chest*.9,.080*w,e.shirt],[Y(.72),chest,.080*w,e.shirt,0,.003],
    [Y(.795),sw*.98,.070*w,e.shirt],[yS,sw*.9,.056*w,e.shirt],[yS+Y(.022),sw*.5,.042*w,e.shirt],[yS+Y(.033),.032*w,.028*w,e.shirt]],SEG);
  loft(root,[[yS+Y(.012),.036*w,.034*w,skin],[yS+Y(.028),.030*w,.030*w,skin],[.70,.033*w,.033*w,skin]],hi?16:10);
  ring(root,e.shirtd,Y(.552),hipW*.99,.084*w,.007);
  old(root,PTPL.filter(function(n,i){return !n.n&&[2,3,6,31].indexOf(i)<0}),M4(0,.33-.93*.27,0,.72,.93,.74));

  /* 四肢 */
  var LT=1.15*1.3, limbs={};
  [[1,'R'],[-1,'L']].forEach(function(q){
    var s=q[0],side=q[1];
    /* 手臂：以肩膀為原點 */
    var A=part(), A2=part(), ex=s*.024*w, ey=-up+.01, wy=ey-fo, wx=s*.04*w;
    var mid=function(u){return ex*u}, low=function(u){return ex+(wx-ex)*u};
    var sl=e.sleeve, mc=long_?sl:skin;
    loft(A,[[.032,.0138,.0172,sl,-s*.044],[.014,.0442,.0524,sl,-s*.012],[-up*.28,.0469,.0511,sl,mid(.28)],[-up*.54,.0455,.0469,sl,mid(.54)],
      [-up*.56,long_?.044:.0352,long_?.045:.0373,mc,mid(.56)],[ey+.018,long_?.042:.0338,long_?.043:.0359,mc,mid(.88)],[ey,long_?.040:.0331,long_?.041:.0345,mc,ex]],hi?18:10);
    if(!long_)ring(A,e.shirtd,-up*.54,.0445,.0445,.006,mid(.54));
    var R=function(y,rx,rz,c,x,z){return[y-ey,rx,rz,c,x-ex,z||0]};
    loft(A2,[R(ey,long_?.040:.0331,long_?.041:.0345,mc,ex),R(ey-fo*.3,long_?.039:.0324,long_?.039:.0324,mc,low(.3)),R(wy+fo*.2,long_?.035:.0276,long_?.035:.0276,mc,low(.8)),
      R(wy,long_?.033:.0235,long_?.031:.0221,mc,wx,.006),R(wy-.008,.0207,.0161,skin,wx,.006)],hi?18:10);
    blob(A2,mc,0,0,0,long_?.040:.0331,long_?.040:.0331,long_?.040:.0345);
    if(long_)ring(A2,e.cuff,wy+.006-ey,.034,.033,.008,wx-ex,.005);
    var gl=wy-.030-ey;
    blob(A2,skin,wx-ex,gl,.006,.027,.040,.033);blob(A2,skin,wx-ex-s*.017,gl+.012,.031,.013,.022,.013,null,-.5);
    var am=PTPL.filter(function(n){return n.n===('arm'+side)})[0];
    old(A2,am.ch.filter(function(n){return n.va}),M4(s*.046-ex,-.0725-ey,.0018,.85));

    /* 腿：以髖部為原點 */
    var L=part(), L2=part(), ky=yK-yH, fy=yA-yH, th=-ky, sh=ky-fy;
    var up_=e.legc, lowc=e.legc, thigh=up_;
    if(bot==='shorts'||bot==='beach'||bot==='dunes'){thigh=pelvis;lowc=skin;up_=skin}
    if(bot==='skirt'){thigh=skin}
    loft(L,[[.016,.040,.050,thigh,-s*hx*.1],[-.025,.052,.060,thigh],[-th*.45,.048,.052,thigh],[ky+th*.25,.045,.048,thigh],
      [ky+th*.22,.043,.046,up_],[ky,.043,.046,up_,-s*hx*.04,.003]],hi?20:11);
    var S=function(y,rx,rz,c){return[y-ky,rx,rz,c]};
    var boot=bot==='boots'?'#f2c94b':null;
    loft(L2,[S(ky,.043,.046,lowc),S(ky-sh*.25,.042,.045,lowc),S(ky-sh*.6,.039,.041,lowc),S(ky-sh*.62,boot?.052:.039,boot?.054:.041,boot||lowc),
      S(fy+.018,boot?.050:.037,boot?.052:.039,boot||lowc),S(fy+.002,.033,.035,boot||lowc)],hi?20:11);
    blob(L2,lowc,0,0,0,.043,.043,.046);
    var F=fy-ky, sole='#f7f3ea', sc=boot||e.shoe;
    blob(L2,sc,0,F-yA*.44,.018,.042,.032,.066);blob(L2,sc,0,F-yA*.22,-.004,.036,.033,.040);
    blob(L2,sole,0,F-yA+.014,.018,.045,.015,.070);
    var lm=PTPL.filter(function(n){return n.n===('leg'+side)})[0];
    old(L,lm.ch.filter(function(n){return n.va}),M4(0,0,0,.75,1.3,.75));
    limbs[side]={A:A,A2:A2,L:L,L2:L2,elbow:[ex,ey,0],knee:[-s*hx*.04,ky,.003],arm:[s*ax,yS-.01,0],leg:[s*hx,yH,0],s:s};
  });

  /* 頭：以脖子為原點 */
  var HY=.62, CY=.175;
  buildHead(head,e,hi,M4(0,CY,0,1),{blob:blob,strand:strand,put:put,M4:M4,V:V,F:faceP,T:tailP,CY:CY});
  var hm=PTPL.filter(function(n){return n.n==='head'})[0];
  var HM=M4(0,CY-.735*.22,0,.74,.735,.70);
  old(head,hm.ch.filter(function(n){return n.vg!=null||n.vh}),HM);
  ball.dispose();

  /* 組裝：g > body > torso（腰為軸心）> chest（身體、手、頭），腳掛在 body */
  var g=new THREE.Group();
  function mesh(P,par,cast,extra){var all=P.parts.concat(extra?extra.parts:[]);if(!all.length)return;var q=mergeParts(all),n=P.parts.reduce(function(a,b){return a+b.pos.length/3},0);
    return TN.meshOf(q.attributes.position.array,q.attributes.normal.array,q.attributes.color.array,n,par,cast)}
  function group(par,p){return TN.G(par,p[0],p[1],p[2])}
  var body=hi?group(g,[0,0,0]):g, torso=hi?group(body,[0,.33,0]):g, chestG=hi?group(torso,[0,-.33,0]):g;
  mesh(root,chestG,true);
  var hg=group(chestG,[0,HY,0]), eye, sway=[], faceM=null;
  if(hi){mesh(head,hg,true);faceM=TN.faceMat(girl?0:1);var fg=buildHead.decal();var fm=new THREE.Mesh(fg,faceM);fm.position.set(0,CY,0);fm.renderOrder=2;hg.add(fm);mesh(part(),hg,false,faceP);
    if(tailP.parts.length){var tg=group(hg,[0,CY+HH*.50*.28,-HH*.49*1.05]);mesh(tailP,tg,true);sway.push([tg,45,.8,.5])}}
  else{head.parts=head.parts.concat(tailP.parts);eye=mesh(head,hg,true,faceP)}
  var arms=[],legs=[],limbsO=[];
  ['L','R'].forEach(function(side){
    var d=limbs[side];
    var a=group(chestG,d.arm);a.rotation.z=d.s*.06;arms.push(a);
    var l=group(body,d.leg);legs.push(l);
    if(hi){
      mesh(d.A,a,false);var el=group(a,d.elbow);el.rotation.x=-.16;mesh(d.A2,el,false);
      mesh(d.L,l,false);var kn=group(l,d.knee);mesh(d.L2,kn,false);limbsO.push({s:d.s,arm:a,el:el,leg:l,kn:kn});
    }else{ /* 路人不分關節，手肘微彎固定，省效能 */
      var join=function(P,Q,p,rx){var m=M4(p[0],p[1],p[2],1,1,1,rx);Q.parts.forEach(function(q){
        var gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.BufferAttribute(q.pos.slice(),3));gm.setAttribute('normal',new THREE.BufferAttribute(q.nor.slice(),3));gm.applyMatrix4(m);
        P.parts.push({pos:gm.attributes.position.array,nor:gm.attributes.normal.array,col:q.col})})};
      join(d.A,d.A2,d.elbow,-.16);join(d.L,d.L2,d.knee,0);mesh(d.A,a,false);mesh(d.L,l,false);
    }
  });
  if(e.hat==='grad'){
    var cap=group(hg,[0,CY-.735*.22,0]);cap.scale.set(.74,.735,.70);
    var dk=M(3096146),gd=M(15909997);
    mk(CYL(.19,.2,.1,18),dk,0,.5,-.02,cap);mk(new THREE.BoxGeometry(.5,.035,.5),dk,0,.565,-.02,cap).rotation.set(-.1,Math.PI/4,0);
    mk(SPH(.028,8),gd,0,.59,-.02,cap,false);mk(CYL(.008,.008,.2,4),gd,.25,.48,-.02,cap,false);mk(SPH(.032,8),gd,.25,.37,-.02,cap,false);
  }
  g.scale.setScalar(.95);
  var o={g:g,legs:legs,arms:arms,head:hg,ph:6*rnd(),o:t};
  if(hi){var ch={root:g,body:body,torso:torso,neck:hg,limbs:limbsO,sway:sway,sp:sway.map(function(){return{x:0,vx:0,z:0,vz:0}}),faceM:faceM,boy:girl?0:1,rest:.13,y1:0,vy1:0};
    o.ch=ch;o.pose=TN.drive(ch);ch.ph=o.ph;Object.defineProperty(o,'ph',{get:function(){return ch.ph},set:function(v){ch.ph=v}})}
  if(hi)eye=hg.children.filter(function(m){return m.isMesh})[0];if(eye)TN.near(g,eye);
  return o;
}

function buildHead(P,e,hi,at,H_){
  var V=H_.V,M4=H_.M4;
  var blob=function(col,x,y,z,sx,sy,sz,par,rx,ry,rz){H_.blob(P,col,x,y,z,sx,sy,sz,par||at,rx,ry,rz)};
  var strand=function(col,pts,r){H_.strand(P,pts,r,col,at)};
  var fblob=function(col,x,y,z,sx,sy,sz,par,rx,ry,rz){H_.blob(H_.F,col,x,y,z,sx,sy,sz,par||at,rx,ry,rz)};
  var fstrand=function(col,pts,r){H_.strand(H_.F,pts,r,col,at)};
  var W=HH*.55, H=HH*.50, D=HH*.49;
  var girl=e.sex===1, st=e.style|0, bare=NH_BARE.indexOf(e.hat)>=0, hair=e.hair;
  var skinG=new TN.B3.Sphere(1,hi?40:22,hi?28:16),a=skinG.attributes.position,i,j;
  for(i=0;i<a.count;i++){var x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.max(0,-y-.2);a.setXYZ(i,x*(1-.14*t*t)*W,y*H,z*(1-(z<0?.2:.08)*t*t)*D)}
  skinG.computeVertexNormals();H_.put(P,skinG,e.skin,at);skinG.dispose();
  /* 髮殼：每個方向各有一個髮際高度 */
  var KS={short:[[0,.46],[35,.38],[58,.08],[74,-.14],[88,.06],[108,-.02],[135,-.54],[180,-.70]],
    bob:[[0,.46],[35,.32],[62,-.36],[90,-.68],[130,-.76],[180,-.80]],
    tied:[[0,.46],[38,.34],[62,.02],[80,-.12],[95,.02],[135,-.5],[180,-.68]]};
  var K=st===1?KS.bob:(st===2||st===3)?KS.tied:KS.short;
  var edge=function(d){var i=0;while(i<K.length-2&&d>K[i+1][0])i++;var u=Math.min(1,Math.max(0,(d-K[i][0])/(K[i+1][0]-K[i][0])));return K[i][1]+(K[i+1][1]-K[i][1])*u*u*(3-2*u)};
  var N=hi?90:44,Mr=hi?26:13,pos=[],idx=[],base=bare?1.085:1.035,R=Mr+2;
  for(i=0;i<=N;i++){var th=i/N*Math.PI*2-Math.PI,max=Math.acos(edge(Math.abs(th)*180/Math.PI));
    for(j=0;j<=Mr+1;j++){var rim=j>Mr,ph=Math.max(.001,max*Math.min(1,j/Mr));
      var hx=Math.sin(ph)*Math.sin(th),hy=Math.cos(ph),hz=Math.sin(ph)*Math.cos(th);
      var m=rim?.99:base*(bare?1+.018*Math.sin(th*13+hy*4)*Math.sin(ph)+(hy>.4?.022:0):1),tt=Math.max(0,-hy-.2);
      pos.push(hx*(1-.14*tt*tt)*W*m,hy*H*m,hz*(1-(hz<0?.2:.08)*tt*tt)*D*m)}}
  for(i=0;i<N;i++)for(j=0;j<=Mr;j++){var q=i*R+j,b=q+R;idx.push(q,q+1,b,b,q+1,b+1)}
  var hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));hg.setIndex(idx);hg.computeVertexNormals();H_.put(P,hg,hair,at);hg.dispose();
  var face=function(x,y){var u=x/W,v=y/H,t=Math.max(0,-v-.2);return Math.sqrt(Math.max(.05,1-u*u-v*v))*D*(1-.08*t*t)};
  var blush=new THREE.Color(e.skin).lerp(new THREE.Color('#f0706c'),.38).getStyle();
  [-1,1].forEach(function(s){
    var ex=s*W*.40,ey=-H*.14,em=M4(ex,ey,face(ex,ey)-HH*.006,1,1,1,.1,s*.40,0).premultiply(at);
    if(!hi){
    fblob('#2a1a14',0,0,0,W*.15,H*.22,HH*.022,em);
    fblob('#8a5234',0,-H*.08,HH*.014,W*.105,H*.10,HH*.012,em);
    fblob('#ffffff',W*.05,H*.08,HH*.028,W*.055,H*.065,HH*.005,em);
    fblob('#ffffff',-W*.05,-H*.09,HH*.028,W*.027,H*.03,HH*.004,em);
    var arc=function(dy,wd,r,c){fstrand(c,[V(ex-wd,ey+dy*H-H*.02,face(ex-wd,ey+dy*H)+HH*.012),V(ex,ey+dy*H+H*.025,face(ex,ey+dy*H)+HH*.022),V(ex+wd,ey+dy*H-H*.02,face(ex+wd,ey+dy*H)+HH*.012)],r)};
    if(girl)arc(.20,W*.15,HH*.013,'#2a1a14');
    arc(.36,W*.12,HH*.011,e.brow);
    }
    blob(e.skin,s*W*.99,-H*.18,-D*.06,HH*.045,HH*.082,HH*.062);
    var bx=s*W*.62,by=-H*.44;if(!hi)fblob(blush,bx,by,face(bx,by)-HH*.002,W*.13,H*.062,HH*.006,null,0,s*.65,0);
  });
  fblob(hi?new THREE.Color(e.skin).lerp(new THREE.Color('#e8735f'),.35).getStyle():e.skin,0,-H*(hi?.30:.34),face(0,-H*(hi?.30:.34))-HH*.004,HH*.040,HH*.036,HH*.034);
  var my=-H*.51;
  if(!hi)fstrand('#a8403c',[V(-W*.12,my+H*.02,face(-W*.12,my)+HH*.004),V(0,my-H*.045,face(0,my)+HH*.014),V(W*.12,my+H*.02,face(W*.12,my)+HH*.004)],HH*.015);
  /* 瀏海 */
  var Pf=function(u,v,o){var x=u*W,y=v*H;return V(x,y,face(x,y)+o*HH)};
  var bang=st===1?[[-.62,-.66,.24],[-.34,-.36,.24],[-.06,-.06,.24],[.22,.24,.24],[.5,.54,.24]]
    :girl?[[-.66,-.78,.14],[-.42,-.55,.28],[-.14,-.32,.22],[.14,-.02,.28],[.42,.5,.22],[.68,.76,.14]]
    :[[-.6,-.74,.24],[-.3,-.5,.38],[0,-.22,.28],[.3,.08,.36],[.58,.62,.28]];
  bang.forEach(function(b){
    if(bare)strand(hair,[V(b[0]*W*.3,H*1.06,D*.2),V((b[0]+b[1])*.5*W,H*.82,D*.86),Pf(b[1],b[2]+.04,.04)],HH*.082);
    else strand(hair,[V(b[0]*W*.7,H*.6,D*.72),Pf((b[0]+b[1])*.5,.46,.05),Pf(b[1],b[2]+.04,.03)],HH*.055);
  });
  if(st===1||girl)[-1,1].forEach(function(s){strand(hair,[V(s*W*.72,H*.5,D*.55),V(s*W*1.06,-H*.05,D*.38),V(s*W*1.02,-H*.6,D*.28),V(s*W*.84,-H*.95,D*.34)],HH*.07)});
  if(st===3){ /* 馬尾 */
    blob('#e07f56',0,H*.28,-D*1.08,HH*.085,HH*.085,HH*.07);
    var oy=hi?H*.28:0,oz=hi?-D*1.05:0,ta=hi?null:at;
    H_.strand(H_.T,[V(0,H*.28-oy,-D*1.05-oz),V(0,H*.22-oy,-D*1.5-oz),V(0,-H*.45-oy,-D*1.62-oz),V(0,-H*1.15-oy,-D*1.28-oz)],HH*.19,hair,ta);
  }
  if(bare){
    if(st===2){blob(hair,0,H*1.14,-D*.25,HH*.19,HH*.17,HH*.19);
      var tg=new TN.B3.Torus(HH*.13,HH*.03,6,20);H_.put(P,tg,'#e07f56',M4(0,H*1.0,-D*.23,1,1,1,Math.PI/2+.2).premultiply(at));tg.dispose();}
    if(st===4){var cone=new TN.B3.Cone(HH*.14,HH*.34,hi?12:7);
      [[-.62,.9,.1,.6],[-.28,1.12,.3,.25],[.1,1.18,.12,-.05],[.45,1.06,.22,-.4],[-.1,1.08,-.42,.1],[.62,.86,-.2,-.65]].forEach(function(q){
        H_.put(P,cone,hair,M4(q[0]*W,q[1]*H,q[2]*D,1,1,1,q[2]*.7,0,q[3]).premultiply(at))});cone.dispose();}
    if(st===5){[[0,1.15,0],[-.75,.9,0],[.75,.9,0],[-.4,1.05,.5],[.4,1.05,.5],[-.45,.95,-.6],[.45,.95,-.6],[0,.7,-.95],[-.98,.35,-.15],[.98,.35,-.15],[-.75,.3,-.7],[.75,.3,-.7],[0,1.12,-.35],[0,.15,-1.02]].forEach(function(q){
        blob(hair,q[0]*W,q[1]*H,q[2]*D,HH*.22,HH*.22,HH*.22)});}
    if(st===0&&!girl)strand(hair,[V(-W*.06,H*1.07,-D*.1),V(W*.04,H*1.28,D*.02),V(W*.26,H*1.22,D*.2)],HH*.04);
  }
}
buildHead.decal=function(){var W=HH*.55,H=HH*.50,D=HH*.49,g=new TN.B3.Sphere(1.008,28,18,Math.PI/2-.95,1.9,Math.PI/2-.48,1.3),a=g.attributes.position,i;
  for(i=0;i<a.count;i++){var x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.max(0,-y-.2);a.setXYZ(i,x*(1-.14*t*t)*W,y*H,z*(1-.08*t*t)*D)}g.computeVertexNormals();return g};

/* ---- 換裝畫面的立體預覽 ---- */
var PV=null;
CHIBI.preview=function(el,av){
  try{
    if(!PV){var W0=THREE.WebGLRenderer,o=Object.getPrototypeOf(W0),K=(typeof o==='function'&&o.prototype===W0.prototype)?o:W0;
      var r=new K({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputEncoding=THREE.sRGBEncoding;r.setSize(240,330,false);
      r.domElement.style.cssText='display:block;width:100%;height:auto;touch-action:pan-y;cursor:grab';r.domElement.setAttribute('aria-label','角色預覽，左右拖曳可轉動');
      var sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(22,240/330,.1,30);c.position.set(0,.64,3.25);c.lookAt(0,.55,0);
      sc.add(new THREE.HemisphereLight(0xfff7e6,0xbfae98,.62));var d=new THREE.DirectionalLight(0xfff0dc,1.0);d.position.set(1.2,2,2.2);sc.add(d);
      PV={r:r,sc:sc,c:c,yaw:.35,key:'',p:null,T:1};
      var x0=null;r.domElement.addEventListener('pointerdown',function(ev){x0=ev.clientX;try{r.domElement.setPointerCapture(ev.pointerId)}catch(q){}});
      r.domElement.addEventListener('pointermove',function(ev){if(x0!==null){PV.yaw+=(ev.clientX-x0)*.012;x0=ev.clientX;draw()}});
      r.domElement.addEventListener('pointerup',function(){x0=null});r.domElement.addEventListener('pointercancel',function(){x0=null});}
    var look=avOptsTo3D(av),key=JSON.stringify(look);
    if(key!==PV.key){var p=build(look,1);if(!p)return;if(PV.p){PV.sc.remove(PV.p.g);free(PV.p)}PV.p=p;PV.key=key;PV.sc.add(p.g);for(var i=0;i<30;i++)p.pose(false,0,PV.T+=.03)}
    el.innerHTML='';el.appendChild(PV.r.domElement);draw();
  }catch(err){console.warn('preview',err)}
};
function draw(){PV.p.g.rotation.y=PV.yaw;PV.r.render(PV.sc,PV.c)}
function free(p){p.g.traverse(function(o){if(o.geometry)o.geometry.dispose()});if(p.ch&&p.ch.faceM)p.ch.faceM.dispose()}
CHIBI.free=free;

/* ---- 走進島時的動作鈕；答對歡呼、答錯沮喪 ---- */
var ACTS=[['打招呼',3.2],['歡呼',3.2],['思考',6],['沮喪',4],['坐下',0],['閃身步',0]];
CHIBI.act=function(name,sec){try{if(!walking||!player||!player.ch)return;var c=player.ch;c.act=name;c.t0=T;c.until=sec?T+sec:0;
  if(!fpv)player.g.rotation.y=Math.atan2(camera.position.x-PL.x,camera.position.z-PL.z)}catch(e){}};
function ui(){
  var top=document.querySelector('.wtop');if(!top||document.getElementById('bEmo'))return;
  var st=document.createElement('style');st.textContent='.emo{position:fixed;z-index:6;top:calc(env(safe-area-inset-top,0px) + 14px);right:calc(max(14px,env(safe-area-inset-right,0px)) + 112px);display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:10px;border-radius:18px;background:rgba(255,250,243,.96);box-shadow:var(--shadow)}.emo button{min-width:82px;min-height:46px;border:0;border-radius:12px;background:var(--paper-2);color:var(--ink);font:inherit;font-size:15px;font-weight:700;cursor:pointer}.emo button:active{transform:scale(.96)}body:not(.walking) .emo,body.reading .emo{display:none}';document.head.appendChild(st);
  var b=document.createElement('button');b.className='sbtn';b.id='bEmo';b.type='button';b.textContent='動作';b.setAttribute('aria-expanded','false');
  var box=document.createElement('div');box.className='emo';box.id='emoBox';box.hidden=true;box.style.display='none';
  var show=function(v){box.hidden=!v;box.style.display=v?'':'none';b.setAttribute('aria-expanded',String(v))};
  ACTS.forEach(function(a){var q=document.createElement('button');q.type='button';q.textContent=a[0];q.onclick=function(){CHIBI.act(a[0],a[1]);show(false)};box.appendChild(q)});
  b.onclick=function(){show(box.hidden)};top.insertBefore(b,top.lastElementChild);document.body.appendChild(box);
  try{['good','bad'].forEach(function(k){var f=SFX[k];SFX[k]=function(){if(document.body.classList.contains('walking')&&!document.body.classList.contains('creating'))CHIBI.act(k==='good'?'歡呼':'沮喪',k==='good'?2.4:2.6);return f.apply(this,arguments)}})}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui);else ui();
})();
