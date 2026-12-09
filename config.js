/* Firebase 版 */
window.HATCH_API = '';
window.HATCH_FB_MODE = true;

/* 單機挑戰理化大魔王的開放時間（台灣時間）。留空＝隨時開放；到時間前學生按了只會看到開放時間。每天場數在 hatch-fb.js 的 GAME.BOSS_PER_DAY */
window.BOSS_OPEN_AT = '';   /* 已開放 */
window.BOSS_LIMIT_FROM = '2026-12-11T00:00:00+08:00';   /* 這個時間之前不限場數，之後每天 3 場 */

/* 老師加減經驗通知信：部署 mail-gas/Code.gs 後，把網頁應用程式網址貼在 MAIL_URL，MAIL_KEY 要和指令碼屬性 KEY 相同。留空＝不寄信 */
window.MAIL_URL = 'https://script.google.com/macros/s/AKfycbyrFyPHfmsVQ0rvi8Fr6UANsecCPHA8sTxRn4fAysMY0_hNbfQqOVkZ0HjMg18EWa0Z-w/exec';
window.MAIL_KEY = '1111';
