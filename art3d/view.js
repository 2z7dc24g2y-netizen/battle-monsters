// 展示頁：三階並排，點按鈕看單隻
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {C,live,V} from './kit.js';import {fire1,fire2,fire3} from './fire.js';
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.95;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;document.getElementById('v').appendChild(R.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,90);cam.position.set(-3.9,2.9,9.7);
const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.38;
const key=new T.DirectionalLight('#ffeeda',2.25);key.position.set(-5,11,10);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-4});key.shadow.radius=6;key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key);
const rim=new T.DirectionalLight('#ff7a9a',1.5);rim.position.set(7,7,-8);S.add(rim);const rim2=new T.DirectionalLight('#a98bff',1.1);rim2.position.set(-7,4,-8);S.add(rim2);
const PM=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.72,metalness:.1,...o});
{const c=document.createElement('canvas');c.width=16;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#1b1238');g.addColorStop(.45,'#4b2f86');g.addColorStop(.7,'#6b3a8c');g.addColorStop(1,'#1a1030');x.fillStyle=g;x.fillRect(0,0,16,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;S.background=t}
const sc=document.createElement('canvas');sc.width=sc.height=64;{const x=sc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff6c0');g.addColorStop(.3,'rgba(255,170,40,.9)');g.addColorStop(1,'rgba(255,80,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}const st=new T.CanvasTexture(sc);

const XS=[-6.1,-1.7,4.6],ZS=[1.1,.3,-.6],PR=[1.3,1.35,1.75],mons=[fire1,fire2,fire3].map((f,i)=>{const m=f(),g=new T.Group();m.hero.scale.setScalar(1);const k=new T.Group();k.scale.setScalar(m.size);k.add(m.hero);g.add(k);g.position.set(XS[i],0,ZS[i]);S.add(g);
 const r=PR[i];[[r,r+.12,.2,-.1,'#3a2a52'],[r+.2,r+.34,.18,-.29,'#271b3c']].forEach(([a,b,h,y,c])=>{const q=new T.Mesh(new T.CylinderGeometry(a,b,h,80),PM(c));q.position.y=y;q.receiveShadow=true;g.add(q)});
 const ring=new T.Mesh(new T.TorusGeometry(r,.018,12,110),new T.MeshBasicMaterial({color:C('#ff8a1e').multiplyScalar(2.2)}));ring.rotation.x=Math.PI/2;ring.position.y=.005;g.add(ring);
 const sp=[];for(let j=0;j<10+i*8;j++){const s=new T.Sprite(new T.SpriteMaterial({map:st,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.userData={a:j*2.4,r:r*(.75+(j*37%10)/14),s:.2+(j*53%10)/28,o:(j*71%26)/26,h:3.2+i*1.3};g.add(s);sp.push(s)}
 return{...m,g,spk:sp,jump:-9,ht:[2.0,2.55,3.1][i]}});
const ctl=new OrbitControls(cam,R.domElement);ctl.enablePan=false;ctl.enableDamping=true;ctl.minPolarAngle=.6;ctl.maxPolarAngle=1.6;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now();let sel=0,dn=null;const now=()=>window.pose!=null?window.pose:still?0:(performance.now()-t0)/1000;window.pose=null;
const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),EC=new EffectComposer(R,rt);EC.addPass(new RenderPass(S,cam));const BL=new UnrealBloomPass(new T.Vector2(256,256),.2,.45,1.15);EC.addPass(BL);EC.addPass(new OutputPass());
const DIR=V(-.36,.14,1).normalize();
function view(n,d){sel=n;const tall=innerWidth/innerHeight<.8;mons.forEach((m,i)=>m.g.position.set(tall?[-2.5,2.3,.3][i]:XS[i],0,tall?[5.2,3.4,-3.6][i]:ZS[i]));mons.forEach((m,i)=>m.g.visible=!n||n===i+1);const asp=innerWidth/innerHeight,bx=n?[[4.3,5.2],[6.6,6.5],[11,8.4]][n-1]:tall?[11.2,11]:[17.4,8.2],t=n?V(mons[n-1].g.position.x,mons[n-1].ht-.25,mons[n-1].g.position.z):tall?V(.1,2.3,0):V(.1,3.05,0),f=Math.tan(15*Math.PI/180)*2,D=Math.max(bx[1]/f,bx[0]/f/asp)*1.06;cam.aspect=asp;cam.updateProjectionMatrix();ctl.target.copy(t);cam.position.copy(t).addScaledVector(d||(n?DIR:(tall?V(-.06,.42,1):V(-.1,.1,1)).normalize()),D);ctl.minDistance=D*.45;ctl.maxDistance=D*1.5;document.querySelectorAll('#b button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
function size(){R.setSize(innerWidth,innerHeight);EC.setPixelRatio(R.getPixelRatio());EC.setSize(innerWidth,innerHeight);view(sel)}addEventListener('resize',size);size();
document.querySelectorAll('#b button').forEach((b,i)=>b.onclick=()=>view(i));
const rc=new T.Raycaster();R.domElement.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);R.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>8)return;rc.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);let best=null,bd=1e9;mons.forEach(m=>{if(!m.g.visible)return;const d=rc.ray.distanceToPoint(m.g.position.clone().setY(m.ht));if(d<bd){bd=d;best=m}});const t=now();if(best&&bd<4&&t-best.jump>1.5)best.jump=t});
function fr(){const t=now();mons.forEach(m=>{if(!m.g.visible)return;live(m,t,t-m.jump);m.spk.forEach(s=>{const u=s.userData,p=(t*u.s+u.o)%1;s.position.set(Math.cos(u.a+p)*u.r,p*u.h,Math.sin(u.a+p)*u.r);s.scale.setScalar(.15*Math.sin(p*3.14)+.001)})});ctl.update();EC.render();requestAnimationFrame(fr)}fr();
window.__c={cam,ctl,mons,view,V,R};
