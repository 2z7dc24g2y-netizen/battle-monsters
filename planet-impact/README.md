# 星球撞擊實驗室

科學模擬的 3D 星球撞擊遊戲：選兩個天體，設定速度與角度，看它們相撞。作者：辛巴王

- 遊玩：https://2z7dc24g2y-netizen.github.io/battle-monsters/planet-impact/
- 30 顆天體：八大行星、月球、可能適合生命的星球、知名恆星、最大的恆星、中子星、黑洞
- 12 個歷史事件：從宇宙形成到 DART

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html`、`app.js` | 畫面、操作、報告、任務 |
| `sim.js`、`core.wasm` | 物理計算（SPH 粒子＋重力樹） |
| `render.js` | WebGL2 繪圖 |
| `history.js` | 歷史事件 |
| `sfx.js`、`music.mp3` | 音效、配樂 |
| `src/` | 原始碼與測試 |

## 修改

`render.js` 和 `core.wasm` 是產生出來的，要改請改 `src/render.src.js`、`src/core.c`。
把 `src/` 的檔案複製到上一層後執行 `sh bld.sh`（繪圖）或 `sh cc.sh`（計算核心，需要 clang）。
