/**
 * 對戰吧！理化獸：老師加減經驗通知信（Google Apps Script 網頁應用程式）
 *
 * 設定步驟（只要做一次）：
 * 1. 開 https://script.google.com → 新增專案 → 把這整份貼進去（取代預設的 Code.gs）。
 * 2. 左側「專案設定」→「指令碼屬性」新增：
 *      ALLOW = 可以收通知的老師信箱，用逗號隔開（例如 a@gmail.com,b@gmail.com）
 *      KEY   = 自己取的一組暗號（要和 config.js 的 MAIL_KEY 一樣）
 * 3. 右上「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *      執行身分：我；誰可以存取：所有人 → 部署，並同意授權寄信。
 * 4. 把產生的「網頁應用程式網址」貼到 config.js 的 MAIL_URL，MAIL_KEY 填同一組暗號。
 *
 * 防濫用：只會寄給 ALLOW 名單裡的信箱；每個信箱每小時最多 20 封。
 */
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents), P = PropertiesService.getScriptProperties();
    if (String(d.k || '') !== String(P.getProperty('KEY') || '')) return out('key');
    var to = String(d.to || '').trim().toLowerCase();
    var allow = String(P.getProperty('ALLOW') || '').toLowerCase().split(/[\s,;]+/).filter(String);
    if (!to || allow.indexOf(to) < 0) return out('not-allowed');
    var C = CacheService.getScriptCache(), ck = 'n:' + to, n = Number(C.get(ck) || 0);
    if (n >= 20) return out('rate');
    C.put(ck, String(n + 1), 3600);
    MailApp.sendEmail({ to: to, subject: String(d.subject || '對戰吧！理化獸通知').slice(0, 120), body: String(d.body || '').slice(0, 4000), name: '對戰吧！理化獸' });
    return out('ok');
  } catch (err) { return out('error'); }
}
function out(s) { return ContentService.createTextOutput(s); }
