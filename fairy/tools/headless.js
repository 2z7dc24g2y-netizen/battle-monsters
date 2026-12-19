// headless harness: fake canvas, audio, clock
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
function load(opts={}){
  const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
  const vc=new VirtualConsole();const errs=[];
  vc.on('jsdomError',e=>errs.push(String(e.message||e).slice(0,300)));vc.on('error',e=>errs.push('console.error '+String(e).slice(0,200)));
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:false,url:'https://example.github.io/battle-monsters/fairy/'+(opts.url||''),virtualConsole:vc,
    beforeParse(w){
      let T=0;const Q=[];let id=1;
      w.__T=()=>T;w.performance.now=()=>T;w.Date.now=()=>1765000000000+T;
      w.setTimeout=(f,d=0,...a)=>{const k=id++;Q.push({k,t:T+(+d||0),f,a});return k;};w.clearTimeout=k=>{const i=Q.findIndex(q=>q.k===k);if(i>=0)Q.splice(i,1);};
      w.setInterval=()=>0;w.clearInterval=()=>{};w.requestAnimationFrame=()=>0;
      w.__adv=ms=>{const end=T+ms;for(;;){Q.sort((a,b)=>a.t-b.t);const q=Q[0];if(!q||q.t>end)break;Q.shift();T=Math.max(T,q.t);try{q.f(...q.a);}catch(e){errs.push('timer '+e.stack.split('\n').slice(0,3).join(' | '));}}T=end;};
      const ctx=new Proxy({},{get(t,k){if(k in t)return t[k];if(k==='measureText')return s=>({width:String(s).length*8});if(k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern')return()=>({addColorStop(){}});if(k==='getImageData')return(x,y,w,h)=>({data:new Uint8ClampedArray(Math.max(4,w*h*4)),width:w,height:h});if(k==='canvas')return{width:300,height:300};return()=>{};},set(t,k,v){t[k]=v;return true;}});
      w.HTMLCanvasElement.prototype.getContext=function(){return ctx;};w.HTMLCanvasElement.prototype.toDataURL=()=>'data:,';
      for(const p of ['naturalWidth','naturalHeight','width','height'])Object.defineProperty(w.HTMLImageElement.prototype,p,{get(){return 200;},set(){},configurable:true});
      Object.defineProperty(w.HTMLImageElement.prototype,'complete',{get(){return true;}});
      class AC{constructor(){this.state='running';this.currentTime=0;this.destination={};}createGain(){return{gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}},connect(x){return x||{connect(){}};},disconnect(){}};}
        createOscillator(){return{frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}},connect(x){return x||{connect(){}}},start(){},stop(){},type:''};}
        createBufferSource(){return{connect(x){return x||{connect(){}}},start(){},stop(){},buffer:null,loop:false,playbackRate:{value:1}};}
        createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)};}createBiquadFilter(){return{frequency:{value:0,setValueAtTime(){}},Q:{value:0},connect(x){return x||{connect(){}}},type:''};}
        createDynamicsCompressor(){return{connect(x){return x||{connect(){}}},threshold:{value:0},ratio:{value:0}};}decodeAudioData(b,ok){return Promise.resolve(null);}resume(){return Promise.resolve();}suspend(){return Promise.resolve();}}
      w.AudioContext=AC;w.webkitAudioContext=AC;w.Audio=function(){return{play(){return Promise.resolve();},pause(){},addEventListener(){},cloneNode(){return this;}}};
      w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});w.scrollTo=()=>{};
      if(opts.save)w.localStorage.setItem('fairyHeroes.v2',JSON.stringify(opts.save));
    }});
  const w=dom.window;return {w,errs,ev:s=>w.eval(s)};
}
module.exports={load};
