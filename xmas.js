/* 聖誕限定：12 月（台灣時間）小芽精靈三階自動換聖誕版。
   三階共用一套：stand/xmas/wood.webp、mon/xmas/wood/*.webp；大小依階段自動縮放。
   測試：網址加 ?xmas=1，或在瀏覽器 Console 執行 localStorage.xmas='1' 可在非 12 月預覽（改回 localStorage.removeItem('xmas')）。 */
window.XMAS_SETS = ['wood1','wood2','wood3'];
window.XMAS_ON = function () {
  try { if (/[?&]xmas=1/.test(location.search) || localStorage.getItem('xmas') === '1') return true; } catch (e) {}
  return new Date(Date.now() + 288e5).getUTCMonth() === 11;
};
