// 童話勇者2：正式圖的大招和小妖（第二～五冊通用）。
// 大招：圖檔 ult_代號 放進 art/、代號加進 X7HAVE 就會用；先播原本的動作，後半段換成這張大圖。
// 小妖：foe冊_屬性、foe冊_golem。沒有圖的照舊。
(function(){
if(!window.X7K||BOOK<2||BOOK>5)return;
const K=X7K,HAS=k=>K.HAVE.includes(k),AL={bailong:'baima'},FH={water:1.1,fire:1.25,wood:1.2,earth:1.1,lightning:1.15,golem:1.55};
/* ---------- 小妖 ---------- */
window.X7FOE=t=>{const k='foe'+BOOK+'_'+t;return PICS[k]&&PICS[k].img&&PICS[k].img.naturalWidth?k:null;};
for(const t in FH){const k='foe'+BOOK+'_'+t;if(HAS(k))K.setPic(k,K.PIC(k),FH[t]);}
/* ---------- 大招 ---------- */
// c 光的顏色、x 人物在圖裡的左右位置（直式手機會裁掉兩邊）、w 飄什麼
const U={thumb:{c:'#ffd0e4',x:.5,w:'petal'},duck:{c:'#bfeaff',x:.5,w:'feather'},rabbit:{c:'#ffe08a',x:.6,w:'gear'},piper:{c:'#ffe9a0',x:.46,w:'note'},sinbad:{c:'#bff4ff',x:.47,w:'drop'},alibaba:{c:'#ffe27a',x:.42,w:'spark'},aladin:{c:'#fff0a8',x:.5,w:'spark'},ebony:{c:'#a8ffd0',x:.52,w:'gear'},gretel:{c:'#ffe96a',x:.62,w:'spark'},henry:{c:'#ffcf8a',x:.5,w:'gear'},snow:{c:'#d8c8ff',x:.4,w:'drop'},elf:{c:'#ffe9a0',x:.56,w:'spark'},wukong:{c:'#ffe27a',x:.32,w:'spark'},baima:{c:'#e8f6ff',x:.33,w:'drop'},bajie:{c:'#b8ffb0',x:.5,w:'petal'},shaseng:{c:'#ffe0a0',x:.52,w:'spark'}},D={c:'#ffe9a0',x:.5,w:'spark'},code=k=>'ult_'+(AL[k]||k);
const load=k=>{const c=code(k);if(HAS(c)&&!PICS[c])K.setPic(c,K.PIC(c),1);const p=PICS[c]&&PICS[c].img;return p&&p.naturalWidth?p:null;};
const s0=startLevel;startLevel=function(){const r=s0.apply(this,arguments);try{units.forEach(u=>u.guest&&u.side==='P'&&load(u.guest));}catch(e){}return r;};
const R=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x);},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),out=x=>1-(1-cl(x))**3,A=.34;
const bit=(g,w,i)=>{if(w==='petal'){g.fillStyle=['#ff9cc0','#ffd0e4','#ffb85a'][i%3];g.beginPath();g.moveTo(0,-26);g.quadraticCurveTo(26,-6,0,26);g.quadraticCurveTo(-26,-6,0,-26);g.fill();}
 else if(w==='feather'){g.fillStyle='#ffffffe0';g.beginPath();g.ellipse(0,0,10,40,0,0,7);g.fill();g.strokeStyle='#9fd4ee';g.lineWidth=3;g.beginPath();g.moveTo(0,-34);g.lineTo(0,50);g.stroke();}
 else if(w==='gear'){g.strokeStyle='#ffd34a';g.lineWidth=9;g.beginPath();g.arc(0,0,18,0,7);g.stroke();g.lineWidth=8;for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.moveTo(Math.cos(a)*20,Math.sin(a)*20);g.lineTo(Math.cos(a)*32,Math.sin(a)*32);g.stroke();}}
 else if(w==='note'){g.fillStyle='#fff3b0';g.beginPath();g.ellipse(-8,24,15,11,-.4,0,7);g.fill();g.fillRect(3,-34,6,58);g.beginPath();g.moveTo(9,-34);g.quadraticCurveTo(34,-18,26,8);g.quadraticCurveTo(26,-10,9,-14);g.fill();}
 else if(w==='drop'){g.fillStyle='#d8f8ffd0';g.beginPath();g.moveTo(0,-30);g.quadraticCurveTo(24,8,0,22);g.quadraticCurveTo(-24,8,0,-30);g.fill();}
 else{g.fillStyle='#fff6c8';g.beginPath();for(let k=0;k<8;k++){const r=k%2?7:28,a=k*Math.PI/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.fill();}};
function art(p,s,im,k,name){const g=document.getElementById('mvc').getContext('2d'),W=innerWidth,H=innerHeight,u=Math.min(W,H*.78),VX=W/u*500,VY=H/u*500,o=U[k]||D,q=(p-A)/(1-A),z=Math.max(2*VX/im.naturalWidth,2*VY/im.naturalHeight)*(1.22-.16*out(q*1.3)),w=im.naturalWidth*z,h=im.naturalHeight*z;
 // 直式：鏡頭從旁邊慢慢移到人物；橫式：慢慢推近
 const cx=o.x+(1-out(q*1.6))*(w>2.6*VX?-.13:-.03),x=cl(-cx*w,VX-w,-VX),y=cl(-.47*h,VY-h,-VY)+(1-out(q*2))*0;g.save();g.globalAlpha=1;g.drawImage(im,x,y,w,h);
 g.globalCompositeOperation='lighter';for(let i=0;i<16;i++){const a=i*Math.PI/8+s*.12,l=1600;g.globalAlpha=.07+.05*Math.sin(s*5+i);g.fillStyle=o.c;g.beginPath();g.moveTo(Math.cos(a)*260,Math.sin(a)*260-60);g.lineTo(Math.cos(a-.05)*l,Math.sin(a-.05)*l-60);g.lineTo(Math.cos(a+.05)*l,Math.sin(a+.05)*l-60);g.fill();}g.restore();
 g.save();for(let i=0;i<24;i++){const v=(R(i)+s*(.16+R(i*3)*.22))%1,X=(R(i*7)-.5)*2.2*VX+Math.sin(s*2+i)*50,Y=o.w==='note'?VY-v*2.2*VY:-VY*1.1+v*2.2*VY,e=.6+R(i*5)*1.1;g.save();g.globalAlpha=.9*Math.min(1,v*6,(1-v)*6);g.translate(X,Y);g.rotate(o.w==='note'?Math.sin(s*3+i)*.3:s*(R(i*9)*3-1.5)+i);g.scale(e,e);bit(g,o.w,i);g.restore();}
 // 招式名
 const cs=[...name],n=cs.length,f=Math.min(190,(2*VX-50)/n),ty=VY*.66,b=out((q-.18)/.2);if(b>0){g.globalAlpha=b*.62;const G=g.createLinearGradient(0,ty-f*1.3,0,VY);G.addColorStop(0,'#1a081800');G.addColorStop(.4,'#1a0818');G.addColorStop(1,'#1a0818');g.fillStyle=G;g.fillRect(-VX,ty-f*1.3,2*VX,VY-ty+f*1.3);
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.font='900 '+f+'px "Noto Sans TC","PingFang TC",sans-serif';cs.forEach((c,i)=>{const e=out((q-.2-i*.03)/.13);if(e<=0)return;g.save();g.globalAlpha=e;g.translate((i-(n-1)/2)*f*.98,ty);g.scale(2.4-1.4*e,2.4-1.4*e);g.rotate(-.05);g.lineWidth=f*.22;g.strokeStyle='#3a1420';g.strokeText(c,0,0);g.lineWidth=f*.09;g.strokeStyle='#fff';g.strokeText(c,0,0);g.fillStyle=o.c;g.fillText(c,0,0);g.restore();});}
 if(q<.1){g.globalAlpha=1-q/.1;g.fillStyle='#fff';g.fillRect(-VX-50,-VY-50,2*VX+100,2*VY+100);}g.restore();}
let cur=null;const mu=mvUlt;mvUlt=window.mvUlt=function(u,f){cur=u.guest&&u.side==='P'?u.guest:null;return mu(u,f);};
if(window.KIR){const f0=KIR.finale;KIR.finale=function(p,s,i,name){const im=cur&&load(cur);if(im){if(p<A)return false;art(p,s,im,cur,name);return true;}return f0.apply(this,arguments);};const mp=mvPlay;mvPlay=window.mvPlay=function(){const r=mp.apply(this,arguments);if(r)cur=null;return r;};}
window.ULTART=(k,p,s,n)=>{cur=k;const im=load(k);im&&art(p,s,im,k,n);};
})();
