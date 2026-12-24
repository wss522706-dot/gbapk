const Sound = (() => {
  let ctx = null, master = null, muted = false, noiseBuf = null;
  function ensure() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.42;
        master.connect(ctx.destination);
        const len = Math.floor(ctx.sampleRate * 0.8);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
      return ctx;
    } catch (e) { return null; }
  }
  function noise(dur, type, f0, f1, gain, delay = 0) {
    try {
      const c = ensure(); if (!c || muted || !noiseBuf) return;
      const t = c.currentTime + delay;
      const src = c.createBufferSource(); src.buffer = noiseBuf;
      const flt = c.createBiquadFilter(); flt.type = type; flt.frequency.setValueAtTime(f0, t);
      if (f1 && f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(flt); flt.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.02);
    } catch (e) {}
  }
  function tone(type, f0, f1, dur, gain, delay = 0) {
    try {
      const c = ensure(); if (!c || muted) return;
      const t = c.currentTime + delay;
      const osc = c.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(f0, t);
      if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + 0.02);
    } catch (e) {}
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; try { if (master) master.gain.value = muted ? 0 : 0.42; } catch (e) {} return muted; },
    musketShot() { tone('sine', 155, 36, 0.3, 0.92); noise(0.3, 'lowpass', 1650, 250, 0.88); },
    pistolShot() { tone('sine', 215, 58, 0.18, 0.66); noise(0.18, 'bandpass', 1800, 500, 0.56); },
    slash() { noise(0.12, 'bandpass', 950, 2500, 0.4); tone('triangle', 520, 230, 0.1, 0.14); },
    hammer() { tone('square', 260, 175, 0.05, 0.2); noise(0.06, 'bandpass', 800, 500, 0.25); },
    hitFlesh() { tone('triangle', 150, 68, 0.09, 0.45); noise(0.08, 'bandpass', 680, 320, 0.4); },
    hitWood() { tone('triangle', 190, 95, 0.08, 0.38); noise(0.07, 'bandpass', 700, 360, 0.32); },
    breakWood() { noise(0.24, 'bandpass', 900, 260, 0.65); tone('sawtooth', 150, 60, 0.18, 0.42); },
    reloadDone() { tone('sine', 620, 840, 0.07, 0.18); },
    jump() { tone('sine', 190, 320, 0.1, 0.18); },
    land() { tone('sine', 110, 58, 0.07, 0.25); },
    hurt() { tone('sawtooth', 185, 80, 0.14, 0.42); noise(0.1, 'lowpass', 650, 200, 0.3); },
    zombieGrowl() { tone('sawtooth', 92, 64, 0.3, 0.22); },
    pickup() { tone('sine', 620, 900, 0.09, 0.2); },
    heal() { tone('sine', 420, 680, 0.18, 0.2); },
    switchW() { tone('square', 320, 460, 0.035, 0.13); },
    bell() { tone('sine', 520, 480, 1.1, 0.3); tone('sine', 780, 730, 1.1, 0.18, 0.05); }
  };
})();
window.addEventListener('pointerdown', () => Sound.unlock(), { passive: true });
window.addEventListener('keydown', () => Sound.unlock(), { passive: true });