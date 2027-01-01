# 各國人口貢丸（作者：辛巴王）

把各國人口、石油、黃金、恐龍等捏成一顆球來比大小，還有從 1 人滾到全人類的「滾人球」。

- `index.html`：首頁、比大小、猜猜看、資料；`worldmap.js` 地圖；`roll.js` 滾人球；`photo.js` 畫人球（優先用顯示晶片，慢的話自動改回一般畫法）。
- `voicedata.js`：29 句配音（老師錄音，已降噪）；台詞在 `voice.js`。
- `music1～3.mp3`：老師做的三首，依關卡更換，循環秒數在 `voice.js` 的 `LOOP`。
- 接上對戰吧：`../panel.js` 的 `popball`（配電盤、更多遊戲）、首頁 `#go-popball`、`../live-beat.js`（課堂監控）、`../classvol.js`（班級音量）。
- 改了任何 js，要把 `index.html` 裡的 `?v=` 換新。
