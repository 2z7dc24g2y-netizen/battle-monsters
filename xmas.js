/* 聖誕限定：12 月（台灣時間）小芽精靈三階自動換聖誕版。
   聖誕圖放進 stand/xmas/wood1.webp…、mon/xmas/wood1/idle.webp…，再把下面 XMAS_SETS 填上已交付的階段即可啟用。
   測試：網址加 ?xmas=1，或在瀏覽器 Console 執行 localStorage.xmas='1' 可在非 12 月預覽（改回 localStorage.removeItem('xmas')）。 */
window.XMAS_SETS = [];
window.XMAS_ON = function () {
  try { if (/[?&]xmas=1/.test(location.search) || localStorage.getItem('xmas') === '1') return true; } catch (e) {}
  return new Date(Date.now() + 288e5).getUTCMonth() === 11;
};
