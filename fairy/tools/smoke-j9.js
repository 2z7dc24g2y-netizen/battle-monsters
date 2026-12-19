// 九下五座島的快速檢查：node fairy/tools/smoke-j9.js（需要先 npm i jsdom@24）
// 會檢查：載入沒錯誤、關卡數、每座島照順序打開、橋沒通時走不過去、小豬島走不到、地圖畫得出來。
const {load}=require('./headless.js');
const g=load({url:'?j9=tsuru-8f3k'});const {ev,errs,w}=g;w.__adv(3000);
console.log('載入錯誤:',errs.slice(0,5));
console.log('LEVELS/NCH/BATTLE/MAZES/WW/WH:',ev("[LEVELS.length,NCH,BATTLE.length,MAZES.length,WW,WH].join(',')"));
ev("setGrade('g9b')");
for(let k=0;k<5;k++){
  ev(`save.stars=Array(NCH).fill(0);for(let i=25;i<25+6*${k};i++)save.stars[i]=3;`);
  const b=ev(`BATTLE[${25+6*k}]`);
  console.log('第',k+1,'島 開放:',ev("[0,1,2,3,4].map(j9IslOpen).join(',')"),'下一關',ev('j9Next()'),
    '走得到這島第一關',ev(`(()=>{P0.x=8;P0.y=37;const r=route(${b[0]},${b[1]});return r?r.length+'步':'走不到'})()`),
    k<4?'下一島(應該走不到)':'',k<4?ev(`(()=>{P0.x=8;P0.y=37;const c=BATTLE[${31+6*k}];const r=route(c[0],c[1]);return r?r.length+'步':'走不到'})()`):'');
}
console.log('小豬島(應該走不到):',ev("(()=>{P0.x=8;P0.y=37;const r=route(8,10);return r?r.length:'走不到'})()"));
ev("startGame()");w.__adv(1000);
for(const p of [[13,52],[43,55],[43,75],[13,75],[13,95]]){ev(`save.pos=[${p}];P0.x=${p[0]};P0.y=${p[1]};showWorld()`);w.__adv(300);
  console.log('畫地圖',p,ev("(()=>{try{wdraw(performance.now());return 'ok'}catch(e){return e.stack.split('\\n')[0]}})()"));}
console.log('錯誤:',errs.slice(0,5));
