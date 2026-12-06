# 《色塊對決》COLOR CLASH 交接說明（給《對戰吧！理化獸》專案）

作者署名：辛巴王　｜　版本：2026-12-06　｜　已發布試玩：https://claude.ai/artifact/SjhKBWnGqUJmtGvVyr7G6v

## 1. 目前狀態（2026-12-06 更新）
- 單檔 `color-clash/index.html`（約 3200 行，純 HTML/Canvas/WebAudio）＋ `assets/*.webp`（50 張，載入失敗有程式繪製後備）＋ `assets/music/{title,battle,final}.mp3`。
- **已接入《對戰吧！理化獸》**（`index.html` 內以 iframe 開啟，postMessage：`{boss:'go'|'end'|'close'|'act', g:'cc'}`、`{t:'cb-wrong', list}` 收錯題本、`{cc:'stop'}` 停音樂）。題目來自 `../boss-q.js`（`window.BQ`／`BQC`），可複選冊次；找不到時退回內建 `SCI_BANK`。
- 玩法：兩隊格子佔領、隱形/鎖定/答題發射導彈、被鎖定時逃脫題（攻方先拿題 1.5 秒）、題目四選項一行一個、起飛（衝 3 格，**冷卻 20 秒**）、**移動每 0.45 秒一格**、中央塔、機關、8 種戰術面板（預設自由移動）、電腦 4 級難度、7 關教學、障礙物地圖、自訂地圖編輯器；地圖高度 1v1=20、2v2=40、3v3=60、4v4/5v5=80。
- **卡片**：主動卡（最多 3 張，按鈕/數字鍵使用）＝干擾彈、護盾彈、地雷、機油（起飛 −10 秒）、染色彈（3×3 直接染色，最遠 6 格）、隱形翅膀（隱身 10 秒）；被動卡（另有欄位，最多 2 張，自動生效）＝幸運符（答對送隨機道具，3 次）、復活幣（被擊倒原地重生免答題）、智慧書（60 秒內對方解鎖題 12→8 秒）。圖示 `assets/item_*.webp`，新增卡片集中在 `Items`（`TYPES`／`POOL`／`use`／`pickup`／`luck`）與 `Combat.kill`、`Locks.start`。
- 答錯的題目（大魔王＋色塊對決）都會收進錯題本；經驗規則：輸贏皆有、場數不限（伺服器端 BOSS_WIN/LOSE）。
- 音樂：HTMLAudio 檔案模式，失敗退回合成音；`Music.hardStop()`／mediaSession 處理手機背景不停的問題。
- 老師端「⚡配電盤」可開關色塊對決（功能代號 `cc`），學生端用 `data-pn="cc"` 隱藏；詳見專案根目錄 `panel.js`。
- 單機試玩 artifact（無對戰吧整合、內建題庫）：https://claude.ai/artifact/SjhKBWnGqUJmtGvVyr7G6v ，與 repo 同步到 2026-12-06。
- 目前只有「單機（玩家＋電腦隊友）」，真人連線尚未做。

## 2. 內部結構（單檔內的物件）
CFG 設定｜G 全域狀態｜MapMod 地圖/牆｜Units 單位與可見性（`Units.visible`）｜Locks 鎖定｜Missiles 導彈｜Quiz 題目｜Combat/Mechs/Items/Tower｜Tactics 戰術｜AI 電腦｜R 繪圖｜UI/Input/Tut/Editor｜Game 流程（`Game.start(mode,dur,diff,subj,tut,terrain)`）。

## 3. 需要接管的三個介面

### A. 題庫（最容易）
所有題目只經過 `Quiz.gen()`，回傳 `{ text, ans, opts:[4 個選項，含正確答案], sci?:true }`。
- 現況：`SCI_BANK`（78 題內建自然）＋ `genMath()`（心算）。
- 接管方式：新增 `Quiz.source`，由理化獸題庫提供題目（欄位對應：題幹→text、正確答案→ans、四個選項→opts）。保留 `Quiz.recent` 防重複。
- 標題頁「題目」選項（自然／計算／混合）可改成題庫的科目/單元選擇。
- 逃脫題與發射題共用同一個 `Quiz.open(kind, limit)`。

### B. 學生帳號
目前無帳號。建議由理化獸外層登入後，把 `{ id, name }` 傳進 `Game.start`，並用於：玩家名稱（現為「藍1」）、成績回寫（`G.units[i].stats`：correct / wrong / best streak；結算畫面已有）。

### C. 學生連線（最大工程）
目前所有邏輯在單一瀏覽器內以 `Game.update(dt)` 固定推進，AI 控制非玩家單位。連線建議：
1. **權威端**：由老師端或一位房主跑 `Game.update`，其他學生只送「輸入事件」（移動、衝刺、鎖定、選武器、答題結果、道具、戰術），權威端廣播精簡狀態。
2. **資訊不對稱必須在伺服端/權威端過濾**：只傳「該隊看得見」的敵人（`Units.visible(u, team)`），否則學生可從封包看到隱形敵人。
3. 真人取代 AI：把 `G.units[i].isPlayer` 擴為多人（目前只有 `G.player` 一位），`AI` 只控制沒有真人的單位；電腦補位。
4. 答題在各自裝置本地出題，答案/結果回傳權威端（鎖定→答題→發射流程已是事件化的）。
5. 可選後端：Firebase / Supabase / 現有 GAS。請依理化獸既有架構決定。

## 4. 已知限制
- 電腦對電腦平衡模擬中，藍隊（含 1 號角色）勝率偏低，疑為模擬中玩家單位無人控制，未證實；連線版需重測公平性。
- 牆：單點彈被牆擋下，十字/九宮/直線為弧線可越牆；敵人須有隊友直線視野才看得見。
- 自訂地圖代碼格式 `CC1-<高度>-<base64 位元遮罩>`，只編輯上半場並上下鏡像（公平）。

## 5. 玩法重點（規則摘要）
隱形：敵人僅在被偵測/站在非己方格/留下軌跡時可見 → 鎖定（對方會被警告並出逃脫題）→ 答對才能發射 → 導彈將格子改色。武器：單點/十字/九宮/直線，各有冷卻；衝刺 3 格、冷卻 20 秒。
