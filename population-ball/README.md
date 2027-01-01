# 各國人口貢丸（作者：辛巴王）

把各國人口、石油、黃金、恐龍等捏成一顆球來比大小，還有從 1 人滾到全人類的「滾人球」。

- `index.html`：首頁、比大小、猜猜看、資料；`worldmap.js` 地圖；`roll.js` 滾人球；`photo.js` 畫人球（優先用顯示晶片，慢的話自動改回一般畫法）。
- `lang.js`：英、日、韓文字表與句型；新增文字時四種語言都要補。首頁右上角可切換，預設跟著裝置語言。
- `voicedata.js`：29 句配音（老師錄音，已降噪）；台詞在 `voice.js`。
- `music1～3.mp3`：老師做的三首，依關卡更換，循環秒數在 `voice.js` 的 `LOOP`。
- 接上對戰吧：`../panel.js` 的 `popball`（配電盤、更多遊戲）、首頁 `#go-popball`、`../live-beat.js`（課堂監控）、`../classvol.js`（班級音量）。
- 改了任何 js，要把 `index.html` 裡的 `?v=` 換新。
- `view3d.js`：滾人球的 3D 電影畫面，由 `src/view3d.src.js` 打包而成：`esbuild src/view3d.src.js --bundle --minify --format=iife --outfile=view3d.js`（要先 `npm i three@0.170`）。規則都在 `roll.js`；載不到、或手機太慢時自動改回 2D。
- `intro.mp4`（直式）、`intro_w.mp4`（橫式）：片頭影片，字幕和人聲由程式另外放，所以四種語言共用。
