const fs=require('fs');const files=process.argv.slice(2);
for(const f of files){const s=fs.readFileSync(f,'utf8');const re=/map:(\['#{5,}'[\s\S]*?\](?:\.map\(r=>\[\.\.\.r\]\.reverse\(\)\.join\(''\)\))?)/g;let m;while(m=re.exec(s)){let M;try{M=eval(m[1]);}catch(e){continue;}
const find=c=>{const o=[];M.forEach((r,y)=>[...r].forEach((t,x)=>t===c&&o.push([x,y])));return o;};const S=find('S')[0];if(!S)continue;
// objects c,P,H,X,E,K,L,k block; Q,G,D,V gone once solved
const reach=(T)=>{const seen=new Set([S+'']),q=[S];while(q.length){const [x,y]=q.shift();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+i,ny=y+j,c=(M[ny]||'')[nx];if(!c||c==='#'||seen.has(nx+','+ny))continue;if(nx===T[0]&&ny===T[1])return true;if('cPHXEKLk'.includes(c))continue;seen.add(nx+','+ny);q.push([nx,ny]);}}return false;};
const bad=[];for(const c of 'cPQHGXEKLkD')for(const t of find(c))if(!reach(t))bad.push(c+'@'+t);
const id=(s.slice(Math.max(0,m.index-400),m.index).match(/id:'([^']+)'/g)||['?']).pop();console.log(f,id,bad.length?'走不到 '+bad.join(' '):'全部可到');}}
