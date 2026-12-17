/* 班級音量（作者：辛巴王）
 * 老師在「配電盤」關掉學生端聲音或開「小聲模式」，學生手機的所有遊戲都跟著靜音／降音量。
 * 做法：攔住 Web Audio 的總輸出（destination）和 <audio>/<video> 的播放，統一乘上一個音量。
 * 音量值存在 localStorage 'sciHatch.vol'（0＝靜音、0.3＝小聲、沒有或 1＝正常），由學生頁的配電盤寫入。
 * 要放在 <head> 最前面，才趕得上遊戲建立聲音之前。 */
(function () {
  if (window.CLASSVOL) return;
  var KEY = 'sciHatch.vol', gains = [];
  function vol() { try { var v = localStorage.getItem(KEY); if (v == null || v === '') return 1; v = Number(v); return v >= 0 && v <= 1 ? v : 1; } catch (e) { return 1; } }
  function refresh() {
    var v = vol();
    gains.forEach(function (g) { try { g.gain.value = v; } catch (e) {} });
    [].forEach.call(document.querySelectorAll('audio,video'), fit);
  }
  function fit(m) {
    var v = vol(); if (!m) return;
    try {
      if (m.__cvMuted === undefined) m.__cvMuted = m.muted;
      m.muted = v === 0 ? true : m.__cvMuted;
      if (v > 0 && v < 1 && m.volume > v) m.volume = v;
    } catch (e) {}
  }
  try {
    var B = window.BaseAudioContext || window.AudioContext || window.webkitAudioContext;
    var P = B && B.prototype, d = P && Object.getOwnPropertyDescriptor(P, 'destination');
    if (d && d.get) Object.defineProperty(P, 'destination', {
      configurable: true, enumerable: d.enumerable,
      get: function () {
        if (!this.__cvGain) {
          var real = d.get.call(this), g = this.createGain();
          g.gain.value = vol(); g.connect(real); this.__cvGain = g; gains.push(g);
        }
        return this.__cvGain;
      }
    });
  } catch (e) {}
  try {
    var MP = HTMLMediaElement.prototype, play = MP.play;
    MP.play = function () { fit(this); return play.apply(this, arguments); };
  } catch (e) {}
  window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY) refresh(); });
  window.CLASSVOL = { refresh: refresh, vol: vol };
})();
