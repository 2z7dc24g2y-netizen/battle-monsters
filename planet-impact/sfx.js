/* 星球撞擊實驗室：音效（全部即時合成，不用音檔） */
const Sfx = (() => {
  let c = null, out, noise, ch = null, on = true;
  const start = () => { if (c) { c.resume?.(); return; } try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } out = c.createDynamicsCompressor(); const g = c.createGain(); g.gain.value = .8; out.connect(g); g.connect(c.destination); const n = c.sampleRate * 3; noise = c.createBuffer(1, n, c.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 9; } };
  const ok = () => c && on && c.state === 'running', env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const rumble = (peak, dur, f0, f1) => { const t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); env(g, t, .03, peak, dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .2); };
  const drop = (peak, dur, a, b) => { const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur * .7); env(g, t, .02, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .1); };
  return {
    start, set on(v) { on = v; if (!v) this.chirp(0, 0); },
    tap() { if (ok()) drop(.12, .09, 620, 380); }, go() { if (ok()) { rumble(.25, 1.1, 300, 1400); drop(.2, .5, 90, 190); } },
    boom(k = 1) { if (ok()) { rumble(.9 * k, 4.5, 900, 60); drop(.8 * k, 2.6, 88, 26); } }, swallow() { if (ok()) { drop(.6, 3, 160, 20); rumble(.4, 3, 400, 40); } }, win() { if (ok()) [523, 659, 784].forEach((f, i) => setTimeout(() => ok() && drop(.14, .5, f, f * .995), i * 110)); },
    /* 黑洞合併：重力波的音高 */
    chirp(f, v) { if (!c) return; if (!ch) { if (!v) return; const o = c.createOscillator(), g = c.createGain(); g.gain.value = 0; o.connect(g); g.connect(out); o.start(); ch = { o, g }; } const t = c.currentTime; if (f) ch.o.frequency.setTargetAtTime(Math.min(1400, Math.max(40, f)), t, .03); ch.g.gain.setTargetAtTime(on ? v : 0, t, .05); },
  };
})();
