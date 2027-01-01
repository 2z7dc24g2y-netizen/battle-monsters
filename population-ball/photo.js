// 圖集讀取與「用真人圖片捲成球」
window.PHOTO=(()=>{
const IM={},CB=[],cut={},blank=document.createElement('canvas');blank.width=blank.height=2;
const need=n=>{if(IM[n])return IM[n];const i=IM[n]=new Image;i.onload=()=>{i.ok=1;CB.forEach(f=>f(n))};i.src=n+'.webp';return i};
// 取一張小圖（第一次用到才切）
const spr=k=>{if(cut[k])return cut[k];const[s,x,y,w,h]=window.SPR[k],i=need(s);if(!i.ok)return blank;const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,x,y,w,h,0,0,w,h);return cut[k]=c};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const TAU=Math.PI*2,rng=s=>()=>(s=s*16807%2147483647)/2147483647,cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=v=>{const q=Math.hypot(...v)||1;return v.map(x=>x/q)};
const seq=(n,c)=>Array.from({length:c},(_,i)=>n+i),POSE=[...seq('lie',9),...seq('fly',6),...seq('lie',9),...seq('fly',6),...seq('off',6)];
// 球面上每個貼圖：位置 p、橫軸 a、縱軸 b
function make(n,seed,set,size,limbs=0){const r=rng(seed),out=[],add=(N,f)=>{for(let i=0;i<N;i++){const z=1-2*(i+.5)/N,q=Math.sqrt(1-z*z),t=i*2.399963+seed%7,p=[q*Math.cos(t),q*Math.sin(t),z],e=nz(cr(Math.abs(z)>.9?[1,0,0]:[0,0,1],p)),f2=cr(p,e),w=r()*TAU,c=Math.cos(w),s=Math.sin(w);f({p,a:e.map((v,k)=>v*c+f2[k]*s),b:e.map((v,k)=>f2[k]*c-v*s),lay:r()})}};
  add(n,o=>out.push({...o,k:set[r()*set.length|0],s:size*(.9+r()*.2),f:r()<.5?-1:1}));
  add(limbs,o=>out.push({...o,k:'limb'+(r()*8|0),limb:1,s:.62,w:(r()-.5)*.9}));return out}
// 立體感：每個人先烤好邊緣暗面與落在別人身上的影子
const bod={},PADB=12,body=k=>{if(bod[k])return bod[k];const s=spr(k);if(s===blank)return blank;const w=s.width+PADB*2,h=s.height+PADB*2,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},o=mk(),og=o.getContext('2d');og.fillStyle='#000';og.fillRect(0,0,w,h);og.globalCompositeOperation='destination-out';og.drawImage(s,PADB,PADB);
  const c=mk(),g=c.getContext('2d');g.shadowColor='rgba(20,9,6,.72)';g.shadowBlur=11;g.shadowOffsetX=2;g.shadowOffsetY=4;g.drawImage(s,PADB,PADB);g.shadowColor='transparent';g.globalCompositeOperation='source-atop';g.shadowColor='rgba(44,20,12,.62)';g.shadowBlur=13;g.shadowOffsetX=-4;g.shadowOffsetY=-5;g.drawImage(o,0,0);g.shadowColor='rgba(255,240,214,.38)';g.shadowBlur=7;g.shadowOffsetX=4;g.shadowOffsetY=4;g.drawImage(o,0,0);return bod[k]=c};
const SZ=n=>n<4?1.95:n<12?1.85:n<24?1.75:1.66,ALLN=118;let base;
// 底層的人固定在同樣位置，人數變多就多露出幾個，不會整顆跳動
const people=(n,seed)=>{if(n<24)return{core:1,it:[],r:SZ(n)};const B=seed?make(ALLN,seed,POSE,1.66,11):(base??=make(ALLN,4242,POSE,1.66,11)),k=Math.min(ALLN,Math.round(78+Math.log2(n/24)*3)),L=B.filter(o=>o.limb),P=B.filter(o=>!o.limb).sort((x,y)=>x.lay-y.lay);return{core:0,it:[...P.slice(0,k),...L]}};
// 人的實際大小固定：球越大，人越小越多。len＝一個人相當於幾個球半徑。
// 人多的時候改貼「一小群人」，每片先烤好，分 8 種大小
const LV=k=>1.7*.72**k,PX=130,CL={},clus=(k,v)=>{const key=k+'_'+v;if(CL[key])return CL[key];if(spr('lie0')===blank)return blank;const l=LV(k),D=Math.max(.5,l*.42),W=D*1.15+l*1.05,c=document.createElement('canvas');c.width=c.height=Math.ceil(W*PX);const g=c.getContext('2d'),r=rng(k*97+v*31+7),N=Math.max(2,Math.round(D*D*.8/(l*l*.3)*2.3)),pl=[];
  for(let i=0;i<N;i++){const q=Math.sqrt((i+.5)/N)*D/2*1.1,t=i*2.399963+v;pl.push([Math.cos(t)*q+(r()-.5)*l*.2,Math.sin(t)*q+(r()-.5)*l*.2,r()*TAU,POSE[r()*POSE.length|0],r()<.5?-1:1,.9+r()*.2,r()])}
  pl.sort((a,b)=>a[6]-b[6]);g.imageSmoothingQuality='high';for(const[x,y,a,p,f,s]of pl){const b=body(p),z=l*s*PX/Math.max(b.width,b.height);g.save();g.translate(c.width/2+x*PX,c.width/2+y*PX);g.rotate(a);g.scale(f*z,z);g.drawImage(b,-b.width/2,-b.height/2);g.restore()}
  c.sz=W;return CL[key]=c};
const SPOT=make(78,4242,['x'],1,0),LIMB=make(0,4242,['x'],1,16);
const mass=(n,len)=>{const few=n<24,it=[];if(few){const k=Math.min(70,Math.round(n*2.4));(base??=make(ALLN,4242,POSE,1.66,11));for(const o of base.filter(o=>!o.limb).sort((x,y)=>x.lay-y.lay).slice(0,n<2?0:k))it.push({...o,s:len});return{core:n<2?1:Math.min(.95,len*.42),it}}
  const t=Math.log(len/1.7)/Math.log(.72);SPOT.forEach((o,i)=>{const k=clamp(Math.ceil(t-.5+(o.lay-.5)*.5),0,7);it.push({...o,clus:[k,i%3],z:len/LV(k)})});for(const o of LIMB)it.push({...o,s:.37*len});return{core:0,it}};
// ---- 用顯示晶片貼圖：每個人是一張彎在球面上的網格，整顆球一次畫完 ----
const LS=288,LN=80;let GL=null,glc,U,cnt=0,ib,tick=0,dirty=0;const TX=new Map,free=[];
const glOn=()=>{if(GL!==null)return GL;try{glc=document.createElement('canvas');const x=glc.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,depth:false});if(!x)return GL=false;
  const sh=(k,s)=>{const o=x.createShader(k);x.shaderSource(o,s);x.compileShader(o);if(!x.getShaderParameter(o,x.COMPILE_STATUS))throw x.getShaderInfoLog(o);return o},P=x.createProgram();
  x.attachShader(P,sh(x.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec2 q;layout(location=1)in vec3 p;layout(location=2)in vec3 a;layout(location=3)in vec3 b;layout(location=4)in vec4 s;uniform mat3 M;uniform float k;out vec3 uv;out float z,al;
void main(){float t=(q.y-.5)*s.y,u=(q.x-.5)*s.x;vec3 n=p*cos(t)+b*sin(t),v=M*(n*cos(u)+a*sin(u));z=v.z;al=s.w;uv=vec3(q,s.z);gl_Position=vec4(v.x*k,-v.y*k,0.,1.);}`));
  x.attachShader(P,sh(x.FRAGMENT_SHADER,`#version 300 es
precision mediump float;precision mediump sampler2DArray;in vec3 uv;in float z,al;uniform sampler2DArray t;out vec4 o;
void main(){if(z<-.05)discard;o=texture(t,uv,-.4)*al;}`));x.linkProgram(P);if(!x.getProgramParameter(P,x.LINK_STATUS))throw x.getProgramInfoLog(P);x.useProgram(P);
  const n=10,v=[],id=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)v.push(i/n,j/n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;id.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}cnt=id.length;
  x.bindBuffer(x.ARRAY_BUFFER,x.createBuffer());x.bufferData(x.ARRAY_BUFFER,new Float32Array(v),x.STATIC_DRAW);x.enableVertexAttribArray(0);x.vertexAttribPointer(0,2,x.FLOAT,false,0,0);x.bindBuffer(x.ELEMENT_ARRAY_BUFFER,x.createBuffer());x.bufferData(x.ELEMENT_ARRAY_BUFFER,new Uint16Array(id),x.STATIC_DRAW);
  ib=x.createBuffer();x.bindBuffer(x.ARRAY_BUFFER,ib);[[1,3,0],[2,3,12],[3,3,24],[4,4,36]].forEach(([l,c,o])=>{x.enableVertexAttribArray(l);x.vertexAttribPointer(l,c,x.FLOAT,false,52,o);x.vertexAttribDivisor(l,1)});
  U={M:x.getUniformLocation(P,'M'),k:x.getUniformLocation(P,'k')};const A=x.TEXTURE_2D_ARRAY;x.bindTexture(A,x.createTexture());x.texStorage3D(A,9,x.RGBA8,LS,LS,LN);x.texParameteri(A,x.TEXTURE_MIN_FILTER,x.LINEAR_MIPMAP_LINEAR);x.texParameteri(A,x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE);x.texParameteri(A,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE);const e=x.getExtension('EXT_texture_filter_anisotropic');if(e)x.texParameterf(A,e.TEXTURE_MAX_ANISOTROPY_EXT,4);
  x.enable(x.BLEND);x.blendFunc(x.ONE,x.ONE_MINUS_SRC_ALPHA);x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);for(let i=LN;i--;)free.push(i);
  glc.addEventListener('webglcontextlost',()=>{GL=false;TX.clear()});return GL=x}catch(e){console.warn(e);return GL=false}};
// 圖放進第幾層；keep 的永遠留著，其他用最久沒用到的那層
let sq;const tex=(i,keep)=>{let t=TX.get(i);if(t){t.u=tick;return t.l}let l=free.pop();if(l==null){let o=null;for(const[k,v]of TX)if(!v.keep&&v.u<tick&&(!o||v.u<o[1].u))o=[k,v];if(!o)return-1;l=o[1].l;TX.delete(o[0])}
  if(!sq){sq=document.createElement('canvas');sq.width=sq.height=LS}const c=sq.getContext('2d');c.globalCompositeOperation='copy';c.imageSmoothingQuality='high';c.drawImage(i,0,0,LS,LS);GL.texSubImage3D(GL.TEXTURE_2D_ARRAY,0,0,0,l,LS,LS,1,GL.RGBA,GL.UNSIGNED_BYTE,sq);dirty=1;TX.set(i,{l,keep,u:tick});return l};
const rec=(L,B,unit)=>{const A=[];let ok=1;for(const o of L){if(o.limb||(o.al??1)<=0)continue;const i=o.c||(o.clus?clus(...o.clus):body(o.k));if(i===blank){ok=0;continue}const l=tex(i,!o.c);if(l<0)continue;const pad=o.c||o.clus?0:PADB*2,hr=o.clus?i.sz*o.z:o.len??o.s*(i.height-pad)/(B.px?Math.max(i.width-pad,i.height-pad):unit),u=hr/(i.height-pad);A.push(...o.p,...o.a,...o.b,i.width*u*(o.f||1),i.height*u,l,o.al??1)}A.ok=ok;return A};
// 開頭動畫時先把圖備好，一次一張，遊戲中就不會突然頓一下
let wq=null;const warm=()=>{if(wq)return;wq=[...new Set(POSE)].map(k=>()=>body(k));for(let k=0;k<8;k++)for(let v=0;v<3;v++)wq.push(()=>clus(k,v));const go=()=>{if(!IM.people?.ok){setTimeout(go,200);return}const f=wq.shift();if(!f)return;const i=f();if(i!==blank&&glOn())tex(i,1);setTimeout(go,24)};go()};
let buf,bg2;// 畫球：先畫在暫存畫布，最後統一打光
function draw0(G,cx,cy,R,B,M,sn=0,cs=1,ang=0,unit=344,top=0){const T0=G.getTransform(),px=Math.hypot(T0.a,T0.b)||1,ext=R*1.75,N=Math.max(4,Math.ceil(ext*2*px));if(!buf){buf=document.createElement('canvas');buf.width=buf.height=2;bg2=buf.getContext('2d')}if(buf.width<N||buf.width>N*1.6)buf.width=buf.height=Math.ceil(N*1.12);const g=bg2;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,buf.width,buf.height);g.setTransform(px,0,0,px,N/2,N/2);
  const m=v=>M?M(v):v,X=v=>v[0],Y=v=>v[1]*sn-v[2]*cs,Z=v=>v[1]*cs+v[2]*sn,T=g.getTransform();
  const L=(glOn()?B.it.filter(o=>o.limb):[...B.it,...(B.stuck||[])]).map(o=>{const p=m(o.p);return{o,p,z:Z(p)+(o.c||o.man?.12:0)}}).sort((a,b)=>a.z-b.z||a.o.lay-b.o.lay);
  const limb=q=>{const{o,p}=q,x=X(p),y=Y(p),l=Math.hypot(x,y);if(l<.6)return;const i=spr(o.k),h=R*o.s*(.35+.65*l),w=h*i.width/i.height;g.save();g.translate(x*R*.8,y*R*.8);g.rotate(Math.atan2(y,x)-Math.PI/2+o.w*.5);g.drawImage(i,-w*.35,-h*.06,w,h);g.restore()};
  // 沿著球面彎曲貼圖：切成小格，每格貼在自己的切平面上
  const wrap=o=>{const i=o.c||(o.clus?clus(...o.clus):body(o.k));if(i===blank)return;const pad=o.c||o.clus?0:PADB*2,hr=o.clus?i.sz*o.z:o.len??(B.px?o.s*(i.height-pad)/Math.max(i.width-pad,i.height-pad):o.s*(i.height-pad)/unit),u=hr/(i.height-pad),H=i.height*u,W=i.width*u,be=Math.max(.02,o.bend??1),small=R*px<46;
    const a=m(o.a),b=m(o.b),p=m(o.p),ny=Math.max(1,Math.min(small?3:6,Math.ceil(H/.34))),nx=Math.max(1,Math.min(small?2:4,Math.ceil(W/.42))),sw=i.width/nx,sh=i.height/ny,f=o.f||1,ox=(o.ox||0),oy=(o.oy||0),al=o.al??1;if(al<1)g.globalAlpha=al;
    for(let y=0;y<ny;y++){const fy=((y+.5)/ny-.5)*H,t=fy*be,c=Math.cos(t),s=Math.sin(t),n1=p.map((v,k)=>v*c+b[k]*s),b1=b.map((v,k)=>v*c-p[k]*s),p1=p.map((v,k)=>v+(b[k]*s-v*(1-c))/be);
      for(let x=0;x<nx;x++){const fx=((x+.5)/nx-.5)*W*f,q=fx*be,d=Math.cos(q),e=Math.sin(q),p2=p1.map((v,k)=>v+(a[k]*e-n1[k]*(1-d))/be),a1=a.map((v,k)=>v*d-n1[k]*e);if(be>.9&&Z(p2)<-.16)continue;const k=u*R;
        g.setTransform(T.multiply(new DOMMatrix([X(a1)*k*f,Y(a1)*k*f,X(b1)*k,Y(b1)*k,X(p2)*R*.97+ox,Y(p2)*R*.97+oy])));g.drawImage(i,x*sw,y*sh,sw,sh,-sw/2-.7,-sh/2-.7,sw+1.4,sh+1.4)}}
    g.setTransform(T);g.globalAlpha=1};
  const x=glOn();if(x){tick++;let A=B.gl;if(!A){A=rec(B.it,B,unit);if(A.ok)B.gl=A}const S=B.stuck?.length?rec(B.stuck,B,unit):[],n=(A.length+S.length)/13;
    if(n){const s=Math.ceil(N/64)*64;if(glc.width<s||glc.width>s*2)glc.width=glc.height=s;const d=new Float32Array(n*13);d.set(A);d.set(S,A.length);if(dirty){x.generateMipmap(x.TEXTURE_2D_ARRAY);dirty=0}x.viewport(0,0,N,N);x.clearColor(0,0,0,0);x.clear(x.COLOR_BUFFER_BIT);
      const c=[[1,0,0],[0,1,0],[0,0,1]].map(m).flatMap(v=>[v[0],v[1]*sn-v[2]*cs,v[1]*cs+v[2]*sn]);x.uniformMatrix3fv(U.M,false,c);x.uniform1f(U.k,.97*R/(N/2/px));x.bufferData(x.ARRAY_BUFFER,d,x.DYNAMIC_DRAW);x.drawElementsInstanced(x.TRIANGLES,cnt,x.UNSIGNED_SHORT,0,n)}
    for(const q of L)if(q.o.limb)limb(q);
  if(B.core){if(B.core<1){g.fillStyle='#6b5d52';g.beginPath();g.arc(0,0,R*.9,0,TAU);g.fill()}const i=spr('coil');g.save();g.rotate(ang);const k=R/212*B.core;g.drawImage(i,-215*k,-288*k,i.width*k,i.height*k);g.restore()}
  else{g.fillStyle=B.bg||'#6b5d52';g.beginPath();g.arc(0,0,R*.96,0,TAU);g.fill()}
    if(n){g.setTransform(1,0,0,1,0,0);g.drawImage(glc,0,glc.height-N,N,N,0,0,N,N);g.setTransform(T)}}
  else{for(const q of L)if(q.o.limb&&q.z<.1)limb(q);for(const q of L)if(!q.o.limb&&q.z<-.2&&(q.o.bend??1)<1)wrap(q.o);
  if(B.core){if(B.core<1){g.fillStyle='#6b5d52';g.beginPath();g.arc(0,0,R*.9,0,TAU);g.fill()}const i=spr('coil');g.save();g.rotate(ang);const k=R/212*B.core;g.drawImage(i,-215*k,-288*k,i.width*k,i.height*k);g.restore()}
  else{g.fillStyle=B.bg||'#6b5d52';g.beginPath();g.arc(0,0,R*.96,0,TAU);g.fill()}
  for(const q of L){if(q.o.limb){if(q.z>=.1)limb(q);continue}if(q.z<-.55||q.z<-.2&&(q.o.bend??1)<1)continue;wrap(q.o)}}
  g.globalCompositeOperation='source-atop';let l=g.createRadialGradient(-R*.38,-R*.46,R*.08,-R*.05,-R*.05,R*1.12);l.addColorStop(0,'rgba(255,244,222,.3)');l.addColorStop(.35,'rgba(255,240,215,.05)');l.addColorStop(.6,'rgba(28,14,10,.04)');l.addColorStop(.84,'rgba(26,13,10,.24)');l.addColorStop(1,'rgba(18,9,8,.52)');g.fillStyle=l;const e=ext;if(!(B.core>=1)||B.stuck?.length){g.globalAlpha=B.core?.6:1;g.fillRect(-e,-e,e*2,e*2);g.globalAlpha=1}g.globalCompositeOperation='source-over';
  G.drawImage(buf,0,0,N,N,cx-N/2/px,cy-N/2/px,N/px,N/px)}
// 保險：晶片畫法若在這支手機上反而慢，就試舊畫法 24 格，留快的那個
let pf={s:0,n:0,gl:0,done:0};const draw=(...A)=>{if(pf.done||!A[4].it?.length)return draw0(...A);const t=performance.now();draw0(...A);if(++pf.n>8)pf.s+=performance.now()-t;if(pf.n<32)return;const v=pf.s/24;
  if(!pf.gl){if(!GL||v<9){if(pf.ok=(pf.ok||0)+1,pf.ok>5||!GL)pf.done=1;pf.s=pf.n=0;return}pf.gl=v;pf.keep=GL;GL=false}else{if(v>pf.gl*.9)GL=pf.keep;pf.done=1}pf.s=pf.n=0};
return{get info(){return{...pf,keep:0,gpu:!!GL}},spr,need,people,mass,clus,warm,make,draw,rng,SZ,nz,cr,on:f=>CB.push(f),ok:n=>!!IM[n]?.ok}})();
