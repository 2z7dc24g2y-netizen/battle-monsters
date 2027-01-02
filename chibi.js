/* 精緻 Q 版人物。帽子、眼鏡、衣服花樣、背包、手持物沿用 ptpl.js 的資料，只重畫身體、臉和頭髮。
   每個人合併成原本的 6 個網格；自己的角色另外多手肘、膝蓋。出錯時回傳 null，島上會改用舊版人物。 */
(function(){
"use strict";
window.CHIBI=function(look,hi){
  try{return make(look,hi)}catch(err){console.warn('chibi',err);return null}
};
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
  var ball=new THREE.SphereGeometry(1,hi?18:10,hi?12:7);
  function blob(P,col,x,y,z,sx,sy,sz,par,rx,ry,rz){var m=M4(x,y,z,sx,sy,sz,rx,ry,rz);if(par)m.premultiply(par);put(P,ball,col,m)}
  function strand(P,pts,r,col,par){
    var cu=new THREE.CatmullRomCurve3(pts),T=hi?12:7,R=hi?8:5,g=new THREE.TubeGeometry(cu,T,r,R,false),a=g.attributes.position,i,j;
    for(i=0;i<=T;i++){var u=i/T,c=cu.getPointAt(u),k=Math.max(.04,1-u*u);
      for(j=0;j<=R;j++){var n=i*(R+1)+j;a.setXYZ(n,c.x+(a.getX(n)-c.x)*k,c.y+(a.getY(n)-c.y)*k,c.z+(a.getZ(n)-c.z)*k)}}
    g.computeVertexNormals();put(P,g,col,par);g.dispose();
  }
  function ring(P,col,y,rx,rz,r,x,z){var g=new THREE.TorusGeometry(1,r/rx,hi?8:5,hi?32:18);put(P,g,col,M4(x||0,y,z||0,rx,rz,rx,Math.PI/2));g.dispose()}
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
  var root=part(), head=part();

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
  buildHead(head,e,hi,M4(0,CY,0,1),{blob:blob,strand:strand,put:put,M4:M4,V:V});
  var hm=PTPL.filter(function(n){return n.n==='head'})[0];
  var HM=M4(0,CY-.735*.22,0,.74,.735,.70);
  old(head,hm.ch.filter(function(n){return n.vg!=null||n.vh}),HM);
  ball.dispose();

  /* 組裝 */
  var g=new THREE.Group();
  function mesh(P,par,cast){if(!P.parts.length)return;var m=new THREE.Mesh(mergeParts(P.parts),personMat);m.castShadow=cast;m.receiveShadow=false;par.add(m);return m}
  function group(par,p){var o=new THREE.Group();o.position.set(p[0],p[1],p[2]);par.add(o);return o}
  mesh(root,g,true);
  var hg=group(g,[0,HY,0]);mesh(head,hg,true);
  var arms=[],legs=[],elbows=[],knees=[];
  ['L','R'].forEach(function(side){
    var d=limbs[side];
    var a=group(g,d.arm);a.rotation.z=d.s*.06;arms.push(a);
    var l=group(g,d.leg);legs.push(l);
    if(hi){
      mesh(d.A,a,false);var el=group(a,d.elbow);el.rotation.x=-.16;mesh(d.A2,el,false);elbows.push(el);
      mesh(d.L,l,false);var kn=group(l,d.knee);mesh(d.L2,kn,false);knees.push(kn);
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
  g.scale.setScalar(.95);scene.add(g);
  var o={g:g,legs:legs,arms:arms,head:hg,ph:6*rnd(),o:t};
  if(hi)o.post=function(moving){
    for(var i=0;i<2;i++){var p=o.ph+(i?Math.PI:0);
      knees[i].rotation.x=moving?.05+.95*Math.pow(Math.max(0,-Math.cos(p)),1.4):.02;
      elbows[i].rotation.x=moving?-.22-.3*Math.max(0,i?Math.sin(o.ph):-Math.sin(o.ph)):-.16;}
  };
  return o;
}

function buildHead(P,e,hi,at,H_){
  var V=H_.V,M4=H_.M4;
  var blob=function(col,x,y,z,sx,sy,sz,par,rx,ry,rz){H_.blob(P,col,x,y,z,sx,sy,sz,par||at,rx,ry,rz)};
  var strand=function(col,pts,r){H_.strand(P,pts,r,col,at)};
  var W=HH*.55, H=HH*.50, D=HH*.49;
  var girl=e.sex===1, st=e.style|0, bare=NH_BARE.indexOf(e.hat)>=0, hair=e.hair;
  var skinG=new THREE.SphereGeometry(1,hi?40:22,hi?28:16),a=skinG.attributes.position,i,j;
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
    blob('#2a1a14',0,0,0,W*.15,H*.22,HH*.022,em);
    blob('#8a5234',0,-H*.08,HH*.014,W*.105,H*.10,HH*.012,em);
    blob('#ffffff',W*.05,H*.08,HH*.028,W*.055,H*.065,HH*.005,em);
    blob('#ffffff',-W*.05,-H*.09,HH*.028,W*.027,H*.03,HH*.004,em);
    var arc=function(dy,wd,r,c){strand(c,[V(ex-wd,ey+dy*H-H*.02,face(ex-wd,ey+dy*H)+HH*.012),V(ex,ey+dy*H+H*.025,face(ex,ey+dy*H)+HH*.022),V(ex+wd,ey+dy*H-H*.02,face(ex+wd,ey+dy*H)+HH*.012)],r)};
    if(girl)arc(.20,W*.15,HH*.013,'#2a1a14');
    arc(.36,W*.12,HH*.011,e.brow);
    blob(e.skin,s*W*.99,-H*.18,-D*.06,HH*.045,HH*.082,HH*.062);
    var bx=s*W*.62,by=-H*.44;blob(blush,bx,by,face(bx,by)-HH*.002,W*.13,H*.062,HH*.006,null,0,s*.65,0);
  });
  blob(e.skin,0,-H*.34,face(0,-H*.34)-HH*.004,HH*.022,HH*.020,HH*.022);
  var my=-H*.51;
  strand('#a8403c',[V(-W*.12,my+H*.02,face(-W*.12,my)+HH*.004),V(0,my-H*.045,face(0,my)+HH*.014),V(W*.12,my+H*.02,face(W*.12,my)+HH*.004)],HH*.015);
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
    strand(hair,[V(0,H*.28,-D*1.05),V(0,H*.22,-D*1.5),V(0,-H*.45,-D*1.62),V(0,-H*1.15,-D*1.28)],HH*.19);
  }
  if(bare){
    if(st===2){blob(hair,0,H*1.14,-D*.25,HH*.19,HH*.17,HH*.19);
      var tg=new THREE.TorusGeometry(HH*.13,HH*.03,6,20);H_.put(P,tg,'#e07f56',M4(0,H*1.0,-D*.23,1,1,1,Math.PI/2+.2).premultiply(at));tg.dispose();}
    if(st===4){var cone=new THREE.ConeGeometry(HH*.14,HH*.34,hi?12:7);
      [[-.62,.9,.1,.6],[-.28,1.12,.3,.25],[.1,1.18,.12,-.05],[.45,1.06,.22,-.4],[-.1,1.08,-.42,.1],[.62,.86,-.2,-.65]].forEach(function(q){
        H_.put(P,cone,hair,M4(q[0]*W,q[1]*H,q[2]*D,1,1,1,q[2]*.7,0,q[3]).premultiply(at))});cone.dispose();}
    if(st===5){[[0,1.15,0],[-.75,.9,0],[.75,.9,0],[-.4,1.05,.5],[.4,1.05,.5],[-.45,.95,-.6],[.45,.95,-.6],[0,.7,-.95],[-.98,.35,-.15],[.98,.35,-.15],[-.75,.3,-.7],[.75,.3,-.7],[0,1.12,-.35],[0,.15,-1.02]].forEach(function(q){
        blob(hair,q[0]*W,q[1]*H,q[2]*D,HH*.22,HH*.22,HH*.22)});}
    if(st===0&&!girl)strand(hair,[V(-W*.06,H*1.07,-D*.1),V(W*.04,H*1.28,D*.02),V(W*.26,H*1.22,D*.2)],HH*.04);
  }
}
})();
