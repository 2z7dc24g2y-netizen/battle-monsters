const {Sim,BODIES,loadCore}=require('./sim.js');if(process.argv[3]!=='js')console.log('wasm',loadCore(require('fs').readFileSync('core.wasm')));
const W=process.argv[3]!=='js';if(process.argv[4])require('./sim.js').every(+process.argv[4]);
function tot(s){const n=s.n,{x,v,m,u,rho,r0,K,en,alive,h}=s;let ke=0,th=0,el=0,gr=0,p=[0,0,0],L=[0,0,0];
 for(let i=0;i<n;i++){const a=3*i;const w=v[a]**2+v[a+1]**2+v[a+2]**2;ke+=.5*m[i]*w;th+=m[i]*u[i];if(K[i]>0){const q=rho[i]/r0[i],e=en[i];if(q>1)el+=m[i]*K[i]/(e*r0[i])*((q**(e-1)-1)/(e-1)+1/q-1);}
  for(let k=0;k<3;k++)p[k]+=m[i]*v[a+k];L[2]+=m[i]*(x[a]*v[a+1]-x[a+1]*v[a]);
  for(let j=0;j<i;j++){const b=3*j,dx=x[a]-x[b],dy=x[a+1]-x[b+1],dz=x[a+2]-x[b+2],H=.5*(h[i]+h[j]);const R=1.0*H,r=Math.sqrt(dx*dx+dy*dy+dz*dz),q=r/R;gr-=m[i]*m[j]*(W?(q<1?(15-10*q*q+3*q**4)/(8*R):1/r):1/Math.sqrt(r*r+.3*H*H));}}
 return{E:ke+th+el+gr,ke,th,el,gr,p:Math.hypot(...p),L:L[2]}}
for(const r of JSON.parse(process.argv[2])){const s=new Sim(...r);const a=tot(s);let k=0,t0=Date.now();while(!s.done&&k<9000){s.step();k++}const ms=(Date.now()-t0)/k,b=tot(s),q=s.report();
 console.log(r.join(' '),'| ms/step',ms.toFixed(2),'steps',k,'| dE/|Eg|',((b.E-a.E)/Math.abs(a.gr)).toFixed(4),'dE/KE',((b.E-a.E)/a.ke).toFixed(3),'dp',(b.p-a.p).toExponential(1),'dL/L',((b.L-a.L)/(Math.abs(a.L)||1)).toFixed(4),'| big',(q.big||0).toFixed(3),'2nd',(q.second||0).toFixed(3),'disk/Mm',((q.disk||0)/7.342e22).toFixed(2),'melt',(q.melt||0).toFixed(2));}
