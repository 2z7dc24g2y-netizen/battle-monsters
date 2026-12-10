/* 把 boss-src.js 嵌進 stand.js 的 BATTLE_TPL（可重複執行）。用法：node build-boss.js */
var fs = require('fs'), s = fs.readFileSync('stand.js', 'utf8'); global.window = {};
var t = new Function(s + ';return BATTLE_TPL')();
var B1 = '/*BOSS_BEGIN*/', B2 = '/*BOSS_END*/';
var a = t.indexOf(B1); if (a >= 0) { var b = t.indexOf(B2) + B2.length; t = t.slice(0, a) + t.slice(b + 1); }
t = t.replace("if(CFG.mode==='boss'){bossMain();return}\nif(CFG.mode==='view'){viewMain();return}\n", '');
t = t.replace("if(CFG.mode==='boss'){bossMain();return}\n", '');
var tail = "$('#quit').onclick=function(){post({t:'cb-close'})};\nif(STU){";
var i = t.indexOf(tail); if (i < 0) throw new Error('tail not found');
var src = fs.readFileSync('boss-src.js', 'utf8').replace(/<\/script/gi, '<\\/script');
t = t.slice(0, i) + B1 + '\n' + src + '\n' + B2 + '\n' + t.slice(i);
t = t.replace("$('#quit').onclick=function(){post({t:'cb-close'})};\nif(STU){", "$('#quit').onclick=function(){post({t:'cb-close'})};\nif(CFG.mode==='boss'){bossMain();return}\nif(CFG.mode==='view'){viewMain();return}\nif(STU){");
fs.writeFileSync('stand.js', 'var BATTLE_TPL=' + JSON.stringify(t) + ';\n');
console.log('ok', t.length);
