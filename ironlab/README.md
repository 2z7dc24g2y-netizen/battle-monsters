# Iron Lab 健身紀錄（GitHub 版）

網址：`https://2z7dc24g2y-netizen.github.io/battle-monsters/ironlab/`

## 三種用法
- **學生**：在對戰吧首頁用「班級代碼＋座號＋PIN」登入後打開，紀錄同步到學生自己的帳號（放在對戰吧雲端存檔的 `sciIsles.ironlab`，壓縮過）。
- **訪客**：按「Google 帳號」登入，紀錄存在另一個免費 Firebase 專案（和對戰吧分開，額度互不影響）。要先完成下面「開啟 Google 帳號存檔」才會出現這個按鈕。
- **都不登入**：免登入版，紀錄只在這台裝置，要自己按「備份」存到備忘錄。

老師在對戰吧「配電盤 → 更多遊戲」打開「Iron Lab 健身紀錄」，學生研究室就會出現入口。

## 為了不佔 Firebase 免費額度
- 打開 Iron Lab 不會先連 Firebase；只有同步時才連線，同步完馬上斷線（免費方案同時最多 100 條連線，要留給對戰吧上課）。
- 訓練中最久 3 分鐘同步一次，練完、切到背景時再同步。
- 紀錄是壓縮過的，一個人一年大約 5～30 KB。

## 開啟 Google 帳號存檔（只要做一次）
1. 到 https://console.firebase.google.com 按「新增專案」，名稱例如 `ironlab-guest`（Google Analytics 可以不開）。
2. 左邊「建構 → Authentication」→「開始使用」→ 登入方式選「Google」→ 啟用，選一個支援電子郵件 → 儲存。
3. Authentication →「設定」→「已授權網域」→ 新增 `2z7dc24g2y-netizen.github.io`。
4. 左邊「建構 → Realtime Database」→「建立資料庫」→ 位置選「新加坡（asia-southeast1）」→ 用「鎖定模式」開始。
5. Realtime Database →「規則」分頁，整段換成下面這些，按「發布」：
   ```json
   {
     "rules": {
       ".read": false,
       ".write": false,
       "ironlab": {
         "$uid": {
           ".read": "auth != null && auth.uid === $uid",
           ".write": "auth != null && auth.uid === $uid",
           ".validate": "newData.hasChildren(['t', 'z']) && newData.child('z').isString() && newData.child('z').val().length < 1000000"
         }
       }
     }
   }
   ```
   （每個人只能讀寫自己的那一份，別人看不到。）
6. 專案總覽旁的齒輪 →「專案設定」→ 往下「你的應用程式」→ 按「</>」新增網頁應用程式（名稱隨意，不用勾 Hosting）→ 複製畫面上的 `firebaseConfig = { ... }` 那一段。
7. 打開這個資料夾的 `ilconfig.js`，把 `window.IL_GOOGLE = null;` 改成 `window.IL_GOOGLE = { …貼上的內容… };`，存檔上傳到 GitHub。
   - 一定要有 `databaseURL` 這一行（建立 Realtime Database 之後才會出現；沒有的話回到第 6 步重新複製）。

## 回合計時器
首頁「回合計時器」：拳擊、Tabata、HIIT、EMOM 等內建課表，也可以自己新增（存在這台裝置）。
訓練中的計時動作（例如平板支撐），點動作名稱 →「用回合計時」，做完按「記錄這一組」會自動記成一組，下次同一個課程會記得。

`index.html` 由 Iron Lab 原始碼（app.src.html）的 student 版本產生，不要直接改這個檔案。
