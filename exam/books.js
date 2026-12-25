/* 考卷清單。kind：mock＝學校模擬考、book＝書商題本、cap＝歷屆會考（交卷就公布答案）。
 * 新增題本：b/<代號>.js（題目）和 b/<代號>.k.js（答案、解析）放好，這裡加一行就好，老師在「考卷設定與結果」替每班開放。
 * 模擬考另有訂正網頁時加 review、sid、skey（見 ../mockacct.js）。v：題本改過就加 1 */
window.BOOKS=[
 {id:'sci2',kind:'mock',title:'第二次模擬考',sub:'自然科',info:'50 題選擇題',review:'../mocksci/index.html',sid:'mocksci',skey:'simba.mock115.v1',v:2},
 {id:'math2',kind:'mock',title:'第二次模擬考',sub:'數學科',info:'25 題選擇題，非選擇題寫在紙上',review:'../mockmath/index.html',sid:'mockmath',skey:'simba.mockmath115.v1',v:2},
 {id:'cap115',kind:'cap',title:'115 年會考',sub:'自然科',info:'50 題選擇題',v:1},
 {id:'cap114',kind:'cap',title:'114 年會考',sub:'自然科',info:'50 題選擇題',v:1},
 {id:'cap113',kind:'cap',title:'113 年會考',sub:'自然科',info:'50 題選擇題',v:1},
 {id:'cap112',kind:'cap',title:'112 年會考',sub:'自然科',info:'50 題選擇題',v:1},
 {id:'cap111',kind:'cap',title:'111 年會考',sub:'自然科',info:'50 題選擇題',v:1},
 {id:'cap110',kind:'cap',title:'110 年會考',sub:'自然科',info:'54 題選擇題',v:1},
 {id:'cap109',kind:'cap',title:'109 年會考',sub:'自然科',info:'54 題選擇題',v:1},
 {id:'cap108',kind:'cap',title:'108 年會考',sub:'自然科',info:'54 題選擇題',v:1},
 {id:'cap107',kind:'cap',title:'107 年會考',sub:'自然科',info:'54 題選擇題',v:1},
 {id:'cap106',kind:'cap',title:'106 年會考',sub:'自然科',info:'54 題選擇題',v:1}
];
