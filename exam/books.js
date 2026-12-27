/* 考卷清單。kind：mock＝學校模擬考、book＝書商題本、cap＝歷屆會考（交卷就公布答案）。
 * 新增題本：b/<代號>.js（題目）和 b/<代號>.k.js（答案、解析）放好，這裡加一行，再把答案加進 b/keys.js，老師在「考卷設定與結果」替每班開放。
 * 模擬考另有訂正網頁時加 review、sid、skey（見 ../mockacct.js）。n：題數，us：每題的科學島代號，v：題本改過就加 1 */
window.ISLES={"D":"生物構造島","J":"化學反應島","A":"物質組成島","S":"科學探究","G":"演化島","L":"生態島","K":"聲光島","E":"物質系統島","B":"能量島","C":"結構功能島","I":"變動的地球島","Q":"電磁島","M":"科技人文島","F":"地球環境島","H":"地球歷史島","N":"永續島"};
window.BOOKS=[
 {id:'sci2',kind:'mock',title:'第二次模擬考',sub:'自然科',info:'50 題選擇題',n:50,review:'../mocksci/index.html',sid:'mocksci',skey:'simba.mock115.v1',us:'DDJDADSGALKLJAGEJGJKGDEBDAJGGJEDDKJLCJGAKGLEDJBDBJ',v:10},
 {id:'math2',kind:'mock',title:'第二次模擬考',sub:'數學科',info:'25 題選擇題，非選擇題寫在紙上',n:25,review:'../mockmath/index.html',sid:'mockmath',skey:'simba.mockmath115.v1',v:10},
 {id:'cap115',kind:'cap',title:'115 年會考',sub:'自然科',info:'50 題選擇題',n:50,us:'EAAIKDQMADDJGFIKEEJDLESBGIFMGBBEEIQABIDJEMMDDEEJFJ',v:10},
 {id:'cap114',kind:'cap',title:'114 年會考',sub:'自然科',info:'50 題選擇題',n:50,us:'KELAIFSBEQADIKIHAEJDJDIGBBDJEGQJIGGBFSEAJMJJDDEEFF',v:10},
 {id:'cap113',kind:'cap',title:'113 年會考',sub:'自然科',info:'50 題選擇題',n:50,us:'EJIADMJIDIJGQLIEJKJSSDJFFQAISGIADEIKJBGBBLLNNESSNF',v:10},
 {id:'cap112',kind:'cap',title:'112 年會考',sub:'自然科',info:'50 題選擇題',n:50,us:'LHJGIBNDKHJAKLIBJEBGFDEDJJJIEEDJEQGIQGFSCQDNNNSSMM',v:10},
 {id:'cap111',kind:'cap',title:'111 年會考',sub:'自然科',info:'50 題選擇題',n:50,us:'EBJLDISDAJGSIKFQDBNIJJLIEDNBJBABEKDEIEGHJSCJDDQQFD',v:10},
 {id:'cap110',kind:'cap',title:'110 年會考',sub:'自然科',info:'54 題選擇題',n:54,us:'EIIDAGSKKGDFJIJEIBGFAJJMDABDQAGIBDBLEIEEJBEIJJASGSBGHH',v:10},
 {id:'cap109',kind:'cap',title:'109 年會考',sub:'自然科',info:'54 題選擇題',n:54,us:'LEDGDDHIBKJEJJCGGDDEIFIEJBELEAJAGIIIQEAQBKDJEEEFFGDBBS',v:10},
 {id:'cap108',kind:'cap',title:'108 年會考',sub:'自然科',info:'54 題選擇題',n:54,us:'JJIDBGEEAFIIQJAFGEDIIGICDEAJIIQGEKBJDNELDEQEBEKBFILGAE',v:10},
 {id:'cap107',kind:'cap',title:'107 年會考',sub:'自然科',info:'54 題選擇題',n:54,us:'EIIGAGBBIAEGJJHEQBDEKAADFDHGEFJKQBIBDEJILJKIEDGDLGQJIA',v:10},
 {id:'cap106',kind:'cap',title:'106 年會考',sub:'自然科',info:'54 題選擇題',n:54,us:'ILGAEEJQGGHDJJAIEDEBKJIDEIDEJBNQEFKDGLIAEEIGCQSDJJEBII',v:10}
];
